// Ngân hàng gốc học kỳ I. Mỗi bộ gồm 10 câu. Học kỳ II được khởi tạo trong state.js.
const ORIGINAL = [
  {
    "id": "T3",
    "subject": "Tin học",
    "grade": 3,
    "source": "ĐỀ KIỂM TRA HK 1 MÔN TIN HỌC LỚP 3 NĂM 2026-2027.docx",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Khi đi trên tàu hoặc đi dọc bờ biển, em thấy biển báo \"Cấm đổ rác xuống biển\". Thông tin này thuộc dạng nào?",
        "opts": [
          "Dạng âm thanh",
          "Dạng hình ảnh (chữ viết, ký hiệu)",
          "Dạng video"
        ],
        "correct": 1,
        "explain": "Biển báo truyền thông tin bằng chữ viết và kí hiệu nhìn thấy được."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Bộ phận nào của máy tính dùng để nhập thông tin (như gõ tên em hoặc gửi tin nhắn)?",
        "opts": [
          "Màn hình",
          "Bàn phím",
          "Loa"
        ],
        "correct": 1,
        "explain": "Bàn phím dùng để nhập chữ, số và các kí hiệu."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Trong phòng máy tính, nếu phát hiện dây điện có mùi khét hoặc bốc khói, em nên làm gì?",
        "opts": [
          "Báo ngay cho thầy cô hoặc người lớn",
          "Tự ý rút dây điện ra",
          "Dùng khăn ướt lau dây điện"
        ],
        "correct": 0,
        "explain": "Không tự xử lí dây điện có dấu hiệu nguy hiểm; cần báo người lớn."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Khi em bấm số 3 trên điều khiển ti vi để xem kênh số 3, bộ phận xử lí trong ti vi đã làm gì?",
        "opts": [
          "Tự động tắt màn hình.",
          "Nhận thông tin số 3 và quyết định chuyển sang kênh số 3.",
          "Tăng âm lượng lên mức tối đa."
        ],
        "correct": 1,
        "explain": "Ti vi nhận tín hiệu từ điều khiển và xử lí để chuyển kênh."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Những loại thông tin nào sau đây em có thể tìm thấy trên Internet?",
        "opts": [
          "Lịch thủy triều, dự báo thời tiết biển",
          "Tất cả các đáp án trên",
          "Video về các loài cá đại dương"
        ],
        "correct": 1,
        "explain": "Cả thông tin dự báo thời tiết, lịch thủy triều và video đều có thể tìm thấy trên Internet."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Khi thấy sóng biển vỗ mạnh và bầu trời tối sầm lại (âm u), bạn Nam quyết định không đi ra bờ biển chơi. Thông tin nào giúp Nam ra quyết định đó?",
        "opts": [
          "Bạn bè nhắc Nam",
          "Bầu trời âm u và sóng mạnh",
          "Nam sợ bị ướt áo"
        ],
        "correct": 1,
        "explain": "Sóng mạnh và bầu trời âm u là thông tin Nam quan sát được."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Khi thả diều trên bãi cát, thông tin \"dây diều bị chùng\" giúp em xử lý để đưa ra quyết định nào?",
        "opts": [
          "Thả diều nơi nhiều gió",
          "Chạy ngược chiều gió để làm căng dây",
          "Buông tay cho diều bay đi"
        ],
        "correct": 1,
        "explain": "Theo đáp án đề gốc, chạy ngược chiều gió giúp làm căng dây diều; chỉ chơi ở nơi an toàn."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Đặc điểm nào sau đây KHÔNG đúng khi nói về thông tin trên Internet?",
        "opts": [
          "Luôn luôn đáng tin cậy",
          "Đa dạng và phong phú",
          "Chứa một số nội dung không phù hợp"
        ],
        "correct": 0,
        "explain": "Thông tin trên Internet cần được kiểm tra vì không phải thông tin nào cũng đúng."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Thông tin giúp con người có hiểu biết và đưa ra ________ phù hợp trong cuộc sống hằng ngày.",
        "answer": "Quyết định"
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Sau khi gõ phím xong, em cần đưa các ngón tay về vị trí xuất phát trên ________",
        "answer": "Hàng phím cơ sở"
      }
    ]
  },
  {
    "id": "T4",
    "subject": "Tin học",
    "grade": 4,
    "source": "ĐỀ KIỂM TRA HK 1 MÔN TIN HỌC LỚP 4 NĂM 2026-2027.docx",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Trong các lựa chọn sau, thiết bị nào là phần cứng của máy tính?",
        "opts": [
          "Ứng dụng luyện gõ bàn phím",
          "Máy in",
          "Trò chơi điện tử"
        ],
        "correct": 1,
        "explain": "Máy in là thiết bị vật lí, thuộc phần cứng."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Khi thực hiện gõ các phím số xong, em nên đặt các ngón tay về vị trí xuất phát ở hàng phím nào?",
        "opts": [
          "Hàng phím số",
          "Hàng phím cơ sở",
          "Hàng phím trên"
        ],
        "correct": 1,
        "explain": "Hàng phím cơ sở là vị trí đặt ngón tay xuất phát."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Trên các trang web về du lịch biển đảo, thông tin thường được thể hiện dưới dạng nào?",
        "opts": [
          "Chỉ có văn bản (chữ viết)",
          "Văn bản, hình ảnh, âm thanh và video",
          "Chỉ có video"
        ],
        "correct": 1,
        "explain": "Trang web có thể kết hợp nhiều dạng thông tin."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Để tìm kiếm thông tin về \"Lễ hội Nghinh Ông\" trên mạng Internet, từ khóa nào sau đây là phù hợp nhất?",
        "opts": [
          "Lễ hội",
          "Nghinh Ông",
          "Lễ hội Nghinh Ông"
        ],
        "correct": 2,
        "explain": "Từ khóa đầy đủ và cụ thể giúp tìm đúng chủ đề."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Thao tác đúng để thực hiện sao chép (copy) một tập tin ảnh từ thư mục này sang thư mục khác là?",
        "opts": [
          "Cut → Paste",
          "Copy → Paste",
          "Delete → Paste"
        ],
        "correct": 1,
        "explain": "Copy tạo bản sao, Paste dán bản sao vào vị trí mới."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Trong các phần mềm dưới đây, phần mềm nào thường phải trả phí để sử dụng đầy đủ các tính năng?",
        "opts": [
          "Unikey",
          "Microsoft Word",
          "Kiran's Typing Tutor"
        ],
        "correct": 1,
        "explain": "Microsoft Word thường cần giấy phép phù hợp để sử dụng đầy đủ tính năng."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Tại sao chúng ta cần sử dụng các phần mềm có bản quyền hợp pháp?",
        "opts": [
          "Để máy tính chạy nhanh hơn",
          "Tránh vi phạm pháp luật và đảm bảo an toàn cho máy tính",
          "Để tiết kiệm dung lượng ổ đĩa"
        ],
        "correct": 1,
        "explain": "Sử dụng phần mềm hợp pháp giúp tôn trọng bản quyền và giảm rủi ro bảo mật."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Khi đang xem một trang web, nếu con trỏ chuột đổi hình dạng (thường thành hình bàn tay), điều này có nghĩa là gì?",
        "opts": [
          "Trang web đang bị lỗi",
          "Máy tính của em đang bị nhiễm virus",
          "Tại vị trí đó có chứa siêu liên kết (để chuyển sang trang khác)"
        ],
        "correct": 2,
        "explain": "Hình bàn tay thường xuất hiện khi trỏ vào siêu liên kết."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Khi di chuyển con trỏ chuột vào một siêu liên kết trên trang web, con trỏ chuột thường chuyển thành hình ________",
        "answer": "bàn tay chỉ ngón trỏ"
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Để tìm kiếm thông tin trên Internet nhanh và chính xác, em nên nhập các ________ ngắn gọn, rõ nghĩa vào ô tìm kiếm.",
        "answer": "từ khóa"
      }
    ]
  },
  {
    "id": "T5",
    "subject": "Tin học",
    "grade": 5,
    "source": "ĐỀ KIỂM TRA HK 1 MÔN TIN HỌC LỚP 5 NĂM 2026-2027.docx",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Trong học tập và cuộc sống hằng ngày, máy tính có thể giúp em làm những việc gì?",
        "opts": [
          "Học tập, giải trí, nấu ăn giúp mẹ",
          "Tìm kiếm thông tin, trao đổi công việc, chơi thể thao ngoài trời",
          "Học tập, giải trí, hợp tác với bạn bè và tạo ra các sản phẩm số"
        ],
        "correct": 2,
        "explain": "Máy tính hỗ trợ nhiều hoạt động học tập, giải trí, hợp tác và tạo sản phẩm số."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Khi muốn tìm kiếm thông tin về kết quả bóng đá trên website báo Thiếu niên Tiền phong và Nhi đồng, em nên chọn chủ đề nào?",
        "opts": [
          "Chuyển động",
          "Học đường",
          "Thể thao"
        ],
        "correct": 2,
        "explain": "Kết quả bóng đá thuộc chủ đề thể thao."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Việc sắp xếp các tệp bài tập và thư mục theo cấu trúc cây hợp lý mang lại lợi ích gì?",
        "opts": [
          "Giúp máy tính của em chạy nhanh hơn",
          "Giúp em tìm kiếm tệp và thư mục dễ dàng, nhanh chóng hơn",
          "Giúp tiết kiệm dung lượng lưu trữ của ổ đĩa"
        ],
        "correct": 1,
        "explain": "Cấu trúc cây giúp tổ chức tệp và thư mục dễ tìm."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Em hiểu thế nào là \"Bản quyền nội dung thông tin\" trên Internet?",
        "opts": [
          "Quyền của mọi người được tự do sao chép thông tin",
          "Quyền của tác giả được phép hoặc không cho phép người khác sử dụng nội dung mình tạo ra",
          "Quyền sở hữu chiếc máy tính đang sử dụng"
        ],
        "correct": 1,
        "explain": "Tác giả có quyền đối với nội dung do mình tạo ra theo quy định."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Mục đích chính của việc thực hiện định dạng kí tự trong một đoạn văn bản là gì?",
        "opts": [
          "Để tăng tốc độ xử lý dữ liệu của máy tính",
          "Để giảm dung lượng lưu trữ của tệp văn bản đó",
          "Làm cho văn bản đẹp hơn, dễ đọc và giúp người xem dễ ghi nhớ nội dung"
        ],
        "correct": 2,
        "explain": "Định dạng kí tự giúp nội dung rõ ràng, dễ đọc và nổi bật."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Thao tác nào giúp em tiết kiệm thời gian nhất khi cần soạn thảo những đoạn văn bản giống hệt nhau?",
        "opts": [
          "Xóa đoạn cũ và gõ lại đoạn mới",
          "Sử dụng lệnh Sao chép (Copy) và Dán (Paste)",
          "Thay đổi màu chữ cho đoạn văn bản đó"
        ],
        "correct": 1,
        "explain": "Sao chép và dán giúp dùng lại đoạn văn bản mà không phải gõ lại."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Khi làm việc nhóm để hoàn thành bài tập về chủ đề \"Bảo vệ môi trường biển\", cách phân công nào sau đây là hiệu quả nhất?",
        "opts": [
          "Để cho một bạn giỏi nhất làm hết mọi việc",
          "Phân công công việc dựa trên điểm mạnh của từng thành viên trong nhóm",
          "Chia việc bằng cách bốc thăm ngẫu nhiên"
        ],
        "correct": 1,
        "explain": "Phân công theo thế mạnh giúp các bạn phối hợp hiệu quả."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Hành vi nào sau đây được coi là vi phạm tính riêng tư của người khác?",
        "opts": [
          "Xin phép bạn trước khi muốn sử dụng bài viết của bạn",
          "Tự ý đọc nhật ký hoặc tin nhắn của người khác khi chưa được cho phép",
          "Ghi rõ tên tác giả khi trích dẫn thông tin từ sách, báo"
        ],
        "correct": 1,
        "explain": "Không tự ý đọc tin nhắn hoặc nhật ký riêng tư của người khác."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Sắp xếp các thư mục và tệp theo cấu trúc phân cấp giúp lưu trữ và tìm kiếm thông tin trên máy tính một cách ________",
        "answer": "khoa học và thuận tiện"
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Khi sử dụng thông tin, hình ảnh hoặc sản phẩm số của người khác, em cần tôn trọng ________ và ghi rõ nguồn theo quy định.",
        "answer": "bản quyền"
      }
    ]
  },
  {
    "id": "C3",
    "subject": "Công nghệ",
    "grade": 3,
    "source": "DE_CONG_NGHE_LOP_3_HK1_2026-2027_ROC_PHACH.docx",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Trong các vật sau đây, vật nào là sản phẩm công nghệ?",
        "opts": [
          "Vỏ ốc biển.",
          "Chiếc đèn học.",
          "Hòn đá."
        ],
        "correct": 1,
        "explain": "Đèn học do con người tạo ra để phục vụ nhu cầu chiếu sáng."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Bộ phận nào của đèn học dùng để bật hoặc tắt đèn?",
        "opts": [
          "Công tắc.",
          "Chụp đèn.",
          "Đế đèn."
        ],
        "correct": 0,
        "explain": "Công tắc điều khiển việc bật, tắt đèn."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Bộ phận nào của quạt điện tạo ra gió khi quay?",
        "opts": [
          "Lồng quạt.",
          "Đế quạt.",
          "Cánh quạt."
        ],
        "correct": 2,
        "explain": "Cánh quạt quay tạo luồng gió."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Máy thu thanh (ra-đi-ô) có công dụng chính nào?",
        "opts": [
          "Chiếu sáng bàn học.",
          "Thu và phát âm thanh của chương trình phát thanh.",
          "Làm mát phòng."
        ],
        "correct": 1,
        "explain": "Máy thu thanh thu và phát âm thanh từ chương trình phát thanh."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Lan muốn vừa nhìn hình ảnh vừa nghe lời giới thiệu về các loài cá. Thiết bị nào phù hợp nhất?",
        "opts": [
          "Máy thu thanh.",
          "Quạt điện.",
          "Máy thu hình (ti vi)."
        ],
        "correct": 2,
        "explain": "Ti vi truyền tải cả hình ảnh và âm thanh."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Khi học bài buổi tối, vì sao em không nên để ánh sáng đèn học chiếu thẳng vào mắt?",
        "opts": [
          "Vì ánh sáng chiếu thẳng vào mắt dễ gây chói.",
          "Vì ánh sáng chiếu vào mắt giúp nhìn chữ rõ hơn.",
          "Vì mắt sẽ quen dần với ánh sáng mạnh."
        ],
        "correct": 0,
        "explain": "Ánh sáng chiếu trực tiếp vào mắt có thể gây chói."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Vì sao không được đưa ngón tay qua lồng quạt khi quạt đang chạy?",
        "opts": [
          "Vì có thể làm bẩn lồng quạt.",
          "Vì cánh quạt đang quay có thể làm bị thương.",
          "Vì có thể làm thay đổi hướng gió của quạt."
        ],
        "correct": 1,
        "explain": "Cánh quạt đang quay có thể gây thương tích."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Trong lúc cả nhà đang xem ti vi, bà muốn nghỉ ngơi vì bị mệt. Em vẫn muốn xem tiếp. Em nên làm gì?",
        "opts": [
          "Tăng âm lượng để nghe rõ hơn.",
          "Chuyển sang kênh khác nhưng giữ âm lượng lớn.",
          "Giảm âm lượng vừa đủ nghe hoặc tắt ti vi nếu cần."
        ],
        "correct": 2,
        "explain": "Giảm âm lượng hoặc tắt ti vi để không ảnh hưởng đến người cần nghỉ ngơi."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Sau cơn mưa, em thấy ổ cắm điện gần cửa sổ bị nước mưa làm ướt. Em sẽ làm gì để giữ an toàn?",
        "answer": "Không chạm vào ổ cắm điện bị ướt và báo ngay cho người lớn."
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Tan học, em thấy quạt điện ở lớp vẫn chạy nhưng không còn ai cần dùng. Em sẽ làm gì để tránh lãng phí điện?",
        "answer": "Tắt quạt bằng công tắc hoặc nút điều khiển an toàn (khi tay khô, nếu được phép); nếu không thể tự tắt an toàn thì báo thầy cô để tắt quạt."
      }
    ]
  },
  {
    "id": "C4",
    "subject": "Công nghệ",
    "grade": 4,
    "source": "DE_CONG_NGHE_LOP_4_HK1_2026-2027_ROC_PHACH.docx",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Hoa và cây cảnh được trồng trong sân trường chủ yếu để làm gì?",
        "opts": [
          "Làm đẹp cảnh quan.",
          "Làm tăng lượng rác thải.",
          "Che kín mọi lối đi."
        ],
        "correct": 0,
        "explain": "Hoa và cây cảnh làm đẹp không gian sống và học tập."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Loài hoa nào thường có năm cánh màu vàng, được trưng bày vào dịp Tết ở miền Nam?",
        "opts": [
          "Hoa sen.",
          "Hoa mai vàng.",
          "Hoa cúc trắng."
        ],
        "correct": 1,
        "explain": "Mai vàng là loài hoa quen thuộc vào dịp Tết ở miền Nam."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Dụng cụ nào dùng để xúc giá thể cho vào chậu trồng cây?",
        "opts": [
          "Bình tưới cây.",
          "Găng tay làm vườn.",
          "Xẻng nhỏ."
        ],
        "correct": 2,
        "explain": "Xẻng nhỏ dùng để xúc giá thể vào chậu."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Vì sao chậu trồng hoa thường có lỗ thoát nước ở đáy?",
        "opts": [
          "Để dễ đổ thêm giá thể qua đáy chậu.",
          "Để nước thừa thoát ra, hạn chế úng rễ.",
          "Để giữ lại toàn bộ nước đã tưới."
        ],
        "correct": 1,
        "explain": "Lỗ thoát nước giúp nước thừa thoát ra, hạn chế úng rễ."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Với loại hạt hoa cần phủ một lớp giá thể mỏng sau khi gieo, thứ tự việc làm nào phù hợp khi đã chuẩn bị chậu và giá thể?",
        "opts": [
          "Gieo hạt, phủ lớp giá thể mỏng rồi tưới nhẹ.",
          "Phủ lớp giá thể mỏng, tưới nhẹ rồi đặt hạt lên trên.",
          "Tưới nhẹ, phủ lớp giá thể mỏng rồi đặt hạt lên trên."
        ],
        "correct": 0,
        "explain": "Với loại hạt cần phủ giá thể, gieo hạt rồi phủ mỏng và tưới nhẹ."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Khi lấy cây giống ra khỏi bầu để trồng vào chậu, vì sao cần thao tác nhẹ nhàng?",
        "opts": [
          "Để làm cây rụng nhiều lá.",
          "Để làm rễ cây ngắn đi.",
          "Để hạn chế làm đứt rễ và vỡ bầu cây."
        ],
        "correct": 2,
        "explain": "Thao tác nhẹ giúp bảo vệ rễ và giữ bầu cây."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Có hai chậu hoa cùng loại: chậu thứ nhất còn ẩm sau mưa, chậu thứ hai đã khô và cần nước. Em nên tưới thế nào?",
        "opts": [
          "Tưới nhẹ, vừa đủ cho chậu thứ hai; chưa cần tưới chậu thứ nhất.",
          "Tưới nhiều nước cho cả hai chậu.",
          "Chỉ tưới chậu thứ nhất vì giá thể đang ẩm."
        ],
        "correct": 0,
        "explain": "Tưới theo độ ẩm và nhu cầu nước của từng chậu."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Nhóm em vừa gieo hạt hoa ở sân trường. Trời sắp mưa to, chậu lại đặt ngay dưới mái hiên có nước chảy mạnh. Em nên làm gì?",
        "opts": [
          "Đổ thêm nhiều nước vào chậu.",
          "Chuyển chậu đến nơi tránh dòng nước mạnh, vẫn thông thoáng.",
          "Đặt chậu ngay dưới dòng nước mưa để hạt nhanh mọc."
        ],
        "correct": 1,
        "explain": "Dòng nước mạnh có thể cuốn trôi hạt; nên chuyển chậu đến nơi phù hợp."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Sau khi trồng, một cây hoa trong chậu bị nghiêng, gốc cây chưa chắc. Em hãy nêu cách giúp cây đứng vững mà không làm hỏng rễ.",
        "answer": "Giữ cây thẳng, bổ sung giá thể nếu cần và ấn nhẹ giá thể quanh gốc để cố định cây; chấp nhận dùng que đỡ và buộc lỏng phù hợp, không làm tổn thương cây."
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Khi chuẩn bị trồng cây, em nhận thấy chậu đã chọn quá nhỏ, không đủ chỗ cho bầu rễ của cây giống. Em sẽ làm gì?",
        "answer": "Chọn chậu có kích thước phù hợp, đủ chỗ cho bầu rễ và giá thể, không ép hoặc cắt bớt rễ để nhét cây vào chậu nhỏ."
      }
    ]
  },
  {
    "id": "C5",
    "subject": "Công nghệ",
    "grade": 5,
    "source": "DE_CONG_NGHE_LOP_5_HK1_2026-2027_ROC_PHACH.docx",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Sản phẩm công nghệ nào giúp con người di chuyển trên mặt nước?",
        "opts": [
          "Máy thu thanh.",
          "Tàu, thuyền.",
          "Máy giặt."
        ],
        "correct": 1,
        "explain": "Tàu, thuyền giúp con người di chuyển trên mặt nước."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Alexander Graham Bell thường được biết đến với sáng chế tiêu biểu nào?",
        "opts": [
          "Điện thoại.",
          "Máy bay.",
          "Ô tô."
        ],
        "correct": 0,
        "explain": "Alexander Graham Bell thường được biết đến với sáng chế điện thoại."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Khi thiết kế sản phẩm, công việc nào giúp thể hiện ý tưởng bằng hình vẽ?",
        "opts": [
          "Dọn nơi làm việc.",
          "Cất dụng cụ.",
          "Vẽ phác thảo sản phẩm."
        ],
        "correct": 2,
        "explain": "Vẽ phác thảo giúp thể hiện ý tưởng về hình dạng sản phẩm."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Bạn Nam sử dụng điện thoại để tìm hiểu bài học, nhưng thường chơi điện thoại đến khuya. Nhận xét nào phù hợp?",
        "opts": [
          "Điện thoại chỉ mang lại lợi ích.",
          "Điện thoại có ích, nhưng sử dụng không hợp lí có thể ảnh hưởng sức khỏe.",
          "Điện thoại không có ích cho việc học."
        ],
        "correct": 1,
        "explain": "Công nghệ có ích nhưng cần sử dụng hợp lí để bảo vệ sức khỏe."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Nhóm em muốn làm hộp đựng bút đặt trên bàn học. Vật liệu nào phù hợp nhất để hộp có thể đứng vững và giữ được bút?",
        "opts": [
          "Bìa cứng sạch, đủ chắc.",
          "Giấy ăn mỏng, dễ rách.",
          "Lá cây khô dễ vụn."
        ],
        "correct": 0,
        "explain": "Bìa cứng đủ chắc phù hợp với yêu cầu làm hộp đựng bút."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Khi gọi điện hỏi thăm ông bà, cách nói nào thể hiện việc sử dụng điện thoại lịch sự?",
        "opts": [
          "Nói thật to và ngắt lời ông bà.",
          "Cúp máy ngay khi ông bà đang nói.",
          "Chào hỏi, nói rõ ràng, lắng nghe và chào trước khi kết thúc."
        ],
        "correct": 2,
        "explain": "Chào hỏi, nói rõ và lắng nghe thể hiện cách giao tiếp lịch sự."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Gia đình mua cá tươi và muốn bảo quản lâu hơn so với làm lạnh thông thường. Sau khi sơ chế, đóng gói phù hợp, nên đặt cá ở đâu?",
        "opts": [
          "Ngăn mát của tủ lạnh.",
          "Ngăn để rau quả.",
          "Ngăn đông của tủ lạnh."
        ],
        "correct": 2,
        "explain": "Ngăn đông giúp bảo quản cá lâu hơn so với làm lạnh thông thường."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Một người lạ gọi điện nói em trúng thưởng và yêu cầu cung cấp địa chỉ nhà cùng mã xác nhận gửi về điện thoại. Em nên làm gì?",
        "opts": [
          "Cung cấp ngay vì người đó hứa tặng quà.",
          "Không cung cấp thông tin, kết thúc cuộc gọi và báo người lớn.",
          "Nhờ bạn cung cấp thông tin thay mình."
        ],
        "correct": 1,
        "explain": "Không chia sẻ thông tin cá nhân hoặc mã xác nhận với người lạ; báo người lớn."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Nhóm em làm hộp đựng bút bằng bìa. Khi thử đặt bút vào, hộp dễ bị đổ vì đáy quá hẹp. Em hãy đề xuất một cách cải tiến sản phẩm.",
        "answer": "Mở rộng hoặc gia cố phần đáy để hộp đứng vững hơn (ví dụ gắn thêm một tấm bìa cứng có kích thước lớn hơn làm đế)."
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Ở sân trường, em thấy một bạn ngã bị thương và không tự đứng dậy được. Em có điện thoại. Em cần dùng điện thoại như thế nào để giúp bạn?",
        "answer": "Gọi thầy cô, nhân viên y tế trường hoặc người lớn có trách nhiệm để nhờ trợ giúp, nói rõ bạn bị ngã và vị trí xảy ra sự việc. Chấp nhận gọi số cấp cứu 115 nếu tình huống nghiêm trọng và cung cấp thông tin phù hợp."
      }
    ]
  }
];
