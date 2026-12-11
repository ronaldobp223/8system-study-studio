// 8SYSTEM Defense Sprint — Ngân hàng 100 câu hỏi vấn đáp bảo vệ BTL Nhóm 8 (19/12/2026)
// Cơ cấu: 20 câu/thành viên (5 algo, 5 java, 4 predict, 3 debug, 3 change) + 20 câu kiến trúc chung = 100 câu
window.SPRINT_ORAL_QUESTIONS = [
  // =========================================================================
  // TUẤN — P1 (JavaFX Client: MainFx, LoginController, RoomController, Display, AccountDialog, ListingDialog)
  // 5 algo (01-05), 5 java (06-10), 4 predict (11-14), 3 debug (15-17), 3 change (18-20)
  // =========================================================================
  {
    id: "O-TUAN-01", member: "tuan", category: "algo", priority: "S", slide: 6,
    sourceRef: "src/Client/MainFx.java — start() / openRoom()",
    question: "Trình bày luồng chuyển cảnh và quản lý vòng đời kết nối trong MainFx từ lúc mở ứng dụng đến khi vào phòng đấu giá.",
    shortAnswer: "MainFx tạo Stage, mở màn Login; khi đăng nhập thành công nó giữ đúng một AuctionClient gắn với phiên đó, nạp Room.fxml, gắn callback onChange/onDisconnect rồi đóng sạch client cũ trước khi mở phiên mới.",
    fullAnswer: "Khi JavaFX gọi start(Stage), MainFx nạp cấu hình từ ClientConfig, khởi tạo cảnh Login.fxml kèm bộ stylesheet tokens/components/auction.css. Khi LoginController đăng nhập thành công, nó bàn giao AuctionClient và User đã xác thực về MainFx.openRoom(). Trước khi gắn phiên mới, MainFx dừng RoomController cũ (nếu có) và gán tham chiếu phiên hiện tại để lọc callback trễ từ socket cũ. Khi đóng cửa sổ ở stop() hoặc mất kết nối, ứng dụng đóng Socket và hủy Timeline đếm ngược để không rò rỉ luồng.",
    explanation: "Quản lý vòng đời tập trung ở MainFx tránh tình trạng mở 2 socket song song hoặc socket cũ đẩy thông báo vào phòng đấu mới.",
    followUp: "Nếu người dùng đăng xuất rồi đăng nhập tài khoản khác nhưng socket cũ bắn callback onDisconnect muộn 100ms, MainFx xử lý ra sao để không đá nhầm phiên mới?"
  },
  {
    id: "O-TUAN-02", member: "tuan", category: "algo", priority: "S", slide: 7,
    sourceRef: "src/Client/controller/LoginController.java — submit() / requestOtp()",
    question: "Giải thích thuật toán kiểm tra đầu vào và điều phối đăng nhập/đăng ký (gồm OTP Email và Google OAuth) trong LoginController.",
    shortAnswer: "LoginController kiểm tra rỗng/cổng TCP trên FX thread, khóa nút tránh bấm đúp, gọi mạng trên luồng nền (Virtual Thread), nhận kết quả rồi quay lại Platform.runLater() cập nhật giao diện hoặc báo lỗi.",
    fullAnswer: "Khi người dùng bấm Đăng nhập hoặc Đăng ký, LoginController đọc host/port và chuẩn hóa tên đăng nhập. Trước khi mở socket, controller kiểm tra các trường bắt buộc và vô hiệu hóa nút bấm để chống gửi lặp. Lời gọi mạng AuctionClient + login/register/requestOtp/googleLogin chạy trên Virtual Thread để không đóng băng JavaFX Application Thread. Với đăng ký có yêu cầu OTP, người dùng bấm Gửi OTP kích hoạt đồng hồ đếm ngược cooldown 60 giây trên UI rồi nhập 6 số kèm form đăng ký. Nếu thất bại, lỗi nghiệp vụ (IllegalArgumentException) hiện nguyên văn tiếng Việt, lỗi mạng báo không liên lạc được máy chủ.",
    explanation: "Tách hoàn toàn I/O mạng ra khỏi JavaFX Application Thread là nguyên tắc sống còn của mọi ứng dụng desktop.",
    followUp: "Tại sao khi Server trả về authConfig có emailOtpRequired = false thì màn đăng ký vẫn chạy bình thường mà không bắt gửi OTP?"
  },
  {
    id: "O-TUAN-03", member: "tuan", category: "algo", priority: "S", slide: 6,
    sourceRef: "src/Client/controller/RoomController.java — refresh()",
    question: "Giải thích cơ chế gộp yêu cầu làm mới (Coalescing Refresh với cờ loading/again) trong RoomController.",
    shortAnswer: "RoomController dùng 2 cờ loading và again: nếu đang tải dữ liệu mà có push mới đến, nó chỉ bật again=true thay vì mở thêm luồng gọi Server; tải xong mới kiểm tra again để gọi thêm đúng 1 lần.",
    fullAnswer: "Khi nhiều người đặt giá liên tục, Server đẩy nhiều gói id=0 trong cùng 1 giây. Nếu mỗi gói push mở một luồng gọi list() + wallet() thì Client sẽ gửi hàng chục yêu cầu chồng chéo và dữ liệu trả về lệch thứ tự (cũ đè mới). RoomController giải quyết bằng mô hình Coalescing: khi refresh() được gọi mà loading == true thì chỉ đặt again = true và thoát. Khi luồng nền tải xong và cập nhật UI xong trong Platform.runLater(), nó đặt loading = false; nếu thấy again == true và chưa stop thì xóa cờ và chạy đúng 1 lượt tải mới nhất.",
    explanation: "Coalescing phía Client phối hợp ăn khớp với ArrayBlockingQueue(1) phía Server, giúp tối đa chỉ có 1 yêu cầu tải đang bay trên mạng tại mọi thời điểm.",
    followUp: "Điều gì xảy ra nếu trong lúc tải lần 1 bị lỗi mạng (exception) mà quên đặt loading = false trong khối finally?"
  },
  {
    id: "O-TUAN-04", member: "tuan", category: "algo", priority: "S", slide: 6,
    sourceRef: "src/Client/controller/RoomController.java — detectRealDiffEvents()",
    question: "Thuật toán phát hiện sự kiện thay đổi thực tế (bị vượt giá OUTBID, thắng phiên WON) để bắn thông báo hoạt động thế nào?",
    shortAnswer: "Lưu snapshot phiên trước theo Map<lotId, Auction>; so sánh snapshot mới với cũ (bỏ qua lần tải đầu): nếu mình từng là leader mà nay người khác vượt giá -> OUTBID; nếu chuyển RUNNING sang FINISHED và mình là leader -> WON.",
    fullAnswer: "Mỗi lần tải danh sách phiên thành công, RoomController đối chiếu danh sách mới với bản chụp (snapshot) ngay trước đó được lưu theo Map<String, Auction>. Lần tải đầu tiên sau khi đăng nhập chỉ khởi tạo snapshot mà không phát thông báo để tránh làm phiền người dùng bằng các sự kiện quá khứ. Từ lần tải thứ 2 trở đi: nếu cùng lotId trước đó leader là mình nhưng nay đổi sang người khác với giá cao hơn -> hiển thị toast OUTBID; nếu trạng thái chuyển từ RUNNING sang FINISHED và mình vẫn là leader -> hiển thị chúc mừng thắng phiên WON.",
    explanation: "So sánh diff giữa 2 trạng thái giúp thông báo chính xác đúng 1 lần, không bị lặp lại ở các lần refresh tiếp theo.",
    followUp: "Nếu lần đầu mới đăng nhập vào đã có sẵn một phiên ở trạng thái FINISHED do mình thắng từ hôm qua, thuật toán có bắn toast WON không?"
  },
  {
    id: "O-TUAN-05", member: "tuan", category: "algo", priority: "S", slide: 7,
    sourceRef: "src/Client/state/Display.java — countdown() / parseAmount()",
    question: "Tại sao hàm đếm ngược Display.countdown() lại làm tròn LÊN theo giây `(rem + 999) / 1000` thay vì chia nguyên `rem / 1000`?",
    shortAnswer: "Chia nguyên sẽ hiển thị 00:00:00 khi thực tế vẫn còn 900ms, khiến người dùng tưởng phiên đã đóng sớm; công thức `(rem + 999) / 1000` chỉ về 00:00:00 khi thực sự hết giờ (`rem <= 0`).",
    fullAnswer: "Nếu một phiên còn 600 mili-giây mới kết thúc mà dùng phép chia nguyên `600 / 1000 = 0`, giao diện sẽ hiện 00:00:00 trong khi Server vẫn đang nhận lệnh đặt giá và Anti-sniping vẫn có thể kích hoạt! Công thức làm tròn lên `(rem + 999) / 1000` khi `rem > 0` đảm bảo còn từ 1ms đến 1000ms vẫn hiển thị 00:00:01, và chỉ nhảy về 00:00:00 đúng thời điểm `rem <= 0`. Khi `secs >= 86400`, Display tách thêm phần số ngày (`d ngày HH:MM:SS`).",
    explanation: "Chi tiết làm tròn biên này tránh sai lệch nhận thức giữa đồng hồ Client và đồng hồ đóng phiên trên Server.",
    followUp: "Cần chú ý gì nếu `rem` rất lớn gần `Long.MAX_VALUE` khi cộng thêm `999`?"
  },
  {
    id: "O-TUAN-06", member: "tuan", category: "java", priority: "S", slide: 6,
    sourceRef: "src/Client/controller/RoomController.java — Platform.runLater()",
    question: "Tại sao trong JavaFX bắt buộc phải dùng Platform.runLater() khi luồng mạng trả kết quả về để cập nhật UI?",
    shortAnswer: "JavaFX quy định Scene Graph không thread-safe và chỉ duy nhất JavaFX Application Thread được sửa Node; sửa từ Virtual Thread sẽ ném IllegalStateException hoặc làm hỏng giao diện.",
    fullAnswer: "Kiến trúc JavaFX sử dụng mô hình luồng đơn (Single-Threaded UI Model) cho toàn bộ Scene Graph (Label, TableView, Button, ObservableList). Mọi lời gọi mạng trong 8SYSTEM đều chạy trên Virtual Thread để giao diện không bị đơ (Not Responding). Khi dữ liệu từ Server về tới, luồng nền không được phép chạm trực tiếp vào thuộc tính UI mà phải đẩy một Runnable vào hàng đợi sự kiện thông qua `Platform.runLater(...)`. JavaFX Application Thread sẽ lần lượt lấy ra và cập nhật an toàn trên đúng khung hình.",
    explanation: "Đây là kiến thức JavaFX nền tảng nhất mà giảng viên gần như luôn hỏi người phụ trách giao diện.",
    followUp: "Nếu đặt lệnh gọi mạng `client.call(\"bid\", ...)` trực tiếp ngay trong hàm `onAction` của Button mà không tách luồng nền thì chuyện gì xảy ra?"
  },
  {
    id: "O-TUAN-07", member: "tuan", category: "java", priority: "S", slide: 7,
    sourceRef: "src/Client/view/resources/fxml/Login.fxml & Room.fxml",
    question: "Giải thích mối quan hệ giữa file FXML, thuộc tính fx:controller, annotation @FXML và FXMLLoader trong 8SYSTEM.",
    shortAnswer: "FXML mô tả cây giao diện khai báo tách biệt khỏi logic Java; FXMLLoader đọc FXML, khởi tạo Controller (hoặc dùng controllerFactory) rồi dùng Reflection tiêm các Node có fx:id vào trường @FXML.",
    fullAnswer: "Trong 8SYSTEM, giao diện được thiết kế theo mô hình MVC/MVP: `Login.fxml` và `Room.fxml` khai báo bố cục cây Node, còn `LoginController` và `RoomController` xử lý sự kiện. Khi `FXMLLoader.load()` chạy, nó phân tích XML, tạo các đối tượng JavaFX, gán các thành phần mang `fx:id` vào trường đánh dấu `@FXML` trong Controller bằng Reflection, gắn các hàm `#handler` vào sự kiện nút bấm và cuối cùng gọi phương thức `initialize()` để cài đặt bảng, bộ lọc và bộ lắng nghe.",
    explanation: "Tách FXML và CSS giúp dễ chỉnh giao diện mà không phải chạm vào logic gọi mạng hay quản lý trạng thái.",
    followUp: "Tại sao trong trường `@FXML private TableView<Auction> table;` lại có thể để `private` mà `FXMLLoader` vẫn gán được giá trị?"
  },
  {
    id: "O-TUAN-08", member: "tuan", category: "java", priority: "S", slide: 6,
    sourceRef: "src/Client/controller/RoomController.java — Timeline / KeyFrame",
    question: "Timeline trong JavaFX hoạt động khác gì so với `java.util.Timer` hay `ScheduledExecutorService` khi dùng cho đồng hồ đếm ngược UI?",
    shortAnswer: "JavaFX Timeline tự động thực thi callback ngay trên JavaFX Application Thread theo nhịp xung đồ họa, không cần bọc Platform.runLater() và dễ dừng gọn bằng `timeline.stop()`.",
    fullAnswer: "`ScheduledExecutorService` chạy trên luồng nền nên mỗi giây đều phải đẩy tác vụ qua `Platform.runLater()` và dễ quên tắt executor khi đóng cửa sổ (khiến JVM không thoát). Ngược lại, `javafx.animation.Timeline` với `KeyFrame(Duration.seconds(1), ...)` và `INDEFINITE` chạy trực tiếp trên JavaFX Application Thread, đồng bộ mượt với chu kỳ vẽ khung hình của JavaFX và chỉ cần gọi `timeline.stop()` khi rời phòng đấu.",
    explanation: "Dùng đúng công cụ của JavaFX giúp đồng hồ 1 giây cập nhật chính xác tất cả phiên trên màn hình mà không tốn tài nguyên tạo luồng phụ.",
    followUp: "Mỗi giây `Timeline` tick có gửi request TCP lên Server để hỏi thời gian còn lại không? Nó tính thời gian dựa vào đâu?"
  },
  {
    id: "O-TUAN-09", member: "tuan", category: "java", priority: "A", slide: 7,
    sourceRef: "src/Client/state/Display.java — NumberFormat & Locale",
    question: "Tại sao định dạng tiền VNĐ trong Display.java phải chỉ định tường minh `Locale.forLanguageTag(\"vi-VN\")` thay vì `Locale.getDefault()`?",
    shortAnswer: "Vì máy người dùng đặt ngôn ngữ hệ điều hành tiếng Anh sẽ dùng dấu phẩy (1,000,000) trong khi máy tiếng Việt dùng dấu chấm (1.000.000), gây lệch hiển thị và sai bộ phân tích nhập tiền.",
    fullAnswer: "`NumberFormat.getIntegerInstance()` không tham số phụ thuộc locale của Windows/macOS. Nếu một máy hiển thị `1,500,000` còn máy khác hiển thị `1.500.000`, giao diện sẽ thiếu đồng nhất và các hàm test kiểm tra chuỗi định dạng cũng bị fail trên môi trường CI Ubuntu (`en_US`). Chỉ định cố định `Locale.forLanguageTag(\"vi-VN\")` đảm bảo mọi máy và GitHub Actions đều xuất nhất quán `1.500.000 ₫`.",
    explanation: "Đây là lỗi thực tế rất phổ biến khi chạy test trên GitHub Actions Linux vốn có Locale mặc định là en_US.",
    followUp: "Ngoài `Locale`, đối tượng `NumberFormat` có thread-safe không nếu dùng chung 1 biến `static final` cho nhiều luồng?"
  },
  {
    id: "O-TUAN-10", member: "tuan", category: "java", priority: "A", slide: 7,
    sourceRef: "src/Client/controller/AccountDialog.java & ListingDialog.java",
    question: "Tại sao `AccountDialog` lại sinh `UUID.randomUUID().toString()` ngay khi mở/bấm giao dịch nạp-rút tiền để gửi lên Server?",
    shortAnswer: "Để làm khóa chống trùng lặp (Idempotency Key): nếu mạng chập chờn hoặc người dùng bấm đúp gửi lại đúng yêu cầu đó, Server nhận ra cùng UUID và không cộng/trừ tiền hai lần.",
    fullAnswer: "Trong giao tiếp TCP, Client gửi lệnh `deposit` hoặc `withdraw` nhưng có thể mất kết nối ngay trước khi nhận được phản hồi `Reply`. Nếu Client gửi lại yêu cầu không có mã định danh duy nhất, Server sẽ thực hiện nạp/rút lần thứ 2 làm sai lệch ví. Vì vậy `AccountDialog` sinh một `UUID` ở phía Client cho mỗi ý định giao dịch của người dùng; Server lưu cặp `(owner, ref)` làm khóa chính trong `wallet_entry` để đảm bảo an toàn tuyệt đối.",
    explanation: "Đây là cầu nối trực tiếp giữa phần P1 của Tuấn (giao diện ví) và phần P3 của Tân (`AuctionManager.moveMoney`).",
    followUp: "Nếu người dùng muốn nạp 100.000đ HAI LẦN THẬT (hai giao dịch riêng biệt), `AccountDialog` có được dùng lại UUID cũ không?"
  },
  {
    id: "O-TUAN-11", member: "tuan", category: "predict", priority: "S", slide: 6,
    sourceRef: "src/Client/controller/RoomController.java — refresh()",
    question: "Dự đoán hành vi: Client đang chạy `refresh()` (mất 300ms). Trong lúc đó Server đẩy liên tiếp 5 gói push `id=0`. Tổng cộng Client sẽ gọi `list()` lên Server bao nhiêu lần?",
    shortAnswer: "Đúng 2 lần: lần 1 đang chạy, 5 gói push đều chỉ bật cờ `again = true`, và sau khi lần 1 kết thúc, Client chạy thêm đúng 1 lần thứ 2 để lấy trạng thái mới nhất.",
    fullAnswer: "Lần gọi đầu tiên đặt `loading = true` và gửi request `list` #1. Khi gói push thứ 1 tới trong lúc `loading == true`, hàm chỉ gán `again = true` và return. Các gói push thứ 2, 3, 4, 5 cũng gán `again = true` (vẫn là `true`) và không tạo thêm request nào. Khi request #1 hoàn tất và cập nhật UI, `loading` trở về `false`; thấy `again == true`, controller xóa `again = false` và kích hoạt đúng 1 request #2 duy nhất chứa toàn bộ thay đổi của cả 5 sự kiện.",
    explanation: "Đây là sức mạnh của cơ chế Coalescing: nén N sự kiện dồn dập thành tối đa 1 lần tải bổ sung.",
    followUp: "Nếu trong lúc request #2 đang chạy lại có thêm gói push #6 đến thì chuyện gì xảy ra tiếp theo?"
  },
  {
    id: "O-TUAN-12", member: "tuan", category: "predict", priority: "S", slide: 6,
    sourceRef: "src/Client/controller/RoomController.java — filter / selection",
    question: "Dự đoán hành vi: Người dùng đang chọn xem phiên L3 trong bảng, bỗng có một phiên khác cập nhật giá làm danh sách tải lại. Điều gì xảy ra nếu không lưu lại `selectedId` trước khi cập nhật TableView?",
    shortAnswer: "Vùng chọn (Selection) sẽ bị mất hoặc nhảy về phiên khác ở đầu bảng, làm người dùng đang gõ giá cho L3 bị đặt nhầm sang phiên khác!",
    fullAnswer: "Khi `items.setAll(newList)` chạy trên JavaFX `TableView`, chỉ số dòng có thể thay đổi do sắp xếp hoặc xóa/thêm phiên. Nếu không ghi nhớ `selectedId` của phiên đang xem rồi tìm lại đúng phiên có `id.equals(selectedId)` để gọi `select(...)`, bảng sẽ mất vùng chọn hoặc trỏ sang dòng khác. Trong trường hợp xấu nhất, người dùng bấm Đặt giá sẽ gửi nhầm `lotId` sang sản phẩm khác.",
    explanation: "Bảo toàn selection theo `lotId` (khóa định danh) thay vì chỉ số dòng `rowIndex` là kỹ thuật thiết yếu của bảng thời gian thực.",
    followUp: "Nếu phiên L3 mà người dùng đang xem vừa bị Admin xóa mất thì hàm khôi phục vùng chọn xử lý thế nào?"
  },
  {
    id: "O-TUAN-13", member: "tuan", category: "predict", priority: "A", slide: 7,
    sourceRef: "src/Client/state/Display.java — parseAmount()",
    question: "Dự đoán kết quả khi người dùng gõ `\"1.500.000\"`, `\"1 500 000\"`, `\"150.5\"` và `\"1.50.000\"` vào ô nhập tiền trong 8SYSTEM.",
    shortAnswer: "`1.500.000` và `1 500 000` hợp lệ thành `1500000`; còn `150.5` và `1.50.000` đều bị từ chối (ném NumberFormatException) vì sai nhóm 3 chữ số.",
    fullAnswer: "Bộ phân tích nghiêm ngặt `parseAmount` chỉ cho phép 2 dạng: dãy chữ số thuần túy (`\\d+`) hoặc các nhóm ngăn cách đúng 3 chữ số bằng dấu chấm, dấu phẩy hoặc khoảng trắng (`\\d{1,3}([.,\\s]\\d{3})+`). Do đó `150.5` (người dùng định nhập số thập phân) và `1.50.000` (gõ thiếu 1 số 0) bị chặn ngay từ đầu thay vì âm thầm xóa dấu chấm biến `150.5` thành `1505` đồng!",
    explanation: "Đây là lỗi UX tài chính cực nguy hiểm nếu chỉ dùng `raw.replace(\".\", \"\")` một cách ngây thơ.",
    followUp: "Còn trường hợp người dùng gõ `\"1.000,000\"` (trộn lẫn dấu chấm và dấu phẩy) thì nên cho qua hay chặn?"
  },
  {
    id: "O-TUAN-14", member: "tuan", category: "predict", priority: "A", slide: 7,
    sourceRef: "src/Client/controller/ListingDialog.java",
    question: "Dự đoán hành vi: Người bán mở ListingDialog để tạo phiên mới và đặt giờ bắt đầu là quá khứ, giờ kết thúc cách hiện tại 30 giây. Kết quả thế nào?",
    shortAnswer: "Nếu `end > max(now, start)` và các trường tên/mô tả/giá khởi điểm hợp lệ thì Server vẫn nhận và mở phiên ngay ở trạng thái RUNNING (hoặc PENDING nếu bật duyệt bài).",
    fullAnswer: "Trong `AuctionManager.publish()`, điều kiện thời gian là `form.start() > 0 && form.end() > Math.max(now, form.start())`. Nếu `start <= now` và `end > now`, hệ thống hiểu là mở đấu ngay lập tức (`RUNNING`, hoặc `PENDING` nếu `requireListingApproval = true`). Ngược lại nếu `end <= now` hoặc `end <= start` thì bị từ chối với thông báo giờ kết thúc phải sau giờ bắt đầu và sau hiện tại.",
    explanation: "Hiểu rõ điều kiện chấp nhận của cả Client Dialog lẫn Server tránh trả lời mâu thuẫn khi giảng viên hỏi chéo P1 và P3.",
    followUp: "Nếu người bán sửa một phiên đang mở nhưng phiên đó vừa có người đầu tiên đặt giá cách đây 1 giây, điều gì xảy ra khi bấm Lưu?"
  },
  {
    id: "O-TUAN-15", member: "tuan", category: "debug", priority: "S", slide: 6,
    sourceRef: "src/Client/controller/RoomController.java",
    question: "Lỗi thực tế: Khi chạy JavaFX app, nhấn nút Đặt giá thấy màn hình bị đơ 10 giây nếu Server mất mạng. Nguyên nhân và cách sửa?",
    shortAnswer: "Nguyên nhân: gọi `client.call(\"bid\", ...)` đồng bộ ngay trên JavaFX Application Thread làm chặn vòng lặp sự kiện UI suốt 10 giây timeout. Cách sửa: chuyển lệnh gọi mạng sang Virtual Thread và chỉ cập nhật UI trong `Platform.runLater()`.",
    fullAnswer: "`AuctionClient.call()` chờ `CompletableFuture.get(10, SECONDS)`. Nếu chạy hàm này trực tiếp trên JavaFX Application Thread, toàn bộ giao diện (nút bấm, cuộn bảng, vẽ lại cửa sổ, đồng hồ đếm ngược) bị đóng băng hoàn toàn cho tới khi hết timeout. Để sửa, ta vô hiệu hóa nút đặt giá ngay trên FX Thread, khởi chạy `Thread.startVirtualThread(() -> ...)` để gọi `client.call(...)`, và bọc toàn bộ phần hiển thị kết quả hoặc mở lại nút trong `Platform.runLater(...)`.",
    explanation: "Kiểm tra trực tiếp năng lực phân tích nguyên nhân gốc của hiện tượng UI Freeze.",
    followUp: "Nếu người dùng đóng cửa sổ trong lúc Virtual Thread đó đang chờ timeout 10 giây, cần làm gì để không gây lỗi khi callback `Platform.runLater` chạy?"
  },
  {
    id: "O-TUAN-16", member: "tuan", category: "debug", priority: "S", slide: 6,
    sourceRef: "src/Client/controller/RoomController.java",
    question: "Lỗi thực tế: Khi rời phòng đấu (đăng xuất), đồng hồ đếm ngược vẫn tiếp tục chạy ngầm và đẩy lỗi NullPointerException vào console mỗi giây. Nguyên nhân và cách sửa?",
    shortAnswer: "Quên dừng `Timeline` và quên đặt cờ `stopped = true` khi đóng phòng đấu; cần có hàm `stop()` gọi `timeline.stop()`, hủy mọi callback trễ và được MainFx gọi trước khi chuyển cảnh.",
    fullAnswer: "`javafx.animation.Timeline` với `cycleCount = INDEFINITE` được giữ tham chiếu bởi bộ máy đồ họa toàn cục của JavaFX, nên ngay cả khi Scene cũ bị thay thế, `Timeline` vẫn không bị Garbage Collector thu hồi và vẫn bắn sự kiện mỗi giây. Cách sửa chuẩn là viết hàm `stop()` trong `RoomController` để đặt `stopped = true`, gọi `clock.stop()`, kiểm tra `if (stopped) return;` ở đầu mọi callback `Platform.runLater`, và gọi `controller.stop()` từ `MainFx` khi chuyển cảnh hoặc thoát app.",
    explanation: "Đây là lỗi memory leak cực kỳ kinh điển trong ứng dụng JavaFX thực tế.",
    followUp: "Ngoài `Timeline`, còn tài nguyên nào trong Client cần đóng trong `MainFx.stop()` nữa?"
  },
  {
    id: "O-TUAN-17", member: "tuan", category: "debug", priority: "A", slide: 7,
    sourceRef: "src/Client/controller/AccountDialog.java",
    question: "Lỗi thực tế: Người dùng nạp 500.000đ nhưng ô xem trước lại báo không đủ tiền khi rút 200.000đ dù tổng số dư đang là 500.000đ. Đây là lỗi hay tính năng đúng?",
    shortAnswer: "Đây là tính năng ĐÚNG nếu người dùng đang bị giữ ký quỹ `held >= 350.000đ` ở các phiên đang đấu — số dư khả dụng để rút là `balance - held`, không phải `balance`!",
    fullAnswer: "Ví 8SYSTEM tách làm 3 con số: Tổng số dư (`balance`), Tiền đang ký quỹ (`held` cho các phiên đang dẫn đầu/đặt tự động/chờ thanh toán) và Khả dụng (`available = balance - held`). Nếu `balance = 500.000đ` nhưng đang đặt autoBid trần `400.000đ` ở phiên khác thì `available = 100.000đ` nên rút `200.000đ` bị chặn là hoàn toàn chính xác. Nếu muốn gỡ lỗi trải nghiệm người dùng, UI cần hiển thị tách bạch cả 3 con số để người dùng hiểu ngay lý do bị chặn.",
    explanation: "Câu hỏi bẫy kiểm tra xem thành viên P1 có thực sự hiểu mô hình ví ký quỹ của dự án hay không.",
    followUp: "Làm sao người dùng giải phóng nhanh tiền `held` để rút được tiền trong trường hợp đang đặt autoBid mà chưa dẫn đầu?"
  },
  {
    id: "O-TUAN-18", member: "tuan", category: "change", priority: "S", slide: 6,
    sourceRef: "src/Client/controller/RoomController.java",
    question: "Thay đổi nghiệp vụ: Giảng viên yêu cầu thêm bộ lọc tìm kiếm theo khoảng giá (từ X đến Y) và trạng thái ngay trên phòng đấu. Bạn cần sửa những chỗ nào và đặt logic lọc ở đâu?",
    shortAnswer: "Thêm 2 ô nhập giá tối thiểu/tối đa vào Room.fxml, dùng `FilteredList<Auction>` kết hợp `Predicate` trên `RoomController`, cập nhật predicate khi người dùng gõ hoặc khi `refresh()` tải danh sách mới về.",
    fullAnswer: "Vì bộ dữ liệu phiên đấu giá hiện đã được tải đầy đủ về danh sách trong `RoomController`, lọc phía Client bằng `FilteredList` bọc ngoài `ObservableList` (rồi bọc thêm `SortedList`) cho phản hồi tức thì 0ms mà không tăng tải mạng TCP. Ta thêm 2 `TextField` giá min/max vào `Room.fxml`, tái sử dụng `Display.parseAmount()` để phân tích giá hợp lệ, kết hợp điều kiện `price >= min && price <= max` cùng bộ lọc trạng thái/danh mục sẵn có trong một hàm `updateFilterPredicate()` và giữ lại `selectedId` sau khi lọc.",
    explanation: "Thể hiện khả năng sử dụng thành thạo bộ ba `ObservableList -> FilteredList -> SortedList` của JavaFX.",
    followUp: "Nếu số lượng phiên đấu giá tăng lên 100.000 phiên trong tương lai thì lọc phía Client còn phù hợp không? Phải đổi kiến trúc thế nào?"
  },
  {
    id: "O-TUAN-19", member: "tuan", category: "change", priority: "A", slide: 7,
    sourceRef: "src/Client/state/Display.java & auction.css",
    question: "Thay đổi nghiệp vụ: Giảng viên yêu cầu làm nổi bật màu đỏ nhấp nháy các phiên sắp kết thúc trong 10 giây cuối (vùng Anti-sniping). Thiết kế giải pháp sạch trong JavaFX?",
    shortAnswer: "Định nghĩa CSS class `.snipe-urgent` trong `auction.css`; trong `Timeline` 1 giây của `RoomController`, kiểm `remaining > 0 && remaining <= 10_000` để thêm/gỡ styleClass trên label đếm ngược hoặc `TableRow`.",
    fullAnswer: "Không hardcode màu bằng `setStyle(\"-fx-text-fill: red\")` vì khó đồng bộ Dark/Light Mode. Thay vào đó định nghĩa biến màu trong `tokens.css` và lớp `.snipe-urgent` trong `auction.css`. Tại `TableRow` / `TableCell` và nhãn đồng hồ ở khung chi tiết, khi `remaining > 0 && remaining <= 10_000` (khớp đúng ngưỡng 10 giây Anti-sniping trên `AuctionManager.java`) thì bật lớp `.snipe-urgent`, còn khi `remaining <= 0` hoặc sau khi được gia hạn +60 giây (`remaining > 10_000`) thì lập tức gỡ lớp đó ra.",
    explanation: "Tách biệt styling vào CSS giúp hỗ trợ đồng thời cả Dark Mode và Light Mode gọn gàng.",
    followUp: "Khi sử dụng `TableCell` ảo hóa (virtualized cells) trong JavaFX, nếu quên gỡ class `.snipe-urgent` khi `empty == true` hoặc dòng đổi sang phiên khác thì xảy ra lỗi gì?"
  },
  {
    id: "O-TUAN-20", member: "tuan", category: "change", priority: "A", slide: 7,
    sourceRef: "src/Client/controller/ListingDialog.java",
    question: "Thay đổi nghiệp vụ: Muốn hỗ trợ kéo-thả ảnh trực tiếp vào hộp thoại đăng sản phẩm `ListingDialog` thay vì chỉ bấm nút FileChooser. Cần dùng sự kiện gì trong JavaFX?",
    shortAnswer: "Gắn `setOnDragOver` (chấp nhận `TransferMode.COPY` khi `Dragboard.hasFiles()`) và `setOnDragDropped` lấy tệp ảnh đầu tiên, kiểm định dạng + kích thước qua `ProductPhoto.prepare()` rồi hiển thị preview.",
    fullAnswer: "Trên vùng khung ảnh `ImageView` / container của `ListingDialog`, đăng ký hai handler: 1) `setOnDragOver(e)`: nếu `e.getDragboard().hasFiles()` thì gọi `e.acceptTransferModes(TransferMode.COPY)` và bật viền highlight CSS; 2) `setOnDragDropped(e)`: lấy tệp đầu tiên, đẩy tác vụ đọc/resize sang luồng nền gọi đúng cùng hàm `ProductPhoto.prepare(file)` đang dùng cho `FileChooser` để đảm bảo kích thước và magic bytes hợp lệ, rồi cập nhật `ImageView` trên `Platform.runLater` và gọi `e.setDropCompleted(true)`.",
    explanation: "Tái sử dụng hoàn toàn đường ống kiểm định `ProductPhoto.prepare()` đảm bảo kéo-thả an toàn hệt như chọn tệp truyền thống.",
    followUp: "Nếu người dùng kéo thả một tệp `.txt` nhưng đổi đuôi thành `.png` vào hộp thoại, lớp nào trong 8SYSTEM sẽ chặn được?"
  },

  // =========================================================================
  // LONG — P2 (OOP, Shared Models, Record Immutability, ProductPhoto, UserService PBKDF2)
  // 5 algo (01-05), 5 java (06-10), 4 predict (11-14), 3 debug (15-17), 3 change (18-20)
  // =========================================================================
  {
    id: "O-LONG-01", member: "long", category: "algo", priority: "S", slide: 8,
    sourceRef: "src/Shared/model/User.java & ItemFactory.java",
    question: "Giải thích thiết kế cây kế thừa Entity -> User/Item và lý do áp dụng Factory Pattern trong tầng Model của 8SYSTEM.",
    shortAnswer: "Entity là interface chung có `id()`; User và Item là abstract class gom thuộc tính chung và định nghĩa hành vi đa hình; `User.of()` và `ItemFactory.create()` tập trung việc khởi tạo lớp con về 1 điểm duy nhất.",
    fullAnswer: "8SYSTEM áp dụng đủ 4 trụ cột OOP: `Entity` là giao diện chung định nghĩa định danh `id()`. `User` (`abstract`) có 3 lớp con `Bidder`, `Seller`, `Admin` ghi đè `role()`; `Item` (`abstract`) có 3 lớp con `Electronics`, `Art`, `Vehicle` ghi đè `category()`. Thay vì rải `new Electronics(...)` hay `switch(role)` khắp Server và Client, `User.of(id, role)` và `ItemFactory.create(cat, ...)` đóng gói toàn bộ logic khởi tạo theo Factory Pattern, giúp dễ mở rộng danh mục sản phẩm mới mà không phải sửa code gọi ở nhiều nơi.",
    explanation: "Trình bày rõ vai trò thực tế của từng trụ cột OOP gắn với đúng mã nguồn chứ không nói lý thuyết suông.",
    followUp: "Tại sao `User` chọn là `abstract class` còn `Entity` chọn là `interface`?"
  },
  {
    id: "O-LONG-02", member: "long", category: "algo", priority: "S", slide: 9,
    sourceRef: "src/Shared/model/Auction.java",
    question: "Giải thích cách record `Auction` đạt tính bất biến hoàn toàn (Deep/Effective Immutability) và cách cập nhật trạng thái bằng `withState()` / `withSchedule()`.",
    shortAnswer: "Compact constructor của `Auction` gọi `bids = List.copyOf(bids)` để chống sửa lén từ bên ngoài; mọi thay đổi trạng thái đều trả về một bản ghi `Auction` mới thay vì đột biến đối tượng cũ.",
    fullAnswer: "Java `record` chỉ tự tạo trường `final` (shallow immutability). Nếu `Auction` giữ nguyên tham chiếu tới `ArrayList<BidTransaction>` truyền vào, mã bên ngoài có thể gọi `list.add(...)` làm biến đổi ngầm giá hiện tại của phiên đấu. Vì vậy `Auction` dùng compact constructor `public Auction { bids = List.copyOf(bids); }` để tạo bản sao bất biến. Khi có lượt đặt giá hoặc đổi trạng thái, `withState(...)` và `withSchedule(...)` tạo một `Auction` mới hoàn toàn, giúp chia sẻ dữ liệu giữa các luồng và serialize Gson cực kỳ an toàn.",
    explanation: "Thiết kế bất biến là nền tảng giúp tránh rất nhiều lỗi đồng bộ ngầm giữa Server và UI.",
    followUp: "`Collections.unmodifiableList(bids)` khác gì với `List.copyOf(bids)` nếu bên ngoài vẫn giữ tham chiếu đến danh sách `ArrayList` ban đầu?"
  },
  {
    id: "O-LONG-03", member: "long", category: "algo", priority: "S", slide: 9,
    sourceRef: "src/Server/service/UserService.java — hash()",
    question: "Trình bày chi tiết thuật toán băm mật khẩu trong `UserService.java` (PBKDF2WithHmacSHA256, salt 16 byte, 210.000 vòng).",
    shortAnswer: "Mỗi tài khoản có salt ngẫu nhiên 16 byte từ `SecureRandom`; mật khẩu được băm bằng `PBKDF2WithHmacSHA256` 210.000 vòng ra 256 bit, xóa mảng `char[]` bằng `spec.clearPassword()` và kiểm chứng bằng `MessageDigest.isEqual`.",
    fullAnswer: "8SYSTEM không bao giờ lưu mật khẩu dạng thô hay dùng SHA-256 thuần (vì SHA-256 quá nhanh, GPU có thể thử hàng tỷ mật khẩu/giây). `UserService` sinh muối ngẫu nhiên 16 byte bằng `SecureRandom` cho từng tài khoản (chống Rainbow Table và khiến 2 tài khoản cùng mật khẩu có hash hoàn toàn khác nhau), sau đó chạy `PBKDF2WithHmacSHA256` với 210.000 vòng lặp (theo khuyến nghị OWASP) ra khóa 256 bit, mã hóa Base64 lưu vào bảng `account`. Trong khối `finally`, gọi `spec.clearPassword()` để giảm thời gian tồn tại của mật khẩu trong RAM.",
    explanation: "Đây là câu hỏi trọng tâm mức S của Long — cần thuộc lòng cả 4 con số: 16 byte salt, 210.000 vòng, 256 bit, `MessageDigest.isEqual`.",
    followUp: "Tại sao khi người dùng đổi mật khẩu (`changePassword`), `UserService` phải sinh một salt 16 byte MỚI thay vì dùng lại salt cũ?"
  },
  {
    id: "O-LONG-04", member: "long", category: "algo", priority: "S", slide: 9,
    sourceRef: "src/Server/service/UserService.java — login()",
    question: "Giải thích thứ tự kiểm tra bảo mật trong `UserService.login()` và ý nghĩa của việc chống Account Enumeration & Timing Attack.",
    shortAnswer: "Chặn mật khẩu > 128 ký tự (chống DoS PBKDF2), kiểm tra tồn tại + xác minh hash bằng `MessageDigest.isEqual` và gom về cùng 1 lỗi chung TRƯỚC khi kiểm `locked`.",
    fullAnswer: "1) Chặn `password.length() > 128` trước khi chạy PBKDF2 để kẻ tấn công không gửi chuỗi 10MB làm treo CPU 210.000 vòng. 2) Nếu không tìm thấy tài khoản hoặc sai mật khẩu, trả về CÙNG MỘT thông báo 'Tên đăng nhập hoặc mật khẩu chưa đúng' để chống dò danh sách tài khoản tồn tại (Account Enumeration). 3) Chỉ sau khi mật khẩu ĐÚNG mới kiểm tra tài khoản có bị `locked` hay không — tránh lộ trạng thái khóa cho người lạ. 4) So sánh mảng byte hash bằng `MessageDigest.isEqual` (constant-time) chống Timing Attack.",
    explanation: "Mỗi dòng điều kiện trong `UserService.login()` đều có lý do bảo mật rõ ràng.",
    followUp: "Nếu kẻ tấn công thử đăng nhập vào 1 tài khoản KHÔNG tồn tại vs 1 tài khoản CÓ tồn tại nhưng sai mật khẩu, thời gian phản hồi có chênh lệch không? Nếu có thì cải thiện thế nào?"
  },
  {
    id: "O-LONG-05", member: "long", category: "algo", priority: "A", slide: 9,
    sourceRef: "src/Shared/model/ProductPhoto.java",
    question: "Trình bày thuật toán kiểm định ảnh sản phẩm & avatar trong `ProductPhoto.java` (magic bytes, kích thước tối đa, subsampling).",
    shortAnswer: "Giải mã Base64, kiểm giới hạn dung lượng byte, nhận diện định dạng thật bằng Magic Bytes (PNG/JPEG/WEBP) thay vì tin đuôi tệp, và dùng subsampling trước khi decode để tránh tràn RAM.",
    fullAnswer: "Khi Client chọn ảnh, `ProductPhoto.prepare()` đọc kích thước ảnh trước từ `ImageReader` để tính hệ số thu nhỏ `sample = Math.max(1, Math.max(w, h) / SIDE)` giúp ảnh 40MP không gây `OutOfMemoryError`, rồi nén gọn và mã hóa Base64. Phía Server không tin tưởng dữ liệu Client mà gọi `ProductPhoto.validate()` (hoặc `validateAvatar()`): kiểm tra chuỗi Base64 hợp lệ, tổng byte không vượt trần, kiểm tra chữ ký nhị phân đầu tệp (Magic Bytes: PNG `89 50 4E 47`, JPEG `FF D8 FF`, WEBP `RIFF...WEBP`) để chặn tệp độc hại đổi đuôi.",
    explanation: "Kiểm định kép ở cả Client (trải nghiệm + tiết kiệm băng thông) và Server (bảo mật tuyệt đối).",
    followUp: "Tại sao chỉ kiểm tra `fileName.endsWith(\".png\")` là không đủ an toàn?"
  },
  {
    id: "O-LONG-06", member: "long", category: "java", priority: "S", slide: 8,
    sourceRef: "src/Shared/model/Entity.java & User.java",
    question: "So sánh `interface` và `abstract class` trong Java, và giải thích lý do 8SYSTEM dùng cả hai cho `Entity` và `User`/`Item`.",
    shortAnswer: "`interface` định nghĩa hợp đồng hành vi không giữ trạng thái (hỗ trợ đa triển khai); `abstract class` giữ trường trạng thái chung (`private final String id`) và constructor dùng chung cho toàn bộ lớp con.",
    fullAnswer: "`Entity` chỉ khai báo hợp đồng `String id()` để mọi thực thể có định danh (`User`, `Item`, ...) cùng tuân thủ mà không ép chung cây kế thừa. Còn `User` và `Item` cần chứa các trường dữ liệu chung (`id`, `name`, `description`) cùng constructor bảo vệ tính bất biến (`protected User(String id)`), nên dùng `abstract class` giúp tái sử dụng code tối đa, đặt `public final String id()` chống lớp con ghi đè sai, đồng thời vẫn bắt buộc lớp con cài đặt `@Override role()` / `category()`.",
    explanation: "Gắn thẳng lý thuyết Java với thiết kế thực tế trong `src/Shared/model/`.",
    followUp: "Nếu đánh dấu phương thức `id()` là `final` trong `abstract class User` thì lớp con `Bidder` có thể `@Override` nó không?"
  },
  {
    id: "O-LONG-07", member: "long", category: "java", priority: "S", slide: 8,
    sourceRef: "src/Shared/model/User.java & Bidder/Seller/Admin.java",
    question: "Dynamic Dispatch (liên kết động) hoạt động ra sao khi có dòng lệnh `User u = User.of(\"tan\", Role.SELLER); u.role();`?",
    shortAnswer: "Kiểu biên dịch là `User`, nhưng đối tượng thật trên Heap là `Seller`; lúc chạy JVM tra bảng phương thức ảo (vtable) của `Seller` để gọi đúng `Seller.role()`.",
    fullAnswer: "Tại thời điểm biên dịch (compile-time), trình biên dịch chỉ kiểm tra xem lớp `User` có khai báo phương thức `role()` hay không. Tại thời điểm chạy (runtime), `User.of(...)` trả về một thực thể `new Seller(\"tan\")` cấp phát trên vùng nhớ Heap. Khi JVM thực thi `invokevirtual` cho `u.role()`, nó nhìn vào con trỏ lớp thực tế của đối tượng trên Heap (`Seller`) và điều hướng tới đúng bản `@Override` của `Seller` trả về `Role.SELLER`.",
    explanation: "Đây là cơ chế cốt lõi của tính Đa hình (Polymorphism) trong Java.",
    followUp: "Phương thức `static` (`User.of()`) có áp dụng Dynamic Dispatch không? Vì sao?"
  },
  {
    id: "O-LONG-08", member: "long", category: "java", priority: "S", slide: 9,
    sourceRef: "src/Shared/model/Auction.java & Wallet.java",
    question: "Java `record` tự động sinh ra những gì, có hạn chế gì so với `class` thông thường, và tại sao 8SYSTEM chọn `record` cho `Auction`, `BidTransaction`, `Wallet`?",
    shortAnswer: "`record` tự sinh trường `private final`, canonical constructor, getter không tiền tố `get`, `equals()`, `hashCode()`, `toString()`, và là lớp `final` không thể kế thừa lớp khác (nhưng vẫn implement được `interface`).",
    fullAnswer: "Các đối tượng dữ liệu như `Auction`, `BidTransaction`, `Wallet`, `AccountProfile`, `ChatMessage`, `AuditEntry` chủ yếu dùng để truyền tải qua JSON (`Wire`) và so sánh giá trị (như diff snapshot trên UI). Dùng `record` giảm hàng trăm dòng code boilerplate, đảm bảo ngữ nghĩa giá trị (`equals`/`hashCode` so sánh theo mọi thành phần thay vì địa chỉ bộ nhớ) và tự động tương thích tốt với Gson. Hạn chế: `record` mặc định là `final`, không thể kế thừa `abstract class` (vì đã ngầm kế thừa `java.lang.Record`), đó là lý do `User`/`Item` vẫn dùng `abstract class` truyền thống!",
    explanation: "Giải thích được TẠI SAO `Auction` dùng `record` còn `User`/`Item` dùng `abstract class` là điểm cộng rất mạnh!",
    followUp: "Trong `record`, chúng ta có thể khai báo thêm một biến thành viên `private int cache;` (non-static field) bên trong thân record không?"
  },
  {
    id: "O-LONG-09", member: "long", category: "java", priority: "S", slide: 9,
    sourceRef: "src/Server/service/UserService.java",
    question: "Tại sao trong `UserService.java` lại dùng `MessageDigest.isEqual(byte[], byte[])` thay vì `Arrays.equals(byte[], byte[])` hay `String.equals()`?",
    shortAnswer: "`Arrays.equals` dừng ngay tại byte đầu tiên khác nhau nên lộ thời gian (Timing Attack); `MessageDigest.isEqual` duyệt hết mọi byte với thời gian không đổi (constant-time).",
    fullAnswer: "`Arrays.equals` tối ưu tốc độ bằng cách trả `false` ngay khi gặp byte đầu tiên không khớp (`a[0] != b[0]`). Kẻ tấn công đo chính xác thời gian phản hồi ở mức nano/micro giây qua nhiều lần thử có thể suy dần từng byte của chuỗi bí mật (Timing Side-Channel Attack). `MessageDigest.isEqual` thực hiện phép XOR tích lũy trên toàn bộ mảng rồi mới kiểm tra kết quả bằng 0, đảm bảo thời gian so sánh không phụ thuộc vào vị trí sai đầu tiên.",
    explanation: "Kiến thức bảo mật ứng dụng Java rất được giảng viên đánh giá cao.",
    followUp: "Ngoài `UserService`, còn 2 nơi nào khác trong 8SYSTEM (phần Mở rộng) cũng áp dụng `MessageDigest.isEqual`?"
  },
  {
    id: "O-LONG-10", member: "long", category: "java", priority: "A", slide: 9,
    sourceRef: "src/Server/service/UserService.java — SecureRandom",
    question: "Sự khác biệt giữa `java.util.Random` và `java.security.SecureRandom` là gì? Tại sao sinh salt và OTP bắt buộc dùng `SecureRandom`?",
    shortAnswer: "`Random` dùng công thức tuyến tính LCG 48-bit dễ dự đoán chuỗi số tiếp theo khi biết vài đầu ra; `SecureRandom` lấy entropy mật mã từ hệ điều hành (CSPRNG) không thể đoán trước.",
    fullAnswer: "`java.util.Random` khởi tạo từ đồng hồ hệ thống và cập nhật trạng thái bằng thuật toán tuyến tính (LCG) nhanh nhưng không an toàn về mặt mật mã — kẻ tấn công quan sát vài giá trị sinh ra có thể khôi phục hạt giống (seed) và dự đoán mọi số tương lai. `SecureRandom` sử dụng nguồn ngẫu nhiên an toàn mật mã của OS (`/dev/urandom` hoặc Windows CNG), bảo đảm salt 16 byte, OTP 6 số và PKCE `code_verifier` không thể bị đoán trước.",
    explanation: "Mọi giá trị liên quan tới mật mã hoặc xác thực đều bắt buộc dùng `SecureRandom`.",
    followUp: "Trong `UserService.java`, biến `SecureRandom` nên khởi tạo một lần làm trường của class hay `new SecureRandom()` lại mỗi lần đăng ký?"
  },
  {
    id: "O-LONG-11", member: "long", category: "predict", priority: "S", slide: 8,
    sourceRef: "src/Shared/model/Item.java & ItemFactory.java",
    question: "Dự đoán hành vi: Điều gì xảy ra khi gọi `ItemFactory.create(null, \"I1\", \"Laptop\", \"Mới\")` hoặc `User.of(\"tan\", null)`?",
    shortAnswer: "Trong Java, lệnh `switch` trên biến enum có giá trị `null` (nếu không có `case null`) sẽ ném `NullPointerException` — do đó cần kiểm tra `null` sớm để ném `IllegalArgumentException` rõ ràng.",
    fullAnswer: "Trong Java 21, `switch (category)` không có nhánh `case null` sẽ ném `NullPointerException` ngay tại câu lệnh `switch`. Kiểm tra tường minh `if (category == null) throw new IllegalArgumentException(...)` (hoặc `case null -> throw ...`) giúp thông báo lỗi thống nhất với tầng `AuctionException` và tránh để NPE lọt lên tầng mạng.",
    explanation: "Rèn thói quen để ý hành vi `null` với Java 21 `switch` expression.",
    followUp: "Nếu dùng `switch` expression trên enum đầy đủ cả 3 giá trị `ELECTRONICS`, `ART`, `VEHICLE`, trình biên dịch Java có bắt buộc viết nhánh `default` không?"
  },
  {
    id: "O-LONG-12", member: "long", category: "predict", priority: "S", slide: 9,
    sourceRef: "src/Shared/model/Auction.java — price() & leader()",
    question: "Dự đoán kết quả: Một phiên `Auction` có `opening = 500_000` và `bids = List.of()` (chưa có ai đặt). `a.price()` và `a.leader()` trả về giá trị gì?",
    shortAnswer: "`a.price()` trả về `500_000` (giá khởi điểm), còn `a.leader()` trả về `null`.",
    fullAnswer: "Trong `Auction.java`, `price()` kiểm tra `bids.isEmpty() ? opening : bids.getLast().amount()`, còn `leader()` trả `bids.isEmpty() ? null : bids.getLast().bidder()`. Vì vậy bất kỳ đoạn mã nào ở Server hay Client đọc `a.leader()` đều phải viết an toàn với `null` — ví dụ `user.id().equals(a.leader())` thay vì `a.leader().equals(user.id())`!",
    explanation: "Đây là bẫy `NullPointerException` kinh điển nếu đảo thứ tự `.equals()` khi phiên chưa có lượt đấu nào.",
    followUp: "Khi phiên kết thúc (`FINISHED`) mà `a.bids().isEmpty()`, có ai được quyền gọi `settle(pay = true)` không?"
  },
  {
    id: "O-LONG-13", member: "long", category: "predict", priority: "S", slide: 9,
    sourceRef: "src/Server/service/UserService.java — register() / normalize()",
    question: "Dự đoán hành vi: Tài khoản `\"Alice\"` đã đăng ký thành công. Sau đó người khác đăng ký `\"  ALICE  \"` và người thứ ba đăng ký `\"Admin\"` với vai trò `BIDDER`. Kết quả từng trường hợp?",
    shortAnswer: "Cả hai đều bị từ chối! `\"  ALICE  \"` chuẩn hóa về `\"alice\"` trùng tài khoản có sẵn; `\"Admin\"` chuẩn hóa về `\"admin\"` là tên dành riêng cho quản trị viên.",
    fullAnswer: "`UserService` chuẩn hóa tên đăng nhập bằng `strip().toLowerCase(Locale.ROOT)`. Do đó `\"Alice\"` và `\"  ALICE  \"` quy về cùng một khóa chính `\"alice\"` trong bảng `account` và bị chặn trùng tên. Tương tự, `\"Admin\"` chuẩn hóa thành `\"admin\"` bị chặn bởi quy tắc cấm đăng ký tài khoản mang tên quản trị, và vai trò `ADMIN` cũng bị cấm đăng ký công khai.",
    explanation: "Chuẩn hóa thống nhất ở cả `register()` và `login()` giúp tránh trùng tên hoa/thường gây giả mạo tài khoản.",
    followUp: "Tại sao nên dùng `toLowerCase(Locale.ROOT)` thay vì `toLowerCase()` không tham số?"
  },
  {
    id: "O-LONG-14", member: "long", category: "predict", priority: "A", slide: 9,
    sourceRef: "src/Shared/model/Wallet.java — available()",
    question: "Dự đoán kết quả: Một ví có `balance = 1_000_000`, `held = 1_000_000`. Sau đó người dùng có 1 phiên vừa bị hủy làm `held` giảm về `400_000`. Giá trị `available()` trước và sau là bao nhiêu?",
    shortAnswer: "Trước là `0đ`, sau là `600_000đ` — bởi vì `Wallet.available()` được tính trực tiếp từ `balance - held` và `held` được tính động từ trạng thái các phiên đang hoạt động.",
    fullAnswer: "Vì 8SYSTEM không trừ tiền khỏi sổ cái `wallet_entry` lúc đặt giá mà tính `held` động từ các phiên `RUNNING`/`PAUSED`/`FINISHED`, ngay khoảnh khắc Admin hủy phiên sang `CANCELED`, `AuctionStore.reservation()` của phiên đó lập tức trả `0`. Không cần tạo bất kỳ bút toán 'hoàn tiền' nào trong SQLite mà số dư khả dụng vẫn tự động hồi về `600_000đ` nhất quán tuyệt đối!",
    explanation: "Đây là điểm thiết kế cực sạch của kiến trúc ví 8SYSTEM: không bao giờ có lỗi 'quên hoàn tiền ký quỹ'.",
    followUp: "Khi người thắng bấm thanh toán (`PAID`), điều gì thay đổi đối với cả 3 giá trị `balance`, `held` và `available` của người thắng?"
  },
  {
    id: "O-LONG-15", member: "long", category: "debug", priority: "S", slide: 9,
    sourceRef: "src/Shared/model/Auction.java",
    question: "Lỗi thực tế: Một phiên `Auction` không có dòng `bids = List.copyOf(bids)` trong compact constructor. Bên ngoài gọi `rawBids.add(fakeBid)` thì thấy `auction.price()` tự nhảy giá mà không qua Server. Giải thích nguyên nhân và cách sửa?",
    shortAnswer: "Do `record` chỉ giữ tham chiếu `final` tới `ArrayList` chứ không sao chép nội dung (shallow immutability); thêm `bids = List.copyOf(bids);` trong compact constructor để cô lập hoàn toàn danh sách bên trong.",
    fullAnswer: "Từ khóa `final` trên tham chiếu `List<BidTransaction> bids` chỉ ngăn không cho gán lại biến `bids = ...`, nhưng đối tượng `ArrayList` trên Heap vẫn có thể bị gọi `.add()` hoặc `.clear()` từ bất kỳ đâu nắm giữ tham chiếu gốc. Gọi `List.copyOf(bids)` tạo một bản sao bất biến độc lập (và nếu `bids` vốn đã là unmodifiable list của `List.of`/`List.copyOf` thì Java tối ưu không cần cấp phát lại mảng mới!).",
    explanation: "Minh họa hoàn hảo bài học về Defensive Copy trong lập trình hướng đối tượng Java.",
    followUp: "Nếu `bids` truyền vào compact constructor là `null` thì `List.copyOf(bids)` sẽ làm gì?"
  },
  {
    id: "O-LONG-16", member: "long", category: "debug", priority: "S", slide: 9,
    sourceRef: "src/Server/service/UserService.java",
    question: "Lỗi thực tế: Hai luồng cùng gọi `UserService.register(\"tan\", ...)` gần như cùng một mili-giây khiến luồng thứ 2 văng lỗi `SQLException: UNIQUE constraint failed` thay vì thông báo tiếng Việt thân thiện. Cách sửa?",
    shortAnswer: "Đánh dấu `synchronized` trên `register()` / `create()` để kiểm tra `store.account(name) != null` và `store.addAccount(...)` là nguyên tử, đồng thời giữ `PRIMARY KEY` trên bảng `account` làm chốt chặn tầng DB.",
    fullAnswer: "Nếu không có `synchronized`, cả 2 luồng đều vượt qua bước kiểm tra `store.account(name) == null` (TOCTOU race condition), rồi cả 2 cùng `INSERT` vào SQLite khiến luồng thứ 2 vấp lỗi `UNIQUE constraint` bị `AuctionServer` che thành 'Không thể truy cập cơ sở dữ liệu'. Gắn `synchronized` vào luồng tạo tài khoản loại bỏ hoàn toàn TOCTOU và trả đúng thông báo `AuctionException(\"Tên tài khoản đã tồn tại.\")`.",
    explanation: "Kết hợp đồng bộ hóa tầng Service và ràng buộc khóa chính tầng SQLite là mô hình Defense-in-Depth.",
    followUp: "Điều tương tự có xảy ra ở `registerOrLoginOAuth()` nếu người dùng bấm đăng nhập Google 2 lần rất nhanh không?"
  },
  {
    id: "O-LONG-17", member: "long", category: "debug", priority: "A", slide: 9,
    sourceRef: "src/Shared/model/ProductPhoto.java",
    question: "Lỗi thực tế: Người dùng gửi lên một chuỗi Base64 hợp lệ nhưng chứa 10 MB dữ liệu rác hoặc một tệp `.exe` giả dạng ảnh. Làm sao `ProductPhoto.validate()` chặn được mà không gây OutOfMemoryError?",
    shortAnswer: "Kiểm tra độ dài chuỗi Base64 TRƯỚC khi gọi `Base64.getDecoder().decode(...)`, sau đó kiểm tra lại kích thước mảng byte và đối chiếu Magic Bytes PNG/JPEG/WEBP.",
    fullAnswer: "Nếu giải mã Base64 trước rồi mới kiểm tra `bytes.length > MAX_BYTES`, kẻ tấn công có thể gửi chuỗi 200 MB làm tràn Heap trước khi kịp chặn! Vì 4 ký tự Base64 mã hóa 3 byte, ta kiểm tra ngay giới hạn chiều dài chuỗi Base64 ở dòng đầu tiên, rồi mới decode và kiểm tra header Magic Bytes (ví dụ PNG phải bắt đầu bằng `89 50 4E 47 0D 0A 1A 0A`, JPEG bắt đầu bằng `FF D8 FF`). Tệp `.exe` bắt đầu bằng `4D 5A` (`MZ`) sẽ bị loại tức thì.",
    explanation: "Kiểm kích thước trước khi cấp phát bộ nhớ là nguyên tắc bảo vệ tài nguyên tối quan trọng.",
    followUp: "Ngoài kiểm Magic Bytes, tại sao trong 8SYSTEM ảnh từ Client còn được decode lại bằng `ImageIO` và nén lại?"
  },
  {
    id: "O-LONG-18", member: "long", category: "change", priority: "S", slide: 8,
    sourceRef: "src/Shared/model/Item.java & ItemFactory.java",
    question: "Thay đổi nghiệp vụ: Giảng viên yêu cầu thêm loại sản phẩm mới `COLLECTIBLE` (Đồ sưu tầm) có thêm thuộc tính riêng `int yearMade`. Cần sửa những lớp nào?",
    shortAnswer: "Thêm hằng `COLLECTIBLE` vào enum `Item.Category`, tạo lớp con `Collectible extends Item` với trường `yearMade` và `@Override category()`, và bổ sung nhánh `case COLLECTIBLE` vào `ItemFactory.create()`.",
    fullAnswer: "Nhờ thiết kế Factory Pattern + Đa hình, thay đổi được cô lập gọn gàng: 1) Thêm `COLLECTIBLE(\"Đồ sưu tầm\")` vào `Item.Category`; 2) Tạo lớp `Collectible extends Item` (lưu `yearMade`, ghi đè `category()` trả về `COLLECTIBLE`); 3) Cập nhật `ItemFactory.create()` thêm nhánh `COLLECTIBLE` (trình biên dịch Java 21 sẽ báo lỗi compile ngay nếu quên nhánh này trong `switch` expression!); 4) Trên UI `ListingDialog` tự động hiển thị danh mục mới nhờ duyệt `Item.Category.values()`.",
    explanation: "Chứng minh trực quan nguyên lý Open/Closed (OCP) của thiết kế OOP nhóm 8.",
    followUp: "Nếu `Auction` cũng cần lưu `yearMade` xuống SQLite, cần chú ý tương thích ngược gì với các bản ghi JSON cũ đã lưu trước đó?"
  },
  {
    id: "O-LONG-19", member: "long", category: "change", priority: "A", slide: 9,
    sourceRef: "src/Shared/model/Auction.java",
    question: "Thay đổi nghiệp vụ: Muốn thêm giá 'Mua ngay' (`buyNowPrice`, có thể là 0 nếu không áp dụng) vào `Auction`. Ảnh hưởng đến record `Auction` và các lớp khác thế nào?",
    shortAnswer: "Thêm thành phần `long buyNowPrice` vào record `Auction`, cập nhật compact constructor kiểm tra `buyNowPrice == 0 || buyNowPrice > opening`, cập nhật `withState`/`withSchedule` và kiểm tra chốt phiên ngay trong `AuctionManager.bid()`.",
    fullAnswer: "Trên `Auction`: bổ sung trường `long buyNowPrice` kèm ràng buộc `buyNowPrice == 0 || buyNowPrice > opening` (và `<= MAX_PRICE`). Các helper `withState` và `withSchedule` truyền tiếp `buyNowPrice`. Vì Gson deserialize các bản ghi JSON cũ không có trường `buyNowPrice` thành giá trị mặc định `0L`, dữ liệu cũ trong SQLite hoàn toàn tương thích ngược! Tại `AuctionManager.bid()`, nếu `buyNowPrice > 0 && amount >= buyNowPrice` thì chốt giá và chuyển thẳng phiên sang `FINISHED`.",
    explanation: "Thể hiện tư duy toàn hệ thống từ Model -> Persistence backward-compatibility -> Business Logic.",
    followUp: "Nếu một phiên có `buyNowPrice = 5_000_000` và ai đó đặt `autoBid` với `maximum = 6_000_000`, hệ thống nên xử lý thế nào cho hợp lý?"
  },
  {
    id: "O-LONG-20", member: "long", category: "change", priority: "A", slide: 9,
    sourceRef: "src/Server/service/UserService.java",
    question: "Thay đổi nghiệp vụ: Giảng viên yêu cầu thêm chính sách tự động khóa tạm thời 15 phút nếu đăng nhập sai mật khẩu 5 lần liên tiếp. Bạn thiết kế lưu trạng thái đó ở đâu?",
    shortAnswer: "Lưu `Map<String, FailState(count, lockedUntil)>` đồng bộ theo tên tài khoản chuẩn hóa trong `UserService` (hoặc cột SQLite nếu muốn giữ qua restart); reset về 0 khi đăng nhập đúng.",
    fullAnswer: "Trong `UserService`, bổ sung cấu trúc `FailState(int attempts, Instant lockedUntil)` ánh xạ theo tên chuẩn hóa (`normName`). Trong `login()`: nếu `now < lockedUntil` thì từ chối ngay mà không chạy PBKDF2 210.000 vòng (vừa chống brute-force vừa giảm tải CPU); nếu mật khẩu sai thì tăng `attempts`, chạm 5 thì gán `lockedUntil = now.plusSeconds(900)`; nếu đăng nhập đúng thì xóa `FailState`. Lưu ý quan trọng: nếu muốn giữ chống brute-force qua lần khởi động lại Server thì lưu thêm 2 cột vào bảng `profile`.",
    explanation: "Kết nối chặt chẽ giữa bảo mật mật khẩu của Long và cơ chế rate-limit OTP của Tân.",
    followUp: "Kẻ tấn công có thể lợi dụng chính tính năng tự khóa 15 phút này để cố tình gõ sai 5 lần nhằm khóa tài khoản của người khác (DoS tài khoản) không? Làm sao giảm thiểu?"
  },

  // =========================================================================
  // TÂN — P3 (AuctionManager, Concurrency, Escrow) + MỞ RỘNG (OTP, OAuth PKCE, Pinggy, Updater, Admin, Chat, SwitchRole)
  // 5 algo (01-05), 5 java (06-10), 4 predict (11-14), 3 debug (15-17), 3 change (18-20)
  // =========================================================================
  {
    id: "O-TAN-01", member: "tan", category: "algo", priority: "S", slide: 10,
    sourceRef: "src/Server/service/AuctionManager.java — resolve()",
    question: "Trình bày thuật toán đặt giá tự động `AuctionManager.resolve()` và chứng minh độ phức tạp $O(R \\log R)$ so với cách lặp từng bước giá.",
    shortAnswer: "Dùng `PriorityQueue` sắp xếp các luật theo `maximum` giảm dần, hòa thì `priority` tăng dần; lấy top-1 (`first`) và đỉnh còn lại (`rival`), tính trực tiếp `target = min(first.max, max(curPrice, rival) + first.inc)` trong đúng 1 bước!",
    fullAnswer: "Nếu cài proxy bidding bằng vòng lặp tăng từng bước giá (`while (price < max)`), hai người đặt trần 1 tỷ với bước giá 1 đồng sẽ làm Server lặp 1 tỷ lần và treo hoàn toàn. `AuctionManager.resolve()` nhận xét rằng người có trần cao nhất (hoặc đặt trước nếu hòa trần) luôn thắng ngay trên trần của người đứng thứ hai (`rival`). Thuật toán nạp $R$ luật vào `PriorityQueue` tốn $O(R \\log R)$, lấy `first = queue.poll()`, `rival = queue.isEmpty() ? 0 : queue.peek().maximum()`. Nếu `!first.bidder().equals(leader) || rival >= target` thì nhảy thẳng tới `Math.min(first.maximum(), Math.max(target, rival) + first.increment())` và chỉ thêm đúng 1 `BidTransaction` vào lịch sử!",
    explanation: "Đây là thuật toán 'đinh' ăn điểm cao nhất của cả đồ án 8SYSTEM — Tân phải nói trôi chảy như hơi thở!",
    followUp: "Nếu có 5 người cùng đặt autoBid, có bao nhiêu giao dịch tự động được sinh thêm vào `history` sau 1 lần gọi `resolve()`?"
  },
  {
    id: "O-TAN-02", member: "tan", category: "algo", priority: "S", slide: 10,
    sourceRef: "src/Server/service/AuctionManager.java — resolve() dòng 238",
    question: "Giải thích cơ chế Anti-sniping (+60 giây) trong `AuctionManager.resolve()` và tại sao phải kiểm tra `history.size() > a.bids().size()`?",
    shortAnswer: "Khi phiên chỉ còn `<= 10_000 ms` và CÓ phát sinh lượt đặt giá thực sự (`history.size() > a.bids().size()`), thời điểm đóng phiên được cộng thêm `60_000 ms` để ngăn đặt trộm giây cuối.",
    fullAnswer: "Anti-sniping bảo vệ tính công bằng trước hành vi chờ 2 giây cuối mới đặt giá để đối thủ không kịp phản ứng. Trong `AuctionManager.java` dòng 238: `if (history.size() > a.bids().size() && end - now <= 10_000) end += 60_000;`. Điều kiện `history.size() > a.bids().size()` cực kỳ quan trọng: nếu người đang dẫn đầu chỉ nâng trần `autoBid` của mình (không sinh bid mới) ở 5 giây cuối thì KHÔNG được kéo dài giờ kết thúc một cách giả tạo; còn nếu là `bid()` thủ công hoặc `autoBid` sinh giao dịch mới thì đều có `history.size() > a.bids().size()` nên tự động gia hạn +60 giây.",
    explanation: "Khẳng định sự chặt chẽ của điều kiện Anti-sniping trên cả 2 đường dẫn `bid()` và `autoBid()`.",
    followUp: "Làm sao ngăn kịch bản 2 người cố tình đặt giá liên tiếp ở giây thứ 9 để kéo dài phiên đấu giá sang ngày hôm sau?"
  },
  {
    id: "O-TAN-03", member: "tan", category: "algo", priority: "S", slide: 12,
    sourceRef: "src/Server/service/AuctionManager.java — approve(), pause(), resume(), reopen(), finish()",
    question: "Giải thích máy trạng thái 7 trạng thái phiên đấu giá và quy tắc bù thời gian của `approve()`, `resume()`, `reopen()`.",
    shortAnswer: "7 trạng thái: `PENDING -> OPEN -> RUNNING <-> PAUSED -> FINISHED -> PAID` và nhánh `CANCELED` (có thể `reopen`). `approve`/`reopen` dời lịch nếu đã quá hạn; `resume` bù đúng thời gian tạm dừng tối thiểu còn 10s.",
    fullAnswer: "Khi bật duyệt bài, phiên mới vào `PENDING` (chỉ Admin & seller thấy). `approve()` đưa sang `OPEN`/`RUNNING`, nếu duyệt trễ sau `end` thì tự dời sang `[now, now + max(60s, duration)]`. Khi Admin `pause()` một phiên `RUNNING`, hệ thống lưu `pausedAt = now`, ngừng `tick()` (`next_change = NULL`) nhưng GIỮ NGUYÊN tiền ký quỹ; khi `resume()`, `nextEnd = Math.max(now + 10_000, end + pausedDuration)`. Nếu Admin `cancel` (`CANCELED`) thì tiền ký quỹ được giải phóng ngay, nên khi `reopen()` một phiên từng có bid, hệ thống bắt buộc xóa sạch `bids` & `rules` và mở lại từ giá khởi điểm để bảo toàn ví!",
    explanation: "Mọi chuyển trạng thái quản trị đều ghi nhật ký bất biến vào bảng `audit_log`.",
    followUp: "Sự khác nhau cốt lõi giữa `finish()` (đóng sớm) và `settle(pay = true)` (thanh toán) là gì?"
  },
  {
    id: "O-TAN-04", member: "tan", category: "algo", priority: "S", slide: 11,
    sourceRef: "src/Server/repository/AuctionStore.java — reservation(), held() & AuctionManager.moveMoney()",
    question: "Trình bày nguyên lý ký quỹ Escrow chống chi tiêu quá số dư (Double Spending) và cơ chế nạp/rút Idempotent bằng UUID.",
    shortAnswer: "Trên mỗi phiên `RUNNING`/`PAUSED`, giữ `max(leading, activeAutoMax)`; `FINISHED` chỉ giữ `leading`; khi đặt giá trên phiên X chỉ trừ `held(user, exceptLot = X)` để không tính đúp chính phiên X. Nạp/rút khóa theo `(owner, UUID)`.",
    fullAnswer: "1) **Escrow**: Thay vì trừ ví ngay khi đặt giá rồi phải hoàn tiền phức tạp mỗi khi bị vượt giá, 8SYSTEM giữ nguyên `balance` và tính `held` động từ các phiên đang hoạt động: `reservation()` lấy `max(giá dẫn đầu, trần autoBid > giá hiện tại)` cho `RUNNING`/`PAUSED`, lấy `giá dẫn đầu` cho `FINISHED`, và `0` cho `PAID`/`CANCELED`/`OPEN`/`PENDING`. Khi người dùng nâng giá trên phiên X, `funded()` tính `usable = balance - held(user, X)` để họ không phải có gấp đôi tiền trên cùng 1 phiên nhưng vẫn không thể dùng cùng 1 khoản tiền để đặt 2 phiên khác nhau. 2) **Idempotency**: `moveMoney()` chuẩn hóa `UUID`, kiểm `recordedAmount(user, ref)` trước khi ghi sổ cái `wallet_entry` (khóa chính `(owner, ref)`), bảo đảm gửi lại cùng UUID với cùng số tiền không cộng/trừ lần 2 và khác số tiền thì từ chối!",
    explanation: "Hai cơ chế tài chính này là xương sống giúp bài kiểm thử 17 case của `AuctionManagerTest` đảm bảo không bao giờ âm ví.",
    followUp: "Tại sao `moveMoney()` phải kiểm tra `recordedAmount(user, ref)` TRƯỚC khi kiểm tra số dư khả dụng khi rút tiền?"
  },
  {
    id: "O-TAN-05", member: "tan", category: "algo", priority: "A", slide: 13,
    sourceRef: "src/Server/service/EmailOtpService.java & GoogleOAuthClientHelper.java & UpdateChecker.java",
    question: "Trình bày kiến trúc tổng thể các tính năng Mở rộng thực chiến của nhóm: Email OTP, Google OAuth PKCE, Pinggy TCP, Đóng gói & Tự cập nhật SHA-256.",
    shortAnswer: "OTP băm SHA-256 + cooldown 60s + 5/h + 5 sai + single-use; Google OAuth dùng Loopback `127.0.0.1:0` + PKCE S256 không nhúng secret; Pinggy đẩy địa chỉ TCP qua HTTPS `endpoint.json`; jpackage + Inno Setup tự cập nhật có xác thực SHA-256.",
    fullAnswer: "Nhóm mở rộng hệ thống từ bài lab cục bộ sang sản phẩm chạy thật cho người dùng cuối qua 4 trụ cột: 1) **Email OTP** (`EmailOtpService`): gửi mã 6 số qua Brevo API/Gmail SMTP, chỉ lưu `SHA-256(email:code)`, TTL 5 phút, cooldown 60s, giới hạn 5 lần/giờ, sai quá 5 lần hủy mã, dùng 1 lần. 2) **Google OAuth 2.0**: mở `HttpServer` loopback trên `127.0.0.1:0`, dùng PKCE S256 (`SHA-256` Base64URL không padding) và `state` chống CSRF, không nhúng `client_secret` vào app Client. 3) **Kết nối Internet thật**: Server chạy qua Pinggy TCP tunnel và xuất `endpoint.json` qua HTTPS để Client tự tìm địa chỉ mới không cần cài lại. 4) **Đóng gói & Auto-Updater**: đóng gói `.exe` bằng `jpackage` + Inno Setup; `UpdateChecker` so sánh SemVer số học, chỉ cho phép tải từ `ALLOWED_DOWNLOAD_PREFIX` (GitHub Releases chính thức), kiểm SHA-256 bằng `MessageDigest.isEqual` trước khi chạy trình cài ghi đè đúng `/DIR=` cũ.",
    explanation: "Đây là bức tranh toàn cảnh phần Mở rộng Tân trực tiếp thực hiện — rất thuyết phục trước hội đồng!",
    followUp: "Trong 4 trụ cột trên, vì sao Google OAuth cho ứng dụng Desktop lại bắt buộc phải dùng PKCE thay vì chỉ dùng Authorization Code thông thường?"
  },
  {
    id: "O-TAN-06", member: "tan", category: "java", priority: "S", slide: 10,
    sourceRef: "src/Server/service/AuctionManager.java — resolve()",
    question: "Trong Java, tại sao `Comparator.comparingLong(Rule::maximum).reversed().thenComparingLong(Rule::priority)` lại khác hoàn toàn với `Comparator.comparingLong(Rule::maximum).thenComparingLong(Rule::priority).reversed()`?",
    shortAnswer: "`.reversed()` đảo ngược TOÀN BỘ bộ so sánh đứng trước nó; đặt ở cuối sẽ đảo luôn cả `priority` thành giảm dần khiến người đặt SAU lại thắng người đặt TRƯỚC khi hòa trần!",
    fullAnswer: "Phương thức `thenComparingLong` ghép thêm tiêu chí phụ vào comparator hiện có. Khi viết `comparingLong(maximum).reversed().thenComparingLong(priority)`, tiêu chí chính là `maximum` giảm dần (Max-Heap), còn tiêu chí phụ là `priority` tăng dần (ai đặt trước có số thứ tự nhỏ hơn sẽ thắng). Nếu dời `.reversed()` ra cuối cùng thì cả hai tiêu chí đều bị đảo ngược (maximum giảm dần, priority CŨNG giảm dần -> sai hoàn toàn luật đấu giá công bằng!).",
    explanation: "Một bẫy Java Comparator kinh điển dễ gây bug khó phát hiện nếu không có test hòa trần.",
    followUp: "Nếu hai `Rule` trong `PriorityQueue` có `maximum` bằng nhau và `priority` khác nhau, `PriorityQueue.poll()` có đảm bảo thứ tự xác định 100% không?"
  },
  {
    id: "O-TAN-07", member: "tan", category: "java", priority: "S", slide: 10,
    sourceRef: "src/Server/service/AuctionManager.java — synchronized",
    question: "Tại sao `AuctionManager` dùng từ khóa `synchronized` trên các phương thức thay vì chỉ dùng `volatile` hay `ConcurrentHashMap`?",
    shortAnswer: "Đặt giá là chuỗi thao tác phức hợp (tick -> đọc giá -> kiểm ví -> resolve -> lưu SQLite -> broadcast); `volatile` chỉ bảo đảm tính nhìn thấy của 1 biến, không bảo đảm nguyên tử cho cả chuỗi check-then-act!",
    fullAnswer: "Khi 20 Virtual Thread cùng gọi `bid()` hay `autoBid()`, mỗi lệnh gồm nhiều bước liên quan đến cả ví tiền (`held` trên nhiều phiên) lẫn giá của phiên hiện tại. Nếu chỉ dùng `volatile` hoặc khóa riêng từng phiên đấu, một người có 500k có thể đồng thời đặt 400k vào phiên A và 400k vào phiên B ở hai luồng song song (Double Spending!). Dùng monitor lock `synchronized` trên `AuctionManager` tuần tự hóa gọn toàn bộ vùng tranh chấp nghiệp vụ, khớp luôn với đặc tính single-writer của SQLite.",
    explanation: "Trả lời trúng cả 2 góc độ: check-then-act và chống double-spending liên phiên (cross-lot invariant)!",
    followUp: "Nhược điểm về khả năng mở rộng (scalability) của `synchronized` toàn `AuctionManager` khi có 10.000 người dùng đồng thời là gì? Khi đó sẽ nâng cấp thế nào?"
  },
  {
    id: "O-TAN-08", member: "tan", category: "java", priority: "S", slide: 10,
    sourceRef: "src/Server/service/AuctionManager.java — Clock injection",
    question: "Tại sao `AuctionManager` nhận tham số `java.time.Clock` qua constructor thay vì gọi thẳng `System.currentTimeMillis()` bên trong code?",
    shortAnswer: "Áp dụng Dependency Injection cho thời gian: khi chạy thật truyền `Clock.systemUTC()`, còn khi chạy JUnit `AuctionManagerTest` truyền `Clock` giả lập để tua nhanh 1 giờ hay kiểm thử mốc đúng 10.000ms Anti-sniping tức thì mà không cần `Thread.sleep()`!",
    fullAnswer: "Nếu gọi cứng `System.currentTimeMillis()`, bài test kiểm tra phiên kéo dài 5 phút hay mốc biên còn đúng 10 giây Anti-sniping sẽ chạy chậm, chập chờn (flaky) phụ thuộc tốc độ CPU. Tiêm `java.time.Clock` giúp các bài test đơn vị điều khiển thời gian chính xác tới từng mili-giây (`clock.advance(Duration.ofSeconds(50))`), chạy hết 17 test trong chưa đầy 1 giây với kết quả tất định 100%.",
    explanation: "Mẫu thiết kế kiểm thử chuyên nghiệp mà giảng viên Lập trình nâng cao rất thích nghe.",
    followUp: "Trong `EmailOtpService` nếu muốn viết Unit Test cho TTL 300 giây và rate-limit 3600 giây mà không phải đợi 1 tiếng thật thì nên áp dụng kỹ thuật gì?"
  },
  {
    id: "O-TAN-09", member: "tan", category: "java", priority: "A", slide: 13,
    sourceRef: "src/Client/network/GoogleOAuthClientHelper.java",
    question: "Giải thích cách `GoogleOAuthClientHelper` dùng `HttpServer` loopback `127.0.0.1:0` kết hợp `CompletableFuture.get(120, SECONDS)`.",
    shortAnswer: "Mở HTTP server tạm chỉ lắng nghe nội bộ `127.0.0.1` ở cổng `0` (OS tự chọn cổng trống), đẩy mã `code` từ callback trình duyệt vào `CompletableFuture`, đợi tối đa 120 giây rồi luôn `server.stop(1)` trong `finally`.",
    fullAnswer: "Vì ứng dụng Desktop không thể nhận callback từ trình duyệt nếu không có điểm lắng nghe, `GoogleOAuthClientHelper` tạo `com.sun.net.httpserver.HttpServer` gắn vào `InetAddress.getLoopbackAddress()` (chỉ máy cục bộ truy cập được, chặn truy cập từ mạng LAN) với cổng `0` để tránh đụng cổng cố định. Nó đọc cổng thực tế qua `server.getAddress().getPort()` để ghép `redirect_uri`, mở trình duyệt tới Google kèm `state` + `code_challenge (S256)`. Khi trình duyệt gọi `/callback`, handler xác minh `state`, trả trang HTML xác nhận và hoàn tất `CompletableFuture`. Khối `finally` luôn tắt server tạm để trả cổng cho hệ điều hành.",
    explanation: "Tuân thủ đúng chuẩn RFC 8252 (OAuth 2.0 for Native Apps).",
    followUp: "Nếu người dùng mở trình duyệt lên rồi đóng tab luôn mà không bấm gì, ứng dụng Desktop có bị treo mãi mãi không?"
  },
  {
    id: "O-TAN-10", member: "tan", category: "java", priority: "A", slide: 15,
    sourceRef: "src/Client/network/UpdateChecker.java — downloadAndVerify()",
    question: "Giải thích cách `UpdateChecker.downloadAndVerify()` vừa tải tệp `.exe` theo từng khối 64KB vừa tính SHA-256 theo kiểu streaming.",
    shortAnswer: "Đọc từng buffer 64KB từ `InputStream`, đồng thời ghi xuống tệp tạm và gọi `MessageDigest.update(buf, 0, n)` — không nạp cả bộ cài 80MB vào RAM; xong mới so `MessageDigest.isEqual` và xóa ngay tệp nếu sai hash!",
    fullAnswer: "Thay vì tải hết bộ cài `.exe` vào mảng `byte[]` gây tốn RAM, `downloadAndVerify()` mở `InputStream` và `OutputStream` trong `try-with-resources`, đọc từng khối `byte[65536]`, vừa ghi ra ổ đĩa tạm vừa cập nhật tiến độ `onProgress` và nạp vào `MessageDigest(\"SHA-256\")`. Khi đọc xong, nó lấy `md.digest()` chuyển sang chuỗi hex thường và đối chiếu bằng `MessageDigest.isEqual` với mã SHA-256 từ metadata. Nếu sai dù chỉ 1 bit hoặc có lỗi mạng giữa chừng, khối `catch` xóa sạch tệp tạm và ném `SecurityException`.",
    explanation: "Kết hợp Streaming I/O, xử lý tài nguyên an toàn và kiểm chứng toàn vẹn mật mã.",
    followUp: "Tại sao `UpdateChecker.checkForUpdate()` còn gắn thêm tham số `?t=<timestamp>` (`withCacheBuster`) và đối chiếu cả GitHub API `/releases/latest`?"
  },
  {
    id: "O-TAN-11", member: "tan", category: "predict", priority: "S", slide: 10,
    sourceRef: "src/Server/service/AuctionManager.java — resolve()",
    question: "Dự đoán giá và người thắng: Giá khởi điểm `100k`. An đặt `autoBid(max=500k, inc=20k)` trước; sau đó Bình đặt `autoBid(max=500k, inc=50k)`. Giá cuối cùng và người dẫn đầu là ai?",
    shortAnswer: "An thắng ở đúng `500k`! Vì hòa trần `500k`, `PriorityQueue` chọn người đặt trước (`priority` nhỏ hơn là An), và `target = min(500k, max(120k, 500k) + 20k) = 500k`.",
    fullAnswer: "Bước 1: An đặt trước -> `rules = [(An, 500k, 20k, prio=1)]`, `rival = 0`, `target = min(500k, 100k + 20k) = 120k` -> An dẫn đầu ở `120k`. Bước 2: Bình đặt `500k` -> nhận `prio = 2`. Trong `PriorityQueue`, An đứng đầu vì cùng `maximum = 500k` nhưng `prio(1) < prio(2)`, `rival = 500k`. Vì `rival (500k) >= curPrice (120k)`, điều kiện dòng 232 đúng -> `target = min(500k, max(120k, 500k) + 20k) = 500k`. Kết quả: An thắng đúng ở `500k`, không vượt trần!",
    explanation: "Đây là câu trace tay rất dễ bị giảng viên hỏi ngay trên bảng!",
    followUp: "Nếu sau đó An tự gọi lại `autoBid(max=600k)` rồi Bình gọi `autoBid(max=600k)` thì ai thắng? Còn nếu Bình gọi `600k` trước rồi An mới nâng lên `600k` thì sao?"
  },
  {
    id: "O-TAN-12", member: "tan", category: "predict", priority: "S", slide: 10,
    sourceRef: "src/Server/service/AuctionManager.java — resolve()",
    question: "Dự đoán hành vi: Phiên kết thúc lúc `t = 100s`. Giá đang là `200k` do An dẫn đầu. Lúc `t = 95s` (còn 5 giây), An gọi `autoBid(max=800k, inc=20k)` và không có đối thủ nào khác. Giá và thời gian kết thúc có đổi không?",
    shortAnswer: "KHÔNG đổi cả hai! Giá vẫn `200k` (An không tự đẩy giá mình) và thời gian kết thúc vẫn `100s` (không gia hạn Anti-sniping vì `history.size()` không tăng).",
    fullAnswer: "Trong `resolve()`: `first` là An (`max=800k > 200k`), `rival = 0`. Điều kiện dòng 232 `!first.bidder().equals(leader) || rival >= target` cho kết quả `false || (0 >= 200k)` = `false`, nên `target` giữ nguyên `200k`, không thêm `BidTransaction` mới. Tới dòng 238, `history.size() > a.bids().size()` là `false`, nên Anti-sniping KHÔNG kích hoạt dù chỉ còn 5 giây!",
    explanation: "Minh họa chính xác 2 chốt bảo vệ: chống tự đẩy giá và chống gian lận kéo dài thời gian.",
    followUp: "Thế nếu lúc `t = 96s`, Bình đặt `autoBid(max=300k)` thì giá nhảy lên mấy và giờ kết thúc thành mấy?"
  },
  {
    id: "O-TAN-13", member: "tan", category: "predict", priority: "S", slide: 11,
    sourceRef: "src/Server/service/AuctionManager.java — tick() & pause()",
    question: "Dự đoán hành vi: Phiên đang `RUNNING` sẽ kết thúc lúc `10:00:00`. Lúc `09:59:30`, Admin bấm `PAUSE`. Đến `10:05:00` (đã qua giờ đóng gốc 5 phút!), phiên đang ở trạng thái nào và nếu Admin bấm `RESUME` thì giờ đóng mới là mấy?",
    shortAnswer: "Lúc `10:05:00` phiên VẪN là `PAUSED` (vì `next_change = NULL` nên `tick()` không đóng). Khi bấm `RESUME` lúc `10:05:00`, `pausedDuration = 5 phút 30 giây`, giờ đóng mới là `10:05:30` (bù đủ 30 giây còn lại!).",
    fullAnswer: "Khi Admin gọi `pause()`, `AuctionStore.save()` ghi `next_change = NULL` vào SQLite nên vòng `tick()` 250ms hoàn toàn bỏ qua phiên này và tiền ký quỹ vẫn giữ nguyên. Lúc `10:05:00`, Admin gọi `resume()`: `pausedDuration = 10:05:00 - 09:59:30 = 330 giây`. `nextEnd = Math.max(now + 10s, 10:00:00 + 330s) = 10:05:30`. Người mua nhận lại trọn vẹn 30 giây cuối bị tạm dừng!",
    explanation: "Kiểm tra trực tiếp hiểu biết về tương tác giữa `next_change`, `tick()`, `pause()` và `resume()`.",
    followUp: "Trong lúc phiên đang `PAUSED` suốt 5 phút đó, người đang dẫn đầu có rút được số tiền đang giữ trên phiên này ra khỏi ví không?"
  },
  {
    id: "O-TAN-14", member: "tan", category: "predict", priority: "S", slide: 11,
    sourceRef: "src/Server/repository/AuctionStore.java — held()",
    question: "Dự đoán hành vi: An có số dư `1.000.000đ`. An đang dẫn đầu phiên L1 với `400.000đ` và đặt autoBid trần `600.000đ` trên L1. An có thể nâng trần trên L1 lên `900.000đ` không? Và sau đó An có đặt được `200.000đ` vào phiên L2 không?",
    shortAnswer: "Nâng L1 lên `900.000đ` ĐƯỢC (vì `held(an, exceptLot=L1) = 0`, `usable = 1.000.000đ`). Nhưng sau đó đặt `200.000đ` vào L2 BỊ CHẶN vì `held(an, exceptLot=L2) = 900.000đ`, chỉ còn khả dụng `100.000đ`!",
    fullAnswer: "Khi gọi `autoBid(an, L1, 900k)`, `funded()` tính `usable = 1.000k - held(an, L1) = 1.000k - 0 = 1.000k >= 900k` -> thành công, `reservation(L1, an)` tăng lên `900k`. Tiếp theo khi đặt vào L2, `funded()` tính `usable = 1.000k - held(an, L2) = 1.000k - 900k = 100k < 200k` -> bị chặn ngay với thông báo thiếu số dư khả dụng!",
    explanation: "Khẳng định 2 chiều của tham số `exceptLot`: không khóa oan trên cùng phiên nhưng chặn tuyệt đối double spending chéo phiên.",
    followUp: "Nếu ngay lúc đó Bình đặt giá `950.000đ` vượt mặt An trên L1, số dư khả dụng của An để đặt vào L2 lập tức thay đổi thành bao nhiêu?"
  },
  {
    id: "O-TAN-15", member: "tan", category: "debug", priority: "S", slide: 10,
    sourceRef: "src/Server/service/AuctionManager.java — resolve()",
    question: "Lỗi thực tế: Khi viết lại `resolve()`, quên điều kiện `|| rival >= target` (chỉ viết `if (!first.bidder().equals(bids.leader()))`). Lỗi này gây sai ở tình huống cụ thể nào?",
    shortAnswer: "Khi An đang dẫn đầu ở `200k` (đã có rule trần `500k`), Bình vào đặt `autoBid` trần `350k`. Vì `first` vẫn là An (`first.bidder().equals(leader)`), nếu thiếu `|| rival >= target` thì giá giữ nguyên `200k` thay vì nhảy lên `370k`!",
    fullAnswer: "Đây là một trong những lỗi tinh vi nhất của proxy bidding! Khi An đang là `leader` ở `200k` với trần `500k` và Bình mới vào đặt trần `350k`, An vẫn là `first` (vì 500k > 350k) và `first.bidder().equals(leader)` là `true`! Nhưng Bình đã trả cao hơn `200k` (`rival = 350k >= 200k`), nên An BẮT BUỘC phải nâng giá lên `350k + inc` để vượt qua trần của Bình. Thiếu `|| rival >= target` sẽ khiến hệ thống bỏ lơ toàn bộ đối thủ đặt trần thấp hơn người dẫn đầu!",
    explanation: "Nắm chắc dòng 232 của `AuctionManager.java` giúp Tân xử lý gọn câu hỏi khó nhất từ hội đồng!",
    followUp: "Vì sao dùng `rival >= target` (dấu `>=`) chứ không phải `rival > target`?"
  },
  {
    id: "O-TAN-16", member: "tan", category: "debug", priority: "S", slide: 12,
    sourceRef: "src/Server/service/AuctionManager.java — reopen()",
    question: "Lỗi thực tế: Nếu Admin `reopen()` một phiên đã bị `CANCEL` mà giữ nguyên danh sách `bids` cũ (không xóa về `List.of()`) thì sẽ gây lỗ hổng tài chính gì?",
    shortAnswer: "Khi hủy phiên, tiền ký quỹ của người dẫn đầu cũ đã được nhả về `0` và họ có thể đã rút sạch ví; khôi phục lại `bids` cũ sẽ khiến người đó dẫn đầu phiên đấu mà trong ví còn `0đ` (âm số dư khả dụng)!",
    fullAnswer: "Bất biến tài chính của 8SYSTEM yêu cầu mọi cam kết `held` luôn nhỏ hơn hoặc bằng `balance`. Lúc phiên chuyển sang `CANCELED`, `reservation()` trả về `0`, cho phép người dẫn đầu cũ rút toàn bộ số dư hoặc đem đi đặt cho phiên khác. Nếu `reopen()` khôi phục lại `bids` cũ, `held` bỗng dưng tăng vọt vượt `balance` làm phá vỡ toàn vẹn sổ cái! Vì vậy `AuctionManager.reopen()` chủ ý reset `bids = List.of()`, `rules = List.of()` và mở lại từ giá khởi điểm với thời lượng mới.",
    explanation: "Giải thích rất sâu sắc về tính bất biến (invariant) của hệ thống tài chính.",
    followUp: "Còn với phiên `PAUSED` rồi `RESUME` thì sao? Tại sao `resume()` lại giữ nguyên được toàn bộ `bids` và `rules`?"
  },
  {
    id: "O-TAN-17", member: "tan", category: "debug", priority: "A", slide: 13,
    sourceRef: "src/Server/service/EmailOtpService.java — requestOtp()",
    question: "Lỗi thực tế: Nếu trong `EmailOtpService.requestOtp()` gọi `sender.send()` gặp lỗi mạng (SMTP timeout) mà không gọi `activeOtps.remove(email)` trong `catch`, hậu quả là gì?",
    shortAnswer: "Một mã OTP người dùng chưa bao giờ nhận được vẫn nằm sống trong `activeOtps` suốt 5 phút; tệ hơn nếu không rollback chuẩn còn gây nhầm lẫn trạng thái xác minh.",
    fullAnswer: "Trong `EmailOtpService.java` dòng 83–88, OTP được nạp vào `activeOtps` trước khi gọi `sender.send(...)`, nhưng nếu gửi mail thất bại (Brevo HTTP 500 hoặc lỗi SMTP), khối `catch` lập tức gọi `activeOtps.remove(email)` để xóa sạch bản ghi OTP chưa được gửi tới tay người dùng và ném `AuctionException` báo rõ lỗi.",
    explanation: "Luôn đảm bảo trạng thái trong RAM không bị 'rác' khi lời gọi dịch vụ ngoài thất bại.",
    followUp: "Khi `sender.send()` thất bại, biến `rateLimits` (đếm số lần gửi) có giữ nguyên không? Lý do giữ hay hoàn tác?"
  },
  {
    id: "O-TAN-18", member: "tan", category: "change", priority: "S", slide: 10,
    sourceRef: "src/Server/service/AuctionManager.java — bid() / resolve()",
    question: "Thay đổi nghiệp vụ: Giảng viên yêu cầu thêm bước giá tối thiểu 5% giá hiện tại (tối thiểu 10.000đ) cho mọi phiên đấu. Bạn sửa code ở đâu và chú ý bẫy gì?",
    shortAnswer: "Tính `minStep = max(10_000, ceil(price * 5 / 100))` bằng số nguyên (tránh `double`), kiểm tra `amount >= price + minStep` ở `bid()` và `maximum >= price + minStep && increment >= minStep` ở `autoBid()`.",
    fullAnswer: "1) Dùng số học nguyên `(p/100)*5 + ((p%100)*5 + 99)/100` để không gặp sai số dấu phẩy động hay tràn `p * 5`. 2) Trong `bid()`, đổi `amount > a.price()` thành `amount >= a.price() + minStep(a.price())`. 3) Trong `autoBid()`, yêu cầu `maximum >= a.price() + minStep(a.price())` và trong `resolve()` đảm bảo mức nhảy `Math.max(first.increment(), minStep(base))` (nhưng vẫn kẹp ở `first.maximum()` nếu đối thủ sát trần). 4) Cập nhật gợi ý bước giá ở UI `RoomController` để người mua dễ thao tác.",
    explanation: "Sửa đồng bộ cả `bid()`, `autoBid()`, `resolve()` và tránh lỗi làm tròn `double`.",
    followUp: "Nếu hai người đặt `autoBid` chỉ chênh nhau 1.000đ (ví dụ 500.000đ và 501.000đ) khi áp dụng bước giá tối thiểu 10.000đ, nên để người 501.000đ thắng tại 501.000đ hay giữ người 500.000đ?"
  },
  {
    id: "O-TAN-19", member: "tan", category: "change", priority: "S", slide: 12,
    sourceRef: "src/Server/service/AuctionManager.java — settle()",
    question: "Thay đổi nghiệp vụ: Hiện tại người thắng phải bấm nút `pay` thủ công. Nếu giảng viên muốn hệ thống TỰ ĐỘNG thanh toán ngay khi phiên chuyển sang `FINISHED` thì cần đổi gì?",
    shortAnswer: "Trong `AuctionManager.tick()` và `finish()`, khi phiên có `leader != null` chuyển sang `FINISHED`, gọi thẳng `store.pay(paid)` để đổi sang `PAID` ngay trong 1 transaction và phát `onChange`.",
    fullAnswer: "Vì tiền ký quỹ của người thắng đã được đảm bảo đủ (`balance - held(other) >= price`) ngay từ lúc đặt giá, tại thời điểm `tick()` hoặc `finish()` đóng phiên có `a.leader() != null`, ta có thể gọi `store.pay(a.withState(Status.PAID, ...))` để tự động trừ ví người thắng, cộng ví người bán và chuyển thẳng sang `PAID`. Tuy nhiên cần bọc kiểm tra `try/catch` trường hợp cực hiếm ví người bán tràn `Long.MAX_VALUE` (`Math.addExact`) để fallback giữ nguyên `FINISHED` thay vì làm hỏng vòng lặp `tick()` cho các phiên khác!",
    explanation: "Nêu được cả giải pháp lẫn trường hợp biên (`Math.addExact` trên ví seller) cho thấy tư duy kỹ sư thực thụ.",
    followUp: "So sánh ưu và nhược điểm giữa thanh toán tự động ngay lúc đóng phiên so với để người thắng chủ động bấm Xác nhận thanh toán như hiện nay?"
  },
  {
    id: "O-TAN-20", member: "tan", category: "change", priority: "A", slide: 11,
    sourceRef: "src/Server/service/AuctionManager.java — moveMoney() / settle()",
    question: "Thay đổi nghiệp vụ: Sàn đấu giá muốn thu phí giao dịch 2% từ người bán khi thanh toán thành công, ghi nhận vào tài khoản doanh thu của hệ thống (`admin`). Thiết kế sổ cái thế nào?",
    shortAnswer: "Trong cùng transaction `AuctionStore.pay()`: trừ người mua `price`, cộng người bán `price - fee`, và cộng tài khoản `platform` đúng `fee` để tổng delta toàn sổ cái luôn cân bằng bằng `0`!",
    fullAnswer: "Theo nguyên tắc kế toán kép (Double-entry bookkeeping), mọi giao dịch thanh toán nội sàn phải bảo toàn tổng tiền (`-price + (price - fee) + fee == 0`). Trong `AuctionStore.pay()` (đang ở chế độ `autoCommit = false`), ta tính `fee = (price * 2) / 100` (số nguyên), ghi 3 bút toán với khóa ref phân biệt `sale/<id>` cho người mua (`-price`), người bán (`+(price - fee)`), và tài khoản doanh thu `admin` (`+fee`), rồi `commit()` cùng lúc với trạng thái `PAID`.",
    explanation: "Minh họa rõ lợi ích của thiết kế append-only ledger `wallet_entry` khi mở rộng bài toán tài chính.",
    followUp: "Nếu cần hoàn tiền một giao dịch đã thu phí 2% thì có nên `DELETE` 3 dòng cũ trong `wallet_entry` không? Tại sao?"
  },

  // =========================================================================
  // TÚ — P4 (MainServer, AuctionServer, AuctionClient, Wire, AuctionStore SQLite, Testing & CI)
  // 5 algo (01-05), 5 java (06-10), 4 predict (11-14), 3 debug (15-17), 3 change (18-20)
  // =========================================================================
  {
    id: "O-TU-01", member: "tu", category: "algo", priority: "S", slide: 12,
    sourceRef: "src/Shared/protocol/Wire.java",
    question: "Trình bày thiết kế giao thức mạng `Wire` (JSON-per-line UTF-8) và cách giải quyết vấn đề phân tách gói tin trên TCP stream.",
    shortAnswer: "TCP là luồng byte liên tục không có ranh giới gói tin; `Wire` serialize mỗi `Request`/`Reply` thành đúng 1 dòng JSON kết thúc bằng `\\n` (UTF-8), dùng `synchronized(writer)` để 2 luồng không trộn dòng.",
    fullAnswer: "Trên giao thức TCP thuần, một lần `read()` có thể nhận nửa gói tin hoặc dính liền 2 gói tin. `Wire.java` giải quyết triệt để bằng kỹ thuật Line-Delimited JSON (NDJSON): `Gson.toJson()` tự escape mọi ký tự xuống dòng bên trong dữ liệu thành `\\n` văn bản nên mỗi thông điệp nằm gọn trên 1 dòng; đầu gửi bọc `write + newLine + flush` trong `synchronized (writer)`, đầu nhận dùng `BufferedReader.readLine()` với `StandardCharsets.UTF_8` để tách chính xác từng gói tin nguyên vẹn.",
    explanation: "Cơ sở nền tảng của toàn bộ giao tiếp Client-Server trong 8SYSTEM.",
    followUp: "Vì sao `Wire.send()` đặt câu lệnh `String line = JSON.toJson(message);` ở NGOÀI khối `synchronized (writer)`?"
  },
  {
    id: "O-TU-02", member: "tu", category: "algo", priority: "S", slide: 12,
    sourceRef: "src/Client/network/AuctionClient.java",
    question: "Giải thích cơ chế ghép kênh đa luồng (Request/Response Multiplexing) trên một kết nối TCP duy nhất trong `AuctionClient.java`.",
    shortAnswer: "Dùng `AtomicLong` cấp `id` tăng dần (1, 2, 3...), lưu `CompletableFuture` vào `ConcurrentHashMap<Long, CompletableFuture>` TRƯỚC khi gửi; 1 Virtual Thread đọc duy nhất tách `id == 0` (push) và ghép `id > 0` về đúng Future đang chờ.",
    fullAnswer: "Nhờ ghép kênh theo `id`, Client không cần mở socket mới cho từng lệnh và vẫn nhận được thông báo đẩy thời gian thực. Cụ thể: luồng gọi `call(action, data)` lấy `id = next.incrementAndGet()`, tạo `CompletableFuture`, đưa vào `pending.put(id, future)`, gọi `Wire.send(...)` rồi đợi `future.get(10, SECONDS)` (luôn dọn `pending.remove(id)` trong `finally`). Một Virtual Thread đọc liên tục `in.readLine()`: thấy `id == 0` thì gọi `onChange.run()`; thấy `id > 0` thì `pending.remove(id)` rồi `complete` hoặc `completeExceptionally`. Nếu socket đứt, khối `finally` lập tức fail toàn bộ `pending` bằng `IOException` để không luồng nào bị treo.",
    explanation: "Đây là kiến trúc RPC bất đồng bộ cực gọn (chỉ 54 dòng code!) nhưng đạt tiêu chuẩn sản phẩm thực tế.",
    followUp: "Điều gì xảy ra nếu có 2 request #1 (chậm) và #2 (nhanh) cùng đang chờ, và Server trả lời #2 trước #1?"
  },
  {
    id: "O-TU-03", member: "tu", category: "algo", priority: "S", slide: 12,
    sourceRef: "src/Server/network/AuctionServer.java — notifyPeers() & sessions RWLock",
    question: "Giải thích sự kết hợp giữa `ArrayBlockingQueue<>(1)` (Coalescing Push) và `ReentrantReadWriteLock(true)` trong `AuctionServer.java`.",
    shortAnswer: "`ArrayBlockingQueue(1)` + `offer(true)` gộp nhiều thông báo đẩy cho client chậm mà không làm block Server; `ReentrantReadWriteLock(true)` cho lệnh thường chạy song song bằng `readLock`, còn `password`/`lockAccount` lấy `writeLock` để chờ lệnh đang chạy xong hẳn rồi thu hồi phiên nguyên tử.",
    fullAnswer: "1) **Push Coalescing**: Mỗi kết nối `Peer` có một Virtual Thread đẩy riêng và một hàng đợi `ArrayBlockingQueue<>(1)`. Khi có thay đổi, `notifyPeers()` gọi `peer.changes.offer(true)` không chờ — nếu client mạng lag chưa kịp đọc gói `changed` trước đó, tín hiệu mới được gộp bỏ thay vì chất đống làm tràn RAM hay treo `AuctionManager`. 2) **Fair ReadWriteLock**: Các lệnh thường dùng `readLock()` chạy song song; khi đổi mật khẩu hoặc khóa tài khoản, Server lấy `writeLock()` (công bằng `fair = true` chống đói khóa) để chờ mọi lệnh in-flight kết thúc, cập nhật DB, gọi `revokeOthers()` đóng socket các thiết bị cũ rồi mới mở khóa cho lệnh mới.",
    explanation: "Hai kỹ thuật lập trình đồng thời trình độ cao nhất trong phần P4 của Tú.",
    followUp: "Tại sao `Peer.user` trong `AuctionServer.java` dòng 68 lại được khai báo là `volatile User user;`?"
  },
  {
    id: "O-TU-04", member: "tu", category: "algo", priority: "S", slide: 13,
    sourceRef: "src/Server/repository/AuctionStore.java",
    question: "Trình bày thiết kế 10 bảng SQLite, 3 PRAGMA tối ưu và 3 giao dịch ACID trọng tâm trong `AuctionStore.java`.",
    shortAnswer: "10 bảng (`account`, `lot`, `photo`, `watching`, `profile`, `avatar`, `lot_chat`, `audit_log`, `oauth_identity`, `wallet_entry`); 3 PRAGMA (`WAL`, `foreign_keys=ON`, `busy_timeout=5000`); 3 giao dịch ACID nguyên tử (`pay`, `removeWithAudit`, `saveListing`).",
    fullAnswer: "SQLite trong `AuctionStore` được cấu hình: `journal_mode=WAL` cho phép đọc song song với ghi và bền vững khi mất điện; `foreign_keys=ON` kích hoạt ràng buộc khóa ngoại và `ON DELETE CASCADE` (xóa `lot` tự xóa `photo`, `watching`, `lot_chat`); `busy_timeout=5000` tránh lỗi `SQLITE_BUSY`. Chỉ mục `due` trên `lot(next_change)` giúp `tick()` 250ms chỉ đọc các phiên thực sự đến hạn. Các thao tác đa bảng đều chạy trong `autoCommit = false` + `commit`/`rollback`: `pay()` (trừ mua + cộng bán + `Math.addExact` + `PAID`), `removeWithAudit()` (ghi `audit_log` + xóa `lot`), `saveListing()` (lưu `lot` + cập nhật/xóa `photo`), và `initializeLedger()` (migration).",
    explanation: "Cho thấy làm chủ hoàn toàn cả thiết kế lược đồ lẫn đảm bảo toàn vẹn giao dịch.",
    followUp: "Tại sao bảng `lot` lưu toàn bộ `Lot` dưới dạng JSON trong cột `body` nhưng lại tách riêng cột `next_change` và tách bảng `photo` ra ngoài?"
  },
  {
    id: "O-TU-05", member: "tu", category: "algo", priority: "A", slide: 14,
    sourceRef: "src/Test/test/ & .github/workflows/ci.yml",
    question: "Trình bày chiến lược kiểm thử tự động 28 JUnit test và cách GitHub Actions CI chạy được kiểm thử giao diện JavaFX trên Linux headless.",
    shortAnswer: "4 bộ test độc lập: 17 logic (`AuctionManagerTest`), 6 mạng/DB (`NetworkTest`), 3 xác thực thật (`RealAuthTest`), 2 giao diện (`ViewTest`); trên CI Ubuntu chạy qua `xvfb-run -a mvn test` tạo màn hình ảo cho JavaFX.",
    fullAnswer: "Nhóm chia kiểm thử thành 4 lớp: `AuctionManagerTest` (17 test dùng `Clock` giả kiểm tra proxy bidding, Anti-sniping, escrow, idempotency, admin lifecycle), `NetworkTest` (6 test mở TCP thật trên cổng `0` kiểm tra push, khóa tài khoản, thu hồi phiên, JSON sai kiểu), `RealAuthTest` (3 test kiểm OTP, OAuth, PBKDF2), và `ViewTest` (2 test nạp `Login.fxml` & `Room.fxml` thật). Trên GitHub Actions runner Ubuntu không có card đồ họa/màn hình (`DISPLAY`), nếu chạy `mvn test` trực tiếp `ViewTest` sẽ lỗi; do đó `ci.yml` bọc bằng `xvfb-run -a` (X Virtual Framebuffer) để tự động kiểm định toàn bộ 28 test sau mỗi lần push/PR.",
    explanation: "Khẳng định chất lượng kỹ nghệ phần mềm và khả năng tự động hóa CI/CD của nhóm.",
    followUp: "Tại sao trong `NetworkTest`, `AuctionServer` lại bind vào cổng `0` thay vì cổng `5050`?"
  },
  {
    id: "O-TU-06", member: "tu", category: "java", priority: "S", slide: 12,
    sourceRef: "src/Server/network/AuctionServer.java — Thread.startVirtualThread()",
    question: "Java 21 Virtual Thread (`Thread.startVirtualThread`) khác gì Platform Thread truyền thống và tại sao rất hợp với `AuctionServer`?",
    shortAnswer: "Virtual Thread siêu nhẹ do JVM lập lịch (tốn vài KB thay vì ~1MB stack), tự giải phóng carrier thread khi bị block trên `Socket.readLine()` nên Server viết code blocking đơn giản mà vẫn phục vụ hàng nghìn kết nối đồng thời.",
    fullAnswer: "Mô hình cổ điển 'mỗi Socket 1 Platform Thread' ánh xạ 1-1 với luồng hệ điều hành, nhanh chóng cạn bộ nhớ và chi phí context-switch khi có hàng nghìn kết nối nhàn rỗi chờ đọc `readLine()`. Virtual Thread của Java 21 được JVM quản lý trên một nhóm nhỏ carrier threads: ngay khi một Peer chờ dữ liệu mạng (`readLine()` hay `changes.take()`), JVM tự unmount Virtual Thread đó để carrier thread phục vụ Peer khác. Nhờ vậy `AuctionServer` giữ mã nguồn đồng bộ cực kỳ dễ đọc, dễ debug mà không cần phức tạp như Netty/NIO selector.",
    explanation: "Điểm sáng công nghệ Java 21 hiện đại trong đồ án.",
    followUp: "Hiện tượng 'Virtual Thread Pinning' xảy ra khi nào (liên quan đến `synchronized` + I/O) và Java 24/25 đã cải thiện gì?"
  },
  {
    id: "O-TU-07", member: "tu", category: "java", priority: "S", slide: 12,
    sourceRef: "src/Client/network/AuctionClient.java — ConcurrentHashMap & AtomicLong",
    question: "Tại sao `AuctionClient` dùng `AtomicLong` và `ConcurrentHashMap` thay vì `long next++` và `HashMap` thường?",
    shortAnswer: "`long++` không nguyên tử (2 luồng có thể nhận trùng 1 ID làm ghi đè Future của nhau); `HashMap` không thread-safe khi 1 luồng ghi (`call`) và 1 luồng xóa (`reader`) đồng thời.",
    fullAnswer: "`next++` gồm 3 bước đọc-cộng-ghi, nếu 2 luồng gọi `call()` cùng lúc có thể sinh cùng một `id`, khiến request sau ghi đè `CompletableFuture` của request trước trong map và làm request trước treo tới timeout. `AtomicLong.incrementAndGet()` dùng chỉ thị CPU CAS (Compare-And-Swap) bảo đảm mỗi lời gọi luôn nhận một ID dương duy nhất. `ConcurrentHashMap` cho phép luồng gửi `put()`, luồng đọc `remove()` và luồng ngắt kết nối duyệt `values()` an toàn mà không ném `ConcurrentModificationException` hay làm hỏng cấu trúc cây/bucket bên trong.",
    explanation: "Gắn thẳng cấu trúc `java.util.concurrent` với hậu quả thực tế nếu dùng sai.",
    followUp: "Phương thức `pending.remove(reply.id())` vừa lấy giá trị vừa xóa nguyên tử có lợi ích gì so với gọi `get()` rồi mới `remove()`?"
  },
  {
    id: "O-TU-08", member: "tu", category: "java", priority: "S", slide: 12,
    sourceRef: "src/Server/network/AuctionServer.java — number()",
    question: "Tại sao `AuctionServer.number()` dùng `getAsBigDecimal().longValueExact()` thay vì `getAsLong()` của Gson?",
    shortAnswer: "`getAsLong()` của Gson âm thầm cắt bỏ phần thập phân (ví dụ `100.99` thành `100`) và ép kiểu chuỗi `\"100\"`; còn `BigDecimal.longValueExact()` từ chối thẳng cả số thập phân lẫn số tràn khỏi `long`!",
    fullAnswer: "Gson thiết kế `getAsLong()` khá dễ dãi: nó chấp nhận cả chuỗi `\"500\"`, ép số thực `500.99` thành `500`, và tràn số im lặng ở biên lớn. Trong hệ thống đấu giá tiền thật/ảo, chấp nhận số thực bị cắt cụt là lỗ hổng toàn vẹn dữ liệu. `AuctionServer.number()` kiểm tra `el.isJsonPrimitive() && el.getAsJsonPrimitive().isNumber()` trước để chặn chuỗi, rồi gọi `getAsBigDecimal().longValueExact()` — phương thức này ném `ArithmeticException` ngay nếu có phần thập phân khác 0 hoặc vượt phạm vi `[-2^63, 2^63 - 1]`.",
    explanation: "Chi tiết kỹ thuật sắc bén chứng minh mức độ phòng thủ lớp biên của phần P4.",
    followUp: "Nếu Client gửi `100.0` (số thập phân bằng 0) hoặc `1e3` (ký hiệu khoa học) thì `BigDecimal.longValueExact()` trả về gì?"
  },
  {
    id: "O-TU-09", member: "tu", category: "java", priority: "S", slide: 13,
    sourceRef: "src/Server/MainServer.java — FileChannel.tryLock()",
    question: "Tại sao `MainServer.java` dùng `FileChannel.tryLock()` thay vì tự tạo một file cờ `server.lock` rồi xóa khi tắt?",
    shortAnswer: "File cờ bình thường sẽ kẹt vĩnh viễn nếu Server bị sập nguồn hoặc kill -9 (không kịp xóa file); còn `FileLock` do hạt nhân hệ điều hành quản lý và tự động giải phóng ngay khi tiến trình chết!",
    fullAnswer: "Nếu dùng file cờ thủ công, khi máy tắt đột ngột hay bấm End Task trong Task Manager, file `.lock` nằm lì trên ổ đĩa khiến lần sau mở Server báo nhầm là đã có bản khác đang chạy. `FileChannel.tryLock()` yêu cầu hệ điều hành cấp khóa độc quyền ở mức OS kernel; nếu mở bản thứ 2 trên cùng `auction.db`, `tryLock()` lập tức trả về `null` và thoát gọn; còn nếu bản đầu tiên bị kill đột ngột, hệ điều hành thu hồi descriptor và giải phóng khóa tự động.",
    explanation: "Hiểu rõ sự khác biệt giữa tài nguyên do OS quản lý và file thông thường.",
    followUp: "Nếu chạy 2 tiến trình `MainServer` trỏ tới 2 file SQLite KHÁC nhau và 2 cổng TCP khác nhau trên cùng 1 máy thì `FileChannel.tryLock()` có cho phép không?"
  },
  {
    id: "O-TU-10", member: "tu", category: "java", priority: "S", slide: 13,
    sourceRef: "src/Server/repository/AuctionStore.java — PreparedStatement & try-with-resources",
    question: "Tại sao mọi câu truy vấn trong `AuctionStore.java` đều dùng `PreparedStatement` với dấu `?` và bọc trong `try-with-resources`?",
    shortAnswer: "`PreparedStatement` tách mã lệnh SQL khỏi dữ liệu tham số để chống tuyệt đối SQL Injection, còn `try-with-resources` đảm bảo đóng `Statement`/`ResultSet` ngay cả khi có ngoại lệ, tránh rò rỉ cursor và khóa SQLite.",
    fullAnswer: "1) **Bảo mật**: Nếu nối chuỗi SQL như `\"WHERE name='\" + user + \"'\"`, kẻ xấu nhập `admin' --` có thể xuyên thủng xác thực hoặc xóa bảng. Với `PreparedStatement` (`?`), SQLite chỉ coi tham số là giá trị thuần túy, không bao giờ thực thi như lệnh SQL. 2) **Quản lý tài nguyên**: `PreparedStatement` và `ResultSet` giữ tài nguyên native của driver SQLite; nếu quên đóng khi có `SQLException`, kết nối có thể bị khóa (`SQLITE_BUSY`) hoặc rò rỉ bộ nhớ. `try-with-resources` tự gọi `.close()` ngược thứ tự khai báo ngay cả khi ném lỗi.",
    explanation: "Hai nguyên tắc bất di bất dịch của JDBC trong Java.",
    followUp: "Còn lý do nào khiến `AuctionStore` đặt từ khóa `synchronized` trên các phương thức thao tác với 1 `Connection db` dùng chung không?"
  },
  {
    id: "O-TU-11", member: "tu", category: "predict", priority: "S", slide: 12,
    sourceRef: "src/Client/network/AuctionClient.java — close()",
    question: "Dự đoán hành vi: Client đang gọi `bid()` (đợi tối đa 10 giây) thì dây mạng bị rút phăng / Server bị tắt đột ngột ở giây thứ 1. Luồng gọi `bid()` phải đợi hết 9 giây còn lại hay kết thúc ngay?",
    shortAnswer: "Kết thúc NGAY LẬP TỨC với `IOException(\"Mất kết nối máy chủ.\")`! Vì luồng đọc Virtual Thread gặp EOF/`IOException`, chạy vào `finally` và gọi `completeExceptionally` cho toàn bộ `pending`.",
    fullAnswer: "Khi Server tắt hoặc TCP bị reset, lời gọi `in.readLine()` trong luồng đọc nền trả về `null` (EOF) hoặc ném `IOException`. Vòng lặp thoát ra và lập tức chạy khối `finally`: gọi `close()`, duyệt `pending.values().forEach(f -> f.completeExceptionally(new IOException(...)))` và gọi `onDisconnect.run()`. Nhờ đó `future.get(10, SECONDS)` được đánh thức tức thì ở giây thứ 1 mà không bắt người dùng chờ vô ích 9 giây còn lại!",
    explanation: "Phản hồi đứt kết nối tức thì là trải nghiệm cực quan trọng của ứng dụng real-time.",
    followUp: "Còn trường hợp mạng bị 'treo im lặng' (half-open TCP, mất Wi-Fi không có gói FIN/RST) thì điều gì giúp Client không bị treo mãi mãi?"
  },
  {
    id: "O-TU-12", member: "tu", category: "predict", priority: "S", slide: 12,
    sourceRef: "src/Server/network/AuctionServer.java — dispatch(\"list\")",
    question: "Dự đoán hành vi: Seller A tạo một phiên mới khi Server bật `requireListingApproval = true` (trạng thái `PENDING`). Ai trong 3 người: Seller A, Seller B và Admin sẽ thấy phiên này khi gọi lệnh `list`?",
    shortAnswer: "Seller A (chủ phiên) và Admin THẤY; còn Seller B và mọi Bidder KHÔNG THẤY cho đến khi Admin gọi `approve()`.",
    fullAnswer: "Trong `AuctionServer.java` dòng 209–213, lệnh `list` lọc `a.status() != Status.PENDING || user.role() == User.Role.ADMIN || a.seller().equals(user.id())`. Việc lọc trực tiếp ở Server đảm bảo kể cả khi ai đó tự viết Client tùy chỉnh gửi lệnh `list` qua TCP, họ cũng không thể xem trộm các bài đăng chưa được kiểm duyệt của người bán khác.",
    explanation: "Kiểm tra phân quyền dữ liệu ngay ở tầng mạng Server.",
    followUp: "Nếu một Bidder đoán được `lotId` của phiên `PENDING` đó rồi gửi thẳng lệnh `bid` kèm `lotId` lên Server thì sao?"
  },
  {
    id: "O-TU-13", member: "tu", category: "predict", priority: "S", slide: 12,
    sourceRef: "src/Server/network/AuctionServer.java — password & revokeOthers",
    question: "Dự đoán hành vi: An đang đăng nhập đồng thời trên 2 máy tính P1 và P2. Trên máy P1, An đổi mật khẩu thành công. Chuyện gì xảy ra với máy P1 và máy P2?",
    shortAnswer: "Máy P1 VẪN hoạt động bình thường; máy P2 bị `revokeOthers(\"an\")` xóa `peer.user = null` và đóng Socket ngay lập tức, buộc P2 phải đăng nhập lại bằng mật khẩu mới!",
    fullAnswer: "Lệnh `password` lấy `sessions.writeLock()`, chờ mọi lệnh đang chạy trên P2 hoàn tất, cập nhật muối + băm mật khẩu mới qua `UserService.changePassword()`, rồi gọi `revokeOthers(user.id())`. Vòng lặp tìm tất cả `peer` thỏa `peer != this && peer.user.id().equals(\"an\")` (chính là P2, bỏ qua P1), gán `peer.user = null` và đóng `peer.socket`. Nhờ đó nếu thiết bị P2 bị mất cắp hoặc quên đăng xuất ở máy công cộng, kẻ lạ bị đá văng tức thì!",
    explanation: "Một chi tiết bảo mật phiên thực chiến rất ấn tượng của phần P4.",
    followUp: "Còn lệnh nào khác ngoài `password` cũng gọi `revokeOthers()` và lấy `writeLock()`?"
  },
  {
    id: "O-TU-14", member: "tu", category: "predict", priority: "A", slide: 13,
    sourceRef: "src/Server/repository/AuctionStore.java — removeWithAudit()",
    question: "Dự đoán hành vi: Phiên L1 đang có 1 ảnh trong bảng `photo`, 3 người theo dõi trong `watching`, 15 tin nhắn trong `lot_chat`. Admin xóa L1 bằng `removeWithAudit()`. Số dòng còn lại ở 4 bảng `photo`, `watching`, `lot_chat`, `audit_log` thay đổi thế nào?",
    shortAnswer: "Tất cả dữ liệu của L1 ở `photo`, `watching`, `lot_chat` bị xóa sạch về `0` nhờ `ON DELETE CASCADE` (vì đã bật `PRAGMA foreign_keys=ON`), còn `audit_log` TĂNG THÊM 1 dòng lưu vĩnh viễn ảnh chụp phiên đã xóa!",
    fullAnswer: "`removeWithAudit()` chạy trong 1 transaction: ghi 1 dòng ảnh chụp (snapshot tên, giá cuối, số bid, trạng thái cũ, người xóa) vào `audit_log` rồi `DELETE FROM lot WHERE id = ?`. Nhờ `PRAGMA foreign_keys=ON`, SQLite tự kích hoạt `ON DELETE CASCADE` dọn sạch `photo`, `watching`, `lot_chat` không để lại dữ liệu mồ côi. Riêng `audit_log` cố tình KHÔNG gắn khóa ngoại tới `lot` để dấu vết kiểm toán còn mãi kể cả sau khi phiên đã bị xóa.",
    explanation: "Thể hiện sự hiểu sâu về thiết kế quan hệ khóa ngoại và nhật ký kiểm toán.",
    followUp: "Điều gì xảy ra nếu lập trình viên quên dòng `PRAGMA foreign_keys=ON` khi khởi tạo `AuctionStore`?"
  },
  {
    id: "O-TU-15", member: "tu", category: "debug", priority: "S", slide: 12,
    sourceRef: "src/Shared/protocol/Wire.java — send()",
    question: "Lỗi thực tế: Khi 50 người đấu giá sôi nổi, Client thỉnh thoảng bị văng mất kết nối do `JsonSyntaxException` (dòng JSON bị dính 2 gói thành `{\"id\":0...}{\"id\":4...}`). Nguyên nhân và cách sửa?",
    shortAnswer: "Thiếu `synchronized (writer)` trong `Wire.send()` khiến luồng phản hồi và luồng push ảo ghi đan xen vào cùng một `BufferedWriter`; cần bọc `write + newLine + flush` trong `synchronized (writer)`.",
    fullAnswer: "Trên `AuctionServer`, mỗi kết nối `Peer` có 2 luồng cùng dùng chung biến `BufferedWriter output`: luồng đọc-xử-lý gửi `Reply(id>0)` và luồng push ảo gửi `Reply(id=0)`. Nếu không có `synchronized (writer)`, hai luồng xen ngang nhau giữa `write(line)` và `newLine()`, tạo ra một dòng chứa hai chuỗi JSON dính liền hoặc đan chéo khiến Gson ở Client ném `JsonSyntaxException` và ngắt luôn phiên!",
    explanation: "Lỗi race condition trên Socket output stream rất hay gặp ngoài thực tế.",
    followUp: "Bên phía Client (`AuctionClient`), tại sao `Wire.send(out, ...)` cũng cần `synchronized (writer)` dù chỉ có 1 luồng đọc?"
  },
  {
    id: "O-TU-16", member: "tu", category: "debug", priority: "S", slide: 12,
    sourceRef: "src/Client/network/AuctionClient.java — call()",
    question: "Lỗi thực tế: Trong `AuctionClient.call()`, sau 1 tuần chạy liên tục có mạng chập chờn, RAM của Client tăng dần đều (Memory Leak). Kiểm tra thấy `pending` chứa hàng nghìn phần tử cũ. Nguyên nhân và cách sửa?",
    shortAnswer: "Quên khối `finally { pending.remove(id); }` trong `call()` khiến mọi yêu cầu bị `TimeoutException` hoặc lỗi `Wire.send()` không bao giờ được xóa khỏi `ConcurrentHashMap pending`!",
    fullAnswer: "Bình thường `pending.remove(id)` được luồng đọc gọi khi nhận được `Reply`. Nhưng nếu gói tin bị mất hoặc server chậm quá 10 giây gây `TimeoutException`, hoặc `Wire.send` ném `IOException` trước khi gửi xong, luồng đọc sẽ không bao giờ nhận được `Reply` tương ứng. Nếu không đặt `pending.remove(id)` trong khối `finally` của `call()`, các đối tượng `CompletableFuture` tồn tại mãi mãi trong `pending` gây rò rỉ bộ nhớ.",
    explanation: "Nhấn mạnh tầm quan trọng của cleanup tất định trong khối `finally`.",
    followUp: "Nếu một request bị timeout ở giây thứ 10 và `finally` đã xóa nó khỏi `pending`, đến giây thứ 12 phản hồi trễ mới từ Server bay về thì luồng đọc của `AuctionClient` xử lý thế nào?"
  },
  {
    id: "O-TU-17", member: "tu", category: "debug", priority: "S", slide: 13,
    sourceRef: "src/Server/repository/AuctionStore.java — pay()",
    question: "Lỗi thực tế: Trong `AuctionStore.pay()`, sau một lần lỗi ghi DB và `rollback()`, mọi câu lệnh `INSERT`/`UPDATE` tiếp theo ở các phiên khác không còn được lưu vào đĩa khi tắt Server! Nguyên nhân do đâu?",
    shortAnswer: "Quên khối `finally { db.setAutoCommit(true); }`! Kết nối SQLite vẫn bị kẹt ở chế độ `autoCommit = false` nên các câu lệnh lẻ về sau không bao giờ tự commit và mất sạch khi đóng kết nối!",
    fullAnswer: "JDBC `Connection` chỉ có một trạng thái `autoCommit` dùng chung cho toàn bộ `AuctionStore`. Khi `pay()` tắt `db.setAutoCommit(false)` để mở giao dịch thủ công, nếu xảy ra ngoại lệ và khối `catch` chỉ gọi `db.rollback()` mà không đặt `db.setAutoCommit(true)` trong `finally`, toàn bộ các lệnh `save()`, `record()`, `addChat()` sau đó đều nằm lơ lửng trong một transaction chưa từng được `commit()` và biến mất khi Server thoát!",
    explanation: "Đây là lỗi JDBC thực chiến cực kỳ nguy hiểm và là câu hỏi vấn đáp xuất sắc.",
    followUp: "Tại sao `AuctionStore.pay()` kiểm tra `Math.addExact(balance(paid.seller()), paid.price())` ngay ĐẦU giao dịch trước khi `record()`?"
  },
  {
    id: "O-TU-18", member: "tu", category: "change", priority: "S", slide: 12,
    sourceRef: "src/Server/network/AuctionServer.java & AuctionClient.java",
    question: "Thay đổi nghiệp vụ: Giảng viên yêu cầu thêm cơ chế Heartbeat (Ping/Pong mỗi 15 giây) để phát hiện sớm kết nối TCP chết im lặng (half-open) khi người dùng rớt Wi-Fi.",
    shortAnswer: "Tận dụng ngay action `echo` sẵn có trên `AuctionServer` (hoặc thêm `ping`), đặt `ScheduledExecutorService` bên Client gửi định kỳ 15s (kèm `socket.setSoTimeout` phía Server); quá 2 nhịp không phản hồi thì chủ động `close()` để kích hoạt UI báo mất kết nối.",
    fullAnswer: "Khi dây Wi-Fi rút đột ngột không gửi TCP RST/FIN, `in.readLine()` có thể treo rất lâu không biết kết nối đã chết. Giải pháp: 1) Trên `AuctionServer`, đã có sẵn action `echo` nhẹ (không cần đăng nhập) và có thể đặt `socket.setSoTimeout(45_000)` để tự dọn các Peer chết im lặng không giải phóng tài nguyên. 2) Trên `AuctionClient`, dùng một lịch nhẹ gửi `ping`/`echo` mỗi 15 giây khi không có gói nào đến; nếu timeout 10 giây thì gọi `close()`, tự động fail mọi pending và gọi `onDisconnect` cho phép người dùng bấm kết nối lại.",
    explanation: "Đưa ra giải pháp thực dụng tận dụng hạ tầng hiện có mà không làm vỡ giao thức `Wire`.",
    followUp: "Nếu Client gửi Ping mỗi 15 giây, luồng đọc của Server có phải giữ `sessions.readLock()` suốt 15 giây đó không?"
  },
  {
    id: "O-TU-19", member: "tu", category: "change", priority: "S", slide: 12,
    sourceRef: "src/Server/network/AuctionServer.java",
    question: "Thay đổi nghiệp vụ: Muốn nâng cấp đường truyền TCP thuần lên mã hóa TLS (`SSLSocket`/`SSLServerSocket`) để bảo mật mật khẩu khi chạy qua mạng Internet công cộng (Pinggy/WAN). Cần đổi những lớp nào?",
    shortAnswer: "Chỉ cần thay `ServerSocket` bằng `SSLServerSocketFactory` trong `AuctionServer` và `new Socket()` bằng `SSLSocketFactory` trong `AuctionClient` (cùng keystore/truststore) — toàn bộ `Wire`, `AuctionManager`, `AuctionStore` và JavaFX UI KHÔNG phải sửa một dòng nào!",
    fullAnswer: "Vì kiến trúc 8SYSTEM tách lớp truyền tải (`Socket`) rất sạch với lớp giao thức (`Wire` nhận `Socket.getInputStream()/getOutputStream()`), việc bật TLS 1.3 cực kỳ gọn: 1) Nạp `SSLContext` từ tệp keystore PKCS12 (hoặc Let's Encrypt) ở `AuctionServer` để tạo `SSLServerSocket`; 2) Ở `AuctionClient`, dùng `SSLSocketFactory` tạo `SSLSocket` có xác minh hostname (`HTTPS` endpoint identification) chống MITM. Lớp `Wire`, `AuctionManager` và toàn bộ UI giữ nguyên 100%.",
    explanation: "Chứng minh tính tách rời (decoupling) giữa tầng vận chuyển (Transport) và tầng ứng dụng.",
    followUp: "Nếu đã dùng đường hầm Pinggy TCP (TCP passthrough), ai là bên kết thúc (terminate) TLS nếu nhóm bật `SSLSocket` ngay trên `AuctionServer`?"
  },
  {
    id: "O-TU-20", member: "tu", category: "change", priority: "A", slide: 13,
    sourceRef: "src/Server/repository/AuctionStore.java",
    question: "Thay đổi nghiệp vụ: Hệ thống muốn hỗ trợ sao lưu nóng (hot backup) tệp SQLite `auction.db` mỗi giờ trong lúc Server vẫn đang đấu giá mà không khóa sàn. Làm thế nào?",
    shortAnswer: "Dùng câu lệnh `VACUUM INTO 'backup_yyyyMMdd_HH.db'` ngay trong SQLite (nhờ đang bật chế độ `WAL`) thay vì copy tệp trực tiếp bằng hệ điều hành!",
    fullAnswer: "Copy trực tiếp tệp `auction.db` khi SQLite đang bật `WAL` cực kỳ nguy hiểm vì dữ liệu mới nằm trong tệp `auction.db-wal` và có thể tạo ra bản sao bị hỏng (corrupted database). Trong SQLite 3.27+, câu lệnh `VACUUM INTO ?` tạo ra một bản sao nguyên tử, nhất quán (consistent snapshot) và đã tối ưu dung lượng mà vẫn tôn trọng giao dịch đang chạy, chỉ cần chạy theo lịch trên `ScheduledExecutorService`.",
    explanation: "Kiến thức vận hành SQLite WAL cực kỳ thực tế.",
    followUp: "Vì sao chế độ `WAL` tạo ra thêm 2 tệp phụ `-wal` và `-shm` bên cạnh `auction.db`?"
  },

  // =========================================================================
  // KIẾN TRÚC CHUNG 8SYSTEM — 20 CÂU HỎI CHUNG CHO CẢ 4 THÀNH VIÊN
  // =========================================================================
  {
    id: "O-SHARED-01", member: "shared", category: "arch", priority: "S", slide: 4,
    sourceRef: "Kiến trúc tổng thể 3 tầng Client / Shared / Server",
    question: "Mô tả ngắn gọn kiến trúc tổng thể 3 gói (`Client`, `Shared`, `Server`) của 8SYSTEM và vai trò từng gói.",
    shortAnswer: "`Shared` chứa Model bất biến, `AuctionException` và giao thức `Wire`; `Server` là nguồn chân lý duy nhất (TCP + Nghiệp vụ + SQLite); `Client` là ứng dụng desktop JavaFX chỉ hiển thị và gửi lệnh.",
    fullAnswer: "8SYSTEM chia rạch ròi 3 gói mã nguồn: 1) `Shared`: các thực thể OOP (`Entity`/`User`/`Item`), `record` bất biến (`Auction`, `Wallet`, `BidTransaction`), `ProductPhoto`, `AuctionException` và khung giao thức `Wire` — dùng chung để đảm bảo Client và Server luôn khớp 100% cấu trúc JSON. 2) `Server`: `MainServer`, `AuctionServer` (TCP + Virtual Threads), `AuctionManager` (proxy bidding + escrow + lifecycle), `UserService`, `EmailOtpService`, `GoogleAuthService`, và `AuctionStore` (SQLite 10 bảng). 3) `Client`: JavaFX FXML/CSS, `RoomController`, `LoginController`, `AuctionClient`, `GoogleOAuthClientHelper`, `UpdateChecker`.",
    explanation: "Mọi thành viên đều phải trả lời trôi chảy bức tranh toàn cảnh 3 gói này trong 30 giây.",
    followUp: "Tại sao toàn bộ kiểm tra số dư, quyền Admin và tính giá đều phải đặt ở `Server` dù `Client` cũng có kiểm tra trên giao diện?"
  },
  {
    id: "O-SHARED-02", member: "shared", category: "arch", priority: "S", slide: 5,
    sourceRef: "End-to-End Request Flow (RoomController -> AuctionStore -> Push)",
    question: "Truy vết đầy đủ hành trình của 1 cú nhấp chuột 'Đặt giá' từ giao diện JavaFX của Người mua A cho đến khi màn hình của Người mua B cập nhật giá mới.",
    shortAnswer: "RoomController (FX Thread -> Virtual Thread) -> `AuctionClient.call(\"bid\")` -> `Wire.send` TCP JSON -> `AuctionServer` (`readLock`) -> `AuctionManager.bid()` (`synchronized` + `resolve` + Anti-snipe) -> `AuctionStore.save()` SQLite -> `notifyPeers()` đẩy `id=0` -> B nhận `onChange` -> `refresh()` cập nhật UI qua `Platform.runLater()`.",
    fullAnswer: "1) A bấm Đặt giá, `RoomController` kiểm định định dạng số tiền bằng `Display.parseAmount()`, tách sang Virtual Thread gọi `client.call(\"bid\", ...)`. 2) `AuctionClient` cấp `id` từ `AtomicLong`, lưu `CompletableFuture` vào `pending`, gửi 1 dòng JSON UTF-8 qua `Wire.send()`. 3) `AuctionServer` nhận trên Virtual Thread của Peer A, lấy `sessions.readLock()`, gọi `AuctionManager.bid()`. 4) `AuctionManager` khóa `synchronized`, gọi `tick()`, kiểm tra quyền/trạng thái/số dư khả dụng (`balance - held(A, lotId)`), thêm giao dịch và chạy `resolve()` (`PriorityQueue` + Anti-sniping). 5) `AuctionStore.save()` ghi nguyên tử xuống SQLite WAL. 6) `onChange` kích hoạt `notifyPeers()` đưa `true` vào `ArrayBlockingQueue(1)` của mọi Peer đang đăng nhập. 7) Luồng push của Peer B gửi gói `Reply(id=0)`. 8) `AuctionClient` của B gọi `onChange` -> `RoomController.refresh()` (coalesced) -> tải `list` mới và vẽ lại màn hình trên `Platform.runLater()`!",
    explanation: "Đây là câu hỏi tổng hợp quan trọng nhất cho buổi Tổng duyệt Ngày 7 — cả 4 thành viên đều cần thuộc đường đi này!",
    followUp: "Nếu ở bước 5 ghi SQLite gặp lỗi `SQLException`, bước 6 (`notifyPeers()`) có được chạy không?"
  },
  {
    id: "O-SHARED-03", member: "shared", category: "arch", priority: "S", slide: 4,
    sourceRef: "Client-Server Trust Boundary",
    question: "Tại sao Client KHÔNG gửi trực tiếp giá mới, thời gian đặt (`now`) hay số dư mới lên Server mà chỉ gửi `action`, `lotId`, `amount`?",
    shortAnswer: "Vì Client chạy trên máy người dùng có thể bị chỉnh sửa hoặc đổi đồng hồ hệ thống; Server là nguồn chân lý duy nhất (Single Source of Truth) tự quyết định thời gian `clock.millis()`, giá và số dư!",
    fullAnswer: "Nếu tin đồng hồ của Client, kẻ xấu chỉ cần lùi giờ Windows lại 1 tiếng để đặt giá vào phiên đã kết thúc hoặc né Anti-sniping. Nếu tin số dư gửi từ Client, họ có thể sửa JSON để tự cộng tiền. Do đó mọi quyết định nghiệp vụ, đồng hồ `Clock`, tiền ký quỹ và phân quyền vai trò đều tính toán độc quyền ở phía `Server`.",
    explanation: "Nguyên tắc vàng 'Never Trust the Client' trong hệ thống phân tán.",
    followUp: "Vậy kiểm tra trên Client (`Display.parseAmount`, xem trước số dư) có bị thừa không? Nó phục vụ mục đích gì?"
  },
  {
    id: "O-SHARED-04", member: "shared", category: "arch", priority: "S", slide: 3,
    sourceRef: "4 trụ cột OOP & 4 Design Patterns trong 8SYSTEM",
    question: "Kể tên 4 Design Pattern đang thực sự được sử dụng trong mã nguồn 8SYSTEM kèm vị trí class cụ thể.",
    shortAnswer: "1) Factory Pattern (`User.of`, `ItemFactory.create`); 2) Repository Pattern (`AuctionStore`); 3) Observer / Push-Pull Event (`onChange` + `notifyPeers` `id=0`); 4) Dependency Injection (`Clock`, `OtpSender`, `ServerConfig`).",
    fullAnswer: "Nhóm áp dụng mẫu thiết kế đúng nhu cầu chứ không nhồi nhét: 1) **Factory**: `User.of()` và `ItemFactory.create()` tập trung việc khởi tạo lớp con. 2) **Repository**: `AuctionStore` che giấu hoàn toàn JDBC/SQLite khỏi tầng nghiệp vụ `AuctionManager`. 3) **Observer / Pub-Sub**: `AuctionManager` chỉ nhận `Runnable onChange`, khi dữ liệu đổi thì bắn sự kiện về `AuctionServer.notifyPeers()` đẩy tới các Client mà không phụ thuộc lớp mạng! 4) **Dependency Injection**: tiêm `Clock` vào `AuctionManager` và `OtpSender` vào `EmailOtpService` giúp test đơn vị dễ dàng không cần ngủ chờ hay gửi email thật.",
    explanation: "Giảng viên rất thích nghe các Design Pattern gắn với đúng tên class thật trong repo.",
    followUp: "Nhờ truyền `Runnable onChange` thay vì truyền trực tiếp `AuctionServer` vào `AuctionManager`, nhóm đạt được lợi ích gì về kiến trúc?"
  },
  {
    id: "O-SHARED-05", member: "shared", category: "arch", priority: "S", slide: 5,
    sourceRef: "Server-side 4 lớp bảo vệ đồng bộ",
    question: "Trong toàn bộ hệ thống 8SYSTEM có những cơ chế đồng bộ đa luồng (Concurrency) nào đang phối hợp với nhau?",
    shortAnswer: "5 lớp: 1) `AuctionServer.sessions` (`ReentrantReadWriteLock(true)`); 2) `AuctionManager` (`synchronized`); 3) `AuctionStore` (`synchronized` + SQLite `WAL`/`busy_timeout`); 4) `Wire.send` (`synchronized(writer)`); 5) `AuctionClient` (`AtomicLong` + `ConcurrentHashMap`) & `RoomController` (`Platform.runLater` + coalescing).",
    fullAnswer: "Mỗi tầng giải quyết một bài toán đồng bộ riêng: tầng phiên mạng dùng `ReentrantReadWriteLock(true)` cho lệnh thường song song và thu hồi phiên nguyên tử; tầng nghiệp vụ `AuctionManager` dùng `synchronized` đảm bảo chống double-spending liên phiên; tầng khung truyền dùng `synchronized(writer)` chống trộn dòng JSON; tầng giao tiếp Client dùng `AtomicLong` + `ConcurrentHashMap` ghép kênh đa luồng; và tầng UI JavaFX dùng `Platform.runLater()` cùng cờ `loading/again` chống đua vẽ giao diện.",
    explanation: "Nắm bức tranh 5 lớp đồng bộ giúp cả nhóm trả lời chéo cực kỳ tự tin.",
    followUp: "Giữa `sessions.readLock()` ở `AuctionServer` và `synchronized` ở `AuctionManager`, khóa nào lấy trước, khóa nào lấy sau? Có nguy cơ deadlock không?"
  },
  {
    id: "O-SHARED-06", member: "shared", category: "arch", priority: "S", slide: 11,
    sourceRef: "Wallet, Escrow & ACID Settlement",
    question: "Giải thích sự khác nhau giữa `balance`, `held` và `available` trên ví 8SYSTEM trong suốt vòng đời một phiên đấu giá từ lúc đặt giá đến lúc thanh toán.",
    shortAnswer: "Lúc đặt giá: `balance` không đổi, `held` tăng, `available` giảm; lúc bị vượt giá: `held` tự giảm, `available` tự tăng; lúc thanh toán `PAID`: `balance` trừ thật, `held` về 0, `available` giữ nguyên!",
    fullAnswer: "Ví dụ An có `balance = 1.000k`, `held = 0`, `available = 1.000k`. 1) An đặt `300k` và dẫn đầu: `balance = 1.000k`, `held = 300k`, `available = 700k`. 2) Phiên đóng `FINISHED` An thắng: vẫn `balance = 1.000k`, `held = 300k`, `available = 700k`. 3) An bấm Thanh toán (`PAID`): `AuctionStore.pay()` trừ `balance` còn `700k`, trạng thái sang `PAID` làm `held` về `0`, nên `available` vẫn là `700k`! Không bao giờ có trạng thái trung gian mất tiền hay thừa tiền.",
    explanation: "Ví dụ số cụ thể 1.000k -> 300k cực dễ hiểu và thuyết phục giảng viên ngay lập tức.",
    followUp: "Nếu ở bước 2 (đã `FINISHED`) Admin hủy phiên thay vì An thanh toán thì 3 con số đó đổi thành gì?"
  },
  {
    id: "O-SHARED-07", member: "shared", category: "arch", priority: "S", slide: 10,
    sourceRef: "Auction.Status 7 trạng thái",
    question: "Liệt kê đủ 7 trạng thái của một phiên đấu giá (`Auction.Status`) và nêu các chuyển đổi hợp lệ giữa chúng.",
    shortAnswer: "`PENDING` (chờ duyệt) -> `OPEN` (đã duyệt, chưa tới giờ) -> `RUNNING` (đang đấu) <-> `PAUSED` (tạm dừng) -> `FINISHED` (đóng, chờ thanh toán) -> `PAID` (đã thanh toán); mọi trạng thái chưa `PAID` có thể sang `CANCELED`, và `CANCELED` có thể `reopen` về `OPEN`/`RUNNING`.",
    fullAnswer: "7 trạng thái trong `Auction.Status`: `PENDING`, `OPEN`, `RUNNING`, `PAUSED`, `FINISHED`, `PAID`, `CANCELED`. Trong đó `PAID` là trạng thái kết thúc vĩnh viễn (không sửa, không hủy, không xóa để bảo toàn đối soát tài chính). Chỉ phiên `RUNNING` mới nhận `bid`, `autoBid` và `sendChat`. `tick()` chỉ tự động đẩy `OPEN -> RUNNING -> FINISHED`, không bao giờ tự chạm vào `PENDING` hay `PAUSED`.",
    explanation: "Cả 4 thành viên đều cần nắm thuộc lòng sơ đồ trạng thái này để không trả lời lệch nhau.",
    followUp: "Trạng thái nào trong 7 trạng thái này vẫn giữ tiền ký quỹ (`held > 0`)?"
  },
  {
    id: "O-SHARED-08", member: "shared", category: "arch", priority: "S", slide: 8,
    sourceRef: "RBAC 3 vai trò: BIDDER, SELLER, ADMIN",
    question: "So sánh quyền hạn của 3 vai trò `BIDDER`, `SELLER`, `ADMIN` và quy tắc chuyển đổi vai trò `switchRole`.",
    shortAnswer: "`BIDDER` đặt giá/autoBid/thanh toán; `SELLER` đăng/sửa/xóa phiên; `ADMIN` duyệt/tạm dừng/tiếp tục/đóng sớm/hủy/gỡ hủy/khóa tài khoản/xem audit. `BIDDER` và `SELLER` được đổi qua lại khi `held == 0` và không còn phiên mở; `ADMIN` không được đổi.",
    fullAnswer: "Phân quyền RBAC được ép chặt trên `AuctionServer` và `AuctionManager`: Người mua đặt giá và thanh toán phiên mình thắng; Người bán tạo, sửa (khi chưa có bid) và xóa phiên của mình; Quản trị viên kiểm soát vòng đời mọi phiên, khóa tài khoản vi phạm và theo dõi bảng `audit_log`. Người mua và Người bán có thể linh hoạt gọi `switchRole` đổi vai trò với điều kiện an toàn: không còn tiền giữ ký quỹ (`held == 0`) và (nếu là Seller) không còn phiên nào đang ở `PENDING`/`OPEN`/`RUNNING`/`PAUSED`. Không ai có thể tự nâng quyền lên `ADMIN`.",
    explanation: "Tóm tắt gọn toàn bộ ma trận phân quyền của hệ thống.",
    followUp: "Tài khoản `ADMIN` có được tự vào đặt giá sản phẩm như một `BIDDER` không?"
  },
  {
    id: "O-SHARED-09", member: "shared", category: "arch", priority: "S", slide: 13,
    sourceRef: "SQLite vs MySQL/PostgreSQL",
    question: "Tại sao nhóm chọn SQLite (chế độ WAL) làm cơ sở dữ liệu thay vì MySQL hoặc PostgreSQL?",
    shortAnswer: "SQLite nhúng trực tiếp trong 1 tệp `.db` không cần cài đặt máy chủ CSDL rời, đáp ứng đủ ACID + khóa ngoại + chỉ mục + WAL đọc/ghi nhanh cho quy mô đồ án desktop, giúp đóng gói và chạy demo/CI cực gọn.",
    fullAnswer: "Với kiến trúc 1 `AuctionServer` trung tâm và yêu cầu dễ triển khai/chấm bài trên máy giảng viên cũng như GitHub Actions CI, SQLite là lựa chọn tối ưu: không cần cấu hình dịch vụ MySQL bên ngoài, vẫn hỗ trợ đầy đủ giao dịch ACID, `PRAGMA foreign_keys=ON`, `journal_mode=WAL` và chỉ mục B-Tree (`due` trên `next_change`). Nhờ cô lập toàn bộ câu lệnh SQL trong lớp Repository `AuctionStore`, nếu sau này cần mở rộng đa nút server thì chỉ cần viết một triển khai `AuctionStore` mới cho PostgreSQL mà không đụng tới `AuctionManager` hay Client.",
    explanation: "Trả lời có so sánh đánh đổi kỹ thuật (trade-off) rõ ràng thay vì chọn theo cảm tính.",
    followUp: "Giới hạn lớn nhất của SQLite khi muốn nâng cấp chạy nhiều máy chủ `AuctionServer` song song sau Load Balancer là gì?"
  },
  {
    id: "O-SHARED-10", member: "shared", category: "arch", priority: "A", slide: 12,
    sourceRef: "TCP Socket thuần vs HTTP REST / WebSocket",
    question: "Tại sao nhóm chọn giao thức TCP Socket thuần + JSON-per-line thay vì dùng Spring Boot REST API hay WebSocket?",
    shortAnswer: "TCP Socket thuần đáp ứng trực tiếp trọng tâm lập trình mạng Java thuần của học phần LTNC, nhẹ không phụ thuộc framework nặng, hỗ trợ đẩy sự kiện hai chiều (full-duplex) tự nhiên qua cùng 1 kết nối.",
    fullAnswer: "REST/HTTP thuần phải polling liên tục để cập nhật giá mới; WebSocket thì đòi hỏi thêm thư viện bắt tay HTTP Upgrade phức tạp. Với TCP Socket + NDJSON (`Wire`) + Java 21 Virtual Threads, nhóm làm chủ 100% từng byte truyền đi, tự thiết kế cơ chế ghép kênh theo `id`, đẩy sự kiện `id=0` tức thì hai chiều, và gói gọn toàn bộ bộ thư viện phụ thuộc ở mức tối thiểu (chỉ JavaFX, Gson, SQLite JDBC, Jakarta Mail).",
    explanation: "Thể hiện sự làm chủ công nghệ lõi thay vì phụ thuộc 'hộp đen' framework.",
    followUp: "Nếu sau này muốn làm thêm phiên bản Web chạy trên trình duyệt Chrome kết nối vào `AuctionServer` này thì cần bổ sung tầng gì?"
  },
  {
    id: "O-SHARED-11", member: "shared", category: "arch", priority: "A", slide: 15,
    sourceRef: "Pinggy TCP Tunnel & Dynamic endpoint.json",
    question: "Giải thích cách 8SYSTEM cho phép người dùng ở mạng Internet khác nhau (Wi-Fi/4G khác nhau) kết nối vào máy chủ đặt tại máy cá nhân mà không cần IP tĩnh hay mở port router.",
    shortAnswer: "Server mở đường hầm TCP ngược qua Pinggy nhận địa chỉ `host:port` công khai, tự cập nhật tệp `endpoint.json` trên GitHub Pages (HTTPS); Client lúc khởi động tải `endpoint.json` qua HTTPS để tự trỏ tới đúng địa chỉ mới nhất.",
    fullAnswer: "Máy cá nhân đứng sau NAT/CGNAT không có IP công khai cố định. Nhóm dùng Pinggy TCP tunnel chuyển tiếp cổng TCP 5050 nội bộ ra Internet. Vì mỗi lần bật lại đường hầm miễn phí địa chỉ cổng có thể đổi, kịch bản khởi động đẩy cặp `{\"host\":..., \"port\":...}` lên GitHub Pages qua HTTPS. Khi người dùng mở ứng dụng `.exe` đã cài, `ClientConfig.fetchRemoteEndpoint()` tải tệp JSON này qua HTTPS, kiểm tra regex hostname + dải cổng 1..65535 rồi tự điền địa chỉ kết nối — người dùng không cần biết kỹ thuật hay cài lại phần mềm!",
    explanation: "Điểm thực tế cực kỳ thuyết phục chứng minh sản phẩm chạy được ngoài môi trường localhost.",
    followUp: "Nếu người dùng đang ngoại tuyến hoặc GitHub Pages bị lỗi khi mở ứng dụng thì `ClientConfig` xử lý thế nào?"
  },
  {
    id: "O-SHARED-12", member: "shared", category: "arch", priority: "A", slide: 15,
    sourceRef: "jpackage + Inno Setup + UpdateChecker",
    question: "Quy trình đóng gói ứng dụng thành bộ cài `.exe` cho Windows và tự động cập nhật trong 8SYSTEM diễn ra như thế nào?",
    shortAnswer: "`mvn package` -> `jpackage` đóng gói kèm runtime Java riêng (không bắt người dùng cài JDK!) -> Inno Setup tạo trình cài `8System-Setup.exe` + tệp `.sha256` đăng lên GitHub Releases -> `UpdateChecker` kiểm SemVer + kiểm SHA-256 + cài đè đúng `/DIR=`.",
    fullAnswer: "1) Maven biên dịch và gom dependencies; 2) `jpackage` cắt gọn JRE vừa đủ (kèm JavaFX modules) thành ảnh ứng dụng độc lập để máy Windows trắng chưa cài Java vẫn chạy ngay; 3) Inno Setup đóng thành bộ cài chuẩn Windows kèm lối tắt và cơ chế ghi đè phiên bản cũ; 4) Bộ cài + mã băm SHA-256 được phát hành trên GitHub Releases; 5) Ứng dụng khi mở gọi `UpdateChecker` kiểm tra bản mới nhất (bỏ qua các bản trung gian), tải về, xác thực SHA-256 rồi chạy trình cài im lặng `/SILENT /DIR=...`.",
    explanation: "Khẳng định mức độ hoàn thiện thương mại của nhóm 8.",
    followUp: "Tại sao phải dùng `jpackage` đóng gói kèm runtime thay vì chỉ gửi file `.jar` cho người dùng?"
  },
  {
    id: "O-SHARED-13", member: "shared", category: "arch", priority: "A", slide: 13,
    sourceRef: "EmailOtpService + GoogleAuthService + UserService",
    question: "Tổng hợp các lớp bảo mật đang được triển khai xuyên suốt 8SYSTEM từ đăng ký, đăng nhập đến giao dịch.",
    shortAnswer: "PBKDF2 210k + salt 16B + `MessageDigest.isEqual`; Email OTP SHA-256 + cooldown/rate-limit/single-use; Google OAuth PKCE S256 + `state`; chống lộ lỗi SQL; `Strict` JSON parsing (`BigDecimal.longValueExact`); kiểm Magic Bytes ảnh; SHA-256 bộ cập nhật.",
    fullAnswer: "8SYSTEM áp dụng bảo mật nhiều lớp: (1) Mật khẩu băm PBKDF2WithHmacSHA256 210.000 vòng + muối 16 byte, chặn mật khẩu > 128 ký tự chống DoS, ẩn tài khoản bị khóa khi sai mật khẩu; (2) Đăng ký xác minh Email OTP băm SHA-256 có giới hạn tần suất và số lần sai; (3) Đăng nhập Google chuẩn PKCE S256 loopback không lộ client secret; (4) Thu hồi phiên thiết bị cũ ngay khi đổi mật khẩu hoặc khóa tài khoản (`writeLock` + `revokeOthers`); (5) PreparedStatement chống SQLi, ẩn `SQLException`, kiểm Magic Bytes ảnh và xác thực SHA-256 gói cập nhật.",
    explanation: "Một câu trả lời tổng hợp cực đắt giá khi giảng viên hỏi 'Hệ thống em có chú trọng bảo mật không?'.",
    followUp: "Trong những lớp bảo mật đó, điểm nào hiện tại còn là giới hạn nếu đưa lên môi trường sản xuất quy mô lớn?"
  },
  {
    id: "O-SHARED-14", member: "shared", category: "arch", priority: "A", slide: 14,
    sourceRef: "Maven pom.xml & 4 bộ JUnit Test",
    question: "28 bài kiểm thử tự động của nhóm bao phủ những nhóm chức năng nào và chạy như thế nào?",
    shortAnswer: "Chạy bằng lệnh `mvn test`: 17 test nghiệp vụ (`AuctionManagerTest`), 6 test mạng/SQLite (`NetworkTest`), 3 test xác thực thật (`RealAuthTest`), và 2 test giao diện FXML (`ViewTest`).",
    fullAnswer: "`AuctionManagerTest` kiểm tra đặt giá, proxy bidding nhảy giá, hòa trần, Anti-sniping, ký quỹ đa phiên, nạp rút idempotent UUID, duyệt/tạm dừng/gỡ hủy/đóng sớm/thanh toán. `NetworkTest` khởi chạy `AuctionServer` thật trên loopback cổng `0`, kiểm tra giao thức `Wire`, đẩy sự kiện `id=0`, khóa tài khoản thu hồi socket, lọc `PENDING`, từ chối JSON sai kiểu. `RealAuthTest` kiểm thử PBKDF2, OTP (cooldown, hết hạn, sai 5 lần, single-use) và liên kết OAuth. `ViewTest` kiểm nạp thành công `Login.fxml` và `Room.fxml` trên JavaFX.",
    explanation: "Nhớ chính xác con số thực tế (17 + 6 + 3 + 2 = 28) khớp với mã nguồn và slide 14.",
    followUp: "Làm sao các bài test không làm bẩn tệp cơ sở dữ liệu thật `auction.db` của ứng dụng?"
  },
  {
    id: "O-SHARED-15", member: "shared", category: "arch", priority: "A", slide: 12,
    sourceRef: "Audit Log & Chat Room",
    question: "Bảng `audit_log` ghi nhận những hành động nào và tại sao mọi hành động quản trị đều phải có dấu vết kiểm toán?",
    shortAnswer: "`audit_log` ghi nhận `APPROVE`, `PAUSE`, `RESUME`, `FINISH`, `CANCEL`, `REOPEN`, `DELETE` kèm tác nhân, vai trò, ảnh chụp phiên (tên, giá cuối, số bid, trạng thái cũ) và thời gian — phục vụ truy vết và chống chối bỏ.",
    fullAnswer: "Mọi thao tác can thiệp của Admin (và lệnh xóa phiên của Seller) đều gọi `store.addAudit(...)` (riêng xóa dùng giao dịch nguyên tử `removeWithAudit()`). Mỗi bản ghi lưu ảnh chụp đầy đủ tại thời điểm tác động (`prev_status`, `last_price`, `bid_count`) nên kể cả khi phiên đã bị xóa khỏi bảng `lot`, Quản trị viên vẫn đối chiếu được chính xác lịch sử tác động qua màn `AdminWorkspaceView` (tối đa 200 bản ghi gần nhất).",
    explanation: "Thể hiện tư duy vận hành hệ thống thực tế có khả năng truy vết (Accountability).",
    followUp: "Tại sao `audit_log` lưu nguyên `lot_name`, `seller`, `last_price` dưới dạng cột rời thay vì chỉ lưu `lot_id` rồi `JOIN` với bảng `lot`?"
  },
  {
    id: "O-SHARED-16", member: "shared", category: "arch", priority: "A", slide: 11,
    sourceRef: "Money representation: long vs double/BigDecimal",
    question: "Tại sao toàn bộ số tiền trong 8SYSTEM (giá khởi điểm, mức đặt, số dư ví) đều dùng kiểu `long` (đơn vị đồng VNĐ) thay vì `double`?",
    shortAnswer: "`double` biểu diễn nhị phân IEEE 754 gây sai số làm tròn (`0.1 + 0.2 != 0.3`) và mất độ chính xác trên $2^{53}$; `long` 64-bit biểu diễn chính xác tuyệt đối tới từng đồng VNĐ và tính toán cực nhanh.",
    fullAnswer: "Đồng Việt Nam là đơn vị nguyên không có xu lẻ; kiểu `long` biểu diễn chính xác đến $9.22 \\times 10^{18}$, dư sức chứa ngưỡng `MAX_PRICE = 999_999_999_999_999L` ($10^{15}-1$, tương đương gần 1 triệu tỷ VNĐ). Mọi phép cộng/trừ số dư không bao giờ sinh sai số làm tròn như `double`/`float`, lại tốn ít bộ nhớ và không tạo rác GC như `BigDecimal` — chỉ dùng `BigDecimal.longValueExact()` ở ranh giới JSON parser để từ chối số thập phân.",
    explanation: "Quyết định thiết kế kiểu dữ liệu tài chính rất chuẩn mực.",
    followUp: "Nếu sau này 8SYSTEM mở rộng sang đấu giá bằng USD có phần cent (`$12.50`), bạn sẽ lưu thế nào để vẫn giữ được ưu điểm của số nguyên?"
  },
  {
    id: "O-SHARED-17", member: "shared", category: "arch", priority: "B", slide: 13,
    sourceRef: "AuctionStore.java — lot_chat & AuctionServer sendChat",
    question: "Phòng chat trong mỗi phiên đấu giá (`sendChat`) hoạt động ra sao và có những giới hạn chống spam nào?",
    shortAnswer: "Chỉ mở khi phiên `RUNNING`, chỉ người đã đặt giá / chủ phiên / Admin mới được gửi tin; tin nhắn dài 1..400 ký tự, cấm ký tự điều khiển ISO trừ `\\n`, lưu vào `lot_chat` và tự xóa CASCADE khi xóa phiên.",
    fullAnswer: "Khi phiên đang `RUNNING`, người mua đã tham gia đặt giá (tránh khách lạ vào phá rối), người bán của phiên hoặc Admin được phép gửi tin nhắn. `AuctionServer` cắt khoảng trắng đầu cuối, kiểm độ dài `1..400`, lọc ký tự điều khiển ISO (cho phép xuống dòng `\\n`), lưu vào `lot_chat` (có chỉ mục `(lot, id)`) rồi gọi `notifyPeers()` cập nhật cho mọi người đang xem phiên. Khi truy vấn, `AuctionStore.chat()` lấy 200 tin gần nhất theo thứ tự thời gian tăng dần; khi phiên hết `RUNNING`, phòng chat tự chuyển sang chỉ đọc.",
    explanation: "Hiểu rõ chi tiết tính năng tương tác cộng đồng của 8SYSTEM.",
    followUp: "Tại sao chỉ cho phép người ĐÃ ĐẶT GIÁ trong phiên đó nhắn tin thay vì mọi tài khoản đã đăng nhập?"
  },
  {
    id: "O-SHARED-18", member: "shared", category: "arch", priority: "B", slide: 6,
    sourceRef: "Kiến trúc Demo / Khởi chạy nhanh (--demo)",
    question: "Chế độ `--demo` của `MainServer` hoạt động thế nào và giúp ích gì cho việc thuyết trình / kiểm thử?",
    shortAnswer: "Khởi tạo dữ liệu mẫu sẵn có (tài khoản `admin`, người bán, người mua có số dư ví, vài phiên đấu giá đủ trạng thái và danh mục) một cách idempotent để có thể demo đầy đủ mọi luồng ngay khi mở app.",
    fullAnswer: "Khi chạy `MainServer --demo`, máy chủ tự tạo dữ liệu mẫu tiêu chuẩn (nếu chưa có) gồm tài khoản quản trị, người bán, các người mua với số dư ví ban đầu và các phiên ở danh mục Điện tử, Nghệ thuật, Phương tiện. Điều này giúp hội đồng chấm bài hoặc thành viên mới chỉ cần 1 lệnh chạy là thử nghiệm được ngay đặt giá, đặt tự động, ví ký quỹ, chat, khóa tài khoản mà không phải tạo tay dữ liệu từ đầu.",
    explanation: "Rất thực dụng khi trình diễn trực tiếp trước giảng viên trong khung giờ giới hạn.",
    followUp: "Chế độ `--demo` có làm ghi đè hoặc mất dữ liệu người dùng thật nếu chạy lại lần thứ 2 trên cùng tệp DB không?"
  },
  {
    id: "O-SHARED-19", member: "shared", category: "arch", priority: "B", slide: 16,
    sourceRef: "Đánh giá giới hạn hiện tại & Hướng phát triển",
    question: "Thẳng thắn nhìn nhận: Hệ thống 8SYSTEM hiện tại có những giới hạn kỹ thuật nào và hướng cải tiến tiếp theo là gì?",
    shortAnswer: "4 giới hạn rõ ràng: (1) TCP thuần chưa bật TLS mặc định; (2) 1 nút Server + SQLite (chưa scale ngang nhiều server); (3) Ví tiền mô phỏng chưa nối cổng thanh toán thật; (4) Chưa có rate-limit mức socket cho từng Peer.",
    fullAnswer: "Nhóm đánh giá khách quan 4 điểm cần nâng cấp nếu đưa vào thương mại: 1) Bật mã hóa TLS (`SSLSocket`) đầu-cuối cho đường truyền TCP; 2) Chuyển tầng Repository sang PostgreSQL + Redis Pub/Sub nếu cần chạy nhiều Server sau Load Balancer; 3) Bổ sung Sliding Window Rate Limiter theo từng Peer TCP và chính sách khóa tạm sau N lần sai mật khẩu; 4) Tích hợp cổng thanh toán thật (VNPay/MoMo webhook idempotent) thay cho nạp/rút mô phỏng.",
    explanation: "Thừa nhận trung thực giới hạn hiện tại và có lộ trình kỹ thuật cụ thể luôn ghi điểm cao hơn việc nói 'hệ thống hoàn hảo'.",
    followUp: "Trong 4 hướng cải tiến trên, đâu là hạng mục ưu tiên số 1 nếu triển khai ra Internet thật ngay ngày mai? Tại sao?"
  },
  {
    id: "O-SHARED-20", member: "shared", category: "arch", priority: "S", slide: 17,
    sourceRef: "Phân công Nhóm 8 & phối hợp Git/CI",
    question: "Nhóm 8 phân chia công việc P1–P4 + Mở rộng như thế nào và làm sao ghép mã nguồn 4 người mà không bị xung đột phá vỡ chức năng của nhau?",
    shortAnswer: "Tuấn phụ trách P1 (JavaFX Client), Long P2 (OOP Model & UserService), Tân P3 (AuctionManager, Escrow, Concurrency + Mở rộng thực chiến), Tú P4 (TCP Server/Client/Wire, SQLite, Test & CI); thống nhất sớm hợp đồng gói `Shared` và kiểm tra tự động bằng 28 JUnit test trên GitHub Actions.",
    fullAnswer: "Nhóm khóa chặt gói `Shared` (`User`, `Item`, `Auction`, `Wallet`, `Wire`, `AuctionException`) ngay từ đầu làm giao diện hợp đồng giữa 4 phần. Nhờ đó Tuấn phát triển UI JavaFX song song với Long xây dựng Model/Auth, Tân cài đặt thuật toán lõi `AuctionManager` + các tính năng mở rộng (OTP, OAuth PKCE, Pinggy, Updater, Admin), và Tú xây dựng tầng mạng/SQLite/CI. Mọi thay đổi đẩy lên đều chạy tự động toàn bộ 28 bài test trên GitHub Actions (`xvfb-run mvn test`), phát hiện ngay lỗi hồi quy trước khi gộp nhánh.",
    explanation: "Câu hỏi khép lại phần bảo vệ cực kỳ hay về làm việc nhóm và kỹ nghệ phần mềm.",
    followUp: "Nếu một thành viên thay đổi một trường trong `record Auction`, cơ chế nào trong quy trình làm việc giúp 3 thành viên kia phát hiện ngay chỗ cần cập nhật?"
  }
];
