// Sáu bộ luyện tập mặc định HK I; không chứa đề gốc. Dữ liệu đã lưu riêng không tự ghi đè.
const ORIGINAL = [
  {
    "id": "T3",
    "subject": "Tin học",
    "grade": 3,
    "source": "Bộ luyện tập HK I từ học liệu ôn tập RC2.4a–RC2.6; chờ giáo viên duyệt, không phải đề kiểm tra.",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Tiếng trống báo giờ vào học là dạng thông tin nào?",
        "opts": [
          "Âm thanh",
          "Hình ảnh",
          "Chữ"
        ],
        "correct": 0,
        "explain": "Em nhận biết tiếng trống bằng tai."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Thiết bị nào dùng để gõ chữ vào máy tính?",
        "opts": [
          "Loa",
          "Bàn phím",
          "Màn hình thường"
        ],
        "correct": 1,
        "explain": "Bàn phím đưa kí tự vào máy tính."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Hai ngón trỏ khi đặt tay ở vị trí xuất phát nằm trên hai phím nào?",
        "opts": [
          "A và L",
          "Q và P",
          "F và J"
        ],
        "correct": 2,
        "explain": "F và J có gờ giúp xác định vị trí ngón trỏ."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Một bài hát và bức ảnh trên Internet thuộc hai dạng thông tin nào?",
        "opts": [
          "Âm thanh và hình ảnh",
          "Chỉ chữ",
          "Chỉ âm thanh"
        ],
        "correct": 0,
        "explain": "Bài hát nghe được, bức ảnh nhìn được."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Em thấy thông báo thư viện đóng cửa nên đổi giờ đến. Đâu là thông tin nhận được?",
        "opts": [
          "Việc đổi giờ đến",
          "Thông báo thư viện đóng cửa",
          "Việc chuẩn bị sách"
        ],
        "correct": 1,
        "explain": "Thông tin là căn cứ để đưa ra quyết định đổi giờ."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Em nhấn nút giảm âm lượng trên điều khiển ti vi. Kết quả xử lí là gì?",
        "opts": [
          "Nút bấm đổi chỗ",
          "Màn hình tắt hẳn",
          "Âm lượng nhỏ đi"
        ],
        "correct": 2,
        "explain": "Ti vi xử lí tín hiệu và giảm âm lượng."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Khi phát hiện dây điện máy tính bị hở, em cần làm gì?",
        "opts": [
          "Không chạm vào, báo giáo viên",
          "Dùng tay kiểm tra",
          "Tiếp tục sử dụng"
        ],
        "correct": 0,
        "explain": "Dây điện hở có thể gây điện giật; cần người lớn xử lí."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Bạn đọc hai thông tin trái ngược nhau trên Internet. Em khuyên bạn thế nào?",
        "opts": [
          "Tin ngay thông tin đầu tiên",
          "Nhờ người lớn hướng dẫn kiểm tra nguồn",
          "Tin trang có nhiều màu hơn"
        ],
        "correct": 1,
        "explain": "Thông tin trên Internet không phải lúc nào cũng chính xác."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Điền từ: Từ thông tin nhận được, em có thể đưa ra … phù hợp.",
        "answer": "quyết định"
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Tên hàng phím chứa các phím F và J là gì?",
        "answer": "hàng phím cơ sở"
      }
    ]
  },
  {
    "id": "T4",
    "subject": "Tin học",
    "grade": 4,
    "source": "Bộ luyện tập HK I từ học liệu ôn tập RC2.4a–RC2.6; chờ giáo viên duyệt, không phải đề kiểm tra.",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Thiết bị nào là phần cứng của máy tính xách tay?",
        "opts": [
          "Chương trình vẽ",
          "Màn hình",
          "Ứng dụng đọc sách"
        ],
        "correct": 1,
        "explain": "Màn hình là bộ phận vật lí của máy tính."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Ngón nào đặt ở phím J khi bắt đầu gõ đúng cách?",
        "opts": [
          "Ngón giữa tay trái",
          "Ngón út tay phải",
          "Ngón trỏ tay phải"
        ],
        "correct": 2,
        "explain": "Phím J có gờ định vị cho ngón trỏ phải."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Một bản thu tiếng chim trên web thuộc loại thông tin nào?",
        "opts": [
          "Âm thanh",
          "Văn bản",
          "Hình ảnh tĩnh"
        ],
        "correct": 0,
        "explain": "Bản thu được tiếp nhận qua thính giác."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Tên nào là công cụ tìm kiếm thông tin trên Internet?",
        "opts": [
          "Notepad",
          "Bing",
          "Paint"
        ],
        "correct": 1,
        "explain": "Bing cung cấp dịch vụ tìm kiếm thông tin trên mạng."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Máy có micro nhưng chưa có ứng dụng ghi âm. Cần bổ sung gì để thu tiếng?",
        "opts": [
          "Một màn hình mới",
          "Một máy in",
          "Phần mềm ghi âm thích hợp"
        ],
        "correct": 2,
        "explain": "Phần cứng thu tiếng và phần mềm ghi âm phối hợp thực hiện nhiệm vụ."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Sau khi ngón trỏ trái vươn lên gõ số 4, em đặt ngón đó về đâu?",
        "opts": [
          "Phím F",
          "Phím J",
          "Phím số 4"
        ],
        "correct": 0,
        "explain": "Ngón trỏ trái trở về phím F ở hàng cơ sở."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Một trang giới thiệu khu bảo tồn có ảnh, lời kể và đoạn chữ. Nhận xét nào đúng?",
        "opts": [
          "Trang chỉ có âm thanh",
          "Trang kết hợp nhiều dạng thông tin",
          "Trang chỉ có thông tin hình ảnh"
        ],
        "correct": 1,
        "explain": "Trang web có thể kết hợp các dạng thông tin để giới thiệu nội dung."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Em nháy dòng “Xem lịch hoạt động” và mở được trang khác. Dòng đó có gì?",
        "opts": [
          "Tên tệp đã xóa",
          "Lỗi màn hình",
          "Siêu liên kết"
        ],
        "correct": 2,
        "explain": "Siêu liên kết dẫn tới địa chỉ hoặc vị trí khác khi nháy vào."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Khi trỏ chuột lên một liên kết, con trỏ thường có hình gì?",
        "answer": "bàn tay"
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Điền từ: Cụm từ nhập vào ô tìm kiếm gọi là …",
        "answer": "từ khóa"
      }
    ]
  },
  {
    "id": "T5",
    "subject": "Tin học",
    "grade": 5,
    "source": "Bộ luyện tập HK I từ học liệu ôn tập RC2.4a–RC2.6; chờ giáo viên duyệt, không phải đề kiểm tra.",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Máy tính có thể giúp em tạo sản phẩm số nào?",
        "opts": [
          "Bài trình chiếu",
          "Cây hoa đang sống",
          "Chiếc bàn gỗ thật"
        ],
        "correct": 0,
        "explain": "Bài trình chiếu là sản phẩm số được tạo trên máy tính."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Website có các mục Khoa học, Thể thao và Giải trí. Để tìm bài về một cuộc thi robot, em nên chọn mục nào phù hợp nhất?",
        "opts": [
          "Giải trí",
          "Khoa học",
          "Thể thao"
        ],
        "correct": 1,
        "explain": "Cuộc thi robot liên quan tới khoa học và công nghệ; chọn chủ đề phù hợp giúp tìm nhanh hơn."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Trong cây thư mục, mục chứa các tệp và thư mục con được gọi là gì?",
        "opts": [
          "Bàn phím",
          "Đoạn văn",
          "Thư mục"
        ],
        "correct": 2,
        "explain": "Thư mục có thể chứa tệp và thư mục khác."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Quyền của người sáng tạo đối với nội dung mình tạo ra được gọi là gì?",
        "opts": [
          "Bản quyền",
          "Từ khóa",
          "Tên tệp"
        ],
        "correct": 0,
        "explain": "Bản quyền bảo vệ quyền của tác giả, chủ sở hữu."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Em muốn tìm giờ tàu chạy để lập kế hoạch đi học. Nên làm gì với kết quả tìm kiếm?",
        "opts": [
          "Chọn ngẫu nhiên một giờ",
          "Đối chiếu lịch từ đơn vị vận tải đáng tin cậy",
          "Chỉ xem ảnh đẹp nhất"
        ],
        "correct": 1,
        "explain": "Thông tin phù hợp và đáng tin cậy hỗ trợ quyết định."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Các tệp Toán và Tin học nằm lẫn nhau. Cách sắp xếp nào giúp tìm nhanh?",
        "opts": [
          "Đổi tất cả tệp cùng một tên",
          "Xóa các thư mục",
          "Tạo thư mục theo môn và đặt tệp đúng nhóm"
        ],
        "correct": 2,
        "explain": "Phân nhóm theo môn giúp tìm kiếm thuận tiện."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Em muốn dùng một ảnh của tác giả khác trong sản phẩm. Cần làm gì?",
        "opts": [
          "Kiểm tra quyền sử dụng và ghi nguồn theo yêu cầu",
          "Xóa tên tác giả rồi dùng",
          "Mặc định mọi ảnh trên mạng đều được dùng"
        ],
        "correct": 0,
        "explain": "Phải tôn trọng giấy phép và quyền tác giả."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Tiêu đề văn bản chưa nổi bật. Em nên làm gì?",
        "opts": [
          "Xóa tiêu đề",
          "Chọn tiêu đề rồi định dạng đậm và cỡ chữ phù hợp",
          "Đổi màu toàn bộ chữ thành màu nền"
        ],
        "correct": 1,
        "explain": "Định dạng kí tự giúp làm nổi bật nội dung cần nhấn mạnh."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Lệnh tiếng Anh dùng để sao chép đoạn văn đã chọn là gì?",
        "answer": "Copy"
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Bạn cho phép em dùng ảnh do bạn vẽ trong bài trình chiếu. Điền từ: Em cần ghi rõ … của ảnh.",
        "answer": "nguồn"
      }
    ]
  },
  {
    "id": "C3",
    "subject": "Công nghệ",
    "grade": 3,
    "source": "Bộ luyện tập HK I từ học liệu ôn tập RC2.4a–RC2.6; chờ giáo viên duyệt, không phải đề kiểm tra.",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Vật nào dưới đây do con người tạo ra để phục vụ đời sống?",
        "opts": [
          "Quạt điện",
          "Hòn đá tự nhiên",
          "Cây mọc tự nhiên"
        ],
        "correct": 0,
        "explain": "Quạt điện là sản phẩm công nghệ."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Muốn tắt đèn học sau khi sử dụng, em tác động vào đâu?",
        "opts": [
          "Chụp đèn",
          "Bóng đèn",
          "Công tắc"
        ],
        "correct": 2,
        "explain": "Công tắc điều khiển bật hoặc tắt đèn."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Khi quạt điện chạy, chi tiết nào làm không khí chuyển động?",
        "opts": [
          "Cánh quạt",
          "Đế quạt",
          "Dây nguồn"
        ],
        "correct": 0,
        "explain": "Cánh quạt quay tạo luồng gió."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Thiết bị nào dùng để thu và phát chương trình phát thanh?",
        "opts": [
          "Máy thu thanh",
          "Đèn học",
          "Quạt điện"
        ],
        "correct": 0,
        "explain": "Máy thu thanh phát âm thanh của chương trình phát thanh."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Em muốn xem phim có cả hình ảnh và âm thanh. Thiết bị nào phù hợp?",
        "opts": [
          "Máy thu thanh thông thường",
          "Ti vi",
          "Đèn học"
        ],
        "correct": 1,
        "explain": "Ti vi có thể hiển thị hình ảnh và phát âm thanh."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Đèn học chiếu thẳng vào mắt làm em chói. Cần điều chỉnh thế nào?",
        "opts": [
          "Nhìn sát bóng đèn",
          "Tăng độ chói",
          "Hướng ánh sáng vào trang sách, tránh chiếu vào mắt"
        ],
        "correct": 2,
        "explain": "Ánh sáng cần chiếu phù hợp vào vùng học tập."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Quạt đang quay, bạn muốn lấy giấy vướng gần lồng quạt. Nên làm gì?",
        "opts": [
          "Không đưa tay vào; báo người lớn xử lí",
          "Luồn ngón tay qua lồng quạt",
          "Tháo lồng quạt khi đang chạy"
        ],
        "correct": 0,
        "explain": "Cánh quạt quay có thể gây thương tích."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Cả nhà cần nghỉ ngơi nhưng ti vi đang phát lớn. Em nên làm gì?",
        "opts": [
          "Tăng âm lượng",
          "Giảm âm lượng hoặc tắt ti vi phù hợp",
          "Để ti vi lớn rồi rời phòng"
        ],
        "correct": 1,
        "explain": "Sử dụng ti vi văn minh, không gây ảnh hưởng người khác."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Bộ phận của đèn học dùng để che và hướng ánh sáng gọi là gì?",
        "answer": "chụp đèn"
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Tên bộ phận bao quanh cánh quạt để bảo vệ người dùng là gì?",
        "answer": "lồng quạt"
      }
    ]
  },
  {
    "id": "C4",
    "subject": "Công nghệ",
    "grade": 4,
    "source": "Bộ luyện tập HK I từ học liệu ôn tập RC2.4a–RC2.6; chờ giáo viên duyệt, không phải đề kiểm tra.",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Hoa và cây cảnh trong lớp học có thể đem lại lợi ích nào?",
        "opts": [
          "Làm không gian đẹp hơn",
          "Làm tắc mọi lối đi",
          "Tạo thêm rác"
        ],
        "correct": 0,
        "explain": "Hoa và cây cảnh giúp làm đẹp không gian."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Một chậu hoa ngày Tết ở Nam Bộ có cánh vàng, nở trên cành. Loài hoa nào thường gặp?",
        "opts": [
          "Mai vàng",
          "Hoa sen",
          "Hoa sữa"
        ],
        "correct": 0,
        "explain": "Mai vàng là loài hoa quen thuộc dịp Tết miền Nam."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Dụng cụ nào dùng để tưới nước nhẹ lên giá thể?",
        "opts": [
          "Kéo cắt giấy",
          "Thước kẻ",
          "Bình tưới"
        ],
        "correct": 2,
        "explain": "Bình tưới dùng để cung cấp nước cho cây và giá thể."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Dụng cụ nào phù hợp để xúc giá thể vào chậu?",
        "opts": [
          "Xẻng nhỏ",
          "Bình tưới",
          "Bút chì"
        ],
        "correct": 0,
        "explain": "Xẻng nhỏ giúp lấy và chuyển giá thể."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Một chậu không có lỗ thoát nước, dễ đọng nước. Nên chọn chậu thế nào?",
        "opts": [
          "Chậu kín giữ toàn bộ nước",
          "Chậu phù hợp, có lỗ thoát nước",
          "Chậu nhỏ đến mức ép rễ"
        ],
        "correct": 1,
        "explain": "Thoát nước giúp hạn chế tình trạng úng rễ."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Với hạt cần phủ giá thể mỏng, sau khi gieo hạt nên làm gì?",
        "opts": [
          "Nén thật chặt và dội nước mạnh",
          "Đào hạt lên ngay",
          "Phủ mỏng giá thể rồi tưới nhẹ"
        ],
        "correct": 2,
        "explain": "Phủ và tưới phù hợp giúp bảo vệ hạt mới gieo."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Khi chuyển cây giống từ bầu vào chậu, cần giữ gì để tránh hại cây?",
        "opts": [
          "Giữ bầu và rễ, thao tác nhẹ",
          "Kéo mạnh thân cho bật rễ",
          "Bẻ rễ cho vừa chậu"
        ],
        "correct": 0,
        "explain": "Rễ và bầu được bảo vệ giúp cây thích nghi tốt hơn."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Giá thể chậu hoa còn rất ẩm sau mưa. Em nên làm gì?",
        "opts": [
          "Tưới thật nhiều ngay",
          "Kiểm tra nhu cầu nước, chưa tưới thêm nếu chưa cần",
          "Bịt lỗ thoát nước"
        ],
        "correct": 1,
        "explain": "Tưới theo nhu cầu và độ ẩm giúp hạn chế úng."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Tên vật liệu trồng cây được cho vào chậu để rễ bám và phát triển là gì?",
        "answer": "giá thể"
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Dụng cụ thường dùng để xúc giá thể vào chậu gọi là gì?",
        "answer": "xẻng nhỏ"
      }
    ]
  },
  {
    "id": "C5",
    "subject": "Công nghệ",
    "grade": 5,
    "source": "Bộ luyện tập HK I từ học liệu ôn tập RC2.4a–RC2.6; chờ giáo viên duyệt, không phải đề kiểm tra.",
    "questions": [
      {
        "id": 1,
        "type": "mc",
        "q": "Sản phẩm công nghệ nào hỗ trợ đi lại giữa các đảo?",
        "opts": [
          "Đèn bàn",
          "Tủ lạnh",
          "Tàu khách"
        ],
        "correct": 2,
        "explain": "Tàu khách hỗ trợ vận chuyển người trên nước."
      },
      {
        "id": 2,
        "type": "mc",
        "q": "Alexander Graham Bell gắn với công nghệ liên lạc nào trong bài học về nhà sáng chế?",
        "opts": [
          "Quạt điện",
          "Điện thoại",
          "Máy giặt"
        ],
        "correct": 1,
        "explain": "Bell thường được nhắc đến với sáng chế điện thoại."
      },
      {
        "id": 3,
        "type": "mc",
        "q": "Việc vẽ hình sơ bộ để thể hiện ý tưởng sản phẩm gọi là gì?",
        "opts": [
          "Đóng gói",
          "Vận chuyển",
          "Vẽ phác thảo"
        ],
        "correct": 2,
        "explain": "Phác thảo giúp hình dung hình dạng và cấu tạo dự kiến."
      },
      {
        "id": 4,
        "type": "mc",
        "q": "Bộ phận nào của tủ lạnh dùng để bảo quản thực phẩm đông lạnh?",
        "opts": [
          "Ngăn đông",
          "Cánh cửa ngoài",
          "Tay nắm cửa"
        ],
        "correct": 0,
        "explain": "Ngăn đông duy trì nhiệt độ thấp để giữ thực phẩm đông lạnh."
      },
      {
        "id": 5,
        "type": "mc",
        "q": "Một bạn dùng điện thoại học bài nhưng thức quá khuya. Nhận xét nào đúng?",
        "opts": [
          "Dùng càng lâu càng tốt",
          "Cần sử dụng đúng mục đích và thời gian hợp lí",
          "Điện thoại luôn có hại"
        ],
        "correct": 1,
        "explain": "Công nghệ có lợi khi được sử dụng phù hợp."
      },
      {
        "id": 6,
        "type": "mc",
        "q": "Nhóm thiết kế hộp bút đứng trên bàn. Vật liệu nào phù hợp?",
        "opts": [
          "Giấy ướt dễ rách",
          "Túi nilon mềm",
          "Bìa cứng sạch, đủ chắc"
        ],
        "correct": 2,
        "explain": "Vật liệu đủ chắc giúp hộp giữ hình dạng."
      },
      {
        "id": 7,
        "type": "mc",
        "q": "Một giá đựng bút cao bị chao đảo khi đặt bút. Thay đổi nào giúp vững hơn?",
        "opts": [
          "Gắn vật nặng lên đỉnh",
          "Làm đế nhỏ hơn",
          "Tăng độ rộng phần đế"
        ],
        "correct": 2,
        "explain": "Đế rộng giúp tăng độ ổn định."
      },
      {
        "id": 8,
        "type": "mc",
        "q": "Khi gọi điện hỏi thăm ông bà, nên giao tiếp thế nào?",
        "opts": [
          "Nói chen liên tục",
          "Chào hỏi, nói rõ ràng và lắng nghe",
          "Cúp máy giữa câu"
        ],
        "correct": 1,
        "explain": "Sử dụng điện thoại lịch sự thể hiện sự tôn trọng."
      },
      {
        "id": 9,
        "type": "tl",
        "q": "Tên bản vẽ sơ bộ thể hiện ý tưởng sản phẩm là gì?",
        "answer": "bản phác thảo"
      },
      {
        "id": 10,
        "type": "tl",
        "q": "Thiết bị dùng để liên lạc bằng cuộc gọi từ xa là gì?",
        "answer": "điện thoại"
      }
    ]
  }
];
