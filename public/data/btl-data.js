// Preserved 100% of Nhom 8 BTL Defense Study Data + Slide Deep-Links
window.BTL_SLIDE_MAP = {
  overview: { slide: 1, label: "Slide 1–5 · Tổng quan & Kiến trúc" },
  plan:     { slide: 15, label: "Slide 15 · Hướng dẫn chạy & Kiểm thử" },
  p1:       { slide: 6, label: "Slide 6–7 · Phần 1 JavaFX Client" },
  p2:       { slide: 8, label: "Slide 8–9 · Phần 2 OOP & Tài khoản" },
  p3:       { slide: 10, label: "Slide 10–12 · Phần 3 Nghiệp vụ & Đồng bộ" },
  p4:       { slide: 13, label: "Slide 13–15 · Phần 4 Mạng, SQLite & CI" },
  ext:      { slide: 16, label: "Slide 16–17 · Mở rộng tích hợp thêm" }
};

window.BTL_PARTS = [
/* ---------------------------------------------------------- PHẦN 1 */
{
  id: "p1", short: "P1", member: "Nguyễn Khắc Anh Tuấn", nick: "Tuấn", mssv: "25020810",
  title: "Phần 1 · Giao diện JavaFX Client", color: "#22d3ee", slides: "Slide 6 – 7",
  summary: "Bạn phụ trách mọi thứ người dùng NHÌN THẤY: cửa sổ, màn hình đăng nhập, phòng đấu, biểu đồ, hộp thoại. Ý chính cần nói được: <b>giao diện không bao giờ tự xử lý luật đấu giá</b> — nó chỉ gửi yêu cầu qua <code>AuctionClient</code> trên luồng nền rồi vẽ lại bằng <code>Platform.runLater()</code>.",
  oneLine: "Client JavaFX theo MVC: FXML (View) + Controller + Display; gọi mạng trên Virtual Thread, cập nhật UI qua Platform.runLater().",
  script: [
    { slide: "Slide 6", text: "Em xin trình bày <em>Phần 1 – giao diện JavaFX Client</em>. Client gồm màn hình đăng nhập do <em>LoginController</em> điều khiển và phòng đấu do <em>RoomController</em> điều khiển. Giao diện được tách theo MVC: bố cục viết trong <em>Login.fxml, Room.fxml</em>, màu sắc trong <em>auction.css</em>, còn xử lý nằm trong Controller.<br><br>Điểm kỹ thuật quan trọng nhất là <em>không chặn JavaFX Application Thread</em>. Mỗi khi bấm Đặt giá, Controller mở một <em>Virtual Thread</em> để gọi <em>client.call(\"bid\", …)</em>. Khi Server trả lời, kết quả được đưa về luồng giao diện bằng <em>Platform.runLater()</em> rồi mới vẽ lại bảng, nhãn giá và biểu đồ <em>AreaChart</em>. Nhờ vậy đồng hồ đếm ngược và chuột luôn mượt dù mạng chậm.<br><br>Nhóm chọn JavaFX thay vì Swing vì FXML tách hẳn giao diện khỏi code Java, có CSS để đổi Sáng/Tối, và có sẵn biểu đồ." },
    { slide: "Slide 7", text: "Đây là 9 file cốt lõi của Client. <em>MainFx</em> là điểm khởi chạy, nạp FXML và chuyển giữa màn đăng nhập và phòng đấu. <em>LoginController</em> kết nối Server và gửi lệnh login/register. <em>RoomController</em> là trung tâm phòng đấu: lọc phiên, đếm ngược, đặt giá, auto-bid, biểu đồ và nhận sự kiện <em>changed</em>. Hai hộp thoại <em>AccountDialog</em> (ví, mật khẩu) và <em>ListingDialog</em> (người bán đăng sản phẩm). <em>Display</em> định dạng tiền VNĐ, đếm ngược và theme. Cuối cùng là 2 file FXML và file CSS. Em xin chuyển sang Phần 2 của bạn Long." }
  ],
  files: [
    { name: "MainFx.java", path: "src/Client/MainFx.java", what: "Điểm khởi chạy JavaFX, đổi màn Login ↔ Room",
      code: `public void enter(AuctionClient client, String name, String role) throws IOException {
    if (!client.connected()) { login("Mất kết nối. Vui lòng đăng nhập lại."); return; }
    session = client;
    room = load("Room", "PHÒNG ĐẤU TRỰC TIẾP").getController();
    room.start(this, client, name, role);
}
public void changed(AuctionClient client) { if (client == session && room != null) room.refresh(); }
public void disconnected(AuctionClient client) {
    if (client != null && client == session) login("Mất kết nối. Đăng nhập lại để đồng bộ phiên.");
}`,
      explain: [
        "<code>MainFx extends Application</code>: JavaFX gọi <code>start(Stage)</code> khi mở app; app gọi <code>login(\"\")</code> để hiện màn đăng nhập đầu tiên.",
        "<code>load(name, …)</code> dùng <code>FXMLLoader</code> nạp <code>/fxml/Room.fxml</code>; <code>getController()</code> trả về đúng đối tượng <code>RoomController</code> mà FXML khai báo bằng <code>fx:controller</code>.",
        "<code>enter()</code>: đăng nhập thành công → chuyển sang phòng đấu, giữ <code>session</code> là kết nối hiện tại.",
        "<code>changed()</code>: được gọi khi Server push <code>\"changed\"</code> → <code>room.refresh()</code> tải lại danh sách.",
        "<code>disconnected()</code>: mất kết nối → quay về màn đăng nhập. Kiểm tra <code>client == session</code> để bỏ qua sự kiện của kết nối cũ."
      ] },
    { name: "LoginController.java", path: "src/Client/controller/LoginController.java", what: "Đăng nhập / đăng ký, tạo kết nối TCP",
      code: `Thread.startVirtualThread(() -> {
    var ref = new AtomicReference<AuctionClient>();
    try {
        var client = new AuctionClient(address, portNumber,
                () -> Platform.runLater(() -> app.changed(ref.get())),
                () -> Platform.runLater(() -> app.disconnected(ref.get())));
        ref.set(client);
        var info = client.call(action, data).getAsJsonObject();
        Platform.runLater(() -> {
            try { app.enter(client, info.get("name").getAsString(), info.get("role").getAsString()); }
            catch (Exception e) { client.close(); app.login("Không thể mở phòng đấu: " + e.getMessage()); }
        });
    } catch (Exception e) {
        if (ref.get() != null) ref.get().close();
        String reason = e instanceof IllegalArgumentException ? e.getMessage()
                : "Không thể liên lạc với " + address + ":" + portNumber + ". Kiểm tra máy chủ đã chạy và thử lại.";
        Platform.runLater(() -> { setBusy(false); feedback.setText(reason); });
    }
});`,
      explain: [
        "Toàn bộ khối chạy trong <code>Thread.startVirtualThread</code> → kết nối mạng chậm cũng không làm đơ cửa sổ.",
        "Tạo <code>AuctionClient</code> với 2 callback: khi có push → <code>app.changed</code>, khi rớt mạng → <code>app.disconnected</code>. Cả hai đều bọc <code>Platform.runLater</code> vì chúng được gọi từ luồng đọc socket, KHÔNG phải luồng FX.",
        "<code>client.call(action, data)</code> gửi <code>login</code> hoặc <code>register</code> và chờ trả lời (tối đa 10 giây).",
        "Thành công → <code>app.enter(...)</code> trên luồng FX. Thất bại → hiện lỗi: nếu là <code>IllegalArgumentException</code> thì đó là thông báo lỗi nghiệp vụ Server gửi về (VD \"Tên đăng nhập hoặc mật khẩu chưa đúng.\").",
        "<code>AtomicReference</code> dùng vì lambda callback cần tham chiếu tới chính client đang được tạo."
      ] },
    { name: "RoomController.java", path: "src/Client/controller/RoomController.java", what: "Trung tâm phòng đấu (~2000 dòng)",
      code: `public void refresh() {
    if (stopped) return;
    if (loading) { again = true; return; }          // đang tải thì hẹn tải lại sau
    loading = true;
    Thread.startVirtualThread(() -> {
        try {
            var result = client.call("list", new JsonObject());
            var data = Arrays.asList(Wire.JSON.fromJson(result, Auction[].class));
            /* ... gọi thêm wallet, displayNames, avatars, watched ... */
            Platform.runLater(() -> {
                if (stopped) return;
                lots = data;
                render();                                  // vẽ lại bảng + chi tiết + biểu đồ
            });
        } catch (Exception e) { Platform.runLater(() -> notice.setText("Không tải được danh mục: " + e.getMessage())); }
        finally { Platform.runLater(() -> { loading = false; if (again) { again = false; refresh(); } }); }
    });
}

@FXML private void placeBid() { offer(false); }   // nút "Đặt giá" trong Room.fxml
@FXML private void autoBid()  { offer(true);  }   // nút "Lưu quy tắc"`,
      explain: [
        "<code>refresh()</code> chạy mỗi khi nhận push <code>changed</code> hoặc sau khi gửi lệnh thành công.",
        "Cờ <code>loading</code>/<code>again</code>: nếu nhiều push dồn dập khi đang tải, chỉ tải lại thêm 1 lần → tránh gọi mạng thừa.",
        "Gọi <code>list</code> trên Virtual Thread, rồi <code>Platform.runLater</code> gán <code>lots</code> và <code>render()</code>. Quy tắc vàng: <b>chỉ luồng FX mới được chạm vào control JavaFX</b>.",
        "<code>@FXML placeBid()</code> nối với <code>onAction=\"#placeBid\"</code> trong Room.fxml. <code>offer()</code> đọc ô nhập, dùng <code>Display.parseAmount</code> rồi <code>send(\"bid\" | \"auto\", …)</code>.",
        "Đồng hồ đếm ngược: một <code>Timeline</code> chạy mỗi 1 giây gọi <code>countdown()</code> (chạy sẵn trên luồng FX nên không cần runLater).",
        "Biểu đồ: <code>@FXML AreaChart chart</code>; mỗi <code>BidTransaction</code> thành một điểm <code>XYChart.Data(time, amount)</code>."
      ] },
    { name: "AccountDialog.java", path: "src/Client/controller/AccountDialog.java", what: "Hộp thoại tài khoản & ví mô phỏng",
      code: null,
      explain: [
        "Hiện số dư <code>balance</code>, tiền đang giữ <code>held</code>, khả dụng <code>available() = balance - held</code> (record <code>Wallet</code>).",
        "Nạp/rút gọi lệnh <code>deposit</code>/<code>withdraw</code> kèm <code>requestId</code> là UUID mới → Server chống trừ tiền 2 lần nếu bấm lặp.",
        "Đổi tên hiển thị (<code>rename</code>) và đổi mật khẩu (<code>password</code>)."
      ] },
    { name: "ListingDialog.java", path: "src/Client/controller/ListingDialog.java", what: "Người bán đăng / sửa sản phẩm",
      code: null,
      explain: [
        "Form: tên, mô tả, danh mục (Điện tử / Nghệ thuật / Phương tiện), giá khởi điểm, giờ bắt đầu – kết thúc, ảnh.",
        "Ảnh được thu nhỏ bằng <code>ProductPhoto.prepare(file)</code> (≤ 1000px, JPEG Base64) trước khi gửi.",
        "Trả về dữ liệu để RoomController gửi lệnh <code>publish</code>. Kiểm tra hợp lệ thật sự vẫn ở Server (<code>AuctionManager.publish</code>)."
      ] },
    { name: "Display.java", path: "src/Client/state/Display.java", what: "Định dạng tiền, thời gian, theme",
      code: `public static String price(long value) {
    return NumberFormat.getIntegerInstance(Locale.forLanguageTag("vi-VN")).format(value) + " ₫";
}
public static String countdown(long remainingMillis) {
    long secs = Math.max(0, (remainingMillis + 999) / 1000);
    long days = secs / 86_400;
    long hours = (secs % 86_400) / 3600;
    long mins = (secs % 3600) / 60;
    long s = secs % 60;
    if (days > 0) return "%d ngày %02d:%02d:%02d".formatted(days, hours, mins, s);
    return "%02d:%02d:%02d".formatted(hours, mins, s);
}`,
      explain: [
        "<code>price(8500000)</code> → <code>\"8.500.000 ₫\"</code> theo định dạng Việt Nam.",
        "<code>countdown</code> làm tròn LÊN giây (<code>+999</code>) để không hiện 00:00:00 khi còn vài trăm ms.",
        "<code>parseAmount</code> chấp nhận <code>750000</code>, <code>750.000</code>, <code>750,000</code> nhưng từ chối số lẻ như <code>120.5</code>.",
        "<code>applyTheme / toggleTheme</code>: đổi giao diện Sáng/Tối. Được kiểm thử trong <code>ViewTest.displayMoneyAndCountdownFormatting</code>."
      ] },
    { name: "Login.fxml · Room.fxml", path: "src/Client/view/resources/fxml/", what: "Bố cục giao diện (View)",
      code: `<StackPane fx:id="shellStack" xmlns:fx="http://javafx.com/fxml/1"
           fx:controller="Client.controller.RoomController" styleClass="os-shell">
  ...
  <TextField fx:id="amount" promptText="Nhập giá đặt (VD: 750000 hoặc 750.000)" onAction="#placeBid"/>
  <Button fx:id="bidButton" text="Đặt giá" onAction="#placeBid" styleClass="bid-cta"/>
  ...
  <AreaChart fx:id="chart" animated="false" legendVisible="false"> ... </AreaChart>`,
      explain: [
        "<code>fx:controller</code>: chỉ định lớp Controller xử lý file FXML này.",
        "<code>fx:id=\"amount\"</code> ↔ trường <code>@FXML private TextField amount;</code> trong Controller (JavaFX tự gán).",
        "<code>onAction=\"#placeBid\"</code> ↔ phương thức <code>@FXML private void placeBid()</code>.",
        "Đây chính là chữ <b>V</b> trong MVC: không có dòng logic nào trong FXML."
      ] },
    { name: "auction.css", path: "src/Client/view/resources/css/auction.css", what: "Màu sắc, font, trạng thái hover/focus",
      code: null,
      explain: [
        "JavaFX CSS dùng thuộc tính tiền tố <code>-fx-</code> (VD <code>-fx-background-color</code>).",
        "Kết hợp <code>tokens.css</code> (biến màu) + <code>components.css</code> (nút, thẻ) → đổi theme chỉ cần đổi lớp CSS gốc.",
        "Được nạp trong MainFx: <code>scene.getStylesheets().add(\".../css/auction.css\")</code>."
      ] }
  ],
  concepts: [
    ["JavaFX Application Thread", "Luồng DUY NHẤT được phép thay đổi giao diện. Nếu làm việc chậm (gọi mạng) trên luồng này → cửa sổ đơ \"Not Responding\"."],
    ["Platform.runLater(r)", "Xếp đoạn code r vào hàng đợi để luồng FX chạy sau. Dùng khi đang ở luồng nền mà muốn cập nhật UI."],
    ["Virtual Thread (Java 21)", "Luồng nhẹ do JVM quản lý, tạo hàng nghìn cái cũng rẻ. Dùng <code>Thread.startVirtualThread(() -> …)</code> cho mỗi lệnh gọi mạng."],
    ["MVC", "Model (dữ liệu <code>Auction</code>, <code>Wallet</code> ở Shared) – View (FXML + CSS) – Controller (<code>LoginController</code>, <code>RoomController</code>)."],
    ["FXML + @FXML", "XML mô tả cây giao diện; <code>@FXML</code> cho phép JavaFX tự tiêm control/handler vào Controller."],
    ["Timeline", "Bộ đếm hoạt hình của JavaFX, chạy trên luồng FX. Dùng để cập nhật đồng hồ đếm ngược mỗi giây."],
    ["AreaChart / XYChart.Series", "Biểu đồ vùng: trục X là thời gian, trục Y là giá; mỗi lượt đặt là một điểm."]
  ],
  why: [
    { q: "Vì sao chọn JavaFX + FXML/CSS mà không dùng Swing/AWT?", yes: "<b>JavaFX:</b> FXML tách View khỏi code; CSS đổi Sáng/Tối; có sẵn AreaChart, TableView, animation; API hiện đại, còn được phát triển.", no: "<b>Swing:</b> layout viết tay trong Java (JPanel, LayoutManager) nên trộn giao diện với logic; muốn biểu đồ phải tự vẽ hoặc thêm thư viện ngoài; giao diện cũ." },
    { q: "Vì sao không gọi mạng trực tiếp trong handler nút bấm?", yes: "<b>Virtual Thread + runLater:</b> UI luôn phản hồi; nếu Server chậm 10 giây, người dùng vẫn cuộn, xem đồng hồ được.", no: "<b>Gọi thẳng trên luồng FX:</b> cửa sổ đứng hình tới khi có phản hồi, Windows báo Not Responding." }
  ],
  qa: [
    { lv: "easy", q: "MVC trong Client của nhóm thể hiện ở đâu?", a: "View = <code>Login.fxml</code>, <code>Room.fxml</code>, <code>auction.css</code>. Controller = <code>LoginController</code>, <code>RoomController</code>, các Dialog. Model = các lớp trong <code>src/Shared/model</code> như <code>Auction</code>, <code>BidTransaction</code>, <code>Wallet</code> nhận từ Server qua JSON." },
    { lv: "mid", q: "Tại sao phải dùng Platform.runLater()? Bỏ đi thì sao?", a: "Vì control JavaFX không thread-safe, chỉ luồng FX được sửa. Dữ liệu từ Server đến trên luồng đọc socket/virtual thread; nếu sửa trực tiếp sẽ ném <code>IllegalStateException: Not on FX application thread</code> hoặc gây lỗi vẽ ngẫu nhiên. <code>runLater</code> đẩy việc cập nhật về đúng luồng FX." },
    { lv: "mid", q: "Khi người khác đặt giá, màn hình của em cập nhật thế nào?", a: "Server push dòng JSON <code>{id:0, data:\"changed\"}</code> → luồng đọc trong <code>AuctionClient</code> thấy <code>id == 0</code> → gọi callback → <code>Platform.runLater(app.changed)</code> → <code>RoomController.refresh()</code> → Virtual Thread gọi <code>list</code> → <code>runLater</code> → <code>render()</code> vẽ giá mới và điểm mới trên biểu đồ. Client không hỏi lặp (không polling)." },
    { lv: "mid", q: "Client có kiểm tra giá đặt hợp lệ không? Nếu sửa code Client để gửi giá thấp thì sao?", a: "Client chỉ kiểm tra định dạng số (<code>Display.parseAmount</code>). Luật thật (giá phải lớn hơn giá hiện tại, đủ tiền, đúng vai trò, phiên đang chạy) nằm trong <code>AuctionManager.bid()</code> ở Server. Client bị sửa thì Server vẫn trả lỗi <code>AuctionException</code> → không thể gian lận." },
    { lv: "easy", q: "Đồng hồ đếm ngược chạy bằng gì? Có cần gọi Server mỗi giây không?", a: "Bằng <code>Timeline</code> 1 giây/lần trên luồng FX, tính <code>end - now</code> rồi định dạng bằng <code>Display.countdown</code>. Không gọi Server mỗi giây; chỉ khi có push <code>changed</code> (VD gia hạn anti-sniping) mới tải lại <code>end</code> mới." },
    { lv: "hard", q: "Nếu 5 push \"changed\" đến liên tiếp thì refresh() có gọi mạng 5 lần không?", a: "Không. <code>refresh()</code> có cờ <code>loading</code>: đang tải mà có push mới thì chỉ đặt <code>again = true</code>; tải xong mới tải lại đúng 1 lần nữa. Thêm vào đó Server cũng gộp push bằng <code>ArrayBlockingQueue(1)</code>." },
    { lv: "easy", q: "fx:id và onAction trong FXML nối với Java như thế nào?", a: "<code>fx:id=\"amount\"</code> được gán vào trường <code>@FXML TextField amount</code> cùng tên; <code>onAction=\"#placeBid\"</code> gọi phương thức <code>@FXML void placeBid()</code>. FXMLLoader làm việc này bằng reflection khi <code>load()</code>." },
    { lv: "mid", q: "Mất kết nối Server thì app xử lý ra sao?", a: "Luồng đọc trong <code>AuctionClient</code> gặp hết dòng/IOException → hoàn thành lỗi mọi lệnh đang chờ (\"Mất kết nối máy chủ.\") và gọi <code>onDisconnect</code> → <code>MainFx.disconnected()</code> → quay lại màn đăng nhập với thông báo." }
  ],
  quiz: [
    { q: "Luồng nào được phép thay đổi control JavaFX?", o: ["Bất kỳ luồng nào", "JavaFX Application Thread", "Luồng đọc socket", "Virtual Thread"], a: 1, e: "Chỉ luồng FX. Luồng khác phải dùng Platform.runLater()." },
    { q: "RoomController gọi client.call(\"list\") ở đâu?", o: ["Trực tiếp trong luồng FX", "Trong Thread.startVirtualThread", "Trong Timeline", "Trong CSS"], a: 1, e: "Gọi mạng trên Virtual Thread để không đơ UI." },
    { q: "Thuộc tính nào trong FXML chỉ định lớp Controller?", o: ["fx:id", "onAction", "fx:controller", "styleClass"], a: 2, e: "fx:controller=\"Client.controller.RoomController\"." },
    { q: "Biểu đồ giá trong phòng đấu là loại nào?", o: ["PieChart", "BarChart", "AreaChart", "Canvas tự vẽ"], a: 2, e: "@FXML private AreaChart<Number, Number> chart;" },
    { q: "Display.price(8500000) trả về?", o: ["8500000", "8,500,000 VND", "8.500.000 ₫", "8.5 triệu"], a: 2, e: "NumberFormat theo Locale vi-VN + \" ₫\"." }
  ],
  checklist: [
    "Nói trôi chảy kịch bản Slide 6 và 7 (≤ 3 phút)",
    "Giải thích được vì sao cần Platform.runLater()",
    "Vẽ lại được đường đi: bấm Đặt giá → Virtual Thread → Server → runLater → render",
    "Mở được Room.fxml và chỉ ra fx:controller, fx:id, onAction",
    "Kể đủ 9 file và chức năng mỗi file",
    "Trả lời được 'JavaFX hơn Swing ở đâu'",
    "Chạy được: Server --demo rồi mvn javafx:run, đăng nhập nguoimua"
  ]
},
/* ---------------------------------------------------------- PHẦN 2 */
{
  id: "p2", short: "P2", member: "Nguyễn Đình Hải Long", nick: "Long", mssv: "25020678",
  title: "Phần 2 · OOP, tài khoản & sản phẩm", color: "#a78bfa", slides: "Slide 8 – 9",
  summary: "Bạn phụ trách <b>mô hình dữ liệu hướng đối tượng</b> (thư mục <code>src/Shared/model</code>) và <b>bảo mật tài khoản</b> (<code>UserService</code>). Đây là phần thầy cô hay hỏi lý thuyết OOP nhất: 4 tính chất, abstract vs interface, Factory, record.",
  oneLine: "Entity ← User(Bidder/Seller/Admin), Item(Electronics/Art/Vehicle); tạo bằng User.of() và ItemFactory.create(); mật khẩu PBKDF2 210.000 vòng + salt 16 byte.",
  script: [
    { slide: "Slide 8", text: "Em xin trình bày <em>Phần 2 – thiết kế hướng đối tượng</em>. Gốc là interface <em>Entity</em> chỉ có một phương thức <em>id()</em>. Hai lớp trừu tượng <em>User</em> và <em>Item</em> cài đặt Entity. User có 3 lớp con <em>Bidder, Seller, Admin</em>; Item có 3 lớp con <em>Electronics, Art, Vehicle</em>.<br><br>Bốn tính chất OOP: <em>đóng gói</em> – các trường đều <em>private final</em>, chỉ đọc qua phương thức; <em>trừu tượng</em> – User khai báo <em>abstract role()</em>, Item khai báo <em>abstract category()</em>; <em>kế thừa</em> – Bidder extends User; <em>đa hình</em> – cùng gọi <em>user.role()</em> nhưng mỗi lớp con trả kết quả riêng.<br><br>Việc tạo đối tượng gom vào <em>User.of()</em> và <em>ItemFactory.create()</em> – đây là Factory Pattern. Mọi kiểm tra quyền làm tại Server bằng <em>user.role()</em>. Mật khẩu được băm bằng <em>PBKDF2WithHmacSHA256</em> 210.000 vòng với salt ngẫu nhiên 16 byte." },
    { slide: "Slide 9", text: "Đây là 14 file của phần 2. Nhóm thực thể: <em>Entity, User, Bidder, Seller, Admin</em>. Nhóm sản phẩm: <em>Item, Electronics, Art, Vehicle, ItemFactory</em>. Phiên đấu và lượt đặt dùng <em>record</em> bất biến là <em>Auction</em> và <em>BidTransaction</em>. <em>ProductPhoto</em> thu nhỏ và kiểm tra ảnh. Cuối cùng <em>UserService</em> lo đăng ký, đăng nhập, đổi mật khẩu. Em xin chuyển sang Phần 3 của bạn Tân." }
  ],
  files: [
    { name: "Entity.java", path: "src/Shared/model/Entity.java", what: "Interface gốc",
      code: `public interface Entity {
    String id();
}`,
      explain: ["Hợp đồng chung: mọi thực thể đều có định danh <code>id()</code>.", "<code>User</code>, <code>Item</code> và record <code>Auction</code> đều <code>implements Entity</code>."] },
    { name: "User.java", path: "src/Shared/model/User.java", what: "Lớp trừu tượng người dùng + Factory",
      code: `public abstract class User implements Entity {
    public enum Role { BIDDER, SELLER, ADMIN }
    private final String id;
    protected User(String id) { this.id = id; }
    public final String id() { return id; }
    public abstract Role role();
    public static User of(String id, Role role) {
        return switch (role) {
            case BIDDER -> new Bidder(id);
            case SELLER -> new Seller(id);
            case ADMIN -> new Admin(id);
        };
    }
}`,
      explain: [
        "<code>abstract class</code>: không thể <code>new User(...)</code>, chỉ tạo được lớp con.",
        "<code>private final String id</code> + getter → <b>đóng gói</b>, không ai sửa được id sau khi tạo.",
        "<code>protected</code> constructor: chỉ lớp con gọi được <code>super(id)</code>.",
        "<code>public abstract Role role()</code> → <b>trừu tượng</b>; mỗi lớp con bắt buộc cài đặt → <b>đa hình</b>.",
        "<code>id()</code> là <code>final</code>: lớp con không ghi đè được.",
        "<code>User.of()</code>: <b>Factory method</b> tĩnh dùng switch expression Java 21; Server dùng khi đọc account từ DB."
      ] },
    { name: "Bidder / Seller / Admin", path: "src/Shared/model/Bidder.java …", what: "3 lớp con của User",
      code: `public final class Bidder extends User {
    public Bidder(String id) { super(id); }
    @Override public Role role() { return Role.BIDDER; }
}`,
      explain: ["<code>extends User</code> → <b>kế thừa</b> trường id và phương thức id().", "<code>@Override role()</code> trả về vai trò riêng. Seller trả <code>SELLER</code>, Admin trả <code>ADMIN</code>.", "<code>final class</code>: không cho kế thừa thêm."] },
    { name: "Item.java", path: "src/Shared/model/Item.java", what: "Lớp trừu tượng sản phẩm",
      code: `public abstract class Item implements Entity {
    public enum Category {
        ELECTRONICS("Điện tử"), ART("Nghệ thuật"), VEHICLE("Phương tiện");
        private final String label;
        Category(String label) { this.label = label; }
        @Override public String toString() { return label; }
    }
    private final String id, name, description;
    protected Item(String id, String name, String description) { ... }
    public final String name() { return name; }
    public abstract Category category();
}`,
      explain: ["Enum <code>Category</code> có nhãn tiếng Việt, <code>toString()</code> trả nhãn để hiển thị.", "<code>abstract category()</code> → mỗi lớp con (<code>Electronics</code>, <code>Art</code>, <code>Vehicle</code>) trả danh mục của mình."] },
    { name: "ItemFactory.java", path: "src/Shared/model/ItemFactory.java", what: "Factory Pattern tạo sản phẩm",
      code: `public final class ItemFactory {
    private ItemFactory() {}
    public static Item create(Item.Category category, String id, String name, String description) {
        return switch (category) {
            case ART -> new Art(id, name, description);
            case ELECTRONICS -> new Electronics(id, name, description);
            case VEHICLE -> new Vehicle(id, name, description);
        };
    }
}`,
      explain: ["Constructor <code>private</code> → không tạo đối tượng ItemFactory, chỉ dùng hàm tĩnh.", "Nơi gọi: <code>AuctionManager.publish()</code> — chỉ biết <code>Category</code>, không cần biết lớp con cụ thể.", "Thêm danh mục mới: thêm 1 lớp con + 1 dòng case, không phải sửa nơi gọi."] },
    { name: "Auction.java", path: "src/Shared/model/Auction.java", what: "record bất biến: ảnh chụp 1 phiên",
      code: `public record Auction(String id, String seller, String name, String description, Item.Category category,
                      long opening, long start, long end, Status status, List<BidTransaction> bids,
                      String photoVersion, long pausedAt) implements Entity {
    public enum Status { PENDING, OPEN, RUNNING, PAUSED, FINISHED, PAID, CANCELED }
    public Auction { bids = List.copyOf(bids); }
    public long price() { return bids.isEmpty() ? opening : bids.getLast().amount(); }
    public String leader() { return bids.isEmpty() ? null : bids.getLast().bidder(); }
    public Auction withState(Status next, long deadline, List<BidTransaction> history) { ... }
}`,
      explain: [
        "<code>record</code> (Java 16+): tự sinh constructor, getter, equals/hashCode/toString; mọi trường <code>final</code> → bất biến.",
        "<code>List.copyOf(bids)</code> trong constructor rút gọn: tạo bản sao không sửa được → kể cả danh sách cũng bất biến.",
        "<code>price()</code>: chưa ai đặt thì là giá khởi điểm, ngược lại là lượt cuối. <code>leader()</code>: người đặt cuối.",
        "Muốn đổi trạng thái thì tạo record MỚI bằng <code>withState(...)</code> chứ không sửa record cũ → an toàn khi nhiều luồng cùng đọc.",
        "Không chứa giá trần auto-bid bí mật (để ở Server trong <code>AuctionStore.Rule</code>)."
      ] },
    { name: "BidTransaction.java", path: "src/Shared/model/BidTransaction.java", what: "record 1 lượt đặt giá",
      code: `public record BidTransaction(String bidder, long amount, long time, boolean automatic) {}`,
      explain: ["1 dòng nhưng đủ: ai đặt, bao nhiêu, lúc nào, có phải hệ thống auto-bid đặt hộ không.", "Danh sách các BidTransaction = lịch sử phiên + dữ liệu cho biểu đồ."] },
    { name: "ProductPhoto.java", path: "src/Shared/model/ProductPhoto.java", what: "Thu nhỏ & kiểm tra ảnh",
      code: null,
      explain: ["<code>prepare(file)</code>: chỉ nhận JPEG/PNG < 16MB, thu cạnh lớn nhất về 1000px, xuất JPEG Base64.", "<code>validate(encoded)</code>: Server kiểm tra lại (≤ 2.000.000 ký tự, giải mã được) → không tin dữ liệu Client gửi."] },
    { name: "UserService.java", path: "src/Server/service/UserService.java", what: "Đăng ký, đăng nhập, mật khẩu PBKDF2",
      code: `private AuctionStore.Account credentials(String name, String password, User.Role role) {
    if (password == null || password.length() < 8 || password.length() > 128)
        throw new AuctionException("Mật khẩu cần từ 8 đến 128 ký tự.");
    byte[] salt = new byte[16]; random.nextBytes(salt);          // SecureRandom
    var enc = Base64.getEncoder();
    return new AuctionStore.Account(name, role, enc.encodeToString(salt), enc.encodeToString(hash(password, salt)));
}
public User login(String name, String password) throws SQLException {
    var account = store.account(normalize(name));
    if (password == null || password.length() > 128 || account == null || !MessageDigest.isEqual(
            Base64.getDecoder().decode(account.hash()), hash(password, Base64.getDecoder().decode(account.salt()))))
        throw new AuctionException("Tên đăng nhập hoặc mật khẩu chưa đúng.");
    if (store.profiles(account.name()).getFirst().locked()) throw new AuctionException("Tài khoản đã bị khóa.");
    return User.of(account.name(), account.role());
}
private static byte[] hash(String password, byte[] salt) {
    var spec = new PBEKeySpec(password.toCharArray(), salt, 210_000, 256);
    try { return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded(); }
    catch (GeneralSecurityException ex) { throw new IllegalStateException(ex); }
    finally { spec.clearPassword(); }
}`,
      explain: [
        "Mỗi tài khoản có <b>salt riêng 16 byte</b> từ <code>SecureRandom</code> → 2 người cùng mật khẩu vẫn ra hash khác nhau.",
        "<code>PBKDF2WithHmacSHA256</code>, <b>210.000 vòng</b>, khóa 256 bit → băm chậm có chủ đích, kẻ tấn công thử từng mật khẩu rất tốn thời gian.",
        "DB chỉ lưu <code>salt</code> và <code>hash</code> (Base64), không bao giờ lưu mật khẩu gốc.",
        "Đăng nhập: băm lại mật khẩu nhập với salt đã lưu rồi so bằng <code>MessageDigest.isEqual</code> (so sánh thời gian hằng → chống đoán qua thời gian phản hồi).",
        "Báo lỗi chung \"Tên đăng nhập hoặc mật khẩu chưa đúng\" → không lộ tên tài khoản nào tồn tại.",
        "<code>register()</code> chặn tạo tài khoản ADMIN và tên \"admin\" — chỉ Server tạo admin lúc khởi động.",
        "Tên tài khoản chuẩn hóa chữ thường, regex <code>[a-z0-9_.-]{3,32}</code>."
      ] }
  ],
  concepts: [
    ["Đóng gói (Encapsulation)", "Trường <code>private final</code>, chỉ truy cập qua phương thức. VD <code>User.id</code>, <code>Item.name</code>."],
    ["Trừu tượng (Abstraction)", "<code>abstract class User</code> với <code>abstract Role role()</code>; interface <code>Entity</code>."],
    ["Kế thừa (Inheritance)", "<code>Bidder extends User</code>, <code>Art extends Item</code>."],
    ["Đa hình (Polymorphism)", "Biến kiểu <code>User</code> giữ Bidder/Seller/Admin; gọi <code>role()</code> chạy phiên bản của lớp con (dynamic dispatch)."],
    ["abstract class vs interface", "Interface (<code>Entity</code>) chỉ là hợp đồng; abstract class (<code>User</code>) có thêm trạng thái (trường id) và code dùng chung."],
    ["Factory Pattern", "Gom việc chọn lớp con để <code>new</code> vào một chỗ: <code>User.of()</code>, <code>ItemFactory.create()</code>."],
    ["record", "Lớp dữ liệu bất biến, tự sinh constructor/getter/equals/hashCode/toString."],
    ["Salt", "Chuỗi ngẫu nhiên ghép vào trước khi băm, chống rainbow table và chống trùng hash."],
    ["PBKDF2", "Hàm dẫn xuất khóa: lặp HMAC-SHA256 nhiều lần (210.000) để làm chậm brute-force."]
  ],
  why: [
    { q: "Vì sao dùng cây kế thừa + Factory thay vì 1 lớp User có trường String type?", yes: "<b>Kế thừa + Factory:</b> thêm vai trò/danh mục mới chỉ thêm lớp con; trình biên dịch bắt lỗi khi switch thiếu case; code rõ nghĩa.", no: "<b>Cấu trúc phẳng:</b> rải <code>if (type.equals(\"seller\"))</code> khắp nơi, gõ sai chuỗi không báo lỗi, khó mở rộng." },
    { q: "Vì sao Auction/BidTransaction là record bất biến?", yes: "<b>record:</b> nhiều luồng đọc cùng lúc không sợ bị sửa giữa chừng; muốn đổi thì tạo bản mới bằng withState; dễ chuyển JSON.", no: "<b>Lớp có setter:</b> một luồng đang đọc giá, luồng khác sửa → dữ liệu lẫn lộn." },
    { q: "Vì sao PBKDF2 + salt thay vì lưu SHA-256(mật khẩu)?", yes: "<b>PBKDF2 210.000 vòng + salt:</b> mỗi lần thử tốn ~vài chục ms → brute-force cực chậm; salt làm rainbow table vô dụng.", no: "<b>SHA-256 thô:</b> GPU thử hàng tỷ mật khẩu/giây; 2 người cùng mật khẩu ra cùng hash." }
  ],
  qa: [
    { lv: "easy", q: "Kể 4 tính chất OOP và chỉ ra ví dụ trong code.", a: "Đóng gói: <code>private final String id</code> trong User. Trừu tượng: <code>abstract Role role()</code>, interface <code>Entity</code>. Kế thừa: <code>Bidder extends User</code>. Đa hình: <code>User u = User.of(id, role); u.role()</code> trả về đúng vai trò của lớp con." },
    { lv: "mid", q: "Phân biệt abstract class và interface, vì sao Entity là interface còn User là abstract class?", a: "Interface chỉ khai báo hành vi (từ Java 8 có default method), một lớp cài đặt được nhiều interface. Abstract class có thể có trường, constructor, code dùng chung, nhưng chỉ kế thừa được 1. Entity chỉ cần hợp đồng <code>id()</code> (record Auction cũng cài được vì record không kế thừa class được). User cần giữ trường <code>id</code> và code <code>id()</code> chung nên là abstract class." },
    { lv: "mid", q: "Factory Pattern ở đâu? Lợi ích?", a: "<code>ItemFactory.create(category, ...)</code> và <code>User.of(id, role)</code>. Nơi gọi chỉ đưa enum, không cần biết lớp con nào; thêm loại mới chỉ sửa trong factory. Switch expression trên enum còn bắt trình biên dịch báo lỗi nếu thiếu case." },
    { lv: "mid", q: "record khác class thường thế nào? Auction có bị sửa được không?", a: "record tự sinh constructor, getter (<code>a.price()</code> kiểu không có chữ get), equals/hashCode/toString, mọi trường final. Constructor rút gọn <code>bids = List.copyOf(bids)</code> làm danh sách cũng không sửa được. Muốn thay đổi phải tạo record mới qua <code>withState</code>/<code>withSchedule</code>." },
    { lv: "hard", q: "Salt để làm gì? Lưu salt cùng hash có nguy hiểm không?", a: "Salt làm mỗi tài khoản có hash khác nhau dù trùng mật khẩu và vô hiệu hóa bảng tra sẵn (rainbow table). Salt không cần bí mật; lưu cùng hash là chuẩn. Bảo mật đến từ việc kẻ tấn công vẫn phải chạy PBKDF2 210.000 vòng cho từng lần thử với từng salt." },
    { lv: "hard", q: "Vì sao so sánh hash bằng MessageDigest.isEqual chứ không dùng Arrays.equals?", a: "<code>MessageDigest.isEqual</code> so sánh với thời gian không phụ thuộc vị trí byte sai đầu tiên → chống tấn công đo thời gian (timing attack)." },
    { lv: "easy", q: "Kiểm tra quyền (chỉ Seller được đăng bài) đặt ở đâu?", a: "Ở Server, VD <code>AuctionManager.publish</code>: <code>require(user.role() == User.Role.SELLER, \"Chỉ người bán được đăng sản phẩm.\")</code>. User lấy từ phiên đăng nhập gắn với socket, Client không tự khai vai trò được." },
    { lv: "mid", q: "Đăng ký tài khoản admin từ Client được không?", a: "Không. <code>UserService.register</code> ném lỗi nếu vai trò là ADMIN hoặc tên là \"admin\". Admin chỉ được tạo trong <code>MainServer</code> bằng <code>users.create(\"admin\", ...)</code> lúc khởi động." }
  ],
  quiz: [
    { q: "Lớp nào là interface gốc?", o: ["User", "Item", "Entity", "Auction"], a: 2, e: "public interface Entity { String id(); }" },
    { q: "PBKDF2 trong UserService lặp bao nhiêu vòng?", o: ["1.000", "65.536", "210.000", "1.000.000"], a: 2, e: "new PBEKeySpec(password, salt, 210_000, 256)" },
    { q: "Salt dài bao nhiêu byte?", o: ["8", "16", "32", "64"], a: 1, e: "byte[] salt = new byte[16];" },
    { q: "Auction.price() khi chưa có lượt đặt trả về?", o: ["0", "null", "Giá khởi điểm opening", "Ném lỗi"], a: 2, e: "bids.isEmpty() ? opening : bids.getLast().amount()" },
    { q: "Muốn thêm danh mục 'Đồng hồ', cần sửa gì?", o: ["Sửa mọi Controller", "Thêm lớp con Item + enum + 1 case trong ItemFactory", "Sửa AuctionServer", "Không thể"], a: 1, e: "Đó là lợi ích của Factory + kế thừa." }
  ],
  checklist: [
    "Nói trôi chảy kịch bản Slide 8 và 9",
    "Chỉ ra 4 tính chất OOP trong code thật",
    "Phân biệt abstract class / interface / record",
    "Giải thích Factory Pattern (User.of, ItemFactory)",
    "Giải thích salt + PBKDF2 + MessageDigest.isEqual",
    "Kể đủ 14 file và chức năng",
    "Biết kiểm tra quyền nằm ở Server"
  ]
},
/* ---------------------------------------------------------- PHẦN 3 */
{
  id: "p3", short: "P3", member: "Nguyễn Ngọc Tân", nick: "Tân", mssv: "25020798",
  title: "Phần 3 · Nghiệp vụ đấu giá & đồng bộ", color: "#34d399", slides: "Slide 10 – 12",
  summary: "Bạn phụ trách <b>bộ não</b> của hệ thống: <code>AuctionManager</code>. Mọi luật đấu giá, vòng đời phiên, auto-bid, anti-sniping, ví ký quỹ, đồng bộ đa luồng đều ở đây. Đây là phần thầy cô sẽ hỏi sâu nhất về <b>concurrency</b> và thuật toán.",
  oneLine: "Mọi phương thức public của AuctionManager là synchronized; bid() kiểm tra → resolve() dùng PriorityQueue tính thẳng giá auto-bid → gia hạn +60s nếu còn ≤10s → save() → onChange push.",
  script: [
    { slide: "Slide 10", text: "Em xin trình bày <em>Phần 3 – nghiệp vụ đấu giá</em>, nằm trong <em>AuctionManager</em> ở Server. Một phiên đi qua vòng đời <em>OPEN → RUNNING → FINISHED → PAID hoặc CANCELED</em>. Server có một bộ hẹn giờ gọi <em>tick()</em> mỗi 250 mili-giây để tự mở phiên khi đến giờ và đóng phiên khi hết giờ.<br><br>Khi đặt giá, hàm <em>bid()</em> kiểm tra: người dùng phải là Bidder, phiên phải đang RUNNING, giá phải <em>lớn hơn giá hiện tại</em>, người đang dẫn đầu không tự đặt tiếp, và số dư khả dụng phải đủ. Vi phạm bất kỳ điều nào thì ném <em>AuctionException</em> với thông báo tiếng Việt và Server gửi thẳng về Client.<br><br>Khi phiên kết thúc, người thắng gọi <em>settle(pay = true)</em>: trừ tiền người thắng và cộng cho người bán trong một transaction. Admin có thể <em>finish()</em> đóng sớm hoặc hủy phiên bằng <em>settle(pay = false)</em> để giải phóng tiền giữ." },
    { slide: "Slide 11", text: "Về tính năng nâng cao: <em>đấu giá tự động</em> – người mua đặt giá trần bí mật và bước giá. Hàm <em>resolve()</em> đưa các quy tắc vào <em>PriorityQueue</em> sắp theo trần giảm dần, ai đặt trước thắng khi bằng trần. Người có trần cao nhất được đặt mức <em>min(trần của mình, max(giá hiện tại, trần đối thủ) + bước giá)</em> – tính thẳng một lần, không lặp từng bước.<br><br><em>Anti-sniping</em>: nếu có lượt đặt mới khi còn ≤ 10 giây, phiên được cộng thêm 60 giây.<br><br>Về đồng bộ: mọi phương thức public của AuctionManager đều <em>synchronized</em>, nên 20 người đặt cùng một mức giá cùng lúc thì chỉ đúng 1 người thắng – nhóm có test <em>simultaneousOffersHaveOneWinner</em> chứng minh. Bên phải là bảng đối chiếu trung thực với đề bài." },
    { slide: "Slide 12", text: "Năm file của phần 3: <em>AuctionManager</em> chứa toàn bộ luật; <em>Auction</em> và <em>BidTransaction</em> là record bất biến; <em>AuctionException</em> là ngoại lệ nghiệp vụ thống nhất; và <em>AuctionManagerTest</em> gồm 17 bài kiểm thử, trong đó có test 20 luồng đặt giá đồng thời. Em xin chuyển sang Phần 4 của bạn Tú." }
  ],
  files: [
    { name: "AuctionManager.bid()", path: "src/Server/service/AuctionManager.java", what: "Đặt giá thủ công",
      code: `public synchronized Auction bid(User user, String id, long amount) throws SQLException {
    var lot = bidding(user, id); var a = lot.auction();
    require(amount > a.price() && amount <= MAX_PRICE, "Giá đặt phải lớn hơn giá hiện tại và trong giới hạn.");
    require(!user.id().equals(a.leader()), "Bạn đang dẫn đầu phiên.");
    funded(user, id, amount);
    var history = new ArrayList<>(a.bids());
    history.add(new BidTransaction(user.id(), amount, clock.millis(), false));
    return resolve(lot, history, lot.rules());
}
private Lot bidding(User user, String id) throws SQLException {
    require(user.role() == User.Role.BIDDER, "Chỉ người mua được đặt giá.");
    var lot = lookup(id);
    var status = lot.auction().status();
    require(status != Status.PAUSED, "Phiên đang tạm dừng để Quản trị viên kiểm tra hợp lệ.");
    require(status != Status.PENDING, "Phiên đang chờ Quản trị viên duyệt trước khi mở đấu.");
    require(status == Status.RUNNING, "Phiên chưa mở hoặc đã kết thúc.");
    return lot;
}
private void funded(User user, String id, long amount) throws SQLException {
    long usable = store.balance(user.id()) - store.held(user.id(), id);
    require(amount <= usable, "Số dư khả dụng không đủ. Mở Tài khoản & ví để nạp tiền.");
}
private static void require(boolean ok, String message) {
    if (!ok) throw new AuctionException(message);
}`,
      explain: [
        "<code>synchronized</code>: tại một thời điểm chỉ 1 luồng chạy bất kỳ phương thức synchronized nào của cùng đối tượng AuctionManager.",
        "<code>bidding()</code>: phải là BIDDER, phiên phải RUNNING (không PAUSED/PENDING). <code>lookup()</code> gọi <code>tick()</code> trước để trạng thái luôn mới.",
        "<b>Luật giá:</b> chỉ cần <code>amount > a.price()</code> (giá hiện tại; chưa ai đặt thì là giá khởi điểm). <b>Không có bước giá tối thiểu cho đặt thủ công</b> — bước giá chỉ dùng trong auto-bid.",
        "Người đang dẫn đầu không được tự nâng giá mình.",
        "<code>funded()</code>: khả dụng = tổng số dư − tiền đang giữ ở <b>các phiên khác</b> (truyền <code>id</code> để loại phiên này ra vì sắp thay mức giữ mới).",
        "Thêm lượt đặt vào bản sao lịch sử rồi chuyển cho <code>resolve()</code> để auto-bid của người khác phản ứng ngay.",
        "<code>require()</code>: tiện ích ném <code>AuctionException</code> → AuctionServer bắt và gửi <code>error</code> về Client."
      ] },
    { name: "AuctionManager.resolve()", path: "src/Server/service/AuctionManager.java", what: "Auto-bid bằng PriorityQueue + anti-sniping",
      code: `/** Resolve proxy competition directly at the runner-up ceiling, without a loop per đồng. */
private Auction resolve(Lot lot, List<BidTransaction> history, List<Rule> rules) throws SQLException {
    var a = lot.auction();
    long now = clock.millis();
    require(now < a.end(), "Phiên đã kết thúc.");
    var bids = a.withState(a.status(), a.end(), history);
    var queue = new PriorityQueue<>(Comparator.comparingLong(Rule::maximum).reversed()
                                              .thenComparingLong(Rule::priority));
    queue.addAll(rules);
    Rule first = queue.poll();
    if (first != null && first.maximum() > bids.price()) {
        long rival = queue.isEmpty() ? 0 : queue.peek().maximum();
        long target = bids.price();
        if (!first.bidder().equals(bids.leader()) || rival >= target)
            target = Math.min(first.maximum(), Math.max(target, rival) + first.increment());
        if (target > bids.price())
            history.add(new BidTransaction(first.bidder(), target, now, true));
    }
    long end = a.end();
    if (history.size() > a.bids().size() && end - now <= 10_000) end += 60_000;
    return save(a.withState(Status.RUNNING, end, history), rules);
}`,
      explain: [
        "<code>Rule(bidder, maximum, increment, priority)</code>: quy tắc auto-bid bí mật, lưu ở Server, không gửi cho Client.",
        "<code>PriorityQueue</code> sắp: trần <b>cao nhất</b> lên đầu; bằng trần thì <code>priority</code> nhỏ hơn (đặt <b>trước</b>) lên đầu.",
        "<code>first</code> = người có trần cao nhất, <code>rival</code> = trần cao thứ hai (0 nếu không có).",
        "Nếu <code>first</code> chưa dẫn đầu, hoặc đối thủ có trần ≥ giá hiện tại → giá mới = <code>min(trần first, max(giá hiện tại, rival) + bước của first)</code>.",
        "Chỉ thêm lượt tự động nếu giá mới thật sự cao hơn. Đánh dấu <code>automatic = true</code>.",
        "<b>Không lặp từng bước</b>: dù trần 1 tỷ, bước 1.000đ, vẫn chỉ tính 1 phép → O(n log n) theo số quy tắc, không phụ thuộc giá.",
        "<b>Anti-sniping:</b> nếu lịch sử dài thêm (có lượt mới) và còn ≤ 10.000 ms → <code>end += 60_000</code>.",
        "<code>save()</code> ghi DB rồi gọi <code>onChange.run()</code> → Server push \"changed\" cho mọi Client."
      ] },
    { name: "AuctionManager.tick() / settle() / finish()", path: "src/Server/service/AuctionManager.java", what: "Vòng đời & quyết toán",
      code: `public synchronized void tick() throws SQLException {
    long now = clock.millis();
    for (Lot lot : store.list(now)) {                         // các phiên có next_change <= now
        var a = lot.auction();
        var status = now >= a.end() ? Status.FINISHED : Status.RUNNING;
        List<Rule> nextRules = status == Status.FINISHED ? List.of() : lot.rules();
        save(a.withState(status, a.end(), a.bids()), nextRules);
    }
}
public synchronized Auction settle(User user, String id, boolean pay) throws SQLException {
    var a = lookup(id).auction();
    if (pay) {
        require(a.status() == Status.FINISHED && user.id().equals(a.leader()), "Chỉ người thắng được xác nhận thanh toán.");
        funded(user,id,a.price());
        var paid = a.withState(Status.PAID, a.end(), a.bids());
        store.pay(paid); onChange.run(); return paid;
    } else {
        require(user.role() == User.Role.ADMIN, "Cần quyền quản trị.");
        require(a.status() != Status.PAID && a.status() != Status.CANCELED, "Phiên đã được xử lý.");
    }
    store.addAudit("CANCEL", user, a, clock.millis());
    return save(a.withState(Status.CANCELED, a.end(), a.bids()), List.of());
}
public synchronized Auction finish(User user, String id) throws SQLException {
    require(user.role() == User.Role.ADMIN, "Cần quyền quản trị.");
    var a = lookup(id).auction();
    require(a.status() == Status.RUNNING || a.status() == Status.PAUSED, "Chỉ đóng sớm phiên đang đấu hoặc đang tạm dừng.");
    long now = clock.millis();
    store.addAudit("FINISH", user, a, now);
    return save(a.withState(Status.FINISHED, now, a.bids()), List.of());
}`,
      explain: [
        "<code>tick()</code> được <code>AuctionServer</code> gọi mỗi 250 ms (<code>scheduleWithFixedDelay</code>) và cũng được gọi trong <code>lookup()</code>/<code>list()</code>.",
        "<code>store.list(now)</code> chỉ lấy phiên có <code>next_change ≤ now</code> (OPEN: next_change = start; RUNNING: = end) → không quét toàn bộ.",
        "Phiên OPEN đến giờ → RUNNING; phiên RUNNING hết giờ → FINISHED và xóa quy tắc auto-bid.",
        "<code>settle(pay=true)</code>: chỉ người thắng, phiên FINISHED; <code>store.pay()</code> trừ người thắng + cộng người bán trong <b>1 transaction SQLite</b>; trạng thái PAID.",
        "<code>settle(pay=false)</code> = Admin hủy → CANCELED. Tiền giữ tự được giải phóng vì tiền giữ được <b>tính</b> từ trạng thái phiên (phiên CANCELED giữ 0đ).",
        "<code>finish()</code>: Admin đóng sớm, <code>end = now</code>, trạng thái FINISHED (người dẫn đầu thành người thắng), ghi <code>audit_log</code>."
      ] },
    { name: "Ví ký quỹ (escrow) — AuctionStore.reservation()", path: "src/Server/repository/AuctionStore.java", what: "Tiền đang giữ được TÍNH, không lưu",
      code: `private static long reservation(Lot lot, String name) {
    var a = lot.auction();
    if (a.status() != Auction.Status.RUNNING && a.status() != Auction.Status.PAUSED
            && a.status() != Auction.Status.FINISHED) return 0;
    long leading = name.equals(a.leader()) ? a.price() : 0;
    if (a.status() == Auction.Status.FINISHED) return leading;
    long maximum = lot.rules().stream().filter(r -> r.bidder().equals(name) && r.maximum() > a.price())
            .mapToLong(Rule::maximum).max().orElse(0);
    return Math.max(leading, maximum);
}`,
      explain: [
        "Phiên đang chạy: giữ <code>max(giá mình đang dẫn, trần auto-bid của mình)</code>.",
        "Phiên FINISHED: chỉ người thắng bị giữ đúng giá thắng (chờ thanh toán).",
        "PAID / CANCELED / OPEN → giữ 0. Vì vậy hủy phiên là tiền tự \"hoàn\" mà không cần ghi bút toán hoàn tiền.",
        "<code>held(user, exceptLot)</code> = tổng reservation mọi phiên trừ phiên đang xét. <code>available = balance − held</code>.",
        "Test <code>walletReservesAcrossLotsAndPaysExactlyOnce</code>: alice auto trần 800 → held = 800, không đủ tiền đặt phiên khác."
      ] },
    { name: "AuctionException.java", path: "src/Shared/exception/AuctionException.java", what: "Ngoại lệ nghiệp vụ",
      code: `public class AuctionException extends RuntimeException {
    public AuctionException(String message) { super(message); }
}`,
      explain: ["Unchecked (kế thừa RuntimeException) → không phải khai báo throws khắp nơi.", "AuctionServer bắt riêng: <code>catch (AuctionException e) { reply = new Wire.Reply(id, e.getMessage(), null); }</code> → thông báo tiếng Việt hiện thẳng trên Client.", "Lỗi SQL thì trả câu chung \"Không thể truy cập cơ sở dữ liệu.\" → không lộ chi tiết nội bộ."] },
    { name: "AuctionManagerTest.java", path: "src/Test/test/AuctionManagerTest.java", what: "17 test, có test 20 luồng",
      code: `@Test void simultaneousOffersHaveOneWinner() throws Exception {
    var id = lot(now, now + 60_000).id();
    var start = new CountDownLatch(1);
    var futures = new ArrayList<Future<Boolean>>();
    try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 20; i++) {
            User bidder = new Bidder("b" + i);
            manager.moveMoney(bidder,true,110,UUID.randomUUID().toString());
            futures.add(pool.submit(() -> {
                start.await();                                   // chờ hiệu lệnh xuất phát
                try { manager.bid(bidder, id, 110); return true; }
                catch (AuctionException e) { return false; }
            }));
        }
        start.countDown(); int wins = 0;                         // 20 luồng cùng lao vào
        for (var f : futures) if (f.get(5, TimeUnit.SECONDS)) wins++;
        assertEquals(1, wins);
    }
    assertEquals(1, manager.list().getFirst().bids().size());
}`,
      explain: [
        "20 người mua, mỗi người nạp 110đ, cùng đặt đúng 110đ.",
        "<code>CountDownLatch(1)</code>: tất cả luồng chờ ở <code>start.await()</code>, <code>countDown()</code> thả cùng lúc → tạo tranh chấp thật.",
        "Kỳ vọng: đúng <b>1</b> thành công (người đầu tiên vào khóa), 19 người sau thấy giá hiện tại đã là 110 → <code>110 > 110</code> sai → AuctionException.",
        "Nếu bỏ <code>synchronized</code>, nhiều luồng cùng đọc giá cũ 100 → nhiều người \"thắng\" → test fail.",
        "Clock giả lập (<code>now</code> là biến) → test thời gian, anti-sniping chạy tức thì, không cần sleep."
      ] }
  ],
  concepts: [
    ["synchronized (method)", "Khóa monitor trên đối tượng <code>this</code>. Cả bid, autoBid, tick, settle… dùng chung 1 khóa → thao tác đọc-kiểm tra-ghi là nguyên tử."],
    ["Race condition / Lost update", "2 luồng cùng đọc giá 100, cùng thấy 110 hợp lệ, cùng ghi → mất 1 lượt hoặc 2 người thắng. synchronized loại bỏ việc này."],
    ["Proxy bidding (auto-bid)", "Người mua đặt trần bí mật + bước; hệ thống đặt hộ mức tối thiểu đủ để dẫn đầu."],
    ["PriorityQueue", "Hàng đợi ưu tiên (heap). poll() lấy phần tử ưu tiên nhất O(log n), peek() xem phần tử kế O(1)."],
    ["Anti-sniping", "Chống \"bắn tỉa\" giây cuối: lượt đặt trong 10s cuối → gia hạn 60s."],
    ["Escrow (ký quỹ)", "Tiền bị giữ khi đang dẫn đầu/đặt trần auto-bid; được tính động từ trạng thái phiên."],
    ["Idempotent", "Gọi lặp nhiều lần cho cùng kết quả. moveMoney dùng requestId UUID; wallet_entry có khóa (owner, ref) → nạp 2 lần cùng mã chỉ tính 1."],
    ["Clock injection", "AuctionManager nhận <code>Clock</code> qua constructor → test điều khiển thời gian được."]
  ],
  why: [
    { q: "Vì sao dùng synchronized thay vì không khóa hoặc khóa lạc quan (optimistic)?", yes: "<b>synchronized:</b> đơn giản, đúng tuyệt đối; mỗi lệnh chỉ vài ms nên khóa chung không thành nút cổ chai ở quy mô bài tập; test 20 luồng chứng minh 1 người thắng.", no: "<b>Không khóa:</b> mất lượt, 2 người thắng. <b>Optimistic/retry:</b> phức tạp hơn nhiều, phải xử lý thử lại khi xung đột." },
    { q: "Vì sao resolve() tính thẳng thay vì lặp tăng giá từng bước?", yes: "<b>PriorityQueue + công thức:</b> 1 phép tính bất kể trần lớn cỡ nào; lịch sử gọn (chỉ thêm 1 lượt tự động).", no: "<b>Lặp từng bước:</b> trần 1 tỷ, bước 1.000đ → tới 1 triệu vòng lặp và 1 triệu dòng lịch sử, giữ khóa rất lâu." }
  ],
  qa: [
    { lv: "easy", q: "Vòng đời một phiên đấu giá?", a: "<code>OPEN</code> (chưa tới giờ) → <code>RUNNING</code> (tick khi now ≥ start) → <code>FINISHED</code> (tick khi now ≥ end, hoặc Admin finish) → <code>PAID</code> (người thắng settle pay) hoặc <code>CANCELED</code> (Admin hủy). Phần mở rộng có thêm <code>PENDING</code> (chờ Admin duyệt) và <code>PAUSED</code> (Admin tạm dừng)." },
    { lv: "mid", q: "Điều kiện để một lượt bid() hợp lệ?", a: "(1) Vai trò BIDDER; (2) phiên RUNNING, không PAUSED/PENDING; (3) <code>amount > giá hiện tại</code> và ≤ MAX_PRICE; (4) không phải người đang dẫn đầu; (5) <code>amount ≤ số dư − tiền giữ ở phiên khác</code>; (6) chưa quá <code>end</code> (kiểm tra trong resolve). Đặt thủ công không có bước giá tối thiểu." },
    { lv: "hard", q: "Cho ví dụ chạy tay resolve(). Giá mở 100, Alice auto trần 300 bước 5, sau đó Bob auto trần 300 bước 10.", a: "Alice đặt quy tắc: queue chỉ có Alice, rival = 0, Alice chưa dẫn → target = min(300, max(100,0)+5) = <b>105</b>, Alice dẫn. Bob đặt: queue [Alice(300, prio 1), Bob(300, prio 2)]; bằng trần nên Alice (đặt trước) đứng đầu; rival = 300 ≥ 105 → target = min(300, max(105,300)+5) = <b>300</b>, Alice vẫn dẫn ở 300. Bob muốn thắng phải đặt tay 301. (Đúng test <code>privateCeilingsSurviveRestartAndTiesFavorEarlierRule</code>.)" },
    { lv: "hard", q: "Anti-sniping hoạt động thế nào? Có gia hạn vô hạn không?", a: "Trong resolve: nếu có lượt mới và <code>end − now ≤ 10.000ms</code> thì <code>end += 60.000</code>. Sau khi gia hạn, thời gian còn ~70s > 10s nên các lượt tiếp không gia hạn tiếp cho tới khi lại vào 10s cuối. Có thể kéo dài nếu cứ đặt ở 10s cuối — đúng mục đích cho người khác có thời gian phản ứng. Test: <code>manualBidTriggersProxyAndExtendsOnce</code>." },
    { lv: "hard", q: "Nếu bỏ synchronized thì lỗi gì xảy ra? Chứng minh thế nào?", a: "Race condition: 2 luồng cùng đọc price = 100, cùng kiểm tra 110 > 100, cùng ghi → hoặc mất 1 lượt (lost update), hoặc lịch sử có 2 người cùng 110. Test <code>simultaneousOffersHaveOneWinner</code> cho 20 luồng virtual thread chờ <code>CountDownLatch</code> rồi cùng bid 110 và assert đúng 1 người thành công." },
    { lv: "mid", q: "synchronized ở AuctionManager có làm chậm Server không?", a: "Mỗi lệnh chỉ vài mili-giây (SQLite cục bộ), nên ở quy mô bài tập không đáng kể. Đổi lại đảm bảo đúng tuyệt đối. Các phần không đụng luật đấu giá (đọc socket, gửi JSON) vẫn chạy song song trên virtual thread riêng." },
    { lv: "mid", q: "Tiền ký quỹ được giữ và hoàn thế nào?", a: "Không có cột 'tiền giữ'. <code>AuctionStore.reservation()</code> tính: phiên đang chạy giữ max(giá mình đang dẫn, trần auto-bid của mình); phiên FINISHED giữ giá thắng; PAID/CANCELED giữ 0. Bị vượt giá → không dẫn nữa → tự hết giữ. Hủy phiên → CANCELED → về 0. Thanh toán ghi 2 bút toán <code>wallet_entry</code> (−người thắng, +người bán) trong 1 transaction." },
    { lv: "mid", q: "Vì sao AuctionManager không dùng Singleton getInstance()?", a: "Server chỉ tạo đúng 1 đối tượng trong <code>AuctionServer</code> và truyền (dependency injection). Không dùng biến static để mỗi test tạo AuctionManager riêng với DB và Clock riêng, không dính trạng thái toàn cục." },
    { lv: "easy", q: "tick() chạy ở đâu, bao lâu một lần?", a: "<code>AuctionServer.serve()</code>: <code>timer.scheduleWithFixedDelay(() -> manager.tick(), 0, 250, MILLISECONDS)</code>. Ngoài ra <code>lookup()</code> và <code>list()</code> cũng gọi tick() trước để trạng thái luôn đúng ngay lúc xử lý lệnh." },
    { lv: "mid", q: "Rút tiền bấm 2 lần (mạng lag) có bị trừ 2 lần không?", a: "Không. Client gửi <code>requestId</code> UUID; <code>moveMoney</code> kiểm tra <code>store.recordedAmount(user, ref)</code> — đã có thì trả ví hiện tại, không ghi thêm. Bảng <code>wallet_entry</code> có khóa chính (owner, ref) nên DB cũng chặn trùng. Test: <code>withdrawalIsIdempotentAndCannotOverdraw</code>." }
  ],
  quiz: [
    { q: "Đặt giá thủ công cần thỏa điều kiện giá nào?", o: ["≥ giá hiện tại + bước giá", "> giá hiện tại", "≥ giá khởi điểm", "Bất kỳ"], a: 1, e: "require(amount > a.price() ...). Bước giá chỉ dùng cho auto-bid." },
    { q: "Anti-sniping: còn bao nhiêu giây thì gia hạn, gia hạn bao lâu?", o: ["30s → +30s", "10s → +60s", "60s → +10s", "5s → +5s"], a: 1, e: "end - now <= 10_000 → end += 60_000" },
    { q: "Trong PriorityQueue, hai quy tắc bằng trần thì ai ưu tiên?", o: ["Ngẫu nhiên", "Bước giá lớn hơn", "Người đặt quy tắc trước (priority nhỏ)", "Người có nhiều tiền hơn"], a: 2, e: "comparingLong(maximum).reversed().thenComparingLong(priority)" },
    { q: "tick() được gọi định kỳ bao lâu?", o: ["1 giây", "250 ms", "10 giây", "Chỉ khi có bid"], a: 1, e: "scheduleWithFixedDelay(..., 0, 250, MILLISECONDS)" },
    { q: "Admin hủy phiên dùng phương thức nào?", o: ["finish()", "settle(user, id, false)", "delete()", "tick()"], a: 1, e: "case \"cancel\", \"pay\" -> manager.settle(user, id, action.equals(\"pay\"))" },
    { q: "Test 20 luồng kỳ vọng bao nhiêu người thắng?", o: ["0", "1", "20", "Tùy máy"], a: 1, e: "assertEquals(1, wins)" }
  ],
  checklist: [
    "Nói trôi chảy kịch bản Slide 10, 11, 12",
    "Viết lại được điều kiện của bid() không nhìn code",
    "Chạy tay được resolve() với ví dụ Alice/Bob (dùng mô phỏng bên dưới)",
    "Giải thích race condition + vì sao synchronized + test 20 luồng",
    "Giải thích escrow tính động (reservation) và settle/pay transaction",
    "Biết tick() 250ms ở đâu và next_change dùng để làm gì",
    "Nắm 5 file + bảng đối chiếu đề bài (Checkstyle, Singleton, exception)",
    "Ôn phần mở rộng (tab Mở rộng) vì bạn trình bày Slide 16–17"
  ],
  simulator: true
},
/* ---------------------------------------------------------- PHẦN 4 */
{
  id: "p4", short: "P4", member: "Nguyễn Tuấn Tú", nick: "Tú", mssv: "25020803",
  title: "Phần 4 · Server, mạng, CSDL & kiểm thử", color: "#fbbf24", slides: "Slide 13 – 15",
  summary: "Bạn phụ trách <b>đường ống</b> nối mọi thứ: TCP Socket, giao thức JSON từng dòng, Virtual Threads, push realtime, SQLite và CI. Câu hỏi hay gặp: <b>vì sao Socket mà không phải HTTP</b>, <b>ghép request/reply thế nào</b>, <b>push không polling ra sao</b>, <b>transaction</b>.",
  oneLine: "ServerSocket → mỗi Client 1 Virtual Thread; JSON 1 dòng/1 thông điệp, ghép theo id; id = 0 là push \"changed\" qua ArrayBlockingQueue(1); SQLite WAL + commit/rollback.",
  script: [
    { slide: "Slide 13", text: "Em xin trình bày <em>Phần 4 – Server và giao tiếp mạng</em>. <em>MainServer</em> khởi động, khóa file DB bằng <em>FileChannel.tryLock()</em> để không có 2 Server cùng ghi một DB, tạo dữ liệu mẫu khi chạy <em>--demo</em>. <em>AuctionServer</em> mở <em>ServerSocket</em>, mỗi Client kết nối được cấp riêng một <em>Virtual Thread</em>.<br><br>Giao thức nằm trong <em>Wire</em>: mỗi thông điệp là <em>một dòng JSON</em>. Request có <em>id, action, data</em>; Reply có <em>id, error, data</em>. <em>AuctionClient</em> đánh số id tăng dần và giữ một <em>CompletableFuture</em> cho mỗi id, nên nhiều lệnh gửi song song vẫn ghép đúng phản hồi.<br><br>Khi dữ liệu thay đổi, Server đẩy thông điệp <em>id = 0, \"changed\"</em> cho mọi Client – không cần Client hỏi lặp. Mỗi kết nối có một <em>ArrayBlockingQueue dung lượng 1</em> nên nhiều thay đổi liên tiếp được gộp lại.<br><br>Nhóm chọn TCP Socket thay vì HTTP vì kết nối giữ mở hai chiều, Server chủ động đẩy được ngay; chọn JSON thay vì Java Serialization vì dễ đọc, dễ gỡ lỗi và an toàn hơn." },
    { slide: "Slide 14", text: "<em>AuctionStore</em> là tầng duy nhất chạm SQLite. Nó bật <em>WAL</em> để đọc không chặn ghi, bật <em>foreign_keys</em> và <em>busy_timeout</em>. Thao tác nhạy cảm như thanh toán <em>pay()</em> dùng <em>setAutoCommit(false)</em> → ghi 2 bút toán ví và cập nhật phiên → <em>commit</em>; lỗi giữa chừng thì <em>rollback</em> toàn bộ.<br><br>Kiểm thử: <em>AuctionManagerTest</em> 17 test, <em>NetworkTest</em> 6 test chạy Server thật trên cổng ngẫu nhiên với nhiều Client, <em>RealAuthTest</em> 3 test, <em>ViewTest</em> 2 test giao diện. Tổng 28 test, chạy tự động trên GitHub Actions bằng <em>ci.yml</em> với <em>xvfb-run</em> để có màn hình ảo cho JavaFX." },
    { slide: "Slide 15", text: "Cách chạy: luôn bật Server trước bằng <em>mvn compile exec:java \"-Dexec.args=--demo\"</em>, chờ dòng <em>8SYSTEM | 127.0.0.1:5050</em>, sau đó mở một hoặc nhiều Client bằng <em>mvn javafx:run</em>. Tài khoản demo nhaban, nguoimua, admin, mật khẩu Phien08demo. Kiểm thử: <em>mvn test</em> chạy 26 test không cần màn hình, <em>mvn \"-Dtest.fx=true\" verify</em> chạy đủ 28. Tiếp theo bạn Tân trình bày nhanh phần mở rộng." }
  ],
  files: [
    { name: "MainServer.java", path: "src/Server/MainServer.java", what: "Khởi động Server",
      code: `Path file = Path.of(System.getProperty("auction.db", demo ? "data/demo.sqlite" : "data/auction.sqlite")).toAbsolutePath();
String host = System.getProperty("auction.host", "127.0.0.1");
int port = Integer.getInteger("auction.port", cfg.port());
try (var guard = FileChannel.open(Path.of(file + ".lock"), StandardOpenOption.CREATE, StandardOpenOption.WRITE);
     var lock = guard.tryLock()) {
    if (lock == null) throw new IllegalStateException("Cơ sở dữ liệu đang được máy chủ khác sử dụng.");
    try (var store = new AuctionStore("jdbc:sqlite:" + file);
         var server = new AuctionServer(store, host, port, cfg)) {
        String adminPassword = System.getenv("AUCTION_ADMIN_PASSWORD");
        if (demo && adminPassword == null) adminPassword = "Phien08demo";
        if (adminPassword != null && store.account("admin") == null)
            server.users.create("admin", adminPassword, User.Role.ADMIN);
        if (demo) seed(store, server);
        System.out.printf("8SYSTEM | %s:%d | %s%n", host, server.port(), file);
        server.serve();
    }
}`,
      explain: [
        "<code>--demo</code> dùng <code>data/demo.sqlite</code>; không có thì <code>data/auction.sqlite</code>.",
        "<code>tryLock()</code> trên file <code>.lock</code>: lần chạy Server thứ 2 nhận <code>null</code> → báo lỗi, tránh 2 tiến trình cùng ghi DB.",
        "try-with-resources: tự đóng store, server, khóa khi tắt.",
        "Tạo admin (mật khẩu từ biến môi trường, hoặc Phien08demo ở demo) và seed 3 tài khoản + 3 phiên mẫu.",
        "<code>server.serve()</code> chặn ở đây để nhận kết nối mãi."
      ] },
    { name: "AuctionServer.java", path: "src/Server/network/AuctionServer.java", what: "ServerSocket, Virtual Threads, push",
      code: `public void serve() throws IOException {
    timer.scheduleWithFixedDelay(() -> {
        try { manager.tick(); } catch (SQLException e) { System.err.println(e.getMessage()); }
    }, 0, 250, TimeUnit.MILLISECONDS);
    while (!listener.isClosed()) {
        Socket client = listener.accept();          // chờ Client kết nối
        Peer peer = new Peer(client);
        peers.add(peer);
        Thread.startVirtualThread(peer);            // 1 Client = 1 virtual thread
    }
}
private void notifyPeers() {
    for (Peer peer : peers) if (peer.user != null) peer.changes.offer(true);
}
private final class Peer implements Runnable {
    final BlockingQueue<Boolean> changes = new ArrayBlockingQueue<>(1);
    volatile User user;                             // phiên đăng nhập gắn với socket này
    @Override public void run() {
        try (socket; var input = Wire.reader(socket); var output = Wire.writer(socket)) {
            push = Thread.startVirtualThread(() -> {
                while (changes.take()) Wire.send(output, new Wire.Reply(0, null, new JsonPrimitive("changed")));
            });
            String line;
            while ((line = input.readLine()) != null) {
                var req = Wire.JSON.fromJson(line, Wire.Request.class);
                var guard = ("password".equals(req.action()) || "lockAccount".equals(req.action()))
                        ? sessions.writeLock() : sessions.readLock();
                guard.lock();
                try { reply = new Wire.Reply(id, null, Wire.JSON.toJsonTree(dispatch(req))); }
                finally { guard.unlock(); }
                /* catch AuctionException -> Reply(id, e.getMessage(), null) */
                Wire.send(output, reply);
            }
        } finally { peers.remove(this); if (push != null) push.interrupt(); }
    }
}`,
      explain: [
        "<code>listener.accept()</code> chặn đến khi có Client; mỗi Client tạo 1 <code>Peer</code> chạy trên <b>virtual thread</b> riêng.",
        "Mỗi Peer có thêm 1 virtual thread <b>push</b> chờ <code>changes.take()</code> và gửi <code>Reply(0, null, \"changed\")</code>.",
        "<code>notifyPeers()</code> (chính là <code>onChange</code> của AuctionManager) gọi <code>offer(true)</code>: hàng đợi dung lượng 1 đã đầy thì offer trả false → <b>gộp</b> nhiều thay đổi thành 1 thông báo.",
        "Chỉ gửi cho peer đã đăng nhập (<code>peer.user != null</code>).",
        "<code>volatile User user</code>: phiên gắn với socket; <code>dispatch()</code> dùng user này để kiểm quyền → Client không giả mạo vai trò được.",
        "<code>ReentrantReadWriteLock(true)</code>: lệnh thường lấy read lock (chạy song song); <code>password</code>/<code>lockAccount</code> lấy write lock → chờ các lệnh đang chạy xong rồi mới thu hồi phiên (đóng socket của tài khoản bị khóa).",
        "<code>dispatch()</code> là một <code>switch(action)</code> lớn: \"bid\" → <code>manager.bid(...)</code>, \"list\" → <code>manager.list()</code>…"
      ] },
    { name: "AuctionClient.java", path: "src/Client/network/AuctionClient.java", what: "Ghép request/reply theo id",
      code: `private final ConcurrentMap<Long, CompletableFuture<JsonElement>> pending = new ConcurrentHashMap<>();
private final AtomicLong next = new AtomicLong();

public AuctionClient(String host, int port, Runnable onChange, Runnable onDisconnect) throws IOException {
    socket.connect(new InetSocketAddress(host, port), 10000);
    out = Wire.writer(socket);
    Thread.startVirtualThread(() -> {
        try (var in = Wire.reader(socket)) {
            String line;
            while ((line = in.readLine()) != null) {
                var reply = Wire.JSON.fromJson(line, Wire.Reply.class);
                if (reply.id() == 0) { onChange.run(); continue; }       // push
                var waiting = pending.remove(reply.id());
                if (waiting == null) continue;
                if (reply.error() == null) waiting.complete(reply.data());
                else waiting.completeExceptionally(new IllegalArgumentException(reply.error()));
            }
        } catch (IOException | JsonParseException ignored) {}
        finally {
            close();
            pending.values().forEach(f -> f.completeExceptionally(new IOException("Mất kết nối máy chủ.")));
            onDisconnect.run();
        }
    });
}
public JsonElement call(String action, JsonObject data) throws Exception {
    long id = next.incrementAndGet();
    var future = new CompletableFuture<JsonElement>();
    pending.put(id, future);
    try {
        Wire.send(out, new Wire.Request(id, action, data));
        return future.get(10, TimeUnit.SECONDS);
    } finally { pending.remove(id); }
}`,
      explain: [
        "<code>AtomicLong next</code>: sinh id 1, 2, 3… an toàn đa luồng (id 0 dành cho push).",
        "<code>call()</code>: tạo <code>CompletableFuture</code>, cất vào map theo id, gửi request, rồi <code>get(10s)</code> chờ.",
        "Luồng đọc nền: mỗi dòng là 1 Reply; <code>id == 0</code> → push, gọi onChange; còn lại tìm future theo id và <code>complete</code>.",
        "Có <code>error</code> → <code>completeExceptionally(IllegalArgumentException)</code> → nơi gọi nhận đúng thông báo lỗi nghiệp vụ.",
        "Nhờ ghép theo id, phản hồi về <b>khác thứ tự</b> vẫn đúng chủ.",
        "Rớt mạng: hoàn thành lỗi mọi future đang chờ để không ai bị treo, rồi gọi onDisconnect."
      ] },
    { name: "Wire.java", path: "src/Shared/protocol/Wire.java", what: "Giao thức JSON từng dòng",
      code: `/** One UTF-8 JSON object per line. Request and reply share an id; push events have id zero. */
public final class Wire {
    public static final Gson JSON = new Gson();
    public record Request(long id, String action, JsonObject data) {}
    public record Reply(long id, String error, JsonElement data) {}
    public static BufferedReader reader(Socket socket) throws IOException {
        return new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
    }
    public static void send(BufferedWriter writer, Object message) throws IOException {
        String line = JSON.toJson(message);
        synchronized (writer) { writer.write(line); writer.newLine(); writer.flush(); }
    }
}`,
      explain: [
        "Đóng khung thông điệp bằng xuống dòng: Gson không sinh ký tự xuống dòng thật trong JSON nên đọc <code>readLine()</code> là ra đúng 1 thông điệp.",
        "VD gửi: <code>{\"id\":7,\"action\":\"bid\",\"data\":{\"id\":\"lot-1\",\"amount\":900000}}</code>",
        "VD nhận: <code>{\"id\":7,\"data\":{...Auction...}}</code> hoặc <code>{\"id\":7,\"error\":\"Bạn đang dẫn đầu phiên.\"}</code>; push: <code>{\"id\":0,\"data\":\"changed\"}</code>.",
        "<code>synchronized (writer)</code>: ở Server, luồng trả lời và luồng push cùng ghi 1 socket → phải khóa để 2 dòng JSON không bị trộn lẫn.",
        "UTF-8 cố định → tiếng Việt không lỗi font giữa các máy."
      ] },
    { name: "AuctionStore.java", path: "src/Server/repository/AuctionStore.java", what: "Tầng SQLite duy nhất",
      code: `public AuctionStore(String url) throws SQLException {
    db = DriverManager.getConnection(url);
    try (var sql = db.createStatement()) {
        sql.execute("PRAGMA busy_timeout=5000");
        sql.execute("PRAGMA journal_mode=WAL");
        sql.execute("PRAGMA foreign_keys=ON");
        sql.execute("CREATE TABLE IF NOT EXISTS lot(id TEXT PRIMARY KEY, body TEXT NOT NULL, next_change INTEGER)");
        /* ... account, profile, photo, watching, wallet_entry ... */
    }
}
public synchronized void pay(Auction paid) throws SQLException {
    String ref = "sale/" + paid.id();
    db.setAutoCommit(false);
    try {
        Math.addExact(balance(paid.seller()), paid.price());           // chống tràn số
        record(paid.leader(), ref, "Thanh toán · " + paid.name(), -paid.price());
        record(paid.seller(), ref, "Bán sản phẩm · " + paid.name(), paid.price());
        save(new Lot(paid, List.of()));
        db.commit();
    } catch (SQLException | RuntimeException ex) { db.rollback(); throw ex; }
    finally { db.setAutoCommit(true); }
}`,
      explain: [
        "<b>WAL</b> (Write-Ahead Logging): ghi vào file nhật ký trước, người đọc không bị chặn khi đang ghi.",
        "<code>foreign_keys=ON</code>: SQLite mặc định TẮT khóa ngoại, phải bật thủ công. <code>busy_timeout=5000</code>: chờ tối đa 5s nếu DB đang bận.",
        "Bảng <code>lot</code> lưu cả phiên + quy tắc auto-bid dưới dạng <b>JSON</b> (cột <code>body</code>), cột <code>next_change</code> có index để <code>tick()</code> tìm nhanh phiên cần đổi trạng thái.",
        "<code>pay()</code>: <code>setAutoCommit(false)</code> → 3 thao tác (trừ người thắng, cộng người bán, cập nhật phiên PAID) → <code>commit()</code>. Lỗi bất kỳ → <code>rollback()</code>: không bao giờ có chuyện trừ tiền mà người bán không nhận.",
        "Ví là <b>sổ cái</b> <code>wallet_entry(owner, ref, label, delta, time)</code>, khóa chính (owner, ref); số dư = <code>SUM(delta)</code>.",
        "Dùng <code>PreparedStatement</code> với <code>?</code> → chống SQL Injection.",
        "Tổng 10 bảng: account, profile, lot, photo, watching, wallet_entry + (mở rộng) oauth_identity, avatar, lot_chat, audit_log."
      ] },
    { name: "Kiểm thử & CI", path: "src/Test/test/ · pom.xml · .github/workflows/ci.yml", what: "28 test JUnit 5",
      code: `# .github/workflows/ci.yml (rút gọn)
runs-on: ubuntu-latest
steps:
  - uses: actions/setup-java   # Temurin JDK 25
  - run: xvfb-run -a mvn -B -Dtest.fx=true verify

# Chạy tại máy
mvn test                       # 26 test (ViewTest tự bỏ qua 2 test JavaFX)
mvn "-Dtest.fx=true" verify    # đủ 28 test`,
      explain: [
        "<code>AuctionManagerTest</code> (17): luật đấu giá, auto-bid, anti-sniping, ví, 20 luồng, quyền Admin.",
        "<code>NetworkTest</code> (6): khởi động <b>Server thật</b> trên cổng 0 (cổng ngẫu nhiên), mở nhiều <code>AuctionClient</code>; VD <code>twoClientsSeeCommittedBidAndPerSocketPermissions</code> – client B nhận push khi A đặt giá; quyền gắn theo từng socket.",
        "<code>RealAuthTest</code> (3): OTP email, Google OAuth (giả lập), tiền ảo khi đăng ký.",
        "<code>ViewTest</code> (2): định dạng Display + kịch bản đăng nhập–đặt giá trên giao diện JavaFX thật (chỉ chạy khi <code>-Dtest.fx=true</code>).",
        "<code>xvfb-run</code>: tạo màn hình ảo trên Linux CI để JavaFX chạy được.",
        "<code>pom.xml</code>: Java 21, JavaFX 21.0.2, Gson 2.11.0, sqlite-jdbc 3.49.1.0, JUnit 5.11.4; plugin <code>exec</code> (chạy Server), <code>javafx</code> (chạy Client), <code>surefire</code> (chạy test)."
      ] }
  ],
  concepts: [
    ["TCP Socket", "Kết nối 2 chiều, giữ mở, đảm bảo thứ tự và không mất dữ liệu. ServerSocket nghe, Socket kết nối."],
    ["Virtual Thread", "Luồng nhẹ Java 21; khi chờ I/O (readLine) nó nhả luồng hệ điều hành → hàng nghìn kết nối vẫn nhẹ, code vẫn viết kiểu tuần tự dễ hiểu."],
    ["Framing (đóng khung)", "Cách biết 1 thông điệp kết thúc ở đâu trên luồng byte TCP. Ở đây: mỗi dòng 1 JSON."],
    ["Request/Reply ghép id", "Client đánh số id, Server trả cùng id, Client tra map pending để giao kết quả đúng nơi chờ."],
    ["Push vs Polling", "Polling: Client hỏi lặp \"có gì mới không?\". Push: Server chủ động báo khi có thay đổi. Nhóm dùng push id = 0."],
    ["BlockingQueue(1)", "Hàng đợi chặn dung lượng 1: offer khi đầy thì bỏ qua → gộp thông báo; take chặn chờ."],
    ["ReadWriteLock", "Nhiều người đọc cùng lúc, người ghi độc quyền. Dùng để thu hồi phiên an toàn."],
    ["Transaction ACID", "Atomic (tất cả hoặc không), Consistent, Isolated, Durable. commit/rollback trong pay()."],
    ["WAL", "Write-Ahead Logging của SQLite: đọc và ghi song song tốt hơn chế độ rollback journal mặc định."],
    ["CI", "Continuous Integration: mỗi lần push code, GitHub Actions tự build + chạy test."]
  ],
  why: [
    { q: "Vì sao TCP Socket thay vì HTTP REST?", yes: "<b>TCP Socket giữ mở:</b> Server đẩy \"changed\" ngay khi có lượt đặt; không tốn request lặp; độ trễ thấp; phù hợp đấu giá realtime.", no: "<b>HTTP REST:</b> mô hình hỏi–đáp, Server không tự gửi được; muốn realtime phải polling mỗi vài giây → chậm và tốn tài nguyên (hoặc phải thêm WebSocket/SSE)." },
    { q: "Vì sao JSON thay vì Java Serialization (ObjectOutputStream)?", yes: "<b>JSON:</b> đọc được bằng mắt khi gỡ lỗi, không phụ thuộc serialVersionUID, ngôn ngữ khác cũng đọc được, không có lỗ hổng giải tuần tự hóa.", no: "<b>Java Serialization:</b> nhị phân khó debug, đổi lớp là vỡ tương thích, từng có nhiều lỗ hổng thực thi mã từ xa khi giải tuần tự dữ liệu không tin cậy." },
    { q: "Vì sao Virtual Thread thay vì thread pool truyền thống?", yes: "<b>Virtual Thread:</b> mỗi Client 1 luồng, code tuần tự đơn giản, không lo cạn pool khi nhiều kết nối chờ I/O.", no: "<b>Platform thread:</b> mỗi luồng ~1MB stack; nhiều Client dễ cạn tài nguyên; dùng NIO/selector thì code phức tạp hơn nhiều." },
    { q: "Vì sao SQLite thay vì file nhị phân/CSV hoặc MySQL?", yes: "<b>SQLite:</b> 1 file, không cài server, vẫn có SQL, khóa ngoại, transaction ACID, rollback khi lỗi.", no: "<b>File/CSV:</b> ghi dở là hỏng dữ liệu, không có transaction. <b>MySQL:</b> phải cài và cấu hình dịch vụ riêng, nặng cho bài tập desktop." }
  ],
  qa: [
    { lv: "easy", q: "Một Client kết nối thì Server làm gì?", a: "<code>listener.accept()</code> trả về <code>Socket</code> → tạo <code>Peer</code>, thêm vào tập <code>peers</code> → <code>Thread.startVirtualThread(peer)</code>. Trong Peer: 1 vòng <code>readLine()</code> đọc request và 1 virtual thread push chờ thông báo thay đổi." },
    { lv: "mid", q: "Làm sao biết phản hồi nào là của lệnh nào khi gửi nhiều lệnh cùng lúc?", a: "Mỗi request có <code>id</code> do <code>AtomicLong</code> sinh. Client giữ <code>ConcurrentHashMap&lt;id, CompletableFuture&gt;</code>. Server trả Reply cùng id. Luồng đọc của Client lấy future theo id và <code>complete</code>. id = 0 dành riêng cho push." },
    { lv: "mid", q: "Push \"changed\" hoạt động thế nào? Có phải polling không?", a: "Không phải polling. AuctionManager sau mỗi lần <code>save()</code> gọi <code>onChange</code> = <code>notifyPeers()</code> → <code>offer(true)</code> vào <code>ArrayBlockingQueue(1)</code> của từng peer đã đăng nhập. Virtual thread push đang <code>take()</code> thức dậy và gửi <code>Reply(0, null, \"changed\")</code>. Client nhận thì gọi <code>list</code> để lấy dữ liệu mới." },
    { lv: "hard", q: "Vì sao queue dung lượng 1? Có mất thông báo không?", a: "Để gộp: 10 thay đổi liên tiếp mà Client chưa kịp nhận thì chỉ cần 1 thông báo, vì Client luôn tải TOÀN BỘ trạng thái mới bằng <code>list</code>. Không mất thông tin: nếu queue đã có 1 thông báo chưa gửi, thông báo đó đủ để Client tải trạng thái mới nhất." },
    { lv: "hard", q: "Vì sao Wire.send phải synchronized(writer)?", a: "Ở Server, cùng 1 socket có 2 luồng ghi: luồng trả lời request và luồng push. Không khóa thì 2 chuỗi JSON có thể bị ghi xen kẽ thành 1 dòng hỏng. Khóa trên writer đảm bảo mỗi dòng được ghi trọn vẹn." },
    { lv: "mid", q: "Client giả mạo vai trò Admin được không?", a: "Không. Vai trò lấy từ DB khi đăng nhập và lưu trong <code>Peer.user</code> phía Server, gắn với socket. Mọi lệnh sau đó dùng user này để kiểm quyền (<code>requireAdmin()</code>, <code>user.role()</code>). Client không gửi vai trò trong các lệnh nghiệp vụ. Test <code>twoClientsSeeCommittedBidAndPerSocketPermissions</code>." },
    { lv: "mid", q: "Transaction trong pay() đảm bảo gì?", a: "3 thao tác trừ tiền người thắng, cộng tiền người bán, đổi phiên sang PAID nằm trong 1 transaction (<code>setAutoCommit(false)</code> … <code>commit()</code>). Lỗi giữa chừng → <code>rollback()</code> hủy hết. Tính nguyên tử: không có trạng thái nửa vời." },
    { lv: "mid", q: "Bật 2 Server cùng lúc thì sao?", a: "MainServer giữ khóa <code>FileChannel.tryLock()</code> trên file <code>data/demo.sqlite.lock</code>. Server thứ 2 nhận <code>null</code> và báo \"Cơ sở dữ liệu đang được máy chủ khác sử dụng.\" (Nếu trùng cổng 5050 thì bind cũng lỗi.)" },
    { lv: "easy", q: "Mất kết nối thì Server dọn dẹp gì?", a: "<code>readLine()</code> trả null/IOException → thoát vòng lặp → finally: <code>peers.remove(this)</code>, ngắt luồng push; try-with-resources đóng socket. Phiên đăng nhập gắn socket nên tự hết." },
    { lv: "mid", q: "NetworkTest test được gì mà AuctionManagerTest không test được?", a: "NetworkTest chạy Server thật (cổng ngẫu nhiên) và nhiều AuctionClient thật: kiểm tra JSON qua socket, push realtime giữa 2 client, quyền theo từng socket, lỗi request sai định dạng trả về sạch, thu hồi phiên khi đổi mật khẩu/khóa tài khoản." },
    { lv: "easy", q: "Vì sao CI cần xvfb-run?", a: "Máy chủ GitHub Actions Ubuntu không có màn hình. <code>xvfb-run</code> tạo màn hình ảo X11 để ViewTest mở được cửa sổ JavaFX." }
  ],
  quiz: [
    { q: "Push \"changed\" có id bằng bao nhiêu?", o: ["-1", "0", "1", "Tùy request"], a: 1, e: "Reply(0, null, \"changed\")" },
    { q: "Mỗi Client được Server phục vụ bằng?", o: ["Thread pool 10 luồng", "1 Virtual Thread", "Luồng FX", "Selector NIO"], a: 1, e: "Thread.startVirtualThread(peer)" },
    { q: "Client chờ phản hồi tối đa bao lâu?", o: ["1s", "5s", "10s", "Vô hạn"], a: 2, e: "future.get(10, TimeUnit.SECONDS)" },
    { q: "Hàng đợi push mỗi peer có dung lượng?", o: ["1", "10", "100", "Không giới hạn"], a: 0, e: "new ArrayBlockingQueue<>(1) → gộp thông báo." },
    { q: "PRAGMA nào cho đọc không chặn ghi?", o: ["foreign_keys=ON", "journal_mode=WAL", "busy_timeout=5000", "synchronous=OFF"], a: 1, e: "WAL = Write-Ahead Logging." },
    { q: "Tổng số test JUnit khi chạy -Dtest.fx=true verify?", o: ["21", "26", "28", "30"], a: 2, e: "17 + 6 + 3 + 2 = 28" }
  ],
  checklist: [
    "Nói trôi chảy kịch bản Slide 13, 14, 15",
    "Vẽ được sơ đồ: accept → Peer → readLine → dispatch → Reply",
    "Giải thích ghép id bằng ConcurrentHashMap + CompletableFuture",
    "Giải thích push id=0 + ArrayBlockingQueue(1)",
    "Trả lời 'Socket vs HTTP' và 'JSON vs Serialization'",
    "Giải thích transaction pay() + WAL",
    "Kể 4 file test và số test mỗi file (17/6/3/2)",
    "Tự chạy demo: Server --demo + 2 Client + mvn test"
  ]
}
];

