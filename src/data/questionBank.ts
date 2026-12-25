import {
  FillBlankQuestion,
  MatchPair,
  McqQuestion,
  QuestionBankData,
  ShuffledMcqQuestion,
  TrueFalseQuestion,
} from '../types/game';

/**
 * CHẶNG 1: TRẮC NGHIỆM (22 câu — Tin học 5)
 * Đáp án: 1B – 2C – 3B – 4B – 5C – 6A – 7D – 8D – 9C – 10C – 11A – 12C – 13B – 14B – 15D – 16D – 17A – 18B – 19B – 20C – 21B – 22C
 */
export const DEFAULT_MCQ_BANK: McqQuestion[] = [
  {
    id: 'mcq-01',
    question: 'Máy tính có thể giúp em làm gì?',
    options: [
      'Chỉ chơi trò chơi',
      'Tìm kiếm, trao đổi thông tin, học tập và giải trí',
      'Chỉ xem phim',
      'Chỉ nghe nhạc',
    ],
    correctIndex: 1,
    explanation: 'Máy tính giúp em tìm kiếm, trao đổi thông tin, học tập và giải trí.',
  },
  {
    id: 'mcq-02',
    question: 'Phần mềm nào dùng để viết chương trình máy tính đơn giản?',
    options: ['Zoom', 'Paint', 'Scratch', 'ELSA'],
    correctIndex: 2,
    explanation: 'Scratch là phần mềm lập trình trực quan dùng để viết chương trình đơn giản.',
  },
  {
    id: 'mcq-03',
    question: 'Em có thể tham gia lớp học trực tuyến qua phần mềm nào?',
    options: ['PowerPoint', 'Zoom', 'Paint', 'Notepad'],
    correctIndex: 1,
    explanation: 'Zoom là phần mềm hỗ trợ họp và tham gia lớp học trực tuyến.',
  },
  {
    id: 'mcq-04',
    question: 'Trò chơi mê cung trong sách Tin học 5 được viết bằng phần mềm nào?',
    options: ['Word', 'Scratch', 'Paint', 'PowerPoint'],
    correctIndex: 1,
    explanation: 'Trò chơi mê cung được lập trình bằng phần mềm Scratch.',
  },
  {
    id: 'mcq-05',
    question: 'Khi truy cập một website, trang nào thường xuất hiện đầu tiên?',
    options: [
      'Trang cuối cùng',
      'Trang kết quả tìm kiếm',
      'Trang chủ (Homepage)',
      'Cửa sổ This PC',
    ],
    correctIndex: 2,
    explanation: 'Trang chủ (Homepage) là trang mở đầu xuất hiện đầu tiên khi truy cập website.',
  },
  {
    id: 'mcq-06',
    question: 'Nút trở về trang chủ trên website thường có hình gì?',
    options: ['Hình ngôi nhà', 'Hình kính lúp', 'Hình tròn', 'Hình ngôi sao'],
    correctIndex: 0,
    explanation: 'Biểu tượng hình ngôi nhà thường được dùng để quay trở về trang chủ.',
  },
  {
    id: 'mcq-07',
    question: 'Muốn tìm kiếm thông tin về bóng đá, em nên chọn chủ đề nào?',
    options: ['Chuyển động', 'Học đường', 'Giải trí', 'Thể thao'],
    correctIndex: 3,
    explanation: 'Bóng đá thuộc chủ đề Thể thao.',
  },
  {
    id: 'mcq-08',
    question: 'Minh tìm hiểu thời tiết Nha Trang trước khi đi du lịch. Việc này giúp Minh:',
    options: [
      'Không cần đi du lịch nữa',
      'Mang theo quần áo mùa đông',
      'Không cần chuẩn bị đồ dùng',
      'Có thông tin để chuẩn bị đồ dùng phù hợp',
    ],
    correctIndex: 3,
    explanation: 'Tìm hiểu thời tiết trước giúp Minh chọn quần áo và đồ dùng phù hợp.',
  },
  {
    id: 'mcq-09',
    question: 'Vì sao An đi Đà Lạt nhưng chỉ mang quần áo mùa hè nên bị lạnh?',
    options: [
      'An mang quá nhiều đồ bơi',
      'Đà Lạt quanh năm nắng nóng',
      'An không tìm hiểu thông tin thời tiết',
      'An đi cùng gia đình',
    ],
    correctIndex: 2,
    explanation: 'Vì An không tìm hiểu thông tin thời tiết trước khi đi nên chưa chuẩn bị đúng trang phục.',
  },
  {
    id: 'mcq-10',
    question: 'Phát biểu nào sau đây là sai?',
    options: [
      'Khi giải quyết vấn đề cần đưa ra quyết định',
      'Muốn có quyết định cần thu thập thông tin',
      'Thông tin không có vai trò gì trong giải quyết vấn đề',
      'Tìm kiếm thông tin rất quan trọng khi giải quyết vấn đề',
    ],
    correctIndex: 2,
    explanation: 'Thông tin đóng vai trò rất quan trọng để đưa ra quyết định đúng khi giải quyết vấn đề.',
  },
  {
    id: 'mcq-11',
    question: 'Lệnh nào dùng để tạo thư mục mới?',
    options: ['New Folder', 'Rename', 'Delete', 'Copy'],
    correctIndex: 0,
    explanation: 'Lệnh New Folder dùng để tạo một thư mục mới.',
  },
  {
    id: 'mcq-12',
    question: 'Tên thư mục nào phù hợp để lưu ảnh gia đình?',
    options: ['Học tập', 'Ảnh cá nhân', 'Ảnh gia đình', 'Giải trí'],
    correctIndex: 2,
    explanation: 'Đặt tên thư mục là "Ảnh gia đình" giúp dễ nhận biết nội dung bên trong.',
  },
  {
    id: 'mcq-13',
    question: 'Cách đặt tên thư mục nào hợp lí?',
    options: [
      'Đặt tên thật dài',
      'Đặt tên rõ ràng, dễ nhớ, thống nhất',
      'Đặt tên ngẫu nhiên',
      'Để mặc định New Folder',
    ],
    correctIndex: 1,
    explanation: 'Đặt tên rõ ràng, dễ nhớ, thống nhất giúp quản lí và tìm kiếm tệp dễ dàng.',
  },
  {
    id: 'mcq-14',
    question: 'Muốn tìm kiếm tệp và thư mục trên máy tính, em sử dụng phần mềm nào?',
    options: ['Paint', 'File Explorer', 'Google Chrome', 'Scratch'],
    correctIndex: 1,
    explanation: 'File Explorer có công cụ giúp tìm kiếm và quản lí tệp, thư mục trên máy tính.',
  },
  {
    id: 'mcq-15',
    question: 'Cách nào có thể giúp em chia sẻ tệp lưu trên máy tính?',
    options: [
      'Gửi tệp qua thư điện tử',
      'Gửi tệp qua mạng xã hội',
      'Sao chép tệp vào USB',
      'Cả A, B và C',
    ],
    correctIndex: 3,
    explanation: 'Em có thể chia sẻ tệp bằng email, mạng xã hội hoặc sao chép vào USB.',
  },
  {
    id: 'mcq-16',
    question: 'Phần mềm đồ họa Paint cho phép em làm gì?',
    options: [
      'Xem video',
      'Soạn thảo văn bản',
      'Chơi trò chơi',
      'Vẽ hình, tô màu và chỉnh sửa hình',
    ],
    correctIndex: 3,
    explanation: 'Paint là phần mềm đồ họa dùng để vẽ hình, tô màu và chỉnh sửa hình ảnh.',
  },
  {
    id: 'mcq-17',
    question: 'Muốn tạo nhiều ngôi sao giống hệt nhau trong Paint, cách nhanh nhất là gì?',
    options: [
      'Vẽ một ngôi sao, chọn Select, Copy rồi Paste nhiều lần',
      'Vẽ từng ngôi sao bằng tay',
      'Dùng công cụ tẩy',
      'Dùng công cụ Text',
    ],
    correctIndex: 0,
    explanation: 'Dùng Select để chọn ngôi sao đã vẽ rồi Copy và Paste nhiều lần là cách nhanh nhất.',
  },
  {
    id: 'mcq-18',
    question: 'Khi sử dụng hình ảnh của người khác trong bài trình chiếu, em nên làm gì?',
    options: [
      'Tự ý sử dụng',
      'Xin phép và ghi rõ nguồn thông tin',
      'Xóa tên tác giả',
      'Không cần quan tâm đến bản quyền',
    ],
    correctIndex: 1,
    explanation: 'Cần xin phép và ghi rõ nguồn thông tin để tôn trọng bản quyền của tác giả.',
  },
  {
    id: 'mcq-19',
    question: 'Trong Word, tổ hợp phím Ctrl + C có chức năng gì?',
    options: ['Xóa văn bản', 'Sao chép', 'Dán', 'Đổi màu chữ'],
    correctIndex: 1,
    explanation: 'Tổ hợp phím Ctrl + C dùng để sao chép (Copy).',
  },
  {
    id: 'mcq-20',
    question: 'Trong Word, tổ hợp phím Ctrl + V có chức năng gì?',
    options: ['Xóa văn bản', 'Sao chép', 'Dán', 'Đổi màu chữ'],
    correctIndex: 2,
    explanation: 'Tổ hợp phím Ctrl + V dùng để dán (Paste).',
  },
  {
    id: 'mcq-21',
    question: 'Muốn xem nội dung tệp rõ ràng và có nhiều thông tin nhất, em chọn kiểu hiển thị nào?',
    options: ['Large icons', 'Details', 'Small icons', 'Tiles'],
    correctIndex: 1,
    explanation: 'Kiểu hiển thị Details cho biết chi tiết như tên, ngày sửa, loại và dung lượng tệp.',
  },
  {
    id: 'mcq-22',
    question: 'Nút lệnh Times New Roman dùng để làm gì?',
    options: ['Chọn cỡ chữ', 'Chọn kiểu chữ', 'Chọn phông chữ', 'Chọn màu chữ'],
    correctIndex: 2,
    explanation: 'Times New Roman là tên một phông chữ (Font).',
  },
];

