import type { Dict } from "./en";

const vi: Dict = {
  skip: "Chuyển đến nội dung",
  nav: {
    intro: "Giới thiệu",
    work: "Dự án",
    about: "Về tôi",
    capabilities: "Năng lực",
    education: "Học vấn",
    contact: "Liên hệ",
    menu: "Menu",
    close: "Đóng",
    theme: "Bật/tắt chế độ tối",
    language: "Đổi ngôn ngữ",
  },
  hero: {
    meta: "Portfolio / 2026",
    role: "Kỹ sư phần mềm sáng tạo",
    titleA: "Biến ý tưởng",
    titleB: "thành",
    titleAccent: "hiện thực.",
    lead: "Tôi là Khôi Cao, sinh viên Khoa học Máy tính ở TP.HCM. Tôi làm ứng dụng full-stack và công cụ thị giác máy tính, và tôi quan tâm sản phẩm trông ra sao, dùng có thích không, cũng nhiều như việc nó chạy đúng.",
    explore: "Xem dự án",
    cv: "Tải CV",
    status: "Sẵn sàng hợp tác",
    scroll: "Cuộn để khám phá",
    location: "TP. Hồ Chí Minh · Việt Nam",
    localTime: "Giờ địa phương",
    vinyl: {
      play: "Phát đĩa",
      pause: "Dừng đĩa",
      speed: "Tốc độ quay",
      
      cta: "Bấm thử",
      hint: "Chạm vào cần đọc để thả kim và phát nhạc, xoay núm để đổi tốc độ.",
    },
  },
  work: {
    label: "Dự án tiêu biểu",
    title: "Những thứ tôi đã",
    titleAccent: "xây dựng.",
    lead: "Bốn dự án trong năm qua, từ ứng dụng quản lý vận hành lưới điện đến hệ thống ghi nhận chuyển động. Phần lớn bắt đầu từ một bài toán còn mơ hồ mà tôi phải làm rõ trước khi viết dòng code nào.",
    code: "Mã nguồn",
    demo: "Bản demo",
    soon: "Hỏi tôi về dự án này",
  },
  projects: {
    triagedesk: {
      category: "Full-stack · ML",
      description: "Ứng dụng quản lý ticket hỗ trợ: mô hình phân loại văn bản gợi ý danh mục, nhân viên xác nhận hoặc sửa lại. Dự đoán của mô hình và quyết định của nhân viên được lưu riêng, để tôi kiểm tra mô hình đoán đúng thường xuyên đến đâu.",
    },
    "v-aim": {
      category: "Thị giác máy tính",
      description: "Ứng dụng desktop chạy cục bộ, ghi chuyển động 3D không cần marker từ nhiều camera và xuất FBX sang Blender, Unreal. Tôi tối ưu pipeline xử lý cho các bản quay dài, rút gọn quy trình từ 4 bước còn 1.",
    },
    appmeter: {
      category: "Công ty Công nghệ Thông tin Điện lực miền Nam (SPCIT)",
      description: "Ứng dụng web quản lý thông số vận hành lưới điện 110kV: trạm, đường dây, máy biến áp, điểm đo. Tôi xây 7 màn hình danh mục và dashboard với component dùng chung (phân trang phía server, chọn cột, xuất Excel) cùng 6 controller API trên 22 Stored Procedure.",
    },
    "hcmut-tutor": {
      category: "Full-stack",
      description: "Hệ thống quản lý chương trình tutor và cố vấn học tập. Tôi làm module bài tập về nhà và quiz trắc nghiệm, cùng luồng nghiệp vụ riêng cho mentor và mentee, và triển khai MVP đáp ứng yêu cầu của sinh viên và tutor.",
    },
    "wine-quality": {
      category: "Học máy",
      description: "Nền tảng web dự đoán chất lượng rượu vang từ các đặc tính hóa học và vật lý. Tôi thiết kế kiến trúc và sequence diagram; mô hình XGBoost (R² = 0.57) chạy trong pipeline gần thời gian thực (khoảng 1 giây), mô phỏng 6 dây chuyền sản xuất.",
    },
  },
  about: {
    label: "Về tôi",
    title: "Tôi thích khoảng giao thoa giữa",
    titleAccent: "logic",
    titleB: "và sáng tạo.",
    paragraphs: [
      "Tôi học Khoa học Máy tính tại Trường Đại học Bách khoa TP.HCM. Phần tôi thích nhất trong mỗi dự án là lúc một bản kế hoạch trên giấy trở thành thứ người ta thật sự bấm vào và dùng được.",
      "Tôi thường bắt đầu bằng cách thu nhỏ bài toán. Tôi tìm xem thật sự cần gì, phác thảo hệ thống, rồi làm phiên bản đơn giản nhất chạy được. Sau đó mới cải thiện, dựa trên những gì đo được chứ không dựa trên phỏng đoán.",
      "Sắp tới tôi muốn giỏi hơn về 3D tương tác trên web, và về những sản phẩm nơi học máy giúp con người ra quyết định, còn quyết định cuối cùng vẫn là của họ.",
    ],
    interestsLabel: "Đang tìm hiểu",
    interests: ["3D tương tác", "Thị giác máy tính", "Thiết kế sản phẩm", "Kiến trúc hệ thống"],
  },
  capabilities: {
    label: "Năng lực",
    title: "Những gì tôi",
    titleAccent: "mang lại.",
    usedIn: "Đã áp dụng trong",
    items: [
      {
        title: "Kỹ thuật phần mềm",
        body: "Làm cả frontend lẫn backend, và quyết định các API, dịch vụ ghép với nhau thế nào.",
        tools: ["TypeScript", "C#", "Python", "Angular", "React", "ASP.NET Core", "Node.js", "FastAPI"],
        projects: ["appmeter", "hcmut-tutor"],
      },
      {
        title: "Phát triển sản phẩm",
        body: "Nhận một danh sách yêu cầu và biến nó thành ứng dụng người ta dùng được.",
        tools: ["SQL Server", "PostgreSQL", "MySQL", "Git", "GitHub Actions"],
        projects: ["appmeter", "wine-quality"],
      },
      {
        title: "UI / UX",
        body: "Thiết kế màn hình và tương tác, rồi kiểm tra xem người dùng có tự tìm được đường đi không.",
        tools: ["PrimeNG", "Dashboard", "Component dùng chung", "Responsive"],
        projects: ["appmeter", "hcmut-tutor"],
      },
      {
        title: "Công nghệ sáng tạo",
        body: "3D trên web và lập trình sáng tạo, phần lớn là những thử nghiệm nhỏ.",
        tools: ["Motion capture", "Xuất FBX", "Blender", "Unreal"],
        projects: ["v-aim"],
      },
    ],
  },
  education: {
    label: "Học vấn & kinh nghiệm",
    title: "Nơi tôi đã",
    titleAccent: "học hỏi.",
    items: [
      {
        kind: "Học vấn / 01",
        period: "08/2023 — 10/2027 (dự kiến)",
        title: "Trường Đại học Bách khoa TP.HCM",
        subtitle: "Kỹ sư Khoa học Máy tính",
        body: "Sinh viên năm 4 ngành Khoa học Máy tính. Các môn cấu trúc dữ liệu, cơ sở dữ liệu, công nghệ phần mềm, phần lớn kết thúc bằng một dự án nhóm làm từ đầu đến cuối.",
      },
      {
        kind: "Kinh nghiệm / 01",
        period: "04/2026 — 08/2026",
        title: "Thực tập sinh Full-Stack, Phòng Công nghệ Phần mềm",
        subtitle: "Phần mềm doanh nghiệp",
        body: "Tham gia dự án AppMeter, ứng dụng web dữ liệu lưới điện 110kV: dashboard Angular ở frontend, backend ASP.NET Core trên SQL Server, và kiểm thử thủ công end-to-end qua UI, API và cơ sở dữ liệu.",
      },
    ],
  },
  contact: {
    label: "Liên hệ",
    titleA: "Bạn có điều gì",
    titleAccent: "đáng để xây dựng?",
    lead: "Tôi sẵn sàng cho thực tập, dự án freelance và hợp tác. Cách nhanh nhất để liên hệ là qua email.",
    cta: "Gửi lời chào",
    or: "Hoặc để lại lời nhắn",
    elsewhere: "Kênh khác",
    name: "Họ tên",
    email: "Email",
    message: "Lời nhắn",
    send: "Gửi",
    sending: "Đang gửi…",
    sent: "Cảm ơn bạn, tôi sẽ phản hồi sớm.",
    error: "Chưa gửi được. Lời nhắn của bạn vẫn còn đây, bạn có thể thử lại hoặc gửi email trực tiếp cho tôi.",
    required: "Vui lòng điền họ tên, một địa chỉ email hợp lệ và lời nhắn.",
  },
  footer: {
    rights: "Thiết kế & phát triển bởi Khôi Cao",
    top: "Lên đầu trang",
  },
};

export default vi;
