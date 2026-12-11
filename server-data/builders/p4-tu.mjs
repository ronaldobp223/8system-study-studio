import { makeProblem, tc, ioTc } from "./_schema.mjs";

// TÚ — P4 (Server, Network/Wire, AuctionClient, SQLite AuctionStore, Testing & CI)
// 18 bắt buộc (3 reading, 3 fill, 3 debug, 4 implement, 1 edge, 2 change, 2 exam) + 5 dự phòng = 23 bài
export const P4_PROBLEMS = [
  // ==================== 3 READING ====================
  makeProblem({
    id: "P4-01", title: "Đọc hiểu giao thức Wire JSON-per-line & phân loại Reply id=0 vs id>0",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "reading", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["TCP Framing", "Protocol Design", "Multiplexing"],
    btlLink: "Wire.java dùng 1 dòng UTF-8 JSON cho mỗi gói tin; AuctionClient kiểm tra `reply.id() == 0` để kích hoạt `onChange` (push), còn `id > 0` ghép về `CompletableFuture` đang chờ.",
    relatedClass: "Wire & AuctionClient", relatedMethod: "Reply / reader loop", sourcePath: "src/Client/network/AuctionClient.java", slide: 12,
    description: "Cho một danh sách các gói phản hồi `Frame(long id, String error, String payload)` và tập các request ID đang chờ `Set<Long> pendingIds`.\nViết `classifyFrame(long id, String error, Set<Long> pendingIds)` trả mã xử lý chính xác theo `AuctionClient.java` dòng 25–30:\n- Nếu `id == 0` → trả `\"PUSH_NOTIFY\"`.\n- Nếu `id > 0` và KHÔNG nằm trong `pendingIds` → trả `\"DROP_ORPHAN\"` (phản hồi đến trễ sau timeout, bỏ qua an toàn!).\n- Nếu `id > 0` nằm trong `pendingIds` và `error == null` → trả `\"COMPLETE_OK\"`.\n- Nếu `id > 0` nằm trong `pendingIds` và `error != null` → trả `\"COMPLETE_ERR\"`.\n- Nếu `id < 0` → trả `\"DROP_INVALID\"`.",
    contract: "public static String classifyFrame(long id, String error, Set<Long> pendingIds)",
    constraints: ["pendingIds không bao giờ null trong test tiêu chuẩn, vẫn nên xử lý an toàn nếu null"],
    examples: [{ input: "0, null, Set.of(1L, 2L)", output: "\"PUSH_NOTIFY\"" }, { input: "2, \"Hết tiền\", Set.of(1L, 2L)", output: "\"COMPLETE_ERR\"" }],
    starterCode: `import java.util.*;

public class Solution {
    public static String classifyFrame(long id, String error, Set<Long> pendingIds) {
        // TODO: Phân loại gói tin đến đúng theo luồng nhận của AuctionClient
        return "";
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static String classifyFrame(long id, String error, Set<Long> pendingIds) {
        if (id == 0) return "PUSH_NOTIFY";
        if (id < 0) return "DROP_INVALID";
        if (pendingIds == null || !pendingIds.contains(id)) return "DROP_ORPHAN";
        return error == null ? "COMPLETE_OK" : "COMPLETE_ERR";
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static String classifyFrame(long id, String error, Set<Long> pendingIds) {
        return error == null ? "COMPLETE_OK" : "COMPLETE_ERR";
    }
}`,
    hints: [
      "Xem `AuctionClient.java` dòng 26–30: `if (reply.id() == 0) { onChange.run(); continue; }`.",
      "Nếu `pending.remove(reply.id())` trả `null` (do request đã hết timeout 10s), luồng nhận bỏ qua gói trễ thay vì ném `NullPointerException`!",
      "Chỉ khi `error == null` mới `complete(data)`, khác null thì `completeExceptionally`."
    ],
    guided: {
      prereq: "TCP là luồng byte (stream), không phân ranh giới bản tin — cần dấu xuống dòng `\\n` làm ranh giới khung (framing) và trường `id` để ghép kênh (multiplexing).",
      pseudocode: "id==0 -> PUSH_NOTIFY\nid<0 -> DROP_INVALID\nid not in pending -> DROP_ORPHAN\nerror==null -> COMPLETE_OK else COMPLETE_ERR",
      lineNotes: ["Nhờ có `id`, 1 kết nối TCP duy nhất vừa gửi nhiều lệnh song song vừa nhận push sự kiện thời gian thực từ Server!"]
    },
    tests: [
      tc("Gói push id=0", "0, null, {1,2}", "PUSH_NOTIFY", `assertEq("PUSH_NOTIFY", Solution.classifyFrame(0, null, Set.of(1L, 2L)));`),
      tc("Phản hồi thành công khớp pending", "1, null, {1,2}", "COMPLETE_OK", `assertEq("COMPLETE_OK", Solution.classifyFrame(1, null, Set.of(1L, 2L)));`),
      tc("Phản hồi lỗi nghiệp vụ khớp pending", "2, err, {1,2}", "COMPLETE_ERR", `assertEq("COMPLETE_ERR", Solution.classifyFrame(2, "Thiếu tiền", Set.of(1L, 2L)));`),
      tc("Phản hồi trễ không còn trong pending -> DROP_ORPHAN", "99, null, {1,2}", "DROP_ORPHAN", `assertEq("DROP_ORPHAN", Solution.classifyFrame(99, null, Set.of(1L, 2L)));`, true, "trap"),
      tc("ID âm (ví dụ id=-1 khi JSON request hỏng)", "-1, err, {1}", "DROP_INVALID", `assertEq("DROP_INVALID", Solution.classifyFrame(-1, "Lỗi JSON", Set.of(1L)));`, true, "edge"),
      tc("pendingIds null không ném NPE", "1, null, null", "DROP_ORPHAN", `assertEq("DROP_ORPHAN", Solution.classifyFrame(1, null, null));`, true, "edge")
    ],
    stepExplanation: ["Định tuyến chuẩn 5 tình huống của vòng lặp đọc phản hồi trong `AuctionClient`."],
    commonMistakes: ["Quên xử lý gói đến trễ (`pendingIds` không còn chứa `id`) hoặc nhầm `id == 0` với lỗi."],
    followUp: ["Tại sao trên TCP thuần phải dùng JSON-per-line (`\\n`) mà không đọc thẳng `InputStream.read()` một lần là có đủ 1 gói JSON?"]
  }),

  makeProblem({
    id: "P4-02", title: "Đọc hiểu ReentrantReadWriteLock(true) & revokeOthers() trong AuctionServer",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "reading", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["ReentrantReadWriteLock", "Session Revocation", "Fair Lock"],
    btlLink: "AuctionServer dùng `ReentrantReadWriteLock(true)` (công bằng): chỉ lệnh `password` và `lockAccount` lấy `writeLock()`, mọi lệnh khác lấy `readLock()`.",
    relatedClass: "AuctionServer", relatedMethod: "Peer.run() / revokeOthers()", sourcePath: "src/Server/network/AuctionServer.java", slide: 12,
    description: "Viết 2 hàm phản ánh chính xác cơ chế khóa và thu hồi phiên trong `AuctionServer.java`:\n1) `lockModeFor(String action)`: trả `\"WRITE\"` nếu `action` là `\"password\"` hoặc `\"lockAccount\"`, ngược lại (nếu action hợp lệ khác null/blank) trả `\"READ\"`, nếu null/blank trả `\"INVALID\"`.\n2) `peersToRevoke(List<String> peerEntries, String callerPeerId, String targetUser)`: mỗi phần tử trong `peerEntries` có dạng `\"<peerId>:<userId_or_NONE>\"`. Trả về danh sách các `peerId` (giữ nguyên thứ tự) bị `revokeOthers(targetUser)` đóng socket: tức `peerId != callerPeerId` VÀ `userId.equals(targetUser)`!",
    contract: "lockModeFor(action) -> String & peersToRevoke(peerEntries, callerPeerId, targetUser) -> List<String>",
    constraints: ["Lệnh đang gọi (callerPeerId) KHÔNG tự đóng kết nối của chính mình", "Phiên chưa đăng nhập (NONE) không bị thu hồi"],
    examples: [{ input: "peersToRevoke([\"P1:an\", \"P2:an\", \"P3:binh\", \"P4:NONE\"], \"P1\", \"an\")", output: "[\"P2\"]" }],
    starterCode: `import java.util.*;

public class Solution {
    public static String lockModeFor(String action) {
        // TODO
        return "";
    }
    public static List<String> peersToRevoke(List<String> peerEntries, String callerPeerId, String targetUser) {
        // TODO
        return List.of();
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static String lockModeFor(String action) {
        if (action == null || action.isBlank()) return "INVALID";
        return ("password".equals(action) || "lockAccount".equals(action)) ? "WRITE" : "READ";
    }
    public static List<String> peersToRevoke(List<String> peerEntries, String callerPeerId, String targetUser) {
        List<String> res = new ArrayList<>();
        if (peerEntries == null || targetUser == null) return res;
        for (String entry : peerEntries) {
            String[] parts = entry.split(":", 2);
            if (parts.length < 2) continue;
            String pid = parts[0], uid = parts[1];
            if (!pid.equals(callerPeerId) && targetUser.equals(uid)) {
                res.add(pid);
            }
        }
        return res;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static String lockModeFor(String action) { return "WRITE"; }
    public static List<String> peersToRevoke(List<String> peerEntries, String callerPeerId, String targetUser) {
        return peerEntries;
    }
}`,
    hints: [
      "Xem `AuctionServer.java` dòng 88–89: chỉ `password` và `lockAccount` cần chặn các lệnh khác để thu hồi session nguyên tử.",
      "Trong `revokeOthers()` (dòng 307): `if (peer != this && account != null && account.id().equals(name))`.",
      "Khi người dùng A đổi mật khẩu trên máy P1, P2 (thiết bị cũ của A) bị đá văng, nhưng P1 vẫn đăng nhập bình thường!"
    ],
    guided: {
      prereq: "Vì sao dùng `ReentrantReadWriteLock(true)` với tham số `fair = true`?",
      pseudocode: "WRITE chỉ cho {password, lockAccount}; READ cho mọi lệnh thường (chạy song song!)\nrevokeOthers: loại peer == caller, chọn peer.user == target",
      lineNotes: ["Nếu không đặt `fair = true`, luồng `lockAccount` (writeLock) có thể bị chết đói (starvation) khi nhiều client gửi lệnh `list`/`bid` liên tục!"]
    },
    tests: [
      tc("password và lockAccount lấy WRITE, bid/list/login lấy READ", "lock modes", "WRITE / READ", `assertEq("WRITE", Solution.lockModeFor("password")); assertEq("WRITE", Solution.lockModeFor("lockAccount")); assertEq("READ", Solution.lockModeFor("bid")); assertEq("READ", Solution.lockModeFor("list"));`),
      tc("Đổi mật khẩu trên P1 chỉ đá P2, P3 cùng tài khoản, giữ P1", "self excluded", "[P2, P5]", `assertEq(List.of("P2", "P5"), Solution.peersToRevoke(List.of("P1:an", "P2:an", "P3:binh", "P4:NONE", "P5:an"), "P1", "an"));`),
      tc("Admin (P0) khóa tài khoản an -> đá cả P1 và P2 của an", "admin locks an", "[P1, P2]", `assertEq(List.of("P1", "P2"), Solution.peersToRevoke(List.of("P0:admin", "P1:an", "P2:an"), "P0", "an"));`),
      tc("Action null/blank -> INVALID", "null / blank", "INVALID", `assertEq("INVALID", Solution.lockModeFor(null)); assertEq("INVALID", Solution.lockModeFor("  "));`, true, "edge"),
      tc("Không có phiên nào của targetUser -> danh sách rỗng", "none matching", "[]", `assertEq(List.of(), Solution.peersToRevoke(List.of("P1:an", "P2:NONE"), "P0", "binh"));`, true),
      tc("Phiên có tên user chứa dấu hai chấm (split limit 2)", "split limit 2", "exact match", `assertEq(List.of("P2"), Solution.peersToRevoke(List.of("P1:u:1", "P2:u:1"), "P1", "u:1"));`, true, "edge")
    ],
    stepExplanation: ["Phân tách đúng nhóm lệnh Write vs Read và lọc đúng tập kết nối cần ngắt trong `revokeOthers`."],
    commonMistakes: ["Quên điều kiện `!pid.equals(callerPeerId)` khiến người dùng đổi mật khẩu bị văng luôn khỏi thiết bị hiện tại!"],
    followUp: ["Tại sao lệnh `bid` (có ghi dữ liệu) lại chỉ lấy `readLock()` ở `AuctionServer.sessions`? Ai đảm bảo đồng bộ giữa 2 lệnh `bid` song song?"]
  }),

  makeProblem({
    id: "P4-03", title: "Đọc hiểu PRAGMA SQLite & lọc quyền xem phiên PENDING ở AuctionServer",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "reading", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["SQLite WAL", "Visibility Filter", "Foreign Keys"],
    btlLink: "AuctionStore bật `busy_timeout=5000`, `journal_mode=WAL`, `foreign_keys=ON`; AuctionServer.list ẩn phiên `PENDING` trừ khi là `ADMIN` hoặc chính `seller`.",
    relatedClass: "AuctionStore & AuctionServer", relatedMethod: "AuctionStore() / dispatch(\"list\")", sourcePath: "src/Server/repository/AuctionStore.java", slide: 13,
    description: "Viết `visibleLots(List<LotItem> all, String viewerId, String viewerRole)` trả danh sách các `id` phiên đấu giá (giữ nguyên thứ tự) mà `viewerId` được phép thấy theo `AuctionServer.java` dòng 209–213:\n- Mọi phiên có `status` KHÁC `PENDING` → ai cũng thấy.\n- Phiên có `status == \"PENDING\"` → CHỈ thấy nếu `viewerRole.equals(\"ADMIN\")` HOẶC `viewerId.equals(lot.seller)`!",
    contract: "public static List<String> visibleLots(List<LotItem> all, String viewerId, String viewerRole)",
    constraints: ["Giữ nguyên thứ tự đầu vào", "Seller khác và Bidder KHÔNG được thấy phiên PENDING của người khác"],
    examples: [{ input: "[(L1,PENDING,s1), (L2,RUNNING,s1)], viewer=b1, BIDDER", output: "[\"L2\"]" }],
    starterCode: `import java.util.*;

public class Solution {
    public record LotItem(String id, String status, String seller) {}

    public static List<String> visibleLots(List<LotItem> all, String viewerId, String viewerRole) {
        // TODO
        return List.of();
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record LotItem(String id, String status, String seller) {}

    public static List<String> visibleLots(List<LotItem> all, String viewerId, String viewerRole) {
        List<String> out = new ArrayList<>();
        for (var a : all) {
            if (!"PENDING".equals(a.status()) || "ADMIN".equals(viewerRole) || a.seller().equals(viewerId)) {
                out.add(a.id());
            }
        }
        return out;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record LotItem(String id, String status, String seller) {}
    public static List<String> visibleLots(List<LotItem> all, String viewerId, String viewerRole) {
        return all.stream().map(LotItem::id).toList();
    }
}`,
    hints: [
      "Xem `AuctionServer.java` dòng 210–212: `a.status() != PENDING || user.role() == ADMIN || a.seller().equals(user.id())`.",
      "Phiên `PAUSED`, `OPEN`, `RUNNING`, `FINISHED`, `PAID`, `CANCELED` đều hiển thị cho mọi người.",
      "Giữ nguyên thứ tự gốc của danh sách đầu vào bằng cách duyệt lần lượt và thêm `a.id()` vào `ArrayList`."
    ],
    guided: {
      prereq: "Phân quyền hiển thị dữ liệu ở tầng Server (không để Client tự ẩn vì Client có thể bị sửa!).",
      pseudocode: "filter: status != PENDING || role == ADMIN || seller == viewerId",
      lineNotes: ["Nhớ 3 PRAGMA vàng của SQLite trong `AuctionStore`: `WAL` (đọc ghi đồng thời), `foreign_keys=ON` (mặc định SQLite TẮT nên nếu quên `ON DELETE CASCADE` sẽ không chạy!), `busy_timeout=5000` (tránh lỗi `SQLITE_BUSY`)."]
    },
    tests: [
      tc("Bidder không thấy phiên PENDING của seller", "BIDDER", "[L2, L3]", `var lots = List.of(new Solution.LotItem("L1","PENDING","s1"), new Solution.LotItem("L2","RUNNING","s1"), new Solution.LotItem("L3","PAUSED","s2")); assertEq(List.of("L2","L3"), Solution.visibleLots(lots, "b1", "BIDDER"));`),
      tc("Seller thấy PENDING của CHÍNH MÌNH nhưng không thấy của Seller khác", "SELLER s1", "[L1, L3]", `var lots = List.of(new Solution.LotItem("L1","PENDING","s1"), new Solution.LotItem("L2","PENDING","s2"), new Solution.LotItem("L3","OPEN","s2")); assertEq(List.of("L1","L3"), Solution.visibleLots(lots, "s1", "SELLER"));`),
      tc("Admin thấy toàn bộ kể cả tất cả PENDING", "ADMIN", "[L1, L2, L3]", `var lots = List.of(new Solution.LotItem("L1","PENDING","s1"), new Solution.LotItem("L2","PENDING","s2"), new Solution.LotItem("L3","RUNNING","s1")); assertEq(List.of("L1","L2","L3"), Solution.visibleLots(lots, "adm", "ADMIN"));`),
      tc("Danh sách rỗng -> rỗng", "empty", "[]", `assertEq(List.of(), Solution.visibleLots(List.of(), "b1", "BIDDER"));`, true, "edge"),
      tc("Tất cả đều PENDING với Bidder -> rỗng", "all pending", "[]", `var lots = List.of(new Solution.LotItem("L1","PENDING","s1")); assertEq(List.of(), Solution.visibleLots(lots, "b1", "BIDDER"));`, true),
      tc("Tất cả trạng thái khác PENDING đều hiện", "all other statuses", "all", `var lots = List.of(new Solution.LotItem("A","OPEN","s1"), new Solution.LotItem("B","FINISHED","s1"), new Solution.LotItem("C","PAID","s1"), new Solution.LotItem("D","CANCELED","s1")); assertEq(List.of("A","B","C","D"), Solution.visibleLots(lots, "b1", "BIDDER"));`, true)
    ],
    stepExplanation: ["Lọc chặt trên Server để phiên chờ duyệt không bao giờ lọt xuống Client của người lạ."],
    commonMistakes: ["Cho mọi `SELLER` thấy `PENDING` của nhau thay vì kiểm `a.seller().equals(viewerId)`."],
    followUp: ["Tại sao trong `AuctionStore`, câu lệnh `PRAGMA foreign_keys=ON` phải chạy ở MỖI lần mở kết nối SQLite mới?"]
  }),

  // ==================== 3 FILL ====================
  makeProblem({
    id: "P4-04", title: "Điền code hàng đợi gộp push ArrayBlockingQueue(1) trong notifyPeers()",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "fill", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["ArrayBlockingQueue", "Push Coalescing", "Non-blocking Broadcast"],
    btlLink: "AuctionServer dùng `BlockingQueue<Boolean> changes = new ArrayBlockingQueue<>(1)` và `offer(true)` để 1 client mạng chậm không bao giờ làm treo Server!",
    relatedClass: "AuctionServer", relatedMethod: "notifyPeers() / Peer.changes", sourcePath: "src/Server/network/AuctionServer.java", slide: 12,
    description: "Hoàn thiện lớp `PushBroadcaster` quản lý danh sách `PeerSlot(String id, boolean authenticated, BlockingQueue<Boolean> queue)` (mỗi queue có dung lượng 1):\n- `notifyAllAuthenticated()`: với mọi peer có `authenticated == true`, gọi `peer.queue.offer(true)` (TUYỆT ĐỐI không dùng `put()` gây block!) và trả về số peer thực sự được xếp cờ mới (`offer` trả `true`).\n- `notifyUser(String userId)` (dùng cho hành động `watch` chỉ thông báo đúng các tab của chính người dùng đó): với mọi peer đã xác thực có `peer.userId.equals(userId)`, gọi `offer(true)` và trả về số cờ mới được xếp.",
    contract: "PushBroadcaster: addPeer(peerId, userId), notifyAllAuthenticated(), notifyUser(userId), drainCount(peerId)",
    constraints: ["Gọi notifyAllAuthenticated() 1000 lần liên tiếp khi peer chưa kịp đọc KHÔNG được block và queue của peer chỉ chứa tối đa 1 phần tử!", "Peer chưa đăng nhập (userId == null) không nhận broadcast"],
    examples: [{ input: "notify 100 lần -> peer chỉ cần đọc 1 lần", output: "coalesced thành 1 tín hiệu duy nhất" }],
    starterCode: `import java.util.*;
import java.util.concurrent.*;

public class Solution {
    public static class PushBroadcaster {
        // TODO: Dùng ArrayBlockingQueue<>(1) và offer(true) để gộp tín hiệu không gây block
        public void addPeer(String peerId, String userId) {}
        public int notifyAllAuthenticated() { return 0; }
        public int notifyUser(String userId) { return 0; }
        public int queueSize(String peerId) { return 0; }
        public boolean consumeOne(String peerId) { return false; }
    }
}`,
    referenceCode: `import java.util.*;
import java.util.concurrent.*;

public class Solution {
    public static class PushBroadcaster {
        private static final class Peer {
            final String id;
            final String userId;
            final BlockingQueue<Boolean> changes = new ArrayBlockingQueue<>(1);
            Peer(String id, String userId) { this.id = id; this.userId = userId; }
        }
        private final Map<String, Peer> peers = new LinkedHashMap<>();

        public void addPeer(String peerId, String userId) {
            peers.put(peerId, new Peer(peerId, userId));
        }
        public int notifyAllAuthenticated() {
            int queued = 0;
            for (Peer p : peers.values()) {
                if (p.userId != null && p.changes.offer(true)) queued++;
            }
            return queued;
        }
        public int notifyUser(String userId) {
            int queued = 0;
            if (userId == null) return 0;
            for (Peer p : peers.values()) {
                if (userId.equals(p.userId) && p.changes.offer(true)) queued++;
            }
            return queued;
        }
        public int queueSize(String peerId) {
            Peer p = peers.get(peerId);
            return p == null ? 0 : p.changes.size();
        }
        public boolean consumeOne(String peerId) {
            Peer p = peers.get(peerId);
            return p != null && p.changes.poll() != null;
        }
    }
}`,
    wrongCode: `import java.util.*;
import java.util.concurrent.*;
public class Solution {
    public static class PushBroadcaster {
        private final Map<String, Queue<Boolean>> q = new HashMap<>();
        public void addPeer(String id, String u) { q.put(id, new LinkedList<>()); }
        public int notifyAllAuthenticated() { q.values().forEach(x -> x.add(true)); return q.size(); }
        public int notifyUser(String u) { return 0; }
        public int queueSize(String id) { return q.get(id).size(); }
        public boolean consumeOne(String id) { return q.get(id).poll() != null; }
    }
}`,
    hints: [
      "Mỗi `Peer` giữ `new ArrayBlockingQueue<Boolean>(1)`.",
      "`offer(true)` trả `true` nếu hàng đợi đang rỗng và vừa thêm vào, trả `false` ngay lập tức (không chờ!) nếu đã có sẵn 1 tín hiệu chưa đọc.",
      "Kiểm `p.userId != null` để bỏ qua kết nối mới mở chưa đăng nhập."
    ],
    guided: {
      prereq: "Mẫu thiết kế Signal Coalescing (gộp thông báo bẩn) tránh tình trạng 1 client bị lag làm phình bộ nhớ hoặc block toàn bộ Server.",
      pseudocode: "queue = ArrayBlockingQueue(1)\nnotify: if authenticated -> queue.offer(true)\npush-thread: while queue.take() -> send id=0",
      lineNotes: ["Nếu giảng viên hỏi: 'Gọi `notifyPeers()` 50 lần trong 1 giây, client có nhận 50 gói `changed` không?' -> Đáp: KHÔNG, tối đa chỉ 1 gói chờ trong hàng đợi sức chứa 1!"]
    },
    tests: [
      tc("Gộp 500 lần notify thành đúng 1 tín hiệu không block", "500 notifies", "queueSize==1, first=2, rest=0", `var b = new Solution.PushBroadcaster(); b.addPeer("p1", "an"); b.addPeer("p2", "binh"); b.addPeer("p3", null); assertEq(2, b.notifyAllAuthenticated()); for (int i = 0; i < 500; i++) assertEq(0, b.notifyAllAuthenticated()); assertEq(1, b.queueSize("p1")); assertEq(1, b.queueSize("p2")); assertEq(0, b.queueSize("p3"));`),
      tc("Sau khi peer tiêu thụ (consumeOne), lần notify tiếp theo lại xếp mới", "consume -> notify", "true -> 1", `var b = new Solution.PushBroadcaster(); b.addPeer("p1", "an"); b.notifyAllAuthenticated(); assertTrue(b.consumeOne("p1"), "consumed"); assertEq(0, b.queueSize("p1")); assertEq(1, b.notifyAllAuthenticated());`),
      tc("notifyUser chỉ đánh thức các tab của đúng user đó (watch)", "notifyUser(an)", "p1 & p2 only", `var b = new Solution.PushBroadcaster(); b.addPeer("p1", "an"); b.addPeer("p2", "an"); b.addPeer("p3", "binh"); assertEq(2, b.notifyUser("an")); assertEq(1, b.queueSize("p1")); assertEq(1, b.queueSize("p2")); assertEq(0, b.queueSize("p3"));`),
      tc("Peer chưa đăng nhập (userId=null) không bao giờ nhận push", "unauth ignored", "0", `var b = new Solution.PushBroadcaster(); b.addPeer("g1", null); assertEq(0, b.notifyAllAuthenticated()); assertEq(0, b.notifyUser(null));`, true),
      tc("consumeOne trên hàng đợi rỗng trả false", "empty consume", "false", `var b = new Solution.PushBroadcaster(); b.addPeer("p1", "an"); assertFalse(b.consumeOne("p1"), "empty");`, true, "edge"),
      tc("notifyUser cho user không online trả 0", "offline user", "0", `var b = new Solution.PushBroadcaster(); b.addPeer("p1", "an"); assertEq(0, b.notifyUser("ghost"));`, true)
    ],
    stepExplanation: ["Dùng `ArrayBlockingQueue<>(1)` + `offer(true)` đảm bảo O(1) không block và bộ nhớ hữu hạn cho mỗi client."],
    commonMistakes: ["Dùng `LinkedBlockingQueue<>()` (vô hạn -> tràn RAM khi client treo) hoặc `put(true)` (block luồng `AuctionManager`!)."],
    followUp: ["Tại sao lệnh `watch` trong `AuctionServer.java` chỉ gọi `offer(true)` cho các `Peer` của chính `user.id()`, còn `bid` lại gọi `notifyPeers()` cho tất cả mọi người?"]
  }),

  makeProblem({
    id: "P4-05", title: "Điền code parser nghiêm ngặt number() với BigDecimal.longValueExact()",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "fill", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["BigDecimal", "Strict Parsing", "Input Validation"],
    btlLink: "AuctionServer.number() dùng `BigDecimal.longValueExact()` thay vì `getAsLong()` để từ chối số thập phân như `100.99` (nếu dùng `getAsLong()` Gson sẽ âm thầm cắt thành `100`!).",
    relatedClass: "AuctionServer", relatedMethod: "number() / text() / bool()", sourcePath: "src/Server/network/AuctionServer.java", slide: 12,
    description: "Hoàn thiện `parseStrictLong(Object raw)` mô phỏng chính xác `AuctionServer.number()`:\n- Chỉ chấp nhận `raw` là `Number` (KHÔNG chấp nhận `String` như `\"100\"`, `Boolean`, hay `null`!).\n- Không chấp nhận `Double.isNaN`, `Double.isInfinite`, `Float.isNaN`, `Float.isInfinite`.\n- Chuyển sang `BigDecimal` (bằng `new BigDecimal(raw.toString())` hoặc `BigDecimal.valueOf(...)`) rồi gọi `.longValueExact()`:\n  + Nếu có phần thập phân khác 0 (như `100.5`) hoặc tràn khỏi `[Long.MIN_VALUE, Long.MAX_VALUE]` → ném `IllegalArgumentException(\"Giá trị phải là số nguyên.\")`.\n  + Lưu ý: `100.0` hay `new BigDecimal(\"1e3\")` có phần thập phân bằng 0 và nằm trong `long` -> `.longValueExact()` trả `100L`, `1000L`!",
    contract: "public static long parseStrictLong(Object raw)",
    constraints: ["Từ chối String, Boolean, null, NaN, Infinity, số thập phân có phần lẻ, và số vượt phạm vi long"],
    examples: [{ input: "new BigDecimal(\"100.5\")", output: "throws IllegalArgumentException" }, { input: "new BigDecimal(\"100.0\")", output: "100L" }],
    starterCode: `import java.math.BigDecimal;

public class Solution {
    public static long parseStrictLong(Object raw) {
        // TODO: Chỉ chấp nhận Number hợp lệ và dùng BigDecimal.longValueExact()
        return 0;
    }
}`,
    referenceCode: `import java.math.BigDecimal;

public class Solution {
    public static long parseStrictLong(Object raw) {
        if (!(raw instanceof Number)) {
            throw new IllegalArgumentException("Số tiền hoặc giá trị số không hợp lệ.");
        }
        if (raw instanceof Double d && (d.isNaN() || d.isInfinite())) {
            throw new IllegalArgumentException("Số tiền hoặc giá trị số không hợp lệ.");
        }
        if (raw instanceof Float f && (f.isNaN() || f.isInfinite())) {
            throw new IllegalArgumentException("Số tiền hoặc giá trị số không hợp lệ.");
        }
        try {
            BigDecimal bd = (raw instanceof BigDecimal b) ? b : new BigDecimal(raw.toString());
            return bd.longValueExact();
        } catch (ArithmeticException | NumberFormatException e) {
            throw new IllegalArgumentException("Giá trị phải là số nguyên.");
        }
    }
}`,
    wrongCode: `public class Solution {
    public static long parseStrictLong(Object raw) {
        if (raw instanceof Number n) return n.longValue();
        return Long.parseLong(String.valueOf(raw));
    }
}`,
    hints: [
      "Nếu viết `((Number) raw).longValue()` với `Double.valueOf(100.99)` sẽ âm thầm cắt thành `100` — cực kỳ nguy hiểm trong giao dịch tiền tệ!",
      "Kiểm `!(raw instanceof Number)` trước để chặn `String \"100\"`, `Boolean`, `null`.",
      "`BigDecimal.longValueExact()` tự ném `ArithmeticException` khi có phần thập phân khác 0 HOẶC tràn khỏi kiểu `long`."
    ],
    guided: {
      prereq: "Tại sao `Gson.JsonElement.getAsLong()` không an toàn bằng `getAsBigDecimal().longValueExact()`.",
      pseudocode: "check instanceof Number & finite -> BigDecimal(raw.toString()).longValueExact() -> catch ArithmeticException",
      lineNotes: ["Chi tiết này chứng minh nhóm 8 kiểm soát dữ liệu mạng cực kỹ ở ranh giới TCP/JSON!"]
    },
    tests: [
      tc("Số nguyên Integer / Long / BigDecimal hợp lệ", "42, 999999999999L, 1e3", "exact long", `assertEq(42L, Solution.parseStrictLong(42)); assertEq(999_999_999_999L, Solution.parseStrictLong(999_999_999_999L)); assertEq(1000L, Solution.parseStrictLong(new BigDecimal("1e3")));`),
      tc("Từ chối số thập phân 100.5", "100.5", "throws", `assertThrowsMsg(() -> Solution.parseStrictLong(100.5), "số nguyên"); assertThrowsMsg(() -> Solution.parseStrictLong(new BigDecimal("100.01")), "số nguyên");`),
      tc("Từ chối chuỗi \"100\" và boolean và null", "String / Boolean / null", "throws", `assertThrowsMsg(() -> Solution.parseStrictLong("100"), "không hợp lệ"); assertThrowsMsg(() -> Solution.parseStrictLong(true), "không hợp lệ"); assertThrowsMsg(() -> Solution.parseStrictLong(null), "không hợp lệ");`, false, "trap"),
      tc("Từ chối tràn vượt Long.MAX_VALUE", "Long.MAX_VALUE + 1", "throws", `assertThrowsMsg(() -> Solution.parseStrictLong(BigDecimal.valueOf(Long.MAX_VALUE).add(BigDecimal.ONE)), "số nguyên");`, true, "edge"),
      tc("Từ chối NaN và Infinity", "NaN / Inf", "throws", `assertThrowsMsg(() -> Solution.parseStrictLong(Double.NaN), "không hợp lệ"); assertThrowsMsg(() -> Solution.parseStrictLong(Double.POSITIVE_INFINITY), "không hợp lệ");`, true, "edge"),
      tc("Chấp nhận 100.00 và Long.MIN_VALUE / MAX_VALUE", "exact zero fraction & bounds", "exact", `assertEq(100L, Solution.parseStrictLong(new BigDecimal("100.00"))); assertEq(Long.MAX_VALUE, Solution.parseStrictLong(Long.MAX_VALUE)); assertEq(Long.MIN_VALUE, Solution.parseStrictLong(Long.MIN_VALUE));`, true)
    ],
    stepExplanation: ["Rào chặt kiểu `Number`, loại `NaN`/`Infinity`, rồi ép kiểu chính xác bằng `BigDecimal.longValueExact()`."],
    commonMistakes: ["Dùng `BigDecimal.valueOf(n.doubleValue())` làm mất độ chính xác của các số `long` lớn hơn $2^{53}$! Phải dùng `new BigDecimal(raw.toString())`."],
    followUp: ["Tại sao `BigDecimal.valueOf(((Number) raw).doubleValue())` lại sai với `Long.MAX_VALUE`?"]
  }),

  makeProblem({
    id: "P4-06", title: "Điền code chuẩn hóa giới hạn truy vấn auditLogs() & tin nhắn chat()",
    member: "tu", part: "p4", mandatory: true, priority: "A", category: "fill", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["Query Capping", "Pagination", "SQLite"],
    btlLink: "AuctionStore.auditLogs(limit) kẹp `limit` vào `[1, 500]` tránh OOM khi gọi `limit = Integer.MAX_VALUE`; `chat()` lấy 200 tin mới nhất rồi đảo lại theo thứ tự thời gian tăng dần.",
    relatedClass: "AuctionStore", relatedMethod: "auditLogs(int) / chat(String)", sourcePath: "src/Server/repository/AuctionStore.java", slide: 13,
    description: "Hoàn thiện 2 hàm:\n1) `latestAudits(List<String> chronologicalLogs, int requestedLimit)`: kẹp `capped = Math.max(1, Math.min(requestedLimit, 500))`, trả về tối đa `capped` phần tử MỚI NHẤT theo thứ tự MỚI -> CŨ (`ORDER BY id DESC LIMIT ?`).\n2) `recentChatAscending(List<String> chronologicalMessages, int maxCount)`: lấy tối đa `maxCount` (mặc định tối thiểu 1) tin nhắn MỚI NHẤT nhưng trả về theo thứ tự CŨ -> MỚI (giống truy vấn lồng trong `AuctionStore.chat()` dòng 166–168!).",
    contract: "latestAudits(logs, limit) -> List<String> & recentChatAscending(msgs, maxCount) -> List<String>",
    constraints: ["Không làm thay đổi danh sách đầu vào", "requestedLimit có thể âm, 0, hoặc 1_000_000"],
    examples: [{ input: "latestAudits([A,B,C,D], 2)", output: "[D, C]" }, { input: "recentChatAscending([M1,M2,M3,M4], 2)", output: "[M3, M4]" }],
    starterCode: `import java.util.*;

public class Solution {
    public static List<String> latestAudits(List<String> chronologicalLogs, int requestedLimit) {
        // TODO
        return List.of();
    }
    public static List<String> recentChatAscending(List<String> chronologicalMessages, int maxCount) {
        // TODO
        return List.of();
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static List<String> latestAudits(List<String> chronologicalLogs, int requestedLimit) {
        int capped = Math.max(1, Math.min(requestedLimit, 500));
        List<String> out = new ArrayList<>();
        int n = chronologicalLogs.size();
        for (int i = n - 1; i >= Math.max(0, n - capped); i--) {
            out.add(chronologicalLogs.get(i));
        }
        return out;
    }
    public static List<String> recentChatAscending(List<String> chronologicalMessages, int maxCount) {
        int capped = Math.max(1, maxCount);
        int n = chronologicalMessages.size();
        int from = Math.max(0, n - capped);
        return List.copyOf(chronologicalMessages.subList(from, n));
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static List<String> latestAudits(List<String> logs, int limit) { return logs.subList(0, Math.min(limit, logs.size())); }
    public static List<String> recentChatAscending(List<String> msgs, int maxCount) { return msgs; }
}`,
    hints: [
      "Kẹp `requestedLimit` trong `latestAudits` bằng `Math.max(1, Math.min(requestedLimit, 500))`.",
      "Trong `latestAudits`: duyệt ngược từ `n - 1` lùi tối đa `capped` phần tử.",
      "Trong `recentChatAscending`: lấy `subList(Math.max(0, n - capped), n)` và copy ra bản mới `List.copyOf(...)`."
    ],
    guided: {
      prereq: "Bảo vệ tài nguyên bộ nhớ truy vấn (query bounding) và thứ tự hiển thị nhật ký vs phòng chat.",
      pseudocode: "audits: cap [1..500], lấy cuối -> đầu\nchat: cap >= 1, lấy đoạn cuối giữ nguyên thứ tự tăng dần",
      lineNotes: ["Nhật ký kiểm toán hiển thị sự kiện mới nhất ở trên cùng (DESC), còn phòng chat hiển thị tin mới nhất ở dưới cùng (ASC)!"]
    },
    tests: [
      tc("latestAudits trả mới -> cũ", "[A,B,C,D], 2", "[D,C]", `assertEq(List.of("D","C"), Solution.latestAudits(List.of("A","B","C","D"), 2));`),
      tc("latestAudits kẹp limit <= 0 thành 1 và > 500 thành 500", "limit=-5 & 9999", "1 & 500", `var big = new ArrayList<String>(); for (int i = 1; i <= 600; i++) big.add("E" + i); assertEq(List.of("E600"), Solution.latestAudits(big, -5)); var r = Solution.latestAudits(big, 9999); assertEq(500, r.size()); assertEq("E600", r.get(0)); assertEq("E101", r.get(499));`),
      tc("recentChatAscending lấy 2 tin mới nhất theo thứ tự cũ -> mới", "[M1,M2,M3,M4], 2", "[M3,M4]", `assertEq(List.of("M3","M4"), Solution.recentChatAscending(List.of("M1","M2","M3","M4"), 2));`),
      tc("Danh sách nhỏ hơn limit -> lấy hết đúng chiều", "size < limit", "all", `assertEq(List.of("B","A"), Solution.latestAudits(List.of("A","B"), 50)); assertEq(List.of("A","B"), Solution.recentChatAscending(List.of("A","B"), 50));`, true),
      tc("Danh sách rỗng -> rỗng", "empty", "[]", `assertEq(List.of(), Solution.latestAudits(List.of(), 10)); assertEq(List.of(), Solution.recentChatAscending(List.of(), 10));`, true, "edge"),
      tc("Không sửa đổi đầu vào", "immutability", "unchanged", `var src = new ArrayList<>(List.of("1","2","3")); Solution.latestAudits(src, 2); assertEq(List.of("1","2","3"), src);`, true)
    ],
    stepExplanation: ["Kẹp ngưỡng truy vấn an toàn và đảm bảo đúng chiều sắp xếp DESC (audit) vs ASC (chat)."],
    commonMistakes: ["Dùng `Collections.reverse(chronologicalLogs)` làm đảo luôn danh sách gốc của người gọi!"],
    followUp: ["Trong `AuctionStore.chat()`, tại sao không viết thẳng `SELECT ... ORDER BY id ASC LIMIT 200`?"]
  }),

  // ==================== 3 DEBUG ====================
  makeProblem({
    id: "P4-07", title: "Sửa lỗi trộn khung JSON khi 2 luồng cùng gọi Wire.send()",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "debug", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Thread-Safe I/O", "synchronized(writer)", "Framing Corruption"],
    btlLink: "Trên AuctionServer, luồng chính (gửi Reply) và luồng push ảo (gửi id=0) CÙNG ghi vào một `BufferedWriter` — thiếu `synchronized (writer)` sẽ làm 2 dòng JSON dính/trộn vào nhau!",
    relatedClass: "Wire", relatedMethod: "send(BufferedWriter, Object)", sourcePath: "src/Shared/protocol/Wire.java", slide: 12,
    description: "Hàm `sendLine(Writer out, String payload)` bên dưới viết từng phần (`\"{\"`, `payload`, `\"}\"`, `\"\\n\"`) mà KHÔNG đồng bộ trên `out`. Khi nhiều luồng đồng thời gửi gói tin, đầu ra bị trộn nát (ví dụ `{{msg1msg2}}\\n\\n`)!\nHãy sửa `sendLine` (và chuẩn hóa không để `payload` chứa ký tự `\\n`/`\\r` phá khung) để mọi dòng ghi vào `out` đều nguyên vẹn tuyệt đối `{payload}` dưới tải 16 luồng đồng thời!",
    contract: "public static void sendLine(Writer out, String payload) throws IOException",
    constraints: ["Đồng bộ hóa trên chính đối tượng `out` (`synchronized (out)`) kèm `out.flush()`", "Thay `\\r`/`\\n` trong payload bằng khoảng trắng nếu có để bảo toàn 1 gói = 1 dòng"],
    examples: [{ input: "16 luồng x 30 dòng ghi vào cùng StringWriter", output: "Đúng 480 dòng hoàn chỉnh dạng {T...}" }],
    starterCode: String.raw`import java.io.*;

public class Solution {
    // BUG: Không đồng bộ trên writer -> 2 luồng ghi đan xen làm hỏng khung JSON-per-line!
    public static void sendLine(Writer out, String payload) throws IOException {
        out.write("{");
        Thread.yield();
        out.write(payload);
        Thread.yield();
        out.write("}");
        out.write("\n");
        out.flush();
    }
}`,
    referenceCode: String.raw`import java.io.*;

public class Solution {
    public static void sendLine(Writer out, String payload) throws IOException {
        String safe = payload == null ? "" : payload.replace("\r", " ").replace("\n", " ");
        String frame = "{" + safe + "}\n";
        synchronized (out) {
            out.write(frame);
            out.flush();
        }
    }
}`,
    wrongCode: String.raw`import java.io.*;
public class Solution {
    public static void sendLine(Writer out, String payload) throws IOException {
        out.write("{");
        Thread.yield();
        out.write(payload);
        Thread.yield();
        out.write("}\n");
        out.flush();
    }
}`,
    hints: [
      "Ghép chuỗi khung `frame` NGOÀI khối `synchronized` (giống `Wire.java` dòng 26: serialize JSON trước, rồi mới vào `synchronized(writer)` để giữ khóa ngắn nhất!).",
      "Trong `synchronized (out)`, ghi trọn khung rồi gọi `out.flush()`.",
      "Loại bỏ `\\r` và `\\n` khỏi `payload` để bảo toàn bất biến 1 khung = 1 dòng."
    ],
    guided: {
      prereq: "Tại sao `BufferedWriter` chỉ đồng bộ TỪNG lời gọi `write()` riêng lẻ chứ KHÔNG đồng bộ nhóm 3 lệnh `write + newLine + flush`!",
      pseudocode: "prepare frame outside lock\nsynchronized (out) { out.write(frame); out.flush(); }",
      lineNotes: ["Trong `Wire.java` dòng 26–27: `String line = JSON.toJson(message); synchronized (writer) { writer.write(line); writer.newLine(); writer.flush(); }` — serialize ngoài lock để giảm tranh chấp khóa!"]
    },
    tests: [
      tc("Ghi 1 dòng chuẩn", "\"id\":1", "{\"id\":1}\\n", `var sw = new StringWriter(); Solution.sendLine(sw, "\\"id\\":1"); assertEq("{\\"id\\":1}\\n", sw.toString());`),
      tc("Ghi nhiều dòng tuần tự", "2 frames", "2 lines", `var sw = new StringWriter(); Solution.sendLine(sw, "a"); Solution.sendLine(sw, "b"); assertEq("{a}\\n{b}\\n", sw.toString());`),
      tc("Payload chứa \\n hoặc \\r không được phá vỡ 1 dòng", "line break sanitized", "1 line only", `var sw = new StringWriter(); Solution.sendLine(sw, "a\\nb\\rc"); String[] lines = sw.toString().split("\\n"); assertEq(1, lines.length); assertTrue(lines[0].startsWith("{") && lines[0].endsWith("}"), "intact frame");`),
      tc("Stress test 16 luồng x 30 khung -> ĐÚNG 480 dòng nguyên vẹn không trộn!", "16 threads x 30 frames", "480 intact frames", `var sw = new StringWriter(); var latch = new CountDownLatch(1); List<Thread> ts = new ArrayList<>(); for (int i = 0; i < 16; i++) { final int tid = i; Thread t = new Thread(() -> { try { latch.await(); for (int k = 0; k < 30; k++) Solution.sendLine(sw, "T" + tid + "_" + k); } catch (Exception e) { throw new RuntimeException(e); } }); ts.add(t); t.start(); } latch.countDown(); for (Thread t : ts) t.join(); String[] lines = sw.toString().split("\\n"); assertEq(480, lines.length); for (String ln : lines) assertTrue(ln.matches("^\\\\{T\\\\d+_\\\\d+\\\\}$"), "corrupted frame: " + ln);`, true, "trap"),
      tc("Payload null an toàn -> {}", "null", "{}\\n", `var sw = new StringWriter(); Solution.sendLine(sw, null); assertEq("{}\\n", sw.toString());`, true, "edge"),
      tc("2 Writer độc lập không khóa lẫn nhau", "2 writers", "both intact", `var w1 = new StringWriter(); var w2 = new StringWriter(); Solution.sendLine(w1, "x"); Solution.sendLine(w2, "y"); assertEq("{x}\\n", w1.toString()); assertEq("{y}\\n", w2.toString());`, true)
    ],
    stepExplanation: ["Serialize khung bên ngoài và bao `write + flush` trong `synchronized (out)`."],
    commonMistakes: ["Nghĩ rằng `BufferedWriter` đã có `synchronized` bên trong nên an toàn — thực tế 2 luồng vẫn xen ngang giữa `write(line)` và `newLine()`!"],
    followUp: ["Tại sao `Wire.send()` lại đặt `JSON.toJson(message)` ở NGOÀI khối `synchronized (writer)`?"]
  }),

  makeProblem({
    id: "P4-08", title: "Sửa lỗi Memory Leak & treo Future trong AuctionClient.call()",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "debug", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["CompletableFuture", "Memory Leak", "Disconnect Cleanup"],
    btlLink: "AuctionClient.call() luôn có `finally { pending.remove(id); }` để dọn rác khi timeout/lỗi gửi, và luồng đọc luôn fail toàn bộ `pending` khi mất kết nối TCP!",
    relatedClass: "AuctionClient", relatedMethod: "call() / disconnect finally", sourcePath: "src/Client/network/AuctionClient.java", slide: 12,
    description: "Lớp `BuggyClient` dưới đây có 3 lỗi nghiêm trọng:\n1) Khi gửi gặp lỗi hoặc `future.get(...)` bị `TimeoutException`, KHÔNG xóa `id` khỏi `pending` -> rò rỉ bộ nhớ vĩnh viễn!\n2) Khi `simulateDisconnect()` xảy ra, KHÔNG `completeExceptionally` các `CompletableFuture` đang chờ -> luồng gọi bị treo cứng tới hết timeout!\n3) Đưa `pending.put(id, future)` SAU khi gọi `transport.send(...)` -> nếu server trả lời siêu nhanh trước dòng `put`, phản hồi bị rớt mất!\nHãy sửa triệt để cả 3 lỗi.",
    contract: "BuggyClient: call(action, timeoutMs), onReply(id, value, error), simulateDisconnect(), pendingSize()",
    constraints: ["Phải put vào pending TRƯỚC khi gửi!", "Luôn remove khỏi pending trong finally", "simulateDisconnect phải fail ngay mọi pending future với IOException"],
    examples: [{ input: "timeout -> pendingSize() == 0; disconnect -> pending future kết thúc ngay lập tức", output: "0 leak, 0 hang" }],
    starterCode: `import java.io.IOException;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.BiConsumer;

public class Solution {
    public static class BuggyClient {
        private final ConcurrentMap<Long, CompletableFuture<String>> pending = new ConcurrentHashMap<>();
        private final AtomicLong next = new AtomicLong();
        private final BiConsumer<Long, String> sender;

        public BuggyClient(BiConsumer<Long, String> sender) { this.sender = sender; }

        // BUGS: put sau send, thiếu finally remove, thiếu fail-all khi disconnect!
        public String call(String action, long timeoutMs) throws Exception {
            long id = next.incrementAndGet();
            var future = new CompletableFuture<String>();
            sender.accept(id, action);
            pending.put(id, future);
            return future.get(timeoutMs, TimeUnit.MILLISECONDS);
        }

        public void onReply(long id, String value, String error) {
            var f = pending.remove(id);
            if (f == null) return;
            if (error == null) f.complete(value);
            else f.completeExceptionally(new IllegalArgumentException(error));
        }

        public void simulateDisconnect() {
            // BUG: Quên đánh thức và fail các future đang chờ!
        }

        public int pendingSize() { return pending.size(); }
    }
}`,
    referenceCode: `import java.io.IOException;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.BiConsumer;

public class Solution {
    public static class BuggyClient {
        private final ConcurrentMap<Long, CompletableFuture<String>> pending = new ConcurrentHashMap<>();
        private final AtomicLong next = new AtomicLong();
        private final BiConsumer<Long, String> sender;

        public BuggyClient(BiConsumer<Long, String> sender) { this.sender = sender; }

        public String call(String action, long timeoutMs) throws Exception {
            long id = next.incrementAndGet();
            var future = new CompletableFuture<String>();
            pending.put(id, future);
            try {
                sender.accept(id, action);
                return future.get(timeoutMs, TimeUnit.MILLISECONDS);
            } catch (ExecutionException e) {
                if (e.getCause() instanceof Exception cause) throw cause;
                throw e;
            } finally {
                pending.remove(id);
            }
        }

        public void onReply(long id, String value, String error) {
            var f = pending.remove(id);
            if (f == null) return;
            if (error == null) f.complete(value);
            else f.completeExceptionally(new IllegalArgumentException(error));
        }

        public void simulateDisconnect() {
            pending.values().forEach(f -> f.completeExceptionally(new IOException("Mất kết nối máy chủ.")));
            pending.clear();
        }

        public int pendingSize() { return pending.size(); }
    }
}`,
    wrongCode: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.BiConsumer;
public class Solution {
    public static class BuggyClient {
        private final ConcurrentMap<Long, CompletableFuture<String>> pending = new ConcurrentHashMap<>();
        private final AtomicLong next = new AtomicLong();
        private final BiConsumer<Long, String> sender;
        public BuggyClient(BiConsumer<Long, String> sender) { this.sender = sender; }
        public String call(String action, long timeoutMs) throws Exception {
            long id = next.incrementAndGet();
            var f = new CompletableFuture<String>();
            sender.accept(id, action);
            pending.put(id, f);
            return f.get(timeoutMs, TimeUnit.MILLISECONDS);
        }
        public void onReply(long id, String v, String e) { var f = pending.remove(id); if (f != null) f.complete(v); }
        public void simulateDisconnect() {}
        public int pendingSize() { return pending.size(); }
    }
}`,
    hints: [
      "Luôn gọi `pending.put(id, future)` TRƯỚC `sender.accept(id, action)` để nếu `sender` kích hoạt `onReply` ngay lập tức (synchronous / ultra-fast loopback), `pending` đã có sẵn!",
      "Unwrap `ExecutionException` giống `AuctionClient.java` dòng 47–49 để người gọi nhận đúng `IllegalArgumentException` hoặc `IOException`.",
      "Đặt `pending.remove(id)` trong khối `finally` và fail toàn bộ `pending.values()` bằng `IOException` trong `simulateDisconnect()`."
    ],
    guided: {
      prereq: "Vòng đời bất đồng bộ của `CompletableFuture` trong giao tiếp RPC qua 1 socket dùng chung.",
      pseudocode: "pending.put(id, f) -> try { send; f.get(timeout) } catch ExecutionException unwrap -> finally { pending.remove(id) }\ndisconnect: fail all with IOException",
      lineNotes: ["Câu hỏi cực hay từ giảng viên: 'Đảo thứ tự `Wire.send()` lên trước `pending.put(id, future)` có sao không?' -> Sẽ bị race condition mất gói phản hồi!"]
    },
    tests: [
      tc("Phản hồi đồng bộ tức thì ngay bên trong sender không bị mất!", "inline reply during send", "\"OK\"", `Solution.BuggyClient[] ref = new Solution.BuggyClient[1]; ref[0] = new Solution.BuggyClient((id, act) -> ref[0].onReply(id, "OK:" + act, null)); assertEq("OK:ping", ref[0].call("ping", 500)); assertEq(0, ref[0].pendingSize());`, false, "trap"),
      tc("Timeout tự dọn pending -> không leak bộ nhớ", "timeout cleanup", "pendingSize==0", `var c = new Solution.BuggyClient((id, act) -> {}); assertThrowsType(() -> { try { c.call("slow", 60); } catch (Exception e) { throw new RuntimeException(e); } }, RuntimeException.class); assertEq(0, c.pendingSize());`),
      tc("Lỗi khi đang send vẫn dọn pending", "sender throws", "pendingSize==0", `var c = new Solution.BuggyClient((id, act) -> { throw new IllegalStateException("broken pipe"); }); assertThrowsType(() -> { try { c.call("x", 500); } catch (Exception e) { throw (RuntimeException) e; } }, IllegalStateException.class); assertEq(0, c.pendingSize());`),
      tc("Mất kết nối (simulateDisconnect) đánh thức & ném IOException ngay lập tức (<200ms thay vì đợi 5000ms)!", "fast fail on disconnect", "IOException fast", `var c = new Solution.BuggyClient((id, act) -> {}); long t0 = System.nanoTime(); Thread killer = new Thread(() -> { try { Thread.sleep(50); c.simulateDisconnect(); } catch (Exception ignored) {} }); killer.start(); boolean gotIo = false; try { c.call("hang", 5000); } catch (IOException ex) { gotIo = true; } killer.join(); long ms = (System.nanoTime() - t0) / 1_000_000L; assertTrue(gotIo, "must throw IOException"); assertTrue(ms < 1000, "must fail fast, took " + ms); assertEq(0, c.pendingSize());`, true, "trap"),
      tc("Lỗi nghiệp vụ từ Server được unwrap thành IllegalArgumentException", "error unwrap", "IllegalArgumentException", `Solution.BuggyClient[] ref = new Solution.BuggyClient[1]; ref[0] = new Solution.BuggyClient((id, act) -> ref[0].onReply(id, null, "Thiếu tiền")); boolean ok = false; try { ref[0].call("bid", 500); } catch (IllegalArgumentException ex) { ok = ex.getMessage().contains("Thiếu tiền"); } assertTrue(ok, "unwrapped");`, true),
      tc("onReply với id không tồn tại không ném NPE", "orphan reply", "safe", `var c = new Solution.BuggyClient((id, act) -> {}); c.onReply(999, "late", null); assertEq(0, c.pendingSize());`, true, "edge")
    ],
    stepExplanation: ["Đăng ký `pending` trước khi gửi, dọn trong `finally`, unwrap `ExecutionException` và fail-all khi ngắt kết nối."],
    commonMistakes: ["Để `pending.put` sau `send` hoặc không unwrap `ExecutionException`."],
    followUp: ["Tại sao luồng đọc trong `AuctionClient` dùng Virtual Thread (`Thread.startVirtualThread`) thay vì nền tảng thread truyền thống?"]
  }),

  makeProblem({
    id: "P4-09", title: "Sửa lỗi mất tính nguyên tử (ACID rollback) trong AuctionStore.pay()",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "debug", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["ACID Transaction", "Rollback", "Math.addExact"],
    btlLink: "AuctionStore.pay() trừ ví người mua, cộng ví người bán và đổi trạng thái PAID trong CÙNG 1 transaction SQLite; lỗi ở bất kỳ bước nào đều phải rollback toàn bộ!",
    relatedClass: "AuctionStore", relatedMethod: "pay(Auction)", sourcePath: "src/Server/repository/AuctionStore.java", slide: 13,
    description: "Lớp `MiniTxPay` dưới đây mô phỏng `AuctionStore.pay()` nhưng bị 2 lỗi nghiêm trọng:\n1) Trừ tiền người mua trước, sau đó nếu cộng tiền người bán bị tràn `Long.MAX_VALUE` hoặc ghi trạng thái `PAID` ném lỗi thì tiền người mua đã mất mà phiên vẫn `FINISHED`!\n2) Không chặn thanh toán trùng cùng `lotId` (khóa `ref = \"sale/\" + lotId`).\nHãy sửa `pay(lotId, buyer, seller, price, failOnSaveLot)` để toàn bộ 3 bước đều nguyên tử (tất cả cùng thành công hoặc giữ nguyên 100% trạng thái cũ khi có bất kỳ lỗi nào) và kiểm `Math.addExact(sellerBal, price)`!",
    contract: "MiniTxPay: pay(lotId, buyer, seller, price, failOnSaveLot), balance(user), status(lotId)",
    constraints: ["Nếu failOnSaveLot == true hoặc seller tràn long hoặc trùng ref -> rollback sạch ví buyer, ví seller, ledger và trạng thái lot!", "Ném RuntimeException/ArithmeticException khi thất bại"],
    examples: [{ input: "buyer=500, seller=Long.MAX_VALUE-10, price=100", output: "Ném ArithmeticException, buyer vẫn còn nguyên 500, lot vẫn FINISHED!" }],
    starterCode: `import java.util.*;

public class Solution {
    public static class MiniTxPay {
        private final Map<String, Long> balances = new HashMap<>();
        private final Map<String, String> lotStatus = new HashMap<>();
        private final Set<String> refs = new HashSet<>();

        public MiniTxPay(Map<String, Long> initBal, Map<String, String> initLots) {
            balances.putAll(initBal);
            lotStatus.putAll(initLots);
        }
        public long balance(String u) { return balances.getOrDefault(u, 0L); }
        public String status(String lotId) { return lotStatus.get(lotId); }

        // BUG: Không kiểm tràn, không kiểm trùng ref, không rollback khi bước cuối lỗi!
        public void pay(String lotId, String buyer, String seller, long price, boolean failOnSaveLot) {
            balances.put(buyer, balance(buyer) - price);
            balances.put(seller, balance(seller) + price);
            if (failOnSaveLot) throw new IllegalStateException("DB IO error");
            lotStatus.put(lotId, "PAID");
        }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static class MiniTxPay {
        private final Map<String, Long> balances = new HashMap<>();
        private final Map<String, String> lotStatus = new HashMap<>();
        private final Set<String> refs = new HashSet<>();

        public MiniTxPay(Map<String, Long> initBal, Map<String, String> initLots) {
            balances.putAll(initBal);
            lotStatus.putAll(initLots);
        }
        public long balance(String u) { return balances.getOrDefault(u, 0L); }
        public String status(String lotId) { return lotStatus.get(lotId); }

        public void pay(String lotId, String buyer, String seller, long price, boolean failOnSaveLot) {
            String buyerRef = buyer + "|sale/" + lotId;
            String sellerRef = seller + "|sale/" + lotId;
            // Snapshot for atomic rollback
            long oldBuyer = balance(buyer);
            long oldSeller = balance(seller);
            String oldStatus = lotStatus.get(lotId);
            boolean addedBuyerRef = false, addedSellerRef = false;
            try {
                if (price <= 0) throw new IllegalArgumentException("Giá không hợp lệ.");
                if (oldBuyer < price) throw new IllegalArgumentException("Số dư không đủ.");
                long nextSeller = Math.addExact(oldSeller, price);
                if (!refs.add(buyerRef)) throw new IllegalStateException("Giao dịch đã tồn tại.");
                addedBuyerRef = true;
                if (!refs.add(sellerRef)) throw new IllegalStateException("Giao dịch đã tồn tại.");
                addedSellerRef = true;
                balances.put(buyer, oldBuyer - price);
                balances.put(seller, nextSeller);
                if (failOnSaveLot) throw new IllegalStateException("DB IO error");
                lotStatus.put(lotId, "PAID");
            } catch (RuntimeException ex) {
                balances.put(buyer, oldBuyer);
                balances.put(seller, oldSeller);
                if (oldStatus == null) lotStatus.remove(lotId); else lotStatus.put(lotId, oldStatus);
                if (addedBuyerRef) refs.remove(buyerRef);
                if (addedSellerRef) refs.remove(sellerRef);
                throw ex;
            }
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static class MiniTxPay {
        private final Map<String, Long> balances = new HashMap<>();
        private final Map<String, String> lotStatus = new HashMap<>();
        public MiniTxPay(Map<String, Long> b, Map<String, String> l) { balances.putAll(b); lotStatus.putAll(l); }
        public long balance(String u) { return balances.getOrDefault(u, 0L); }
        public String status(String id) { return lotStatus.get(id); }
        public void pay(String id, String b, String s, long p, boolean fail) {
            balances.put(b, balance(b) - p);
            balances.put(s, balance(s) + p);
            if (fail) throw new IllegalStateException("fail");
            lotStatus.put(id, "PAID");
        }
    }
}`,
    hints: [
      "Lưu snapshot trạng thái cũ (`oldBuyer`, `oldSeller`, `oldStatus`) trước khi thay đổi, và khôi phục toàn bộ trong khối `catch`!",
      "Kiểm `Math.addExact(oldSeller, price)` để tránh tràn số `long` phía người bán (giống `AuctionStore.java` dòng 106).",
      "Dùng khóa duy nhất `owner + \"|sale/\" + lotId` (tương ứng `PRIMARY KEY(owner, ref)`) chống thanh toán 2 lần cùng 1 phiên."
    ],
    guided: {
      prereq: "Tính nguyên tử (Atomicity) trong ACID: tất cả các thao tác tài chính phải cùng thành công hoặc cùng hoàn tác.",
      pseudocode: "begin(snapshot) -> validate & Math.addExact -> insert refs & update balances -> save lot -> commit | catch -> rollback snapshot",
      lineNotes: ["Trong SQLite thật (`AuctionStore.java` dòng 104–112): `db.setAutoCommit(false); try { ... db.commit(); } catch { db.rollback(); throw ex; } finally { db.setAutoCommit(true); }`."]
    },
    tests: [
      tc("Thanh toán thành công: trừ buyer, cộng seller, lot PAID", "normal pay", "buyer=300, seller=200, PAID", `var tx = new Solution.MiniTxPay(Map.of("b",500L,"s",0L), Map.of("L1","FINISHED")); tx.pay("L1","b","s",200,false); assertEq(300L, tx.balance("b")); assertEq(200L, tx.balance("s")); assertEq("PAID", tx.status("L1"));`),
      tc("Lỗi khi lưu trạng thái lot -> rollback nguyên vẹn ví buyer & seller!", "failOnSaveLot=true", "buyer=500, seller=0, FINISHED", `var tx = new Solution.MiniTxPay(Map.of("b",500L,"s",0L), Map.of("L1","FINISHED")); assertThrowsType(() -> tx.pay("L1","b","s",200,true), IllegalStateException.class); assertEq(500L, tx.balance("b")); assertEq(0L, tx.balance("s")); assertEq("FINISHED", tx.status("L1"));`, false, "trap"),
      tc("Sau khi lỗi rollback, có thể thanh toán lại thành công (ref cũng đã được rollback!)", "retry after rollback", "PAID", `var tx = new Solution.MiniTxPay(Map.of("b",500L,"s",0L), Map.of("L1","FINISHED")); try { tx.pay("L1","b","s",200,true); } catch (Exception ignored) {} tx.pay("L1","b","s",200,false); assertEq("PAID", tx.status("L1")); assertEq(300L, tx.balance("b"));`, true, "trap"),
      tc("Tràn long ví seller -> ném ArithmeticException & buyer không mất tiền!", "seller overflow", "ArithmeticException + rollback", `var tx = new Solution.MiniTxPay(Map.of("b",500L,"s",Long.MAX_VALUE - 50), Map.of("L1","FINISHED")); assertThrowsType(() -> tx.pay("L1","b","s",100,false), ArithmeticException.class); assertEq(500L, tx.balance("b")); assertEq("FINISHED", tx.status("L1"));`, true, "edge"),
      tc("Chặn thanh toán lặp lại lần 2 cùng lotId", "double pay", "throws & unchanged", `var tx = new Solution.MiniTxPay(Map.of("b",500L,"s",0L), Map.of("L1","FINISHED")); tx.pay("L1","b","s",200,false); assertThrowsMsg(() -> tx.pay("L1","b","s",200,false), "tồn tại"); assertEq(300L, tx.balance("b"));`, true),
      tc("Buyer không đủ tiền bị chặn", "insufficient", "throws", `var tx = new Solution.MiniTxPay(Map.of("b",100L,"s",0L), Map.of("L1","FINISHED")); assertThrowsMsg(() -> tx.pay("L1","b","s",200,false), "không đủ");`, true)
    ],
    stepExplanation: ["Bọc toàn bộ 3 bước tài chính trong cơ chế snapshot/rollback + `Math.addExact` + khóa ref duy nhất."],
    commonMistakes: ["Quên rollback `refs` khi `failOnSaveLot == true`, khiến lần thử thanh toán lại bị báo nhầm là trùng giao dịch!"],
    followUp: ["Tại sao trong `AuctionStore.pay()` luôn có khối `finally { db.setAutoCommit(true); }`? Nếu quên dòng đó thì chuyện gì xảy ra với các truy vấn SQLite sau?"]
  }),

  // ==================== 4 IMPLEMENT ====================
  makeProblem({
    id: "P4-10", title: "Tự viết bộ đóng khung & giải mã Wire (JSON-per-line UTF-8)",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "implement", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Wire Protocol", "UTF-8 Streams", "Escaping"],
    btlLink: "Wire.java chịu trách nhiệm mã hóa/giải mã thông điệp qua Socket bằng `StandardCharsets.UTF_8` bất kể locale Windows là gì.",
    relatedClass: "Wire", relatedMethod: "send() / reader() / writer()", sourcePath: "src/Shared/protocol/Wire.java", slide: 12,
    description: "Viết lớp `MiniWire` hỗ trợ mã hóa & giải mã khung `Request(long id, String action, String body)` theo định dạng 1 dòng UTF-8:\n- `encode(long id, String action, String body)`: thoát ký tự đặc biệt trong `body` (`\\` -> `\\\\`, `\\n` -> `\\n`, `\\r` -> `\\r`, `|` -> `\\p`) rồi trả về `id + \"|\" + action + \"|\" + escapedBody` (KHÔNG chứa ký tự xuống dòng thật!).\n- `decode(String line)`: giải mã ngược lại thành `Packet(long id, String action, String body)` (ném `IllegalArgumentException` nếu dòng không đủ 3 phần hoặc `id` không phải số nguyên).\n- `roundTripStream(List<Packet> packets)`: ghi toàn bộ packets sang `ByteArrayOutputStream` dạng UTF-8 (mỗi gói 1 dòng `\\n`) rồi đọc lại bằng `BufferedReader(UTF_8)` trả `List<Packet>` khớp 100% kể cả tiếng Việt có dấu và `\\n` bên trong `body`!",
    contract: "MiniWire.encode / decode / roundTripStream",
    constraints: ["Bảo toàn 100% ký tự tiếng Việt UTF-8, dấu `|`, dấu `\\`, và ký tự xuống dòng `\\n` bên trong body"],
    examples: [{ input: "Packet(7, \"sendChat\", \"Chào bạn\\nGiá | 500k\")", output: "Đúng 1 dòng duy nhất trên wire và decode khôi phục nguyên vẹn" }],
    starterCode: `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Solution {
    public record Packet(long id, String action, String body) {}

    public static class MiniWire {
        public static String encode(long id, String action, String body) {
            // TODO
            return "";
        }
        public static Packet decode(String line) {
            // TODO
            return null;
        }
        public static List<Packet> roundTripStream(List<Packet> packets) throws IOException {
            // TODO
            return List.of();
        }
    }
}`,
    referenceCode: String.raw`import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Solution {
    public record Packet(long id, String action, String body) {}

    public static class MiniWire {
        public static String encode(long id, String action, String body) {
            if (action == null || action.isBlank() || action.contains("|") || action.contains("\n")) {
                throw new IllegalArgumentException("Action không hợp lệ.");
            }
            String b = body == null ? "" : body;
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < b.length(); i++) {
                char c = b.charAt(i);
                if (c == '\\') sb.append("\\\\");
                else if (c == '\n') sb.append("\\n");
                else if (c == '\r') sb.append("\\r");
                else if (c == '|') sb.append("\\p");
                else sb.append(c);
            }
            return id + "|" + action + "|" + sb;
        }

        public static Packet decode(String line) {
            if (line == null) throw new IllegalArgumentException("Gói tin null.");
            String[] parts = line.split("\\|", 3);
            if (parts.length < 3 || parts[1].isBlank()) throw new IllegalArgumentException("Khung gói tin sai.");
            long id;
            try { id = Long.parseLong(parts[0]); }
            catch (NumberFormatException e) { throw new IllegalArgumentException("ID gói tin sai."); }
            String raw = parts[2];
            StringBuilder body = new StringBuilder();
            for (int i = 0; i < raw.length(); i++) {
                char c = raw.charAt(i);
                if (c == '\\' && i + 1 < raw.length()) {
                    char nx = raw.charAt(++i);
                    if (nx == '\\') body.append('\\');
                    else if (nx == 'n') body.append('\n');
                    else if (nx == 'r') body.append('\r');
                    else if (nx == 'p') body.append('|');
                    else { body.append('\\').append(nx); }
                } else {
                    body.append(c);
                }
            }
            return new Packet(id, parts[1], body.toString());
        }

        public static List<Packet> roundTripStream(List<Packet> packets) throws IOException {
            var baos = new ByteArrayOutputStream();
            try (var w = new BufferedWriter(new OutputStreamWriter(baos, StandardCharsets.UTF_8))) {
                for (Packet p : packets) {
                    w.write(encode(p.id(), p.action(), p.body()));
                    w.newLine();
                }
                w.flush();
            }
            List<Packet> out = new ArrayList<>();
            try (var r = new BufferedReader(new InputStreamReader(new ByteArrayInputStream(baos.toByteArray()), StandardCharsets.UTF_8))) {
                String line;
                while ((line = r.readLine()) != null) out.add(decode(line));
            }
            return out;
        }
    }
}`,
    wrongCode: `import java.io.*;
import java.util.*;
public class Solution {
    public record Packet(long id, String action, String body) {}
    public static class MiniWire {
        public static String encode(long id, String action, String body) { return id + "|" + action + "|" + body; }
        public static Packet decode(String line) { String[] p = line.split("\\|"); return new Packet(Long.parseLong(p[0]), p[1], p[2]); }
        public static List<Packet> roundTripStream(List<Packet> packets) { return List.of(); }
    }
}`,
    hints: [
      "Khi decode, duyệt từng ký tự một (single-pass scanner) thay vì chuỗi `.replace()` nối tiếp nhau — vì `replace(\"\\\\n\", \"\\n\")` rồi `replace(\"\\\\\\\\\", \"\\\\\")` sẽ giải mã sai chuỗi `\\\\n`!",
      "Kiểm tra chắc chắn chuỗi sau `encode` KHÔNG chứa ký tự `\\n` hoặc `\\r` thật.",
      "Luôn truyền tường minh `StandardCharsets.UTF_8` cho cả `OutputStreamWriter` và `InputStreamReader`."
    ],
    guided: {
      prereq: "Nguyên lý đóng khung bản tin trên luồng byte TCP: thoát ký tự phân tách để không xảy ra khung giả.",
      pseudocode: "encode: escape \\, \\n, \\r, | -> 1 line\ndecode: single-pass unescape\nroundTrip: BufferedWriter(UTF_8) -> BufferedReader(UTF_8)",
      lineNotes: ["Trong 8SYSTEM thật, `Gson.toJson()` tự escape toàn bộ `\\n` thành `\\\\n`, đảm bảo mọi JSON đều nằm trọn trên 1 dòng duy nhất!"]
    },
    tests: [
      tc("Mã hóa 1 dòng duy nhất không chứa \\n thật", "multiline body", "no raw newline", `String wire = Solution.MiniWire.encode(7, "sendChat", "Dòng 1\\nDòng 2 | Giá \\\\ 500k"); assertFalse(wire.contains("\\n") || wire.contains("\\r"), "single line"); assertEq(new Solution.Packet(7, "sendChat", "Dòng 1\\nDòng 2 | Giá \\\\ 500k"), Solution.MiniWire.decode(wire));`),
      tc("Round-trip tiếng Việt UTF-8 + ký tự đặc biệt + body rỗng", "3 packets", "exact roundtrip", `var in = List.of(new Solution.Packet(0, "push", "Cập nhật đấu giá"), new Solution.Packet(1, "bid", "a\\nb|c\\\\n"), new Solution.Packet(2, "list", "")); assertEq(in, Solution.MiniWire.roundTripStream(in));`),
      tc("Chuỗi chứa đúng \\\\n (dấu gạch chéo ngược + chữ n) không bị biến thành xuống dòng!", "literal backslash-n", "preserved", `var p = new Solution.Packet(5, "echo", "\\\\n"); assertEq(p, Solution.MiniWire.decode(Solution.MiniWire.encode(p.id(), p.action(), p.body())));`, false, "trap"),
      tc("Dòng hỏng định dạng ném IllegalArgumentException", "malformed", "throws", `assertThrowsType(() -> Solution.MiniWire.decode("bad_frame"), IllegalArgumentException.class); assertThrowsType(() -> Solution.MiniWire.decode("abc|bid|x"), IllegalArgumentException.class);`, true),
      tc("body null được xử lý như chuỗi rỗng", "null body", "empty body", `assertEq(new Solution.Packet(9, "ping", ""), Solution.MiniWire.decode(Solution.MiniWire.encode(9, "ping", null)));`, true, "edge"),
      tc("Action chứa | hoặc rỗng bị chặn", "bad action", "throws", `assertThrowsType(() -> Solution.MiniWire.encode(1, "a|b", "x"), IllegalArgumentException.class);`, true, "edge")
    ],
    stepExplanation: ["Dùng single-pass escape/unescape trên luồng UTF-8 để mọi gói tin đều an toàn 1 dòng trên TCP."],
    commonMistakes: ["Dùng nhiều lệnh `.replace()` nối tiếp nhau làm hỏng chuỗi `\\\\n` (gạch chéo ngược đứng trước `n`)!"],
    followUp: ["Nếu trên Windows không truyền `StandardCharsets.UTF_8` vào `InputStreamReader`/`OutputStreamWriter`, điều gì có thể xảy ra với tiếng Việt?"]
  }),

  makeProblem({
    id: "P4-11", title: "Tự viết bộ ghép kênh đa luồng AuctionClient (AtomicLong + CompletableFuture)",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "implement", difficulty: "Khó", targetMinutes: 16,
    topics: ["Multiplexing", "AtomicLong", "ConcurrentHashMap", "CompletableFuture"],
    btlLink: "AuctionClient.java cho phép nhiều luồng UI/background gọi `call()` đồng thời trên 1 Socket và vẫn nhận được đúng câu trả lời kể cả khi Server trả lời không theo thứ tự (out-of-order)!",
    relatedClass: "AuctionClient", relatedMethod: "call() / reader thread", sourcePath: "src/Client/network/AuctionClient.java", slide: 12,
    description: "Viết lớp `MiniClientMux` hỗ trợ gửi song song đa luồng và nhận phản hồi bất kỳ thứ tự nào:\n- Constructor `MiniClientMux(BiConsumer<Long, String> transport, Runnable onChange, Runnable onDisconnect)`.\n- `String call(String action, long timeoutMs) throws Exception`: cấp `id = next.incrementAndGet()`, đăng ký `pending.put(id, future)`, gọi `transport.accept(id, action)`, đợi `future.get(timeoutMs, MILLISECONDS)`, unwrap `ExecutionException`, luôn dọn `pending.remove(id)` trong `finally`.\n- `void deliver(long id, String data, String error)`: nếu `id == 0` -> gọi `onChange.run()`; nếu `id > 0` -> lấy & xóa `pending.remove(id)`, hoàn tất hoặc fail bằng `IllegalArgumentException(error)`.\n- `void closeWithDisconnect()`: đóng trạng thái, fail toàn bộ `pending` bằng `IOException`, gọi `onDisconnect.run()` đúng 1 lần (dùng `AtomicBoolean`!).\n- `int pendingCount()` trả kích thước `pending`.",
    contract: "MiniClientMux: call, deliver, closeWithDisconnect, pendingCount",
    constraints: ["Phải hỗ trợ 10 luồng gọi call() song song và nhận phản hồi đảo ngược thứ tự (out-of-order)", "closeWithDisconnect() gọi nhiều lần vẫn chỉ kích hoạt onDisconnect đúng 1 lần"],
    examples: [{ input: "Thread1 gọi id=1, Thread2 gọi id=2; deliver(2) trước, deliver(1) sau", output: "Cả 2 luồng đều nhận đúng kết quả của chính mình" }],
    starterCode: `import java.io.IOException;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.function.BiConsumer;

public class Solution {
    public static class MiniClientMux {
        public MiniClientMux(BiConsumer<Long, String> transport, Runnable onChange, Runnable onDisconnect) {
            // TODO
        }
        public String call(String action, long timeoutMs) throws Exception {
            // TODO
            return null;
        }
        public void deliver(long id, String data, String error) {
            // TODO
        }
        public void closeWithDisconnect() {
            // TODO
        }
        public int pendingCount() { return 0; }
    }
}`,
    referenceCode: `import java.io.IOException;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.function.BiConsumer;

public class Solution {
    public static class MiniClientMux {
        private final BiConsumer<Long, String> transport;
        private final Runnable onChange;
        private final Runnable onDisconnect;
        private final ConcurrentMap<Long, CompletableFuture<String>> pending = new ConcurrentHashMap<>();
        private final AtomicLong next = new AtomicLong();
        private final AtomicBoolean closed = new AtomicBoolean(false);

        public MiniClientMux(BiConsumer<Long, String> transport, Runnable onChange, Runnable onDisconnect) {
            this.transport = transport;
            this.onChange = onChange;
            this.onDisconnect = onDisconnect;
        }

        public String call(String action, long timeoutMs) throws Exception {
            if (closed.get()) throw new IOException("Kết nối đã đóng.");
            long id = next.incrementAndGet();
            var future = new CompletableFuture<String>();
            pending.put(id, future);
            try {
                if (closed.get()) throw new IOException("Kết nối đã đóng.");
                transport.accept(id, action);
                return future.get(timeoutMs, TimeUnit.MILLISECONDS);
            } catch (ExecutionException e) {
                if (e.getCause() instanceof Exception cause) throw cause;
                throw e;
            } finally {
                pending.remove(id);
            }
        }

        public void deliver(long id, String data, String error) {
            if (id == 0) {
                if (onChange != null) onChange.run();
                return;
            }
            var waiting = pending.remove(id);
            if (waiting == null) return;
            if (error == null) waiting.complete(data);
            else waiting.completeExceptionally(new IllegalArgumentException(error));
        }

        public void closeWithDisconnect() {
            if (closed.compareAndSet(false, true)) {
                pending.values().forEach(f -> f.completeExceptionally(new IOException("Mất kết nối máy chủ.")));
                pending.clear();
                if (onDisconnect != null) onDisconnect.run();
            }
        }

        public int pendingCount() { return pending.size(); }
    }
}`,
    wrongCode: `import java.util.function.BiConsumer;
public class Solution {
    public static class MiniClientMux {
        public MiniClientMux(BiConsumer<Long, String> t, Runnable oc, Runnable od) {}
        public String call(String a, long t) { return ""; }
        public void deliver(long id, String d, String e) {}
        public void closeWithDisconnect() {}
        public int pendingCount() { return 0; }
    }
}`,
    hints: [
      "`AtomicLong.incrementAndGet()` luôn sinh ID dương bắt đầu từ 1 — không bao giờ đụng `id = 0` dành cho push!",
      "`AtomicBoolean.compareAndSet(false, true)` bảo đảm `onDisconnect` chỉ chạy đúng 1 lần dù nhiều luồng cùng gọi `closeWithDisconnect()`.",
      "Đừng quên kiểm `closed.get()` cả trước và sau `pending.put` để tránh request mới bị kẹt nếu đóng đúng lúc đang gọi!"
    ],
    guided: {
      prereq: "Kiến trúc Request/Response Multiplexing toàn diện của `AuctionClient.java`.",
      pseudocode: "AtomicLong id -> ConcurrentHashMap<Long, CompletableFuture> -> deliver(0 -> onChange | >0 -> complete/fail) -> AtomicBoolean close",
      lineNotes: ["Kiểm thử sẽ chạy 10 luồng song song và trả lời theo thứ tự đảo ngược để xác minh không luồng nào nhận nhầm gói của luồng khác!"]
    },
    tests: [
      tc("10 luồng gọi song song, Server trả lời ĐẢO NGƯỢC thứ tự -> khớp 100%", "10 concurrent out-of-order", "all matched", `var sent = new ConcurrentLinkedQueue<long[]>(); var acts = new ConcurrentHashMap<Long, String>(); var mux = new Solution.MiniClientMux((id, act) -> { acts.put(id, act); sent.add(new long[]{id}); }, () -> {}, () -> {}); var pool = Executors.newFixedThreadPool(10); List<Future<String>> futs = new ArrayList<>(); for (int i = 0; i < 10; i++) { final int k = i; futs.add(pool.submit(() -> mux.call("A" + k, 2000))); } long deadline = System.currentTimeMillis() + 1000; while (sent.size() < 10 && System.currentTimeMillis() < deadline) Thread.sleep(5); List<Long> ids = new ArrayList<>(acts.keySet()); Collections.sort(ids, Collections.reverseOrder()); for (long id : ids) mux.deliver(id, "RES:" + acts.get(id), null); for (int i = 0; i < 10; i++) assertEq("RES:A" + i, futs.get(i).get()); pool.shutdown(); assertEq(0, mux.pendingCount());`),
      tc("Gói push id=0 kích hoạt onChange không đụng vào pending", "id=0 push", "onChange count=2", `var pushes = new AtomicInteger(); var mux = new Solution.MiniClientMux((id, a) -> {}, pushes::incrementAndGet, () -> {}); mux.deliver(0, "changed", null); mux.deliver(0, "changed", null); assertEq(2, pushes.get());`),
      tc("closeWithDisconnect gọi 3 lần chỉ kích hoạt onDisconnect 1 lần & fail ngay các call đang chờ", "idempotent close", "discCount==1, IOException", `var disc = new AtomicInteger(); var mux = new Solution.MiniClientMux((id, a) -> {}, () -> {}, disc::incrementAndGet); var t = Executors.newSingleThreadExecutor(); Future<Throwable> f = t.submit(() -> { try { mux.call("wait", 4000); return null; } catch (Throwable ex) { return ex; } }); Thread.sleep(40); mux.closeWithDisconnect(); mux.closeWithDisconnect(); mux.closeWithDisconnect(); assertTrue(f.get() instanceof java.io.IOException, "IOException"); assertEq(1, disc.get()); t.shutdown();`, false, "trap"),
      tc("Gọi call() sau khi đã đóng ném IOException ngay lập tức", "call after close", "IOException", `var mux = new Solution.MiniClientMux((id, a) -> {}, () -> {}, () -> {}); mux.closeWithDisconnect(); boolean io = false; try { mux.call("x", 100); } catch (java.io.IOException ex) { io = true; } assertTrue(io, "closed");`, true),
      tc("Timeout tự xóa khỏi pending", "timeout", "pendingCount==0", `var mux = new Solution.MiniClientMux((id, a) -> {}, () -> {}, () -> {}); boolean to = false; try { mux.call("slow", 40); } catch (TimeoutException ex) { to = true; } assertTrue(to, "timeout"); assertEq(0, mux.pendingCount());`, true),
      tc("deliver lỗi nghiệp vụ ném IllegalArgumentException", "error reply", "IllegalArgumentException", `Solution.MiniClientMux[] ref = new Solution.MiniClientMux[1]; ref[0] = new Solution.MiniClientMux((id, a) -> ref[0].deliver(id, null, "Lỗi quyền"), () -> {}, () -> {}); boolean ok = false; try { ref[0].call("admin", 500); } catch (IllegalArgumentException ex) { ok = ex.getMessage().equals("Lỗi quyền"); } assertTrue(ok, "err");`, true)
    ],
    stepExplanation: ["Triển khai đầy đủ bộ ghép kênh đa luồng tương đương `AuctionClient.java`."],
    commonMistakes: ["Quên dùng `AtomicBoolean` khiến `onDisconnect` bị bắn 2 lần khi cả luồng đọc lẫn luồng đóng cùng gọi."],
    followUp: ["Tại sao `AuctionClient` dùng `ConcurrentHashMap` thay vì `HashMap` bọc `Collections.synchronizedMap`?"]
  }),

  makeProblem({
    id: "P4-12", title: "Tự viết removeWithAudit() & saveListing() nguyên tử như AuctionStore",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "implement", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["ACID Transaction", "Audit Log", "CASCADE Delete"],
    btlLink: "AuctionStore.removeWithAudit() đảm bảo KHÔNG BAO GIỜ xóa phiên mà mất vết kiểm toán (hoặc ghi nhật ký xóa nhưng phiên chưa bị xóa), đồng thời CASCADE xóa ảnh & watching & chat!",
    relatedClass: "AuctionStore", relatedMethod: "removeWithAudit() / saveListing()", sourcePath: "src/Server/repository/AuctionStore.java", slide: 13,
    description: "Viết lớp `MiniRelationalStore` mô phỏng các bảng `lots`, `photos`, `watching`, `audits` với ràng buộc `ON DELETE CASCADE` và giao dịch nguyên tử:\n- `saveListing(String lotId, String title, String photoChange, boolean failPhotoWrite)`:\n  + `photoChange == null`: giữ nguyên ảnh cũ của `lotId`.\n  + `photoChange.isEmpty()`: xóa ảnh của `lotId`.\n  + `photoChange` khác rỗng: lưu/thay thế ảnh mới.\n  + Nếu `failPhotoWrite == true`: ném `IllegalStateException` VÀ rollback cả `lots` lẫn `photos` về trạng thái TRƯỚC khi gọi!\n- `addWatch(String user, String lotId)`: chỉ thêm nếu `lotId` tồn tại trong `lots` (mô phỏng khóa ngoại `REFERENCES lot(id)`!), ngược lại ném `IllegalArgumentException`.\n- `removeWithAudit(String lotId, String actor, boolean failDeleteLot)`:\n  + Ghi 1 bản ghi audit `\"DELETE:\" + actor + \":\" + lotId`.\n  + Nếu `failDeleteLot == true`: ném `IllegalStateException` và rollback (KHÔNG để lại bản ghi audit mồ côi!).\n  + Xóa `lotId` khỏi `lots` VÀ CASCADE xóa luôn trong `photos` và `watching`!",
    contract: "MiniRelationalStore: saveListing, addWatch, removeWithAudit, hasLot, photo, isWatching, auditCount",
    constraints: ["Bảo toàn toàn vẹn khóa ngoại và rollback 100% khi có lỗi giả lập"],
    examples: [{ input: "removeWithAudit(L1, admin, false)", output: "L1 mất khỏi lots, photos, watching; auditCount tăng 1" }],
    starterCode: `import java.util.*;

public class Solution {
    public static class MiniRelationalStore {
        public void saveListing(String lotId, String title, String photoChange, boolean failPhotoWrite) {}
        public void addWatch(String user, String lotId) {}
        public void removeWithAudit(String lotId, String actor, boolean failDeleteLot) {}
        public boolean hasLot(String lotId) { return false; }
        public String title(String lotId) { return null; }
        public String photo(String lotId) { return null; }
        public boolean isWatching(String user, String lotId) { return false; }
        public int auditCount() { return 0; }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static class MiniRelationalStore {
        private final Map<String, String> lots = new HashMap<>();
        private final Map<String, String> photos = new HashMap<>();
        private final Set<String> watching = new HashSet<>();
        private final List<String> audits = new ArrayList<>();

        public void saveListing(String lotId, String title, String photoChange, boolean failPhotoWrite) {
            boolean hadLot = lots.containsKey(lotId);
            String oldTitle = lots.get(lotId);
            boolean hadPhoto = photos.containsKey(lotId);
            String oldPhoto = photos.get(lotId);
            try {
                lots.put(lotId, title);
                if (photoChange != null) {
                    if (failPhotoWrite) throw new IllegalStateException("Photo write failed");
                    if (photoChange.isEmpty()) photos.remove(lotId);
                    else photos.put(lotId, photoChange);
                }
            } catch (RuntimeException ex) {
                if (hadLot) lots.put(lotId, oldTitle); else lots.remove(lotId);
                if (hadPhoto) photos.put(lotId, oldPhoto); else photos.remove(lotId);
                throw ex;
            }
        }

        public void addWatch(String user, String lotId) {
            if (!lots.containsKey(lotId)) throw new IllegalArgumentException("FOREIGN KEY violation: lot không tồn tại.");
            watching.add(user + "|" + lotId);
        }

        public void removeWithAudit(String lotId, String actor, boolean failDeleteLot) {
            if (!lots.containsKey(lotId)) throw new IllegalArgumentException("Không tìm thấy phiên.");
            int oldAuditSize = audits.size();
            try {
                audits.add("DELETE:" + actor + ":" + lotId);
                if (failDeleteLot) throw new IllegalStateException("Delete failed");
                lots.remove(lotId);
                photos.remove(lotId);
                watching.removeIf(k -> k.endsWith("|" + lotId));
            } catch (RuntimeException ex) {
                while (audits.size() > oldAuditSize) audits.remove(audits.size() - 1);
                throw ex;
            }
        }

        public boolean hasLot(String lotId) { return lots.containsKey(lotId); }
        public String title(String lotId) { return lots.get(lotId); }
        public String photo(String lotId) { return photos.get(lotId); }
        public boolean isWatching(String user, String lotId) { return watching.contains(user + "|" + lotId); }
        public int auditCount() { return audits.size(); }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static class MiniRelationalStore {
        private final Map<String, String> lots = new HashMap<>();
        private final Map<String, String> photos = new HashMap<>();
        private final List<String> audits = new ArrayList<>();
        public void saveListing(String id, String t, String p, boolean f) { lots.put(id, t); if (f) throw new IllegalStateException(); if (p != null) photos.put(id, p); }
        public void addWatch(String u, String id) {}
        public void removeWithAudit(String id, String a, boolean f) { audits.add(id); if (f) throw new IllegalStateException(); lots.remove(id); }
        public boolean hasLot(String id) { return lots.containsKey(id); }
        public String title(String id) { return lots.get(id); }
        public String photo(String id) { return photos.get(id); }
        public boolean isWatching(String u, String id) { return false; }
        public int auditCount() { return audits.size(); }
    }
}`,
    hints: [
      "Trong `saveListing`: nhớ phân biệt `photoChange == null` (giữ ảnh cũ!) vs `photoChange.isEmpty()` (xóa ảnh cũ!) — giống hệt `AuctionStore.java` dòng 325–340.",
      "Trong `removeWithAudit`: lưu `oldAuditSize` để rollback `audits` nếu `failDeleteLot == true`.",
      "Đừng quên mô phỏng `ON DELETE CASCADE` xóa sạch `photos` và `watching` gắn với `lotId`."
    ],
    guided: {
      prereq: "Kết hợp Transaction + Foreign Key Constraint + ON DELETE CASCADE trong thiết kế CSDL của `AuctionStore.java`.",
      pseudocode: "saveListing: snapshot -> update lot & photo -> rollback on error\nremoveWithAudit: addAudit -> delete lot + cascade photo/watch -> rollback audit on error",
      lineNotes: ["Trong `AuctionStore`, `photo`, `watching`, `lot_chat` đều có `REFERENCES lot(id) ON DELETE CASCADE` nên xóa 1 dòng `lot` tự sạch cả 3 bảng con!"]
    },
    tests: [
      tc("saveListing: null giữ ảnh cũ, rỗng xóa ảnh cũ, chuỗi mới thay ảnh", "null / empty / new", "preserved / removed / updated", `var s = new Solution.MiniRelationalStore(); s.saveListing("L1", "Cam v1", "img1", false); assertEq("img1", s.photo("L1")); s.saveListing("L1", "Cam v2", null, false); assertEq("Cam v2", s.title("L1")); assertEq("img1", s.photo("L1")); s.saveListing("L1", "Cam v3", "", false); assertEq(null, s.photo("L1"));`),
      tc("saveListing lỗi ghi ảnh -> rollback cả tiêu đề mới của lot!", "failPhotoWrite=true", "old title restored", `var s = new Solution.MiniRelationalStore(); s.saveListing("L1", "Old", "img1", false); assertThrowsType(() -> s.saveListing("L1", "New", "img2", true), IllegalStateException.class); assertEq("Old", s.title("L1")); assertEq("img1", s.photo("L1"));`, false, "trap"),
      tc("removeWithAudit thành công -> CASCADE xóa photo & watching + ghi 1 audit", "cascade delete", "all cleaned", `var s = new Solution.MiniRelationalStore(); s.saveListing("L1", "A", "p1", false); s.addWatch("an", "L1"); assertTrue(s.isWatching("an", "L1"), "watching"); s.removeWithAudit("L1", "adm", false); assertFalse(s.hasLot("L1"), "no lot"); assertEq(null, s.photo("L1")); assertFalse(s.isWatching("an", "L1"), "cascade watch"); assertEq(1, s.auditCount());`),
      tc("removeWithAudit lỗi xóa lot -> rollback KHÔNG để lại audit mồ côi!", "failDeleteLot=true", "auditCount==0, lot intact", `var s = new Solution.MiniRelationalStore(); s.saveListing("L1", "A", "p1", false); assertThrowsType(() -> s.removeWithAudit("L1", "adm", true), IllegalStateException.class); assertTrue(s.hasLot("L1"), "intact"); assertEq(0, s.auditCount());`, true, "trap"),
      tc("addWatch với lot không tồn tại vi phạm khóa ngoại", "FK violation", "throws", `var s = new Solution.MiniRelationalStore(); assertThrowsMsg(() -> s.addWatch("an", "NO_SUCH_LOT"), "FOREIGN KEY");`, true),
      tc("saveListing tạo mới bị lỗi ảnh -> không để lại lot mồ côi", "new lot rollback", "hasLot==false", `var s = new Solution.MiniRelationalStore(); assertThrowsType(() -> s.saveListing("L9", "T", "img", true), IllegalStateException.class); assertFalse(s.hasLot("L9"), "rolled back new lot");`, true, "edge")
    ],
    stepExplanation: ["Bảo toàn tính nguyên tử cho cả `saveListing` và `removeWithAudit`, đồng thời thực thi khóa ngoại và `CASCADE`."],
    commonMistakes: ["Xóa nhầm ảnh khi `photoChange == null` hoặc quên rollback lot mới tạo khi ghi ảnh lỗi."],
    followUp: ["Tại sao bảng `audit_log` KHÔNG dùng `REFERENCES lot(id) ON DELETE CASCADE`?"]
  }),

  makeProblem({
    id: "P4-13", title: "Tự viết SessionLockManager (ReentrantReadWriteLock + lockAccount + revokeOthers)",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "implement", difficulty: "Khó", targetMinutes: 16,
    topics: ["ReentrantReadWriteLock", "lockAccount", "Session Security"],
    btlLink: "AuctionServer kết hợp `ReentrantReadWriteLock(true)`, kiểm tra `store.held(target, null) > 0` và `revokeOthers(target)` để khóa tài khoản tức thì mà không làm hỏng giao dịch đang chạy dở!",
    relatedClass: "AuctionServer", relatedMethod: "sessions / lockAccount / revokeOthers", sourcePath: "src/Server/network/AuctionServer.java", slide: 12,
    description: "Viết lớp `SessionLockManager`:\n- Sử dụng `ReentrantReadWriteLock(true)` (fair lock!).\n- Quản lý tài khoản `(name -> role, locked, held)` và danh sách phiên mở `Session(sessionId, userId, open)`.\n- `runReadCommand(String sessionId, Supplier<String> action)`: lấy `readLock()`, kiểm tra phiên còn mở (`open == true`) và tài khoản chưa bị khóa (`!locked`), thực thi `action.get()`, luôn mở khóa trong `finally`!\n- `lockAccount(String callerSessionId, String targetUser, boolean lock)`: lấy `writeLock()`:\n  + Kiểm tra caller là `ADMIN`.\n  + Kiểm tra `targetUser` tồn tại và KHÔNG phải `ADMIN`.\n  + Nếu `lock == true && held(targetUser) > 0` → ném `IllegalArgumentException(\"Tài khoản còn tiền giữ cho phiên đấu.\")`.\n  + Cập nhật trạng thái `locked`.\n  + Nếu `lock == true`: đóng (`open = false`) mọi phiên khác đang đăng nhập bằng `targetUser`!\n  + Luôn mở `writeLock()` trong `finally`!",
    contract: "SessionLockManager: registerAccount, setHeld, openSession, isSessionOpen, runReadCommand, lockAccount",
    constraints: ["Không được rò rỉ lock khi ngoại lệ xảy ra (luôn try/finally unlock!)", "Đảm bảo an toàn dưới nhiều luồng đọc kết hợp 1 luồng lockAccount"],
    examples: [{ input: "admin khóa 'an' (held=0) -> toàn bộ phiên của 'an' bị đóng ngay", output: "isSessionOpen == false" }],
    starterCode: `import java.util.*;
import java.util.concurrent.locks.*;
import java.util.function.Supplier;

public class Solution {
    public static class SessionLockManager {
        public void registerAccount(String name, String role) {}
        public void setHeld(String name, long held) {}
        public void openSession(String sessionId, String userId) {}
        public boolean isSessionOpen(String sessionId) { return false; }
        public String runReadCommand(String sessionId, Supplier<String> action) { return ""; }
        public void lockAccount(String callerSessionId, String targetUser, boolean lock) {}
    }
}`,
    referenceCode: `import java.util.*;
import java.util.concurrent.locks.*;
import java.util.function.Supplier;

public class Solution {
    public static class SessionLockManager {
        private static final class Account {
            final String role;
            boolean locked;
            long held;
            Account(String role) { this.role = role; }
        }
        private static final class Session {
            final String id;
            final String userId;
            volatile boolean open = true;
            Session(String id, String userId) { this.id = id; this.userId = userId; }
        }

        private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true);
        private final Map<String, Account> accounts = new HashMap<>();
        private final Map<String, Session> sessions = new HashMap<>();

        public void registerAccount(String name, String role) {
            rw.writeLock().lock();
            try { accounts.put(name, new Account(role)); }
            finally { rw.writeLock().unlock(); }
        }
        public void setHeld(String name, long held) {
            rw.writeLock().lock();
            try { Account a = accounts.get(name); if (a != null) a.held = held; }
            finally { rw.writeLock().unlock(); }
        }
        public void openSession(String sessionId, String userId) {
            rw.writeLock().lock();
            try {
                Account a = accounts.get(userId);
                if (a == null || a.locked) throw new IllegalArgumentException("Tài khoản không hợp lệ hoặc đang bị khóa.");
                sessions.put(sessionId, new Session(sessionId, userId));
            } finally { rw.writeLock().unlock(); }
        }
        public boolean isSessionOpen(String sessionId) {
            rw.readLock().lock();
            try { Session s = sessions.get(sessionId); return s != null && s.open; }
            finally { rw.readLock().unlock(); }
        }
        public String runReadCommand(String sessionId, Supplier<String> action) {
            rw.readLock().lock();
            try {
                Session s = sessions.get(sessionId);
                if (s == null || !s.open) throw new IllegalArgumentException("Phiên đã bị thu hồi.");
                Account a = accounts.get(s.userId);
                if (a == null || a.locked) throw new IllegalArgumentException("Tài khoản đang bị khóa.");
                return action.get();
            } finally {
                rw.readLock().unlock();
            }
        }
        public void lockAccount(String callerSessionId, String targetUser, boolean lock) {
            rw.writeLock().lock();
            try {
                Session caller = sessions.get(callerSessionId);
                if (caller == null || !caller.open) throw new IllegalArgumentException("Phiên quản trị không hợp lệ.");
                Account callerAcc = accounts.get(caller.userId);
                if (callerAcc == null || !"ADMIN".equals(callerAcc.role)) throw new IllegalArgumentException("Cần quyền quản trị.");
                Account target = accounts.get(targetUser);
                if (target == null || "ADMIN".equals(target.role)) throw new IllegalArgumentException("Chọn tài khoản người mua hoặc người bán.");
                if (lock && target.held > 0) throw new IllegalArgumentException("Tài khoản còn tiền giữ cho phiên đấu.");
                target.locked = lock;
                if (lock) {
                    for (Session s : sessions.values()) {
                        if (!s.id.equals(callerSessionId) && targetUser.equals(s.userId)) {
                            s.open = false;
                        }
                    }
                }
            } finally {
                rw.writeLock().unlock();
            }
        }
    }
}`,
    wrongCode: `import java.util.function.Supplier;
public class Solution {
    public static class SessionLockManager {
        public void registerAccount(String n, String r) {}
        public void setHeld(String n, long h) {}
        public void openSession(String s, String u) {}
        public boolean isSessionOpen(String s) { return true; }
        public String runReadCommand(String s, Supplier<String> a) { return a.get(); }
        public void lockAccount(String c, String t, boolean l) {}
    }
}`,
    hints: [
      "Bọc mọi `lock()` trong `try { ... } finally { unlock(); }` — chỉ 1 ngoại lệ làm rò rỉ `writeLock` là toàn bộ server bị deadlock!",
      "Kiểm tra đầy đủ 4 điều kiện của `lockAccount` theo `AuctionServer.java` dòng 198–205: caller là ADMIN, target tồn tại & không phải ADMIN, không khóa khi `held > 0`, và thu hồi mọi session của target.",
      "Cho phép mở khóa lại (`lock == false`) để `openSession` hoạt động trở lại!"
    ],
    guided: {
      prereq: "Cơ chế chờ hết lệnh đang chạy (`readLock`) rồi khóa độc quyền (`writeLock`) để thu hồi phiên sạch sẽ.",
      pseudocode: "readLock -> check session open & !locked -> run\nwriteLock -> check ADMIN & target!=ADMIN & !(lock && held>0) -> update & revoke",
      lineNotes: ["Nếu một luồng đang giữ `readLock` thực thi `bid()`, `lockAccount()` đợi lệnh `bid()` đó xong hẳn rồi mới đóng socket — không cắt ngang giữa chừng!"]
    },
    tests: [
      tc("Admin khóa tài khoản -> đóng mọi phiên của user đó và chặn lệnh tiếp theo", "lock & revoke", "closed & blocked", `var m = new Solution.SessionLockManager(); m.registerAccount("adm","ADMIN"); m.registerAccount("an","BIDDER"); m.openSession("S0","adm"); m.openSession("S1","an"); m.openSession("S2","an"); assertEq("OK", m.runReadCommand("S1", () -> "OK")); m.lockAccount("S0","an",true); assertFalse(m.isSessionOpen("S1"), "S1 closed"); assertFalse(m.isSessionOpen("S2"), "S2 closed"); assertTrue(m.isSessionOpen("S0"), "admin open"); assertThrowsMsg(() -> m.runReadCommand("S1", () -> "X"), "thu hồi");`),
      tc("Cấm khóa tài khoản còn tiền giữ ký quỹ (held > 0)", "held > 0", "throws & session still open", `var m = new Solution.SessionLockManager(); m.registerAccount("adm","ADMIN"); m.registerAccount("an","BIDDER"); m.setHeld("an", 100); m.openSession("S0","adm"); m.openSession("S1","an"); assertThrowsMsg(() -> m.lockAccount("S0","an",true), "tiền giữ"); assertTrue(m.isSessionOpen("S1"), "still open");`),
      tc("Cấm khóa tài khoản ADMIN và cấm BIDDER gọi lockAccount", "admin protection", "throws", `var m = new Solution.SessionLockManager(); m.registerAccount("adm","ADMIN"); m.registerAccount("adm2","ADMIN"); m.registerAccount("an","BIDDER"); m.openSession("S0","adm"); m.openSession("S1","an"); assertThrowsMsg(() -> m.lockAccount("S0","adm2",true), "người mua"); assertThrowsMsg(() -> m.lockAccount("S1","an",true), "quản trị");`),
      tc("Sau khi ngoại lệ xảy ra, lock KHÔNG bị rò rỉ (vẫn chạy tiếp bình thường)", "no lock leak", "works after error", `var m = new Solution.SessionLockManager(); m.registerAccount("adm","ADMIN"); m.registerAccount("an","BIDDER"); m.openSession("S0","adm"); m.openSession("S1","an"); try { m.runReadCommand("S1", () -> { throw new RuntimeException("boom"); }); } catch (RuntimeException ignored) {} m.lockAccount("S0","an",true); assertFalse(m.isSessionOpen("S1"), "no deadlock");`, true, "trap"),
      tc("Mở khóa tài khoản (lock=false) cho phép đăng nhập phiên mới", "unlock", "can open new session", `var m = new Solution.SessionLockManager(); m.registerAccount("adm","ADMIN"); m.registerAccount("an","BIDDER"); m.openSession("S0","adm"); m.lockAccount("S0","an",true); assertThrowsMsg(() -> m.openSession("S1","an"), "khóa"); m.lockAccount("S0","an",false); m.openSession("S2","an"); assertTrue(m.isSessionOpen("S2"), "reopened");`, true),
      tc("writeLock đợi readLock đang chạy hoàn tất rồi mới khóa", "barrier ordering", "read completes before revoke", `var m = new Solution.SessionLockManager(); m.registerAccount("adm","ADMIN"); m.registerAccount("an","BIDDER"); m.openSession("S0","adm"); m.openSession("S1","an"); var entered = new CountDownLatch(1); var release = new CountDownLatch(1); var tRead = new Thread(() -> m.runReadCommand("S1", () -> { entered.countDown(); try { release.await(); } catch (Exception ignored) {} return "DONE"; })); tRead.start(); entered.await(); var lockedFlag = new AtomicBoolean(false); var tWrite = new Thread(() -> { m.lockAccount("S0","an",true); lockedFlag.set(true); }); tWrite.start(); Thread.sleep(50); assertFalse(lockedFlag.get(), "writeLock must wait for active readLock"); release.countDown(); tRead.join(); tWrite.join(); assertTrue(lockedFlag.get(), "now locked"); assertFalse(m.isSessionOpen("S1"), "revoked");`, true, "stress")
    ],
    stepExplanation: ["Kết hợp `ReentrantReadWriteLock(true)` với `try/finally` và kiểm tra toàn vẹn nghiệp vụ trước khi đóng phiên."],
    commonMistakes: ["Quên đặt `unlock()` trong `finally` gây deadlock treo toàn bộ máy chủ ngay khi có 1 exception!"],
    followUp: ["Tại sao khóa tài khoản (`lockAccount`) phải chặn khi `store.held(target, null) > 0`?"]
  }),

  // ==================== 1 EDGE CASE ====================
  makeProblem({
    id: "P4-14", title: "Trường hợp biên phân tích JSON Payload trong AuctionServer (text, optText, bool, number)",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "edge", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Payload Parsing", "Edge Cases", "Type Confusion"],
    btlLink: "AuctionServer.java dòng 274–300 phòng thủ chống tấn công type-confusion khi client gửi sai kiểu JSON (ví dụ gửi mảng/số cho `text`, gửi chuỗi `\"true\"` cho `bool`, gửi `1.5` cho `number`).",
    relatedClass: "AuctionServer", relatedMethod: "optText() / text() / bool() / number()", sourcePath: "src/Server/network/AuctionServer.java", slide: 12,
    description: "Viết lớp `StrictPayload` bọc `Map<String, Object>` với 4 phương thức chống nhầm kiểu (type confusion):\n1) `optText(String key)`: nếu thiếu khóa hoặc giá trị `null` → trả `null`; nếu là `String` → trả giá trị đó; nếu là kiểu khác (`Number`, `Boolean`, `List`, ...) → ném `IllegalArgumentException`!\n2) `text(String key)`: gọi `optText(key)`, nếu `null` → ném `IllegalArgumentException(\"Thiếu thông tin bắt buộc.\")`.\n3) `bool(String key)`: CHỈ chấp nhận `Boolean` thật (cấm chuỗi `\"true\"`, số `1`, `null`)!\n4) `number(String key)`: CHỈ chấp nhận `Number` nguyên (không `NaN`/`Infinity`, dùng `BigDecimal.longValueExact()`).",
    contract: "StrictPayload: optText, text, bool, number",
    constraints: ["Chuỗi rỗng `\"\"` vẫn là String hợp lệ cho `text()` và `optText()`", "Chuỗi `\"true\"` bị từ chối ở `bool()` và chuỗi `\"123\"` bị từ chối ở `number()`"],
    examples: [{ input: "bool(\"locked\") khi value là \"true\"", output: "throws IllegalArgumentException" }],
    starterCode: `import java.math.BigDecimal;
import java.util.*;

public class Solution {
    public static class StrictPayload {
        private final Map<String, Object> data;
        public StrictPayload(Map<String, Object> data) { this.data = data == null ? Map.of() : data; }
        public String optText(String key) { return null; }
        public String text(String key) { return ""; }
        public boolean bool(String key) { return false; }
        public long number(String key) { return 0; }
    }
}`,
    referenceCode: `import java.math.BigDecimal;
import java.util.*;

public class Solution {
    public static class StrictPayload {
        private final Map<String, Object> data;
        public StrictPayload(Map<String, Object> data) { this.data = data == null ? Map.of() : data; }

        public String optText(String key) {
            if (!data.containsKey(key) || data.get(key) == null) return null;
            Object v = data.get(key);
            if (!(v instanceof String s)) throw new IllegalArgumentException("Giá trị trường '" + key + "' không hợp lệ.");
            return s;
        }
        public String text(String key) {
            String s = optText(key);
            if (s == null) throw new IllegalArgumentException("Thiếu thông tin bắt buộc.");
            return s;
        }
        public boolean bool(String key) {
            Object v = data.get(key);
            if (!(v instanceof Boolean b)) throw new IllegalArgumentException("Giá trị boolean không hợp lệ.");
            return b;
        }
        public long number(String key) {
            Object v = data.get(key);
            if (!(v instanceof Number)) throw new IllegalArgumentException("Giá trị số không hợp lệ.");
            if (v instanceof Double d && (d.isNaN() || d.isInfinite())) throw new IllegalArgumentException("Giá trị số không hợp lệ.");
            if (v instanceof Float f && (f.isNaN() || f.isInfinite())) throw new IllegalArgumentException("Giá trị số không hợp lệ.");
            try {
                BigDecimal bd = (v instanceof BigDecimal b) ? b : new BigDecimal(v.toString());
                return bd.longValueExact();
            } catch (ArithmeticException | NumberFormatException e) {
                throw new IllegalArgumentException("Giá trị phải là số nguyên.");
            }
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static class StrictPayload {
        private final Map<String, Object> data;
        public StrictPayload(Map<String, Object> data) { this.data = data; }
        public String optText(String k) { return data.get(k) == null ? null : String.valueOf(data.get(k)); }
        public String text(String k) { return optText(k); }
        public boolean bool(String k) { return Boolean.parseBoolean(String.valueOf(data.get(k))); }
        public long number(String k) { return Long.parseLong(String.valueOf(data.get(k))); }
    }
}`,
    hints: [
      "Trong Gson mặc định, `JsonPrimitive(123).getAsString()` sẽ tự ép thành `\"123\"`, còn `AuctionServer` cố tình kiểm `isString()`, `isBoolean()`, `isNumber()` để cấm type confusion!",
      "Lưu ý `optText` trả `null` khi thiếu khóa hoặc giá trị `null`, nhưng ném lỗi nếu giá trị là `123` hoặc `List.of()`.",
      "Trong `number()`, chặn `NaN`/`Infinity` rồi chuyển qua `new BigDecimal(v.toString()).longValueExact()`."
    ],
    guided: {
      prereq: "Phòng thủ lớp biên TCP: không bao giờ tin dữ liệu JSON từ Client, kiểm tra tường minh kiểu thực tế thay vì ép kiểu ngầm.",
      pseudocode: "optText: null->null, String->s, else->throw\ntext: optText==null->throw\nbool: instanceof Boolean only\nnumber: instanceof Number -> BigDecimal.longValueExact",
      lineNotes: ["Giảng viên hay hỏi: 'Client mình tự viết rồi sao Server còn phải kiểm kỹ vậy?' -> Vì bất kỳ ai cũng có thể dùng `nc`/Python mở TCP thẳng tới cổng 5050 gửi JSON độc hại!"]
    },
    tests: [
      tc("Các trường đúng kiểu hoạt động chuẩn", "valid types", "exact values", `var m = new HashMap<String, Object>(); m.put("name", "an"); m.put("empty", ""); m.put("opt", null); m.put("ok", true); m.put("amt", 50000L); var p = new Solution.StrictPayload(m); assertEq("an", p.text("name")); assertEq("", p.text("empty")); assertEq(null, p.optText("opt")); assertEq(null, p.optText("missing")); assertTrue(p.bool("ok"), "true"); assertEq(50000L, p.number("amt"));`),
      tc("Type confusion: số/boolean truyền vào text() bị chặn", "123 for text", "throws", `var p = new Solution.StrictPayload(Map.of("n", 123, "b", true)); assertThrowsMsg(() -> p.text("n"), "không hợp lệ"); assertThrowsMsg(() -> p.optText("b"), "không hợp lệ");`, false, "trap"),
      tc("Type confusion: chuỗi \"true\" và số 1 truyền vào bool() bị chặn", "string/int for bool", "throws", `var p = new Solution.StrictPayload(Map.of("a", "true", "b", 1)); assertThrowsMsg(() -> p.bool("a"), "boolean"); assertThrowsMsg(() -> p.bool("b"), "boolean");`, false, "trap"),
      tc("Type confusion: chuỗi \"500\" và thập phân 500.5 truyền vào number() bị chặn", "string/decimal for number", "throws", `var p = new Solution.StrictPayload(Map.of("a", "500", "b", 500.5)); assertThrowsMsg(() -> p.number("a"), "số"); assertThrowsMsg(() -> p.number("b"), "số nguyên");`, true),
      tc("Thiếu trường bắt buộc ở text() và bool()", "missing keys", "throws", `var p = new Solution.StrictPayload(Map.of()); assertThrowsMsg(() -> p.text("x"), "bắt buộc"); assertThrowsMsg(() -> p.bool("y"), "boolean");`, true, "edge"),
      tc("Map truyền vào null không gây NPE ở optText", "null map", "null / throws", `var p = new Solution.StrictPayload(null); assertEq(null, p.optText("x")); assertThrowsMsg(() -> p.text("x"), "bắt buộc");`, true, "edge")
    ],
    stepExplanation: ["Kiểm tra tường minh kiểu runtime với `instanceof` cho cả 4 hàm đọc trường payload."],
    commonMistakes: ["Dùng `String.valueOf(...)` hoặc `Boolean.parseBoolean(...)` làm lọt toàn bộ lỗi nhầm kiểu!"],
    followUp: ["Nếu kẻ xấu gửi trực tiếp một gói JSON `{\"id\":1, \"action\":\"bid\", \"data\":{\"id\":\"L1\", \"amount\": 100.99}}` qua công cụ netcat, `AuctionServer` xử lý thế nào?"]
  }),

  // ==================== 2 REQUIREMENT CHANGES ====================
  makeProblem({
    id: "P4-15", title: "Đổi nghiệp vụ: Giới hạn tốc độ yêu cầu TCP (Sliding Window Rate Limiter) trên mỗi Peer",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "change", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["Requirement Change", "Sliding Window", "DoS Protection"],
    btlLink: "Câu hỏi mở rộng P4: 'Nếu 1 client spam 10.000 gói JSON/giây qua TCP thì Server chịu được không? Hãy thêm giới hạn tối đa K lệnh trong cửa sổ W mili-giây cho mỗi Peer!'",
    relatedClass: "AuctionServer", relatedMethod: "Peer.run()", sourcePath: "src/Server/network/AuctionServer.java", slide: 12,
    description: "Viết lớp `PeerRateLimiter(int maxRequests, long windowMs)` dùng thuật toán Sliding Window Log (hàng đợi `ArrayDeque<Long>`):\n- `boolean allow(long nowMs)`:\n  + Loại bỏ mọi mốc thời gian cũ ở đầu hàng đợi thỏa `nowMs - t >= windowMs` (cửa sổ trượt chính xác `[nowMs - windowMs + 1, nowMs]`).\n  + Nếu `timestamps.size() >= maxRequests` → trả `false` (KHÔNG thêm `nowMs` vào hàng đợi!).\n  + Ngược lại thêm `nowMs` vào cuối hàng đợi và trả `true`.\n- `int currentWindowCount(long nowMs)`: trả số yêu cầu còn hiệu lực trong cửa sổ tại `nowMs`.",
    contract: "new Solution.PeerRateLimiter(maxRequests, windowMs): allow(nowMs), currentWindowCount(nowMs)",
    constraints: ["Độ phức tạp amortized O(1) cho mỗi lệnh allow()", "Yêu cầu bị từ chối KHÔNG chiếm suất trong cửa sổ"],
    examples: [{ input: "max=3, window=1000: allow(0), allow(200), allow(500) -> true; allow(800) -> false; allow(1000) -> true", output: "T, T, T, F, T" }],
    starterCode: `import java.util.*;

public class Solution {
    public static class PeerRateLimiter {
        public PeerRateLimiter(int maxRequests, long windowMs) {
            // TODO
        }
        public synchronized boolean allow(long nowMs) {
            // TODO
            return false;
        }
        public synchronized int currentWindowCount(long nowMs) {
            // TODO
            return 0;
        }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static class PeerRateLimiter {
        private final int maxRequests;
        private final long windowMs;
        private final Deque<Long> q = new ArrayDeque<>();

        public PeerRateLimiter(int maxRequests, long windowMs) {
            if (maxRequests <= 0 || windowMs <= 0) throw new IllegalArgumentException("Tham số không hợp lệ.");
            this.maxRequests = maxRequests;
            this.windowMs = windowMs;
        }

        private void evict(long nowMs) {
            while (!q.isEmpty() && nowMs - q.peekFirst() >= windowMs) {
                q.pollFirst();
            }
        }

        public synchronized boolean allow(long nowMs) {
            evict(nowMs);
            if (q.size() >= maxRequests) return false;
            q.addLast(nowMs);
            return true;
        }

        public synchronized int currentWindowCount(long nowMs) {
            evict(nowMs);
            return q.size();
        }
    }
}`,
    wrongCode: `public class Solution {
    public static class PeerRateLimiter {
        private int c = 0; private final int max;
        public PeerRateLimiter(int max, long w) { this.max = max; }
        public boolean allow(long nowMs) { return ++c <= max; }
        public int currentWindowCount(long nowMs) { return c; }
    }
}`,
    hints: [
      "Dùng `ArrayDeque<Long>` để `pollFirst()` các mốc quá hạn và `addLast(nowMs)` trong $O(1)$.",
      "Điều kiện hết hạn là `nowMs - q.peekFirst() >= windowMs` (ví dụ `windowMs = 1000`, mốc `t = 0` hết hạn tại `nowMs = 1000`).",
      "KHÔNG thêm `nowMs` khi đã chạm ngưỡng `q.size() >= maxRequests`."
    ],
    guided: {
      prereq: "So sánh Fixed Window (bị burst gấp đôi ở ranh giới giây) với Sliding Window Log (`ArrayDeque`).",
      pseudocode: "while !q.isEmpty && now - q.first >= window: q.pollFirst()\nif q.size >= max: return false\nq.addLast(now); return true",
      lineNotes: ["Khi tích hợp vào `AuctionServer.Peer`, mỗi `Peer` giữ 1 `PeerRateLimiter` riêng nên 1 client spam không làm ảnh hưởng các client khác!"]
    },
    tests: [
      tc("Cửa sổ trượt cơ bản: cho 3 lệnh, chặn lệnh 4, mở lại khi mốc đầu hết hạn", "max=3, win=1000", "T,T,T,F,T", `var rl = new Solution.PeerRateLimiter(3, 1000); assertTrue(rl.allow(0), "1"); assertTrue(rl.allow(200), "2"); assertTrue(rl.allow(500), "3"); assertFalse(rl.allow(999), "4th blocked"); assertEq(3, rl.currentWindowCount(999)); assertTrue(rl.allow(1000), "slot 0 expired"); assertFalse(rl.allow(1100), "still 3 in window"); assertTrue(rl.allow(1200), "slot 200 expired");`),
      tc("Yêu cầu bị từ chối không chiếm chỗ trong hàng đợi", "rejected not counted", "slot opens at 1000", `var rl = new Solution.PeerRateLimiter(1, 1000); assertTrue(rl.allow(0), "ok"); assertFalse(rl.allow(500), "no"); assertFalse(rl.allow(900), "no"); assertTrue(rl.allow(1000), "must open at 1000 not 1900!");`, false, "trap"),
      tc("Nhiều yêu cầu cùng 1 mili-giây", "same timestamp", "max honored", `var rl = new Solution.PeerRateLimiter(2, 500); assertTrue(rl.allow(100), "1"); assertTrue(rl.allow(100), "2"); assertFalse(rl.allow(100), "3"); assertTrue(rl.allow(600), "expired");`),
      tc("Hiệu năng 50.000 lệnh chạy trong < 50ms", "50k calls", "fast O(1)", `var rl = new Solution.PeerRateLimiter(10, 100); int ok = 0; for (int i = 0; i < 50_000; i++) if (rl.allow(i * 10L)) ok++; assertEq(50_000, ok);`, true, "stress"),
      tc("currentWindowCount tự loại phần tử hết hạn", "evict on count", "0 after window", `var rl = new Solution.PeerRateLimiter(5, 100); rl.allow(10); rl.allow(20); assertEq(2, rl.currentWindowCount(50)); assertEq(0, rl.currentWindowCount(120));`, true),
      tc("Tham số <= 0 ném IllegalArgumentException", "bad args", "throws", `assertThrowsType(() -> new Solution.PeerRateLimiter(0, 1000), IllegalArgumentException.class); assertThrowsType(() -> new Solution.PeerRateLimiter(5, 0), IllegalArgumentException.class);`, true, "edge")
    ],
    stepExplanation: ["Cài đặt Sliding Window Log bằng `ArrayDeque<Long>` có độ phức tạp amortized $O(1)$."],
    commonMistakes: ["Đẩy cả request bị từ chối vào `q` khiến người dùng spam 1 lần bị khóa dây chuyền mãi!"],
    followUp: ["Nếu mỗi giây cho phép 1000 lệnh/Peer, nhược điểm bộ nhớ của Sliding Window Log so với Token Bucket là gì?"]
  }),

  makeProblem({
    id: "P4-16", title: "Đổi nghiệp vụ: Mở rộng saveListing() hỗ trợ tối đa 5 ảnh nguyên tử",
    member: "tu", part: "p4", mandatory: true, priority: "A", category: "change", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Requirement Change", "Multi-Photo Transaction", "Validation"],
    btlLink: "Hiện tại bảng `photo` của 8SYSTEM chỉ lưu 1 ảnh/phiên (`lot TEXT PRIMARY KEY`). Giảng viên yêu cầu mở rộng lên tối đa 5 ảnh/phiên vẫn đảm bảo nguyên tử!",
    relatedClass: "AuctionStore", relatedMethod: "saveListing(Lot, String)", sourcePath: "src/Server/repository/AuctionStore.java", slide: 13,
    description: "Viết lớp `MultiPhotoStore`:\n- `saveListing(String lotId, String title, List<String> newPhotos)`:\n  + Nếu `newPhotos == null`: chỉ cập nhật `title`, giữ nguyên danh sách ảnh hiện có của `lotId`.\n  + Nếu `newPhotos != null`: kiểm tra:\n    * Số ảnh `<= 5`.\n    * Mọi ảnh trong danh sách đều không `null`, không rỗng, và dài `<= 100` ký tự (mô phỏng kiểm tra kích thước base64).\n    * Nếu vi phạm BẤT KỲ ảnh nào → ném `IllegalArgumentException` và KHÔNG được thay đổi cả `title` lẫn bộ ảnh cũ (nguyên tử 100%)!\n  + Nếu `newPhotos` là danh sách rỗng `List.of()`: xóa toàn bộ ảnh của `lotId`.\n- `photosOf(String lotId)` trả bản sao bất biến `List<String>`.\n- `titleOf(String lotId)` trả `String`.",
    contract: "MultiPhotoStore: saveListing(lotId, title, newPhotos), photosOf(lotId), titleOf(lotId)",
    constraints: ["Rollback trọn vẹn khi ảnh thứ 3 bị lỗi (không để tiêu đề mới lọt vào DB!)", "Trả List bất biến từ photosOf()"],
    examples: [{ input: "saveListing(L1, \"T2\", [\"ok1\", \"\"])", output: "throws -> L1 vẫn giữ nguyên \"T1\" và bộ ảnh cũ" }],
    starterCode: `import java.util.*;

public class Solution {
    public static class MultiPhotoStore {
        public void saveListing(String lotId, String title, List<String> newPhotos) {}
        public List<String> photosOf(String lotId) { return List.of(); }
        public String titleOf(String lotId) { return null; }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static class MultiPhotoStore {
        private final Map<String, String> titles = new HashMap<>();
        private final Map<String, List<String>> photos = new HashMap<>();

        public void saveListing(String lotId, String title, List<String> newPhotos) {
            if (lotId == null || lotId.isBlank() || title == null || title.isBlank()) {
                throw new IllegalArgumentException("Thiếu mã phiên hoặc tiêu đề.");
            }
            List<String> validated = null;
            if (newPhotos != null) {
                if (newPhotos.size() > 5) throw new IllegalArgumentException("Tối đa 5 ảnh cho mỗi phiên.");
                validated = new ArrayList<>(newPhotos.size());
                for (String p : newPhotos) {
                    if (p == null || p.isBlank() || p.length() > 100) {
                        throw new IllegalArgumentException("Ảnh không hợp lệ.");
                    }
                    validated.add(p);
                }
            }
            // Apply atomically only after full validation succeeds
            titles.put(lotId, title);
            if (validated != null) {
                if (validated.isEmpty()) photos.remove(lotId);
                else photos.put(lotId, List.copyOf(validated));
            }
        }

        public List<String> photosOf(String lotId) {
            return photos.getOrDefault(lotId, List.of());
        }
        public String titleOf(String lotId) { return titles.get(lotId); }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static class MultiPhotoStore {
        private final Map<String, String> titles = new HashMap<>();
        private final Map<String, List<String>> photos = new HashMap<>();
        public void saveListing(String id, String t, List<String> p) {
            titles.put(id, t);
            if (p != null) photos.put(id, p);
        }
        public List<String> photosOf(String id) { return photos.getOrDefault(id, List.of()); }
        public String titleOf(String id) { return titles.get(id); }
    }
}`,
    hints: [
      "Kiểm tra (validate) toàn bộ `newPhotos` (`size <= 5`, mỗi phần tử không blank & `<= 100`) TRƯỚC khi ghi `titles.put(lotId, title)` để đạt tính nguyên tử sạch sẽ!",
      "Phân biệt 3 trường hợp: `newPhotos == null` (giữ nguyên ảnh cũ), `isEmpty()` (xóa hết ảnh), còn lại thay thế.",
      "Lưu bằng `List.copyOf(validated)` để bên ngoài không thể `add()` thêm ảnh thứ 6 vào danh sách nội bộ."
    ],
    guided: {
      prereq: "Mở rộng quan hệ 1-1 (`lot -> photo`) sang 1-N (`lot -> lot_photo(lot, idx, image)`) vẫn giữ nguyên ngữ nghĩa `null` / rỗng / thay thế.",
      pseudocode: "validate all photos (<=5, non-blank, <=100) -> then commit title & photos",
      lineNotes: ["Nếu đổi trên SQLite thật: đổi khóa chính bảng `photo` thành `PRIMARY KEY(lot, idx)` với `FOREIGN KEY(lot) REFERENCES lot(id) ON DELETE CASCADE`!"]
    },
    tests: [
      tc("Lưu 3 ảnh rồi cập nhật tiêu đề với newPhotos=null giữ nguyên 3 ảnh", "3 photos + null", "kept", `var s = new Solution.MultiPhotoStore(); s.saveListing("L1", "V1", List.of("a","b","c")); s.saveListing("L1", "V2", null); assertEq("V2", s.titleOf("L1")); assertEq(List.of("a","b","c"), s.photosOf("L1"));`),
      tc("Truyền danh sách rỗng xóa hết ảnh cũ", "empty list clears", "[]", `var s = new Solution.MultiPhotoStore(); s.saveListing("L1", "V1", List.of("a")); s.saveListing("L1", "V2", List.of()); assertEq(List.of(), s.photosOf("L1"));`),
      tc("Quá 5 ảnh -> từ chối và KHÔNG đổi tiêu đề cũ!", "6 photos rollback", "V1 & old photos kept", `var s = new Solution.MultiPhotoStore(); s.saveListing("L1", "V1", List.of("a")); assertThrowsMsg(() -> s.saveListing("L1", "V2", List.of("1","2","3","4","5","6")), "5 ảnh"); assertEq("V1", s.titleOf("L1")); assertEq(List.of("a"), s.photosOf("L1"));`, false, "trap"),
      tc("Ảnh thứ 2 rỗng hoặc > 100 ký tự -> từ chối nguyên tử", "bad element", "unchanged", `var s = new Solution.MultiPhotoStore(); s.saveListing("L1", "V1", List.of("a")); assertThrowsMsg(() -> s.saveListing("L1", "V2", List.of("ok", "")), "không hợp lệ"); assertThrowsMsg(() -> s.saveListing("L1", "V2", List.of("x".repeat(101))), "không hợp lệ"); assertEq("V1", s.titleOf("L1"));`, true),
      tc("Defensive copy: sửa List gốc bên ngoài không ảnh hưởng kho lưu trữ", "immutability", "protected", `var s = new Solution.MultiPhotoStore(); var raw = new ArrayList<>(List.of("a","b")); s.saveListing("L1", "V1", raw); raw.add("hack"); assertEq(2, s.photosOf("L1").size()); assertThrowsType(() -> s.photosOf("L1").add("x"), UnsupportedOperationException.class);`, true, "edge"),
      tc("5 ảnh hợp lệ đúng biên", "5 photos exact", "size 5", `var s = new Solution.MultiPhotoStore(); s.saveListing("L1", "V1", List.of("1","2","3","4","5")); assertEq(5, s.photosOf("L1").size());`, true, "edge")
    ],
    stepExplanation: ["Validate toàn bộ trước khi commit và sao chép bất biến để bảo vệ trạng thái kho."],
    commonMistakes: ["Cập nhật `titles.put` trước rồi mới duyệt kiểm tra `newPhotos` làm rò rỉ tiêu đề mới khi ảnh lỗi."],
    followUp: ["Trên SQLite thật, cần đổi DDL bảng `photo` như thế nào để hỗ trợ tối đa 5 ảnh mà vẫn giữ `ON DELETE CASCADE`?"]
  }),

  // ==================== 2 DEFENSE PRACTICAL EXAMS (BẮT BUỘC) ====================
  makeProblem({
    id: "P4-17", title: "[Đề thi thực hành #1 — Tú] MiniBrokerMux: Wire + Multiplexing + Coalescing Push",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "exam", difficulty: "Khó", targetMinutes: 26,
    topics: ["Defense Exam", "Wire Framing", "Multiplexing", "ArrayBlockingQueue(1)", "Concurrency"],
    btlLink: "Bài thi tổng hợp phần Mạng & Đa luồng của P4 (`Wire` + `AuctionClient` + `AuctionServer` push coalescing).",
    relatedClass: "AuctionClient & AuctionServer & Wire", relatedMethod: "call() / notifyPeers() / Wire.send()", sourcePath: "src/Client/network/AuctionClient.java", slide: 12,
    description: "Xây dựng lớp `MiniBrokerMux` kết hợp 3 mảnh ghép cốt lõi của tầng mạng 8SYSTEM:\n1) **Client Request Multiplexing**: `call(String action, long timeoutMs)` dùng `AtomicLong` (từ 1) + `ConcurrentHashMap<Long, CompletableFuture<String>>`, put trước khi ghi, unwrap `ExecutionException`, dọn trong `finally`.\n2) **Thread-Safe Wire Framing**: phương thức `sendFrame(Writer out, long id, String tag, String body)` đồng bộ trên `out`, thoát `\\n`/`\\r` để ghi đúng 1 dòng `id|tag|body\\n` và `flush()`.\n3) **Coalescing Push Queue**: `offerPush()` đẩy vào `ArrayBlockingQueue<Boolean>(1)` (non-blocking!), `pollPush()` lấy tín hiệu; khi `receiveLine(String line)` nhận dòng có `id == 0` -> tăng bộ đếm `pushReceived()`, còn `id > 0` với `tag.equals(\"OK\")` -> hoàn tất future với `body`, `tag.equals(\"ERR\")` -> fail future với `IllegalArgumentException(body)`.\n4) **Disconnect**: `disconnect()` đóng an toàn đúng 1 lần, fail toàn bộ pending futures với `IOException`.",
    contract: "MiniBrokerMux: constructor(Writer wireOut), call, offerPush, pollPush, receiveLine, disconnect, pushReceived, pendingSize",
    constraints: ["An toàn tuyệt đối khi 12 luồng gọi call() + 1 luồng push song song vào cùng 1 Writer", "Mỗi dòng ghi ra wireOut đều phải hợp lệ dạng id|REQ|action"],
    examples: [{ input: "call(\"list\", 1000) ghi '1|REQ|list\\n', receiveLine(\"1|OK|[]\") -> trả \"[]\"", output: "\"[]\"" }],
    starterCode: `import java.io.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Solution {
    public static class MiniBrokerMux {
        public MiniBrokerMux(Writer wireOut) {
            // TODO
        }
        public static void sendFrame(Writer out, long id, String tag, String body) throws IOException {
            // TODO
        }
        public String call(String action, long timeoutMs) throws Exception {
            // TODO
            return null;
        }
        public boolean offerPush() { return false; }
        public boolean pollPush() { return false; }
        public void receiveLine(String line) {
            // TODO
        }
        public void disconnect() {
            // TODO
        }
        public int pushReceived() { return 0; }
        public int pendingSize() { return 0; }
    }
}`,
    referenceCode: String.raw`import java.io.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Solution {
    public static class MiniBrokerMux {
        private final Writer wireOut;
        private final ConcurrentMap<Long, CompletableFuture<String>> pending = new ConcurrentHashMap<>();
        private final AtomicLong nextId = new AtomicLong();
        private final BlockingQueue<Boolean> pushQueue = new ArrayBlockingQueue<>(1);
        private final AtomicInteger pushCount = new AtomicInteger();
        private final AtomicBoolean closed = new AtomicBoolean(false);

        public MiniBrokerMux(Writer wireOut) { this.wireOut = wireOut; }

        public static void sendFrame(Writer out, long id, String tag, String body) throws IOException {
            String safe = body == null ? "" : body.replace("\r", " ").replace("\n", " ");
            String frame = id + "|" + tag + "|" + safe + "\n";
            synchronized (out) {
                out.write(frame);
                out.flush();
            }
        }

        public String call(String action, long timeoutMs) throws Exception {
            if (closed.get()) throw new IOException("Đã mất kết nối.");
            long id = nextId.incrementAndGet();
            var fut = new CompletableFuture<String>();
            pending.put(id, fut);
            try {
                if (closed.get()) throw new IOException("Đã mất kết nối.");
                sendFrame(wireOut, id, "REQ", action);
                return fut.get(timeoutMs, TimeUnit.MILLISECONDS);
            } catch (ExecutionException e) {
                if (e.getCause() instanceof Exception cause) throw cause;
                throw e;
            } finally {
                pending.remove(id);
            }
        }

        public boolean offerPush() { return pushQueue.offer(true); }
        public boolean pollPush() { return pushQueue.poll() != null; }

        public void receiveLine(String line) {
            if (line == null || line.isBlank()) return;
            String[] p = line.split("\\|", 3);
            if (p.length < 3) return;
            long id;
            try { id = Long.parseLong(p[0]); } catch (NumberFormatException e) { return; }
            if (id == 0) {
                pushCount.incrementAndGet();
                return;
            }
            var fut = pending.remove(id);
            if (fut == null) return;
            if ("OK".equals(p[1])) fut.complete(p[2]);
            else fut.completeExceptionally(new IllegalArgumentException(p[2]));
        }

        public void disconnect() {
            if (closed.compareAndSet(false, true)) {
                pending.values().forEach(f -> f.completeExceptionally(new IOException("Mất kết nối máy chủ.")));
                pending.clear();
            }
        }

        public int pushReceived() { return pushCount.get(); }
        public int pendingSize() { return pending.size(); }
    }
}`,
    wrongCode: `import java.io.*;
public class Solution {
    public static class MiniBrokerMux {
        public MiniBrokerMux(Writer w) {}
        public static void sendFrame(Writer o, long id, String t, String b) throws IOException { o.write(id + "|" + t + "|" + b + "\n"); }
        public String call(String a, long t) { return ""; }
        public boolean offerPush() { return true; }
        public boolean pollPush() { return false; }
        public void receiveLine(String l) {}
        public void disconnect() {}
        public int pushReceived() { return 0; }
        public int pendingSize() { return 0; }
    }
}`,
    hints: [
      "`sendFrame` ghép xong toàn bộ chuỗi `frame` trước rồi mới vào `synchronized (out)` để ghi & `flush()`.",
      "Trong `receiveLine`: dùng `line.split(\"\\\\|\", 3)` để không cắt mất dấu `|` nếu có trong `body`.",
      "Nhớ dọn `pending.remove(id)` trong `finally` và dùng `AtomicBoolean` trong `disconnect()`."
    ],
    guided: {
      prereq: "Tổng hợp hoàn chỉnh đường đi của 1 gói tin 8SYSTEM: `Wire.send` -> `AuctionClient.call` -> `receiveLine` -> `ArrayBlockingQueue(1)`.",
      pseudocode: "synchronized(out) framing + AtomicLong/ConcurrentHashMap mux + ArrayBlockingQueue(1) push + AtomicBoolean disconnect",
      lineNotes: ["Vượt qua bài này không gợi ý chứng tỏ Tú đã làm chủ hoàn toàn kiến trúc mạng đa luồng P4!"]
    },
    tests: [
      tc("Gửi & nhận out-of-order giữa 8 luồng song song + khung wire nguyên vẹn 100%", "8 concurrent calls", "all matched & intact wire", String.raw`var sw = new StringWriter(); var mux = new Solution.MiniBrokerMux(sw); var pool = Executors.newFixedThreadPool(8); List<Future<String>> futs = new ArrayList<>(); for (int i = 0; i < 8; i++) { final int k = i; futs.add(pool.submit(() -> mux.call("cmd" + k, 2000))); } long dl = System.currentTimeMillis() + 1000; while (sw.toString().split("\n").length < 8 && System.currentTimeMillis() < dl) Thread.sleep(5); String[] lines = sw.toString().trim().split("\n"); assertEq(8, lines.length); for (int i = lines.length - 1; i >= 0; i--) { String[] p = lines[i].split("\\|", 3); assertEq("REQ", p[1]); mux.receiveLine(p[0] + "|OK|ANS_" + p[2]); } for (int i = 0; i < 8; i++) assertEq("ANS_cmd" + i, futs.get(i).get()); pool.shutdown(); assertEq(0, mux.pendingSize());`),
      tc("Coalescing push queue sức chứa 1", "offerPush x10 -> pollPush x1", "true then false", `var mux = new Solution.MiniBrokerMux(new StringWriter()); assertTrue(mux.offerPush(), "first"); for (int i = 0; i < 10; i++) assertFalse(mux.offerPush(), "coalesced"); assertTrue(mux.pollPush(), "poll 1"); assertFalse(mux.pollPush(), "now empty"); assertTrue(mux.offerPush(), "can offer again");`),
      tc("Nhận gói push id=0 không ảnh hưởng các request đang chờ", "id=0 push", "pushReceived==2", `var mux = new Solution.MiniBrokerMux(new StringWriter()); mux.receiveLine("0|PUSH|changed"); mux.receiveLine("0|PUSH|changed"); assertEq(2, mux.pushReceived());`),
      tc("Gói ERR trả về ném IllegalArgumentException đúng thông điệp", "ERR frame", "IllegalArgumentException", `var sw = new StringWriter(); var mux = new Solution.MiniBrokerMux(sw); var pool = Executors.newSingleThreadExecutor(); Future<Throwable> f = pool.submit(() -> { try { mux.call("bad", 2000); return null; } catch (Throwable e) { return e; } }); Thread.sleep(40); mux.receiveLine("1|ERR|Không đủ quyền"); Throwable ex = f.get(); assertTrue(ex instanceof IllegalArgumentException && ex.getMessage().equals("Không đủ quyền"), "err msg"); pool.shutdown();`),
      tc("Disconnect đánh thức ngay các call đang treo với IOException & dọn sạch pending", "disconnect fast fail", "IOException", `var mux = new Solution.MiniBrokerMux(new StringWriter()); var pool = Executors.newSingleThreadExecutor(); Future<Throwable> f = pool.submit(() -> { try { mux.call("hang", 5000); return null; } catch (Throwable e) { return e; } }); Thread.sleep(40); mux.disconnect(); assertTrue(f.get() instanceof IOException, "IOException"); assertEq(0, mux.pendingSize()); pool.shutdown();`, true, "trap"),
      tc("Timeout tự dọn pending và dòng trễ/hỏng không làm sập receiveLine", "timeout + malformed", "safe & 0 leak", `var mux = new Solution.MiniBrokerMux(new StringWriter()); boolean to = false; try { mux.call("slow", 40); } catch (TimeoutException e) { to = true; } assertTrue(to, "timeout"); assertEq(0, mux.pendingSize()); mux.receiveLine("1|OK|too_late"); mux.receiveLine("garbage"); mux.receiveLine(null);`, true, "edge"),
      tc("Body chứa dấu | và \\n được đóng khung & nhận trọn vẹn", "pipe in body", "preserved", `var sw = new StringWriter(); Solution.MiniBrokerMux.sendFrame(sw, 9, "OK", "a|b\\nc"); assertEq("9|OK|a|b c\\n", sw.toString());`, true)
    ],
    stepExplanation: ["Hoàn chỉnh cả 4 cơ chế mạng/đồng bộ của tầng giao tiếp TCP trong 8SYSTEM."],
    commonMistakes: ["Quên `flush()` hoặc quên đồng bộ `wireOut` làm các dòng lệnh của 8 luồng trộn lẫn vào nhau."],
    followUp: ["Giải thích toàn bộ hành trình 1 cú bấm 'Đặt giá' từ `RoomController` -> `AuctionClient` -> `Wire` -> `AuctionServer` -> `AuctionManager` -> `AuctionStore` -> Push `id=0` về các Client khác!"]
  }),

  makeProblem({
    id: "P4-18", title: "[Đề thi thực hành #2 — Tú] MiniServerCore: RWLock + ACID Pay + Audit + PENDING Filter",
    member: "tu", part: "p4", mandatory: true, priority: "S", category: "exam", difficulty: "Khó", targetMinutes: 26,
    topics: ["Defense Exam", "ReentrantReadWriteLock", "ACID Transaction", "Audit", "Visibility Filter"],
    btlLink: "Bài thi tổng hợp phần Server & Kho dữ liệu SQLite của P4 (`AuctionServer` + `AuctionStore`).",
    relatedClass: "AuctionServer & AuctionStore", relatedMethod: "sessions / list / lockAccount / pay() / removeWithAudit()", sourcePath: "src/Server/repository/AuctionStore.java", slide: 13,
    description: "Xây dựng lớp `MiniServerCore` kết hợp đầy đủ 4 trụ cột lưu trữ & kiểm soát phiên của P4:\n1) **Khóa phiên**: `ReentrantReadWriteLock(true)` bảo vệ mọi thao tác đọc (`listVisible`) bằng `readLock` và thu hồi (`lockAccount`) bằng `writeLock`.\n2) **Lọc hiển thị `listVisible(String sessionId)`**: kiểm phiên mở & chưa bị khóa; trả danh sách `lotId` theo thứ tự thêm vào, ẩn phiên `PENDING` trừ khi caller là `ADMIN` hoặc chính `seller`.\n3) **Thanh toán ACID `payLot(String sessionId, String lotId, boolean failOnCommit)`**: chỉ cho người thắng (`leader`) của phiên `FINISHED`, kiểm `balance >= price` và `Math.addExact(sellerBal, price)`, trừ ví buyer + cộng ví seller + đổi lot `PAID` nguyên tử (rollback 100% nếu `failOnCommit == true`!).\n4) **Khóa tài khoản `lockAccount(String adminSessionId, String targetUser)`**: chỉ `ADMIN`, cấm khóa `ADMIN`, cấm khóa nếu `targetUser` đang có phiên `RUNNING`/`FINISHED` mà `targetUser` là `leader`, cập nhật `locked = true` và đóng toàn bộ phiên của `targetUser`.\n5) **Xóa có kiểm toán `deleteWithAudit(String adminSessionId, String lotId, boolean failDelete)`**: chỉ `ADMIN`, cấm xóa `PAID`, ghi audit `DELETE` và xóa `lot` nguyên tử (lỗi xóa phải rollback audit!).",
    contract: "MiniServerCore: addAccount, addLot, openSession, isSessionOpen, balance, lotStatus, auditCount, listVisible, payLot, lockAccount, deleteWithAudit",
    constraints: ["Mọi lỗi nghiệp vụ ném IllegalArgumentException/IllegalStateException/ArithmeticException", "Không rò rỉ lock khi có exception"],
    examples: [{ input: "payLot thất bại -> rollback ví & lot; lockAccount user đang dẫn đầu -> chặn", output: "Toàn vẹn dữ liệu 100%" }],
    starterCode: `import java.util.*;
import java.util.concurrent.locks.*;

public class Solution {
    public static class MiniServerCore {
        public void addAccount(String name, String role, long balance) {}
        public void addLot(String id, String seller, String status, String leader, long price) {}
        public void openSession(String sessionId, String user) {}
        public boolean isSessionOpen(String sessionId) { return false; }
        public long balance(String user) { return 0; }
        public String lotStatus(String lotId) { return null; }
        public int auditCount() { return 0; }
        public List<String> listVisible(String sessionId) { return List.of(); }
        public void payLot(String sessionId, String lotId, boolean failOnCommit) {}
        public void lockAccount(String adminSessionId, String targetUser) {}
        public void deleteWithAudit(String adminSessionId, String lotId, boolean failDelete) {}
    }
}`,
    referenceCode: `import java.util.*;
import java.util.concurrent.locks.*;

public class Solution {
    public static class MiniServerCore {
        private static final class Acc {
            final String role;
            long balance;
            boolean locked;
            Acc(String role, long balance) { this.role = role; this.balance = balance; }
        }
        private static final class Lot {
            final String id, seller, leader;
            final long price;
            String status;
            Lot(String id, String seller, String status, String leader, long price) {
                this.id = id; this.seller = seller; this.status = status; this.leader = leader; this.price = price;
            }
        }
        private static final class Sess {
            final String id, user;
            volatile boolean open = true;
            Sess(String id, String user) { this.id = id; this.user = user; }
        }

        private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true);
        private final Map<String, Acc> accounts = new HashMap<>();
        private final Map<String, Lot> lots = new LinkedHashMap<>();
        private final Map<String, Sess> sessions = new HashMap<>();
        private final List<String> audits = new ArrayList<>();

        public void addAccount(String name, String role, long balance) {
            rw.writeLock().lock();
            try { accounts.put(name, new Acc(role, balance)); }
            finally { rw.writeLock().unlock(); }
        }
        public void addLot(String id, String seller, String status, String leader, long price) {
            rw.writeLock().lock();
            try { lots.put(id, new Lot(id, seller, status, leader, price)); }
            finally { rw.writeLock().unlock(); }
        }
        public void openSession(String sessionId, String user) {
            rw.writeLock().lock();
            try {
                Acc a = accounts.get(user);
                if (a == null || a.locked) throw new IllegalArgumentException("Không thể đăng nhập.");
                sessions.put(sessionId, new Sess(sessionId, user));
            } finally { rw.writeLock().unlock(); }
        }
        public boolean isSessionOpen(String sessionId) {
            rw.readLock().lock();
            try { Sess s = sessions.get(sessionId); return s != null && s.open; }
            finally { rw.readLock().unlock(); }
        }
        public long balance(String user) {
            rw.readLock().lock();
            try { return accounts.get(user).balance; }
            finally { rw.readLock().unlock(); }
        }
        public String lotStatus(String lotId) {
            rw.readLock().lock();
            try { Lot l = lots.get(lotId); return l == null ? null : l.status; }
            finally { rw.readLock().unlock(); }
        }
        public int auditCount() {
            rw.readLock().lock();
            try { return audits.size(); }
            finally { rw.readLock().unlock(); }
        }

        private Sess requireActiveSession(String sid) {
            Sess s = sessions.get(sid);
            if (s == null || !s.open) throw new IllegalArgumentException("Phiên đã hết hiệu lực.");
            Acc a = accounts.get(s.user);
            if (a == null || a.locked) throw new IllegalArgumentException("Tài khoản đã bị khóa.");
            return s;
        }

        public List<String> listVisible(String sessionId) {
            rw.readLock().lock();
            try {
                Sess s = requireActiveSession(sessionId);
                Acc a = accounts.get(s.user);
                List<String> out = new ArrayList<>();
                for (Lot l : lots.values()) {
                    if (!"PENDING".equals(l.status) || "ADMIN".equals(a.role) || l.seller.equals(s.user)) {
                        out.add(l.id);
                    }
                }
                return out;
            } finally { rw.readLock().unlock(); }
        }

        public synchronized void payLot(String sessionId, String lotId, boolean failOnCommit) {
            rw.readLock().lock();
            try {
                Sess s = requireActiveSession(sessionId);
                Lot lot = lots.get(lotId);
                if (lot == null) throw new IllegalArgumentException("Không tìm thấy phiên.");
                if (!"FINISHED".equals(lot.status) || !s.user.equals(lot.leader)) {
                    throw new IllegalArgumentException("Chỉ người thắng được xác nhận thanh toán.");
                }
                Acc buyer = accounts.get(s.user);
                Acc seller = accounts.get(lot.seller);
                long oldBuyer = buyer.balance;
                long oldSeller = seller.balance;
                String oldStatus = lot.status;
                try {
                    if (oldBuyer < lot.price) throw new IllegalArgumentException("Số dư không đủ.");
                    long nextSeller = Math.addExact(oldSeller, lot.price);
                    buyer.balance = oldBuyer - lot.price;
                    seller.balance = nextSeller;
                    if (failOnCommit) throw new IllegalStateException("Commit error");
                    lot.status = "PAID";
                } catch (RuntimeException ex) {
                    buyer.balance = oldBuyer;
                    seller.balance = oldSeller;
                    lot.status = oldStatus;
                    throw ex;
                }
            } finally { rw.readLock().unlock(); }
        }

        public void lockAccount(String adminSessionId, String targetUser) {
            rw.writeLock().lock();
            try {
                Sess s = requireActiveSession(adminSessionId);
                if (!"ADMIN".equals(accounts.get(s.user).role)) throw new IllegalArgumentException("Cần quyền quản trị.");
                Acc target = accounts.get(targetUser);
                if (target == null || "ADMIN".equals(target.role)) throw new IllegalArgumentException("Không thể khóa tài khoản này.");
                boolean hasHeld = lots.values().stream().anyMatch(l ->
                        ("RUNNING".equals(l.status) || "FINISHED".equals(l.status)) && targetUser.equals(l.leader));
                if (hasHeld) throw new IllegalArgumentException("Tài khoản còn tiền giữ cho phiên đấu.");
                target.locked = true;
                for (Sess ps : sessions.values()) {
                    if (!ps.id.equals(adminSessionId) && targetUser.equals(ps.user)) ps.open = false;
                }
            } finally { rw.writeLock().unlock(); }
        }

        public synchronized void deleteWithAudit(String adminSessionId, String lotId, boolean failDelete) {
            rw.readLock().lock();
            try {
                Sess s = requireActiveSession(adminSessionId);
                if (!"ADMIN".equals(accounts.get(s.user).role)) throw new IllegalArgumentException("Cần quyền quản trị.");
                Lot lot = lots.get(lotId);
                if (lot == null) throw new IllegalArgumentException("Không tìm thấy phiên.");
                if ("PAID".equals(lot.status)) throw new IllegalArgumentException("Không thể xóa phiên đã thanh toán.");
                int oldAudit = audits.size();
                try {
                    audits.add("DELETE:" + s.user + ":" + lotId);
                    if (failDelete) throw new IllegalStateException("Delete failed");
                    lots.remove(lotId);
                } catch (RuntimeException ex) {
                    while (audits.size() > oldAudit) audits.remove(audits.size() - 1);
                    throw ex;
                }
            } finally { rw.readLock().unlock(); }
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static class MiniServerCore {
        public void addAccount(String n, String r, long b) {}
        public void addLot(String id, String s, String st, String l, long p) {}
        public void openSession(String s, String u) {}
        public boolean isSessionOpen(String s) { return true; }
        public long balance(String u) { return 0; }
        public String lotStatus(String id) { return ""; }
        public int auditCount() { return 0; }
        public List<String> listVisible(String s) { return List.of(); }
        public void payLot(String s, String l, boolean f) {}
        public void lockAccount(String a, String t) {}
        public void deleteWithAudit(String a, String l, boolean f) {}
    }
}`,
    hints: [
      "Mỗi phương thức đọc lấy `rw.readLock()`, riêng `lockAccount` lấy `rw.writeLock()` và thu hồi tất cả phiên của `targetUser`.",
      "Trong `payLot`: dùng snapshot `(oldBuyer, oldSeller, oldStatus)` và `Math.addExact(oldSeller, lot.price)` để rollback tuyệt đối khi lỗi.",
      "Trong `deleteWithAudit`: kiểm `ADMIN`, cấm `PAID`, rollback `audits` nếu `failDelete == true`."
    ],
    guided: {
      prereq: "Kết hợp đầy đủ tầng quyền phiên, lọc hiển thị, giao dịch ACID và kiểm toán của `AuctionServer` + `AuctionStore`.",
      pseudocode: "RWLock(true) + PENDING filter + ACID pay(Math.addExact) + lockAccount(held check + revoke) + ACID deleteWithAudit",
      lineNotes: ["Chú ý: sau khi `payLot` đổi lot sang `PAID`, `targetUser` không còn bị giữ tiền nên `lockAccount` sau đó sẽ được phép khóa!"]
    },
    tests: [
      tc("listVisible ẩn PENDING với bidder nhưng hiện cho seller sở hữu & admin", "visibility", "filtered", `var c = new Solution.MiniServerCore(); c.addAccount("adm","ADMIN",0); c.addAccount("s1","SELLER",0); c.addAccount("b1","BIDDER",500); c.addLot("L1","s1","PENDING",null,100); c.addLot("L2","s1","RUNNING","b1",200); c.openSession("SA","adm"); c.openSession("SS","s1"); c.openSession("SB","b1"); assertEq(List.of("L2"), c.listVisible("SB")); assertEq(List.of("L1","L2"), c.listVisible("SS")); assertEq(List.of("L1","L2"), c.listVisible("SA"));`),
      tc("payLot lỗi commit -> rollback sạch ví và trạng thái FINISHED", "pay rollback", "intact", `var c = new Solution.MiniServerCore(); c.addAccount("s1","SELLER",10); c.addAccount("b1","BIDDER",500); c.addLot("L1","s1","FINISHED","b1",200); c.openSession("SB","b1"); assertThrowsType(() -> c.payLot("SB","L1",true), IllegalStateException.class); assertEq(500L, c.balance("b1")); assertEq(10L, c.balance("s1")); assertEq("FINISHED", c.lotStatus("L1"));`),
      tc("payLot thành công -> sau đó mới cho phép lockAccount người mua!", "pay then lock", "PAID then locked", `var c = new Solution.MiniServerCore(); c.addAccount("adm","ADMIN",0); c.addAccount("s1","SELLER",10); c.addAccount("b1","BIDDER",500); c.addLot("L1","s1","FINISHED","b1",200); c.openSession("SA","adm"); c.openSession("SB","b1"); assertThrowsMsg(() -> c.lockAccount("SA","b1"), "tiền giữ"); c.payLot("SB","L1",false); assertEq(300L, c.balance("b1")); assertEq(210L, c.balance("s1")); assertEq("PAID", c.lotStatus("L1")); c.lockAccount("SA","b1"); assertFalse(c.isSessionOpen("SB"), "revoked"); assertThrowsMsg(() -> c.listVisible("SB"), "hiệu lực");`, false, "trap"),
      tc("deleteWithAudit cấm xóa PAID, rollback audit khi failDelete=true, xóa sạch khi false", "delete audit", "exact ACID", `var c = new Solution.MiniServerCore(); c.addAccount("adm","ADMIN",0); c.addAccount("s1","SELLER",0); c.addLot("L1","s1","PAID","b1",100); c.addLot("L2","s1","CANCELED",null,100); c.openSession("SA","adm"); assertThrowsMsg(() -> c.deleteWithAudit("SA","L1",false), "thanh toán"); assertThrowsType(() -> c.deleteWithAudit("SA","L2",true), IllegalStateException.class); assertEq(0, c.auditCount()); assertEq("CANCELED", c.lotStatus("L2")); c.deleteWithAudit("SA","L2",false); assertEq(1, c.auditCount()); assertEq(null, c.lotStatus("L2"));`),
      tc("Tràn long ví seller khi thanh toán -> ném ArithmeticException & rollback", "seller overflow", "rollback", `var c = new Solution.MiniServerCore(); c.addAccount("s1","SELLER",Long.MAX_VALUE - 5); c.addAccount("b1","BIDDER",500); c.addLot("L1","s1","FINISHED","b1",100); c.openSession("SB","b1"); assertThrowsType(() -> c.payLot("SB","L1",false), ArithmeticException.class); assertEq(500L, c.balance("b1")); assertEq("FINISHED", c.lotStatus("L1"));`, true, "edge"),
      tc("Cấm khóa ADMIN & cấm non-admin xóa phiên", "role guards", "throws", `var c = new Solution.MiniServerCore(); c.addAccount("adm","ADMIN",0); c.addAccount("adm2","ADMIN",0); c.addAccount("b1","BIDDER",0); c.addLot("L1","s1","OPEN",null,100); c.openSession("SA","adm"); c.openSession("SB","b1"); assertThrowsMsg(() -> c.lockAccount("SA","adm2"), "Không thể khóa"); assertThrowsMsg(() -> c.deleteWithAudit("SB","L1",false), "quản trị");`, true)
    ],
    stepExplanation: ["Kết hợp trọn vẹn 4 cơ chế cốt lõi của `AuctionServer` và `AuctionStore` trong 1 lõi an toàn."],
    commonMistakes: ["Quên rollback `audits` khi `failDelete == true` hoặc quên giải phóng lock trong `finally`."],
    followUp: ["Trên hệ thống 8SYSTEM thật, nếu 2 người thắng cùng thanh toán cho CÙNG 1 người bán cùng lúc, cơ chế nào đảm bảo không bị mất cộng dồn tiền trong SQLite?"]
  }),

  // ==================== 5 BACKUP (DỰ PHÒNG) ====================
  makeProblem({
    id: "P4-19", title: "[Dự phòng] Phân tầng xử lý ngoại lệ an toàn trên AuctionServer",
    member: "tu", part: "p4", mandatory: false, priority: "B", category: "reading", difficulty: "Cơ bản", targetMinutes: 7,
    topics: ["Exception Mapping", "Information Disclosure"],
    btlLink: "AuctionServer.Peer.run() (dòng 94–98) trả nguyên thông điệp `AuctionException`, nhưng ẨN chi tiết `SQLException` để không lộ tên bảng/cấu trúc CSDL cho kẻ tấn công!",
    relatedClass: "AuctionServer", relatedMethod: "Peer.run() catch blocks", sourcePath: "src/Server/network/AuctionServer.java", slide: 12,
    description: "Viết `mapErrorForClient(Exception ex)` mô phỏng chính xác 3 nhánh `catch` trong `AuctionServer.java`:\n- Nếu `ex` là `IllegalStateException` (đại diện `AuctionException` nghiệp vụ) → trả nguyên `ex.getMessage()`.\n- Nếu `ex` là `java.sql.SQLException` → trả `\"Không thể truy cập cơ sở dữ liệu.\"` (TUYỆT ĐỐI không lộ `ex.getMessage()`!).\n- Mọi `RuntimeException` khác (ví dụ `NullPointerException`, `JsonSyntaxException`) → trả `\"Dữ liệu yêu cầu không hợp lệ.\"`.",
    contract: "public static String mapErrorForClient(Exception ex)",
    constraints: ["Không để lộ tên bảng hay câu lệnh SQL ra thông điệp trả về Client"],
    examples: [{ input: "new java.sql.SQLException(\"UNIQUE constraint failed: account.name\")", output: "\"Không thể truy cập cơ sở dữ liệu.\"" }],
    starterCode: `import java.sql.SQLException;

public class Solution {
    public static String mapErrorForClient(Exception ex) {
        // TODO
        return "";
    }
}`,
    referenceCode: `import java.sql.SQLException;

public class Solution {
    public static String mapErrorForClient(Exception ex) {
        if (ex instanceof IllegalStateException) return ex.getMessage();
        if (ex instanceof SQLException) return "Không thể truy cập cơ sở dữ liệu.";
        return "Dữ liệu yêu cầu không hợp lệ.";
    }
}`,
    wrongCode: `public class Solution {
    public static String mapErrorForClient(Exception ex) { return ex.getMessage(); }
}`,
    hints: [
      "Kiểm `instanceof IllegalStateException` đầu tiên vì `IllegalStateException` là lớp con của `RuntimeException`!",
      "Với `SQLException`, TUYỆT ĐỐI không trả `ex.getMessage()` — luôn trả chuỗi cố định `\"Không thể truy cập cơ sở dữ liệu.\"`.",
      "Mọi ngoại lệ khác rơi về nhánh mặc định `\"Dữ liệu yêu cầu không hợp lệ.\"`."
    ],
    guided: { prereq: "Nguyên tắc bảo mật OWASP: không trả stacktrace hay lỗi SQL thô ra phản hồi mạng.", pseudocode: "AuctionException -> msg | SQLException -> generic DB msg | RuntimeException -> generic payload msg", lineNotes: ["Chi tiết SQL chỉ ghi vào `System.err` ở phía Server để lập trình viên tra cứu!"] },
    tests: [
      tc("Lỗi nghiệp vụ trả đúng thông điệp tiếng Việt", "IllegalStateException", "raw message", `assertEq("Số dư khả dụng không đủ.", Solution.mapErrorForClient(new IllegalStateException("Số dư khả dụng không đủ.")));`),
      tc("SQLException che kín tên bảng SQL", "SQLException", "generic DB error", `String r = Solution.mapErrorForClient(new java.sql.SQLException("UNIQUE constraint failed: wallet_entry.ref")); assertEq("Không thể truy cập cơ sở dữ liệu.", r); assertFalse(r.contains("wallet_entry"), "no leak");`),
      tc("NullPointerException / IllegalArgumentException -> thông điệp chung", "RuntimeException", "generic payload error", `assertEq("Dữ liệu yêu cầu không hợp lệ.", Solution.mapErrorForClient(new NullPointerException("npe"))); assertEq("Dữ liệu yêu cầu không hợp lệ.", Solution.mapErrorForClient(new IllegalArgumentException("bad")));`),
      tc("NumberFormatException -> thông điệp chung", "NFE", "generic", `assertEq("Dữ liệu yêu cầu không hợp lệ.", Solution.mapErrorForClient(new NumberFormatException("x")));`, true),
      tc("SQLException rỗng message vẫn trả chuẩn", "empty SQL msg", "generic DB", `assertEq("Không thể truy cập cơ sở dữ liệu.", Solution.mapErrorForClient(new java.sql.SQLException()));`, true, "edge"),
      tc("Lỗi nghiệp vụ thứ 2", "business msg", "exact", `assertEq("Cần quyền quản trị.", Solution.mapErrorForClient(new IllegalStateException("Cần quyền quản trị.")));`, true)
    ],
    stepExplanation: ["Phân biệt đúng 3 nhánh ngoại lệ để vừa thân thiện người dùng vừa không rò rỉ nội bộ CSDL."],
    commonMistakes: ["Đặt `if (ex instanceof RuntimeException)` trước `IllegalStateException` làm nuốt mất thông điệp nghiệp vụ!"],
    followUp: ["Tại sao `AuctionException` kế thừa `RuntimeException` (unchecked) thay vì `Exception` (checked)?"]
  }),

  makeProblem({
    id: "P4-20", title: "[Dự phòng] Mô phỏng khóa tệp đơn tiến trình (FileChannel.tryLock trong MainServer)",
    member: "tu", part: "p4", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["Single Instance Lock", "AutoCloseable", "MainServer"],
    btlLink: "MainServer.java dùng `FileChannel.tryLock()` trên tệp `.lock` cạnh `auction.db` để tránh 2 tiến trình Server cùng mở 1 tệp SQLite gây xung đột.",
    relatedClass: "MainServer", relatedMethod: "main() / FileChannel.tryLock()", sourcePath: "src/Server/MainServer.java", slide: 13,
    description: "Viết lớp `InstanceRegistry` mô phỏng khóa độc quyền theo đường dẫn DB chuẩn hóa (`path.trim().toLowerCase()`):\n- `tryAcquire(String dbPath)`: nếu chưa ai giữ khóa cho `dbPath` → đánh dấu đang giữ và trả `Lease` (`implements AutoCloseable`); nếu đang bị tiến trình khác giữ → trả `null`.\n- Khi gọi `lease.close()` (kể cả trong `try-with-resources`) → giải phóng khóa để tiến trình sau có thể `tryAcquire` thành công! Gọi `close()` nhiều lần vẫn an toàn (idempotent).",
    contract: "InstanceRegistry: tryAcquire(dbPath) -> Lease (AutoCloseable), activeLockCount()",
    constraints: ["An toàn đa luồng (`synchronized` hoặc `ConcurrentHashMap.newKeySet()`)", "Gọi close() 2 lần không mở nhầm khóa của người mới!"],
    examples: [{ input: "tryAcquire(\"a.db\") -> Lease; lần 2 trả null; lease.close() -> lần 3 thành công", output: "Single-instance lock hoạt động chuẩn" }],
    starterCode: `import java.util.*;

public class Solution {
    public static class InstanceRegistry {
        public interface Lease extends AutoCloseable {
            @Override void close();
        }
        public Lease tryAcquire(String dbPath) { return null; }
        public int activeLockCount() { return 0; }
    }
}`,
    referenceCode: `import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;

public class Solution {
    public static class InstanceRegistry {
        public interface Lease extends AutoCloseable {
            @Override void close();
        }
        private final Set<String> held = new HashSet<>();

        private static String norm(String p) {
            if (p == null || p.isBlank()) throw new IllegalArgumentException("Đường dẫn DB trống.");
            return p.trim().toLowerCase(Locale.ROOT);
        }

        public synchronized Lease tryAcquire(String dbPath) {
            String key = norm(dbPath);
            if (!held.add(key)) return null;
            AtomicBoolean released = new AtomicBoolean(false);
            return () -> {
                if (released.compareAndSet(false, true)) {
                    synchronized (InstanceRegistry.this) { held.remove(key); }
                }
            };
        }

        public synchronized int activeLockCount() { return held.size(); }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static class InstanceRegistry {
        public interface Lease extends AutoCloseable { @Override void close(); }
        private final Set<String> held = new HashSet<>();
        public Lease tryAcquire(String dbPath) {
            if (!held.add(dbPath)) return null;
            return () -> held.remove(dbPath);
        }
        public int activeLockCount() { return held.size(); }
    }
}`,
    hints: [
      "Chuẩn hóa `dbPath` bằng `trim().toLowerCase(Locale.ROOT)` để Windows không coi `Auction.db` và `auction.db` là 2 file khác nhau.",
      "Bẫy kinh điển: nếu `lease1.close()` giải phóng khóa, rồi `lease2` lấy lại khóa cho CÙNG `key`, sau đó ai đó gọi nhầm `lease1.close()` lần 2 -> nếu không có `AtomicBoolean released`, `lease1` sẽ xóa nhầm khóa của `lease2`!",
      "Đặt `synchronized` cho `tryAcquire`, `activeLockCount`, và cả thao tác `held.remove(key)` bên trong `close()`."
    ],
    guided: { prereq: "Quản lý tài nguyên bằng `AutoCloseable` + `try-with-resources` và bảo vệ idempotent `close()`.", pseudocode: "held.add(key) -> Lease có cờ released AtomicBoolean -> close chỉ remove đúng 1 lần", lineNotes: ["Khi `MainServer` thoát bình thường hoặc bị kill, hệ điều hành cũng tự giải phóng khóa `FileLock`!"] },
    tests: [
      tc("Tiến trình thứ 2 cùng DB bị từ chối (trả null)", "same dbPath", "null", `var r = new Solution.InstanceRegistry(); try (var l1 = r.tryAcquire("data/Auction.db")) { assertTrue(l1 != null, "acquired"); assertEq(null, r.tryAcquire("DATA/auction.db")); assertEq(1, r.activeLockCount()); } assertEq(0, r.activeLockCount());`),
      tc("Gọi lease1.close() lần 2 KHÔNG được xóa nhầm khóa của lease2!", "double close trap", "lease2 intact", `var r = new Solution.InstanceRegistry(); var l1 = r.tryAcquire("a.db"); l1.close(); var l2 = r.tryAcquire("a.db"); assertTrue(l2 != null, "l2 acquired"); l1.close(); assertEq(1, r.activeLockCount()); assertEq(null, r.tryAcquire("a.db")); l2.close(); assertEq(0, r.activeLockCount());`, false, "trap"),
      tc("2 tệp DB khác nhau được mở song song", "different dbs", "both acquired", `var r = new Solution.InstanceRegistry(); try (var a = r.tryAcquire("a.db"); var b = r.tryAcquire("b.db")) { assertTrue(a != null && b != null, "both"); assertEq(2, r.activeLockCount()); }`),
      tc("10 luồng tranh lấy cùng 1 DB -> duy nhất 1 luồng thành công", "10 threads", "exact 1 winner", `var r = new Solution.InstanceRegistry(); var latch = new CountDownLatch(1); var wins = new AtomicInteger(); List<Solution.InstanceRegistry.Lease> leases = Collections.synchronizedList(new ArrayList<>()); List<Thread> ts = new ArrayList<>(); for (int i = 0; i < 10; i++) { Thread t = new Thread(() -> { try { latch.await(); var l = r.tryAcquire("shared.db"); if (l != null) { wins.incrementAndGet(); leases.add(l); } } catch (Exception ignored) {} }); ts.add(t); t.start(); } latch.countDown(); for (Thread t : ts) t.join(); assertEq(1, wins.get()); leases.forEach(Solution.InstanceRegistry.Lease::close);`, true, "stress"),
      tc("Đường dẫn null/rỗng ném lỗi", "null/blank", "throws", `var r = new Solution.InstanceRegistry(); assertThrowsType(() -> r.tryAcquire(""), IllegalArgumentException.class);`, true, "edge"),
      tc("Đóng rồi mở lại nhiều vòng sạch sẽ", "reacquire loop", "0 at end", `var r = new Solution.InstanceRegistry(); for (int i = 0; i < 5; i++) { try (var l = r.tryAcquire("x.db")) { assertTrue(l != null, "ok"); } } assertEq(0, r.activeLockCount());`, true)
    ],
    stepExplanation: ["Kết hợp `AutoCloseable`, `synchronized` và `AtomicBoolean` để bảo đảm khóa đơn tiến trình an toàn tuyệt đối."],
    commonMistakes: ["Không bảo vệ `close()` bằng `AtomicBoolean` khiến việc gọi `close()` lặp lại phá khóa của tiến trình kế nhiệm!"],
    followUp: ["Tại sao `MainServer.java` dùng `FileChannel.tryLock()` thay vì tạo tệp cờ `server.lock` rồi xóa khi tắt?"]
  }),

  makeProblem({
    id: "P4-21", title: "[Dự phòng] Mô phỏng di trú sổ cái initializeLedger() của AuctionStore",
    member: "tu", part: "p4", mandatory: false, priority: "B", category: "implement", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Schema Migration", "Idempotent Backfill", "Escrow"],
    btlLink: "AuctionStore.initializeLedger() (dòng 36–58) khi nâng cấp CSDL cũ chưa có bảng `wallet_entry` sẽ tự cộng số dư mở đầu khớp đúng tổng tiền đang giữ ở các phiên cũ!",
    relatedClass: "AuctionStore", relatedMethod: "initializeLedger()", sourcePath: "src/Server/repository/AuctionStore.java", slide: 13,
    description: "Viết `computeOpeningCredits(List<LotOld> lots)` tính `Map<String, Long>` tổng số tiền chuyển đổi cần cấp cho mỗi người dùng khi di trú CSDL cũ:\n- Với mỗi phiên `lot` trong `lots`: gom tập `names` gồm `lot.leader` (nếu khác null) và tất cả `rule.bidder`.\n- Với mỗi `name` trong `names`: tính `held = reservation(lot, name)` theo luật 8SYSTEM (`RUNNING`/`PAUSED`/`FINISHED`). Nếu `held > 0`, cộng `held` vào tổng của `name`.\n- Trả về `Map<String, Long>` chỉ chứa các người dùng có tổng > 0.",
    contract: "computeOpeningCredits(List<LotOld> lots) -> Map<String, Long>",
    constraints: ["Không tính 2 lần nếu 1 người vừa là leader vừa có rule trên cùng 1 phiên (dùng Set<String> names!)", "Không cấp cho phiên PAID hoặc CANCELED"],
    examples: [{ input: "L1(RUNNING, leader=an, price=200, rules=[an:500, binh:150])", output: "{an: 500}" }],
    starterCode: `import java.util.*;

public class Solution {
    public record RuleOld(String bidder, long maximum) {}
    public record LotOld(String status, String leader, long price, List<RuleOld> rules) {}

    public static Map<String, Long> computeOpeningCredits(List<LotOld> lots) {
        // TODO
        return Map.of();
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record RuleOld(String bidder, long maximum) {}
    public record LotOld(String status, String leader, long price, List<RuleOld> rules) {}

    private static long reservation(LotOld lot, String name) {
        String st = lot.status();
        if (!"RUNNING".equals(st) && !"PAUSED".equals(st) && !"FINISHED".equals(st)) return 0;
        long leading = name.equals(lot.leader()) ? lot.price() : 0;
        if ("FINISHED".equals(st)) return leading;
        long max = lot.rules().stream()
                .filter(r -> r.bidder().equals(name) && r.maximum() > lot.price())
                .mapToLong(RuleOld::maximum).max().orElse(0);
        return Math.max(leading, max);
    }

    public static Map<String, Long> computeOpeningCredits(List<LotOld> lots) {
        Map<String, Long> credits = new HashMap<>();
        for (var lot : lots) {
            Set<String> names = new HashSet<>();
            if (lot.leader() != null) names.add(lot.leader());
            for (var r : lot.rules()) names.add(r.bidder());
            for (String name : names) {
                long h = reservation(lot, name);
                if (h > 0) credits.merge(name, h, Math::addExact);
            }
        }
        return credits;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record RuleOld(String bidder, long maximum) {}
    public record LotOld(String status, String leader, long price, List<RuleOld> rules) {}
    public static Map<String, Long> computeOpeningCredits(List<LotOld> lots) { return Map.of(); }
}`,
    hints: [
      "Gom `Set<String> names` cho từng `lot` để mỗi user chỉ gọi `reservation(lot, name)` đúng 1 lần trên mỗi phiên!",
      "Bỏ qua các phiên không thuộc `{RUNNING, PAUSED, FINISHED}`, và với `FINISHED` chỉ tính `leading`.",
      "Dùng `credits.merge(name, h, Math::addExact)` cộng dồn an toàn qua nhiều phiên."
    ],
    guided: { prereq: "Thiết kế migration tương thích ngược không làm hỏng dữ liệu cũ.", pseudocode: "for lot -> Set names -> for name: h = reservation -> if h > 0 credits.merge(name, h, addExact)", lineNotes: ["Trong `AuctionStore.java` dòng 41–57, toàn bộ tạo bảng + backfill chạy trong 1 transaction duy nhất!"] },
    tests: [
      tc("1 phiên RUNNING có leader đồng thời có rule cao hơn -> không cộng đúp", "an leads 200 & rule 500, binh rule 150", "{an=500}", `var l = new Solution.LotOld("RUNNING","an",200,List.of(new Solution.RuleOld("an",500), new Solution.RuleOld("binh",150))); assertEq(Map.of("an", 500L), Solution.computeOpeningCredits(List.of(l)));`),
      tc("Cộng dồn nhiều phiên RUNNING + FINISHED + PAUSED", "3 lots", "{an=700, binh=400}", `var lots = List.of(new Solution.LotOld("RUNNING","an",200,List.of(new Solution.RuleOld("binh",400))), new Solution.LotOld("FINISHED","an",300,List.of(new Solution.RuleOld("an",900))), new Solution.LotOld("PAUSED","an",200,List.of())); assertEq(Map.of("an", 700L, "binh", 400L), Solution.computeOpeningCredits(lots));`),
      tc("Phiên PAID và CANCELED và OPEN bỏ qua -> rỗng", "inactive", "{}", `var lots = List.of(new Solution.LotOld("PAID","an",500,List.of()), new Solution.LotOld("CANCELED","an",500,List.of()), new Solution.LotOld("OPEN",null,100,List.of())); assertEq(Map.of(), Solution.computeOpeningCredits(lots));`),
      tc("Danh sách rỗng -> Map rỗng", "empty", "{}", `assertEq(Map.of(), Solution.computeOpeningCredits(List.of()));`, true, "edge"),
      tc("Phiên không có leader nhưng có 2 người đặt autoBid", "leader null", "both credited", `var l = new Solution.LotOld("RUNNING",null,100,List.of(new Solution.RuleOld("a",300), new Solution.RuleOld("b",250))); assertEq(Map.of("a",300L,"b",250L), Solution.computeOpeningCredits(List.of(l)));`, true),
      tc("Tràn long khi cộng nhiều phiên ném ArithmeticException", "overflow", "throws", `var lots = List.of(new Solution.LotOld("RUNNING","an",Long.MAX_VALUE,List.of()), new Solution.LotOld("RUNNING","an",10,List.of())); assertThrowsType(() -> Solution.computeOpeningCredits(lots), ArithmeticException.class);`, true, "edge")
    ],
    stepExplanation: ["Khử trùng lặp tên người dùng trên từng phiên bằng `Set` và cộng dồn `reservation` bằng `Math::addExact`."],
    commonMistakes: ["Cộng riêng cho `leader` rồi lại duyệt `rules` cộng thêm cho chính người đó -> cấp gấp đôi tiền!"],
    followUp: ["Tại sao toàn bộ `CREATE TABLE wallet_entry` và vòng lặp backfill lại phải nằm trong 1 transaction `db.setAutoCommit(false)`?"]
  }),

  makeProblem({
    id: "P4-22", title: "[Dự phòng] Phân tích kiểm thử tự động & cấu hình CI (xvfb-run / Maven)",
    member: "tu", part: "p4", mandatory: false, priority: "B", category: "reading", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["Maven Test", "GitHub Actions CI", "Headless JavaFX"],
    btlLink: "P4 quản lý 28 JUnit test (`AuctionManagerTest` 17 + `NetworkTest` 6 + `RealAuthTest` 3 + `ViewTest` 2) chạy trên GitHub Actions Linux bằng `xvfb-run -a mvn test`.",
    relatedClass: "CI Pipeline & Test Suites", relatedMethod: "ci.yml / pom.xml", sourcePath: "src/Test/test/NetworkTest.java", slide: 14,
    description: "Viết hàm `evaluateCiRun(int unitPassed, int unitTotal, int netPassed, int netTotal, int authPassed, int authTotal, int viewPassed, int viewTotal, boolean hasXvfb)` trả trạng thái đường ống CI:\n- Nếu `viewTotal > 0 && !hasXvfb` → trả `\"HEADLESS_ERROR\"` (JavaFX `ViewTest` sẽ lỗi không có DISPLAY trên runner Linux headless!).\n- Nếu tổng số test đạt bằng tổng số test chạy và tổng > 0 → trả `\"PASS:\" + totalPassed`.\n- Ngược lại → trả `\"FAIL:\" + (totalTests - totalPassed)`.",
    contract: "evaluateCiRun(uP, uT, nP, nT, aP, aT, vP, vT, hasXvfb) -> String",
    constraints: ["Tất cả tham số >= 0, passed <= total"],
    examples: [{ input: "17,17, 6,6, 3,3, 2,2, true", output: "\"PASS:28\"" }, { input: "17,17, 6,6, 3,3, 2,2, false", output: "\"HEADLESS_ERROR\"" }],
    starterCode: `public class Solution {
    public static String evaluateCiRun(int uP, int uT, int nP, int nT, int aP, int aT, int vP, int vT, boolean hasXvfb) {
        // TODO
        return "";
    }
}`,
    referenceCode: `public class Solution {
    public static String evaluateCiRun(int uP, int uT, int nP, int nT, int aP, int aT, int vP, int vT, boolean hasXvfb) {
        if (vT > 0 && !hasXvfb) return "HEADLESS_ERROR";
        int total = uT + nT + aT + vT;
        int passed = uP + nP + aP + vP;
        if (total <= 0) return "FAIL:0";
        return passed == total ? "PASS:" + passed : "FAIL:" + (total - passed);
    }
}`,
    wrongCode: `public class Solution {
    public static String evaluateCiRun(int uP, int uT, int nP, int nT, int aP, int aT, int vP, int vT, boolean hasXvfb) {
        return "PASS:" + (uP + nP + aP + vP);
    }
}`,
    hints: [
      "Kiểm `vT > 0 && !hasXvfb` đầu tiên vì trên Ubuntu GitHub Actions không có màn hình thật nên `ViewTest` JavaFX cần `xvfb-run`!",
      "Tính `total = uT + nT + aT + vT` và `passed = uP + nP + aP + vP`.",
      "Trả `\"FAIL:0\"` nếu `total <= 0`, `\"PASS:\" + passed` nếu `passed == total`, ngược lại `\"FAIL:\" + (total - passed)`."
    ],
    guided: { prereq: "Cấu trúc kiểm thử 4 bộ test của nhóm 8 và lý do dùng `xvfb-run` trên Linux CI.", pseudocode: "if vT>0 && !xvfb -> HEADLESS_ERROR\ntotal == passed && total > 0 -> PASS:passed else FAIL:(total-passed)", lineNotes: ["Nhớ con số thật: 17 (`AuctionManagerTest`) + 6 (`NetworkTest`) + 3 (`RealAuthTest`) + 2 (`ViewTest`) = 28 test tự động!"] },
    tests: [
      tc("Đủ 28/28 test với Xvfb -> PASS:28", "28/28 + xvfb", "PASS:28", `assertEq("PASS:28", Solution.evaluateCiRun(17,17,6,6,3,3,2,2,true));`),
      tc("Thiếu Xvfb khi chạy ViewTest -> HEADLESS_ERROR", "no xvfb", "HEADLESS_ERROR", `assertEq("HEADLESS_ERROR", Solution.evaluateCiRun(17,17,6,6,3,3,2,2,false));`),
      tc("Không chạy ViewTest (vT=0) thì không cần Xvfb", "vT=0, no xvfb", "PASS:26", `assertEq("PASS:26", Solution.evaluateCiRun(17,17,6,6,3,3,0,0,false));`),
      tc("Hỏng 2 test -> FAIL:2", "2 failed", "FAIL:2", `assertEq("FAIL:2", Solution.evaluateCiRun(16,17,5,6,3,3,2,2,true));`, true),
      tc("Tổng 0 test -> FAIL:0", "0 tests", "FAIL:0", `assertEq("FAIL:0", Solution.evaluateCiRun(0,0,0,0,0,0,0,0,true));`, true, "edge"),
      tc("1 test lỗi ở RealAuthTest", "1 auth fail", "FAIL:1", `assertEq("FAIL:1", Solution.evaluateCiRun(17,17,6,6,2,3,2,2,true));`, true)
    ],
    stepExplanation: ["Kiểm điều kiện môi trường hiển thị ảo cho JavaFX trước khi tổng hợp kết quả kiểm thử CI."],
    commonMistakes: ["Trả `PASS:0` khi không có test nào chạy (cấu hình Maven không tìm thấy class test!)."],
    followUp: ["`xvfb-run` là gì và tại sao `ViewTest` không thể chạy trên Ubuntu runner nếu thiếu nó?"]
  }),

  makeProblem({
    id: "P4-23", title: "[Dự phòng — Full Program] Bộ định tuyến gói tin Wire & Coalescing Push (stdin/stdout)",
    member: "tu", part: "p4", mandatory: false, priority: "B", category: "implement", difficulty: "Trung bình", targetMinutes: 14,
    judgeType: "java-program", className: "Main",
    topics: ["Full Java Program", "Wire Protocol", "Coalescing", "Stdin/Stdout"],
    btlLink: "Chương trình Java hoàn chỉnh (`public class Main`) mô phỏng bộ phân phối gói tin trên `AuctionClient` & `AuctionServer`.",
    relatedClass: "AuctionClient & Wire", relatedMethod: "reader loop / notifyPeers()", sourcePath: "src/Client/network/AuctionClient.java", slide: 12,
    description: "Viết chương trình Java hoàn chỉnh (`public class Main`) đọc số lệnh `N` từ dòng 1, rồi đọc `N` dòng lệnh từ `stdin`:\n- `SEND <action>`: cấp ID tăng dần từ 1, đưa vào tập `pending`, in `REQ <id> <action>`.\n- `REPLY <id> <status>` (`OK` hoặc `ERR`): nếu `id == 0` → in `PUSH`; nếu `id` có trong `pending` → xóa khỏi `pending` và in `DONE <id> <status>`; nếu không có trong `pending` → in `ORPHAN <id>`.\n- `NOTIFY`: xếp tín hiệu vào hàng đợi gộp sức chứa 1 (in `QUEUED` nếu vừa xếp mới, `COALESCED` nếu hàng đợi đã có sẵn tín hiệu).\n- `FLUSH_PUSH`: nếu hàng đợi gộp có tín hiệu → lấy ra và in `SENT_PUSH`, ngược lại in `IDLE`.\n- `DISCONNECT`: xóa toàn bộ `pending` và in `FAIL_ALL <số_lượng_đã_hủy>`.",
    contract: "public class Main { public static void main(String[] args) }",
    constraints: ["1 <= N <= 1000", "Dùng chính xác định dạng stdout như ví dụ"],
    examples: [{ input: "7\nSEND list\nSEND bid\nREPLY 0 OK\nREPLY 2 OK\nNOTIFY\nNOTIFY\nDISCONNECT", output: "REQ 1 list\nREQ 2 bid\nPUSH\nDONE 2 OK\nQUEUED\nCOALESCED\nFAIL_ALL 1" }],
    starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // TODO: Mô phỏng luồng SEND / REPLY / NOTIFY / FLUSH_PUSH / DISCONNECT
    }
}`,
    referenceCode: String.raw`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long nextId = 0;
        Set<Long> pending = new HashSet<>();
        boolean hasQueuedPush = false;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            String cmd = sc.next();
            switch (cmd) {
                case "SEND" -> {
                    String act = sc.next();
                    long id = ++nextId;
                    pending.add(id);
                    sb.append("REQ ").append(id).append(' ').append(act).append('\n');
                }
                case "REPLY" -> {
                    long id = sc.nextLong();
                    String st = sc.next();
                    if (id == 0) sb.append("PUSH\n");
                    else if (pending.remove(id)) sb.append("DONE ").append(id).append(' ').append(st).append('\n');
                    else sb.append("ORPHAN ").append(id).append('\n');
                }
                case "NOTIFY" -> {
                    if (!hasQueuedPush) { hasQueuedPush = true; sb.append("QUEUED\n"); }
                    else sb.append("COALESCED\n");
                }
                case "FLUSH_PUSH" -> {
                    if (hasQueuedPush) { hasQueuedPush = false; sb.append("SENT_PUSH\n"); }
                    else sb.append("IDLE\n");
                }
                case "DISCONNECT" -> {
                    int cnt = pending.size();
                    pending.clear();
                    sb.append("FAIL_ALL ").append(cnt).append('\n');
                }
            }
        }
        System.out.print(sb);
    }
}`,
    wrongCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("IDLE");
    }
}`,
    hints: [
      "Dùng `Set<Long> pending` và biến `long nextId = 0`; mỗi `SEND` tăng `++nextId` và thêm vào `pending`.",
      "Hàng đợi sức chứa 1 cho boolean tương đương đúng 1 biến cờ `boolean hasQueuedPush`!",
      "Nhớ `pending.remove(id)` trả `true` nếu phần tử tồn tại và vừa bị xóa; `DISCONNECT` đếm `pending.size()` rồi `clear()`."
    ],
    guided: { prereq: "Mô phỏng toàn diện các sự kiện vòng đời kết nối trên giao thức Wire của 8SYSTEM.", pseudocode: "đọc N lệnh -> xử lý SEND/REPLY/NOTIFY/FLUSH_PUSH/DISCONNECT -> xuất stdout", lineNotes: ["Bài `java-program` này có thể tự nhập Custom Input ngay trong Coding Workspace để thử nghiệm!"] },
    tests: [
      ioTc("Luồng tổng hợp SEND, PUSH, out-of-order REPLY, NOTIFY, DISCONNECT", "7\nSEND list\nSEND bid\nREPLY 0 OK\nREPLY 2 OK\nNOTIFY\nNOTIFY\nDISCONNECT\n", "REQ 1 list\nREQ 2 bid\nPUSH\nDONE 2 OK\nQUEUED\nCOALESCED\nFAIL_ALL 1"),
      ioTc("FLUSH_PUSH rỗng -> NOTIFY -> FLUSH_PUSH -> NOTIFY lại", "5\nFLUSH_PUSH\nNOTIFY\nFLUSH_PUSH\nFLUSH_PUSH\nNOTIFY\n", "IDLE\nQUEUED\nSENT_PUSH\nIDLE\nQUEUED"),
      ioTc("Phản hồi đến muộn hoặc lặp -> ORPHAN", "4\nSEND login\nREPLY 1 OK\nREPLY 1 OK\nREPLY 99 ERR\n", "REQ 1 login\nDONE 1 OK\nORPHAN 1\nORPHAN 99"),
      ioTc("DISCONNECT khi không có lệnh chờ -> FAIL_ALL 0", "1\nDISCONNECT\n", "FAIL_ALL 0", true, "edge"),
      ioTc("REPLY ERR vẫn dọn pending", "3\nSEND pay\nREPLY 1 ERR\nDISCONNECT\n", "REQ 1 pay\nDONE 1 ERR\nFAIL_ALL 0", true),
      ioTc("Nhiều SEND liên tiếp + DISCONNECT hủy sạch", "4\nSEND a\nSEND b\nSEND c\nDISCONNECT\n", "REQ 1 a\nREQ 2 b\nREQ 3 c\nFAIL_ALL 3", true)
    ],
    stepExplanation: ["Mô phỏng chuẩn xác 5 sự kiện cốt lõi của lớp truyền thông 8SYSTEM qua stdin/stdout."],
    commonMistakes: ["Quên đặt `hasQueuedPush = false` trong `FLUSH_PUSH` khiến các `NOTIFY` sau bị `COALESCED` mãi."],
    followUp: ["Khi `DISCONNECT` xảy ra trên `AuctionClient` thật, giao diện JavaFX (`RoomController`) làm gì tiếp theo?"]
  })
];