/**
 * CHẶNG 2: ĐÚNG (Đ) / SAI (S) — 16 phát biểu (Tin học 5)
 * Đáp án: 1Đ – 2S – 3Đ – 4S – 5Đ – 6Đ – 7Đ – 8S – 9Đ – 10S – 11Đ – 12Đ – 13S – 14Đ – 15S – 16S
 */
export const DEFAULT_TRUE_FALSE_BANK: TrueFalseQuestion[] = [
  {
    id: 'tf-01',
    statement: 'Máy tính có thể giúp em tìm kiếm thông tin và tài liệu học tập.',
    answer: true,
    explanation: 'Đúng! Máy tính là công cụ hữu ích để tìm kiếm thông tin và tài liệu học tập.',
  },
  {
    id: 'tf-02',
    statement: 'Máy tính chỉ được sử dụng cho mục đích giải trí.',
    answer: false,
    explanation: 'Sai! Ngoài giải trí, máy tính còn dùng để học tập, làm việc và trao đổi thông tin.',
  },
  {
    id: 'tf-03',
    statement: 'Scratch là phần mềm dùng để tạo chương trình máy tính.',
    answer: true,
    explanation: 'Đúng! Scratch giúp em tạo ra các chương trình và trò chơi máy tính đơn giản.',
  },
  {
    id: 'tf-04',
    statement: 'Zoom là phần mềm dùng để vẽ và chỉnh sửa hình ảnh.',
    answer: false,
    explanation: 'Sai! Zoom là phần mềm học tập, họp trực tuyến; phần mềm vẽ là Paint.',
  },
  {
    id: 'tf-05',
    statement: 'Khi truy cập một website, trang chủ thường xuất hiện đầu tiên.',
    answer: true,
    explanation: 'Đúng! Trang chủ (Homepage) thường là trang đầu tiên khi mở một website.',
  },
  {
    id: 'tf-06',
    statement: 'Địa chỉ website là chuỗi kí tự (URL) giúp truy cập vào website.',
    answer: true,
    explanation: 'Đúng! URL là địa chỉ giúp trình duyệt mở đúng website cần truy cập.',
  },
  {
    id: 'tf-07',
    statement: 'Công cụ tìm kiếm được dùng để nhập từ khóa và tìm thông tin.',
    answer: true,
    explanation: 'Đúng! Em nhập từ khóa vào công cụ tìm kiếm để tìm thông tin nhanh chóng.',
  },
  {
    id: 'tf-08',
    statement: 'Thu thập thông tin không cần thiết khi giải quyết vấn đề.',
    answer: false,
    explanation: 'Sai! Muốn đưa ra quyết định đúng cần thu thập đủ thông tin cần thiết.',
  },
  {
    id: 'tf-09',
    statement: 'Đặt tên thư mục rõ ràng, dễ nhớ giúp quản lí tệp hợp lí hơn.',
    answer: true,
    explanation: 'Đúng! Tên rõ ràng, dễ nhớ giúp em dễ tìm và sắp xếp tệp gọn gàng.',
  },
  {
    id: 'tf-10',
    statement: 'New Folder là lệnh dùng để xóa thư mục.',
    answer: false,
    explanation: 'Sai! New Folder dùng để tạo thư mục mới, còn Delete mới dùng để xóa.',
  },
  {
    id: 'tf-11',
    statement: 'File Explorer có công cụ tìm kiếm tệp và thư mục trên máy tính.',
    answer: true,
    explanation: 'Đúng! Em có thể gõ tên vào ô tìm kiếm của File Explorer để tìm tệp, thư mục.',
  },
  {
    id: 'tf-12',
    statement: 'Có thể sao chép tệp vào USB để chia sẻ với người khác.',
    answer: true,
    explanation: 'Đúng! USB là thiết bị lưu trữ di động tiện lợi để sao chép và chia sẻ tệp.',
  },
  {
    id: 'tf-13',
    statement: 'Có thể rút USB ngay khi đang sử dụng mà không cần chọn Eject.',
    answer: false,
    explanation: 'Sai! Cần chọn Eject để ngắt kết nối an toàn, tránh mất dữ liệu hoặc hỏng USB.',
  },
  {
    id: 'tf-14',
    statement: 'Trong Paint, công cụ Text dùng để viết chữ lên trang vẽ.',
    answer: true,
    explanation: 'Đúng! Công cụ Text (chữ A) dùng để chèn và viết chữ lên tranh vẽ.',
  },
  {
    id: 'tf-15',
    statement: 'Công cụ Rotate dùng để thay đổi kích thước hình ảnh.',
    answer: false,
    explanation: 'Sai! Rotate dùng để quay hoặc lật hình; Resize mới dùng để thay đổi kích thước.',
  },
  {
    id: 'tf-16',
    statement: 'Chúng ta có thể tùy ý sao chép nội dung thông tin của người khác mà không cần xin phép.',
    answer: false,
    explanation: 'Sai! Khi dùng thông tin của người khác, cần xin phép và ghi rõ nguồn.',
  },
];

