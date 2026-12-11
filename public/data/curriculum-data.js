window.STUDIO_DATA = {
  // 1. Languages & CS Tracks
  LANGUAGES: [
    {
      id: "java", name: "Java 21+", tag: "Ngôn ngữ chính BTL", level: "Trung cấp → Nâng cao",
      color: "#F59E0B", icon: "coffee",
      desc: "Record bất biến, Switch Pattern, Virtual Threads, Concurrency, JavaFX MVC và thiết kế OOP thực chiến.",
      topics: ["OOP & Record", "Virtual Threads", "synchronized & Lock", "JavaFX MVC", "JUnit 5"],
      lessonIds: ["java-oop-record", "java-concurrency-sync", "java-priority-proxy"]
    },
    {
      id: "python", name: "Python 3", tag: "Thuật toán & Trace trực tiếp", level: "Cơ bản → Nâng cao",
      color: "#38BDF8", icon: "terminal",
      desc: "Cú pháp gọn để luyện thuật toán nhanh, hỗ trợ mô phỏng Stack/Heap/Reference từng dòng bằng sys.settrace thật.",
      topics: ["References & Aliasing", "Heapq & Collections", "Recursion Stack", "Dict / Set O(1)"],
      lessonIds: ["python-memory-ref"]
    },
    {
      id: "cpp", name: "C++17", tag: "Hiệu năng & STL", level: "Trung cấp",
      color: "#6366F1", icon: "cpu",
      desc: "Tham chiếu, con trỏ, STL vector/unordered_map/priority_queue và tư duy quản lý bộ nhớ sát phần cứng.",
      topics: ["STL Priority Queue", "Reference vs Pointer", "O(N log N) Sort", "Two Pointers"],
      lessonIds: ["cpp-stl-heap"]
    },
    {
      id: "javascript", name: "JavaScript ES2023", tag: "Chạy ngay trên trình duyệt", level: "Cơ bản → Trung cấp",
      color: "#FBBF24", icon: "braces",
      desc: "Event Loop, Closure, Promise/Async và xử lý dữ liệu JSON — chạy trực tiếp được ngay cả khi mở file tĩnh.",
      topics: ["Closure & Scope", "Async / Promise", "JSON Protocol", "Array & Map"],
      lessonIds: ["js-async-json"]
    },
    {
      id: "sql", name: "SQL & SQLite3", tag: "Cơ sở dữ liệu ACID", level: "Cơ bản → Nâng cao",
      color: "#10B981", icon: "database",
      desc: "Truy vấn quan hệ, JOIN, GROUP BY, Transaction ACID (commit/rollback), WAL mode và thiết kế sổ cái ví.",
      topics: ["JOIN & Aggregation", "WAL & Concurrency", "ACID Transaction", "Ledger Schema"],
      lessonIds: ["sql-acid-ledger"]
    },
    {
      id: "oop-dp", name: "OOP & Design Patterns", tag: "Trọng tâm LTNC", level: "Trung cấp → Nâng cao",
      color: "#A78BFA", icon: "boxes",
      desc: "4 trụ cột OOP, Interface vs Abstract Class, Factory Pattern, Repository, MVC và Dependency Injection trong 8SYSTEM.",
      topics: ["4 Trụ cột OOP", "Factory Pattern", "Immutable Record", "Repository & DI"],
      lessonIds: ["java-oop-record"]
    },
    {
      id: "dsa", name: "Data Structures & Algorithms", tag: "Luyện chấm test case", level: "Trung cấp → Nâng cao",
      color: "#F43F5E", icon: "git-branch",
      desc: "HashMap, Stack, Heap/PriorityQueue, Merge Intervals và Quy hoạch động kèm bộ test case ẩn/hiện thực tế.",
      topics: ["HashMap O(1)", "Stack & Monotonic", "Binary Heap", "Dynamic Programming"],
      lessonIds: ["java-priority-proxy", "cpp-stl-heap"]
    },
    {
      id: "network", name: "TCP Socket & Giao thức", tag: "Hệ thống phân tán", level: "Nâng cao",
      color: "#22D3EE", icon: "network",
      desc: "Đóng khung JSON từng dòng trên TCP, ghép Request/Reply theo ID bằng CompletableFuture và cơ chế Push không polling.",
      topics: ["TCP Framing", "Request/Reply ID", "Push BlockingQueue(1)", "ReadWriteLock"],
      lessonIds: ["network-tcp-push"]
    }
  ],

  // 2. Interactive Roadmap Graphs
  ROADMAPS: {
    cs: {
      title: "Lộ trình Lập trình Nâng cao & CS Core",
      desc: "Bấm vào từng nút để xem yêu cầu tiên quyết, đánh dấu trạng thái (Chưa học / Đang học / Thành thạo) và nhảy thẳng vào bài học hoặc bài tập.",
      nodes: [
        { id: "rm-mem", x: 60, y: 40, title: "Stack, Heap & Reference", cat: "Nền tảng", desc: "Phân biệt biến giá trị nguyên thủy trên Stack và đối tượng trên Heap, cơ chế tham chiếu & aliasing.", link: "#visualizer", deps: [] },
        { id: "rm-oop", x: 330, y: 40, title: "4 Trụ cột OOP & Record", cat: "OOP", desc: "Interface Entity, Abstract User/Item, đóng gói private final và tính bất biến của Java record.", link: "#lesson/java-oop-record", deps: ["rm-mem"] },
        { id: "rm-dp", x: 600, y: 40, title: "Factory, MVC & DI", cat: "Design Pattern", desc: "ItemFactory, User.of(), tách View FXML khỏi Controller, tiêm dependency qua constructor.", link: "#project/p2", deps: ["rm-oop"] },
        { id: "rm-sec", x: 870, y: 40, title: "PBKDF2, Salt & PKCE", cat: "Bảo mật", desc: "Băm mật khẩu 210.000 vòng + salt 16 byte, so sánh hằng thời gian, OTP SHA-256 và OAuth PKCE S256.", link: "#project/ext", deps: ["rm-dp"] },

        { id: "rm-dsa1", x: 60, y: 175, title: "HashMap & Stack O(1)", cat: "DSA", desc: "Tra cứu chỉ số Two Sum, kiểm tra dấu ngoặc hợp lệ và phân tích Big-O.", link: "#challenges/two-sum", deps: ["rm-mem"] },
        { id: "rm-heap", x: 330, y: 175, title: "PriorityQueue & Proxy O(1)", cat: "DSA + BTL", desc: "Ứng dụng max-heap giải quyết cạnh tranh giá trần auto-bid không cần lặp từng bước.", link: "#lesson/java-priority-proxy", deps: ["rm-dsa1", "rm-oop"] },
        { id: "rm-conc", x: 600, y: 175, title: "Concurrency & Virtual Threads", cat: "Đa luồng", desc: "Race condition, khóa synchronized, ReentrantReadWriteLock và kiểm thử 20 luồng với CountDownLatch.", link: "#lesson/java-concurrency-sync", deps: ["rm-heap"] },
        { id: "rm-dp2", x: 870, y: 175, title: "Intervals & Dynamic Prog.", cat: "Thuật toán", desc: "Gộp khoảng thời gian, Top K phần tử và tối ưu bài toán đổi tiền bằng QHĐ.", link: "#challenges/coin-change", deps: ["rm-heap"] },

        { id: "rm-fx", x: 60, y: 310, title: "JavaFX & Platform.runLater", cat: "UI Desktop", desc: "Không chặn JavaFX Application Thread, gộp refresh() bằng loading/again và AreaChart realtime.", link: "#project/p1", deps: ["rm-oop"] },
        { id: "rm-net", x: 330, y: 310, title: "TCP Socket & Push id=0", cat: "Mạng", desc: "JSON-per-line framing, ghép cặp CompletableFuture theo id, ArrayBlockingQueue(1) gộp sự kiện.", link: "#lesson/network-tcp-push", deps: ["rm-conc"] },
        { id: "rm-sql", x: 600, y: 310, title: "SQLite WAL & ACID Ledger", cat: "Database", desc: "WAL mode, foreign_keys=ON, commit/rollback trong pay(), sổ cái wallet_entry idempotent.", link: "#lesson/sql-acid-ledger", deps: ["rm-conc"] },
        { id: "rm-ci", x: 870, y: 310, title: "JUnit 5, CI Xvfb & jpackage", cat: "Kiểm thử & Build", desc: "28 test tự động, chạy FX headless bằng xvfb-run, đóng gói .exe & kiểm tra SHA-256.", link: "#project/p4", deps: ["rm-net", "rm-sql"] }
      ]
    },
    btl: {
      title: "Lộ trình Bảo vệ BTL 8SYSTEM · Nhóm 8",
      desc: "Lộ trình đúng theo 17 slide thuyết trình và phân công 4 thành viên (Tuấn P1 · Long P2 · Tân P3 + Mở rộng · Tú P4).",
      nodes: [
        { id: "btl-arch", x: 60, y: 110, title: "Slide 1–5 · Kiến trúc & 6 bước", cat: "Chung cả nhóm", desc: "Phân tầng Client–Shared–Server, chỉ Server chạm SQLite, sơ đồ mermaid-diagram và luồng 6 bước đặt giá.", link: "#project/overview", deps: [] },
        { id: "btl-p1", x: 330, y: 35, title: "Slide 6–7 · P1 JavaFX (Tuấn)", cat: "Nguyễn Khắc Anh Tuấn", desc: "9 file giao diện, MVC FXML/CSS, Virtual Thread + Platform.runLater(), ưu điểm JavaFX vs Swing.", link: "#project/p1", deps: ["btl-arch"] },
        { id: "btl-p2", x: 330, y: 185, title: "Slide 8–9 · P2 OOP & Auth (Long)", cat: "Nguyễn Đình Hải Long", desc: "14 file model & UserService, Entity/User/Item, ItemFactory, immutable record, PBKDF2 210k + salt.", link: "#project/p2", deps: ["btl-arch"] },
        { id: "btl-p3", x: 610, y: 35, title: "Slide 10–12 · P3 Logic (Tân)", cat: "Nguyễn Ngọc Tân", desc: "AuctionManager synchronized, bid/resolve PriorityQueue, Anti-sniping +60s/10s, escrow, 17 test.", link: "#project/p3", deps: ["btl-p1", "btl-p2"] },
        { id: "btl-p4", x: 610, y: 185, title: "Slide 13–15 · P4 Mạng/DB (Tú)", cat: "Nguyễn Tuấn Tú", desc: "TCP Socket + Wire JSON + Virtual Threads + Push id=0, SQLite WAL ACID, 28 test CI & lệnh chạy.", link: "#project/p4", deps: ["btl-p1", "btl-p2"] },
        { id: "btl-ext", x: 880, y: 110, title: "Slide 16–17 · Mở rộng (Tân)", cat: "Tích hợp nâng cao", desc: "Pinggy TCP + server.json, Email OTP, Google OAuth PKCE S256, quyền Admin, đóng gói .exe SHA-256.", link: "#project/ext", deps: ["btl-p3", "btl-p4"] }
      ]
    }
  },

  // 3. Interactive Theory + Practice Lessons (Codecademy / Scrimba split pane)
  LESSONS: [
    {
      id: "java-oop-record", title: "OOP 4 Trụ cột, Factory Pattern & Java Record bất biến",
      lang: "java", track: "Java & OOP", duration: "12 phút", xp: 60,
      btlRef: { label: "Liên hệ P2 · Long (Slide 8–9)", route: "#project/p2", slide: 8 },
      theory: `
        <h3>1. Vì sao <code>Entity</code> là interface còn <code>User</code> là abstract class?</h3>
        <p>Trong Java, một <code>record</code> (như <code>Auction</code>) đã ngầm kế thừa <code>java.lang.Record</code> nên <strong>không thể extends class</strong>, nhưng hoàn toàn <strong>implements interface</strong> được. Vì vậy đặt <code>Entity { String id(); }</code> là interface giúp cả <code>User</code>, <code>Item</code> lẫn <code>Auction</code> dùng chung hợp đồng định danh.</p>
        <h3>2. Defensive Copy trong Java Record</h3>
        <p>Khai báo <code>record Auction(..., List&lt;BidTransaction&gt; bids)</code> chỉ làm tham chiếu <code>bids</code> là <code>final</code>, KHÔNG tự ngăn caller gọi <code>list.add(...)</code>. Do đó 8SYSTEM dùng compact constructor <code>public Auction { bids = List.copyOf(bids); }</code> để khóa hoàn toàn danh sách.</p>
        <h3>3. Bài thực hành ngay bên phải</h3>
        <p>Hoàn thiện hàm <code>User.of(id, role)</code> và chạy chương trình để kiểm chứng đa hình + tính bất biến của danh sách trong <code>record</code> (khi thử sửa list phải ném <code>UnsupportedOperationException</code>).</p>`,
      starter: `import java.util.*;

public class Main {
    interface Entity { String id(); }
    enum Role { BIDDER, SELLER, ADMIN }

    static abstract class User implements Entity {
        private final String id;
        protected User(String id) { this.id = id; }
        public final String id() { return id; }
        public abstract Role role();

        // TODO: Tra ve dung lop con Bidder / Seller / Admin bang switch expression
        public static User of(String id, Role role) {
            return switch (role) {
                case BIDDER -> new Bidder(id);
                case SELLER -> new Seller(id);
                case ADMIN -> new Admin(id);
            };
        }
    }
    static final class Bidder extends User { Bidder(String id){ super(id); } public Role role(){ return Role.BIDDER; } }
    static final class Seller extends User { Seller(String id){ super(id); } public Role role(){ return Role.SELLER; } }
    static final class Admin  extends User { Admin(String id){ super(id); }  public Role role(){ return Role.ADMIN; } }

    record AuctionSnap(String id, List<Long> bids) implements Entity {
        AuctionSnap { bids = List.copyOf(bids); }
        long price(long opening) { return bids.isEmpty() ? opening : bids.get(bids.size() - 1); }
    }

    public static void main(String[] args) {
        User u = User.of("nguoimua", Role.BIDDER);
        var raw = new ArrayList<>(List.of(100L, 150L));
        var snap = new AuctionSnap("lot-1", raw);
        raw.add(999L); // Khong duoc lam thay doi snap!
        System.out.println(u.id() + ":" + u.role() + "|price=" + snap.price(50) + "|count=" + snap.bids().size());
    }
}`,
      expectedOutput: "nguoimua:BIDDER|price=150|count=2",
      hint: "Kiểm tra compact constructor AuctionSnap đã dùng List.copyOf(bids) nên thay đổi raw.add(999L) không ảnh hưởng snap."
    },
    {
      id: "java-concurrency-sync", title: "Đồng bộ đa luồng: Race Condition, synchronized & CountDownLatch",
      lang: "java", track: "Java Concurrency", duration: "15 phút", xp: 80,
      btlRef: { label: "Liên hệ P3 · Tân (Slide 11–12)", route: "#project/p3", slide: 11 },
      theory: `
        <h3>1. Bản chất của Lost Update khi 20 người cùng đặt 110đ</h3>
        <p>Thao tác <code>if (amount > currentPrice) { currentPrice = amount; }</code> gồm 3 bước tách rời (Read → Check → Write). Không có khóa monitor, nhiều luồng cùng đọc <code>currentPrice = 100</code>, cùng thấy <code>110 > 100</code> đúng và cùng ghi thành công!</p>
        <h3>2. Tại sao <code>volatile</code> KHÔNG thay thế được <code>synchronized</code>?</h3>
        <p><code>volatile</code> chỉ đảm bảo tính nhìn thấy (visibility) cho 1 thao tác đọc/ghi đơn lẻ, KHÔNG gộp Read–Check–Write thành nguyên tử. <code>synchronized</code> vừa khóa độc quyền vừa tạo quan hệ <em>happens-before</em>.</p>
        <h3>3. Bài thực hành</h3>
        <p>Chạy mô phỏng 20 Virtual Threads cùng đặt mức <code>110</code> với <code>CountDownLatch</code>. Thử bỏ từ khóa <code>synchronized</code> ở hàm <code>bid()</code> rồi chạy lại để thấy race condition xảy ra thật, sau đó giữ <code>synchronized</code> để đạt đúng <code>wins=1|bids=1</code>.</p>`,
      starter: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    static class MiniAuction {
        private long price = 100;
        private int bidCount = 0;

        public synchronized boolean bid(long amount) {
            if (amount <= price) return false;
            try { Thread.sleep(2); } catch (InterruptedException ignored) {}
            price = amount;
            bidCount++;
            return true;
        }
        public synchronized int count() { return bidCount; }
    }

    public static void main(String[] args) throws Exception {
        var auction = new MiniAuction();
        var start = new CountDownLatch(1);
        var futures = new ArrayList<Future<Boolean>>();
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 20; i++) {
                futures.add(pool.submit(() -> {
                    start.await();
                    return auction.bid(110);
                }));
            }
            start.countDown();
            int wins = 0;
            for (var f : futures) if (f.get()) wins++;
            System.out.println("wins=" + wins + "|bids=" + auction.count());
        }
    }
}`,
      expectedOutput: "wins=1|bids=1",
      hint: "Giữ từ khóa synchronized trên bid() để toàn bộ khối kiểm tra và cập nhật chạy tuần tự độc quyền."
    },
    {
      id: "java-priority-proxy", title: "PriorityQueue giải thuật Proxy Bidding O(1) thay cho vòng lặp",
      lang: "java", track: "DSA & BTL P3", duration: "15 phút", xp: 80,
      btlRef: { label: "Liên hệ P3 · Tân (Slide 11)", route: "#project/p3", slide: 11 },
      theory: `
        <h3>1. Bài toán tối ưu từ 8SYSTEM <code>AuctionManager.resolve()</code></h3>
        <p>Nếu Alice đặt trần 1.000.000.000đ và Bob đặt trần 900.000.000đ với bước giá 1.000đ, vòng lặp cộng từng bước sẽ chạy tới 900.000 lần và sinh 900.000 dòng lịch sử!</p>
        <h3>2. Công thức nhảy thẳng của PriorityQueue</h3>
        <p>Sắp các quy tắc bằng <code>Comparator.comparingLong(Rule::max).reversed().thenComparingLong(Rule::priority)</code> (trần cao nhất lên đầu; bằng trần thì người đặt trước thắng). Lấy <code>first = pq.poll()</code> và đối thủ <code>rival = pq.isEmpty() ? 0 : pq.peek().max()</code>:</p>
        <p><code>target = Math.min(first.max(), Math.max(currentPrice, rival) + first.inc())</code></p>
        <h3>3. Bài thực hành</h3>
        <p>Chạy chương trình với kịch bản đúng từ <code>AuctionManagerTest.privateCeilingsSurviveRestartAndTiesFavorEarlierRule</code>: giá mở 100, Alice (trần 300, bước 5, prio 1), Bob (trần 300, bước 10, prio 2).</p>`,
      starter: `import java.util.*;