window.BTL_EXT = {
  id: "ext", member: "Nguyễn Ngọc Tân", title: "Phần mở rộng nâng cao (Slide 16 – 17)", color: "#fb7185",
  script: [
    { slide: "Slide 16", text: "Ngoài 15 slide mã nguồn chính theo yêu cầu môn học, em xin giới thiệu nhanh phần <em>mở rộng tích hợp thêm</em> để hệ thống chạy được với người dùng thật.<br><br>Thứ nhất là <em>kết nối qua Internet</em>: máy chủ chạy cục bộ mở đường hầm TCP (Pinggy), đăng địa chỉ lên <em>api/server.json</em> qua HTTPS; Client tự đọc và kiểm tra kết nối mà không cần IP tĩnh hay mở port router.<br><br>Thứ hai là <em>xác thực thật</em>: gửi <em>Email OTP 6 số</em> qua Brevo API hoặc Gmail SMTP (lưu băm SHA-256, sống 5 phút) và đăng nhập <em>Google OAuth 2.0 + PKCE</em> qua trình duyệt mà không nhúng bí mật vào file cài.<br><br>Thứ ba là <em>mở rộng quyền quản trị Admin</em>: có <em>AdminWorkspaceView</em> để duyệt phiên chờ, tạm dừng/tiếp tục phiên (tự cộng bù thời gian dừng), gỡ hủy phiên, khóa/mở khóa tài khoản có thu hồi phiên socket, lưu <em>audit_log</em>; và người dùng được chuyển vai trò <em>Bidder ↔ Seller</em> khi không vướng ký quỹ." },
    { slide: "Slide 17", text: "Cuối cùng là <em>nâng cấp giao diện Auction OS</em> gồm các khu vực trực quan như Ví, Lịch sử, Quản trị, hỗ trợ Sáng/Tối và video hướng dẫn tích hợp; cùng <em>đóng gói bộ cài Windows 64-bit độc lập</em> bằng <em>jpackage + Inno Setup 6</em> (~55 MB, có sẵn Java Runtime nên người dùng cài xong chạy luôn không cần cài JDK). Ứng dụng còn có <em>UpdateChecker</em> tự kiểm tra bản mới và đối chiếu mã băm <em>SHA-256</em> trước khi cài. Em xin kết thúc phần trình bày của Nhóm 8, rất mong nhận được góp ý và câu hỏi của Quý Thầy Cô ạ." }
  ],
  items: [
    { t: "1. Kết nối người dùng thật qua Internet", files: "ClientConfig.java · 8System-Website/public/api/server.json",
      d: ["Server chạy ở máy nhà, mở đường hầm TCP công khai (Pinggy): <code>ssh -p 443 -R0:127.0.0.1:5050 tcp@a.pinggy.io</code>.", "Địa chỉ host:port công khai ghi vào <code>api/server.json</code> trên GitHub Pages; Client đọc qua HTTPS (<code>ClientConfig</code> chỉ chấp nhận URL <code>https://</code>, giới hạn ≤ 4096 byte, regex host + port 1–65535), gọi <code>echo</code> để kiểm tra sống rồi tự điền vào ô Host/Port.", "Không cần IP tĩnh hay mở port router; vẫn là đúng giao thức TCP/JSON của Phần 4."] },
    { t: "2. Email OTP 6 số", files: "EmailOtpService.java",
      d: ["Mã sống <b>300 giây</b>, chờ <b>60 giây</b> mới gửi lại, tối đa <b>5 lần gửi/giờ</b>, sai tối đa <b>5 lần</b>.", "Chỉ lưu <b>SHA-256(email + code)</b>, so bằng <code>MessageDigest.isEqual</code>; xác minh xong xóa ngay (dùng 1 lần).", "Gửi qua Brevo API (HTTPS) hoặc Gmail SMTP (Jakarta Mail 2.0.1, STARTTLS, tự lọc dấu cách/gạch ngang trong App Password); không cấu hình thì in ra console (chế độ dev).", "Lệnh <code>requestOtp</code> và <code>register</code> kèm <code>otp</code> trong AuctionServer."] },
    { t: "3. Google OAuth 2.0 + PKCE (S256)", files: "GoogleOAuthClientHelper.java · GoogleAuthService.java",
      d: ["Client mở trình duyệt tới Google, chạy một <code>HttpServer</code> loopback (<code>127.0.0.1</code>, cổng 0 ngẫu nhiên) để nhận <code>code</code> + kiểm tra <code>state</code> chống CSRF.", "PKCE: Client tạo <code>code_verifier</code> 32 byte ngẫu nhiên, gửi <code>code_challenge = Base64URL(SHA-256(verifier))</code> với <code>code_challenge_method=S256</code>.", "Server đổi code lấy token tại <code>oauth2.googleapis.com/token</code>, xác minh ID token, tạo hoặc liên kết tài khoản qua bảng <code>oauth_identity</code>. Client Secret chỉ nằm ở Server."] },
    { t: "4. Mở rộng quyền Admin & chuyển vai trò", files: "AuctionManager (approve/pause/resume/reopen) · AuctionServer (lockAccount/switchRole) · AdminWorkspaceView",
      d: ["<b>approve</b>: duyệt phiên <code>PENDING</code> (khi bật yêu cầu duyệt). <b>pause/resume</b>: tạm dừng phiên để kiểm tra (giữ nguyên bids & ký quỹ), khi tiếp tục cộng bù đúng <code>now - pausedAt</code> vào <code>end</code>.", "<b>reopen</b>: gỡ hủy phiên <code>CANCELED</code> — nếu phiên cũ từng có lượt đặt (tiền giữ đã giải phóng khi hủy), mở lại sạch từ giá khởi điểm để bảo toàn ví.", "<b>lockAccount</b>: chặn khóa admin hoặc người còn tiền giữ ký quỹ; chạy dưới <code>writeLock</code> rồi <code>revokeOthers()</code> đóng socket đang mở của tài khoản bị khóa.", "Mọi hành động quản trị/xóa đều ghi bảng <code>audit_log</code>; chuyển vai trò <code>Bidder ↔ Seller</code> chặn nếu còn ký quỹ hoặc còn phiên mở."] },
    { t: "5. Đóng gói .exe & Tự cập nhật SHA-256", files: "packaging/build-release.ps1 · 8System.iss · UpdateChecker.java · release-windows.yml",
      d: ["<code>jpackage</code> nhúng sẵn Java runtime + Inno Setup 6 → bộ cài <code>8System-Setup-v*.exe</code> (~55 MB), người dùng không cần cài JDK hay Maven.", "GitHub Actions <code>release-windows.yml</code> build trên <code>windows-latest</code> và đẩy lên Releases kèm tệp <code>.sha256</code>.", "<code>UpdateChecker</code> kiểm tra bản mới, chỉ cho phép URL bắt đầu bằng tiền tố GitHub Releases của nhóm, vừa tải vừa băm SHA-256 và xóa ngay nếu sai mã.", "Website React + Three.js phân phối bộ cài kèm mã QR."] },
    { t: "6. Giao diện Auction OS & Chat phòng đấu", files: "view/components/* · tokens.css · components.css · AuctionServer (sendChat)",
      d: ["Các không gian làm việc chuyên biệt: Ví (<code>WalletWorkspaceView</code>), Lịch sử (<code>HistoryWorkspaceView</code>), Hồ sơ & Cài đặt (<code>SettingsProfileView</code>), Quản trị (<code>AdminWorkspaceView</code>), thanh cửa sổ tự vẽ (<code>WindowChrome</code>), màn chờ (<code>SplashOverlay</code>).", "Chat phòng đấu (<code>lot_chat</code>): chỉ <b>người đã đặt giá thành công trong phiên</b>, người bán hoặc Admin mới được nhắn; tự khóa chỉ-đọc khi phiên hết <code>RUNNING</code>.", "Đổi Avatar đồng bộ đa client (<code>ProductPhoto.validateAvatar</code> ≤ 256px), video hướng dẫn <code>phien-08.mp4</code>, chế độ Sáng/Tối."] }
  ],
  files: [
    { name: "ClientConfig.fetchRemoteEndpoint()", path: "src/Client/config/ClientConfig.java", what: "Đọc địa chỉ TCP động qua HTTPS",
      code: `public Optional<Endpoint> fetchRemoteEndpoint() {
    if (endpointUrl.isEmpty() || !endpointUrl.startsWith("https://")) return Optional.empty();
    HttpRequest req = HttpRequest.newBuilder(URI.create(endpointUrl))
            .timeout(Duration.ofSeconds(6)).header("Cache-Control", "no-cache").GET().build();
    HttpResponse<String> resp = http.send(req, HttpResponse.BodyHandlers.ofString());
    if (resp.statusCode() != 200 || resp.body().length() > 4096) return Optional.empty();
    return parseEndpoint(resp.body()); // kiểm tra regex host + port 1..65535
}`,
      explain: [
        "Chỉ chấp nhận URL <code>https://</code> → tránh bị nghe lén/đánh tráo địa chỉ Server trên mạng công cộng.",
        "Giới hạn phản hồi ≤ 4096 byte và kiểm tra regex <code>[A-Za-z0-9.-]{1,253}</code> + cổng <code>1..65535</code>.",
        "Sau khi đọc xong, <code>LoginController</code> gửi lệnh <code>echo</code> để kiểm tra Server có thực sự sống không rồi mới hiện trạng thái trực tuyến."
      ] },
    { name: "EmailOtpService.verifyOrThrow()", path: "src/Server/service/EmailOtpService.java", what: "Xác minh OTP 6 số (SHA-256, 1 lần, chống dò)",
      code: `public synchronized void verifyOrThrow(String rawEmail, String rawCode) {
    String email = normalizeEmail(rawEmail);
    String code = rawCode == null ? "" : rawCode.trim();
    if (!code.matches("\\\\d{6}")) throw new AuctionException("Mã OTP Email phải gồm đúng 6 chữ số.");
    OtpRecord rec = activeOtps.get(email);
    if (rec == null) throw new AuctionException("Chưa có mã OTP hợp lệ...");
    if (Instant.now().isAfter(rec.expiresAt)) { activeOtps.remove(email); throw new AuctionException("Mã OTP đã hết hạn (5 phút)."); }
    if (rec.failedAttempts >= MAX_VERIFY_ATTEMPTS) { activeOtps.remove(email); throw new AuctionException("Nhập sai OTP quá 5 lần."); }
    String expected = hashOtp(email, code);
    if (!MessageDigest.isEqual(expected.getBytes(UTF_8), rec.codeHash.getBytes(UTF_8))) {
        activeOtps.put(email, new OtpRecord(rec.codeHash, rec.expiresAt, rec.failedAttempts + 1));
        throw new AuctionException("Mã OTP không đúng...");
    }
    activeOtps.remove(email); // dùng 1 lần duy nhất
}`,
      explain: [
        "<code>synchronized</code> bảo vệ bản đồ <code>activeOtps</code> và <code>rateLimits</code> khi nhiều request gửi cùng lúc.",
        "Chặn spam khi cấp mã: cooldown <b>60s</b>, tối đa <b>5 lần/giờ</b> mỗi email; nếu gửi mail lỗi thì xóa OTP vừa tạo.",
        "Khi xác minh: kiểm tra hạn <b>300s</b>, sai quá <b>5 lần</b> hủy mã, so sánh băm bằng <code>MessageDigest.isEqual</code> (thời gian hằng), đúng thì <code>remove</code> ngay → dùng 1 lần."
      ] },
    { name: "GoogleOAuthClientHelper.authorizeInBrowser()", path: "src/Client/network/GoogleOAuthClientHelper.java", what: "OAuth 2.0 + PKCE (S256) qua loopback",
      code: `String verifier = randomUrlSafe(32);
String challenge = sha256Base64Url(verifier);
String state = randomUrlSafe(16);
server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
String redirectUri = "http://127.0.0.1:" + server.getAddress().getPort() + "/callback";
String url = AUTH_URL + "?client_id=" + enc(googleClientId.trim())
        + "&redirect_uri=" + enc(redirectUri) + "&response_type=code"
        + "&scope=" + enc("openid email profile") + "&state=" + enc(state)
        + "&code_challenge=" + enc(challenge) + "&code_challenge_method=S256";
openBrowser(url);
String code = future.get(120, TimeUnit.SECONDS);
return new AuthorizationResult(code, redirectUri, verifier);`,
      explain: [
        "Tạo <code>HttpServer</code> tạm chỉ lắng nghe <code>127.0.0.1</code> cổng 0 (HĐH cấp cổng trống ngẫu nhiên), đóng ngay trong <code>finally</code>.",
        "Gửi <code>code_challenge = SHA-256(verifier)</code> tới Google, giữ bí mật <code>verifier</code> để gửi cho <code>AuctionServer</code> khi đổi token.",
        "Kiểm tra <code>state</code> khi trình duyệt gọi về <code>/callback</code> để chống CSRF. Ứng dụng Client không hề chứa <code>Client Secret</code>."
      ] },
    { name: "AuctionManager.pause() / resume() & lockAccount", path: "src/Server/service/AuctionManager.java · AuctionServer.java", what: "Quản trị nâng cao & thu hồi phiên",
      code: `public synchronized Auction resume(User user, String id) throws SQLException {
    require(user.role() == User.Role.ADMIN, "Cần quyền quản trị.");
    var lot = lookup(id); var a = lot.auction();
    require(a.status() == Status.PAUSED, "Chỉ có thể tiếp tục phiên đang tạm dừng.");
    long now = clock.millis();
    long pausedDuration = a.pausedAt() > 0 ? Math.max(0L, now - a.pausedAt()) : 0L;
    long nextEnd = Math.max(now + 10_000L, a.end() + pausedDuration);
    store.addAudit("RESUME", user, a, now);
    return save(a.withSchedule(Status.RUNNING, a.start(), nextEnd, 0L, a.bids()), lot.rules());
}
// Trong AuctionServer (chạy dưới sessions.writeLock()):
case "lockAccount" -> {
    requireAdmin();
    if (lock && store.held(target, null) > 0) throw new AuctionException("Tài khoản còn tiền giữ cho phiên đấu.");
    store.lock(target, lock); if (lock) revokeOthers(target); notifyPeers(); yield true;
}`,
      explain: [
        "Khi <code>pause()</code>: lưu mốc <code>pausedAt = now</code>, vẫn giữ nguyên lịch sử bid & ký quỹ, chặn đặt giá mới. Khi <code>resume()</code>: cộng bù đúng <code>now - pausedAt</code> vào <code>end</code> (tối thiểu còn 10s).",
        "Khi <code>lockAccount</code>: lấy <code>sessions.writeLock()</code> để mọi lệnh đang chạy xong hết, kiểm tra tài khoản không còn ký quỹ (<code>held == 0</code>), lưu khóa vào DB rồi <code>revokeOthers(target)</code> đóng socket ngay lập tức.",
        "Mọi thao tác quản trị (APPROVE, PAUSE, RESUME, REOPEN, FINISH, CANCEL, DELETE) đều ghi nhật ký <code>audit_log</code>."
      ] },
    { name: "UpdateChecker.downloadAndVerify()", path: "src/Client/network/UpdateChecker.java", what: "Tự cập nhật & xác thực toàn vẹn SHA-256",
      code: `if (!info.url().startsWith(ALLOWED_DOWNLOAD_PREFIX))
    throw new SecurityException("Nguồn tải cập nhật không hợp lệ.");
MessageDigest md = MessageDigest.getInstance("SHA-256");
try (InputStream in = resp.body(); OutputStream out = Files.newOutputStream(target)) {
    int n;
    while ((n = in.read(buf)) != -1) { out.write(buf, 0, n); md.update(buf, 0, n); }
}
String actualHash = HexFormat.of().formatHex(md.digest()).toLowerCase(Locale.ROOT);
if (!MessageDigest.isEqual(actualHash.getBytes(US_ASCII), info.sha256().getBytes(US_ASCII))) {
    Files.deleteIfExists(target);
    throw new SecurityException("Mã kiểm tra toàn vẹn SHA-256 không khớp.");
}`,
      explain: [
        "Whitelist nguồn tải: chỉ cho phép URL bắt đầu bằng <code>https://github.com/ronaldobp223/8System-Website/releases/download/</code>.",
        "Tính SHA-256 ngay trên luồng tải về (không phải đọc lại file), so sánh bằng <code>MessageDigest.isEqual</code>.",
        "Nếu sai mã băm → xóa ngay file tạm và ném <code>SecurityException</code>, tuyệt đối không chạy bộ cài bị sửa đổi."
      ] }
  ],
  qa: [
    { lv: "mid", q: "Phần mở rộng có làm thay đổi kiến trúc lõi không?", a: "Không. Tất cả vẫn đi qua giao thức <code>Wire</code> và các case mới trong <code>AuctionServer.dispatch</code>; luật vẫn nằm trong <code>AuctionManager</code>/<code>UserService</code>. Chế độ <code>--demo</code> chạy cục bộ hoàn toàn không cần Internet hay cấu hình SMTP/Google." },
    { lv: "hard", q: "PKCE (S256) giải quyết vấn đề gì trên ứng dụng Desktop?", a: "Ứng dụng desktop cài trên máy người dùng không thể giấu bí mật (Client Secret) vì có thể dịch ngược. Nếu một ứng dụng độc hại chặn được <code>code</code> trên loopback, nó vẫn không đổi được token vì thiếu <code>code_verifier</code> gốc; Google kiểm tra <code>SHA-256(verifier) == code_challenge</code> đã gửi ở bước đầu." },
    { lv: "mid", q: "Vì sao OTP lưu hash SHA-256 chứ không lưu trực tiếp 6 chữ số?", a: "Tránh lộ mã nếu bộ nhớ/log bị đọc; kết hợp so sánh hằng thời gian (<code>MessageDigest.isEqual</code>), hạn 5 phút, giới hạn 5 lần sai và xóa ngay sau 1 lần dùng (single-use) chống brute-force 6 chữ số." },
    { lv: "mid", q: "Tự cập nhật có an toàn không? Nếu ai đó đánh tráo file .exe thì sao?", a: "<code>UpdateChecker</code> chỉ tải từ đúng tiền tố GitHub Releases của nhóm, vừa tải vừa tính SHA-256 và đối chiếu bằng <code>MessageDigest.isEqual</code> với mã công bố. Không khớp thì tự xóa file tạm và ném <code>SecurityException</code>." },
    { lv: "easy", q: "Người dùng ở mạng khác kết nối vào Server ở máy cá nhân bằng cách nào?", a: "Server mở đường hầm TCP công khai bằng Pinggy trỏ về <code>127.0.0.1:5050</code>; địa chỉ công khai được cập nhật vào <code>api/server.json</code> trên GitHub Pages. Client tải file JSON này qua HTTPS, kiểm tra sống bằng lệnh <code>echo</code> rồi kết nối TCP như bình thường." },
    { lv: "mid", q: "Khi Admin tạm dừng (pause) rồi tiếp tục (resume) phiên, thời gian đếm ngược xử lý thế nào?", a: "Lúc <code>pause</code>, hệ thống lưu mốc <code>pausedAt = now</code>, khóa đặt giá nhưng giữ nguyên lịch sử và tiền ký quỹ. Lúc <code>resume</code>, hệ thống tính <code>pausedDuration = now - pausedAt</code> và cộng bù vào <code>end</code> (đảm bảo tối thiểu còn 10 giây) để không làm thiệt thời gian của người mua." },
    { lv: "hard", q: "Khi Admin gỡ hủy (reopen) một phiên từng có lượt đặt giá, tại sao phải xóa lịch sử bid cũ?", a: "Vì lúc phiên bị hủy (<code>CANCELED</code>), tiền ký quỹ của người dẫn đầu cũ đã được giải phóng về ví khả dụng (họ có thể đã rút hoặc đặt phiên khác). Nếu giữ nguyên bid cũ sẽ phá vỡ tính toàn vẹn ví; vì vậy <code>reopen()</code> mở lại sạch từ giá khởi điểm với khung thời gian mới." },
    { lv: "hard", q: "Vì sao Admin không khóa được tài khoản đang giữ tiền ký quỹ, và khóa xong thì phiên đang mở bị xử lý ra sao?", a: "Nếu khóa người đang giữ ký quỹ trong phiên đang chạy/chờ thanh toán sẽ làm kẹt phiên của người bán. Khi tài khoản đủ điều kiện khóa (<code>held == 0</code>), lệnh <code>lockAccount</code> lấy <code>sessions.writeLock()</code> đợi các lệnh đang xử lý xong, cập nhật DB rồi gọi <code>revokeOthers(target)</code> đóng ngay toàn bộ socket đang đăng nhập của tài khoản đó." },
    { lv: "easy", q: "Ai được nhắn tin trong chat phòng đấu (lot_chat)?", a: "<code>AuctionServer</code> kiểm tra <code>sendChat</code>: phiên phải đang <code>RUNNING</code>, và người gửi phải là <b>người đã đặt giá thành công trong phiên đó</b>, hoặc người bán phiên đó, hoặc Admin. Hết <code>RUNNING</code> phòng chat tự chuyển chỉ-đọc." },
    { lv: "easy", q: "Vì sao người dùng tải file .exe về chạy được luôn mà không cần cài Java?", a: "Vì <code>packaging/build-release.ps1</code> dùng <code>jpackage</code> của JDK để đóng gói sẵn Java Runtime + JavaFX modules vào app-image, sau đó Inno Setup 6 nén thành bộ cài <code>8System-Setup-v*.exe</code> (~55 MB) độc lập." }
  ],
  quiz: [
    { q: "EmailOtpService cho phép sai tối đa bao nhiêu lần trước khi hủy mã?", o: ["3 lần", "5 lần", "10 lần", "Không giới hạn"], a: 1, e: "MAX_VERIFY_ATTEMPTS = 5; cooldown 60s; TTL 300s; tối đa 5 lần gửi/giờ." },
    { q: "Trong Google OAuth PKCE, code_challenge_method của nhóm là gì?", o: ["plain", "MD5", "S256", "HS512"], a: 2, e: "code_challenge_method=S256 (SHA-256 + Base64URL)." },
    { q: "Khi Admin gọi resume() sau khi pause(), mốc end của phiên thay đổi thế nào?", o: ["Giữ nguyên", "Cộng bù đúng thời gian đã tạm dừng", "Cộng cố định 60s", "Đặt lại 24 giờ"], a: 1, e: "end + (now - pausedAt), tối thiểu now + 10_000ms." },
    { q: "UpdateChecker từ chối cài đặt khi nào?", o: ["File > 50MB", "URL sai tiền tố GitHub Releases hoặc SHA-256 không khớp", "Chưa đăng nhập", "Đang ở chế độ Light"], a: 1, e: "Kiểm tra ALLOWED_DOWNLOAD_PREFIX và đối chiếu SHA-256 bằng MessageDigest.isEqual." },
    { q: "Ai được gửi tin nhắn trong phòng chat (sendChat) khi phiên đang RUNNING?", o: ["Mọi người đã đăng nhập", "Chỉ Admin", "Người đã đặt giá thành công trong phiên, Seller của phiên, hoặc Admin", "Chỉ người dẫn đầu"], a: 2, e: "participated || auction.seller().equals(user.id()) || user.role() == ADMIN." }
  ],
  checklist: [
    "Nói gọn kịch bản Slide 16 & 17 trong ~2 phút (tổng quan, không sa đà)",
    "Giải thích được đường đi kết nối người dùng thật: Pinggy TCP → api/server.json (HTTPS) → echo → TCP",
    "Thuộc các thông số Email OTP: 6 số, 300s, cooldown 60s, 5 lần/giờ, 5 lần sai, SHA-256, 1 lần",
    "Giải thích được Google OAuth 2.0 + PKCE (S256) và vì sao Client Secret chỉ ở Server",
    "Giải thích được quyền Admin mới: approve, pause/resume bù giờ, reopen xóa bid cũ, lockAccount + writeLock",
    "Giải thích được quy trình đóng gói jpackage + Inno Setup 6 và xác thực SHA-256 trong UpdateChecker"
  ]
};