/**
 * CHẶNG 3: NỐI KIẾN THỨC — 8 cặp chia 2 lượt (Tin học 5)
 * Lượt 1: Nối kiểu hiển thị với ý nghĩa tương ứng (1-c; 2-d; 3-b; 4-a)
 * Lượt 2: Nối thành phần website với chức năng tương ứng (1-d; 2-a; 3-b; 4-c)
 */
export const DEFAULT_MATCH_PAIRS: MatchPair[] = [
  {
    id: 'mp-1',
    round: 1,
    left: 'Extra large icons',
    right: 'Biểu tượng có kích thước cực lớn',
  },
  {
    id: 'mp-2',
    round: 1,
    left: 'Medium icons',
    right: 'Biểu tượng có kích thước trung bình',
  },
  {
    id: 'mp-3',
    round: 1,
    left: 'List',
    right: 'Danh sách',
  },
  {
    id: 'mp-4',
    round: 1,
    left: 'Details',
    right: 'Chi tiết',
  },
  {
    id: 'mp-5',
    round: 2,
    left: 'Tên website',
    right: 'Phần cho biết tên của website',
  },
  {
    id: 'mp-6',
    round: 2,
    left: 'Địa chỉ website',
    right: 'Chuỗi kí tự (URL) giúp truy cập vào website',
  },
  {
    id: 'mp-7',
    round: 2,
    left: 'Bảng chọn nội dung',
    right: 'Những mục để chọn và chuyển sang trang khác trên website',
  },
  {
    id: 'mp-8',
    round: 2,
    left: 'Công cụ tìm kiếm',
    right: 'Dùng để nhập từ khóa và tìm thông tin',
  },
];