public class Main {
    record Rule(String bidder, long max, long inc, long priority) {}

    static String resolve(long price, String leader, List<Rule> rules) {
        var pq = new PriorityQueue<>(Comparator.comparingLong(Rule::max).reversed()
                .thenComparingLong(Rule::priority));
        pq.addAll(rules);
        Rule first = pq.poll();
        if (first != null && first.max() > price) {
            long rival = pq.isEmpty() ? 0 : pq.peek().max();
            long target = price;
            if (!first.bidder().equals(leader) || rival >= target) {
                target = Math.min(first.max(), Math.max(target, rival) + first.inc());
            }
            if (target > price) return first.bidder() + ":" + target;
        }
        return leader + ":" + price;
    }

    public static void main(String[] args) {
        var rules = List.of(new Rule("alice", 300, 5, 1), new Rule("bob", 300, 10, 2));
        System.out.println(resolve(105, "alice", rules));
    }
}`,
      expectedOutput: "alice:300",
      hint: "Khi bằng trần 300, Alice có priority=1 nhỏ hơn Bob (priority=2) nên Alice thắng tại mức min(300, max(105, 300) + 5) = 300."
    },
    {
      id: "network-tcp-push", title: "TCP JSON-per-line Framing & Coalescing Push bằng ArrayBlockingQueue(1)",
      lang: "java", track: "Mạng & BTL P4", duration: "12 phút", xp: 70,
      btlRef: { label: "Liên hệ P4 · Tú (Slide 13)", route: "#project/p4", slide: 13 },
      theory: `
        <h3>1. Tại sao cần đóng khung (Framing) trên TCP?</h3>
        <p>TCP là dòng byte liên tục (byte stream), không có ranh giới gói tin. <code>Wire.java</code> dùng <strong>JSON 1 dòng kết thúc bằng <code>\\n</code></strong> nên <code>BufferedReader.readLine()</code> tách chuẩn xác từng thông điệp mà không cần tự tính header độ dài.</p>
        <h3>2. Gộp sự kiện đẩy bằng <code>ArrayBlockingQueue(1)</code></h3>
        <p>Khi 50 lượt đặt giá dồn dập xảy ra trong 100ms, gọi <code>queue.offer(true)</code> vào hàng đợi sức chứa 1 sẽ tự động gộp lại còn 1 tín hiệu <code>changed</code> thay vì xả 50 gói rác lên socket.</p>`,
      starter: `import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BlockingQueue<Boolean> changes = new ArrayBlockingQueue<>(1);
        int accepted = 0;
        for (int i = 0; i < 10; i++) {
            if (changes.offer(true)) accepted++;
        }
        System.out.println("queued=" + changes.size() + "|accepted=" + accepted);
    }
}`,
      expectedOutput: "queued=1|accepted=1",
      hint: "offer() trả về false khi hàng đợi dung lượng 1 đã đầy, không chặn luồng gọi notifyPeers()."
    },
    {
      id: "sql-acid-ledger", title: "SQLite WAL, Transaction ACID & Sổ cái ví (Ledger Pattern)",
      lang: "sql", track: "SQL & Database", duration: "12 phút", xp: 70,
      btlRef: { label: "Liên hệ P4 · Tú (Slide 14)", route: "#project/p4", slide: 14 },
      theory: `
        <h3>1. Vì sao 8SYSTEM lưu sổ cái <code>wallet_entry</code> thay vì 1 cột <code>balance</code>?</h3>
        <p>Lưu bảng nhật ký giao dịch <code>(owner, ref, label, delta)</code> với khóa chính <code>PRIMARY KEY(owner, ref)</code> đem lại 2 lợi ích lớn: <strong>chống ghi trùng (idempotent)</strong> khi Client bấm lặp cùng <code>requestId</code>, và đối soát được mọi đồng tiền vào/ra.</p>
        <h3>2. Bài thực hành SQL thật trên SQLite3</h3>
        <p>Viết truy vấn tính tổng số dư (<code>COALESCE(SUM(delta), 0)</code>) theo từng <code>owner</code>, sắp xếp theo tên tăng dần.</p>`,
      starter: `CREATE TABLE wallet_entry(
  owner TEXT NOT NULL,
  ref TEXT NOT NULL,
  delta INTEGER NOT NULL,
  PRIMARY KEY(owner, ref)
);
INSERT INTO wallet_entry VALUES
  ('alice', 'dep-1', 1000),
  ('alice', 'sale/lot1', -250),
  ('seller', 'sale/lot1', 250),
  ('bob', 'dep-2', 500);

SELECT owner, COALESCE(SUM(delta), 0) AS balance
FROM wallet_entry
GROUP BY owner
ORDER BY owner ASC;`,
      expectedOutput: "owner  | balance\n-------+--------\nalice  | 750\nbob    | 500\nseller | 250",
      hint: "Chạy thử để xem kết quả bảng trực tiếp từ SQLite3."
    },
    {
      id: "python-memory-ref", title: "Tham chiếu, Aliasing & Bẫy Mutable Object trong Python",
      lang: "python", track: "Python 3", duration: "10 phút", xp: 50,
      btlRef: { label: "Mở trong Visualizer Stack/Heap", route: "#visualizer", slide: null },
      theory: `
        <h3>1. Biến Python là nhãn trỏ tới đối tượng trên Heap</h3>
        <p>Khi gán <code>b = a</code> với một <code>list</code>, cả <code>a</code> và <code>b</code> trỏ chung 1 đối tượng trên Heap (aliasing). Muốn tách độc lập phải tạo bản sao nông <code>a.copy()</code> hoặc sao sâu <code>copy.deepcopy(a)</code>.</p>
        <h3>2. Thử chạy và đem qua màn Visualizer để thấy mũi tên Heap thật!</h3>`,
      starter: `a = [100, 150]