window.BTL_COMMON_QA = [
  { lv: "easy", q: "Giới thiệu tổng quan hệ thống trong 30 giây.", a: "8SYSTEM là ứng dụng đấu giá desktop Client–Server. Client JavaFX theo MVC, Server Java 21 nhận kết nối TCP, mỗi Client một virtual thread, giao tiếp JSON từng dòng. Luật đấu giá tập trung ở <code>AuctionManager</code> (synchronized), dữ liệu lưu SQLite qua <code>AuctionStore</code>. Khi có thay đổi Server push \"changed\" để mọi Client cập nhật ngay. Có 3 vai trò Bidder/Seller/Admin, auto-bid, anti-sniping, ví ký quỹ mô phỏng và 28 test JUnit chạy trên CI." },
  { lv: "easy", q: "Kể luồng 6 bước khi bấm Đặt giá.", a: "(1) <code>RoomController</code> đọc giá, mở virtual thread → (2) <code>AuctionClient.call(\"bid\")</code> gửi JSON có id → (3) <code>AuctionServer</code> Peer đọc dòng, kiểm phiên đăng nhập, <code>dispatch</code> → (4) <code>AuctionManager.bid()</code> synchronized kiểm tra luật, <code>resolve()</code> auto-bid & anti-sniping → (5) <code>AuctionStore.save()</code> ghi SQLite → (6) <code>onChange</code> push \"changed\" (id 0) cho mọi Client → mỗi Client gọi <code>list</code> và <code>Platform.runLater</code> vẽ lại." },
  { lv: "mid", q: "Vì sao chỉ Server được chạm vào SQLite?", a: "Để có một nguồn sự thật duy nhất: luật được kiểm tra 1 nơi, không ai sửa được dữ liệu bằng cách sửa Client, không có chuyện nhiều Client cùng ghi một file DB. Client không có thư viện sqlite trong luồng xử lý, chỉ nói chuyện qua giao thức Wire." },
  { lv: "mid", q: "Thư mục Shared để làm gì?", a: "Chứa code dùng chung cho cả Client và Server: model (<code>User</code>, <code>Item</code>, <code>Auction</code>, <code>BidTransaction</code>, <code>Wallet</code>…), giao thức <code>Wire</code> và <code>AuctionException</code>. Hai bên dùng cùng lớp nên JSON luôn khớp cấu trúc." },
  { lv: "mid", q: "Design pattern nào có trong project?", a: "Factory (<code>ItemFactory</code>, <code>User.of</code>); MVC ở Client; Observer/Callback (<code>onChange</code> → <code>notifyPeers</code>, callback onChange/onDisconnect của AuctionClient); Repository (<code>AuctionStore</code> che giấu SQL); Dependency Injection qua constructor (AuctionManager nhận store, Clock, onChange)." },
  { lv: "hard", q: "Đề yêu cầu Singleton, Checkstyle, coverage — nhóm xử lý thế nào?", a: "Trả lời trung thực như slide 11: AuctionManager chỉ có 1 thực thể do Server tạo và truyền vào (không dùng static getInstance để test độc lập); chưa khai báo plugin Checkstyle/JaCoCo trong pom.xml, chất lượng hiện kiểm chứng bằng 28 test trên CI; dùng chung một lớp AuctionException cho lỗi nghiệp vụ." },
  { lv: "easy", q: "Phân công 4 phần như thế nào?", a: "Phần 1 Giao diện JavaFX – Nguyễn Khắc Anh Tuấn; Phần 2 OOP, tài khoản, sản phẩm – Nguyễn Đình Hải Long; Phần 3 Nghiệp vụ đấu giá & đồng bộ – Nguyễn Ngọc Tân (kèm phần mở rộng); Phần 4 Server, mạng, CSDL, kiểm thử – Nguyễn Tuấn Tú." }
];