/** CHẶNG 4: ĐIỀN TỪ — 20 thẻ từ và 20 câu (Tin học 5 — chọn ngẫu nhiên 10 câu/lượt) */
export const DEFAULT_FILL_BLANK_WORDS: string[] = [
  'Scratch',
  'Zoom',
  'New Folder',
  'File Explorer',
  'USB',
  'Eject',
  'Paint',
  'Select',
  'Text',
  'Rotate',
  'sao chép',
  'dán',
  'ngắt kết nối',
  'tác giả',
  'chọn khối văn bản',
  'Font',
  'phỏng theo',
  'sưu tầm',
  'ca dao Việt Nam',
  'ghi rõ nguồn',
];

export const DEFAULT_FILL_BLANK_BANK: FillBlankQuestion[] = [
  {
    id: 'fb-01',
    sentenceBefore: 'Phần mềm dùng để tạo chương trình máy tính đơn giản là',
    sentenceAfter: '.',
    answer: 'Scratch',
    hint: 'Phần mềm lập trình trực quan có nhân vật chú mèo.',
    explanation: 'Scratch là phần mềm dùng để tạo chương trình máy tính đơn giản.',
  },
  {
    id: 'fb-02',
    sentenceBefore: 'Phần mềm giúp em tham gia lớp học trực tuyến là',
    sentenceAfter: '.',
    answer: 'Zoom',
    hint: 'Ứng dụng gọi video để học online.',
    explanation: 'Zoom là phần mềm giúp em tham gia lớp học trực tuyến.',
  },
  {
    id: 'fb-03',
    sentenceBefore: 'Lệnh dùng để tạo thư mục mới là',
    sentenceAfter: '.',
    answer: 'New Folder',
    hint: 'Gồm hai từ tiếng Anh có nghĩa là "thư mục mới".',
    explanation: 'New Folder là lệnh dùng để tạo thư mục mới.',
  },
  {
    id: 'fb-04',
    sentenceBefore: 'Phần mềm có công cụ tìm kiếm tệp và thư mục trên máy tính là',
    sentenceAfter: '.',
    answer: 'File Explorer',
    hint: 'Trình quản lí tệp và thư mục của Windows.',
    explanation: 'File Explorer có công cụ tìm kiếm tệp và thư mục trên máy tính.',
  },
  {
    id: 'fb-05',
    sentenceBefore: 'Thiết bị lưu trữ di động có thể dùng để sao chép và chia sẻ tệp là',
    sentenceAfter: '.',
    answer: 'USB',
    hint: 'Thiết bị nhỏ gọn cắm vào cổng máy tính.',
    explanation: 'USB là thiết bị lưu trữ di động dùng để sao chép và chia sẻ tệp.',
  },
  {
    id: 'fb-06',
    sentenceBefore: 'Trước khi rút ổ đĩa ngoài, em cần chọn',
    sentenceAfter: 'để ngắt kết nối an toàn.',
    answer: 'Eject',
    hint: 'Lệnh đẩy/ngắt thiết bị lưu trữ an toàn.',
    explanation: 'Chọn Eject trước khi rút USB giúp ngắt kết nối an toàn.',
  },
  {
    id: 'fb-07',
    sentenceBefore: 'Phần mềm đồ họa dùng để vẽ hình, tô màu và chỉnh sửa hình ảnh là',
    sentenceAfter: '.',
    answer: 'Paint',
    hint: 'Phần mềm vẽ tranh quen thuộc trên máy tính.',
    explanation: 'Paint là phần mềm đồ họa dùng để vẽ hình, tô màu và chỉnh sửa hình ảnh.',
  },
  {
    id: 'fb-08',
    sentenceBefore: 'Công cụ trong Paint dùng để chọn một phần hình ảnh là',
    sentenceAfter: '.',
    answer: 'Select',
    hint: 'Từ tiếng Anh có nghĩa là "chọn".',
    explanation: 'Công cụ Select trong Paint dùng để chọn một phần hình ảnh.',
  },
  {
    id: 'fb-09',
    sentenceBefore: 'Công cụ trong Paint dùng để viết chữ lên trang vẽ là',
    sentenceAfter: '.',
    answer: 'Text',
    hint: 'Biểu tượng hình chữ A trong Paint.',
    explanation: 'Công cụ Text trong Paint dùng để viết chữ lên trang vẽ.',
  },
  {
    id: 'fb-10',
    sentenceBefore: 'Công cụ trong Paint dùng để quay hoặc lật hình đã chọn là',
    sentenceAfter: '.',
    answer: 'Rotate',
    hint: 'Từ tiếng Anh có nghĩa là "xoay".',
    explanation: 'Công cụ Rotate trong Paint dùng để quay hoặc lật hình đã chọn.',
  },
  {
    id: 'fb-11',
    sentenceBefore: 'Trong Paint, muốn tạo thêm một hình giống hệt hình đã vẽ, em sử dụng thao tác',
    sentenceAfter: '.',
    answer: 'sao chép',
    hint: 'Lệnh Copy tiếng Việt là gì?',
    explanation: 'Thao tác sao chép (Copy) giúp nhân bản hình giống hệt hình đã vẽ trong Paint.',
  },
  {
    id: 'fb-12',
    sentenceBefore: 'Sau khi sao chép hình ảnh, em sử dụng thao tác',
    sentenceAfter: 'để tạo thêm hình mới.',
    answer: 'dán',
    hint: 'Lệnh Paste tiếng Việt là gì?',
    explanation: 'Sau khi sao chép, chọn dán (Paste) để tạo thêm một hình giống hệt.',
  },
  {
    id: 'fb-13',
    sentenceBefore: 'Trước khi rút USB khỏi máy tính, em cần thực hiện thao tác',
    sentenceAfter: 'an toàn.',
    answer: 'ngắt kết nối',
    hint: 'Thực hiện bằng lệnh Eject trước khi rút ổ đĩa.',
    explanation: 'Cần ngắt kết nối an toàn trước khi rút USB để bảo vệ dữ liệu và thiết bị.',
  },
  {
    id: 'fb-14',
    sentenceBefore: 'Khi sử dụng hình ảnh của người khác trong bài làm, em cần ghi tên',
    sentenceAfter: 'để thể hiện nguồn thông tin.',
    answer: 'tác giả',
    hint: 'Người đã tạo ra hình ảnh đó.',
    explanation: 'Ghi tên tác giả thể hiện sự tôn trọng bản quyền và ghi rõ nguồn thông tin.',
  },
  {
    id: 'fb-15',
    sentenceBefore: 'Để định dạng được một phần văn bản trong Word, bước đầu tiên là',
    sentenceAfter: '.',
    answer: 'chọn khối văn bản',
    hint: 'Bôi đen phần chữ muốn định dạng.',
    explanation: 'Trước khi định dạng, em phải chọn khối văn bản (bôi đen) phần cần chỉnh sửa.',
  },
  {
    id: 'fb-16',
    sentenceBefore: 'Trong Word, hộp thoại',
    sentenceAfter: 'được sử dụng để định dạng kí tự.',
    answer: 'Font',
    hint: 'Tên tiếng Anh có nghĩa là phông chữ.',
    explanation: 'Hộp thoại Font dùng để chỉnh phông chữ, cỡ chữ, kiểu chữ và màu chữ.',
  },
  {
    id: 'fb-17',
    sentenceBefore: 'Khi viết lại câu chuyện dựa trên truyện cổ tích Cây khế, em ghi nguồn là',
    sentenceAfter: 'truyện cổ tích Cây khế.',
    answer: 'phỏng theo',
    hint: 'Cụm từ chỉ việc viết lại dựa trên tác phẩm gốc.',
    explanation: 'Khi viết lại dựa trên một câu chuyện khác, em ghi nguồn là "phỏng theo".',
  },
  {
    id: 'fb-18',
    sentenceBefore: 'Khi sử dụng một bài thơ sưu tầm nhưng không rõ tên tác giả, em ghi nguồn là',
    sentenceAfter: '.',
    answer: 'sưu tầm',
    hint: 'Ghi nhận thông tin tìm được từ nhiều nguồn không rõ tác giả.',
    explanation: 'Nếu không rõ tên tác giả của bài thơ, em ghi nguồn là "sưu tầm".',
  },
  {
    id: 'fb-19',
    sentenceBefore: 'Khi sử dụng một câu ca dao, em có thể ghi nguồn là',
    sentenceAfter: '.',
    answer: 'ca dao Việt Nam',
    hint: 'Kho tàng văn học dân gian nước ta.',
    explanation: 'Với câu ca dao dân gian, em có thể ghi nguồn là "ca dao Việt Nam".',
  },
  {
    id: 'fb-20',
    sentenceBefore: 'Khi sử dụng hình ảnh hoặc bài viết của người khác, em cần xin phép và',
    sentenceAfter: 'thông tin.',
    answer: 'ghi rõ nguồn',
    hint: 'Nêu rõ nơi em lấy hình ảnh hoặc bài viết.',
    explanation: 'Khi sử dụng thông tin của người khác, em cần xin phép và ghi rõ nguồn thông tin.',
  },
];

