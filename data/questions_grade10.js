/**
 * questions_grade10.js
 * Ngân hàng câu hỏi Ôn tập Cuối HK1 (2026 - 2027) Tin học Khối 10 - Trường Quốc Tế Á Châu (Asian School)
 * Nguồn chuẩn hóa trực tiếp từ Đề cương Ôn tập Cuối HK1.
 */

// Luôn gắn window.EXAM_DATA_G10 (kể cả khi Vite đóng gói tệp như CommonJS); Node test dùng module.exports
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  if (root) root.EXAM_DATA_G10 = data;
}(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  return {
  "grade": 10,
  "title": "Môn Tin Học Khối 10 - Trường Quốc Tế Á Châu (Asian School)",
  "practiceQuestions": [
    {
      "id": 1,
      "question": "Giả sử x = 5 và y = \"10\". Vì sao biểu thức x + y gây lỗi trong Python?",
      "options": [
        "Vì không thể cộng trực tiếp số nguyên với xâu kí tự.",
        "Vì biến y chưa được khai báo kiểu dữ liệu trước khi thực hiện phép cộng.",
        "Vì Python chỉ thực hiện phép cộng giữa hai giá trị cùng kiểu dữ liệu.",
        "Vì phép cộng không cho phép sử dụng xâu kí tự làm toán hạng."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 2,
      "question": "Trong Python, với hai số nguyên dương, phép toán // dùng để làm gì?",
      "options": [
        "Lấy số dư của phép chia nguyên.",
        "Tính luỹ thừa của một số nguyên.",
        "Chia lấy kết quả là số thực.",
        "Chia lấy thương nguyên (làm tròn xuống)."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 3,
      "question": "Một hệ thống tưới cây IoT chỉ tưới khi độ ẩm đất thấp hơn 30%. Cảm biến đo được 25%, hệ thống bật tưới. Nếu cảm biến bị lỗi và gửi giá trị 45% dù đất đang khô, điều gì dễ xảy ra nhất?",
      "options": [
        "Hệ thống tưới liên tục dù đất đã đủ ẩm",
        "Hệ thống tự tăng độ ẩm đất lên mức cài đặt",
        "Hệ thống ngắt kết nối Internet để bảo vệ cây",
        "Hệ thống không tưới dù cây đang cần nước"
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 4,
      "question": "Đoạn chương trình sau in kết quả nào nếu người dùng lần lượt nhập 12 và 8?\na = input(\"Nhập a: \")\nb = input(\"Nhập b: \")\nprint(a + b)",
      "options": [
        "20",
        "20.0",
        "12 8",
        "128"
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 5,
      "question": "Phép toán nào dùng để tính luỹ thừa trong Python?",
      "options": [
        "//",
        "**",
        "%",
        "^"
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 6,
      "question": "Để vẽ đoạn nét đứt ngăn giữa \"thời gian\" và \"địa điểm\" trên tờ rơi, em điều chỉnh mục nào trong hộp thoại Fill and Stroke?",
      "options": [
        "Rounded trong thuộc tính của hình sao.",
        "Dashes trong Stroke style.",
        "Fill trong phần màu tô.",
        "Opacity của màu tô nền."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 7,
      "question": "Trong Windows Defender, kiểu quét nào quét các vị trí có nguy cơ cao dễ bị phần mềm độc hại xâm nhập?",
      "options": [
        "Quét ngoại tuyến (Offline scan).",
        "Quét nhanh (Quick scan).",
        "Quét hết (Full scan).",
        "Quét theo yêu cầu (Custom scan)."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 8,
      "question": "Một trường học sử dụng phần mềm để quản lí hồ sơ, điểm và kết quả học tập của học sinh. Lợi ích trực tiếp của ứng dụng này là gì?",
      "options": [
        "Hỗ trợ lưu trữ, tra cứu và tổng hợp thông tin thuận tiện.",
        "Thay thế toàn bộ công việc giảng dạy và đánh giá kết quả học tập của giáo viên.",
        "Tự bảo đảm mọi dữ liệu nhập vào đều chính xác mà không cần người dùng kiểm tra.",
        "Cho phép công khai toàn bộ hồ sơ học sinh mà không cần thiết lập quyền truy cập."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 9,
      "question": "Sau lệnh >>> a, b = 10, 3, biểu thức a // b và a % b lần lượt có giá trị là bao nhiêu?",
      "options": [
        "3.33 và 1.",
        "3 và 0.",
        "3 và 1.",
        "1 và 3."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 10,
      "question": "Trong đồ hoạ vectơ, hình ảnh được xác định như thế nào?",
      "options": [
        "Theo độ phân giải của máy ảnh khi chụp ảnh gốc.",
        "Theo các đường nét tính bằng phương trình toán học.",
        "Theo tập hợp các điểm ảnh, mỗi điểm ảnh có một màu riêng.",
        "Theo số lượng màu có trong bảng màu của phần mềm."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 11,
      "question": "Thông tin nào sau đây cần được giữ bí mật để bảo vệ tài khoản cá nhân?",
      "options": [
        "Tên môn học yêu thích.",
        "Nội dung thông báo công khai của trường.",
        "Mật khẩu đăng nhập.",
        "Tên một địa danh nổi tiếng."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 12,
      "question": "Trong Inkscape, thuộc tính Width tại thẻ Stroke style của hộp thoại Fill and Stroke xác định yếu tố nào?",
      "options": [
        "Độ dày của nét vẽ.",
        "Chiều rộng của đối tượng.",
        "Khoảng cách giữa các đối tượng.",
        "Độ trong suốt của nét vẽ."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 13,
      "question": "Xét đoạn lệnh trong Python: “a = input()” và “b = 12”. Nhận xét nào đúng về kiểu dữ liệu của a và b?",
      "options": [
        "a là xâu kí tự, còn b là số nguyên",
        "a và b đều là số nguyên sau khi gán",
        "a là số nguyên, còn b là xâu kí tự",
        "a và b đều là xâu kí tự khi lưu trong biến"
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 14,
      "question": "Một cảm biến bị lỗi gửi số liệu nhiệt độ cao hơn thực tế vào máy tính. Máy tính thực hiện đúng các phép tính nhưng đưa ra dự báo không phù hợp. Nguyên nhân hợp lí nhất là gì?",
      "options": [
        "Dữ liệu đầu vào sai có thể làm thông tin đầu ra sai lệch.",
        "Tốc độ xử lí cao luôn làm kết quả thiếu chính xác.",
        "Mọi chương trình dự báo đều không sử dụng dữ liệu đầu vào.",
        "Máy tính không thể xử lí dữ liệu nhiệt độ."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 15,
      "question": "Câu lệnh nào dùng để nhập một số nguyên và gán cho biến n?",
      "options": [
        "n = int(input(\"Nhập n: \"))",
        "n = print(\"Nhập n: \")",
        "n = str(input(\"Nhập n: \"))",
        "n = type(input(\"Nhập n: \"))"
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 16,
      "question": "Hai cách viết 12 và \"12\" khác nhau như thế nào trong Python?",
      "options": [
        "Cả hai đều là chú thích.",
        "12 là số nguyên, còn \"12\" là xâu kí tự.",
        "Cả hai đều là số nguyên.",
        "12 là xâu kí tự, còn \"12\" là số nguyên."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 17,
      "question": "Trong Python, phát biểu nào phân biệt đúng chế độ tương tác và chế độ soạn thảo?",
      "options": [
        "Chế độ tương tác chỉ viết văn bản; chế độ soạn thảo chỉ chạy phép tính",
        "Chế độ tương tác thực hiện lệnh ngay; chế độ soạn thảo viết và lưu chương trình",
        "Chế độ tương tác không hiển thị kết quả; chế độ soạn thảo luôn tự chạy",
        "Chế độ tương tác dùng cho số; chế độ soạn thảo chỉ dùng cho xâu"
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 18,
      "question": "Một học sinh nhận đường dẫn yêu cầu đăng nhập tài khoản trường để xem danh sách nhận học bổng. Trang web có địa chỉ gần giống trang chính thức nhưng thêm một kí tự. Cách xử lí an toàn nhất là gì?",
      "options": [
        "Chuyển đường dẫn cho bạn bè để cùng xác nhận thông tin",
        "Điền thông tin cá nhân nhưng bỏ trống số điện thoại",
        "Không đăng nhập và xác minh đường dẫn qua kênh chính thức",
        "Đăng nhập thử bằng mật khẩu cũ để kiểm tra trang web"
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 19,
      "question": "Máy tính hỗ trợ dự báo thời tiết, giải mã gen, mô phỏng công trình là ví dụ về đóng góp nào của tin học?",
      "options": [
        "Quản lý tài khoản và giao dịch ngân hàng.",
        "Giải quyết các bài toán khoa học kĩ thuật.",
        "Tự động hóa quy trình bán hàng trực tuyến.",
        "Thay đổi thói quen giao tiếp cộng đồng."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 20,
      "question": "Dãy đơn vị nào sau đây được sắp xếp theo dung lượng tăng dần?",
      "options": [
        "KB → Byte → MB → TB → GB.",
        "Byte → KB → MB → GB → TB.",
        "Byte → MB → KB → GB → TB.",
        "MB → KB → Byte → GB → TB."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 21,
      "question": "Lệnh nào chuyển đổi số nguyên hoặc xâu kí tự biểu diễn số hợp lệ thành số thực?",
      "options": [
        "type()",
        "float()",
        "int()",
        "str()"
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 22,
      "question": "Một nhà máy sử dụng cảm biến để theo dõi máy móc, phần mềm phân tích dữ liệu và robot điều chỉnh hoạt động sản xuất. Đặc điểm nào thể hiện rõ sự kết hợp giữa thế giới vật lí và môi trường số?",
      "options": [
        "Các sản phẩm được phân loại và đóng gói trước khi chuyển đến nơi tiêu thụ.",
        "Dữ liệu máy móc được phần mềm phân tích để điều khiển sản xuất.",
        "Máy móc và robot được bố trí trong cùng một nhà xưởng để thuận tiện bảo trì.",
        "Robot được thiết kế có hình dạng giống con người để thực hiện công việc."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 23,
      "question": "Quy tắc nào sau đây đúng khi đặt tên biến trong Python?",
      "options": [
        "Không bắt đầu bằng chữ số.",
        "Không phân biệt chữ hoa, thường.",
        "Được chứa dấu cách.",
        "Được bắt đầu bằng chữ số."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 24,
      "question": "Trong phần mềm đồ hoạ, muốn tạo một hình chữ nhật không có màu bên trong nhưng có đường viền xanh, cần thiết lập thuộc tính nào?",
      "options": [
        "Đặt màu trang vẽ xanh và tăng độ dày của hình",
        "Chọn nền trong suốt và đổi kích thước trang giấy",
        "Bật màu tô xanh và đặt độ mờ của nét viền bằng không",
        "Tắt màu tô và đặt màu nét viền thành xanh"
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 25,
      "question": "Lệnh >>> print(\"3 + 7 =\", 3+7) cho kết quả nào?",
      "options": [
        "\"3 + 7 =\" 10",
        "10 = 3 + 7",
        "3 + 7 = 10",
        "3 + 7 = 3+7"
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 26,
      "question": "Cho chương trình trong Python:\na = 8\nb = 3\nprint(a / b)\nKết quả của biểu thức thuộc kiểu nào trong Python?",
      "options": [
        "Giá trị logic",
        "Số nguyên",
        "Xâu kí tự",
        "Số thực"
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 27,
      "question": "Cho chương trình trong Python:\nx = int(input())\ny = x + 5\nprint(y)\nNếu nhập 12 thì màn hình hiển thị gì?",
      "options": [
        "17",
        "7",
        "12",
        "125"
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 28,
      "question": "Cho đoạn lệnh trong Python:\nx = 5\nx = x + 2\nx = x * 3\nGiá trị cuối cùng của “x” là bao nhiêu?",
      "options": [
        "21",
        "10",
        "17",
        "15"
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 29,
      "question": "Trong Python, kiểu dữ liệu số thực có tên là gì?",
      "options": [
        "int",
        "str",
        "float",
        "bool"
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 30,
      "question": "Khi phóng to một hình vectơ nhiều lần, hình thường vẫn sắc nét vì lí do nào?",
      "options": [
        "Hình luôn được phần mềm tự động chụp lại khi phóng to",
        "Hình được chuyển thành video có độ phân giải cao",
        "Hình được lưu bằng số lượng điểm ảnh cố định rất lớn",
        "Hình được mô tả bằng đường nét và thuộc tính toán học"
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 31,
      "question": "Một trạm dự báo thời tiết sử dụng các cảm biến đo nhiệt độ, độ ẩm và áp suất không khí để thu thập dữ liệu đầu vào cho hệ thống dự báo. Nếu một số cảm biến bị hỏng hoặc đặt sai vị trí, nguyên nhân chính dẫn đến kết quả dự báo bị sai lệch là gì?",
      "options": [
        "Dữ liệu đầu vào cảm biến thu thập bị thiếu hoặc sai lệch, khiến thông tin dự báo xử lí ra không chính xác.",
        "Hệ thống dự báo tự tạo ra kết quả hoàn toàn không phụ thuộc vào dữ liệu cảm biến.",
        "Cảm biến chỉ có chức năng hiển thị kết quả dự báo chứ không tham gia thu thập dữ liệu.",
        "Kết quả dự báo vẫn luôn chính xác tuyệt đối dù dữ liệu đầu vào bị thiếu hoặc sai lệch."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 32,
      "question": "Trong Inkscape, hai thuộc tính Rx và Ry của đối tượng hình chữ nhật dùng để điều chỉnh yếu tố nào?",
      "options": [
        "Chiều rộng và chiều cao của hình.",
        "Tọa độ vị trí của hình trên trang.",
        "Tỉ lệ co giãn của hình theo hai phương.",
        "Bán kính bo góc theo phương ngang và phương dọc."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 33,
      "question": "Chức năng đặc trưng của Keylogger là gì?",
      "options": [
        "Ghi lại các thao tác gõ phím của người dùng.",
        "Mã hoá dữ liệu trên thiết bị để yêu cầu tiền chuộc.",
        "Hiển thị các nội dung quảng cáo không mong muốn.",
        "Tự nhân bản và lây lan qua hệ thống mạng."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 34,
      "question": "Vì sao kết quả Quick scan trong Microsoft Defender Antivirus không phát hiện nguy cơ chưa đủ để khẳng định một thư mục cụ thể trên USB đã được kiểm tra?",
      "options": [
        "Quick scan chỉ kiểm tra các thiết bị lưu trữ ngoài.",
        "Quick scan chỉ kiểm tra những tệp vừa được tải xuống.",
        "Phạm vi quét nhanh không bảo đảm bao gồm thư mục USB đó.",
        "Quick scan chỉ kiểm tra các tệp đã được người dùng mở."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 35,
      "question": "Với lệnh n = input(\"Nhập n: \"), nếu người dùng gõ 25 rồi nhấn Enter, biến n nhận giá trị nào?",
      "options": [
        "Số nguyên 25.",
        "Số thực 25.0.",
        "Xâu \"25\".",
        "Giá trị logic True."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 36,
      "question": "Nguy cơ nào sau đây có thể gặp khi tham gia các hoạt động trên Internet?",
      "options": [
        "Màn hình máy tính bị đổi màu khi truy cập mạng.",
        "Bàn phím bị hỏng khi gõ địa chỉ trang web lạ.",
        "Máy tính tự động chạy nhanh hơn khi được kết nối mạng lâu ngày.",
        "Tin giả, lừa đảo, lộ thông tin cá nhân, nghiện mạng."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 37,
      "question": "Môi trường lập trình IDLE của Python có những chế độ làm việc nào?",
      "options": [
        "Chế độ gõ lệnh trực tiếp và chế độ soạn thảo.",
        "Chế độ trực tuyến và chế độ ngoại tuyến.",
        "Chế độ đồ hoạ và chế độ văn bản thuần tuý.",
        "Chế độ quản trị viên và chế độ người dùng khách."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 38,
      "question": "Khi phần mềm diệt virus phát hiện một tệp có hành vi đáng ngờ, cách hoạt động phù hợp nhất là gì?",
      "options": [
        "Tự động gửi tệp đó cho mọi người trong danh bạ máy tính",
        "Đổi tên tệp để chương trình không thể nhận diện được nữa",
        "Đối chiếu dấu hiệu nguy hiểm rồi cảnh báo hoặc cách li tệp",
        "Xoá toàn bộ dữ liệu trong thư mục chứa tệp đáng ngờ"
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25
    },
    {
      "id": 39,
      "question": "Trong Inkscape, khi muốn chỉnh độ dày và kiểu nét viền của một đối tượng, bảng thuộc tính phù hợp nhất là gì?",
      "options": [
        "Layers and Objects, mục Object Name",
        "Document Properties, mục Page Size",
        "Export Image, mục Resolution",
        "Fill and Stroke, mục Stroke Style"
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 40,
      "question": "Xe tự hành dùng cảm biến thu thập dữ liệu về biển báo, phương tiện, chướng ngại vật để tính tốc độ và hướng đi rồi gửi quyết định cho xe. Ví dụ này minh hoạ điều gì của CMCN 4.0?",
      "options": [
        "Sự thay thế lao động thủ công bằng máy hơi nước.",
        "Sự kết hợp giữa hệ thống thực và hệ thống ảo.",
        "Sự phổ biến của điện năng trong sản xuất.",
        "Sự ra đời của dây chuyền sản xuất tập trung."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 41,
      "question": "Trong Python 3, khi thực hiện thành công, hàm input() trả về giá trị thuộc kiểu dữ liệu nào?",
      "options": [
        "int",
        "str",
        "float",
        "bool"
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 42,
      "question": "Chương trình: ten = input(\"Nhập họ tên: \") rồi tuoi = int(input(\"Nhập tuổi: \")) và print(\"Bạn\", ten, tuoi, \"tuổi\"). Nhập Hoà Bình và 15 thì kết quả là gì?",
      "options": [
        "Bạn Hoà Bình 15 tuổi",
        "BạnHoà Bình15tuổi",
        "Bạn ten tuoi tuổi",
        "Bạn \"Hoà Bình\" 15 tuổi"
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 43,
      "question": "Thuộc tính Rounded của hình đa giác, hình sao dùng để điều chỉnh yếu tố nào?",
      "options": [
        "Vị trí của hình trên trang.",
        "Độ cong tại các đỉnh của hình.",
        "Màu sắc của hình.",
        "Số lượng đối tượng."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 44,
      "question": "Một lớp học lắp cảm biến ánh sáng kết nối với hệ thống đèn. Khi ánh sáng tự nhiên giảm dưới ngưỡng cài đặt, đèn tự bật. Thành phần nào trực tiếp cung cấp dữ liệu để hệ thống ra quyết định?",
      "options": [
        "Bộ đèn LED phát sáng theo lệnh điều khiển",
        "Màn hình hiển thị trạng thái hoạt động của hệ thống",
        "Ứng dụng điện thoại dùng để xem lịch sử vận hành",
        "Cảm biến ánh sáng đo cường độ sáng của môi trường"
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 45,
      "question": "Ưu điểm nổi bật của thiết bị số trong quá trình xử lí thông tin là gì?",
      "options": [
        "Tự xử lí dữ liệu mà không cần chương trình điều khiển.",
        "Xử lí thông tin nhanh, chính xác và tự động.",
        "Lưu trữ dữ liệu không phụ thuộc vào dung lượng bộ nhớ.",
        "Tự xác định tính đúng đắn của mọi dữ liệu đầu vào."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 46,
      "question": "Sau các lệnh sau, nhận xét nào đúng về x và y?\nx = 10\ny = x\nx = 20",
      "options": [
        "x = 10, y = 10.",
        "x = 10, y = 20.",
        "x = 20, y = 20.",
        "x = 20, y = 10."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    },
    {
      "id": 47,
      "question": "Cho đoạn lệnh trong Python:\na = 9\nb = 4\nc = a % b\nGiá trị của “c” là bao nhiêu?",
      "options": [
        "2.25",
        "1",
        "2",
        "5"
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 48,
      "question": "Trong Inkscape, vì sao cần chọn cả đối tượng văn bản và đối tượng đường dẫn trước khi thực hiện lệnh Text → Put on Path?",
      "options": [
        "Để xác định văn bản cần đặt và đường dẫn mà chữ sẽ chạy theo.",
        "Để chuyển văn bản thành đường nét có thể chỉnh sửa bằng các nút.",
        "Để chuyển văn bản và đường dẫn thành một nhóm đối tượng.",
        "Để đồng bộ màu sắc giữa văn bản và đường dẫn đã chọn."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25
    },
    {
      "id": 49,
      "question": "Muốn nhập chiều cao của một học sinh dưới dạng số thực để tính toán trong Python, câu lệnh nào phù hợp nhất?",
      "options": [
        "chieu_cao = int(input())",
        "chieu_cao = float(input())",
        "chieu_cao = str(input())",
        "chieu_cao = print(input())"
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25
    },
    {
      "id": 50,
      "question": "Một thiết bị đo nhiệt độ gửi dữ liệu lên ứng dụng để người dùng theo dõi từ xa. Nhận định nào mô tả đúng nhất ưu điểm của thiết bị thông minh?",
      "options": [
        "Thiết bị luôn hoạt động độc lập mà không cần nguồn điện",
        "Thiết bị có thể thay thế hoàn toàn mọi quyết định của con người",
        "Thiết bị chỉ lưu dữ liệu cục bộ và không cần kết nối mạng",
        "Thiết bị có thể thu thập, xử lí và trao đổi dữ liệu tự động"
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25
    }
  ],
  "practiceTfQuestions": [
    {
      "id": 1,
      "num": 1,
      "subQuestions": [
        {
          "letter": "a",
          "text": "Các sản phẩm phần mềm, bài viết, bản nhạc, hình ảnh tác giả sáng tạo ra và công bố trên mạng đều được bảo hộ bởi Luật Sở hữu trí tuệ.",
          "correctAnswer": true
        },
        {
          "letter": "b",
          "text": "Quyền tác giả bao gồm quyền nhân thân (như đứng tên tác giả, đặt tên tác phẩm) và quyền tài sản (như làm tác phẩm phái sinh, phân phối).",
          "correctAnswer": true
        },
        {
          "letter": "c",
          "text": "Bình có quyền tự do tải về bất kì bản nhạc có bản quyền thương mại nào trên mạng, cắt ghép chỉnh sửa rồi phát tán công khai lên mạng xã hội vì mục đích học tập.",
          "correctAnswer": false
        },
        {
          "letter": "d",
          "text": "Để đảm bảo ứng xử có văn hoá và tôn trọng bản quyền, Bình nên ưu tiên chọn tài nguyên số thuộc bản quyền mở (Creative Commons) hoặc xin phép tác giả.",
          "correctAnswer": true
        }
      ],
      "context": "Bạn Bình muốn xây dựng một video ngắn về lịch sử trường học để tham gia cuộc thi cấp thành phố. Bình đã tìm kiếm các hình ảnh, bài viết và đoạn nhạc nền trên Internet để đưa vào sản phẩm của mình. Em hãy xác định mỗi nhận định dưới đây là Đúng hay Sai."
    },
    {
      "id": 2,
      "num": 2,
      "subQuestions": [
        {
          "letter": "a",
          "text": "Các hình khối cơ bản như hình vuông, hình tròn, ngôi sao được định nghĩa sẵn trong hộp công cụ của Inkscape và có các thuộc tính tuỳ chỉnh riêng.",
          "correctAnswer": true
        },
        {
          "letter": "b",
          "text": "Phép ghép Path -> Difference (Ctrl + -) tạo ra đối tượng mới là phần thuộc hình lớp dưới nhưng không thuộc hình lớp trên (hình trên cắt hình dưới).",
          "correctAnswer": true
        },
        {
          "letter": "c",
          "text": "Thao tác nhóm đối tượng (Object -> Group) giúp liên kết các hình đơn lẻ lại với nhau để dễ di chuyển và quản lí mà không làm mất đi thuộc tính ban đầu.",
          "correctAnswer": true
        },
        {
          "letter": "d",
          "text": "Để vẽ một hình trái tim đối xứng, ta vẽ một nửa hình trái tim, sao chép lật ngang nửa đó, ghép sát nhau rồi chọn phép ghép Path -> Intersection để hợp nhất.",
          "correctAnswer": false
        }
      ],
      "context": "Trong buổi thực hành thiết kế biểu trưng (logo) bằng phần mềm Inkscape, học sinh được yêu cầu kết hợp các hình khối cơ bản (hình tròn, hình chữ nhật, ngôi sao) để tạo ra các hình dạng phức tạp. Em hãy xác định mỗi nhận định dưới đây là Đúng hay Sai."
    },
    {
      "id": 3,
      "num": 3,
      "subQuestions": [
        {
          "letter": "a",
          "text": "Nhà thông minh là một ví dụ ứng dụng của kết nối vạn vật (IoT).",
          "correctAnswer": true
        },
        {
          "letter": "b",
          "text": "Cảm biến tự bật tắt đèn, điều hoà khi cần giúp tiết kiệm năng lượng.",
          "correctAnswer": true
        },
        {
          "letter": "c",
          "text": "Các thiết bị trong nhà thông minh không cần cảm biến để thu thập dữ liệu.",
          "correctAnswer": false
        },
        {
          "letter": "d",
          "text": "Trong hệ thống IoT, các thiết bị chỉ hoạt động được khi con người trực tiếp ra lệnh cho từng thiết bị.",
          "correctAnswer": false
        }
      ],
      "context": "Nhà bạn Khoa lắp hệ thống nhà thông minh: cảm biến tự bật tắt đèn, điều hoà; khoá cửa nhận dạng khuôn mặt; hệ thống chống đột nhập tự nhắn tin cho chủ nhà; mọi thứ điều khiển qua điện thoại."
    },
    {
      "id": 4,
      "num": 4,
      "subQuestions": [
        {
          "letter": "a",
          "text": "Phép hiệu đối xứng cho kết quả giống hệt phép hợp.",
          "correctAnswer": false
        },
        {
          "letter": "b",
          "text": "Phép hiệu cho hình vuông bị khuyết đi phần chồng lên với hình tròn.",
          "correctAnswer": true
        },
        {
          "letter": "c",
          "text": "Phép hợp cho một hình gồm tất cả các phần thuộc hình vuông hoặc hình tròn.",
          "correctAnswer": true
        },
        {
          "letter": "d",
          "text": "Phép giao cho phần thuộc hình vuông nhưng không thuộc hình tròn.",
          "correctAnswer": false
        }
      ],
      "context": "Bạn An có hình vuông ở lớp dưới và hình tròn ở lớp trên chồng lên một phần. An thử lần lượt các phép ghép trong bảng chọn Path."
    },
    {
      "id": 5,
      "num": 5,
      "subQuestions": [
        {
          "letter": "a",
          "text": "RFID là công nghệ sử dụng sóng vô tuyến để nhận dạng đối tượng thông qua thẻ và thiết bị đọc phù hợp.",
          "correctAnswer": true
        },
        {
          "letter": "b",
          "text": "IoT chỉ cho phép thiết bị lưu dữ liệu riêng lẻ, không cho phép các thiết bị trao đổi dữ liệu hoặc phối hợp hoạt động.",
          "correctAnswer": false
        },
        {
          "letter": "c",
          "text": "Hệ thống thu phí tự động phải kết hợp dữ liệu nhận dạng thẻ với thông tin tài khoản để quyết định có đáp ứng điều kiện mở thanh chắn hay không.",
          "correctAnswer": true
        },
        {
          "letter": "d",
          "text": "Với tình huống trên, hệ thống sẽ trừ 20 000 đồng hiện có, ghi nhận khoản phí còn thiếu và mở thanh chắn cho xe đi qua vì đã có thẻ hợp lệ.",
          "correctAnswer": false
        }
      ],
      "context": "Một làn thu phí tự động nhận dạng xe bằng thẻ RFID. Quy tắc vận hành của làn là: nếu đọc được thẻ hợp lệ và tài khoản đủ tiền thì hệ thống trừ phí, ghi nhận giao dịch và mở thanh chắn; nếu không đọc được thẻ hoặc tài khoản không đủ tiền thì thanh chắn giữ đóng để nhân viên xử lý. Một xe có thẻ hợp lệ nhưng tài khoản chỉ còn 20 000 đồng, trong khi phí qua trạm là 35 000 đồng."
    },
    {
      "id": 6,
      "num": 6,
      "subQuestions": [
        {
          "letter": "a",
          "text": "Sao chép và truyền đạt tác phẩm đến công chúng là những hoạt động có liên quan đến quyền tài sản của chủ sở hữu quyền tác giả.",
          "correctAnswer": true
        },
        {
          "letter": "b",
          "text": "Mọi tài liệu số được chia sẻ không thu tiền đều được tự do sao chép và phát tán, không cần xem điều kiện sử dụng.",
          "correctAnswer": false
        },
        {
          "letter": "c",
          "text": "Được cho phép đọc tài liệu để học tập đồng nghĩa với được phép đăng toàn bộ tài liệu lên bất cứ kho công khai nào.",
          "correctAnswer": false
        },
        {
          "letter": "d",
          "text": "Dũng cần sử dụng tài liệu trong phạm vi được cho phép; nếu muốn chia sẻ rộng hơn, Dũng phải xin sự đồng ý hoặc giới thiệu đường dẫn chính thức mà chủ sở hữu cho phép công khai.",
          "correctAnswer": true
        }
      ],
      "context": "Câu lạc bộ Tin học nhận được một bộ tài liệu số do một chuyên gia biên soạn. Chủ sở hữu cho phép các thành viên đọc để học tập, đồng thời ghi rõ không được tải lên kho công khai hoặc phân phối lại khi chưa được đồng ý. Dũng đề nghị đăng toàn bộ tài liệu lên nhóm công khai vì “chia sẻ miễn phí thì không vi phạm”."
    }
  ],
  "practiceEssayQuestions": [
    {
      "id": 1,
      "num": 1,
      "pointsText": "0,75 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Phân tích vai trò của cảm biến trong hệ thống nhà thông minh."
        },
        {
          "letter": "b",
          "text": "Gia đình muốn lưu trữ video camera trên dịch vụ đám mây thay vì chỉ lưu trên điện thoại. Hãy phân tích một lợi ích và một rủi ro của phương án này; đề xuất một biện pháp bảo vệ dữ liệu."
        }
      ],
      "context": "Một gia đình sử dụng hệ thống nhà thông minh gồm camera an ninh, cảm biến nhiệt độ và thiết bị điều khiển đèn tự động. Các thiết bị được kết nối với điện thoại của chủ nhà thông qua Internet.",
      "modelAnswer": "a) Vai trò của cảm biến: Cảm biến là thiết bị đầu vào, đo và thu thập thông tin từ môi trường (nhiệt độ, ánh sáng, chuyển động...) rồi chuyển thành tín hiệu số gửi về bộ xử lí hoặc ứng dụng trên điện thoại. Nhờ đó hệ thống tự động ra quyết định, điều khiển thiết bị hoặc thông báo cho chủ nhà, giúp tiện nghi, an toàn và tiết kiệm năng lượng.\nb) Lợi ích – Rủi ro – Bảo vệ dữ liệu:\n– Lợi ích: dung lượng lớn, không lo đầy bộ nhớ; video vẫn còn khi điện thoại hỏng hoặc mất; truy cập được từ nhiều thiết bị.\n– Rủi ro: dữ liệu riêng tư có thể bị lộ nếu tài khoản bị tấn công hoặc nhà cung cấp bị xâm nhập.\n– Biện pháp bảo vệ: đặt mật khẩu mạnh, bật xác thực hai lớp, chọn nhà cung cấp uy tín có mã hoá dữ liệu, cập nhật phần mềm/firmware,…"
    },
    {
      "id": 2,
      "num": 2,
      "pointsText": "0,75 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Nêu các bước dùng ứng dụng quản lí tệp để tạo thư mục mới có tên HoatDongLop trên thẻ nhớ."
        },
        {
          "letter": "b",
          "text": "Nêu các bước tìm bức ảnh vừa chụp và sao chép ảnh đó vào thư mục HoatDongLop."
        },
        {
          "letter": "c",
          "text": "Trước khi xoá ảnh gốc, Mai cần kiểm tra điều gì? Vì sao?"
        }
      ],
      "context": "Bạn Mai vừa chụp một bức ảnh hoạt động của lớp bằng điện thoại thông minh chạy Android. Mai muốn lưu bức ảnh này vào một thư mục riêng trên thẻ nhớ rồi xoá ảnh gốc trong bộ nhớ trong để giải phóng dung lượng.",
      "modelAnswer": "a) Mở ứng dụng quản lí tệp (Files/File Manager), chọn thẻ nhớ (SD card), chọn lệnh tạo thư mục mới (New folder), đặt tên HoatDongLop rồi xác nhận.\nb) Vào bộ nhớ trong, mở thư mục ảnh chụp (DCIM/Camera), chạm giữ vào ảnh, chọn Sao chép (Copy), mở thư mục HoatDongLop trên thẻ nhớ và chọn Dán/Sao chép vào đây.\nc) Mở thư mục HoatDongLop kiểm tra ảnh đã có và mở xem được bình thường; vì nếu sao chép chưa thành công mà đã xoá ảnh gốc thì sẽ mất dữ liệu."
    },
    {
      "id": 3,
      "num": 3,
      "pointsText": "0,75 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Trình bày các bước đăng nhập đúng tài khoản, tạo thư mục Thuc_hanh_Bai7 và tải ba ảnh vào thư mục đó."
        },
        {
          "letter": "b",
          "text": "Nêu cách kiểm tra trên điện thoại rằng cả ba ảnh đã được tải lên đầy đủ và có thể mở xem."
        },
        {
          "letter": "c",
          "text": "Trình bày cách kiểm tra các ảnh từ máy tính và giải thích vì sao cần thực hiện bước kiểm tra này trước khi xoá bản ảnh trên điện thoại."
        }
      ],
      "context": "Huy cần lưu ba tệp ảnh Anh_01.jpg, Anh_02.jpg và Anh_03.jpg lên Google Drive để sử dụng trên máy tính. Điện thoại đã kết nối Internet; Huy có tài khoản Google và ứng dụng Google Drive. Huy muốn đặt ảnh trong một thư mục mang tên Thuc_hanh_Bai7.",
      "modelAnswer": "a) Mở Google Drive, kiểm tra hoặc đăng nhập đúng tài khoản → tạo thư mục Thuc_hanh_Bai7 → mở thư mục → chọn tải lên → chọn ba ảnh → chờ hoàn tất.\nb) Kiểm tra đúng thư mục và tên đủ ba tệp; bảo đảm không còn thông báo đang tải hoặc lỗi; lần lượt mở từng ảnh để kiểm tra nội dung.\nc) Trên máy tính, truy cập Google Drive bằng cùng tài khoản → mở Thuc_hanh_Bai7 → kiểm tra đủ ba ảnh và mở xem. Bước này xác nhận ảnh đã được lưu trên đám mây và truy cập được ngoài điện thoại, giúp giảm nguy cơ mất dữ liệu khi xóa bản cục bộ."
    },
    {
      "id": 4,
      "num": 4,
      "pointsText": "0,75 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Nêu những dấu hiệu cho thấy email trên có thể là email lừa đảo và giải thích vì sao không nên cung cấp mật khẩu tài khoản học tập qua đường liên kết trong email không rõ nguồn gốc. Nếu nhận được email này, em sẽ xử lí như thế nào?"
        },
        {
          "letter": "b",
          "text": "Em hãy đề xuất những việc cần thực hiện để sử dụng hình ảnh và bài viết của người khác đúng quy định về bản quyền."
        }
      ],
      "context": "Một học sinh nhận được email thông báo trúng thưởng, yêu cầu nhấn vào đường liên kết và nhập tên đăng nhập, mật khẩu tài khoản học tập để xác nhận. Cùng lúc đó, học sinh phát hiện một người bạn sử dụng hình ảnh và bài viết của người khác để đăng lên mạng xã hội mà không ghi nguồn.",
      "modelAnswer": "a)\n– Dấu hiệu lừa đảo: thông báo trúng thưởng bất ngờ dù không tham gia; yêu cầu nhấn liên kết và nhập tên đăng nhập, mật khẩu,…\n– Vì sao không cung cấp mật khẩu: liên kết có thể dẫn đến trang web giả mạo (phishing), kẻ xấu lấy được tài khoản để chiếm quyền, đánh cắp dữ liệu hoặc mạo danh lừa người khác.\n– Cách xử lý: không nhấn liên kết, không trả lời; báo cho giáo viên, nhà trường hoặc bố mẹ,…\nb) Quy định bản quyền:\n– Ghi rõ nguồn, tên tác giả khi sử dụng, trích dẫn.\n– Xin phép tác giả/chủ sở hữu hoặc kiểm tra giấy phép sử dụng (ví dụ Creative Commons) và tuân thủ điều kiện."
    },
    {
      "id": 5,
      "num": 5,
      "pointsText": "0,75 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Nêu các bước sử dụng Google Translate để dịch đoạn văn bản trên."
        },
        {
          "letter": "b",
          "text": "Nêu cách đưa kết quả dịch vào tệp văn bản của em."
        },
        {
          "letter": "c",
          "text": "Vì sao cần kiểm tra lại bản dịch của phần mềm? Nêu một cách kiểm tra."
        }
      ],
      "context": "Em cần dịch một đoạn giới thiệu ngắn về trường mình từ tiếng Việt sang tiếng Anh để gửi cho một người bạn nước ngoài.",
      "modelAnswer": "a) Truy cập translate.google.com (hoặc mở ứng dụng Google Dịch), chọn ngôn ngữ nguồn là tiếng Việt, ngôn ngữ đích là tiếng Anh, nhập hoặc dán đoạn văn bản vào khung ngôn ngữ nguồn.\nb) Chọn biểu tượng sao chép bản dịch (hoặc bôi đen kết quả rồi nhấn Ctrl+C), mở tệp văn bản, nhấn Ctrl+V để dán và lưu tệp.\nc) Bản dịch máy có thể sai nghĩa, sai ngữ cảnh hoặc chưa trau chuốt; nêu được một cách kiểm tra như dịch ngược bản tiếng Anh về tiếng Việt để đối chiếu, tra từ điển, nhờ thầy cô góp ý."
    },
    {
      "id": 6,
      "num": 6,
      "pointsText": "0,75 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Trình bày cách chọn ngôn ngữ và thực hiện nhập câu tiếng Anh bằng giọng nói."
        },
        {
          "letter": "b",
          "text": "Xác định điểm khác nhau giữa câu Nam cần nhập và câu phần mềm đã nhận dạng. Nêu cách sửa để dịch đúng câu ban đầu."
        },
        {
          "letter": "c",
          "text": "Sau khi sửa văn bản, Nam muốn nghe lại câu tiếng Anh và lưu nghĩa tiếng Việt vào tệp ghi chép. Hãy trình bày các thao tác cần thực hiện."
        }
      ],
      "context": "Nam cần dịch câu tiếng Anh “My school has a computer room.” sang tiếng Việt bằng cách nhập giọng nói. Máy tính có micro và loa. Sau khi Nam nói, khung văn bản lại hiển thị “My school has a computer.”",
      "modelAnswer": "a) Chọn nguồn tiếng Anh, đích tiếng Việt; bật micro trong công cụ dịch; nói rõ câu cần nhập; kết thúc thu âm và kiểm tra nội dung hiển thị.\nb) Văn bản nhận dạng thiếu từ “room”, làm “phòng máy tính” trở thành “một máy tính”. Bổ sung từ còn thiếu bằng bàn phím hoặc nhập lại bằng giọng nói, kiểm tra đủ câu rồi xem kết quả dịch.\nc) Chọn biểu tượng loa ở khung tiếng Anh để nghe câu gốc. Sao chép nghĩa tiếng Việt, dán vào tệp ghi chép và lưu."
    },
    {
      "id": 7,
      "num": 7,
      "pointsText": "0,75 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Xác định kiểu dữ liệu phù hợp cho hai biến a, b."
        },
        {
          "letter": "b",
          "text": "Viết câu lệnh nhập hai giá trị a, b từ bàn phím."
        },
        {
          "letter": "c",
          "text": "Viết câu lệnh tính chu vi, diện tích và in kết quả ra màn hình."
        }
      ],
      "context": "Viết chương trình Python nhập vào chiều dài a và chiều rộng b của một hình chữ nhật (a, b là số thực dương). Tính chu vi và diện tích hình chữ nhật.",
      "modelAnswer": "a) Sử dụng kiểu dữ liệu số thực “float” cho hai biến a, b.\nb) Câu lệnh nhập hai giá trị a, b từ bàn phím:\na = float(input(\"Nhap chieu dai: \"))\nb = float(input(\"Nhap chieu rong: \"))\nc) Câu lệnh tính chu vi, diện tích và in kết quả ra màn hình:\nP = (a + b) * 2\nS = a * b\nprint(\"Chu vi:\", P)\nprint(\"Dien tich:\", S)"
    },
    {
      "id": 8,
      "num": 8,
      "pointsText": "0,75 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Viết lệnh nhập ss từ bàn phím và giải thích vì sao phải dùng lệnh int()."
        },
        {
          "letter": "b",
          "text": "Viết các lệnh tính số giờ gio, số phút phut và số giây giay."
        },
        {
          "letter": "c",
          "text": "Viết lệnh in kết quả theo mẫu ở ví dụ trên."
        }
      ],
      "context": "Viết chương trình Python nhập từ bàn phím một số nguyên không âm ss là số giây, sau đó đổi ra số giờ, số phút, số giây tương ứng. Ví dụ: nhập 3725 thì in ra 1 giờ 2 phút 5 giây.",
      "modelAnswer": "a) ss = int(input(\"Nhập số giây: \")); dùng int() vì input() luôn trả về xâu kí tự, phải chuyển sang số nguyên mới tính toán được.\nb) gio = ss // 3600; phut = ss % 3600 // 60; giay = ss % 60 (chấp nhận cách tính tương đương cho kết quả đúng).\nc) print(gio, \"giờ\", phut, \"phút\", giay, \"giây\") (chấp nhận cách in khác cho đúng kết quả)."
    },
    {
      "id": 9,
      "num": 9,
      "pointsText": "0,75 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Viết ba lệnh nhập, bảo đảm các biến nhận giá trị số nguyên."
        },
        {
          "letter": "b",
          "text": "Viết lệnh tính và in tổng kèm thông báo rõ ràng."
        },
        {
          "letter": "c",
          "text": "Nếu bỏ int() ở cả ba lệnh nhập và người dùng nhập lần lượt 12, 8, 5, phép a + b + c sẽ cho kết quả gì? Giải thích và nêu cách sửa."
        }
      ],
      "context": "Em cần viết chương trình nhập lần lượt ba số nguyên a, b, c từ bàn phím, sau đó in tổng của chúng.",
      "modelAnswer": "a) Nhập dữ liệu:\na = int(input(\"Nhập số nguyên a: \"))\nb = int(input(\"Nhập số nguyên b: \"))\nc = int(input(\"Nhập số nguyên c: \"))\nb) Tính và in:\ntong = a + b + c\nprint(\"Tổng ba số:\", tong)\nc) Nếu chỉ dùng input(), ba biến là các xâu \"12\", \"8\", \"5\". Phép cộng nối thành xâu \"1285\". Dùng int(input()) để có tổng bằng 25."
    }
  ]
};
}));
