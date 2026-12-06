/**
 * questions_grade8.js
 * Ngân hàng câu hỏi Ôn tập Cuối HK1 (2026 - 2027) Tin học Khối 8 - Trường Quốc Tế Á Châu (Asian School)
 * Nguồn chuẩn hóa trực tiếp từ Đề cương Ôn tập Cuối HK1.
 */

// Luôn gắn window.EXAM_DATA_G8 (kể cả khi Vite đóng gói tệp như CommonJS); Node test dùng module.exports
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  if (root) root.EXAM_DATA_G8 = data;
}(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  return {
  "grade": 8,
  "title": "Môn Tin Học Khối 8 - Trường Quốc Tế Á Châu (Asian School)",
  "practiceQuestions": [
    {
      "id": 1,
      "question": "Chiếc máy tính cơ học Pascaline, ra đời năm 1642, do nhà bác học nào chế tạo?",
      "options": [
        "Blaise Pascal.",
        "Gottfried Leibniz.",
        "Charles Babbage.",
        "Howard Aiken."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 2,
      "question": "Theo kiến trúc Von Neumann, máy tính gồm những thành phần nào?",
      "options": [
        "Màn hình, bàn phím, chuột, loa và dây cáp nối giữa chúng.",
        "Bánh răng, rơ le, thẻ đục lỗ và trục quay nối giữa chúng.",
        "Bộ xử lí, bộ nhớ, các cổng vào – ra và đường truyền giữa chúng.",
        "Bộ xử lí, Internet, phần mềm ứng dụng và máy in kết nối."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 3,
      "question": "Máy tính ENIAC, có thể thực hiện 5000 phép cộng mỗi giây, thuộc thế hệ máy tính điện tử nào?",
      "options": [
        "Thế hệ thứ hai.",
        "Thế hệ thứ ba.",
        "Thế hệ thứ nhất.",
        "Thế hệ thứ tư."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 4,
      "question": "Máy tính thế hệ thứ ba (1965 – 1974) được chế tạo dựa trên công nghệ nào?",
      "options": [
        "Mạch tích hợp (IC).",
        "Đèn điện tử chân không.",
        "Rơ le điện – cơ.",
        "Mạch tích hợp cỡ siêu lớn (ULSI)."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 5,
      "question": "Vì sao máy tính thế hệ thứ hai có kích thước nhỏ hơn, tiêu thụ ít điện năng hơn và chạy nhanh hơn máy tính thế hệ thứ nhất?",
      "options": [
        "Vì bóng bán dẫn đã thay thế đèn điện tử chân không.",
        "Vì máy tính được kết nối với mạng Internet toàn cầu.",
        "Vì thẻ đục lỗ được thay bằng bàn phím và màn hình.",
        "Vì máy được chế tạo từ mạch tích hợp cỡ siêu lớn."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 6,
      "question": "Thứ tự nào sau đây thể hiện đúng sự thay đổi thành phần điện tử chính của máy tính qua năm thế hệ?",
      "options": [
        "Bóng bán dẫn → đèn điện tử chân không → mạch tích hợp → mạch tích hợp cỡ rất lớn → mạch tích hợp cỡ siêu lớn.",
        "Đèn điện tử chân không → bóng bán dẫn → mạch tích hợp → mạch tích hợp cỡ rất lớn → mạch tích hợp cỡ siêu lớn.",
        "Đèn điện tử chân không → mạch tích hợp → bóng bán dẫn → mạch tích hợp cỡ siêu lớn → mạch tích hợp cỡ rất lớn.",
        "Mạch tích hợp → bóng bán dẫn → đèn điện tử chân không → mạch tích hợp cỡ rất lớn → mạch tích hợp cỡ siêu lớn."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 7,
      "question": "Thông tin số là gì?",
      "options": [
        "Thông tin được in trên giấy rồi chụp lại để cất giữ trong album ảnh của gia đình.",
        "Thông tin được mã hoá thành dãy bit để trao đổi trong môi trường số.",
        "Thông tin gồm các con số được ghi chép trong sổ sách kế toán của một cửa hàng.",
        "Thông tin được truyền miệng từ người này sang người khác trong cùng một lớp học."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 8,
      "question": "Đặc điểm nào sau đây là đặc điểm của thông tin số?",
      "options": [
        "Xem được ở nơi lưu bản gốc, không xem từ xa được.",
        "Bị mất ở máy người gửi khi đã gửi cho người khác.",
        "Dễ dàng được nhân bản và chia sẻ cho nhiều người.",
        "Không thể chỉnh sửa được sau khi đã tạo ra."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 9,
      "question": "Vì sao thông tin số khó bị xoá bỏ hoàn toàn?",
      "options": [
        "Vì nó có thể đã được sao chép, lưu ở nhiều thiết bị, ứng dụng.",
        "Vì nó được in ra giấy ngay sau khi tạo để làm bản lưu dự phòng.",
        "Vì người dùng không có quyền xoá tệp trên thiết bị của chính mình.",
        "Vì máy tính tự khoá các tệp lại sau khi đã được lưu lần đầu tiên."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 10,
      "question": "An dùng ảnh ruộng bậc thang chụp ở Lào Cai làm nền cho ảnh của mình rồi đăng lên mạng. Ví dụ này minh hoạ đặc điểm nào của thông tin số?",
      "options": [
        "Ảnh đăng lên mạng phản ánh chính xác nơi người đăng đã từng đến thăm.",
        "Thông tin số dễ bị chỉnh sửa, có thể không phản ánh đúng sự thật.",
        "Thông tin số không thể chia sẻ tiếp được sau khi đã được chỉnh sửa lại.",
        "Thông tin số được lưu trên điện thoại của người chụp, không lưu ở nơi khác."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 11,
      "question": "Vì sao việc biết khai thác nguồn thông tin đáng tin cậy lại quan trọng?",
      "options": [
        "Vì giúp em đưa ra những quyết định đúng đắn.",
        "Vì giúp em tìm được nhiều kết quả tìm kiếm hơn.",
        "Vì giúp máy tính của em chạy nhanh hơn trước.",
        "Vì giúp em không cần đọc thông tin quá kĩ càng."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 12,
      "question": "Để tìm hiểu quy định tuyển sinh vào lớp 10 năm nay, nguồn thông tin nào đáng tin cậy nhất?",
      "options": [
        "Bình luận của một phụ huynh trên mạng xã hội.",
        "Cổng thông tin của Sở Giáo dục và Đào tạo.",
        "Bài chia sẻ kinh nghiệm trên một diễn đàn.",
        "Tin nhắn được chuyển tiếp trong nhóm lớp."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 13,
      "question": "Trang web có địa chỉ kết thúc bằng \".gov.vn\" là trang thông tin của tổ chức nào?",
      "options": [
        "Một doanh nghiệp tư nhân.",
        "Diễn đàn của người sử dụng.",
        "Trang cá nhân của một người.",
        "Cơ quan nhà nước Việt Nam."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 14,
      "question": "Khi ghi chép kết quả tìm kiếm để tham khảo, em nên ghi lại những thông tin nào?",
      "options": [
        "Nội dung, địa chỉ trang web, nguồn gốc, thời gian.",
        "Tên của máy tìm kiếm mà em đã sử dụng để tìm.",
        "Màu nền và phông chữ của trang web đã tìm được.",
        "Số lượng quảng cáo xuất hiện trên trang web đó."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 15,
      "question": "Để tìm hiểu cách sử dụng một chiếc máy giặt mới mua, nguồn thông tin nào nên được tham khảo trước tiên?",
      "options": [
        "Lời khuyên của một người hàng xóm.",
        "Sách hướng dẫn của nhà sản xuất.",
        "Bình luận trên một diễn đàn mua bán.",
        "Video của một người không rõ danh tính."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 16,
      "question": "Một kết quả tìm kiếm về năng lượng tái tạo được đăng từ năm 2008, một kết quả khác từ năm 2022. Khi trình bày tình hình hiện nay, em nên ưu tiên kết quả nào? Vì sao?",
      "options": [
        "Kết quả năm 2008, vì thông tin càng cũ thì càng chính xác hơn.",
        "Kết quả năm 2022, vì thông tin mới, phản ánh tình hình gần đây.",
        "Kết quả năm 2008, vì nó xuất hiện trước trong danh sách tìm kiếm.",
        "Chọn ngẫu nhiên một trong hai, vì thời gian không ảnh hưởng gì."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 17,
      "question": "Hành vi nào sau đây là vi phạm pháp luật khi sử dụng công nghệ kĩ thuật số?",
      "options": [
        "Chụp ảnh phong cảnh khi đi dã ngoại cùng lớp.",
        "Ghi âm bài giảng khi được thầy cô cho phép.",
        "Quay video buổi biểu diễn văn nghệ của lớp em.",
        "Quay lén phim đang chiếu trong rạp chiếu phim."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 18,
      "question": "Hành vi nào sau đây là biểu hiện thiếu văn hoá khi sử dụng công nghệ kĩ thuật số?",
      "options": [
        "Chia sẻ kinh nghiệm học tập hữu ích cho các bạn.",
        "Gửi lời chúc mừng sinh nhật thầy cô qua thư điện tử.",
        "Dùng lời lẽ xúc phạm người khác trên mạng xã hội.",
        "Bình luận góp ý lịch sự dưới bài viết của bạn bè."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 19,
      "question": "Sử dụng phần mềm bẻ khoá (crack) là hành vi như thế nào?",
      "options": [
        "Cách tiết kiệm chi phí hợp pháp.",
        "Cách cài phần mềm an toàn nhất.",
        "Được phép nếu dùng ở nhà riêng.",
        "Vi phạm bản quyền phần mềm."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 20,
      "question": "Để sử dụng ảnh Khoa chụp một cách đúng đắn khi đăng lên trang cá nhân, An nên làm gì?",
      "options": [
        "Chỉnh sửa thật nhiều để ảnh khác hẳn ảnh gốc.",
        "Đăng ảnh lên nhưng để chế độ bạn bè xem được.",
        "Đăng ảnh vào buổi tối để ít người nhìn thấy hơn.",
        "Xin phép Khoa và ghi rõ người chụp là Khoa."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 21,
      "question": "Vì sao tải về các tệp bài hát, video có bản quyền để sử dụng khi chưa được phép là vi phạm?",
      "options": [
        "Vì làm đầy bộ nhớ của máy tính cá nhân.",
        "Vì xâm phạm quyền lợi hợp pháp của tác giả.",
        "Vì làm chậm tốc độ kết nối Internet của gia đình.",
        "Vì tệp tải về có dung lượng lớn hơn tệp gốc."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 22,
      "question": "Chương trình máy tính là gì?",
      "options": [
        "Dãy lệnh điều khiển máy tính thực hiện một thuật toán.",
        "Một bức tranh được vẽ bằng phần mềm đồ hoạ trên máy tính.",
        "Tập hợp các thiết bị phần cứng bên trong thân máy tính.",
        "Bản mô tả thuật toán bằng lời nói của người lập trình viên."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 23,
      "question": "Ngoài cách liệt kê các bước bằng ngôn ngữ tự nhiên, thuật toán còn có thể được mô tả bằng cách nào?",
      "options": [
        "Bảng tính điện tử.",
        "Thư điện tử.",
        "Bài trình chiếu.",
        "Sơ đồ khối."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 24,
      "question": "Trong Scratch, chương trình được tạo ra bằng cách nào?",
      "options": [
        "Gõ từng dòng lệnh bằng tiếng Anh vào cửa sổ đen.",
        "Kéo thả và ghép nối các khối lệnh có sẵn.",
        "Vẽ sơ đồ khối trên giấy rồi quét vào máy tính.",
        "Nói các câu lệnh vào micro để máy tự ghi lại."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 25,
      "question": "Vì sao nói chương trình là một cách mô tả thuật toán?",
      "options": [
        "Vì chương trình được viết bằng ngôn ngữ tự nhiên để con người đọc hiểu dễ dàng.",
        "Vì mỗi bước của thuật toán được thể hiện bằng lệnh mà máy tính thực hiện được.",
        "Vì chương trình được vẽ bằng các hình chữ nhật, hình thoi giống như sơ đồ khối.",
        "Vì chương trình chạy được trên máy tính có cài phần mềm soạn thảo văn bản."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 26,
      "question": "Muốn nhân vật đi theo đường đi là hình vuông, cần thay đổi những con số nào trong chương trình vẽ tam giác đều?",
      "options": [
        "Độ dài cạnh thành 90 bước, giữ nguyên số lần lặp và góc quay.",
        "Số lần lặp thành 4 và góc quay thành 90 độ.",
        "Số lần lặp thành 3 và góc quay thành 60 độ.",
        "Góc quay thành 360 độ và số lần lặp thành 1 lần."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 27,
      "question": "Ngôn ngữ lập trình Scratch có những kiểu dữ liệu nào?",
      "options": [
        "Kiểu số, kiểu ngày tháng và kiểu tiền tệ.",
        "Kiểu hình ảnh, kiểu âm thanh và kiểu video.",
        "Kiểu số nguyên, kiểu thập phân và kiểu phần trăm.",
        "Kiểu số, kiểu xâu kí tự và kiểu lôgic."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 28,
      "question": "Trong lập trình, biến được dùng để làm gì?",
      "options": [
        "Lưu một giá trị cố định suốt chương trình.",
        "Vẽ hình nhân vật lên sân khấu của chương trình.",
        "Phát âm thanh khi người dùng bấm vào lá cờ xanh.",
        "Lưu trữ giá trị có thể thay đổi khi chạy chương trình."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 29,
      "question": "Hằng là gì?",
      "options": [
        "Giá trị không đổi khi thực hiện chương trình.",
        "Giá trị thay đổi sau mỗi lần thực hiện vòng lặp.",
        "Tên của một nhân vật trong chương trình Scratch.",
        "Một lệnh dùng để nhập dữ liệu từ bàn phím vào."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 30,
      "question": "Biểu thức (80 < 50) và (50 = 50) trả lại giá trị nào?",
      "options": [
        "true",
        "50",
        "false",
        "130"
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 31,
      "question": "Với bán kính r = 5, biểu thức tính chu vi đường tròn 2 × 3.14 × r trả lại giá trị nào và thuộc kiểu dữ liệu gì?",
      "options": [
        "31.4, kiểu xâu kí tự.",
        "78.5, kiểu số.",
        "true, kiểu lôgic.",
        "31.4, kiểu số."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 32,
      "question": "Ba cấu trúc điều khiển cơ bản dùng để mô tả thuật toán là gì?",
      "options": [
        "Tuần tự, đồ hoạ và âm thanh.",
        "Tuần tự, rẽ nhánh và lặp.",
        "Biến, hằng và biểu thức số học.",
        "Nhập dữ liệu, xử lí và in ấn."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 33,
      "question": "Cấu trúc rẽ nhánh trong Scratch có những dạng nào?",
      "options": [
        "Dạng ngắn gọn và dạng mở rộng.",
        "Dạng khuyết và dạng đầy đủ.",
        "Dạng bên trong và dạng bên ngoài.",
        "Dạng số và dạng chữ."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 34,
      "question": "Scratch có những loại khối lệnh lặp nào?",
      "options": [
        "Lặp hai lần, lặp ba lần và lặp bốn lần cố định trong chương trình.",
        "Lặp theo màu sắc, lặp theo âm thanh và lặp theo hình dạng nhân vật.",
        "Lặp với số lần định trước, lặp vô hạn, lặp có điều kiện kết thúc.",
        "Lặp khi bấm phím, lặp khi bấm chuột và lặp khi bấm lá cờ xanh."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 35,
      "question": "Đoạn lệnh: lặp lại 4 lần {di chuyển 100 bước; xoay 90 độ} sẽ vẽ được hình gì?",
      "options": [
        "Hình vuông.",
        "Hình tam giác đều.",
        "Hình ngũ giác đều.",
        "Hình lục giác đều."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 36,
      "question": "Khi nào nên dùng cấu trúc rẽ nhánh dạng đầy đủ thay cho dạng khuyết?",
      "options": [
        "Khi cần thực hiện một việc lúc điều kiện đúng, không làm gì khi điều kiện sai.",
        "Khi muốn lặp lại một khối lệnh với số lần được biết trước trong chương trình.",
        "Khi muốn các lệnh được thực hiện lần lượt từ trên xuống dưới không điều kiện.",
        "Khi cần thực hiện việc khác nhau cho cả hai trường hợp điều kiện đúng và sai."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 37,
      "question": "Cấu trúc nào được thể hiện khi chương trình thông báo \"Quá thấp\" nếu trả lời nhỏ hơn số bí mật, ngược lại thông báo \"Quá cao\"?",
      "options": [
        "Cấu trúc lặp có điều kiện.",
        "Cấu trúc tuần tự đơn giản.",
        "Cấu trúc rẽ nhánh dạng đầy đủ.",
        "Cấu trúc rẽ nhánh dạng khuyết."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 38,
      "question": "Kiểm thử chương trình là gì?",
      "options": [
        "Viết lại toàn bộ chương trình bằng một ngôn ngữ lập trình khác.",
        "In chương trình ra giấy để nộp cho thầy cô chấm điểm.",
        "Chạy thử chương trình để phát hiện những tình huống bất thường.",
        "Xoá các biến trong chương trình để chương trình chạy nhanh hơn."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 39,
      "question": "Có những loại lỗi chương trình nào được nêu trong bài?",
      "options": [
        "Lỗi cú pháp và lỗi lôgic.",
        "Lỗi màn hình và lỗi bàn phím.",
        "Lỗi điện và lỗi mạng Internet.",
        "Lỗi âm thanh và lỗi hình ảnh."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 40,
      "question": "Lỗi lôgic (lỗi ngữ nghĩa) là lỗi như thế nào?",
      "options": [
        "Lệnh viết sai quy tắc nên chương trình không chạy được ngay từ đầu.",
        "Máy tính không đủ bộ nhớ để mở được tệp chương trình đã được lưu.",
        "Lệnh đúng cú pháp nhưng chương trình thực hiện không đúng kịch bản.",
        "Chương trình chạy đúng kịch bản nhưng giao diện chưa đẹp mắt."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    }
  ],
  "practiceEssayQuestions": [
    {
      "id": 1,
      "num": 1,
      "pointsText": "1,00 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Hành động của bạn em vi phạm ở điểm nào?"
        },
        {
          "letter": "b",
          "text": "Em có cảnh báo và lời khuyên gì với bạn?"
        }
      ],
      "context": "Bạn em quay video cảnh một nhóm học sinh đánh nhau và đăng lên mạng xã hội.",
      "modelAnswer": "a) Nêu được đây là lan truyền nội dung bạo lực, vi phạm đạo đức và pháp luật (0,25 điểm); nêu được gây tổn thương, xâm phạm hình ảnh của người trong video (0,25 điểm).\nb) Nêu được lời khuyên gỡ video xuống (0,25 điểm); nêu được cách xử lí đúng là báo cho thầy cô hoặc người có trách nhiệm (0,25 điểm)."
    },
    {
      "id": 2,
      "num": 2,
      "pointsText": "1,00 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Nếu bỏ lệnh hạ bút, kết quả chạy chương trình thay đổi thế nào?"
        },
        {
          "letter": "b",
          "text": "Sửa chương trình để nhân vật vẽ tam giác có cạnh dài gấp đôi."
        }
      ],
      "context": "Chương trình điều khiển nhân vật vẽ tam giác đều gồm các lệnh: khi bấm lá cờ xanh; hạ bút; lặp lại 3 lần {di chuyển 60 bước; quay trái 120 độ}.",
      "modelAnswer": "a) Nêu được nhân vật vẫn di chuyển theo đường tam giác (0,25 điểm); nêu được không để lại nét vẽ trên sân khấu (0,25 điểm).\nb) Nêu được đổi lệnh di chuyển thành 120 bước (0,25 điểm); nêu được giữ nguyên số lần lặp 3 và góc quay 120 độ (0,25 điểm)."
    },
    {
      "id": 3,
      "num": 3,
      "pointsText": "1,00 điểm",
      "subItems": [],
      "context": "Em hãy mô tả thuật toán (liệt kê các bước) và các khối lệnh Scratch cần dùng để viết chương trình nhập một số nguyên n từ bàn phím rồi thông báo n là số chẵn hay số lẻ.",
      "modelAnswer": "Nêu được bước hỏi và nhận giá trị n từ bàn phím (lệnh \"hỏi ... và đợi\") (0,25 điểm).\n Nêu được điều kiện kiểm tra n chia lấy dư cho 2 bằng 0 (0,25 điểm).\nNêu được dùng rẽ nhánh dạng đầy đủ \"nếu ... thì ... nếu không thì\" (0,25 điểm).\nNêu được nhánh đúng thông báo \"số chẵn\", nhánh sai thông báo \"số lẻ\" (0,25 điểm)."
    }
  ]
};
}));