export const DEFAULT_QUESTION_BANK: QuestionBankData = {
  mcq: DEFAULT_MCQ_BANK,
  trueFalse: DEFAULT_TRUE_FALSE_BANK,
  matchPairs: DEFAULT_MATCH_PAIRS,
  fillBlank: DEFAULT_FILL_BLANK_BANK,
  fillBlankWords: DEFAULT_FILL_BLANK_WORDS,
};

export const STAGE_META = {
  1: {
    id: 1 as const,
    code: '01',
    title: 'Rừng Trắc Nghiệm',
    shortTitle: '01. Rừng Trắc Nghiệm',
    subtitle: '10 câu hỏi · 4 điểm/câu · 40 điểm',
    maxScore: 40,
    totalItems: 10,
    pieceName: 'Mảnh Rừng Xanh',
  },
  2: {
    id: 2 as const,
    code: '02',
    title: 'Cầu Đúng, Sai',
    shortTitle: '02. Cầu Đúng, Sai',
    subtitle: '10 phát biểu · 2 điểm/câu · 20 điểm',
    maxScore: 20,
    totalItems: 10,
    pieceName: 'Mảnh Cầu Gỗ',
  },
  3: {
    id: 3 as const,
    code: '03',
    title: 'Hang Nối Ghép',
    shortTitle: '03. Hang Nối Ghép',
    subtitle: '8 cặp (2 lượt) · 2,5 điểm/cặp · 20 điểm',
    maxScore: 20,
    totalItems: 8,
    pieceName: 'Mảnh Hang Pha Lê',
  },
  4: {
    id: 4 as const,
    code: '04',
    title: 'Kho Báu Điền Từ',
    shortTitle: '04. Kho Báu Điền Từ',
    subtitle: '10 câu điền từ · 2 điểm/câu · 20 điểm',
    maxScore: 20,
    totalItems: 10,
    pieceName: 'Mảnh Rương Vàng',
  },
};

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildShuffledMcqRound(
  bank: McqQuestion[] = DEFAULT_MCQ_BANK,
  count = 10
): ShuffledMcqQuestion[] {
  const source = bank.length > 0 ? bank : DEFAULT_MCQ_BANK;
  const picked = shuffleArray(source).slice(0, Math.min(count, source.length));
  return picked.map((q) => {
    // Keep option order intact when an answer explicitly references A, B, or C (e.g. "Cả A, B và C")
    const referencesLetters = q.options.some((opt) => /\bCả\s+A\b/i.test(opt));
    if (referencesLetters) {
      return {
        id: q.id,
        question: q.question,
        options: [...q.options],
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    }
    const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
    const shuffled = shuffleArray(indexed);
    return {
      id: q.id,
      question: q.question,
      options: shuffled.map((item) => item.text),
      correctIndex: shuffled.findIndex((item) => item.isCorrect),
      explanation: q.explanation,
    };
  });
}

export function buildTrueFalseRound(
  bank: TrueFalseQuestion[] = DEFAULT_TRUE_FALSE_BANK,
  count = 10
): TrueFalseQuestion[] {
  const source = bank.length > 0 ? bank : DEFAULT_TRUE_FALSE_BANK;
  return shuffleArray(source).slice(0, Math.min(count, source.length));
}

export function buildFillBlankRound(
  bank: FillBlankQuestion[] = DEFAULT_FILL_BLANK_BANK,
  count = 10
): FillBlankQuestion[] {
  const source = bank.length > 0 ? bank : DEFAULT_FILL_BLANK_BANK;
  return shuffleArray(source).slice(0, Math.min(count, source.length));
}

export function buildFillBlankWordBank(words: string[], questions: FillBlankQuestion[]): string[] {
  const unique = Array.from(
    new Set([
      ...words.map((w) => w.trim()).filter(Boolean),
      ...questions.map((q) => q.answer.trim()).filter(Boolean),
    ])
  );
  return shuffleArray(unique);
}

export function computeStars(score: number): number {
  if (score >= 90) return 3;
  if (score >= 70) return 2;
  if (score >= 50) return 1;
  return 0;
}

export function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(1).replace('.', ',');
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
