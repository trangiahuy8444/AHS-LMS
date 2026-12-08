/**
 * questions_grade9.js
 * Ngân hàng câu hỏi Ôn tập Cuối HK1 (2026 - 2027) Tin học Khối 9 - Trường Quốc Tế Á Châu (Asian School)
 * Nguồn chuẩn hóa trực tiếp từ Đề cương Ôn tập Cuối HK1.
 */

// Luôn gắn window.EXAM_DATA_G9 (kể cả khi Vite đóng gói tệp như CommonJS); Node test dùng module.exports
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  if (root) root.EXAM_DATA_G9 = data;
}(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  return {
  "grade": 9,
  "title": "Môn Tin Học Khối 9 - Trường Quốc Tế Á Châu (Asian School)",
  "practiceQuestions": [
    {
      "id": 1,
      "question": "Thiết bị nào sau đây có gắn bộ xử lí thông tin?",
      "options": [
        "Chiếc kéo cắt giấy bằng thép.",
        "Thước kẻ nhựa có vạch chia.",
        "Bàn tính gảy tay bằng gỗ.",
        "Máy rút tiền tự động (ATM)."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which of the following devices contains an embedded information processor?",
          "options": [
            "A pair of steel paper scissors.",
            "A plastic ruler with measurement markings.",
            "A wooden hand-operated abacus.",
            "An automated teller machine (ATM)."
          ]
        }
      }
    },
    {
      "id": 2,
      "question": "Công nghệ thông tin mang lại những phương tiện giao tiếp hiệu quả nào sau đây?",
      "options": [
        "Thư điện tử, tin nhắn, mạng xã hội.",
        "Thư tay, điện tín, bồ câu đưa thư.",
        "Loa phát thanh, áp phích, tờ rơi giấy.",
        "Trống, kẻng, cờ hiệu."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which effective means of communication does information technology provide?",
          "options": [
            "Email, instant messaging, and social media.",
            "Handwritten letters, telegrams, and carrier pigeons.",
            "Loudspeakers, posters, and paper flyers.",
            "Drums, gongs, and signal flags."
          ]
        }
      }
    },
    {
      "id": 3,
      "question": "Việc sử dụng công nghệ thông tin không đúng cách, thiếu trách nhiệm có thể gây ra tác động tiêu cực nào?",
      "options": [
        "Giúp con người dễ dàng liên lạc với người thân ở xa.",
        "Giúp học sinh học tập được ở nhiều nơi, vào nhiều lúc.",
        "Ảnh hưởng xấu đến sức khoẻ thể chất và tinh thần.",
        "Giúp chia sẻ kiến thức, kĩ năng một cách hiệu quả."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What negative impact can arise from using information technology improperly and irresponsibly?",
          "options": [
            "Helping people easily stay in touch with relatives far away.",
            "Helping students study in many places and at different times.",
            "Harming physical and mental health.",
            "Helping share knowledge and skills effectively."
          ]
        }
      }
    },
    {
      "id": 4,
      "question": "Máy đo huyết áp điện tử tự động có phải là thiết bị có gắn bộ xử lí thông tin không? Vì sao?",
      "options": [
        "Không, vì máy không có bàn phím để người dùng nhập dữ liệu.",
        "Không, vì máy không kết nối Internet để gửi kết quả đi.",
        "Có, vì máy được làm bằng nhựa cứng và chạy bằng pin sạc.",
        "Có, vì máy nhận số đo từ cảm biến, tính toán rồi hiển thị."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Is an automatic digital blood pressure monitor a device with an embedded information processor? Why or why not?",
          "options": [
            "No, because the device has no keyboard for users to type in data.",
            "No, because the device does not connect to the Internet to send results.",
            "Yes, because the device is made of hard plastic and runs on rechargeable batteries.",
            "Yes, because it receives measurements from sensors, calculates values, and displays results."
          ]
        }
      }
    },
    {
      "id": 5,
      "question": "Học sinh ở một xã vùng cao tham gia lớp học trực tuyến do giáo viên ở thành phố giảng dạy. Ví dụ này cho thấy tác động nào của công nghệ thông tin lên giáo dục?",
      "options": [
        "Mở rộng cơ hội học tập, không bị giới hạn bởi khoảng cách.",
        "Làm cho học sinh không cần đến giáo viên hướng dẫn nữa.",
        "Thay thế sách giáo khoa bằng các trò chơi điện tử giải trí.",
        "Làm giảm số môn học mà học sinh phải học trong nhà trường."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Students in a remote highland commune attend an online class taught by a teacher in the city. This example shows which impact of information technology on education?",
          "options": [
            "Expanding learning opportunities without being limited by distance.",
            "Making it unnecessary for students to receive guidance from teachers.",
            "Replacing textbooks with entertainment video games.",
            "Reducing the number of subjects students must study at school."
          ]
        }
      }
    },
    {
      "id": 6,
      "question": "Nhận định nào sau đây đúng về tác động của công nghệ thông tin đối với xã hội?",
      "options": [
        "Tác động tiêu cực của công nghệ thông tin nhiều hơn tích cực.",
        "Tác động có lợi hay có hại tuỳ vào cách con người sử dụng.",
        "Tác động của công nghệ thông tin không phụ thuộc người dùng.",
        "Công nghệ thông tin hầu như không ảnh hưởng tới xã hội."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which statement is true about the impact of information technology on society?",
          "options": [
            "The negative impacts of information technology outweigh the positive ones.",
            "Whether its impact is beneficial or harmful depends on how people use it.",
            "The impact of information technology does not depend on users.",
            "Information technology has almost no effect on society."
          ]
        }
      }
    },
    {
      "id": 7,
      "question": "Tính mới (tính cập nhật) của thông tin cho biết điều gì?",
      "options": [
        "Thông tin đã bị lỗi thời hay chưa.",
        "Thông tin có nhiều hình ảnh hay không.",
        "Thông tin do ai viết ra đầu tiên.",
        "Thông tin có được nhiều người đọc không."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What does the timeliness (up-to-dateness) of information indicate?",
          "options": [
            "Whether the information has become outdated or not.",
            "Whether the information includes many pictures or not.",
            "Who originally wrote the information.",
            "Whether the information is read by many people."
          ]
        }
      }
    },
    {
      "id": 8,
      "question": "Vì sao cần quan tâm đến chất lượng thông tin khi tìm kiếm, tiếp nhận và trao đổi thông tin?",
      "options": [
        "Vì thông tin chất lượng thì dài hơn và đẹp hơn.",
        "Vì thông tin chất lượng mới tìm được trên mạng.",
        "Vì thông tin chất lượng không cần kiểm chứng thêm.",
        "Vì thông tin là cơ sở để đưa ra các quyết định."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why should we pay attention to information quality when searching, receiving, and exchanging information?",
          "options": [
            "Because quality information is always longer and nicer to look at.",
            "Because only quality information can be found online.",
            "Because quality information needs no further verification.",
            "Because information serves as the basis for making decisions."
          ]
        }
      }
    },
    {
      "id": 9,
      "question": "Nguồn thông tin nào đáng tin cậy để tìm hiểu về tuyển sinh vào lớp 10 các trường THPT công lập?",
      "options": [
        "Bình luận của người lạ trên mạng xã hội.",
        "Quảng cáo của các trung tâm luyện thi.",
        "Trang web của Sở Giáo dục và Đào tạo.",
        "Tin nhắn chuyển tiếp trong nhóm bạn bè."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which source of information is reliable for learning about admission to public Grade 10 high schools?",
          "options": [
            "Comments from strangers on social media.",
            "Advertisements from test-prep centers.",
            "The official website of the Department of Education and Training.",
            "Forwarded messages in a group of friends."
          ]
        }
      }
    },
    {
      "id": 10,
      "question": "An xem một trang web giới thiệu trường THPT thấy ấn tượng nên chọn ngay làm nguyện vọng duy nhất mà không tìm hiểu thêm. Việc làm của An có thể gây ra vấn đề gì?",
      "options": [
        "An chắc chắn đỗ vào trường vì trang web của trường rất ấn tượng.",
        "Quyết định có thể sai vì thông tin chưa được kiểm chứng.",
        "An tiết kiệm được thời gian mà không có rủi ro nào.",
        "Trường sẽ tự gửi giấy báo trúng tuyển cho An."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "An saw an impressive website introducing a high school and immediately picked it as his only choice without researching further. What problem might An's action cause?",
          "options": [
            "An is guaranteed admission because the school's website looks very impressive.",
            "His decision may be wrong because the information has not been verified.",
            "An saves time without facing any risks at all.",
            "The school will automatically send an admission notice to An."
          ]
        }
      }
    },
    {
      "id": 11,
      "question": "Khi thấy một KOL quảng cáo sản phẩm trên mạng, em nên ứng xử thế nào?",
      "options": [
        "Chia sẻ cho người thân vì KOL là nguồn tin đáng tin cậy.",
        "Mua dùng ngay vì KOL bảo đảm sản phẩm đã qua kiểm định.",
        "Báo cho mọi người rằng đó là sản phẩm giả mạo.",
        "Cân nhắc, đánh giá chất lượng thông tin trước khi dùng."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "When you see a KOL (influencer) advertising a product online, how should you respond?",
          "options": [
            "Share it with relatives because KOLs are always reliable sources.",
            "Buy and use it immediately because the KOL guarantees it has passed inspection.",
            "Tell everyone that it is a counterfeit product.",
            "Carefully consider and evaluate the quality of the information before using it."
          ]
        }
      }
    },
    {
      "id": 12,
      "question": "Việc nào sau đây thể hiện quan tâm đến chất lượng thông tin khi trao đổi thông tin?",
      "options": [
        "Chia sẻ ngay tin nóng vừa đọc được trên mạng.",
        "Kiểm tra nguồn tin trước khi chia sẻ.",
        "Chia sẻ những tin có nhiều lượt thích nhất.",
        "Chia sẻ tin vì người gửi tin là bạn thân."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which action demonstrates concern for information quality when sharing information?",
          "options": [
            "Immediately sharing breaking news you just read online.",
            "Checking the source of information before sharing it.",
            "Sharing posts that have the most likes.",
            "Sharing news simply because a close friend sent it."
          ]
        }
      }
    },
    {
      "id": 13,
      "question": "Bước đầu tiên khi tìm kiếm thông tin để giải quyết vấn đề chọn trường THPT là gì?",
      "options": [
        "Gõ ngay tên một trường bất kì vào máy tìm kiếm.",
        "Đăng câu hỏi lên mạng xã hội chờ trả lời.",
        "Xác định mục đích và yêu cầu tìm kiếm.",
        "Chọn trường gần nhà nhất mà không cần tìm hiểu."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What is the first step when searching for information to solve the problem of choosing a high school?",
          "options": [
            "Typing the name of any random school into a search engine right away.",
            "Posting a question on social media and waiting for replies.",
            "Defining the search purpose and information requirements.",
            "Choosing the school closest to home without researching."
          ]
        }
      }
    },
    {
      "id": 14,
      "question": "Trang web của các Sở Giáo dục và Đào tạo thường có tên miền dạng nào?",
      "options": [
        "com.vn",
        "edu.vn",
        "net",
        "org"
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Websites of Departments of Education and Training typically use which domain ending?",
          "options": [
            "com.vn",
            "edu.vn",
            "net",
            "org"
          ]
        }
      }
    },
    {
      "id": 15,
      "question": "Thông tin về các hoạt động giáo dục và ngoại khoá của một trường THPT nên tìm ở đâu?",
      "options": [
        "Trang quảng cáo của trung tâm luyện thi.",
        "Diễn đàn trò chơi trực tuyến.",
        "Trang bán hàng trực tuyến.",
        "Trang web của chính nhà trường."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Where should information about educational and extracurricular activities of a high school be sought?",
          "options": [
            "A test-prep center's advertising webpage.",
            "An online gaming forum.",
            "An online shopping website.",
            "The official website of that school itself."
          ]
        }
      }
    },
    {
      "id": 16,
      "question": "Để kiểm tra tính mới của thông tin về một trường, em có thể làm gì?",
      "options": [
        "Đếm số hình ảnh có trong bài viết giới thiệu trường.",
        "Xem bài viết có dùng chữ in đậm hay không.",
        "Xem ngày đăng bài hoặc mốc thời gian trong bài.",
        "Xem độ dài tiêu đề của bài viết đó."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "To check the timeliness (up-to-dateness) of information about a school, what can you do?",
          "options": [
            "Count how many images are in the article introducing the school.",
            "Check whether the article uses bold text.",
            "Check the publication date or timestamps mentioned in the article.",
            "Look at the length of the article's title."
          ]
        }
      }
    },
    {
      "id": 17,
      "question": "Để kiểm tra tính chính xác của thông tin, em có thể làm gì?",
      "options": [
        "Đọc kĩ một nguồn thông tin duy nhất.",
        "Xem trang web có giao diện đẹp không.",
        "Đối chiếu thông tin từ nhiều nguồn.",
        "Chọn thông tin có tiêu đề hấp dẫn nhất."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "To check the accuracy of information, what can you do?",
          "options": [
            "Carefully read only a single source of information.",
            "Check whether the website has an attractive design.",
            "Cross-check information across multiple sources.",
            "Pick the information with the most catchy headline."
          ]
        }
      }
    },
    {
      "id": 18,
      "question": "Khi đánh giá tính sử dụng được của thông tin tìm được, em dựa vào đâu?",
      "options": [
        "Tiêu đề và nội dung có phù hợp yêu cầu không.",
        "Số lượng người đã truy cập và bấm thích trang web đó.",
        "Trang web có nhạc nền khi mở hay không.",
        "Bài viết được đăng bởi tài khoản có ảnh đẹp."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "When evaluating the usability (relevance) of found information, what do you base your judgment on?",
          "options": [
            "Whether the title and content match your requirements.",
            "How many visitors and likes the webpage has received.",
            "Whether the website plays background music when opened.",
            "Whether the post was published by an account with a nice profile picture."
          ]
        }
      }
    },
    {
      "id": 19,
      "question": "Để tìm thông tin về thế mạnh môn Tin học của các trường ở tỉnh Phú Thọ, từ khoá nào phù hợp hơn cả?",
      "options": [
        "Olympic Tin học 2023 tỉnh Phú Thọ.",
        "Tin học là gì và học để làm gì.",
        "Phú Thọ có những danh lam nào.",
        "Danh sách các trường học ở Việt Nam năm 2023."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "To find information about the Informatics strengths of high schools in Phu Tho province, which search keyword is most appropriate?",
          "options": [
            "Informatics Olympiad 2023 Phu Tho province.",
            "What is Informatics and why study it.",
            "Famous landmarks in Phu Tho.",
            "List of schools in Vietnam in 2023."
          ]
        }
      }
    },
    {
      "id": 20,
      "question": "Khi dùng công cụ hội thoại thông minh để hỏi tên các trường THPT gần nhà, em cần lưu ý gì?",
      "options": [
        "Tin tưởng vì công cụ dùng trí tuệ nhân tạo nên không thể sai.",
        "Đối chiếu với nguồn chính thức vì kết quả có thể chưa chính xác.",
        "Dùng ngay kết quả đó để đăng kí nguyện vọng mà không cần kiểm tra lại.",
        "Hỏi lại nhiều lần cho đến khi công cụ trả lời giống ý mình."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "When using an AI conversational tool to ask for names of high schools near your home, what should you keep in mind?",
          "options": [
            "Trust it completely because it uses artificial intelligence and cannot be wrong.",
            "Cross-check against official sources because the output may be inaccurate.",
            "Use that output immediately to register your school choices without checking.",
            "Ask repeatedly until the tool gives the answer you prefer."
          ]
        }
      }
    },
    {
      "id": 21,
      "question": "Thông tin \"tên các trường THPT gần nhà\" giúp em đáp ứng yêu cầu tìm kiếm nào?",
      "options": [
        "Điểm chuẩn tuyển sinh ba năm gần nhất.",
        "Tỉ lệ đỗ đại học của trường.",
        "Nhóm môn học thế mạnh.",
        "Khoảng cách từ nhà đến trường."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "The information \"names of high schools near home\" helps fulfill which search requirement?",
          "options": [
            "Admission cutoff scores for the past three years.",
            "University acceptance rate of the school.",
            "Strong subject groups.",
            "Distance from home to school."
          ]
        }
      }
    },
    {
      "id": 22,
      "question": "Vì sao không phải mọi thông tin đều tìm được trên website của Sở Giáo dục và Đào tạo hoặc của các trường?",
      "options": [
        "Vì mỗi nguồn cung cấp thông tin trong phạm vi của mình.",
        "Vì các trang web đó thường bị chặn truy cập đối với học sinh.",
        "Vì thông tin trên các trang đó đã bị lỗi thời.",
        "Vì các trang đó đăng thông tin bằng tiếng Anh."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why cannot every piece of information be found on the website of the Department of Education and Training or individual schools?",
          "options": [
            "Because each source provides information within its own scope.",
            "Because those websites are usually blocked for student access.",
            "Because the information on those sites has become outdated.",
            "Because those websites only publish information in English."
          ]
        }
      }
    },
    {
      "id": 23,
      "question": "Bạn Nam tìm được thông tin hấp dẫn về \"trường có nhiều người nổi tiếng đến giao lưu\" nhưng không có thông tin về chất lượng dạy học. Em nhận xét thế nào?",
      "options": [
        "Thông tin rất hữu ích vì có nhiều người nổi tiếng đến nên chắc chắn trường tốt.",
        "Thông tin đầy đủ nhất vì đã giới thiệu các hoạt động.",
        "Thông tin chính xác nhất vì được nhiều người chia sẻ.",
        "Thông tin thu hút chú ý nhưng ít giá trị cho việc chọn trường."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Nam found an eye-catching post about \"a school visited by many celebrities\" but containing no information about teaching quality. How would you assess this information?",
          "options": [
            "Very useful, because having many celebrities visit guarantees the school is good.",
            "Most comprehensive, because it describes school activities.",
            "Most accurate, because it was shared by many people.",
            "Attention-grabbing, yet of little value for choosing a school."
          ]
        }
      }
    },
    {
      "id": 24,
      "question": "Tác động tiêu cực nào sau đây của công nghệ kĩ thuật số ảnh hưởng đến sức khoẻ con người?",
      "options": [
        "Gây nghiện Internet, mất ngủ.",
        "Giúp giao dịch thương mại tăng nhanh.",
        "Giúp học tập trực tuyến thuận tiện.",
        "Giúp liên lạc với người thân ở xa."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which negative impact of digital technology affects human health?",
          "options": [
            "Causing Internet addiction and sleep deprivation.",
            "Helping commercial transactions grow faster.",
            "Making online learning convenient.",
            "Helping communicate with relatives far away."
          ]
        }
      }
    },
    {
      "id": 25,
      "question": "Việc thiết bị số nhanh chóng lỗi thời và bị thải ra nhiều gây tác động tiêu cực nào?",
      "options": [
        "Làm tăng tốc độ kết nối Internet của mọi gia đình.",
        "Làm giảm giá thành của các thiết bị số mới.",
        "Giúp người dùng tiếp cận công nghệ mới nhanh hơn.",
        "Tạo ra rác thải điện tử nguy hại cho môi trường."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Digital devices quickly becoming obsolete and discarded in large numbers causes which negative impact?",
          "options": [
            "Increasing Internet connection speeds for every household.",
            "Lowering the prices of new digital devices.",
            "Helping users access new technology faster.",
            "Generating electronic waste harmful to the environment."
          ]
        }
      }
    },
    {
      "id": 26,
      "question": "Tác động tiêu cực nào sau đây của công nghệ kĩ thuật số ảnh hưởng đến xã hội?",
      "options": [
        "Tự động hoá làm tăng nguy cơ thất nghiệp.",
        "Học sinh tra cứu từ điển trực tuyến.",
        "Người dân nộp hồ sơ hành chính qua mạng Internet.",
        "Bác sĩ hội chẩn từ xa với chuyên gia."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which negative impact of digital technology affects society?",
          "options": [
            "Automation increases the risk of unemployment.",
            "Students look up online dictionaries.",
            "Citizens submit administrative applications over the Internet.",
            "Doctors hold remote consultations with specialists."
          ]
        }
      }
    },
    {
      "id": 27,
      "question": "Vì sao trò chuyện trực tuyến với người lạ ẩn danh có thể gây mất an toàn?",
      "options": [
        "Vì trò chuyện trực tuyến làm máy tính bị hỏng phần cứng.",
        "Vì người lạ trên mạng thường nói bằng tiếng nước ngoài.",
        "Vì có thể bị lộ thông tin cá nhân và bị lợi dụng.",
        "Vì trò chuyện trực tuyến tốn rất nhiều dung lượng bộ nhớ."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why can chatting online with anonymous strangers pose safety risks?",
          "options": [
            "Because online chatting damages the computer's hardware.",
            "Because strangers online usually speak foreign languages.",
            "Because personal information may be exposed and exploited.",
            "Because online chatting consumes huge amounts of storage space."
          ]
        }
      }
    },
    {
      "id": 28,
      "question": "Vì sao dữ liệu số dễ bị đánh cắp với quy mô lớn hơn dữ liệu trên giấy?",
      "options": [
        "Vì dữ liệu số dễ sao chép, truyền đi nhanh qua mạng.",
        "Vì dữ liệu số được in ra giấy trước khi lưu trữ.",
        "Vì dữ liệu số không thể đặt mật khẩu bảo vệ.",
        "Vì dữ liệu số tự động được gửi cho mọi người dùng trên mạng."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why is digital data more vulnerable to large-scale theft than paper data?",
          "options": [
            "Because digital data is easy to copy and transmit rapidly over networks.",
            "Because digital data is printed on paper before being stored.",
            "Because digital data cannot be protected with passwords.",
            "Because digital data is automatically sent to every user on the network."
          ]
        }
      }
    },
    {
      "id": 29,
      "question": "Vì sao người già, người khuyết tật hoặc người ở vùng khó khăn có thể ngày càng tụt hậu trong thời đại số?",
      "options": [
        "Vì công nghệ số chỉ được bán ở các thành phố lớn.",
        "Vì họ khó tiếp cận, sử dụng công nghệ kĩ thuật số.",
        "Vì họ không được pháp luật cho phép dùng Internet.",
        "Vì các thiết bị số không có giao diện tiếng Việt."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why might older adults, people with disabilities, or residents in disadvantaged areas fall further behind in the digital age?",
          "options": [
            "Because digital technology is only sold in major cities.",
            "Because they face difficulties accessing and using digital technology.",
            "Because they are not legally permitted to use the Internet.",
            "Because digital devices do not support a Vietnamese interface."
          ]
        }
      }
    },
    {
      "id": 30,
      "question": "Phần mềm mô phỏng là gì?",
      "options": [
        "Phần mềm dùng để soạn thảo văn bản và in ấn các tài liệu học tập ở trường học.",
        "Phần mềm dùng để diệt virus và bảo vệ dữ liệu trên máy tính của người dùng.",
        "Phần mềm dùng để nén và giải nén các tệp tin có dung lượng lớn trên máy tính.",
        "Phần mềm thể hiện trực quan một đối tượng, cho phép tương tác để tìm hiểu nó."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What is simulation software?",
          "options": [
            "Software used for word processing and printing study documents at school.",
            "Software used to remove viruses and protect data on a user's computer.",
            "Software used to compress and extract large files on a computer.",
            "Software that visually represents an object and allows interaction to explore and understand it."
          ]
        }
      }
    },
    {
      "id": 31,
      "question": "Trang web phet.colorado.edu cung cấp loại phần mềm nào?",
      "options": [
        "Soạn thảo văn bản trực tuyến miễn phí cho học sinh.",
        "Học ngoại ngữ trực tuyến cho trẻ em.",
        "Mô phỏng thí nghiệm khoa học trực tuyến.",
        "Nghe nhạc và xem phim trực tuyến."
      ],
      "correctAnswer": 2,
      "answerLetter": "C",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What type of software does the website phet.colorado.edu provide?",
          "options": [
            "Free online word processing for students.",
            "Online foreign language lessons for children.",
            "Online science experiment simulations.",
            "Online music and movie streaming."
          ]
        }
      }
    },
    {
      "id": 32,
      "question": "Phần mềm Crocodile Physics mô phỏng loại thí nghiệm nào?",
      "options": [
        "Thí nghiệm sinh học.",
        "Thí nghiệm vật lí.",
        "Thí nghiệm hoá học.",
        "Thí nghiệm địa lí."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What type of experiments does Crocodile Physics simulate?",
          "options": [
            "Biology experiments.",
            "Physics experiments.",
            "Chemistry experiments.",
            "Geography experiments."
          ]
        }
      }
    },
    {
      "id": 33,
      "question": "Vì sao phần mềm mô phỏng giúp con người khám phá tri thức?",
      "options": [
        "Cung cấp sẵn mọi đáp án nên người dùng không cần suy nghĩ thêm gì nữa.",
        "Cho phép thay đổi điều kiện, quan sát kết quả để tìm ra quy luật.",
        "Thay thế sách giáo khoa và giáo viên trong mọi lớp học.",
        "Giúp học sinh ghi nhớ các công thức mà không cần hiểu bài."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Why does simulation software help people discover knowledge?",
          "options": [
            "It provides all answers up front so users do not need to think anymore.",
            "It allows changing conditions and observing outcomes to discover patterns and laws.",
            "It replaces textbooks and teachers in every classroom.",
            "It helps students memorize formulas without understanding the lesson."
          ]
        }
      }
    },
    {
      "id": 34,
      "question": "Những công cụ nào giúp trình bày thông tin trong trao đổi và hợp tác được giới thiệu trong bài?",
      "options": [
        "Bảng tính và phần mềm diệt virus.",
        "Sơ đồ tư duy và bài trình chiếu.",
        "Thư điện tử và trình duyệt web.",
        "Phần mềm mô phỏng và máy in."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which tools introduced in the lesson help present information during communication and collaboration?",
          "options": [
            "Spreadsheets and antivirus software.",
            "Mind maps and presentation slides.",
            "Email and web browsers.",
            "Simulation software and printers."
          ]
        }
      }
    },
    {
      "id": 35,
      "question": "Chia sẻ sơ đồ tư duy để các thành viên chủ động cập nhật có đặc điểm gì?",
      "options": [
        "Các thành viên bắt buộc phải chỉnh sửa vào cùng một thời điểm.",
        "Mỗi thành viên chỉnh sửa theo thời gian phù hợp với mình.",
        "Trưởng nhóm là người duy nhất được xem và chỉnh sửa.",
        "Sơ đồ được in ra và mỗi người viết thêm bằng bút."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "What characterizes sharing a mind map so team members can proactively update it?",
          "options": [
            "Members are forced to edit at the exact same moment.",
            "Each member can edit it at a time convenient for them.",
            "Only the team leader is allowed to view and edit it.",
            "The map is printed on paper and each person adds notes with a pen."
          ]
        }
      }
    },
    {
      "id": 36,
      "question": "Sơ đồ tư duy về \"Lược sử công cụ tính toán\" có nhánh Máy tính cơ học đính kèm ảnh Pascaline. Việc đính kèm này hợp lí vì sao?",
      "options": [
        "Hình ảnh thay thế được toàn bộ phần nội dung.",
        "Hình ảnh giúp người xem hình dung rõ chiếc máy.",
        "Hình ảnh làm sơ đồ có nhiều nhánh hơn trước.",
        "Hình ảnh giúp sơ đồ tự động cập nhật thêm nội dung mới."
      ],
      "correctAnswer": 1,
      "answerLetter": "B",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "A mind map on \"Brief History of Computing Tools\" has a Mechanical Calculators branch with an attached photo of the Pascaline. Why is this attachment appropriate?",
          "options": [
            "The image replaces all written content.",
            "The image helps viewers clearly visualize the machine.",
            "The image gives the mind map more branches than before.",
            "The image makes the mind map automatically update itself with new content."
          ]
        }
      }
    },
    {
      "id": 37,
      "question": "Trong sơ đồ tư duy, nhánh nào phù hợp để đính kèm bảng tính?",
      "options": [
        "Nhánh giới thiệu chân dung của Blaise Pascal.",
        "Nhánh liên kết đến video giới thiệu dự án.",
        "Nhánh ghi tên gọi của máy tính Pascaline.",
        "Nhánh trình bày chi phí của triển lãm."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "In a mind map, which branch is suitable for attaching a spreadsheet?",
          "options": [
            "A branch introducing Blaise Pascal's portrait.",
            "A branch linking to a project introduction video.",
            "A branch stating the name of the Pascaline calculator.",
            "A branch presenting the exhibition's budget and expenses."
          ]
        }
      }
    },
    {
      "id": 38,
      "question": "Phần mềm nào được dùng trong bài để tạo sơ đồ tư duy có đính kèm dữ liệu?",
      "options": [
        "Geometer's Sketchpad.",
        "Crocodile Physics.",
        "Microsoft Excel.",
        "MindMaple Lite."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "Which software is used in the lesson to create mind maps with attached data files?",
          "options": [
            "Geometer's Sketchpad.",
            "Crocodile Physics.",
            "Microsoft Excel.",
            "MindMaple Lite."
          ]
        }
      }
    },
    {
      "id": 39,
      "question": "Sau khi đính kèm tệp thành công, trên nhánh của sơ đồ tư duy xuất hiện gì?",
      "options": [
        "Biểu tượng tệp đính kèm.",
        "Một nhánh con mới trống.",
        "Một trang chiếu mới.",
        "Thông báo lỗi tệp."
      ],
      "correctAnswer": 0,
      "answerLetter": "A",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "After successfully attaching a file, what appears on the branch of the mind map?",
          "options": [
            "An attachment icon.",
            "A new empty sub-branch.",
            "A new presentation slide.",
            "A file error message."
          ]
        }
      }
    },
    {
      "id": 40,
      "question": "Sơ đồ tư duy có đính kèm văn bản, ảnh, video, trang tính giúp ích gì khi trao đổi, hợp tác?",
      "options": [
        "Thành viên không cần đọc sơ đồ tư duy nữa.",
        "Sơ đồ có nhiều chữ hơn trên mỗi nhánh.",
        "Các thành viên không cần trao đổi, thảo luận với nhau nữa.",
        "Thông tin đầy đủ mà sơ đồ vẫn gọn, dễ theo dõi."
      ],
      "correctAnswer": 3,
      "answerLetter": "D",
      "points": 0.25,
      "translations": {
        "en": {
          "question": "How does a mind map with attached documents, images, videos, and spreadsheets help in communication and collaboration?",
          "options": [
            "Team members no longer need to read the mind map.",
            "The map contains much more text on every branch.",
            "Team members no longer need to communicate or discuss with one another.",
            "Information stays comprehensive while the map remains concise and easy to follow."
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
          "text": "Em chọn nguồn nào? Vì sao?"
        },
        {
          "letter": "b",
          "text": "Nêu hạn chế của hai nguồn còn lại."
        }
      ],
      "context": "Em tìm được ba nguồn thông tin về điểm chuẩn của trường THPT A: (1) trang web Sở Giáo dục và Đào tạo năm nay; (2) bài đăng trên diễn đàn phụ huynh năm 2021; (3) trang của một trung tâm luyện thi.",
      "modelAnswer": "a) Chọn được nguồn (1) (0,25 điểm); giải thích được nguồn có thẩm quyền và thông tin mới (0,25 điểm).\nb) Nêu được hạn chế của nguồn (2): đã lỗi thời, thiếu kiểm chứng (0,25 điểm); nêu được hạn chế của nguồn (3): có thể không chính xác hoặc nhằm mục đích quảng cáo (0,25 điểm).",
      "translations": {
        "en": {
          "context": "You find three sources of information about the admission cutoff score of High School A: (1) this year's Department of Education and Training website; (2) a 2021 post on a parent forum; (3) a test-prep center's webpage.",
          "subItems": [
            {
              "letter": "a",
              "text": "Which source do you choose? Why?"
            },
            {
              "letter": "b",
              "text": "State the limitations of the remaining two sources."
            }
          ],
          "modelAnswer": "a) Choose source (1) (0.25 pts); explain that it is an authoritative official source and provides up-to-date information (0.25 pts).\nb) State the limitations of source (2): outdated and unverified (0.25 pts); state the limitations of source (3): potentially inaccurate or biased toward advertising purposes (0.25 pts)."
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
          "text": "Hành vi đó vi phạm điều gì?"
        },
        {
          "letter": "b",
          "text": "Nếu là người chứng kiến, em nên làm gì?"
        }
      ],
      "context": "Một bạn trong lớp đăng ảnh chế giễu ngoại hình của bạn khác lên mạng xã hội kèm bình luận khiếm nhã.",
      "modelAnswer": "a) Nêu được đây là hành vi trái đạo đức, thiếu văn hoá (0,25 điểm); nêu được có thể vi phạm pháp luật vì xúc phạm danh dự, quyền nhân thân của người khác (0,25 điểm).\nb) Nêu được không bình luận, không chia sẻ tiếp (0,25 điểm); nêu được khuyên bạn gỡ bài, động viên bạn bị chế giễu và báo thầy cô (0,25 điểm).",
      "translations": {
        "en": {
          "context": "A classmate posts a photo mocking another student's appearance on social media accompanied by rude comments.",
          "subItems": [
            {
              "letter": "a",
              "text": "What does this behavior violate?"
            },
            {
              "letter": "b",
              "text": "As a witness, what should you do?"
            }
          ],
          "modelAnswer": "a) State that this behavior is unethical and lacks digital etiquette/civility (0.25 pts); explain that it may violate the law by insulting another person's honor and personal image rights (0.25 pts).\nb) Do not comment on or reshare the post (0.25 pts); advise the classmate to take down the post, comfort the targeted student, and report it to teachers (0.25 pts)."
        }
      }
    },
    {
      "id": 3,
      "num": 3,
      "pointsText": "1,00 điểm",
      "subItems": [
        {
          "letter": "a",
          "text": "Nêu hai cách đính kèm thông tin này."
        },
        {
          "letter": "b",
          "text": "So sánh ưu điểm của hai cách đó."
        }
      ],
      "context": "Em muốn đính kèm tiểu sử của Charles Babbage vào sơ đồ tư duy.",
      "modelAnswer": "a) - Nêu được cách thứ nhất là đính kèm tệp văn bản bằng Insert/Attachment. (0,25 điểm) - Nêu được cách thứ hai là đính kèm đường liên kết đến trang web hoặc video bằng Insert/Hyperlink. (0,25 điểm)\nb) - Nêu được ưu điểm tệp đính kèm: xem được không cần Internet, nội dung do nhóm biên soạn. (0,25 điểm) - Nêu được ưu điểm đường liên kết: tệp sơ đồ nhẹ, thông tin cập nhật. (0,25 điểm)",
      "translations": {
        "en": {
          "context": "You want to attach Charles Babbage's biography to a mind map.",
          "subItems": [
            {
              "letter": "a",
              "text": "State two ways to attach this information."
            },
            {
              "letter": "b",
              "text": "Compare the advantages of those two methods."
            }
          ],
          "modelAnswer": "a) - Method 1: Attach a text document file using Insert/Attachment (0.25 pts). - Method 2: Attach a link to a webpage or video using Insert/Hyperlink (0.25 pts).\nb) - Advantage of file attachment: viewable offline without Internet, with content curated by the team (0.25 pts). - Advantage of hyperlink: keeps the mind map file lightweight and provides up-to-date information (0.25 pts)."
        }
      }
    }
  ]
}
}));