b = a
c = a.copy()
b.append(200)
print(f"a={a}|c={c}|same={a is b}|copy_same={a is c}")`,
      expectedOutput: "a=[100, 150, 200]|c=[100, 150]|same=True|copy_same=False",
      hint: "b và a trỏ chung list trên Heap nên b.append(200) làm đổi cả a, trong khi c là đối tượng mới."
    },
    {
      id: "cpp-stl-heap", title: "STL priority_queue & Tham chiếu const trong C++17",
      lang: "cpp", track: "C++17", duration: "12 phút", xp: 60,
      btlRef: null,
      theory: `
        <h3>1. Max-Heap mặc định trong C++ STL</h3>
        <p><code>std::priority_queue&lt;T&gt;</code> mặc định là <strong>Max-Heap</strong> (ngược với <code>PriorityQueue</code> của Java là Min-Heap!). Truyền tham chiếu <code>const vector&lt;int&gt;&amp;</code> tránh sao chép mảng O(N).</p>`,
      starter: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int topSum(const vector<int>& nums, int k) {
    priority_queue<int> pq(nums.begin(), nums.end());
    int s = 0;
    while (k-- > 0 && !pq.empty()) { s += pq.top(); pq.pop(); }
    return s;
}
int main() {
    vector<int> bids = {120, 450, 300, 500, 210};
    cout << topSum(bids, 2) << "\\n";
    return 0;
}`,
      expectedOutput: "950",
      hint: "Hai mức giá cao nhất là 500 và 450 → tổng 950."
    },
    {
      id: "js-async-json", title: "Đóng gói giao thức JSON & Map ghép Request/Reply trong JS",
      lang: "javascript", track: "JavaScript", duration: "10 phút", xp: 50,
      btlRef: { label: "Liên hệ P4 · Wire.java", route: "#project/p4", slide: 13 },
      theory: `
        <h3>1. Mô hình ghép Request/Reply theo ID</h3>
        <p>Giống <code>AuctionClient.java</code> dùng <code>ConcurrentHashMap&lt;Long, CompletableFuture&gt;</code>, trong JavaScript ta dùng <code>Map</code> lưu hàm <code>resolve</code> theo <code>id</code> để ghép đúng phản hồi bất đồng bộ đến khác thứ tự.</p>`,
      starter: `const pending = new Map();
function send(id) {
  return new Promise(resolve => pending.set(id, resolve));
}
function onLine(jsonLine) {
  const msg = JSON.parse(jsonLine);
  if (msg.id === 0) return console.log("PUSH:" + msg.data);
  const done = pending.get(msg.id);
  if (done) { pending.delete(msg.id); done(msg.data); }
}
const p1 = send(1), p2 = send(2);
onLine('{"id":0,"data":"changed"}');
onLine('{"id":2,"data":"OK-2"}');
onLine('{"id":1,"data":"OK-1"}');
Promise.all([p1, p2]).then(res => console.log(res.join("|")));`,
      expectedOutput: "PUSH:changed\nOK-1|OK-2",
      hint: "Chạy được ngay bằng Web Worker ngay cả khi chưa bật backend."
    }
  ],

  // 4. LeetCode-Style Algorithm Challenges (Real test-case judge)
  CHALLENGES: [
    {
      id: "two-sum", title: "1. Two Sum (Tổng hai phần tử)", difficulty: "Easy",
      topic: "HashMap", xp: 50, langs: ["java", "python", "cpp", "javascript"],
      desc: "Cho số nguyên <code>n</code>, mảng <code>n</code> số nguyên và số nguyên <code>target</code>. Tìm đúng 1 cặp chỉ số <code>i &lt; j</code> sao cho <code>a[i] + a[j] == target</code> và in ra <code>i j</code>. Yêu cầu độ phức tạp <strong>O(N)</strong>.",
      ioFormat: "Dòng 1: n target\nDòng 2: n số nguyên cách nhau bởi dấu cách\nOutput: i j (0-indexed)",
      examples: [{ input: "4 9\n2 7 11 15", output: "0 1" }, { input: "3 6\n3 2 4", output: "1 2" }],
      tests: [
        { input: "4 9\n2 7 11 15\n", expected: "0 1", hidden: false },
        { input: "3 6\n3 2 4\n", expected: "1 2", hidden: false },
        { input: "2 6\n3 3\n", expected: "0 1", hidden: true },
        { input: "5 -1\n10 -5 4 -8 7\n", expected: "1 2", hidden: true }
      ],
      starters: {
        java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), target = sc.nextInt();
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            if (seen.containsKey(target - x)) {
                System.out.println(seen.get(target - x) + " " + i);
                return;
            }
            seen.put(x, i);
        }
    }
}`,
        python: `import sys
data = list(map(int, sys.stdin.read().split()))
n, target, arr = data[0], data[1], data[2:]
seen = {}
for i, x in enumerate(arr):
    if target - x in seen:
        print(seen[target - x], i)
        break
    seen[x] = i`,
        cpp: `#include <iostream>
#include <unordered_map>
using namespace std;
int main() {
    int n, target; cin >> n >> target;
    unordered_map<int, int> seen;
    for (int i = 0, x; i < n; i++) {
        cin >> x;
        if (seen.count(target - x)) { cout << seen[target - x] << " " << i << "\\n"; return 0; }
        seen[x] = i;
    }
}`,
        javascript: `const nums = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
const [n, target, ...arr] = nums;
const seen = new Map();
for (let i = 0; i < n; i++) {
  if (seen.has(target - arr[i])) { console.log(seen.get(target - arr[i]) + " " + i); break; }
  seen.set(arr[i], i);
}`
      }
    },
    {
      id: "valid-parens", title: "2. Valid Parentheses (Cân bằng dấu ngoặc)", difficulty: "Easy",
      topic: "Stack", xp: 50, langs: ["java", "python", "cpp", "javascript"],
      desc: "Cho chuỗi chỉ gồm <code>()[]{}</code>. Kiểm tra chuỗi ngoặc có hợp lệ hay không (đóng mở đúng loại và đúng thứ tự). In <code>YES</code> hoặc <code>NO</code>.",
      ioFormat: "Input: 1 dòng chuỗi ngoặc\nOutput: YES hoặc NO",
      examples: [{ input: "({[]})", output: "YES" }, { input: "([)]", output: "NO" }],
      tests: [
        { input: "({[]})\n", expected: "YES", hidden: false },
        { input: "([)]\n", expected: "NO", hidden: false },
        { input: "((()))[]{}\n", expected: "YES", hidden: true },
        { input: "]\n", expected: "NO", hidden: true }
      ],
      starters: {
        java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') st.push(')');
            else if (c == '[') st.push(']');
            else if (c == '{') st.push('}');
            else if (st.isEmpty() || st.pop() != c) { System.out.println("NO"); return; }
        }
        System.out.println(st.isEmpty() ? "YES" : "NO");
    }
}`,
        python: `s = input().strip()
st = []
pairs = {'(': ')', '[': ']', '{': '}'}
ok = True
for c in s:
    if c in pairs: st.append(pairs[c])
    elif not st or st.pop() != c: ok = False; break
print("YES" if ok and not st else "NO")`,
        cpp: `#include <iostream>
#include <stack>
using namespace std;
int main() {
    string s; cin >> s; stack<char> st;
    for (char c : s) {
        if (c=='(') st.push(')'); else if (c=='[') st.push(']'); else if (c=='{') st.push('}');
        else if (st.empty() || st.top() != c) { cout << "NO\\n"; return 0; }
        else st.pop();
    }
    cout << (st.empty() ? "YES\\n" : "NO\\n");
}`,
        javascript: `const s = require("fs").readFileSync(0, "utf8").trim();
const st = [], map = { "(": ")", "[": "]", "{": "}" };
let ok = true;
for (const c of s) {
  if (map[c]) st.push(map[c]);
  else if (st.pop() !== c) { ok = false; break; }
}
console.log(ok && st.length === 0 ? "YES" : "NO");`
      }
    },
    {
      id: "proxy-auction", title: "3. Proxy Auction Resolver (Mô phỏng 8SYSTEM)", difficulty: "Medium",
      topic: "PriorityQueue", xp: 90, langs: ["java", "python", "cpp", "javascript"],
      desc: "Bài toán trực tiếp từ <code>AuctionManager.resolve()</code>! Cho giá khởi điểm <code>opening</code> và <code>n</code> quy tắc đấu giá tự động theo thứ tự đăng ký: <code>name maxBid increment</code>. Tìm người thắng cuối cùng và mức giá chốt bằng công thức O(1): người có <code>maxBid</code> cao nhất thắng (bằng nhau thì người đăng ký trước thắng); giá chốt là <code>min(first.maxBid, max(opening, second.maxBid) + first.increment)</code> (nếu chỉ có 1 quy tắc thì <code>second.maxBid = 0</code>). Bỏ qua quy tắc có <code>maxBid &lt;= opening</code>.",
      ioFormat: "Dòng 1: opening n\nn dòng tiếp: name maxBid increment\nOutput: name finalPrice (hoặc NONE nếu không ai hợp lệ)",
      examples: [{ input: "100 2\nalice 300 5\nbob 300 10", output: "alice 300" }, { input: "100 2\nalice 500 20\nbob 250 10", output: "alice 270" }],
      tests: [
        { input: "100 2\nalice 300 5\nbob 300 10\n", expected: "alice 300", hidden: false },
        { input: "100 2\nalice 500 20\nbob 250 10\n", expected: "alice 270", hidden: false },
        { input: "100 1\nalice 300 5\n", expected: "alice 105", hidden: true },
        { input: "500 2\nalice 400 10\nbob 500 5\n", expected: "NONE", hidden: true }
      ],
      starters: {
        java: `import java.util.*;
public class Main {
    record Rule(String name, long max, long inc, int order) {}
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long opening = sc.nextLong();
        int n = sc.nextInt();
        PriorityQueue<Rule> pq = new PriorityQueue<>(
            Comparator.comparingLong(Rule::max).reversed().thenComparingInt(Rule::order)
        );
        for (int i = 0; i < n; i++) {
            String name = sc.next(); long m = sc.nextLong(), inc = sc.nextLong();
            if (m > opening) pq.add(new Rule(name, m, inc, i));
        }
        if (pq.isEmpty()) { System.out.println("NONE"); return; }
        Rule first = pq.poll();
        long rival = pq.isEmpty() ? 0 : pq.peek().max();
        long price = Math.min(first.max(), Math.max(opening, rival) + first.inc());
        System.out.println(first.name() + " " + price);
    }
}`,
        python: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
opening, n = map(int, lines[0].split())
rules = []
for idx, line in enumerate(lines[1:1+n]):
    name, m, inc = line.split()
    m, inc = int(m), int(inc)
    if m > opening:
        rules.append((-m, idx, name, m, inc))
if not rules:
    print("NONE")
else:
    rules.sort()
    _, _, name, m1, inc1 = rules[0]
    rival = rules[1][3] if len(rules) > 1 else 0
    print(name, min(m1, max(opening, rival) + inc1))`,
        cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
struct Rule { string name; long long m, inc; int ord; };
int main() {
    long long opening; int n; cin >> opening >> n;
    vector<Rule> r;
    for (int i = 0; i < n; i++) {
        Rule x; cin >> x.name >> x.m >> x.inc; x.ord = i;
        if (x.m > opening) r.push_back(x);
    }
    if (r.empty()) { cout << "NONE\\n"; return 0; }
    sort(r.begin(), r.end(), [](const Rule& a, const Rule& b){ return a.m != b.m ? a.m > b.m : a.ord < b.ord; });
    long long rival = r.size() > 1 ? r[1].m : 0;
    cout << r[0].name << " " << min(r[0].m, max(opening, rival) + r[0].inc) << "\\n";
}`,
        javascript: `const lines = require("fs").readFileSync(0, "utf8").trim().split(/\\r?\\n/);
const [opening, n] = lines[0].split(" ").map(Number);
const rules = [];
for (let i = 0; i < n; i++) {
  const [name, m, inc] = lines[i + 1].split(" ");
  if (+m > opening) rules.push({ name, m: +m, inc: +inc, ord: i });
}
if (!rules.length) console.log("NONE");
else {
  rules.sort((a, b) => b.m - a.m || a.ord - b.ord);
  const rival = rules.length > 1 ? rules[1].m : 0;
  console.log(rules[0].name + " " + Math.min(rules[0].m, Math.max(opening, rival) + rules[0].inc));
}`
      }
    },
    {
      id: "merge-intervals", title: "4. Merge Intervals (Gộp khung giờ phiên)", difficulty: "Medium",
      topic: "Sorting", xp: 80, langs: ["java", "python", "cpp", "javascript"],
      desc: "Cho <code>n</code> khung thời gian phiên đấu giá <code>[start, end]</code>. Gộp tất cả các khoảng giao hoặc chạm nhau và in theo thứ tự tăng dần.",
      ioFormat: "Dòng 1: n\nn dòng tiếp: start end\nOutput: mỗi dòng 1 khoảng sau khi gộp",
      examples: [{ input: "4\n1 3\n2 6\n8 10\n15 18", output: "1 6\n8 10\n15 18" }],
      tests: [
        { input: "4\n1 3\n2 6\n8 10\n15 18\n", expected: "1 6\n8 10\n15 18", hidden: false },
        { input: "2\n1 4\n4 5\n", expected: "1 5", hidden: false },
        { input: "3\n5 9\n1 3\n2 6\n", expected: "1 9", hidden: true }
      ],
      starters: {
        java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] a = new int[n][2];
        for (int i = 0; i < n; i++) { a[i][0] = sc.nextInt(); a[i][1] = sc.nextInt(); }
        Arrays.sort(a, Comparator.comparingInt(x -> x[0]));
        List<int[]> res = new ArrayList<>();
        for (int[] cur : a) {
            if (res.isEmpty() || res.get(res.size() - 1)[1] < cur[0]) res.add(cur);
            else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], cur[1]);
        }
        for (int[] x : res) System.out.println(x[0] + " " + x[1]);
    }
}`,
        python: `import sys
