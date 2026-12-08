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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "The mechanical calculator Pascaline, invented in 1642, was built by which scientist?",
          "options": [
            "Blaise Pascal.",
            "Gottfried Leibniz.",
            "Charles Babbage.",
            "Howard Aiken."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "According to the Von Neumann architecture, what components does a computer consist of?",
          "options": [
            "Monitor, keyboard, mouse, speakers, and connecting cables between them.",
            "Gears, relays, punched cards, and rotating shafts connecting them.",
            "Processor, memory, input–output ports, and transmission paths between them.",
            "Processor, the Internet, application software, and a connected printer."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "The ENIAC computer, capable of performing 5,000 additions per second, belongs to which generation of electronic computers?",
          "options": [
            "Second generation.",
            "Third generation.",
            "First generation.",
            "Fourth generation."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Third-generation computers (1965 – 1974) were built using which technology?",
          "options": [
            "Integrated circuits (IC).",
            "Vacuum tubes.",
            "Electromechanical relays.",
            "Ultra-Large Scale Integration (ULSI)."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why were second-generation computers smaller, more energy-efficient, and faster than first-generation computers?",
          "options": [
            "Because transistors replaced vacuum tubes.",
            "Because computers were connected to the global Internet.",
            "Because punched cards were replaced by keyboards and monitors.",
            "Because computers were built from ultra-large scale integrated circuits."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which sequence accurately shows the progression of the main electronic component across the five generations of computers?",
          "options": [
            "Transistors → vacuum tubes → integrated circuits → very large-scale ICs → ultra-large-scale ICs.",
            "Vacuum tubes → transistors → integrated circuits → very large-scale ICs → ultra-large-scale ICs.",
            "Vacuum tubes → integrated circuits → transistors → ultra-large-scale ICs → very large-scale ICs.",
            "Integrated circuits → transistors → vacuum tubes → very large-scale ICs → ultra-large-scale ICs."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What is digital information?",
          "options": [
            "Information printed on paper and then photographed to keep in a family photo album.",
            "Information encoded into bit sequences for exchange in a digital environment.",
            "Information consisting of numbers recorded in a store's accounting ledger.",
            "Information passed verbally from one person to another within the same classroom."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which of the following is a characteristic of digital information?",
          "options": [
            "It can only be viewed where the original is stored, not remotely.",
            "It disappears from the sender's computer once sent to someone else.",
            "It can be easily duplicated and shared with many people.",
            "It cannot be edited after it has been created."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why is digital information difficult to erase completely?",
          "options": [
            "Because it may have been copied and stored across multiple devices and applications.",
            "Because it is printed on paper right after creation as a backup copy.",
            "Because users do not have permission to delete files on their own devices.",
            "Because computers automatically lock files after they are saved for the first time."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "An used a photo of terraced rice fields taken in Lao Cai as the background for her own photo and posted it online. Which characteristic of digital information does this example illustrate?",
          "options": [
            "Photos posted online accurately reflect where the poster has personally visited.",
            "Digital information is easy to edit and may not reflect the truth.",
            "Digital information cannot be shared further once it has been edited.",
            "Digital information stays only on the photographer's phone and nowhere else."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why is it important to know how to use reliable sources of information?",
          "options": [
            "Because it helps you make sound and accurate decisions.",
            "Because it helps you get a larger number of search results.",
            "Because it makes your computer run faster than before.",
            "Because it allows you to skip reading information carefully."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "To look up this year's Grade 10 admission regulations, which source of information is the most reliable?",
          "options": [
            "A parent's comment on social media.",
            "The official portal of the Department of Education and Training.",
            "An experience-sharing post on an online forum.",
            "A forwarded message in a class chat group."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "A website whose address ends in \".gov.vn\" belongs to which type of organization?",
          "options": [
            "A private business.",
            "A user discussion forum.",
            "A personal website.",
            "A Vietnamese government agency."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "When taking notes from search results for reference, what details should you record?",
          "options": [
            "Content, web address (URL), source, and date/time.",
            "The name of the search engine you used.",
            "The background color and font of the webpage found.",
            "The number of advertisements appearing on that webpage."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "To learn how to use a newly purchased washing machine, which source of information should be consulted first?",
          "options": [
            "Advice from a neighbor.",
            "The manufacturer's user manual.",
            "Comments on a buying-and-selling forum.",
            "A video posted by an anonymous person."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "One search result about renewable energy was published in 2008, and another was published in 2022. When presenting the current situation, which result should you prioritize and why?",
          "options": [
            "The 2008 result, because older information is always more accurate.",
            "The 2022 result, because it is recent and reflects the current situation.",
            "The 2008 result, because it appeared earlier in the search results list.",
            "Pick either one at random, because publication date has no effect."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which of the following actions is a violation of the law when using digital technology?",
          "options": [
            "Taking landscape photos during a class field trip.",
            "Recording a lecture with your teacher's permission.",
            "Filming your class's cultural performance.",
            "Secretly filming a movie currently screening in a cinema."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which of the following behaviors shows poor digital etiquette when using digital technology?",
          "options": [
            "Sharing helpful study tips with classmates.",
            "Sending birthday wishes to teachers via email.",
            "Using insulting language toward others on social media.",
            "Writing polite, constructive comments on friends' posts."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "How is using cracked software classified?",
          "options": [
            "A legal way to save money.",
            "The safest way to install software.",
            "Permitted if used only at home.",
            "A violation of software copyright."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "To use a photo taken by Khoa appropriately when posting it on her personal page, what should An do?",
          "options": [
            "Heavily edit it so it looks completely different from the original photo.",
            "Post the photo but restrict visibility to friends only.",
            "Post the photo late at night so fewer people see it.",
            "Ask Khoa for permission and clearly credit Khoa as the photographer."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why is downloading copyrighted songs or videos for use without permission a violation?",
          "options": [
            "Because it fills up the storage space on a personal computer.",
            "Because it infringes upon the legitimate rights and interests of the author.",
            "Because it slows down the family's Internet connection speed.",
            "Because downloaded files have a larger file size than the original files."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What is a computer program?",
          "options": [
            "A sequence of instructions that directs a computer to execute an algorithm.",
            "A picture drawn using graphics software on a computer.",
            "A collection of hardware components inside a computer case.",
            "A spoken description of an algorithm given by a programmer."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Besides listing steps in natural language, how else can an algorithm be described?",
          "options": [
            "An electronic spreadsheet.",
            "An email message.",
            "A slideshow presentation.",
            "A flowchart."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "In Scratch, how is a program created?",
          "options": [
            "By typing lines of English commands into a black terminal window.",
            "By dragging, dropping, and snapping together pre-built command blocks.",
            "By drawing a flowchart on paper and scanning it into the computer.",
            "By speaking commands into a microphone for the computer to transcribe."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why is a program considered a way of describing an algorithm?",
          "options": [
            "Because a program is written in natural language for humans to read easily.",
            "Because each step of the algorithm is expressed using instructions that the computer can execute.",
            "Because a program is drawn with rectangles and diamonds just like a flowchart.",
            "Because a program runs on any computer with word-processing software installed."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "To make the sprite trace a square instead of an equilateral triangle, which numbers should be changed in the triangle-drawing program?",
          "options": [
            "Change the side length to 90 steps, keeping the repeat count and turn angle unchanged.",
            "Change the repeat count to 4 and the turn angle to 90 degrees.",
            "Change the repeat count to 3 and the turn angle to 60 degrees.",
            "Change the turn angle to 360 degrees and the repeat count to 1."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What data types does the Scratch programming language support?",
          "options": [
            "Number, date/time, and currency types.",
            "Image, audio, and video types.",
            "Integer, decimal, and percentage types.",
            "Number, text string, and boolean (logic) types."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "In programming, what is a variable used for?",
          "options": [
            "Storing a fixed value that never changes throughout the program.",
            "Drawing sprite graphics onto the program's stage.",
            "Playing sounds when the user clicks the green flag.",
            "Storing a value that can change while the program is running."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What is a constant?",
          "options": [
            "A value that does not change during the execution of a program.",
            "A value that changes after each iteration of a loop.",
            "The name of a sprite in a Scratch program.",
            "A command used to input data from the keyboard."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What value does the expression (80 < 50) and (50 = 50) return?",
          "options": [
            "true",
            "50",
            "false",
            "130"
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Given radius r = 5, what value and data type does the circle circumference expression 2 × 3.14 × r return?",
          "options": [
            "31.4, string type.",
            "78.5, number type.",
            "true, boolean (logic) type.",
            "31.4, number type."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What are the three basic control structures used to describe algorithms?",
          "options": [
            "Sequence, graphics, and sound.",
            "Sequence, branching (selection), and iteration (looping).",
            "Variables, constants, and arithmetic expressions.",
            "Data input, processing, and printing."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What forms of the branching (selection) structure exist in Scratch?",
          "options": [
            "Short form and extended form.",
            "Incomplete (if-then) and full (if-then-else) forms.",
            "Inner form and outer form.",
            "Numeric form and text form."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What types of loop blocks are available in Scratch?",
          "options": [
            "Fixed loops that repeat two, three, or four times in a program.",
            "Loops by color, loops by sound, and loops by sprite costume.",
            "Count-controlled loops (repeat N times), forever loops, and conditional loops (repeat until).",
            "Loops on key press, loops on mouse click, and loops on green flag click."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What shape will the command sequence: repeat 4 {move 100 steps; turn 90 degrees} draw?",
          "options": [
            "A square.",
            "An equilateral triangle.",
            "A regular pentagon.",
            "A regular hexagon."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "When should you use the full branching structure (if-then-else) instead of the incomplete form (if-then)?",
          "options": [
            "When you need to do one action if the condition is true, and nothing if it is false.",
            "When you want to repeat a block of commands a known number of times.",
            "When you want commands executed one after another from top to bottom unconditionally.",
            "When you need to perform different actions for both true and false outcomes of a condition."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which control structure is demonstrated when a program says \"Too low\" if the answer is less than the secret number, and otherwise says \"Too high\"?",
          "options": [
            "Conditional loop structure.",
            "Simple sequence structure.",
            "Full branching structure (if-then-else).",
            "Incomplete branching structure (if-then)."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What is program testing?",
          "options": [
            "Rewriting the entire program in a different programming language.",
            "Printing the program on paper to submit to teachers for grading.",
            "Running trials of the program to detect unexpected behaviors or errors.",
            "Deleting variables in the program so that it runs faster."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which types of program errors are covered in the lesson?",
          "options": [
            "Syntax errors and logic errors.",
            "Screen errors and keyboard errors.",
            "Power errors and Internet network errors.",
            "Audio errors and image errors."
          ]
        }
      }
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
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What is a logic error (semantic error)?",
          "options": [
            "Commands violate syntax rules so the program cannot run from the start.",
            "The computer lacks memory to open the saved program file.",
            "Commands follow valid syntax, but the program does not behave according to the intended scenario.",
            "The program follows the intended scenario properly, but the interface is not visually appealing."
          ]
        }
      }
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
      "modelAnswer": "a) Nêu được đây là lan truyền nội dung bạo lực, vi phạm đạo đức và pháp luật (0,25 điểm); nêu được gây tổn thương, xâm phạm hình ảnh của người trong video (0,25 điểm).\nb) Nêu được lời khuyên gỡ video xuống (0,25 điểm); nêu được cách xử lí đúng là báo cho thầy cô hoặc người có trách nhiệm (0,25 điểm).",
      "translations": {
        "en": {
          "context": "Your friend films a video of a group of students fighting and posts it on social media.",
          "subItems": [
            {
              "letter": "a",
              "text": "In what ways is your friend's action a violation?"
            },
            {
              "letter": "b",
              "text": "What warning and advice would you give your friend?"
            }
          ],
          "modelAnswer": "a) State that this spreads violent content, violating ethics and the law (0.25 pts); explain that it causes harm and violates the image/privacy rights of the people in the video (0.25 pts).\nb) Advise deleting/taking down the video immediately (0.25 pts); explain the proper action is reporting the incident to teachers or responsible adults/authorities (0.25 pts)."
        }
      }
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
      "modelAnswer": "a) Nêu được nhân vật vẫn di chuyển theo đường tam giác (0,25 điểm); nêu được không để lại nét vẽ trên sân khấu (0,25 điểm).\nb) Nêu được đổi lệnh di chuyển thành 120 bước (0,25 điểm); nêu được giữ nguyên số lần lặp 3 và góc quay 120 độ (0,25 điểm).",
      "translations": {
        "en": {
          "context": "A program controlling a sprite to draw an equilateral triangle contains the commands: when green flag clicked; pen down; repeat 3 {move 60 steps; turn left 120 degrees}.",
          "subItems": [
            {
              "letter": "a",
              "text": "If the 'pen down' command is removed, how does the program's output change?"
            },
            {
              "letter": "b",
              "text": "Modify the program so the sprite draws a triangle with sides twice as long."
            }
          ],
          "modelAnswer": "a) State that the sprite still moves along the triangular path (0.25 pts); state that it leaves no drawn lines on the stage (0.25 pts).\nb) State changing the move command to 120 steps (0.25 pts); state keeping the repeat count at 3 and turn angle at 120 degrees (0.25 pts)."
        }
      }
    },
    {
      "id": 3,
      "num": 3,
      "pointsText": "1,00 điểm",
      "subItems": [],
      "context": "Em hãy mô tả thuật toán (liệt kê các bước) và các khối lệnh Scratch cần dùng để viết chương trình nhập một số nguyên n từ bàn phím rồi thông báo n là số chẵn hay số lẻ.",
      "modelAnswer": "Nêu được bước hỏi và nhận giá trị n từ bàn phím (lệnh \"hỏi ... và đợi\") (0,25 điểm).\n Nêu được điều kiện kiểm tra n chia lấy dư cho 2 bằng 0 (0,25 điểm).\nNêu được dùng rẽ nhánh dạng đầy đủ \"nếu ... thì ... nếu không thì\" (0,25 điểm).\nNêu được nhánh đúng thông báo \"số chẵn\", nhánh sai thông báo \"số lẻ\" (0,25 điểm).",
      "translations": {
        "en": {
          "context": "Describe the algorithm (by listing the steps) and the Scratch blocks needed to write a program that inputs an integer n from the keyboard and reports whether n is even or odd.",
          "subItems": [],
          "modelAnswer": "Include the step to prompt and receive value n from the keyboard (\"ask ... and wait\" block) (0.25 pts).\nInclude checking the condition whether n mod 2 equals 0 (0.25 pts).\nUse the full branching block \"if ... then ... else\" (0.25 pts).\nOutput \"even\" in the true branch and \"odd\" in the false branch (0.25 pts)."
        }
      }
    }
  ]
}
}));
