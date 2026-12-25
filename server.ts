import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Audio TTS requires v1beta (SDK >= 3.0 defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface CachedAudio {
  buffer: Buffer;
  mimeType: string;
}

const MAX_CACHE_SIZE = 40;
const ttsCache = new Map<string, CachedAudio>();
const ttsInFlight = new Map<string, Promise<CachedAudio>>();

const ALLOWED_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);

async function synthesizeVietnameseSpeech(text: string, voice: string): Promise<CachedAudio> {
  const key = `${voice}::${text}`;
  const cached = ttsCache.get(key);
  if (cached) {
    return cached;
  }

  const existing = ttsInFlight.get(key);
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style:
                'Warm, bright, enthusiastic native Vietnamese voice encouraging a 5th-grade student after winning a game round. Clear standard Vietnamese pronunciation.',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'vi-VN',
            voice,
          },
        ],
      },
      store: false,
    });

    const outputAudio = interaction.output_audio;
    if (!outputAudio?.data) {
      throw new Error('TTS model returned no audio data.');
    }

    const result: CachedAudio = {
      buffer: Buffer.from(outputAudio.data, 'base64'),
      mimeType: outputAudio.mime_type || 'audio/wav',
    };

    if (ttsCache.size >= MAX_CACHE_SIZE) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) {
        ttsCache.delete(oldestKey);
      }
    }
    ttsCache.set(key, result);
    return result;
  })();

  ttsInFlight.set(key, promise);
  try {
    return await promise;
  } finally {
    ttsInFlight.delete(key);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'Speech service is not configured on the server.' });
        return;
      }

      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!rawText || rawText.length > 240) {
        res.status(400).json({ error: 'Text must be a non-empty string up to 240 characters.' });
        return;
      }

      const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice.trim() : 'Kore';
      const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';

      const audio = await synthesizeVietnameseSpeech(rawText, voice);
      res.setHeader('Content-Type', audio.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Length', String(audio.buffer.length));
      res.status(200).send(audio.buffer);
    } catch (error) {
      console.error('[/api/tts] Error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to generate Vietnamese speech.';
      res.status(502).json({ error: message });
    }
  });

  const shortUrlCache = new Map<string, string>();
  const MAX_SHORT_CACHE = 200;

  app.post('/api/shorten', async (req: Request, res: Response) => {
    try {
      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      if (!rawUrl || rawUrl.length > 500) {
        res.status(400).json({ error: 'Đường dẫn không hợp lệ.' });
        return;
      }

      let parsed: URL;
      try {
        parsed = new URL(rawUrl);
      } catch {
        res.status(400).json({ error: 'Đường dẫn không đúng định dạng.' });
        return;
      }

      const roomParam = (parsed.searchParams.get('room') || '').toUpperCase();
      const requestHost = String(req.headers.host || '').split(':')[0].toLowerCase();
      const targetHost = parsed.hostname.toLowerCase();
      const allowedHost =
        targetHost === requestHost ||
        targetHost.endsWith('.run.app') ||
        targetHost === 'localhost';

      if (
        (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
        !allowedHost ||
        !/^[A-Z0-9]{4,12}$/.test(roomParam)
      ) {
        res.status(400).json({ error: 'Chỉ hỗ trợ rút gọn đường dẫn phòng học của ứng dụng.' });
        return;
      }

      const normalizedUrl = parsed.toString();
      const cached = shortUrlCache.get(normalizedUrl);
      if (cached) {
        res.status(200).json({ shortUrl: cached });
        return;
      }

      const providers = [
        {
          endpoint: `https://is.gd/create.php?format=simple&url=${encodeURIComponent(normalizedUrl)}`,
          prefix: 'https://is.gd/',
        },
        {
          endpoint: `https://tinyurl.com/api-create.php?url=${encodeURIComponent(normalizedUrl)}`,
          prefix: 'https://tinyurl.com/',
        },
      ];

      let shortUrl = '';
      for (const provider of providers) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5000);
          const response = await fetch(provider.endpoint, { signal: controller.signal });
          clearTimeout(timer);
          if (!response.ok) continue;
          const text = (await response.text()).trim();
          if (text.startsWith(provider.prefix) && text.length < 64) {
            shortUrl = text;
            break;
          }
        } catch {
          // Try fallback provider
        }
      }

      if (!shortUrl) {
        res.status(502).json({ error: 'Chưa thể rút gọn link lúc này. Bạn hãy thử lại hoặc dùng Mã QR.' });
        return;
      }

      if (shortUrlCache.size >= MAX_SHORT_CACHE) {
        const oldestKey = shortUrlCache.keys().next().value;
        if (oldestKey) shortUrlCache.delete(oldestKey);
      }
      shortUrlCache.set(normalizedUrl, shortUrl);

      res.status(200).json({ shortUrl });
    } catch (error) {
      console.error('[/api/shorten] Error:', error);
      res.status(500).json({ error: 'Lỗi khi rút gọn đường dẫn.' });
    }
  });

  if (!IS_PROD) {
    app.use('/audio', express.static(path.resolve(__dirname, 'public/audio')));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