nums = list(map(int, sys.stdin.read().split()))
n = nums[0]
iv = sorted((nums[1+2*i], nums[2+2*i]) for i in range(n))
out = []
for s, e in iv:
    if not out or out[-1][1] < s: out.append([s, e])
    else: out[-1][1] = max(out[-1][1], e)
for s, e in out: print(s, e)`,
        cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n; cin >> n; vector<pair<int,int>> a(n), r;
    for (auto& p : a) cin >> p.first >> p.second;
    sort(a.begin(), a.end());
    for (auto& p : a) {
        if (r.empty() || r.back().second < p.first) r.push_back(p);
        else r.back().second = max(r.back().second, p.second);
    }
    for (auto& p : r) cout << p.first << " " << p.second << "\\n";
}`,
        javascript: `const nums = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
const n = nums[0], a = [];
for (let i = 0; i < n; i++) a.push([nums[1 + 2 * i], nums[2 + 2 * i]]);
a.sort((x, y) => x[0] - y[0]);
const res = [];
for (const cur of a) {
  if (!res.length || res[res.length - 1][1] < cur[0]) res.push(cur);
  else res[res.length - 1][1] = Math.max(res[res.length - 1][1], cur[1]);
}
console.log(res.map(x => x.join(" ")).join("\\n"));`
      }
    },
    {
      id: "coin-change", title: "5. Coin Change (Quy hoạch động tối thiểu)", difficulty: "Medium",
      topic: "Dynamic Programming", xp: 90, langs: ["java", "python", "cpp", "javascript"],
      desc: "Cho <code>n</code> mệnh giá tiền và số tiền mục tiêu <code>amount</code>. Tìm số lượng đồng xu ít nhất để tạo thành đúng <code>amount</code>, hoặc in <code>-1</code> nếu không thể.",
      ioFormat: "Dòng 1: n amount\nDòng 2: n mệnh giá\nOutput: số lượng ít nhất hoặc -1",
      examples: [{ input: "3 11\n1 2 5", output: "3" }, { input: "1 3\n2", output: "-1" }],
      tests: [
        { input: "3 11\n1 2 5\n", expected: "3", hidden: false },
        { input: "1 3\n2\n", expected: "-1", hidden: false },
        { input: "3 0\n1 2 5\n", expected: "0", hidden: true },
        { input: "3 6\n1 3 4\n", expected: "2", hidden: true }
      ],
      starters: {
        java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), amt = sc.nextInt();
        int[] c = new int[n];
        for (int i = 0; i < n; i++) c[i] = sc.nextInt();
        int[] dp = new int[amt + 1];
        Arrays.fill(dp, amt + 1);
        dp[0] = 0;
        for (int i = 1; i <= amt; i++)
            for (int coin : c) if (i >= coin) dp[i] = Math.min(dp[i], dp[i - coin] + 1);
        System.out.println(dp[amt] > amt ? -1 : dp[amt]);
    }
}`,
        python: `import sys
nums = list(map(int, sys.stdin.read().split()))
n, amt, coins = nums[0], nums[1], nums[2:]
dp = [amt + 1] * (amt + 1)
dp[0] = 0
for i in range(1, amt + 1):
    for c in coins:
        if i >= c: dp[i] = min(dp[i], dp[i - c] + 1)
print(-1 if dp[amt] > amt else dp[amt])`,
        cpp: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n, amt; cin >> n >> amt;
    vector<int> c(n), dp(amt + 1, amt + 1);
    for (int& x : c) cin >> x;
    dp[0] = 0;
    for (int i = 1; i <= amt; i++)
        for (int coin : c) if (i >= coin) dp[i] = min(dp[i], dp[i - coin] + 1);
    cout << (dp[amt] > amt ? -1 : dp[amt]) << "\\n";
}`,
        javascript: `const nums = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
const [n, amt, ...coins] = nums;
const dp = Array(amt + 1).fill(amt + 1);
dp[0] = 0;
for (let i = 1; i <= amt; i++)
  for (const c of coins) if (i >= c) dp[i] = Math.min(dp[i], dp[i - c] + 1);
console.log(dp[amt] > amt ? -1 : dp[amt]);`
      }
    },
    {
      id: "sql-wallet-balance", title: "6. SQL: Số dư khả dụng sổ cái ví 8SYSTEM", difficulty: "Easy",
      topic: "SQL", xp: 60, langs: ["sql"],
      desc: "Cho bảng <code>account(name)</code> và sổ cái <code>wallet_entry(owner, ref, delta)</code>. Hãy viết câu lệnh <code>SELECT</code> trả về <code>name, balance</code> cho <strong>tất cả tài khoản</strong> (kể cả tài khoản chưa có giao dịch nào thì số dư = 0), sắp xếp theo <code>balance DESC, name ASC</code>.",
      ioFormat: "Cột đầu ra: name, balance",
      examples: [{ input: "account: alice, bob, empty_user", output: "alice|750\nbob|500\nempty_user|0" }],
      tests: [
        {
          label: "Bộ dữ liệu chuẩn (có tài khoản 0 giao dịch)",
          setup: `CREATE TABLE account(name TEXT PRIMARY KEY);
CREATE TABLE wallet_entry(owner TEXT, ref TEXT, delta INTEGER);
INSERT INTO account VALUES ('alice'),('bob'),('empty_user');
INSERT INTO wallet_entry VALUES ('alice','r1',1000),('alice','r2',-250),('bob','r3',500);`,
          expected: "alice|750\nbob|500\nempty_user|0",
          hidden: false
        },
        {
          label: "Bộ dữ liệu ẩn (trùng số dư sắp theo tên)",
          setup: `CREATE TABLE account(name TEXT PRIMARY KEY);
CREATE TABLE wallet_entry(owner TEXT, ref TEXT, delta INTEGER);
INSERT INTO account VALUES ('tuan'),('long'),('tan');
INSERT INTO wallet_entry VALUES ('tuan','d1',300),('long','d2',300),('tan','d3',800);`,
          expected: "tan|800\nlong|300\ntuan|300",
          hidden: true
        }
      ],
      starters: {
        sql: `SELECT a.name, COALESCE(SUM(w.delta), 0) AS balance
FROM account a
LEFT JOIN wallet_entry w ON w.owner = a.name
GROUP BY a.name
ORDER BY balance DESC, a.name ASC;`
      }
    }
  ],

  // 5. Stack / Heap / Reference Visualization Presets (plus real Python tracer via /api/trace)
  VIZ_PRESETS: [
    {
      id: "py-ref", name: "Python (Live sys.settrace): Aliasing & Object Heap", lang: "python", livePython: true,
      code: `class AuctionLot:
    def __init__(self, name, price):
        self.name = name
        self.price = price
        self.bids = []

def place_bid(lot, bidder, amount):
    if amount > lot.price:
        lot.price = amount
        lot.bids.append((bidder, amount))

lot1 = AuctionLot("Fujifilm X-T30", 8500)
alias = lot1
place_bid(alias, "alice", 9000)
place_bid(lot1, "bob", 9500)
print(lot1.price, len(lot1.bids))`
    },
    {
      id: "java-immutable", name: "Java 8SYSTEM: Auction Record bất biến & withState()", lang: "java", livePython: false,
      code: [
        "List<Long> raw = new ArrayList<>(List.of(100L));",
        "Auction a1 = new Auction(\"lot-1\", 100L, raw);",
        "raw.add(999L); // Khong lam thay doi a1!",
        "List<Long> h2 = new ArrayList<>(a1.bids());",
        "h2.add(150L);",
        "Auction a2 = a1.withState(RUNNING, h2);"
      ],
      steps: [
        { line: 1, note: "Tạo ArrayList raw trên Heap (obj_raw) với 1 phần tử [100].", stdout: "",
          stack: [{ name: "main()", line: 1, locals: [{ name: "raw", val: { kind: "ref", ref: "obj_raw", type: "ArrayList" } }] }],
          heap: [{ id: "obj_raw", type: "ArrayList<Long>", kind: "seq", items: [{ kind: "prim", repr: "100L" }] }] },
        { line: 2, note: "Compact constructor của Auction gọi List.copyOf(raw) tạo bản sao bất biến obj_list1 trên Heap.", stdout: "",
          stack: [{ name: "main()", line: 2, locals: [
            { name: "raw", val: { kind: "ref", ref: "obj_raw", type: "ArrayList" } },
            { name: "a1", val: { kind: "ref", ref: "obj_a1", type: "Auction" } }
          ] }],
          heap: [
            { id: "obj_raw", type: "ArrayList<Long>", kind: "seq", items: [{ kind: "prim", repr: "100L" }] },
            { id: "obj_a1", type: "record Auction", kind: "instance", entries: [
              { k: "id", v: { kind: "prim", repr: "\"lot-1\"" } },
              { k: "bids", v: { kind: "ref", ref: "obj_list1", type: "ImmutableList" } }
            ] },
            { id: "obj_list1", type: "List.copyOf (Immutable)", kind: "seq", items: [{ kind: "prim", repr: "100L" }] }
          ] },
        { line: 3, note: "raw.add(999L) chỉ sửa obj_raw — obj_list1 bên trong a1 hoàn toàn bất biến, an toàn đa luồng!", stdout: "",
          stack: [{ name: "main()", line: 3, locals: [
            { name: "raw", val: { kind: "ref", ref: "obj_raw", type: "ArrayList" } },
            { name: "a1", val: { kind: "ref", ref: "obj_a1", type: "Auction" } }
          ] }],
          heap: [
            { id: "obj_raw", type: "ArrayList<Long>", kind: "seq", items: [{ kind: "prim", repr: "100L" }, { kind: "prim", repr: "999L" }] },
            { id: "obj_a1", type: "record Auction", kind: "instance", entries: [
              { k: "id", v: { kind: "prim", repr: "\"lot-1\"" } },
              { k: "bids", v: { kind: "ref", ref: "obj_list1", type: "ImmutableList" } }
            ] },
            { id: "obj_list1", type: "List.copyOf (Immutable)", kind: "seq", items: [{ kind: "prim", repr: "100L" }] }
          ] },
        { line: 5, note: "Tạo bản sao khả biến h2 rồi thêm lượt đặt mới 150L.", stdout: "",
          stack: [{ name: "main()", line: 5, locals: [
            { name: "a1", val: { kind: "ref", ref: "obj_a1", type: "Auction" } },
            { name: "h2", val: { kind: "ref", ref: "obj_h2", type: "ArrayList" } }
          ] }],
          heap: [
            { id: "obj_a1", type: "record Auction", kind: "instance", entries: [
              { k: "id", v: { kind: "prim", repr: "\"lot-1\"" } },
              { k: "bids", v: { kind: "ref", ref: "obj_list1", type: "ImmutableList" } }
            ] },
            { id: "obj_list1", type: "List.copyOf", kind: "seq", items: [{ kind: "prim", repr: "100L" }] },
            { id: "obj_h2", type: "ArrayList<Long>", kind: "seq", items: [{ kind: "prim", repr: "100L" }, { kind: "prim", repr: "150L" }] }
          ] },
        { line: 6, note: "withState() KHÔNG sửa a1 mà cấp phát record mới obj_a2 với bản sao bất biến obj_list2 [100, 150].", stdout: "a1.price()=100, a2.price()=150",
          stack: [{ name: "main()", line: 6, locals: [
            { name: "a1", val: { kind: "ref", ref: "obj_a1", type: "Auction" } },
            { name: "a2", val: { kind: "ref", ref: "obj_a2", type: "Auction" } }
          ] }],
          heap: [
            { id: "obj_a1", type: "record Auction (cũ)", kind: "instance", entries: [
              { k: "price()", v: { kind: "prim", repr: "100" } },
              { k: "bids", v: { kind: "ref", ref: "obj_list1", type: "List" } }
            ] },
            { id: "obj_list1", type: "ImmutableList", kind: "seq", items: [{ kind: "prim", repr: "100L" }] },
            { id: "obj_a2", type: "record Auction (mới)", kind: "instance", entries: [
              { k: "price()", v: { kind: "prim", repr: "150" } },
              { k: "bids", v: { kind: "ref", ref: "obj_list2", type: "List" } }
            ] },
            { id: "obj_list2", type: "ImmutableList", kind: "seq", items: [{ kind: "prim", repr: "100L" }, { kind: "prim", repr: "150L" }] }
          ] }
      ]
    },
    {
      id: "java-polymorphism", name: "Java 8SYSTEM: Đa hình User.of() & Call Stack", lang: "java", livePython: false,
      code: [
        "User u1 = User.of(\"nguoimua\", Role.BIDDER);",
        "User u2 = User.of(\"nhaban\", Role.SELLER);",
        "Role r1 = checkRole(u1);",
        "Role r2 = checkRole(u2);"
      ],
      steps: [
        { line: 1, note: "User.of() cấp phát đối tượng Bidder trên Heap; biến kiểu khai báo User trên Stack trỏ tới Bidder.", stdout: "",
          stack: [{ name: "main()", line: 1, locals: [{ name: "u1 (User)", val: { kind: "ref", ref: "obj_b", type: "Bidder" } }] }],
          heap: [{ id: "obj_b", type: "Bidder extends User", kind: "instance", entries: [{ k: "id", v: { kind: "prim", repr: "\"nguoimua\"" } }, { k: "vtable.role()", v: { kind: "prim", repr: "BIDDER" } }] }] },
        { line: 2, note: "User.of() cấp phát đối tượng Seller trên Heap; biến u2 trên Stack trỏ tới Seller.", stdout: "",
          stack: [{ name: "main()", line: 2, locals: [
            { name: "u1 (User)", val: { kind: "ref", ref: "obj_b", type: "Bidder" } },
            { name: "u2 (User)", val: { kind: "ref", ref: "obj_s", type: "Seller" } }
          ] }],
          heap: [
            { id: "obj_b", type: "Bidder extends User", kind: "instance", entries: [{ k: "id", v: { kind: "prim", repr: "\"nguoimua\"" } }] },
            { id: "obj_s", type: "Seller extends User", kind: "instance", entries: [{ k: "id", v: { kind: "prim", repr: "\"nhaban\"" } }] }
          ] },
        { line: 3, note: "Đẩy frame checkRole(u) lên Call Stack: tham số u nhận bản sao tham chiếu trỏ cùng obj_b → Dynamic Dispatch gọi Bidder.role().", stdout: "r1 = BIDDER",
          stack: [
            { name: "main()", line: 3, locals: [
              { name: "u1 (User)", val: { kind: "ref", ref: "obj_b", type: "Bidder" } },
              { name: "u2 (User)", val: { kind: "ref", ref: "obj_s", type: "Seller" } }
            ] },
            { name: "checkRole(User u)", line: 1, locals: [{ name: "u", val: { kind: "ref", ref: "obj_b", type: "Bidder" } }] }
          ],
          heap: [
            { id: "obj_b", type: "Bidder extends User", kind: "instance", entries: [{ k: "id", v: { kind: "prim", repr: "\"nguoimua\"" } }] },
            { id: "obj_s", type: "Seller extends User", kind: "instance", entries: [{ k: "id", v: { kind: "prim", repr: "\"nhaban\"" } }] }
          ] },
        { line: 4, note: "Frame trước pop khỏi Stack; frame mới trỏ tới obj_s → Dynamic Dispatch gọi Seller.role().", stdout: "r1 = BIDDER\nr2 = SELLER",
          stack: [
            { name: "main()", line: 4, locals: [
              { name: "u1 (User)", val: { kind: "ref", ref: "obj_b", type: "Bidder" } },
              { name: "u2 (User)", val: { kind: "ref", ref: "obj_s", type: "Seller" } },
              { name: "r1", val: { kind: "prim", repr: "BIDDER" } }
            ] },
            { name: "checkRole(User u)", line: 1, locals: [{ name: "u", val: { kind: "ref", ref: "obj_s", type: "Seller" } }] }
          ],
          heap: [
            { id: "obj_b", type: "Bidder extends User", kind: "instance", entries: [{ k: "id", v: { kind: "prim", repr: "\"nguoimua\"" } }] },
            { id: "obj_s", type: "Seller extends User", kind: "instance", entries: [{ k: "id", v: { kind: "prim", repr: "\"nhaban\"" } }] }
          ] }
      ]
    }
  ],

  // 6. HARD EQUAL-LENGTH 4-OPTION QUIZ BANK (30 questions — every option A/B/C/D balanced in length!)
  QUIZ_BANK: [
    // --- P1: JavaFX Client (5 hard questions) ---
    {
      id: "q-p1-1", topic: "p1", tag: "P1 · JavaFX", diff: "Khó",
      q: "Trong RoomController.refresh(), khi đang có một lượt tải danh mục chạy trên Virtual Thread mà nhận thêm 3 gói push \"changed\" liên tiếp, cơ chế nào xử lý việc gọi mạng?",
      o: [
        "Đặt cờ again = true để khi lượt tải hiện tại kết thúc ở khối finally sẽ tự gọi refresh() thêm đúng một lần nữa.",
        "Hủy ngay Virtual Thread đang chạy bằng interrupt() rồi lập tức khởi chạy một Virtual Thread mới tải từ đầu.",
        "Đưa cả 3 gói push vào BlockingQueue phía Client rồi lần lượt gọi 3 lệnh list nối tiếp nhau để đủ bản ghi.",
        "Bỏ qua toàn bộ 3 gói push mới đến và chờ bộ đếm Timeline sau 1 giây tự gọi lại lệnh list đồng bộ toàn sàn."
      ],
      a: 0,
      e: "Trong RoomController.refresh(): if (loading) { again = true; return; } và trong finally: Platform.runLater(() -> { loading = false; if (again) { again = false; refresh(); } }); — vừa không bỏ sót cập nhật mới nhất vừa không xả request thừa."
    },
    {
      id: "q-p1-2", topic: "p1", tag: "P1 · JavaFX", diff: "Khó",
      q: "Tại sao trong LoginController, hai callback truyền vào constructor của AuctionClient đều phải bọc thêm Platform.runLater(...) thay vì gọi trực tiếp app.changed()?",
      o: [
        "Vì hai callback đó được gọi từ Virtual Thread nền chuyên đọc socket, không phải JavaFX Application Thread nên chạm UI sẽ lỗi.",
        "Vì AuctionClient dùng ScheduledExecutorService chạy định kỳ mỗi 250ms, bắt buộc phải khóa đồng bộ vào hàng đợi vẽ hình của Stage.",
        "Vì FXMLLoader chỉ cấp quyền truy cập cho các phương thức có chú thích @FXML, nên mọi lệnh gọi từ lớp khác phải qua runLater.",
        "Vì bộ nhớ giữa socket và Scene không chia sẻ biến cục bộ, phải dùng runLater để sao chép bản ghi Auction sang bộ nhớ đồ họa."
      ],
      a: 0,
      e: "Luồng đọc socket trong AuctionClient là một Virtual Thread nền. Mọi thao tác đọc/ghi Scene Graph của JavaFX chỉ hợp lệ trên JavaFX Application Thread; gọi từ luồng khác sẽ ném IllegalStateException."
    },
    {
      id: "q-p1-3", topic: "p1", tag: "P1 · JavaFX", diff: "Vừa",
      q: "Trong MainFx.changed(AuctionClient client) và disconnected(AuctionClient client), điều kiện if (client == session) nhằm ngăn ngừa lỗi cụ thể nào?",
      o: [
        "Ngăn sự kiện push hoặc ngắt kết nối đến trễ từ phiên socket cũ sau khi đăng xuất làm văng hoặc làm mới nhầm phiên đăng nhập mới.",
        "Ngăn hai cửa sổ Client chạy trên hai tiến trình Java riêng biệt gửi nhầm dữ liệu phòng đấu sang cửa sổ của tài khoản khác.",
        "Ngăn người dùng chưa xác thực vai trò Admin gọi trực tiếp phương thức refresh() làm lộ các phiên đang ở trạng thái chờ duyệt.",
        "Ngăn JavaFX tạo ra nhiều hơn một đối tượng Stage cùng lúc khi người dùng bấm đúp liên tiếp vào nút Đăng nhập trên màn hình."
      ],
      a: 0,
      e: "Khi người dùng đăng xuất hoặc kết nối lại, socket cũ đóng bất đồng bộ trên luồng nền và vẫn có thể kích hoạt callback disconnected muộn; so sánh tham chiếu client == session loại bỏ hoàn toàn sự kiện cũ."
    },
    {
      id: "q-p1-4", topic: "p1", tag: "P1 · JavaFX", diff: "Vừa",
      q: "Hàm Display.parseAmount(String raw) trong Client/state/Display.java xử lý chuỗi đầu vào nào là hợp lệ và chuỗi nào bị từ chối?",
      o: [
        "Chấp nhận số nguyên có phân tách nhóm 3 chữ số như 750.000 hoặc 750,000 và từ chối số thập phân như 120.5 bằng NumberFormatException.",
        "Chấp nhận cả số nguyên và số thập phân theo chuẩn Locale Mỹ như 120.5 rồi tự động làm tròn lên nghìn đồng trước khi gửi Server.",
        "Chấp nhận duy nhất chuỗi toàn chữ số liền mạch không dấu chấm hay dấu phẩy và tự cắt bỏ ký hiệu tiền tệ đ ở cuối chuỗi nhập.",
        "Chấp nhận mọi biểu thức cộng trừ đơn giản như 700000+50000 rồi tính tổng trên luồng FX trước khi đóng gói vào bản tin Wire."
      ],
      a: 0,
      e: "Display.parseAmount kiểm tra regex \\d+ hoặc \\d{1,3}([.,_]\\d{3})+ để hỗ trợ 750000, 750.000, 750,000, 750 000 nhưng ném NumberFormatException với số lẻ như 120.5."
    },
    {
      id: "q-p1-5", topic: "p1", tag: "P1 · JavaFX", diff: "Vừa",
      q: "Trong RoomController.java, đồng hồ đếm ngược phiên đấu giá chạy theo cơ chế nào và tại sao không cần gọi Server mỗi giây?",
      o: [
        "Dùng Timeline chạy mỗi 1 giây ngay trên JavaFX Application Thread để tính end - now; chỉ khi nhận push changed mới tải mốc end mới.",
        "Dùng một Virtual Thread ngủ 1000ms lặp vô hạn rồi gọi lệnh echo lấy giờ Server và bọc Platform.runLater để vẽ lại nhãn đồng hồ.",
        "Dùng ScheduledExecutorService mỗi 250ms đồng bộ với tick() của AuctionServer và tự động cộng thêm 60 giây khi còn dưới 10 giây.",
        "Dùng Timer của Swing chạy trên luồng nền và chỉ cập nhật nhãn đếm ngược mỗi khi người dùng di chuột hoặc bấm chọn dòng trong bảng."
      ],
      a: 0,
      e: "RoomController khởi tạo Timeline(new KeyFrame(Duration.seconds(1), ...)) chạy sẵn trên luồng FX, tính toán từ mốc end đã nhận; nếu có gia hạn Anti-sniping thì Server push changed để tải lại end mới."
    },

    // --- P2: OOP, Model & UserService (5 hard questions) ---
    {
      id: "q-p2-1", topic: "p2", tag: "P2 · OOP", diff: "Khó",
      q: "Tại sao trong src/Shared/model, Entity được thiết kế là interface còn User và Item lại được thiết kế là abstract class?",
      o: [
        "Vì record Auction chỉ implements được interface chứ không extends được class, còn User/Item cần giữ trường private final và hàm id() chung.",
        "Vì interface trong Java không cho phép khai báo phương thức trả về kiểu String, nên buộc phải tách lớp trừu tượng User để lưu tên đăng nhập.",
        "Vì thư viện Gson không thể tuần tự hóa lớp kế thừa abstract class nếu lớp gốc không phải interface đánh dấu bằng từ khóa Serializable.",
        "Vì Java chỉ cho phép dùng switch expression trong Factory Pattern trên các lớp con kế thừa từ abstract class chứ không hỗ trợ interface."
      ],
      a: 0,
      e: "Mọi Java record đã ngầm extends java.lang.Record (Java đơn kế thừa class), nên Entity phải là interface để cả User, Item và record Auction cùng implements; còn User/Item dùng abstract class để chia sẻ trường private final và constructor."
    },
    {
      id: "q-p2-2", topic: "p2", tag: "P2 · OOP", diff: "Khó",
      q: "Trong record Auction, dòng compact constructor `public Auction { bids = List.copyOf(bids); }` giải quyết rủi ro nào mà bản thân từ khóa `record` chưa xử lý hết?",
      o: [
        "Ngăn mã bên ngoài giữ tham chiếu tới ArrayList gốc rồi gọi add() làm thay đổi ngầm danh sách lịch sử bên trong đối tượng bất biến.",
        "Ngăn Gson bỏ sót danh sách bids khi chuyển đổi sang JSON và tự động sắp xếp lại các giao dịch theo thứ tự thời gian tăng dần.",
        "Ngăn cơ sở dữ liệu SQLite lưu trùng hai bản ghi BidTransaction có cùng số tiền khi nhiều luồng đọc đồng thời danh sách lịch sử.",
        "Ngăn Client nhận được giá trần auto-bid bí mật của đối thủ bằng cách lọc bỏ các giao dịch có cờ automatic bằng true trước khi gửi."
      ],
      a: 0,
      e: "Record chỉ làm trường bids là final (không gán lại tham chiếu được), chứ không chặn việc mutate ArrayList truyền vào; List.copyOf(bids) tạo bản sao bất biến thật sự."
    },
    {
      id: "q-p2-3", topic: "p2", tag: "P2 · Bảo mật", diff: "Khó",
      q: "Trong UserService.login(), vì sao hệ thống dùng MessageDigest.isEqual(...) thay vì Arrays.equals(...) để so sánh mảng byte hash mật khẩu?",
      o: [
        "Vì MessageDigest.isEqual so sánh với thời gian hằng không dừng sớm ở byte sai đầu tiên, giúp chống tấn công suy đoán qua độ trễ.",
        "Vì Arrays.equals chỉ so sánh địa chỉ tham chiếu của hai mảng byte trên Heap nên luôn trả về false khi băm lại mật khẩu đăng nhập.",
        "Vì MessageDigest.isEqual tự động giải mã chuỗi Base64 và trộn thêm salt 16 byte trước khi đối chiếu khóa 256 bit từ thuật toán PBKDF2.",
        "Vì Arrays.equals không an toàn đa luồng khi nhiều Virtual Thread đăng nhập đồng thời trên cùng một phiên kết nối tới bảng account."
      ],
      a: 0,
      e: "Arrays.equals dừng ngay tại vị trí byte khác biệt đầu tiên (rò rỉ thông tin thời gian — timing side-channel). MessageDigest.isEqual duyệt hết mảng trong thời gian hằng."
    },
    {
      id: "q-p2-4", topic: "p2", tag: "P2 · Bảo mật", diff: "Vừa",
      q: "Cấu hình băm mật khẩu trong UserService.java dùng thuật toán và thông số cụ thể nào, và vai trò chính của salt 16 byte là gì?",
      o: [
        "Dùng PBKDF2WithHmacSHA256 lặp 210.000 vòng lấy khóa 256 bit; salt ngẫu nhiên riêng từng tài khoản chống bảng tra sẵn và trùng hash.",
        "Dùng SHA-256 lặp 65.536 vòng lấy khóa 512 bit; salt cố định theo tên ứng dụng giúp giải mã ngược mật khẩu khi người dùng bấm quên mật khẩu.",
        "Dùng PBKDF2WithHmacSHA512 lặp 10.000 vòng lấy khóa 128 bit; salt lưu riêng trong file cấu hình Server để ẩn hoàn toàn khỏi bảng SQLite.",
        "Dùng AES-256-GCM kết hợp khóa công khai 210.000 bit; salt 16 byte đóng vai trò mã phiên đăng nhập để thu hồi socket khi bị khóa tài khoản."
      ],
      a: 0,
      e: "UserService.hash() tạo PBEKeySpec(password.toCharArray(), salt, 210_000, 256) với PBKDF2WithHmacSHA256 và salt 16 byte từ SecureRandom; salt lưu cùng hash trong DB để chống rainbow table và trùng hash."
    },
    {
      id: "q-p2-5", topic: "p2", tag: "P2 · Bảo mật", diff: "Vừa",
      q: "ProductPhoto.prepare(file) ở Client và ProductPhoto.validate(encoded) ở Server phối hợp bảo vệ hệ thống theo nguyên tắc nào?",
      o: [
        "Client thu nhỏ ảnh dưới 16MB về cạnh tối đa 1000px dạng JPEG Base64 để nhẹ mạng; Server vẫn xác thực lại giới hạn kích thước và định dạng ảnh.",
        "Client gửi nguyên tệp ảnh gốc không giới hạn dung lượng lên Server; Server tự nén về 1000px rồi lưu trực tiếp tệp nhị phân vào thư mục data.",
        "Client kiểm tra đuôi tên tệp .jpg hoặc .png là đủ để bỏ qua bước giải mã; Server tin tưởng dữ liệu Base64 đã hợp lệ để tăng tốc lưu bài đăng.",
        "Client chuyển ảnh sang định dạng SVG vector nhằm giữ độ nét tuyệt đối; Server chỉ kiểm tra chuỗi không rỗng trước khi ghi vào bảng photo."
      ],
      a: 0,
      e: "Client downsample trước khi decode (<= 16MB, cạnh tối đa 1000px) nhưng Server không bao giờ tin Client: AuctionManager.publish() luôn gọi lại ProductPhoto.validate(photo) kiểm tra độ dài <= 2.000.000 và giải mã thật bằng ImageIO."
    },

    // --- P3: AuctionManager, Proxy Bidding, Concurrency & Escrow (6 hard questions) ---
    {
      id: "q-p3-1", topic: "p3", tag: "P3 · Nghiệp vụ", diff: "Khó",
      q: "Giá khởi điểm 100. Alice cài autoBid(trần=300, bước=5) trước, sau đó Bob cài autoBid(trần=300, bước=10). Theo AuctionManager.resolve(), kết quả ngay sau lệnh của Bob là gì?",
      o: [
        "Giá nhảy thẳng lên 300 và Alice tiếp tục dẫn đầu vì cùng trần 300 nhưng Alice có priority nhỏ hơn do đăng ký quy tắc sớm hơn Bob.",
        "Giá nhảy lên 300 và Bob giành quyền dẫn đầu vì cùng trần 300 nhưng bước giá 10 của Bob lớn hơn bước giá 5 mà Alice đã cấu hình.",
        "Giá chỉ tăng thêm một bước từ 105 lên 115 do Bob mới cài sau, còn hai hệ thống auto-bid sẽ đẩy giá dần qua mỗi chu kỳ tick 250ms.",
        "Server ném AuctionException từ chối lệnh của Bob vì không cho phép hai người mua đặt cùng một mức giá trần bí mật trên cùng phiên."
      ],
      a: 0,
      e: "Comparator của PriorityQueue là comparingLong(Rule::maximum).reversed().thenComparingLong(Rule::priority). Bằng trần 300 → Alice (priority 1) đứng trước Bob (priority 2); rival = 300 → target = min(300, max(105, 300) + 5) = 300, Alice dẫn đầu."
    },
    {
      id: "q-p3-2", topic: "p3", tag: "P3 · Nghiệp vụ", diff: "Khó",
      q: "Trong AuctionManager.bid(user, id, amount), quy tắc kiểm tra giá đặt thủ công và quyền người đặt nào dưới đây khớp chính xác với mã nguồn?",
      o: [
        "Yêu cầu amount > a.price() (nhỏ hơn hoặc bằng MAX_PRICE), người đặt phải có vai trò BIDDER, không phải người đang dẫn đầu và đủ khả dụng.",
        "Yêu cầu amount >= a.price() + minIncrement tối thiểu 10.000đ, cho phép người đang dẫn đầu tự nâng giá của chính mình để chặn đối thủ.",
        "Yêu cầu amount >= a.opening() cho lượt đầu tiên và cao hơn giá hiện tại ít nhất 5% cho các lượt sau, áp dụng cho cả Bidder lẫn Seller.",
        "Yêu cầu amount > a.price() và người đặt chỉ cần có tổng số dư balance >= amount mà không cần trừ đi tiền đang giữ ở các phiên khác."
      ],
      a: 0,
      e: "Đọc trực tiếp AuctionManager.bid(): require(amount > a.price() && amount <= MAX_PRICE), require(!user.id().equals(a.leader())), funded(user, id, amount) trừ đi held ở các phiên khác. Bước giá chỉ tồn tại trong autoBid()."
    },
    {
      id: "q-p3-3", topic: "p3", tag: "P3 · Đa luồng", diff: "Khó",
      q: "Trong bài kiểm thử simultaneousOffersHaveOneWinner(), tại sao tác giả dùng CountDownLatch(1) kết hợp 20 Virtual Threads cùng đặt mức giá 110?",
      o: [
        "Để gom cả 20 luồng đứng chờ ở start.await() rồi thả cùng một thời điểm bằng countDown(), ép xảy ra tranh chấp thật vào khóa synchronized.",
        "Để đảm bảo 20 luồng chạy tuần tự từng luồng một theo đúng thứ tự từ b0 đến b19 nhằm xác nhận b0 luôn là người thắng duy nhất.",
        "Để giới hạn tối đa chỉ 1 luồng được phép khởi tạo từ pool Virtual Thread tại một thời điểm nhằm tiết kiệm bộ nhớ khi chạy trên CI.",
        "Để trì hoãn thời gian chạy của từng lượt đặt giá thêm 1 giây nhằm kích hoạt nhánh kiểm tra gia hạn Anti-sniping ở cuối phiên."
      ],
      a: 0,
      e: "Nếu không có CountDownLatch, các luồng tạo trước có thể chạy xong trước khi luồng sau kịp khởi động nên không tạo tranh chấp thực. Latch giữ tất cả ở vạch xuất phát rồi thả đồng loạt."
    },
    {
      id: "q-p3-4", topic: "p3", tag: "P3 · Ký quỹ", diff: "Khó",
      q: "Tiền giữ ký quỹ (held) trong 8SYSTEM được quản lý thế nào khi người mua đang đặt auto-bid trần 800, sau đó tắt auto-bid hoặc bị người khác vượt giá?",
      o: [
        "Tiền giữ không lưu thành cột cố định mà tính động bởi AuctionStore.reservation(): giữ max(giá đang dẫn, trần auto); tắt auto hoặc mất dẫn đầu thì giảm ngay.",
        "Tiền giữ được ghi thành một bút toán âm tạm thời trong wallet_entry lúc đặt giá; khi bị vượt giá thì Server tự chèn thêm một bút toán hoàn tiền dương.",
        "Tiền giữ chỉ tính bằng mức giá hiện tại trên bảng công khai chứ không giữ theo giá trần auto-bid bí mật để tránh khóa quá nhiều tiền của người mua.",
        "Tiền giữ được cộng dồn vào cột locked_balance trong bảng profile và chỉ được giải phóng hoàn toàn sau khi phiên chuyển hẳn sang trạng thái FINISHED."
      ],
      a: 0,
      e: "AuctionStore.reservation() tính động: RUNNING/PAUSED giữ max(leadingPrice, autoMax); FINISHED chỉ giữ giá thắng của leader; PAID/CANCELED giữ 0. Do đó không cần bút toán hoàn ký quỹ, không bao giờ lệch trạng thái."
    },
    {
      id: "q-p3-5", topic: "p3", tag: "P3 · Nghiệp vụ", diff: "Khó",
      q: "Cơ chế Anti-sniping trong AuctionManager.resolve() kiểm tra điều kiện nào để cộng thêm 60 giây vào thời điểm kết thúc phiên?",
      o: [
        "Kiểm tra lịch sử lượt đặt thực sự dài thêm (history.size() > a.bids().size()) đồng thời thời gian còn lại end - now <= 10.000 ms thì cộng 60.000 ms.",
        "Kiểm tra bất kỳ lệnh bid() hoặc autoBid() nào gửi lên trong 10 giây cuối, kể cả lệnh không làm tăng giá hiện tại, đều gia hạn thêm 60 giây.",
        "Kiểm tra trong vòng lặp tick() mỗi 250ms: nếu còn dưới 10 giây và có ít nhất 2 quy tắc auto-bid đang hoạt động thì tự động cộng 60 giây.",
        "Kiểm tra chỉ áp dụng cho lượt đặt thủ công (automatic == false) trong 30 giây cuối và giới hạn mỗi phiên chỉ được gia hạn tối đa một lần."
      ],
      a: 0,
      e: "Dòng 238 AuctionManager.java: if (history.size() > a.bids().size() && end - now <= 10_000) end += 60_000; — áp dụng cho cả lượt đặt tay lẫn lượt auto-bid mới phát sinh khi còn <= 10s."
    },
    {
      id: "q-p3-6", topic: "p3", tag: "P3 · Ký quỹ", diff: "Vừa",
      q: "Hàm AuctionManager.moveMoney(user, deposit, amount, requestId) chống việc nạp hoặc rút tiền bị thực hiện hai lần khi mạng lag bằng cách nào?",
      o: [
        "Bắt buộc requestId là UUID hợp lệ, kiểm tra store.recordedAmount(user, ref) trước khi ghi; trùng ref cùng số tiền thì trả ví hiện tại không ghi thêm.",
        "Chặn toàn bộ giao dịch nạp hoặc rút tiếp theo của cùng người dùng trong vòng 60 giây bằng bộ đếm cooldown lưu trong bộ nhớ của AuctionManager.",
        "Gửi yêu cầu xác minh OTP 6 chữ số về email cho mỗi lần nạp hoặc rút tiền ảo mô phỏng để ngăn người dùng bấm đúp vào nút xác nhận.",
        "Khóa toàn bộ bảng wallet_entry bằng sessions.writeLock() trong 10 giây và tự động hủy bỏ mọi kết nối TCP thứ hai có cùng tên đăng nhập."
      ],
      a: 0,
      e: "Tính lũy đẳng (idempotency): Client tạo UUID requestId cho mỗi lần thao tác; moveMoney đối chiếu store.recordedAmount(user, ref) (và DB có PRIMARY KEY(owner, ref)) nên gửi lặp cùng mã không bao giờ trừ/cộng 2 lần."
    },

    // --- P4: Server, Network, Wire, SQLite & CI (6 hard questions) ---
    {
      id: "q-p4-1", topic: "p4", tag: "P4 · Mạng", diff: "Khó",
      q: "Trong AuctionServer.Peer, vì sao tác giả dùng ArrayBlockingQueue<>(1) kết hợp offer(true) cho cơ chế đẩy thông báo \"changed\" thay vì hàng đợi không giới hạn?",
      o: [
        "Để tự động gộp nhiều thay đổi dồn dập thành một tín hiệu duy nhất mà không chặn notifyPeers(), vì Client luôn gọi list() lấy toàn bộ trạng thái mới.",
        "Để đảm bảo trong cả hệ thống tại một thời điểm chỉ có duy nhất một Client được nhận gói push nhằm tránh quá tải băng thông của cổng TCP 5050.",
        "Để lưu lại thứ tự từng lượt đặt giá riêng lẻ rồi gửi từng gói delta nhỏ về Client mà không cần Client phải gọi lại lệnh list() tải danh sách.",
        "Để ép luồng AuctionManager phải dừng chờ cho tới khi tất cả các Client đọc xong gói push rồi mới cho phép thực hiện lượt đặt giá tiếp theo."
      ],
      a: 0,
      e: "Mỗi Peer có 1 ArrayBlockingQueue<>(1). Khi queue đã có sẵn 1 tín hiệu chưa kịp gửi, offer(true) trả về false ngay lập tức (non-blocking) và gộp nhiều sự kiện thành 1 — vừa tránh tràn bộ nhớ với Client chậm vừa đủ để Client gọi list() đồng bộ trạng thái mới nhất."
    },
    {
      id: "q-p4-2", topic: "p4", tag: "P4 · Mạng", diff: "Khó",
      q: "Trong Wire.send(BufferedWriter writer, Object message), tại sao phải bọc khối ghi dòng JSON trong `synchronized (writer)`?",
      o: [
        "Vì cùng một socket phía Server có hai Virtual Thread cùng ghi đồng thời (luồng trả Reply và luồng đẩy Push id=0), không khóa sẽ trộn hỏng dòng JSON.",
        "Vì thư viện Gson không hỗ trợ gọi phương thức toJson() đồng thời từ nhiều luồng nên phải khóa đối tượng writer trước khi chuyển đổi đối tượng.",
        "Vì BufferedReader ở đầu Client chỉ đọc được từng byte một nên Server cần khóa writer để giữ kết nối không bị đóng trong vòng 10 giây chờ.",
        "Vì giao thức TCP không đảm bảo thứ tự gói tin trên mạng LAN nên phải khóa writer để các phản hồi luôn đến Client đúng thứ tự id tăng dần."
      ],
      a: 0,
      e: "Mỗi Peer có 1 luồng xử lý Request/Reply và 1 luồng Push riêng nhưng dùng chung 1 BufferedWriter của socket. synchronized(writer) đảm bảo mỗi bản tin JSON + newline + flush là nguyên tử."
    },
    {
      id: "q-p4-3", topic: "p4", tag: "P4 · Mạng", diff: "Khó",
      q: "Trong AuctionServer.Peer, ReentrantReadWriteLock(true) phân biệt hai loại khóa readLock và writeLock cho các lệnh nào nhằm mục đích gì?",
      o: [
        "Lệnh thường lấy readLock chạy song song; password và lockAccount lấy writeLock để chờ lệnh đang chạy xong rồi mới thu hồi phiên socket an toàn.",
        "Lệnh list và wallet lấy readLock; lệnh bid và autoBid lấy writeLock để thay thế hoàn toàn từ khóa synchronized trong lớp AuctionManager.",
        "Lệnh của Bidder lấy readLock; lệnh của Seller và Admin lấy writeLock để ưu tiên quản trị viên được xử lý trước khi mạng bị nghẽn.",
        "Lệnh gọi qua localhost lấy readLock; lệnh gọi từ Internet qua Pinggy lấy writeLock để giới hạn tốc độ truy cập từ bên ngoài mạng LAN."
      ],
      a: 0,
      e: "Dòng 88 AuctionServer.java: guard = (password || lockAccount) ? sessions.writeLock() : sessions.readLock(). Khóa công bằng (fair=true) đảm bảo các lệnh đang in-flight hoàn tất trước khi revokeOthers() vô hiệu hóa và đóng socket của tài khoản bị đổi mật khẩu/khóa."
    },
    {
      id: "q-p4-4", topic: "p4", tag: "P4 · Mạng", diff: "Vừa",
      q: "AuctionClient ghép đúng phản hồi về cho đúng lời gọi call(action, data) khi nhiều tác vụ gọi song song bằng cơ chế nào?",
      o: [
        "Sinh mã id tăng dần bằng AtomicLong, cất CompletableFuture vào ConcurrentHashMap theo id, luồng đọc nền tìm theo reply.id() để complete hoặc báo lỗi.",
        "Mở một kết nối Socket TCP mới cho mỗi lần gọi call() rồi đọc đúng một dòng phản hồi và đóng ngay socket đó sau khi nhận được dữ liệu JSON.",
        "Khóa toàn bộ phương thức call() bằng synchronized để tại một thời điểm Client chỉ gửi một lệnh duy nhất và đợi trả lời xong mới gửi lệnh kế.",
        "Đính kèm tên phương thức action vào gói Reply; luồng đọc nền so khớp chuỗi action để trả kết quả về đúng hàm đang chờ trong RoomController."
      ],
      a: 0,
      e: "AuctionClient dùng AtomicLong next + ConcurrentHashMap<Long, CompletableFuture<JsonElement>> pending với timeout 10s, còn reply.id() == 0 đi thẳng vào callback onChange."
    },
    {
      id: "q-p4-5", topic: "p4", tag: "P4 · Database", diff: "Khó",
      q: "Trong AuctionStore.pay(Auction paid), điều gì đảm bảo không bao giờ xảy ra lỗi đã trừ tiền người thắng nhưng chưa kịp cộng tiền cho người bán?",
      o: [
        "Tắt autoCommit, kiểm tra tràn số bằng Math.addExact, ghi hai bút toán ví và cập nhật phiên PAID rồi commit(); lỗi bất kỳ sẽ rollback() toàn bộ.",
        "Bật chế độ PRAGMA journal_mode = WAL và busy_timeout = 5000 là đủ để SQLite tự gộp ba câu lệnh SQL tách rời thành một giao dịch nguyên tử.",
        "Ghi trước bản sao vào file .lock bằng FileChannel.tryLock() rồi chạy lần lượt ba câu lệnh INSERT/UPDATE riêng lẻ dưới chế độ autoCommit mặc định.",
        "Trừ tiền người thắng ở Client trước khi gửi lệnh pay, sau đó Server chỉ cần ghi một bút toán cộng tiền cho người bán và đổi trạng thái phiên."
      ],
      a: 0,
      e: "AuctionStore.pay() bọc rõ ràng db.setAutoCommit(false) ... try { Math.addExact(...); record(-price); record(+price); save(PAID); db.commit(); } catch { db.rollback(); } finally { db.setAutoCommit(true); }."
    },
    {
      id: "q-p4-6", topic: "p4", tag: "P4 · Database", diff: "Vừa",
      q: "Cột `next_change` kèm index `due` trong bảng `lot` của AuctionStore.java phục vụ tối ưu trực tiếp cho thao tác nào?",
      o: [
        "Giúp tick() mỗi 250ms chỉ truy vấn đúng các phiên OPEN/RUNNING đã đến hạn mở hoặc đóng (WHERE next_change <= ?) thay vì quét toàn bộ bảng.",
        "Giúp lưu thời điểm người mua cuối cùng đặt giá để sắp xếp thứ tự các phiên nóng nhất lên đầu danh sách khi Client gọi lệnh list().",
        "Giúp ghi nhớ mốc thời gian tài khoản bị Admin khóa để tự động mở khóa lại sau 24 giờ mà không cần quản trị viên thao tác thủ công.",
        "Giúp SQLite tự động xóa các phiên đã kết thúc quá 30 ngày nhằm giữ kích thước tệp demo.sqlite luôn nhỏ gọn trong quá trình vận hành."
      ],
      a: 0,
      e: "Khi lưu phiên: OPEN ghi next_change = start, RUNNING ghi next_change = end, các trạng thái khác ghi NULL. Nhờ index due(next_change), tick() mỗi 250ms chạy cực nhanh."
    },

    // --- EXT: Phần mở rộng nâng cao của Tân (5 hard questions) ---
    {
      id: "q-ext-1", topic: "ext", tag: "Mở rộng · OAuth", diff: "Khó",
      q: "Trong luồng Google OAuth 2.0 + PKCE (S256) của 8SYSTEM, vì sao ứng dụng Desktop bắt buộc gửi `code_challenge = SHA-256(verifier)` lúc mở trình duyệt?",
      o: [
        "Vì app desktop không thể giữ bí mật Client Secret an toàn; kẻ chặn được authorization code trên loopback vẫn không đổi được token nếu thiếu verifier.",
        "Vì Google cấm hoàn toàn redirect URI về địa chỉ 127.0.0.1 nếu không mã hóa mật khẩu người dùng bằng thuật toán SHA-256 trước khi chuyển hướng.",
        "Vì code_challenge thay thế cho tham số state để tự động tạo tài khoản mới trên SQLite mà không cần AuctionServer gọi tới Google Token endpoint.",
        "Vì trình duyệt không hỗ trợ gửi chuỗi ngẫu nhiên qua cổng loopback ngẫu nhiên nên phải băm trước rồi giải mã ngược lại trên GoogleAuthService."
      ],
      a: 0,
      e: "PKCE (RFC 7636) bảo vệ public/native client trước tấn công chặn authorization code: Client giữ bí mật verifier, chỉ gửi challenge (S256) qua trình duyệt; khi đổi token, Server gửi kèm verifier để Google xác minh SHA-256(verifier) == challenge."
    },
    {
      id: "q-ext-2", topic: "ext", tag: "Mở rộng · OTP", diff: "Khó",
      q: "Tập quy tắc bảo mật nào sau đây mô tả ĐÚNG hoàn toàn cách EmailOtpService.java lưu trữ và kiểm soát mã OTP 6 chữ số?",
      o: [
        "Lưu băm SHA-256(email + code), sống 300 giây, cooldown 60 giây, tối đa 5 lần gửi/giờ, sai quá 5 lần hủy mã và xóa ngay sau 1 lần dùng đúng.",
        "Lưu mã 6 chữ số dạng văn bản trong bảng SQLite otp_codes, sống 600 giây, cooldown 30 giây, không giới hạn số lần thử và tự gia hạn khi gửi lại.",
        "Lưu mã băm PBKDF2 210.000 vòng trong bộ nhớ Client, sống 120 giây, tối đa 3 lần gửi/ngày và cho phép dùng lại cùng mã cho bước đổi mật khẩu.",
        "Lưu mã băm MD5 kèm salt cố định ở Server, sống 300 giây, chỉ hoạt động khi cấu hình Gmail SMTP và ném lỗi khởi động nếu thiếu mật khẩu ứng dụng."
      ],
      a: 0,
      e: "Đọc trực tiếp EmailOtpService.java: OTP_TTL_SECONDS=300, RESEND_COOLDOWN_SECONDS=60, MAX_SENDS_PER_HOUR=5, MAX_VERIFY_ATTEMPTS=5, băm SHA-256 so bằng MessageDigest.isEqual, xóa ngay sau khi xác minh thành công."
    },
    {
      id: "q-ext-3", topic: "ext", tag: "Mở rộng · Admin", diff: "Khó",
      q: "Khi Admin gọi `reopen(user, id)` để gỡ hủy một phiên `CANCELED` từng có lượt đặt giá trước đó, tại sao AuctionManager phải xóa lịch sử bid cũ và mở lại từ giá khởi điểm?",
      o: [
        "Vì lúc hủy phiên tiền ký quỹ của người dẫn đầu cũ đã được giải phóng về ví khả dụng (họ có thể đã tiêu); giữ bid cũ sẽ phá vỡ tính toàn vẹn ví.",
        "Vì bảng lot của SQLite tự động xóa cột bids mỗi khi trạng thái đổi sang CANCELED nên hệ thống không còn dữ liệu lịch sử cũ để khôi phục lại.",
        "Vì hàm resolve() của PriorityQueue chỉ chấp nhận danh sách lịch sử rỗng khi mở lại phiên để tránh kích hoạt nhầm gia hạn Anti-sniping 60 giây.",
        "Vì luật hệ thống bắt buộc mọi phiên do Admin mở lại phải chuyển quyền sở hữu sang tài khoản admin thay vì giữ nguyên tài khoản Seller ban đầu."
      ],
      a: 0,
      e: "Comment ngay trên AuctionManager.reopen(): khi hủy phiên, escrow đã được giải phóng, người mua cũ có thể đã rút hoặc đặt phiên khác; mở lại từ opening với khung giờ mới bảo vệ toàn vẹn ví."
    },
    {
      id: "q-ext-4", topic: "ext", tag: "Mở rộng · Admin", diff: "Vừa",
      q: "Khi Admin tạm dừng phiên (`pause`) rồi một lúc sau tiếp tục (`resume`), thời gian kết thúc `end` và tiền ký quỹ được xử lý chính xác như thế nào?",
      o: [
        "Lúc pause lưu mốc pausedAt và giữ nguyên bid cùng ký quỹ; lúc resume cộng bù đúng (now - pausedAt) vào end (tối thiểu còn 10 giây) và ghi audit_log.",
        "Lúc pause giải phóng tạm toàn bộ tiền ký quỹ về ví người mua; lúc resume yêu cầu mọi người mua tự đặt giá lại từ đầu với thời hạn cố định 5 phút.",
        "Lúc pause đồng hồ end vẫn tiếp tục trôi bình thường trong nền; lúc resume chỉ mở lại quyền đặt giá cho phần thời gian còn dư nếu chưa hết giờ.",
        "Lúc pause chuyển trạng thái phiên về PENDING để chờ duyệt lại; lúc resume đặt lại mốc start = now và giữ nguyên mốc end cũ mà Seller đã nhập."
      ],
      a: 0,
      e: "AuctionManager.resume(): pausedDuration = now - pausedAt; nextEnd = Math.max(now + 10_000L, a.end() + pausedDuration); giữ nguyên bids & escrow holds và ghi audit_log RESUME."
    },
    {
      id: "q-ext-5", topic: "ext", tag: "Mở rộng · Updater", diff: "Vừa",
      q: "UpdateChecker.downloadAndVerify() áp dụng hai lớp kiểm tra an toàn nào trước khi cho phép chạy bộ cài Windows mới tải về?",
      o: [
        "Kiểm tra URL tải phải bắt đầu bằng tiền tố GitHub Releases của nhóm, đồng thời tính SHA-256 trên luồng tải và so khớp hằng thời gian; sai thì xóa file.",
        "Kiểm tra chữ ký số EV Code Signing của Windows trên file .exe bằng PowerShell, đồng thời chỉ cho tải khi máy chủ đấu giá cục bộ đang hoạt động.",
        "Kiểm tra kích thước file khớp chính xác số byte trong release.json, đồng thời yêu cầu người dùng nhập mã OTP 6 chữ số gửi về email trước khi cài.",
        "Kiểm tra tên file kết thúc bằng hậu tố .exe và so sánh mã MD5 công khai trên trang chủ Website; nếu sai mã chỉ hiện cảnh báo cho người dùng tự chọn."
      ],
      a: 0,
      e: "UpdateChecker kiểm tra ALLOWED_DOWNLOAD_PREFIX, vừa ghi file vừa md.update(buf) tính SHA-256, đối chiếu bằng MessageDigest.isEqual; không khớp lập tức Files.deleteIfExists(target) và ném SecurityException."
    },

    // --- CS Core: Java / OOP / DSA / SQL (4 hard questions) ---
    {
      id: "q-cs-1", topic: "cs", tag: "Java & OOP", diff: "Khó",
      q: "Trong Java, điểm khác biệt đúng nhất về bộ nhớ và hành vi giữa `String a = \"uet\"; String b = new String(\"uet\");` là gì?",
      o: [
        "a trỏ tới chuỗi trong String Pool còn b tạo một đối tượng String mới trên Heap nên `a == b` là false trong khi `a.equals(b)` trả về true.",
        "Cả a và b đều trỏ chung một vùng nhớ duy nhất trên Stack nhờ cơ chế intern tự động nên cả `a == b` lẫn `a.equals(b)` đều trả về true.",
        "a lưu trên Stack dạng mảng ký tự nguyên thủy còn b lưu trên Heap nên so sánh `a.equals(b)` sẽ ném ClassCastException lúc chạy chương trình.",
        "Cả a và b đều là chuỗi khả biến có thể thay đổi ký tự tại chỗ trên Heap nên `a == b` chỉ trả về true trước khi gọi phương thức concat()."
      ],
      a: 0,
      e: "String literal nằm trong String Pool, còn toán tử new luôn cấp phát đối tượng String mới trên Heap. Toán tử == so sánh tham chiếu (false), còn equals() so sánh nội dung ký tự (true)."
    },
    {
      id: "q-cs-2", topic: "cs", tag: "DSA", diff: "Khó",
      q: "Với một Binary Heap (PriorityQueue) đang chứa N phần tử, độ phức tạp thời gian chính xác của các thao tác `peek()`, `offer()`, `poll()` và xây heap từ mảng N phần tử lần lượt là gì?",
      o: [
        "peek() tốn O(1), offer() và poll() tốn O(log N) do phải vun đống theo chiều cao cây, còn xây heap bottom-up (heapify) từ mảng tốn O(N).",
        "peek() tốn O(1), offer() tốn O(1) do chèn cuối mảng, poll() tốn O(log N) và xây heap từ mảng N phần tử bắt buộc tốn O(N log N).",
        "peek() tốn O(log N) để tìm gốc nhỏ nhất, offer() và poll() tốn O(log N), còn xây heap bottom-up từ mảng N phần tử tốn O(N log N).",
        "peek() tốn O(1), offer() và poll() tốn O(N) do phải dịch chuyển toàn bộ phần tử trong mảng nền, còn xây heap từ mảng tốn O(N^2)."
      ],
      a: 0,
      e: "Gốc heap ở chỉ số 0 nên peek() là O(1); offer/poll sift-up/sift-down tối đa chiều cao log N; thuật toán Floyd heapify từ N/2 về 0 có tổng thời gian tuyến tính O(N)."
    },
    {
      id: "q-cs-3", topic: "cs", tag: "SQL", diff: "Vừa",
      q: "Trong SQL, điều gì xảy ra nếu bạn đặt điều kiện lọc bảng bên phải `w.delta > 0` vào mệnh đề `WHERE` thay vì `ON` khi dùng `LEFT JOIN`?",
      o: [
        "Các dòng của bảng trái không có bản ghi khớp (w.delta là NULL) sẽ bị loại bỏ, vô tình biến LEFT JOIN thành tương đương INNER JOIN.",
        "SQLite vẫn giữ nguyên tất cả các dòng của bảng trái có w.delta là NULL nhưng tự động thay giá trị NULL đó thành 0 trước khi gom nhóm.",
        "Câu lệnh sẽ báo lỗi cú pháp SQL vì tiêu chuẩn SQL không cho phép tham chiếu cột của bảng bên phải trong mệnh đề WHERE khi có LEFT JOIN.",
        "Kết quả trả về giống hệt nhau ở mọi bộ dữ liệu nhưng đặt trong WHERE sẽ chạy chậm hơn vì không dùng được khóa chính của bảng bên trái."
      ],
      a: 0,
      e: "WHERE chạy SAU khi nối bảng; với các dòng chưa khớp thì w.delta là NULL, điều kiện NULL > 0 đánh giá thành UNKNOWN (bị loại), làm mất mục đích giữ đủ dòng bảng trái của LEFT JOIN."
    },
    {
      id: "q-cs-4", topic: "cs", tag: "Java & OOP", diff: "Khó",
      q: "Khi một lớp tự ghi đè `equals(Object o)` nhưng quên không ghi đè `hashCode()`, hệ quả trực tiếp nào sẽ xảy ra khi dùng đối tượng làm khóa trong `HashMap`?",
      o: [
        "Hai đối tượng bằng nhau theo equals() có thể có hashCode() khác nhau, rơi vào hai bucket khác nhau khiến map.get() trả về null dù khóa đã tồn tại.",
        "Trình biên dịch Java sẽ lập tức báo lỗi biên dịch ngay tại dòng gọi map.put() vì HashMap bắt buộc mọi lớp khóa phải ghi đè cả hai phương thức.",
        "HashMap sẽ tự động bỏ qua phương thức hashCode() và chuyển sang duyệt tuyến tính gọi equals() trên toàn bộ khóa nên vẫn tìm đúng nhưng chậm O(N).",
        "Chương trình sẽ ném ngoại lệ ConcurrentModificationException lúc chạy ngay khi chèn hai đối tượng khác tham chiếu nhưng bằng nhau vào cùng HashMap."
      ],
      a: 0,
      e: "Hợp đồng Java: a.equals(b) == true BẮT BUỘC a.hashCode() == b.hashCode(). Nếu không ghi đè hashCode(), Object.hashCode() trả về giá trị theo từng instance khác nhau → HashMap tra sai bucket và trả null."
    }
  ],

  // 7. Achievements Definition (evaluated strictly from real user state)
  ACHIEVEMENTS: [
    { id: "first-run", title: "First Execution", desc: "Chạy thành công chương trình đầu tiên trong IDE hoặc Bài học", icon: "play", xp: 30 },
    { id: "first-lesson", title: "Builder's Foundation", desc: "Hoàn thành bài học lý thuyết + thực hành đầu tiên", icon: "book-open", xp: 40 },
    { id: "algo-solver", title: "Test Case Crusher", desc: "Vượt qua 100% test case (ẩn & hiện) của một thử thách thuật toán", icon: "trophy", xp: 60 },
    { id: "quiz-sharpshooter", title: "No Guessing Allowed", desc: "Đạt ít nhất 80% điểm ở một lượt Trắc nghiệm cân độ dài", icon: "target", xp: 60 },
    { id: "visualizer-pro", title: "Memory Inspector", desc: "Phân tích Stack/Heap ít nhất 1 kịch bản trong Visualizer", icon: "layers", xp: 35 },
    { id: "defense-ready", title: "Defense Ready", desc: "Hoàn thành 100% checklist phần BTL của bản thân", icon: "shield-check", xp: 100 },
    { id: "note-keeper", title: "Knowledge Architect", desc: "Lưu ít nhất 2 ghi chú hoặc bookmark trong Sổ tay", icon: "bookmark", xp: 30 },
    { id: "weak-conqueror", title: "Weakness Eliminated", desc: "Hoàn thành 1 phiên Ôn tập thông minh cải thiện chủ đề yếu", icon: "zap", xp: 50 }
  ]
};
