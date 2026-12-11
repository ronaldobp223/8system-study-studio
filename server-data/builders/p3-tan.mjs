import { makeProblem, tc, ioTc } from "./_schema.mjs";

// TÂN — P3 (AuctionManager, Concurrency, Escrow) + MỞ RỘNG (OTP, OAuth PKCE, Pinggy/Endpoint, Updater, Chat, SwitchRole, Admin Lifecycle)
// 26 bắt buộc (4 reading, 4 fill, 4 debug, 6 implement, 3 edge, 3 change, 2 exam) + 5 dự phòng = 31 bài
export const P3_PROBLEMS = [
  // ==================== 4 READING ====================
  makeProblem({
    id: "P3-01", title: "Trace thuật toán AuctionManager.resolve() nhảy giá O(R log R)",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "reading", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["PriorityQueue", "Proxy Bidding", "Comparator"],
    btlLink: "AuctionManager.resolve() tính ngay mức giá thắng ở trần của người về nhì mà không cần vòng lặp tăng từng đồng.",
    relatedClass: "AuctionManager", relatedMethod: "resolve(Lot, List<BidTransaction>, List<Rule>)", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Cho trạng thái phiên đấu giá hiện tại: `curPrice`, `curLeader` (có thể `null`) và danh sách 2 luật đặt giá tự động `r1(bidder, max, inc, prio)`, `r2(bidder, max, inc, prio)` (có thể `r2 = null`).\nViết hàm `traceResolve(long curPrice, String curLeader, String b1, long max1, long inc1, long prio1, String b2, long max2, long inc2, long prio2)` (nếu `b2 == null` thì chỉ có 1 rule) mô phỏng chính xác 1 bước `resolve()` của 8SYSTEM và trả chuỗi `\"<winner>:<newPrice>:<added>\"` (`added` = `true` nếu có thêm 1 `BidTransaction` mới, `false` nếu giữ nguyên `curLeader:curPrice`).",
    contract: "public static String traceResolve(long curPrice, String curLeader, String b1, long max1, long inc1, long prio1, String b2, long max2, long inc2, long prio2)",
    constraints: ["Ưu tiên maximum giảm dần, nếu bằng nhau ưu tiên priority tăng dần (đặt trước thắng)", "Nếu first.maximum <= curPrice -> không thêm bid", "target = min(first.max, max(curPrice, rival) + first.inc) khi !first.bidder.equals(curLeader) || rival >= curPrice"],
    examples: [
      { input: "curPrice=100, curLeader=null, (an, 500, 20, 1), (binh, 300, 10, 2)", output: "\"an:320:true\"" },
      { input: "curPrice=100, curLeader=\"an\", (an, 500, 20, 1), null", output: "\"an:100:false\"" }
    ],
    starterCode: `import java.util.*;

public class Solution {
    public static String traceResolve(long curPrice, String curLeader,
            String b1, long max1, long inc1, long prio1,
            String b2, long max2, long inc2, long prio2) {
        // TODO: Trace đúng logic PriorityQueue trong AuctionManager.resolve()
        return "";
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    record Rule(String bidder, long maximum, long increment, long priority) {}
    public static String traceResolve(long curPrice, String curLeader,
            String b1, long max1, long inc1, long prio1,
            String b2, long max2, long inc2, long prio2) {
        var queue = new PriorityQueue<>(Comparator.comparingLong(Rule::maximum).reversed().thenComparingLong(Rule::priority));
        if (b1 != null) queue.add(new Rule(b1, max1, inc1, prio1));
        if (b2 != null) queue.add(new Rule(b2, max2, inc2, prio2));
        Rule first = queue.poll();
        if (first != null && first.maximum() > curPrice) {
            long rival = queue.isEmpty() ? 0 : queue.peek().maximum();
            long target = curPrice;
            if (!first.bidder().equals(curLeader) || rival >= target) {
                target = Math.min(first.maximum(), Math.max(target, rival) + first.increment());
            }
            if (target > curPrice) {
                return first.bidder() + ":" + target + ":true";
            }
        }
        return (curLeader == null ? "NONE" : curLeader) + ":" + curPrice + ":false";
    }
}`,
    wrongCode: `public class Solution {
    public static String traceResolve(long curPrice, String curLeader,
            String b1, long max1, long inc1, long prio1,
            String b2, long max2, long inc2, long prio2) {
        return b1 + ":" + Math.max(max1, max2) + ":true";
    }
}`,
    hints: [
      "Trong `AuctionManager.java` dòng 226: `PriorityQueue` sắp theo `maximum` giảm dần, hòa thì `priority` tăng dần.",
      "`rival = queue.isEmpty() ? 0 : queue.peek().maximum()`. Nếu người mạnh nhất đang dẫn đầu VÀ không có rival >= curPrice thì KHÔNG tự đẩy giá mình lên!",
      "`target = Math.min(first.maximum(), Math.max(curPrice, rival) + first.increment())`; chỉ sinh bid mới khi `target > curPrice`."
    ],
    guided: {
      prereq: "Cơ chế proxy bidding (như eBay) giải quyết trong $O(R \\log R)$ thay vì vòng lặp `while (price < max)`.",
      pseudocode: "first = pq.poll(); rival = pq.isEmpty() ? 0 : pq.peek().max\nif first.max > curPrice:\n  if !first.bidder.equals(curLeader) || rival >= curPrice:\n    target = min(first.max, max(curPrice, rival) + first.inc)\n  if target > curPrice -> add bid(first.bidder, target)",
      lineNotes: ["Nếu giảng viên hỏi tại sao không dùng vòng lặp `while`: vì nếu trần 1 tỷ và bước giá 1 đồng sẽ lặp 1 tỷ lần làm treo Server!"]
    },
    tests: [
      tc("2 người đấu nhau -> nhảy qua trần người nhì", "100, null, an(500,20,1), binh(300,10,2)", "\"an:320:true\"", `assertEq("an:320:true", Solution.traceResolve(100, null, "an", 500, 20, 1, "binh", 300, 10, 2));`),
      tc("Người mạnh nhất đang dẫn đầu, không có đối thủ", "100, an, an(500,20,1), null", "\"an:100:false\"", `assertEq("an:100:false", Solution.traceResolve(100, "an", "an", 500, 20, 1, null, 0, 0, 0));`),
      tc("Capped ở trần maximum của người thắng", "100, null, an(305,20,1), binh(300,10,2)", "\"an:305:true\"", `assertEq("an:305:true", Solution.traceResolve(100, null, "an", 305, 20, 1, "binh", 300, 10, 2));`),
      tc("2 người cùng trần -> ai priority nhỏ hơn thắng tại trần", "100, null, binh(300,20,2), an(300,10,1)", "\"an:300:true\"", `assertEq("an:300:true", Solution.traceResolve(100, null, "binh", 300, 20, 2, "an", 300, 10, 1));`, true, "trap"),
      tc("Tất cả trần <= curPrice -> không thêm bid", "500, x, an(500,10,1), binh(400,10,2)", "\"x:500:false\"", `assertEq("x:500:false", Solution.traceResolve(500, "x", "an", 500, 10, 1, "binh", 400, 10, 2));`, true, "edge"),
      tc("Người dẫn đầu có đối thủ mới với rival == curPrice", "200, an, an(500,25,1), binh(200,10,2)", "\"an:225:true\"", `assertEq("an:225:true", Solution.traceResolve(200, "an", "an", 500, 25, 1, "binh", 200, 10, 2));`, true, "trap")
    ],
    stepExplanation: ["Dùng PriorityQueue tìm top-1 và top-2, nhảy thẳng tới `min(first.max, max(price, rival) + first.inc)`."],
    commonMistakes: ["Quên điều kiện `!first.bidder.equals(curLeader)` khiến người đang dẫn đầu tự đẩy giá dù không có đối thủ."],
    followUp: ["Điều kiện `rival >= target` ở dòng 232 của `AuctionManager.java` dùng để xử lý tình huống cụ thể nào?"]
  }),

  makeProblem({
    id: "P3-02", title: "Đọc hiểu công thức giữ tiền ký quỹ reservation() & held()",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "reading", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Escrow", "Wallet Integrity", "State Rules"],
    btlLink: "AuctionStore.reservation(Lot, name) giữ `max(leading, activeAutoMax)` cho RUNNING/PAUSED, chỉ giữ `leading` cho FINISHED, và 0 cho OPEN/PENDING/PAID/CANCELED.",
    relatedClass: "AuctionStore", relatedMethod: "reservation(Lot, String) / held(String, String)", sourcePath: "src/Server/repository/AuctionStore.java", slide: 11,
    description: "Viết hàm `calcReservation(String status, String leader, long price, String user, long userRuleMax)` tính chính xác số tiền bị giữ ký quỹ của `user` trong 1 phiên đấu giá theo đúng `AuctionStore.reservation()`:\n- `status` khác `RUNNING`, `PAUSED`, `FINISHED` → trả `0`.\n- `leading = user.equals(leader) ? price : 0`.\n- Nếu `status` là `FINISHED` → trả `leading` (vì khi đóng phiên các rule tự động không còn hiệu lực).\n- Nếu `status` là `RUNNING` hoặc `PAUSED`: xét rule của `user` chỉ khi `userRuleMax > price` (nếu `<= price` thì coi là `0`), trả về `Math.max(leading, activeMax)`.",
    contract: "public static long calcReservation(String status, String leader, long price, String user, long userRuleMax)",
    constraints: ["userRuleMax <= 0 nghĩa là user không có rule", "leader có thể null"],
    examples: [
      { input: "\"RUNNING\", \"an\", 200, \"an\", 500", output: "500" },
      { input: "\"FINISHED\", \"an\", 200, \"an\", 500", output: "200" }
    ],
    starterCode: `public class Solution {
    public static long calcReservation(String status, String leader, long price, String user, long userRuleMax) {
        // TODO: Mô phỏng chính xác AuctionStore.reservation()
        return 0;
    }
}`,
    referenceCode: `public class Solution {
    public static long calcReservation(String status, String leader, long price, String user, long userRuleMax) {
        if (!"RUNNING".equals(status) && !"PAUSED".equals(status) && !"FINISHED".equals(status)) return 0;
        long leading = (user != null && user.equals(leader)) ? price : 0;
        if ("FINISHED".equals(status)) return leading;
        long maximum = userRuleMax > price ? userRuleMax : 0;
        return Math.max(leading, maximum);
    }
}`,
    wrongCode: `public class Solution {
    public static long calcReservation(String status, String leader, long price, String user, long userRuleMax) {
        long leading = (user != null && user.equals(leader)) ? price : 0;
        return leading + userRuleMax;
    }
}`,
    hints: [
      "KHÔNG cộng dồn `leading + userRuleMax` — phải lấy `Math.max(leading, maximum)` để không giữ tiền gấp đôi trên cùng 1 phiên!",
      "Trạng thái `PAUSED` VẪN phải giữ tiền ký quỹ để khi Admin `resume` không xảy ra âm ví.",
      "Trạng thái `FINISHED` chỉ giữ `leading` (giá thắng chờ thanh toán), bỏ qua `userRuleMax`."
    ],
    guided: {
      prereq: "Nguyên lý Escrow không trừ ví sớm mà tính tổng tiền giữ động từ trạng thái các phiên.",
      pseudocode: "nếu status không thuộc {RUNNING, PAUSED, FINISHED} -> 0\nleading = user==leader ? price : 0\nnếu FINISHED -> leading\nactiveMax = ruleMax > price ? ruleMax : 0\nreturn max(leading, activeMax)",
      lineNotes: ["Nếu giảng viên hỏi: 'Tại sao không giữ tiền cho rule có maximum <= price?' -> Vì rule đó đã hết khả năng thắng, giữ tiền sẽ khóa oan ví của người mua!"]
    },
    tests: [
      tc("RUNNING vừa dẫn đầu vừa có rule cao hơn", "RUNNING, an, 200, an, 500", "500", `assertEq(500L, Solution.calcReservation("RUNNING", "an", 200, "an", 500));`),
      tc("FINISHED chỉ giữ giá thắng, không giữ trần auto", "FINISHED, an, 200, an, 500", "200", `assertEq(200L, Solution.calcReservation("FINISHED", "an", 200, "an", 500));`),
      tc("PAUSED vẫn giữ nguyên tiền ký quỹ", "PAUSED, an, 200, binh, 450", "450", `assertEq(450L, Solution.calcReservation("PAUSED", "an", 200, "binh", 450));`),
      tc("Rule đã tụt dưới giá hiện tại -> không giữ", "RUNNING, an, 500, binh, 400", "0", `assertEq(0L, Solution.calcReservation("RUNNING", "an", 500, "binh", 400));`, true, "trap"),
      tc("CANCELED hoặc PAID -> giải phóng 0đ", "CANCELED / PAID", "0", `assertEq(0L, Solution.calcReservation("CANCELED", "an", 200, "an", 500)); assertEq(0L, Solution.calcReservation("PAID", "an", 200, "an", 500));`, true),
      tc("leader null ở trạng thái OPEN/RUNNING", "RUNNING, null, 100, an, 0", "0", `assertEq(0L, Solution.calcReservation("RUNNING", null, 100, "an", 0)); assertEq(0L, Solution.calcReservation("OPEN", null, 100, "an", 500));`, true, "edge")
    ],
    stepExplanation: ["Lọc trạng thái hợp lệ, tính `leading`, xử lý riêng `FINISHED`, rồi lấy `Math.max(leading, activeMax)`."],
    commonMistakes: ["Cộng dồn `leading + maximum` thay vì `Math.max`, hoặc quên trạng thái `PAUSED`."],
    followUp: ["Tại sao khi đặt giá trên phiên X, `funded()` lại gọi `store.held(user.id(), X)` (truyền `exceptLot = X`)?"]
  }),

  makeProblem({
    id: "P3-03", title: "Đọc hiểu Anti-sniping (+60s) và chuyển trạng thái tick()",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "reading", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["Anti-sniping", "Clock", "State Machine"],
    btlLink: "AuctionManager.resolve() chỉ cộng 60_000ms khi CÓ bid mới và `end - now <= 10_000`; tick() chỉ chạm vào phiên OPEN/RUNNING đã đến hạn `next_change`.",
    relatedClass: "AuctionManager", relatedMethod: "resolve() / tick()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Viết 2 hàm tĩnh:\n1) `nextEndAfterResolve(long oldEnd, long now, int oldBidCount, int newBidCount)`: trả về `oldEnd + 60_000L` nếu `newBidCount > oldBidCount && oldEnd - now <= 10_000L`, ngược lại trả `oldEnd`.\n2) `statusAfterTick(String currentStatus, long start, long end, long now)`: mô phỏng `tick()`:\n- Nếu `currentStatus` là `OPEN`: nếu `now >= end` → `FINISHED`, nếu `now >= start` → `RUNNING`, ngược lại giữ `OPEN`.\n- Nếu `currentStatus` là `RUNNING`: nếu `now >= end` → `FINISHED`, ngược lại giữ `RUNNING`.\n- Các trạng thái khác (`PENDING`, `PAUSED`, `FINISHED`, `PAID`, `CANCELED`) không bao giờ bị `tick()` đổi!",
    contract: "public static long nextEndAfterResolve(long oldEnd, long now, int oldBidCount, int newBidCount) & statusAfterTick(...)",
    constraints: ["Mốc biên `oldEnd - now == 10_000L` CÓ gia hạn", "PAUSED không bị tick() tự động đóng dù now >= end"],
    examples: [{ input: "nextEndAfterResolve(100_000, 90_000, 2, 3)", output: "160_000" }],
    starterCode: `public class Solution {
    public static long nextEndAfterResolve(long oldEnd, long now, int oldBidCount, int newBidCount) {
        // TODO
        return oldEnd;
    }
    public static String statusAfterTick(String currentStatus, long start, long end, long now) {
        // TODO
        return currentStatus;
    }
}`,
    referenceCode: `public class Solution {
    public static long nextEndAfterResolve(long oldEnd, long now, int oldBidCount, int newBidCount) {
        if (newBidCount > oldBidCount && oldEnd - now <= 10_000L) return oldEnd + 60_000L;
        return oldEnd;
    }
    public static String statusAfterTick(String currentStatus, long start, long end, long now) {
        if ("OPEN".equals(currentStatus)) {
            if (now >= end) return "FINISHED";
            if (now >= start) return "RUNNING";
            return "OPEN";
        }
        if ("RUNNING".equals(currentStatus)) {
            return now >= end ? "FINISHED" : "RUNNING";
        }
        return currentStatus;
    }
}`,
    wrongCode: `public class Solution {
    public static long nextEndAfterResolve(long oldEnd, long now, int oldBidCount, int newBidCount) {
        return (oldEnd - now < 10_000L) ? oldEnd + 60_000L : oldEnd;
    }
    public static String statusAfterTick(String currentStatus, long start, long end, long now) {
        return now >= end ? "FINISHED" : currentStatus;
    }
}`,
    hints: [
      "Kiểm tra `newBidCount > oldBidCount` trước — cài đặt `autoBid` mà không sinh giao dịch mới thì KHÔNG được gia hạn!",
      "Mốc biên `oldEnd - now <= 10_000L` (có dấu bằng).",
      "Trong `AuctionStore.save()`, chỉ `OPEN` và `RUNNING` mới có `next_change != NULL`, nên `PAUSED`/`PENDING` không bị `tick()` quét."
    ],
    guided: {
      prereq: "Mối liên kết giữa cột `next_change` trong SQLite và `AuctionManager.tick()`.",
      pseudocode: "anti-snipe: newCount > oldCount && oldEnd - now <= 10000 -> +60000\ntick: chỉ xét OPEN và RUNNING",
      lineNotes: ["Khi `OPEN` bị trễ quá `end` (ví dụ server tắt lâu rồi bật lại), `tick()` chuyển thẳng `OPEN -> FINISHED`!"]
    },
    tests: [
      tc("Còn đúng 10s và có bid mới -> +60s", "end=100000, now=90000, 1->2", "160000", `assertEq(160_000L, Solution.nextEndAfterResolve(100_000, 90_000, 1, 2));`),
      tc("Còn 10.001s -> chưa gia hạn", "end=100000, now=89999, 1->2", "100000", `assertEq(100_000L, Solution.nextEndAfterResolve(100_000, 89_999, 1, 2));`),
      tc("Còn 3s nhưng không sinh bid mới -> không gia hạn", "end=100000, now=97000, 2->2", "100000", `assertEq(100_000L, Solution.nextEndAfterResolve(100_000, 97_000, 2, 2));`, false, "trap"),
      tc("OPEN đến giờ start -> RUNNING; quá end -> FINISHED", "OPEN transitions", "RUNNING / FINISHED", `assertEq("RUNNING", Solution.statusAfterTick("OPEN", 1000, 5000, 1000)); assertEq("FINISHED", Solution.statusAfterTick("OPEN", 1000, 5000, 6000));`, true),
      tc("PAUSED không bị tick đóng dù quá end", "PAUSED, now=9999", "PAUSED", `assertEq("PAUSED", Solution.statusAfterTick("PAUSED", 1000, 5000, 9999));`, true, "trap"),
      tc("PENDING và PAID giữ nguyên", "PENDING / PAID", "không đổi", `assertEq("PENDING", Solution.statusAfterTick("PENDING", 1000, 5000, 9999)); assertEq("PAID", Solution.statusAfterTick("PAID", 1000, 5000, 9999));`, true)
    ],
    stepExplanation: ["Kiểm tra cả 2 điều kiện gia hạn Anti-sniping và chỉ cho `tick()` chuyển trạng thái `OPEN`/`RUNNING`."],
    commonMistakes: ["Cho `tick()` đóng cả phiên `PAUSED` hoặc bỏ điều kiện `newBidCount > oldBidCount`."],
    followUp: ["Tại sao `AuctionManager` tiêm `Clock` thay vì gọi thẳng `System.currentTimeMillis()`?"]
  }),

  makeProblem({
    id: "P3-04", title: "Đọc hiểu bảo mật EmailOtpService & luồng PKCE S256",
    member: "tan", part: "p3", mandatory: true, priority: "A", category: "reading", difficulty: "Trung bình", targetMinutes: 9,
    topics: ["Email OTP", "OAuth 2.0 PKCE", "Security Policies"],
    btlLink: "EmailOtpService lưu SHA-256(email:code), TTL 300s, cooldown 60s, max 5/h, max 5 lần sai; GoogleOAuthClientHelper dùng PKCE S256 + state chống CSRF.",
    relatedClass: "EmailOtpService & GoogleOAuthClientHelper", relatedMethod: "requestOtp() / verifyOrThrow() / authorizeInBrowser()", sourcePath: "src/Server/service/EmailOtpService.java", slide: 13,
    description: "Viết hàm `diagnoseOtpRequest(long sinceLastSec, int sentInWindow, boolean windowExpired)` trả mã quyết định của `EmailOtpService.requestOtp()`:\n- Nếu `windowExpired` (`>= 3600s`) thì `effectiveSent = 0`, ngược lại `effectiveSent = sentInWindow`.\n- Nếu `sinceLastSec < 60` → trả `\"COOLDOWN:\" + (60 - sinceLastSec)`.\n- Nếu `effectiveSent >= 5` → trả `\"RATE_LIMIT\"`.\n- Ngược lại → trả `\"ALLOW\"`.\nLưu ý: thứ tự kiểm tra trong `EmailOtpService.java` kiểm `cooldown` TRƯỚC `MAX_SENDS_PER_HOUR`!",
    contract: "public static String diagnoseOtpRequest(long sinceLastSec, int sentInWindow, boolean windowExpired)",
    constraints: ["RESEND_COOLDOWN_SECONDS = 60", "MAX_SENDS_PER_HOUR = 5"],
    examples: [{ input: "25, 2, false", output: "\"COOLDOWN:35\"" }, { input: "120, 5, false", output: "\"RATE_LIMIT\"" }],
    starterCode: `public class Solution {
    public static String diagnoseOtpRequest(long sinceLastSec, int sentInWindow, boolean windowExpired) {
        // TODO: Theo đúng thứ tự kiểm tra trong EmailOtpService.requestOtp()
        return "";
    }
}`,
    referenceCode: `public class Solution {
    public static String diagnoseOtpRequest(long sinceLastSec, int sentInWindow, boolean windowExpired) {
        int effectiveSent = windowExpired ? 0 : sentInWindow;
        if (sinceLastSec < 60) return "COOLDOWN:" + (60 - sinceLastSec);
        if (effectiveSent >= 5) return "RATE_LIMIT";
        return "ALLOW";
    }
}`,
    wrongCode: `public class Solution {
    public static String diagnoseOtpRequest(long sinceLastSec, int sentInWindow, boolean windowExpired) {
        if (sentInWindow >= 5) return "RATE_LIMIT";
        if (sinceLastSec <= 60) return "COOLDOWN";
        return "ALLOW";
    }
}`,
    hints: [
      "Xem `EmailOtpService.java` dòng 68–77: reset `sentCount = 0` nếu cửa sổ 3600s đã qua, giữ nguyên `lastSentAt`!",
      "Kiểm `sinceLastSec < 60` trước (nếu `== 60` thì đã hết cooldown!).",
      "Sau đó kiểm `effectiveSent >= 5` -> `\"RATE_LIMIT\"`."
    ],
    guided: {
      prereq: "Cơ chế Rate Limiting 2 lớp (cooldown ngắn 60s + hạn mức theo giờ 5 lần/h) chống spam hộp thư.",
      pseudocode: "effective = windowExpired ? 0 : sentInWindow\nif sinceLast < 60 -> COOLDOWN:(60-sinceLast)\nif effective >= 5 -> RATE_LIMIT\nreturn ALLOW",
      lineNotes: ["Nếu hết giờ (3600s) nhưng vừa gửi cách đây 30s (lý thuyết), cooldown vẫn bảo vệ ở bước đầu tiên."]
    },
    tests: [
      tc("Đang trong cooldown 60s", "25, 2, false", "\"COOLDOWN:35\"", `assertEq("COOLDOWN:35", Solution.diagnoseOtpRequest(25, 2, false));`),
      tc("Đúng 60s -> cho phép gửi", "60, 2, false", "\"ALLOW\"", `assertEq("ALLOW", Solution.diagnoseOtpRequest(60, 2, false));`),
      tc("Đủ 5 lần trong giờ -> chặn RATE_LIMIT", "120, 5, false", "\"RATE_LIMIT\"", `assertEq("RATE_LIMIT", Solution.diagnoseOtpRequest(120, 5, false));`),
      tc("Đủ 5 lần NHƯNG vừa qua cửa sổ 1 giờ -> ALLOW", "120, 5, true", "\"ALLOW\"", `assertEq("ALLOW", Solution.diagnoseOtpRequest(120, 5, true));`, true, "trap"),
      tc("Vừa trong cooldown vừa >=5 -> ưu tiên báo COOLDOWN", "10, 5, false", "\"COOLDOWN:50\"", `assertEq("COOLDOWN:50", Solution.diagnoseOtpRequest(10, 5, false));`, true, "trap"),
      tc("Lần gửi đầu tiên (sinceLast lớn, sent=0)", "99999, 0, false", "\"ALLOW\"", `assertEq("ALLOW", Solution.diagnoseOtpRequest(99999, 0, false));`, true)
    ],
    stepExplanation: ["Áp dụng đúng thứ tự reset cửa sổ 1 giờ -> kiểm cooldown 60s -> kiểm giới hạn 5 lần/giờ."],
    commonMistakes: ["Dùng `<= 60` thay vì `< 60` hoặc quên reset `sentCount` khi `windowExpired`."],
    followUp: ["Tại sao `EmailOtpService` băm `email + \":\" + code` thay vì chỉ băm `code`, và tại sao xóa `activeOtps` ngay nếu `sender.send()` ném lỗi?"]
  }),

  // ==================== 4 FILL ====================
  makeProblem({
    id: "P3-05", title: "Điền code kiểm tra điều kiện đặt giá trong AuctionManager.bid()",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "fill", difficulty: "Cơ bản", targetMinutes: 10,
    topics: ["Validation", "Role Guard", "AuctionException"],
    btlLink: "AuctionManager.bidding() và bid() kiểm tra tuần tự 6 chốt chặn trước khi ghi nhận lượt đặt giá.",
    relatedClass: "AuctionManager", relatedMethod: "bidding() / bid()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Hoàn thiện `validateBid(String role, String status, String userId, String leader, long currentPrice, long amount, long balance, long heldOtherLots)`.\nKiểm tra đúng thứ tự và ném `IllegalArgumentException` kèm thông báo tương ứng:\n1) `!\"BIDDER\".equals(role)` → `\"Chỉ người mua được đặt giá.\"`\n2) `\"PAUSED\".equals(status)` → `\"Phiên đang tạm dừng\"`\n3) `\"PENDING\".equals(status)` → `\"Phiên đang chờ duyệt\"`\n4) `!\"RUNNING\".equals(status)` → `\"Phiên chưa mở hoặc đã kết thúc.\"`\n5) `amount <= currentPrice || amount > 999_999_999_999_999L` → `\"Giá đặt không hợp lệ.\"`\n6) `userId.equals(leader)` → `\"Bạn đang dẫn đầu phiên.\"`\n7) `amount > balance - heldOtherLots` → `\"Số dư khả dụng không đủ.\"`\nHợp lệ thì không ném ngoại lệ.",
    contract: "public static void validateBid(String role, String status, String userId, String leader, long currentPrice, long amount, long balance, long heldOtherLots)",
    constraints: ["MAX_PRICE = 999_999_999_999_999L", "amount phải lớn hơn hẳn currentPrice (> chứ không >=)"],
    examples: [{ input: "BIDDER, RUNNING, an, binh, 100, 150, 500, 200", output: "OK (usable=300 >= 150)" }],
    starterCode: `public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;

    public static void validateBid(String role, String status, String userId, String leader,
            long currentPrice, long amount, long balance, long heldOtherLots) {
        // TODO: Điền đủ 7 điều kiện chặn theo đúng thứ tự của AuctionManager.bidding() & bid()
    }
}`,
    referenceCode: `public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;

    public static void validateBid(String role, String status, String userId, String leader,
            long currentPrice, long amount, long balance, long heldOtherLots) {
        if (!"BIDDER".equals(role)) throw new IllegalArgumentException("Chỉ người mua được đặt giá.");
        if ("PAUSED".equals(status)) throw new IllegalArgumentException("Phiên đang tạm dừng");
        if ("PENDING".equals(status)) throw new IllegalArgumentException("Phiên đang chờ duyệt");
        if (!"RUNNING".equals(status)) throw new IllegalArgumentException("Phiên chưa mở hoặc đã kết thúc.");
        if (amount <= currentPrice || amount > MAX_PRICE) throw new IllegalArgumentException("Giá đặt không hợp lệ.");
        if (userId != null && userId.equals(leader)) throw new IllegalArgumentException("Bạn đang dẫn đầu phiên.");
        long usable = balance - heldOtherLots;
        if (amount > usable) throw new IllegalArgumentException("Số dư khả dụng không đủ.");
    }
}`,
    wrongCode: `public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;
    public static void validateBid(String role, String status, String userId, String leader,
            long currentPrice, long amount, long balance, long heldOtherLots) {
        if (amount < currentPrice) throw new IllegalArgumentException("Giá đặt không hợp lệ.");
        if (amount > balance) throw new IllegalArgumentException("Số dư khả dụng không đủ.");
    }
}`,
    hints: [
      "Tách riêng thông báo cho `PAUSED` và `PENDING` trước khi chặn chung `!RUNNING`.",
      "Giá đặt bằng giá hiện tại (`amount == currentPrice`) KHÔNG hợp lệ (`amount <= currentPrice`).",
      "Số dư khả dụng = `balance - heldOtherLots` (chỉ trừ tiền giữ ở các phiên KHÁC!)."
    ],
    guided: {
      prereq: "Thứ tự Fail-Fast validation trong `AuctionManager.bidding()` và `bid()`.",
      pseudocode: "role -> PAUSED -> PENDING -> RUNNING -> (price < amount <= MAX) -> !leader -> amount <= balance - heldOther",
      lineNotes: ["Người đang dẫn đầu không được tự đẩy giá mình lên ở `bid()` thủ công, nhưng ĐƯỢC phép nâng trần `autoBid()`!"]
    },
    tests: [
      tc("Hợp lệ hoàn toàn", "BIDDER, RUNNING, an, binh, 100, 150, 500, 200", "không ném lỗi", `Solution.validateBid("BIDDER", "RUNNING", "an", "binh", 100, 150, 500, 200);`),
      tc("Seller không được đặt giá", "SELLER", "ném lỗi role", `assertThrowsMsg(() -> Solution.validateBid("SELLER", "RUNNING", "s1", null, 100, 150, 500, 0), "Chỉ người mua");`),
      tc("Phiên PAUSED báo rõ tạm dừng", "PAUSED", "ném lỗi PAUSED", `assertThrowsMsg(() -> Solution.validateBid("BIDDER", "PAUSED", "an", null, 100, 150, 500, 0), "tạm dừng");`),
      tc("Giá bằng giá hiện tại bị từ chối", "amount==price", "ném lỗi giá", `assertThrowsMsg(() -> Solution.validateBid("BIDDER", "RUNNING", "an", null, 100, 100, 500, 0), "Giá đặt");`, true, "trap"),
      tc("Người đang dẫn đầu không tự bid", "userId==leader", "ném lỗi dẫn đầu", `assertThrowsMsg(() -> Solution.validateBid("BIDDER", "RUNNING", "an", "an", 100, 150, 500, 0), "dẫn đầu");`, true),
      tc("Thiếu số dư khả dụng do bị giữ ở phiên khác", "balance=500, heldOther=400, amount=150", "ném lỗi số dư", `assertThrowsMsg(() -> Solution.validateBid("BIDDER", "RUNNING", "an", null, 100, 150, 500, 400), "khả dụng");`, true, "trap"),
      tc("Vượt MAX_PRICE", "MAX_PRICE + 1", "ném lỗi giá", `assertThrowsMsg(() -> Solution.validateBid("BIDDER", "RUNNING", "an", null, 100, Solution.MAX_PRICE + 1, Long.MAX_VALUE, 0), "Giá đặt");`, true, "edge")
    ],
    stepExplanation: ["Kiểm tra tuần tự 7 điều kiện bảo vệ từ vai trò, trạng thái, giá trị, quyền dẫn đầu tới số dư khả dụng."],
    commonMistakes: ["So sánh `amount > balance` mà quên trừ `heldOtherLots`, hoặc dùng `<` thay vì `<=` cho `currentPrice`."],
    followUp: ["Tại sao `bid()` cấm người đang dẫn đầu đặt tiếp, nhưng `autoBid()` lại CHO PHÉP người đang dẫn đầu cập nhật trần?"]
  }),

  makeProblem({
    id: "P3-06", title: "Điền code tính lịch thời gian cho approve(), resume() và reopen()",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "fill", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Admin Lifecycle", "Time Arithmetic", "Business Logic"],
    btlLink: "Admin duyệt phiên muộn (approve), tạm dừng rồi tiếp tục (resume) và gỡ hủy (reopen) trong AuctionManager đều phải bù thời gian hợp lệ.",
    relatedClass: "AuctionManager", relatedMethod: "approve() / resume() / reopen()", sourcePath: "src/Server/service/AuctionManager.java", slide: 12,
    description: "Hoàn thiện 3 phương thức tính trạng thái và thời gian mới (trả record `Schedule(String status, long start, long end, boolean clearBids)`):\n1) `planApprove(long start, long end, long now)`: `duration = Math.max(60_000L, end - start)`. Nếu `end <= now`: `nextStart = now; nextEnd = now + duration`. `nextStatus = nextStart > now ? \"OPEN\" : \"RUNNING\"`. `clearBids = false`.\n2) `planResume(long start, long end, long pausedAt, long now)`: `pausedDuration = pausedAt > 0 ? Math.max(0L, now - pausedAt) : 0L`. `nextEnd = Math.max(now + 10_000L, end + pausedDuration)`. Trả `RUNNING`, giữ `start`, `clearBids = false`.\n3) `planReopen(long start, long end, boolean hadBids, long now)`: `duration = Math.max(60_000L, end - start)`. Nếu `hadBids || end <= now`: `nextStart = now; nextEnd = now + duration`. `nextStatus = nextStart > now ? \"OPEN\" : \"RUNNING\"`. Luôn `clearBids = true`.",
    contract: "planApprove / planResume / planReopen -> Schedule(status, start, end, clearBids)",
    constraints: ["Thời lượng tối thiểu khi gia hạn lại là 60_000ms", "Khi resume, thời gian còn lại tối thiểu là 10_000ms"],
    examples: [{ input: "planResume(0, 100_000, 60_000, 80_000)", output: "Schedule(RUNNING, 0, 120_000, false)" }],
    starterCode: `public class Solution {
    public record Schedule(String status, long start, long end, boolean clearBids) {}

    public static Schedule planApprove(long start, long end, long now) {
        // TODO
        return null;
    }
    public static Schedule planResume(long start, long end, long pausedAt, long now) {
        // TODO
        return null;
    }
    public static Schedule planReopen(long start, long end, boolean hadBids, long now) {
        // TODO
        return null;
    }
}`,
    referenceCode: `public class Solution {
    public record Schedule(String status, long start, long end, boolean clearBids) {}

    public static Schedule planApprove(long start, long end, long now) {
        long duration = Math.max(60_000L, end - start);
        long nextStart = start, nextEnd = end;
        if (nextEnd <= now) {
            nextStart = now;
            nextEnd = now + duration;
        }
        String nextStatus = nextStart > now ? "OPEN" : "RUNNING";
        return new Schedule(nextStatus, nextStart, nextEnd, false);
    }

    public static Schedule planResume(long start, long end, long pausedAt, long now) {
        long pausedDuration = pausedAt > 0 ? Math.max(0L, now - pausedAt) : 0L;
        long nextEnd = Math.max(now + 10_000L, end + pausedDuration);
        return new Schedule("RUNNING", start, nextEnd, false);
    }

    public static Schedule planReopen(long start, long end, boolean hadBids, long now) {
        long duration = Math.max(60_000L, end - start);
        long nextStart = start, nextEnd = end;
        if (hadBids || nextEnd <= now) {
            nextStart = now;
            nextEnd = now + duration;
        }
        String nextStatus = nextStart > now ? "OPEN" : "RUNNING";
        return new Schedule(nextStatus, nextStart, nextEnd, true);
    }
}`,
    wrongCode: `public class Solution {
    public record Schedule(String status, long start, long end, boolean clearBids) {}
    public static Schedule planApprove(long start, long end, long now) { return new Schedule("RUNNING", start, end, false); }
    public static Schedule planResume(long start, long end, long pausedAt, long now) { return new Schedule("RUNNING", start, end, false); }
    public static Schedule planReopen(long start, long end, boolean hadBids, long now) { return new Schedule("RUNNING", start, end, false); }
}`,
    hints: [
      "Trong `planApprove`: nếu Admin duyệt khi `end <= now` (quá giờ đóng dự kiến), dịch cả phiên sang `[now, now + duration]`.",
      "Trong `planResume`: bù đúng `now - pausedAt`, đồng thời đảm bảo `nextEnd >= now + 10_000L` để bidder kịp thao tác.",
      "Trong `planReopen`: vì khi `CANCEL` đã giải phóng tiền ký quỹ, nếu phục hồi lại bids cũ sẽ vỡ toàn vẹn ví — nên luôn `clearBids = true`!"
    ],
    guided: {
      prereq: "Vòng đời phiên đấu giá mở rộng do Admin kiểm soát trong `AuctionManager.java` dòng 123–183.",
      pseudocode: "approve: end<=now -> shift [now, now+dur]\nresume: end = max(now+10s, end + pausedDur)\nreopen: hadBids||end<=now -> shift; luôn clearBids=true",
      lineNotes: ["Điểm ăn điểm khi vấn đáp: giải thích TẠI SAO `reopen()` phải xóa bids cũ (vì hủy phiên đã nhả escrow, người cũ có thể đã rút hết tiền!)."]
    },
    tests: [
      tc("Approve sớm trước giờ mở -> OPEN", "start=200k, end=300k, now=100k", "OPEN giữ lịch", `assertEq(new Solution.Schedule("OPEN", 200_000, 300_000, false), Solution.planApprove(200_000, 300_000, 100_000));`),
      tc("Approve muộn sau giờ đóng -> dời sang RUNNING", "start=10k, end=100k, now=150k", "RUNNING [150k, 240k]", `assertEq(new Solution.Schedule("RUNNING", 150_000, 240_000, false), Solution.planApprove(10_000, 100_000, 150_000));`),
      tc("Resume bù đúng thời gian tạm dừng", "end=100k, pausedAt=60k, now=80k", "end=120k", `assertEq(new Solution.Schedule("RUNNING", 0, 120_000, false), Solution.planResume(0, 100_000, 60_000, 80_000));`),
      tc("Resume khi pausedAt=0 và đã qua end -> tối thiểu now+10s", "end=50k, pausedAt=0, now=80k", "end=90k", `assertEq(new Solution.Schedule("RUNNING", 0, 90_000, false), Solution.planResume(0, 50_000, 0, 80_000));`, true, "edge"),
      tc("Reopen phiên chưa có bid, chưa tới start -> OPEN, clearBids=true", "start=200k, end=300k, hadBids=false, now=100k", "OPEN", `assertEq(new Solution.Schedule("OPEN", 200_000, 300_000, true), Solution.planReopen(200_000, 300_000, false, 100_000));`, true),
      tc("Reopen phiên đã có bid -> reset thời lượng từ now & clearBids", "start=10k, end=200k, hadBids=true, now=50k", "RUNNING [50k, 240k]", `assertEq(new Solution.Schedule("RUNNING", 50_000, 240_000, true), Solution.planReopen(10_000, 200_000, true, 50_000));`, true, "trap"),
      tc("Duration gốc < 60s được nâng tối thiểu lên 60s", "start=0, end=20k, now=50k", "end=110k", `assertEq(new Solution.Schedule("RUNNING", 50_000, 110_000, false), Solution.planApprove(0, 20_000, 50_000));`, true, "edge")
    ],
    stepExplanation: ["Tính `duration >= 60_000L`, dời lịch khi cần và đảm bảo toàn vẹn ký quỹ ở `reopen()`."],
    commonMistakes: ["Quên kẹp `Math.max(now + 10_000L, ...)` ở `resume` khiến phiên vừa mở lại đã bị `tick()` đóng ngay lập tức."],
    followUp: ["Tại sao khi `reopen()` một phiên đã có lượt đấu, hệ thống phải xóa toàn bộ `bids` thay vì khôi phục người dẫn đầu cũ?"]
  }),

  makeProblem({
    id: "P3-07", title: "Điền code nạp/rút tiền Idempotent với UUID requestId",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "fill", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Idempotency", "UUID", "Ledger"],
    btlLink: "AuctionManager.moveMoney() chuẩn hóa UUID và kiểm tra `recordedAmount(user, ref)` để bấm đúp hoặc retry mạng không bao giờ cộng/trừ tiền 2 lần.",
    relatedClass: "AuctionManager", relatedMethod: "moveMoney(User, boolean, long, String)", sourcePath: "src/Server/service/AuctionManager.java", slide: 11,
    description: "Hoàn thiện lớp `WalletGuard` với hàm `moveMoney(boolean deposit, long amount, String requestId)`:\n- `amount` phải thuộc `(0, MAX_PRICE]`.\n- `requestId` phải parse được bằng `UUID.fromString(requestId)` (dùng bản chuẩn hóa `UUID.fromString(...).toString()` làm khóa `ref`).\n- `delta = deposit ? amount : -amount`.\n- Nếu `ref` đã tồn tại trong `ledger`: nếu giá trị cũ `!= delta` → ném `IllegalArgumentException(\"Mã giao dịch đã được dùng cho số tiền khác.\")`; nếu bằng → trả về `balance` hiện tại mà KHÔNG cộng/trừ lần 2!\n- Nếu nạp (`deposit=true`): kiểm `balance <= MAX_PRICE - amount`.\n- Nếu rút (`deposit=false`): kiểm `amount <= balance - held`.\n- Ghi vào `ledger`, cập nhật `balance += delta` và trả `balance` mới.",
    contract: "new Solution.WalletGuard(balance, held).moveMoney(deposit, amount, requestId)",
    constraints: ["UUID chấp nhận cả chữ HOA và chữ thường rồi chuẩn hóa về lowercase (UUID.toString())", "MAX_PRICE = 999_999_999_999_999L"],
    examples: [{ input: "deposit 100k hai lần cùng UUID", output: "Cả 2 lần đều trả balance + 100k (chỉ cộng 1 lần)" }],
    starterCode: `import java.util.*;

public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;

    public static class WalletGuard {
        private long balance;
        private final long held;
        private final Map<String, Long> ledger = new HashMap<>();

        public WalletGuard(long balance, long held) {
            this.balance = balance;
            this.held = held;
        }
        public long balance() { return balance; }
        public int entryCount() { return ledger.size(); }

        public long moveMoney(boolean deposit, long amount, String requestId) {
            // TODO: Điền logic kiểm tra UUID, idempotency, tràn số, số dư khả dụng
            return balance;
        }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;

    public static class WalletGuard {
        private long balance;
        private final long held;
        private final Map<String, Long> ledger = new HashMap<>();

        public WalletGuard(long balance, long held) {
            this.balance = balance;
            this.held = held;
        }
        public long balance() { return balance; }
        public int entryCount() { return ledger.size(); }

        public long moveMoney(boolean deposit, long amount, String requestId) {
            if (amount <= 0 || amount > MAX_PRICE) throw new IllegalArgumentException("Số tiền không hợp lệ.");
            if (requestId == null || requestId.isBlank()) throw new IllegalArgumentException("Thiếu mã giao dịch.");
            final String ref;
            try { ref = UUID.fromString(requestId).toString(); }
            catch (IllegalArgumentException e) { throw new IllegalArgumentException("Mã giao dịch không hợp lệ."); }
            long delta = deposit ? amount : -amount;
            Long prev = ledger.get(ref);
            if (prev != null) {
                if (prev != delta) throw new IllegalArgumentException("Mã giao dịch đã được dùng cho số tiền khác.");
                return balance;
            }
            if (deposit) {
                if (balance > MAX_PRICE - amount) throw new IllegalArgumentException("Số dư sau khi nạp vượt giới hạn.");
            } else {
                if (amount > balance - held) throw new IllegalArgumentException("Số dư khả dụng không đủ để rút.");
            }
            ledger.put(ref, delta);
            balance += delta;
            return balance;
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;
    public static class WalletGuard {
        private long balance; private final long held;
        public WalletGuard(long balance, long held) { this.balance = balance; this.held = held; }
        public long balance() { return balance; }
        public int entryCount() { return 0; }
        public long moveMoney(boolean deposit, long amount, String requestId) {
            balance += deposit ? amount : -amount;
            return balance;
        }
    }
}`,
    hints: [
      "`UUID.fromString(requestId).toString()` vừa kiểm định dạng hợp lệ vừa chuẩn hóa chữ hoa/thường về 1 khóa duy nhất!",
      "Kiểm tra `ledger.get(ref)` TRƯỚC khi kiểm số dư — vì nếu request rút đã chạy thành công trước đó và client gửi lại, phải trả lại kết quả cũ thay vì báo thiếu tiền!",
      "Chống tràn số khi nạp bằng `balance > MAX_PRICE - amount` thay vì `balance + amount > MAX_PRICE`."
    ],
    guided: {
      prereq: "Idempotency Key (khóa bất biến) cho thao tác tài chính khi mạng TCP bị timeout và gửi lại.",
      pseudocode: "parse UUID -> check ledger(ref) -> nếu trùng và delta khớp return balance -> nếu khác delta ném lỗi -> check giới hạn -> ghi ledger",
      lineNotes: ["Trong SQLite thật, bảng `wallet_entry` có `PRIMARY KEY(owner, ref)` tạo chốt chặn thứ 2 ở tầng database!"]
    },
    tests: [
      tc("Nạp thành công và retry cùng UUID không cộng đúp", "deposit 100k x2 cùng UUID", "balance=100k, entries=1", `var w = new Solution.WalletGuard(0, 0); String id = "550e8400-e29b-41d4-a716-446655440000"; assertEq(100_000L, w.moveMoney(true, 100_000, id)); assertEq(100_000L, w.moveMoney(true, 100_000, id.toUpperCase())); assertEq(1, w.entryCount());`),
      tc("Tái sử dụng UUID cho số tiền khác bị chặn", "cùng UUID khác số tiền", "ném lỗi", `var w = new Solution.WalletGuard(0, 0); String id = "550e8400-e29b-41d4-a716-446655440001"; w.moveMoney(true, 100_000, id); assertThrowsMsg(() -> w.moveMoney(true, 200_000, id), "số tiền khác");`),
      tc("Tái sử dụng UUID từ nạp sang rút (delta trái dấu) bị chặn", "cùng UUID đổi dấu", "ném lỗi", `var w = new Solution.WalletGuard(500_000, 0); String id = "550e8400-e29b-41d4-a716-446655440002"; w.moveMoney(true, 100_000, id); assertThrowsMsg(() -> w.moveMoney(false, 100_000, id), "số tiền khác");`, true, "trap"),
      tc("Rút quá số dư khả dụng (balance - held) bị chặn", "bal=500k, held=300k, rút 250k", "ném lỗi khả dụng", `var w = new Solution.WalletGuard(500_000, 300_000); assertThrowsMsg(() -> w.moveMoney(false, 250_000, "550e8400-e29b-41d4-a716-446655440003"), "khả dụng");`),
      tc("Retry lệnh rút vừa rút hết số dư khả dụng vẫn thành công", "rút sạch usable rồi retry", "không báo lỗi thiếu tiền", `var w = new Solution.WalletGuard(500_000, 300_000); String id = "550e8400-e29b-41d4-a716-446655440004"; assertEq(300_000L, w.moveMoney(false, 200_000, id)); assertEq(300_000L, w.moveMoney(false, 200_000, id));`, true, "trap"),
      tc("UUID sai định dạng và vượt MAX_PRICE bị chặn", "bad UUID & overflow", "ném lỗi", `var w = new Solution.WalletGuard(Solution.MAX_PRICE - 10, 0); assertThrowsMsg(() -> w.moveMoney(true, 5, "not-a-uuid"), "không hợp lệ"); assertThrowsMsg(() -> w.moveMoney(true, 20, "550e8400-e29b-41d4-a716-446655440005"), "vượt giới hạn");`, true, "edge")
    ],
    stepExplanation: ["Kiểm tra idempotency theo UUID chuẩn hóa trước khi áp dụng giới hạn nạp/rút."],
    commonMistakes: ["Kiểm tra số dư TRƯỚC khi kiểm tra idempotency -> khi mạng retry lệnh rút vừa xong bị báo oan là không đủ tiền!"],
    followUp: ["Điều gì xảy ra nếu người dùng gửi UUID hợp lệ nhưng khác hoa/thường (`ABC...` vs `abc...`)?"]
  }),

  makeProblem({
    id: "P3-08", title: "Điền code kiểm soát quyền sendChat() và switchRole() (Mở rộng)",
    member: "tan", part: "p3", mandatory: true, priority: "A", category: "fill", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["Authorization", "Input Sanitization", "Role Switching"],
    btlLink: "Tính năng mở rộng trong AuctionServer: phòng chat chỉ mở khi RUNNING cho người đã bid/seller/admin và chặn ký tự điều khiển; đổi vai trò cấm khi còn tiền ký quỹ hoặc phiên đang mở.",
    relatedClass: "AuctionServer", relatedMethod: "sendChat / switchRole", sourcePath: "src/Server/network/AuctionServer.java", slide: 12,
    description: "Hoàn thiện 2 hàm kiểm tra nghiệp vụ mở rộng:\n1) `validateChat(String status, String userId, String role, String seller, Set<String> bidders, String rawText)` → trả về chuỗi `rawText.strip()` nếu hợp lệ; ném `IllegalArgumentException` nếu:\n   - `status` khác `RUNNING`\n   - user không phải `ADMIN`, không phải `seller`, và không nằm trong `bidders`\n   - `body` rỗng, `> 400` ký tự, hoặc chứa ký tự điều khiển ISO (`Character.isISOControl(c) && c != '\\n'`).\n2) `canSwitchRole(String currentRole, String targetRole, long heldAmount, boolean sellerHasActiveLot)` → trả `true` nếu được phép chuyển (hoặc giữ nguyên vai trò hợp lệ khác `ADMIN`), ném `IllegalArgumentException` nếu: `currentRole` là `ADMIN`, `targetRole` là `ADMIN` hoặc không thuộc `BIDDER`/`SELLER`, còn `heldAmount > 0` (khi đổi vai trò), hoặc đang là `SELLER` mà `sellerHasActiveLot == true`.",
    contract: "validateChat(...) -> String & canSwitchRole(...) -> boolean",
    constraints: ["Ký tự xuống dòng `\\n` ĐƯỢC phép trong tin nhắn chat; `\\r`, `\\0`, `\\u0007` bị cấm", "Đổi sang chính vai trò hiện tại (BIDDER -> BIDDER) không bị chặn bởi held"],
    examples: [{ input: "validateChat(\"RUNNING\", \"an\", \"BIDDER\", \"s1\", Set.of(\"an\"), \"  Chào shop\\nGiá tốt!  \")", output: "\"Chào shop\\nGiá tốt!\"" }],
    starterCode: `import java.util.*;

public class Solution {
    public static String validateChat(String status, String userId, String role, String seller, Set<String> bidders, String rawText) {
        // TODO
        return "";
    }
    public static boolean canSwitchRole(String currentRole, String targetRole, long heldAmount, boolean sellerHasActiveLot) {
        // TODO
        return false;
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static String validateChat(String status, String userId, String role, String seller, Set<String> bidders, String rawText) {
        if (!"RUNNING".equals(status)) throw new IllegalArgumentException("Phòng chat đã khóa vì phiên không còn đang đấu.");
        boolean allowed = "ADMIN".equals(role) || (userId != null && userId.equals(seller)) || (bidders != null && bidders.contains(userId));
        if (!allowed) throw new IllegalArgumentException("Chỉ thành viên đã đặt giá mới có thể chat.");
        if (rawText == null) throw new IllegalArgumentException("Tin nhắn không hợp lệ.");
        String body = rawText.strip();
        if (body.isEmpty() || body.length() > 400 || body.chars().anyMatch(c -> Character.isISOControl(c) && c != '\\n')) {
            throw new IllegalArgumentException("Tin nhắn cần từ 1 đến 400 ký tự hợp lệ.");
        }
        return body;
    }

    public static boolean canSwitchRole(String currentRole, String targetRole, long heldAmount, boolean sellerHasActiveLot) {
        if ("ADMIN".equals(currentRole)) throw new IllegalArgumentException("Tài khoản quản trị không thể đổi vai trò.");
        if (!"BIDDER".equals(targetRole) && !"SELLER".equals(targetRole)) throw new IllegalArgumentException("Chỉ được chuyển giữa Người mua và Người bán.");
        if (!targetRole.equals(currentRole)) {
            if (heldAmount > 0) throw new IllegalArgumentException("Tài khoản còn tiền đang giữ ký quỹ.");
            if ("SELLER".equals(currentRole) && sellerHasActiveLot) throw new IllegalArgumentException("Bạn còn phiên đấu đang mở.");
        }
        return true;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static String validateChat(String status, String userId, String role, String seller, Set<String> bidders, String rawText) {
        return rawText.trim();
    }
    public static boolean canSwitchRole(String currentRole, String targetRole, long heldAmount, boolean sellerHasActiveLot) {
        return true;
    }
}`,
    hints: [
      "Trong `validateChat`: dùng `body.chars().anyMatch(c -> Character.isISOControl(c) && c != '\\n')` giống hệt `AuctionServer.java` dòng 260.",
      "Admin và Seller luôn được chat trong phiên RUNNING ngay cả khi không nằm trong `bidders`.",
      "Trong `canSwitchRole`: nếu `targetRole.equals(currentRole)` thì không cần chặn `heldAmount`."
    ],
    guided: {
      prereq: "Bảo vệ dữ liệu nhất quán khi cho phép 1 tài khoản chuyển vai trò linh hoạt giữa Người mua và Người bán.",
      pseudocode: "chat: RUNNING -> (ADMIN|seller|in bidders) -> strip & len 1..400 & no ISO control except \\n\nswitchRole: !ADMIN -> target in {BIDDER,SELLER} -> if changing: held==0 && !(SELLER && activeLot)",
      lineNotes: ["Chặn ký tự điều khiển ISO tránh phá vỡ giao thức JSON-per-line hoặc hiển thị terminal/UI bất thường."]
    },
    tests: [
      tc("Chat hợp lệ có xuống dòng \\n", "RUNNING, bidder, có \\n", "strip sạch", `assertEq("Xin chào\\nCòn hàng không?", Solution.validateChat("RUNNING", "an", "BIDDER", "s1", Set.of("an"), "  Xin chào\\nCòn hàng không?  "));`),
      tc("Người chưa đặt giá không được chat", "khách lạ", "ném lỗi", `assertThrowsMsg(() -> Solution.validateChat("RUNNING", "la", "BIDDER", "s1", Set.of("an"), "Hi"), "đã đặt giá");`),
      tc("Phiên FINISHED khóa chat", "FINISHED", "ném lỗi", `assertThrowsMsg(() -> Solution.validateChat("FINISHED", "s1", "SELLER", "s1", Set.of(), "Hi"), "khóa");`),
      tc("Chặn ký tự điều khiển \\u0007 và quá 400 ký tự", "ISO control / >400", "ném lỗi", `assertThrowsMsg(() -> Solution.validateChat("RUNNING", "adm", "ADMIN", "s1", Set.of(), "abc\\u0007"), "400"); assertThrowsMsg(() -> Solution.validateChat("RUNNING", "adm", "ADMIN", "s1", Set.of(), "a".repeat(401)), "400");`, true, "edge"),
      tc("switchRole: cấm khi còn held > 0 hoặc SELLER còn phiên mở", "held>0 / activeLot", "ném lỗi", `assertThrowsMsg(() -> Solution.canSwitchRole("BIDDER", "SELLER", 100, false), "ký quỹ"); assertThrowsMsg(() -> Solution.canSwitchRole("SELLER", "BIDDER", 0, true), "phiên đấu");`, true),
      tc("switchRole: cấm ADMIN đổi vai trò và cấm đổi lên ADMIN", "ADMIN guards", "ném lỗi", `assertThrowsMsg(() -> Solution.canSwitchRole("ADMIN", "BIDDER", 0, false), "quản trị"); assertThrowsMsg(() -> Solution.canSwitchRole("BIDDER", "ADMIN", 0, false), "Người mua"); assertTrue(Solution.canSwitchRole("BIDDER", "SELLER", 0, false), "ok");`, true)
    ],
    stepExplanation: ["Kiểm tra đầy đủ trạng thái phòng, quyền tham gia, ký tự hợp lệ cho chat và điều kiện an toàn ví/phiên khi đổi vai trò."],
    commonMistakes: ["Cấm cả ký tự `\\n` hoặc cho phép chuyển `targetRole = \"ADMIN\"` (lỗ hổng leo thang đặc quyền!)."],
    followUp: ["Tại sao phải chặn `SELLER -> BIDDER` khi vẫn còn phiên `PENDING`?"]
  }),

  // ==================== 4 DEBUG ====================
  makeProblem({
    id: "P3-09", title: "Sửa lỗi Race Condition khi 20 luồng đặt giá đồng thời",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "debug", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Concurrency", "synchronized", "Race Condition"],
    btlLink: "AuctionManager đồng bộ mọi thao tác ghi bằng `synchronized` để nhiều Virtual Thread trên AuctionServer không gây check-then-act race condition.",
    relatedClass: "AuctionManager", relatedMethod: "synchronized bid()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Đoạn code `ConcurrentLot` dưới đây bị lỗi Race Condition nghiêm trọng: khi 20 luồng đồng thời đặt giá tăng dần, `price` bị ghi đè thấp hơn, `history` mất phần tử hoặc ném `ConcurrentModificationException`!\nHãy sửa lỗi đồng bộ hóa để:\n1) Mọi lời gọi `placeBid(bidder, amount)` là nguyên tử (atomic): chỉ chấp nhận nếu `amount > price && !bidder.equals(leader)`.\n2) `history()` trả bản sao bất biến (`List.copyOf`) an toàn cho luồng đọc.\n3) Danh sách `history` luôn tăng nghiêm ngặt và không mất bất kỳ lượt thắng nào dưới tải 20 luồng đồng thời.",
    contract: "ConcurrentLot.placeBid(bidder, amount) -> boolean, price(), leader(), history()",
    constraints: ["Test chạy thật với 20 luồng + CountDownLatch", "Không dùng sleep"],
    examples: [{ input: "20 luồng cùng đặt các mức giá khác nhau", output: "history tăng nghiêm ngặt, price == phần tử cuối history" }],
    starterCode: `import java.util.*;

public class Solution {
    public record Bid(String bidder, long amount) {}

    public static class ConcurrentLot {
        private long price;
        private String leader;
        private final List<Bid> history = new ArrayList<>();

        public ConcurrentLot(long opening) { this.price = opening; }

        // BUG: Thiếu đồng bộ hóa (check-then-act race condition!)
        public boolean placeBid(String bidder, long amount) {
            if (amount <= price || bidder.equals(leader)) return false;
            Thread.yield();
            price = amount;
            leader = bidder;
            history.add(new Bid(bidder, amount));
            return true;
        }

        public long price() { return price; }
        public String leader() { return leader; }
        public List<Bid> history() { return history; }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record Bid(String bidder, long amount) {}

    public static class ConcurrentLot {
        private long price;
        private String leader;
        private final List<Bid> history = new ArrayList<>();

        public ConcurrentLot(long opening) { this.price = opening; }

        public synchronized boolean placeBid(String bidder, long amount) {
            if (bidder == null || amount <= price || bidder.equals(leader)) return false;
            price = amount;
            leader = bidder;
            history.add(new Bid(bidder, amount));
            return true;
        }

        public synchronized long price() { return price; }
        public synchronized String leader() { return leader; }
        public synchronized List<Bid> history() { return List.copyOf(history); }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record Bid(String bidder, long amount) {}
    public static class ConcurrentLot {
        private volatile long price;
        private volatile String leader;
        private final List<Bid> history = new ArrayList<>();
        public ConcurrentLot(long opening) { this.price = opening; }
        public boolean placeBid(String bidder, long amount) {
            if (amount <= price || bidder.equals(leader)) return false;
            Thread.yield();
            price = amount;
            leader = bidder;
            history.add(new Bid(bidder, amount));
            return true;
        }
        public long price() { return price; }
        public String leader() { return leader; }
        public List<Bid> history() { return history; }
    }
}`,
    hints: [
      "`volatile` KHÔNG giải quyết được check-then-act (`if (amount <= price)` rồi mới ghi `price = amount`)!",
      "Đặt `synchronized` cho cả `placeBid`, `price`, `leader`, `history` để đảm bảo cả mutual exclusion lẫn memory visibility.",
      "Trả `List.copyOf(history)` trong `history()` để bên ngoài không thể sửa trộm hoặc đọc danh sách đang bị thêm phần tử."
    ],
    guided: {
      prereq: "Tại sao `volatile` thất bại với compound action (check-then-act) và cần monitor lock (`synchronized`).",
      pseudocode: "synchronized placeBid: kiểm tra -> cập nhật price/leader/history trong cùng 1 critical section\nsynchronized history(): return List.copyOf(history)",
      lineNotes: ["Giảng viên RẤT hay hỏi: 'Thay `synchronized` bằng `volatile` được không?' -> Đáp: KHÔNG, vì đọc-so-sánh-ghi là 3 thao tác rời rạc!"]
    },
    tests: [
      tc("Đặt giá tuần tự cơ bản", "100 -> 150 -> 200", "price=200, size=2", `var lot = new Solution.ConcurrentLot(100); assertTrue(lot.placeBid("a", 150), "ok1"); assertFalse(lot.placeBid("a", 200), "same leader"); assertTrue(lot.placeBid("b", 200), "ok2"); assertEq(200L, lot.price()); assertEq(2, lot.history().size());`),
      tc("Từ chối giá <= hiện tại", "100 -> 100, 90", "false", `var lot = new Solution.ConcurrentLot(100); assertFalse(lot.placeBid("a", 100), "eq"); assertFalse(lot.placeBid("a", 90), "lt");`),
      tc("history() trả bản sao bất biến", "mutate list", "throws UnsupportedOperationException", `var lot = new Solution.ConcurrentLot(100); lot.placeBid("a", 120); assertThrowsType(() -> lot.history().add(new Solution.Bid("x", 999)), UnsupportedOperationException.class);`),
      tc("Stress test 20 luồng tranh cùng 1 mức giá 500 -> duy nhất 1 người thắng!", "20 threads same amount 500", "accepted==1", `var lot = new Solution.ConcurrentLot(100); var latch = new CountDownLatch(1); var wins = new AtomicInteger(); List<Thread> ts = new ArrayList<>(); for (int i = 0; i < 20; i++) { final String u = "u" + i; Thread t = new Thread(() -> { try { latch.await(); if (lot.placeBid(u, 500)) wins.incrementAndGet(); } catch (Exception ignored) {} }); ts.add(t); t.start(); } latch.countDown(); for (Thread t : ts) t.join(); assertEq(1, wins.get()); assertEq(1, lot.history().size()); assertEq(500L, lot.price());`, true, "trap"),
      tc("Stress test 20 luồng x 15 lượt tăng giá -> history luôn tăng nghiêm ngặt!", "20 threads x 15 bids", "strictly increasing", `var lot = new Solution.ConcurrentLot(0); var latch = new CountDownLatch(1); List<Thread> ts = new ArrayList<>(); for (int i = 0; i < 20; i++) { final int id = i; Thread t = new Thread(() -> { try { latch.await(); for (int k = 1; k <= 15; k++) lot.placeBid("u" + id, k * 100L + id); } catch (Exception ignored) {} }); ts.add(t); t.start(); } latch.countDown(); for (Thread t : ts) t.join(); var h = lot.history(); assertTrue(h.size() >= 1, "has bids"); long prev = 0; String prevLeader = null; for (var b : h) { assertTrue(b.amount() > prev, "strictly increasing: " + b.amount() + " <= " + prev); assertFalse(b.bidder().equals(prevLeader), "no consecutive same bidder"); prev = b.amount(); prevLeader = b.bidder(); } assertEq(prev, lot.price());`, true, "trap"),
      tc("Stress test 10 vòng lặp lại để chắc chắn không có race ngẫu nhiên", "10 rounds x 12 threads", "all invariant hold", `for (int r = 0; r < 10; r++) { var lot = new Solution.ConcurrentLot(10); var latch = new CountDownLatch(1); var wins = new AtomicInteger(); List<Thread> ts = new ArrayList<>(); for (int i = 0; i < 12; i++) { final String u = "b" + i; Thread t = new Thread(() -> { try { latch.await(); if (lot.placeBid(u, 100)) wins.incrementAndGet(); } catch (Exception ignored) {} }); ts.add(t); t.start(); } latch.countDown(); for (Thread t : ts) t.join(); assertEq(1, wins.get()); }`, true, "stress")
    ],
    stepExplanation: ["Thêm `synchronized` vào toàn bộ method đọc/ghi trạng thái chung và trả bản sao bất biến `List.copyOf(history)`."],
    commonMistakes: ["Chỉ dùng `volatile` hoặc quên `synchronized` ở `history()` gây `ConcurrentModificationException`."],
    followUp: ["Tại sao trong 8SYSTEM, `AuctionManager` dùng `synchronized` trên toàn instance (monitor lock) thay vì khóa riêng từng phiên? Nhược điểm khi tải rất cao là gì?"]
  }),

  makeProblem({
    id: "P3-10", title: "Sửa 3 lỗi kinh điển trong AuctionManager.resolve()",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "debug", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["PriorityQueue Comparator", "Proxy Bidding Bugfix"],
    btlLink: "3 lỗi rất dễ mắc khi tự viết lại resolve(): sai chiều PriorityQueue, quên tie-break priority, và tính sai target khi rival >= target.",
    relatedClass: "AuctionManager", relatedMethod: "resolve()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Hàm `resolveAuto(long curPrice, String curLeader, List<Rule> rules)` dưới đây đang có 3 lỗi nghiêm trọng:\n- Lỗi 1: `PriorityQueue` sắp xếp `maximum` TĂNG dần (lấy người trần thấp nhất!).\n- Lỗi 2: Không so sánh `priority` tăng dần khi `maximum` bằng nhau.\n- Lỗi 3: Quên điều kiện `|| rival >= target` và quên kẹp `Math.min(first.maximum(), ...)` khiến giá vượt trần!\nHãy tìm và sửa triệt để cả 3 lỗi.",
    contract: "public static Outcome resolveAuto(long curPrice, String curLeader, List<Rule> rules)",
    constraints: ["Trả Outcome(leader, price, added)", "Không sửa danh sách rules đầu vào"],
    examples: [{ input: "100, null, [Rule(a,500,20,1), Rule(b,300,10,2)]", output: "Outcome(a, 320, true)" }],
    starterCode: `import java.util.*;

public class Solution {
    public record Rule(String bidder, long maximum, long increment, long priority) {}
    public record Outcome(String leader, long price, boolean added) {}

    public static Outcome resolveAuto(long curPrice, String curLeader, List<Rule> rules) {
        // BUGS: Sai chiều Comparator, thiếu tie-breaker, thiếu điều kiện rival >= target & Math.min!
        var queue = new PriorityQueue<>(Comparator.comparingLong(Rule::maximum));
        queue.addAll(rules);
        Rule first = queue.poll();
        if (first != null && first.maximum() > curPrice) {
            long rival = queue.isEmpty() ? 0 : queue.peek().maximum();
            long target = curPrice;
            if (!first.bidder().equals(curLeader)) {
                target = Math.max(target, rival) + first.increment();
            }
            if (target > curPrice) {
                return new Outcome(first.bidder(), target, true);
            }
        }
        return new Outcome(curLeader, curPrice, false);
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record Rule(String bidder, long maximum, long increment, long priority) {}
    public record Outcome(String leader, long price, boolean added) {}

    public static Outcome resolveAuto(long curPrice, String curLeader, List<Rule> rules) {
        var queue = new PriorityQueue<>(Comparator.comparingLong(Rule::maximum).reversed().thenComparingLong(Rule::priority));
        queue.addAll(rules);
        Rule first = queue.poll();
        if (first != null && first.maximum() > curPrice) {
            long rival = queue.isEmpty() ? 0 : queue.peek().maximum();
            long target = curPrice;
            if (!first.bidder().equals(curLeader) || rival >= target) {
                target = Math.min(first.maximum(), Math.max(target, rival) + first.increment());
            }
            if (target > curPrice) {
                return new Outcome(first.bidder(), target, true);
            }
        }
        return new Outcome(curLeader, curPrice, false);
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record Rule(String bidder, long maximum, long increment, long priority) {}
    public record Outcome(String leader, long price, boolean added) {}
    public static Outcome resolveAuto(long curPrice, String curLeader, List<Rule> rules) {
        var queue = new PriorityQueue<>(Comparator.comparingLong(Rule::maximum).reversed());
        queue.addAll(rules);
        Rule first = queue.poll();
        if (first != null && first.maximum() > curPrice) {
            long rival = queue.isEmpty() ? 0 : queue.peek().maximum();
            long target = Math.max(curPrice, rival) + first.increment();
            return new Outcome(first.bidder(), target, true);
        }
        return new Outcome(curLeader, curPrice, false);
    }
}`,
    hints: [
      "`Comparator.comparingLong(Rule::maximum).reversed().thenComparingLong(Rule::priority)`.",
      "Kẹp trần: `Math.min(first.maximum(), Math.max(target, rival) + first.increment())`.",
      "Điều kiện kích hoạt nhảy giá: `!first.bidder().equals(curLeader) || rival >= target`."
    ],
    guided: {
      prereq: "Min-heap mặc định trong `java.util.PriorityQueue` và cách đảo ngược sang Max-heap có tie-breaker.",
      pseudocode: "Comparator = max DESC, priority ASC\nif !leader || rival >= curPrice: target = min(first.max, max(curPrice, rival) + first.inc)",
      lineNotes: ["Chú ý: `.reversed()` đảo toàn bộ comparator đứng TRƯỚC nó, nên `.thenComparingLong(Rule::priority)` phải đặt SAU `.reversed()`!"]
    },
    tests: [
      tc("Lấy người trần cao nhất vượt qua người nhì", "100, null, [a:500, b:300]", "a:320", `assertEq(new Solution.Outcome("a", 320, true), Solution.resolveAuto(100, null, List.of(new Solution.Rule("a", 500, 20, 1), new Solution.Rule("b", 300, 10, 2))));`),
      tc("Kẹp đúng ở trần maximum không vượt quá", "100, null, [a:305 inc 20, b:300]", "a:305", `assertEq(new Solution.Outcome("a", 305, true), Solution.resolveAuto(100, null, List.of(new Solution.Rule("a", 305, 20, 1), new Solution.Rule("b", 300, 10, 2))));`),
      tc("Hòa trần -> priority nhỏ hơn thắng", "100, null, [b:400 prio 5, a:400 prio 2]", "a:400", `assertEq(new Solution.Outcome("a", 400, true), Solution.resolveAuto(100, null, List.of(new Solution.Rule("b", 400, 20, 5), new Solution.Rule("a", 400, 10, 2))));`, false, "trap"),
      tc("Đang dẫn đầu nhưng có rival mới >= curPrice -> phải phản công", "200, a, [a:500 inc 30, b:350]", "a:380", `assertEq(new Solution.Outcome("a", 380, true), Solution.resolveAuto(200, "a", List.of(new Solution.Rule("a", 500, 30, 1), new Solution.Rule("b", 350, 10, 2))));`, true, "trap"),
      tc("Đang dẫn đầu và rival < curPrice -> giữ nguyên không tự đẩy giá", "400, a, [a:500 inc 30, b:350]", "a:400 false", `assertEq(new Solution.Outcome("a", 400, false), Solution.resolveAuto(400, "a", List.of(new Solution.Rule("a", 500, 30, 1), new Solution.Rule("b", 350, 10, 2))));`, true, "trap"),
      tc("Danh sách rule rỗng -> giữ nguyên", "100, x, []", "x:100 false", `assertEq(new Solution.Outcome("x", 100, false), Solution.resolveAuto(100, "x", List.of()));`, true, "edge")
    ],
    stepExplanation: ["Đảo chiều `maximum` trước rồi mới `.thenComparingLong(priority)`, bổ sung `rival >= target` và `Math.min`."],
    commonMistakes: ["Đặt `.reversed()` ở cuối cùng khiến `priority` bị đảo ngược (người đặt SAU lại thắng!)."],
    followUp: ["Nếu viết `Comparator.comparingLong(Rule::maximum).thenComparingLong(Rule::priority).reversed()` thì sai chỗ nào?"]
  }),

  makeProblem({
    id: "P3-11", title: "Sửa lỗi tính tiền ký quỹ held(user, exceptLot) khi nâng giá",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "debug", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Escrow Bugfix", "Double Counting"],
    btlLink: "Khi người dùng đang dẫn đầu phiên X với 200k và đặt thêm autoBid 300k trên CHÍNH phiên X, nếu không loại trừ `exceptLot = X`, hệ thống bắt có 500k thay vì 300k!",
    relatedClass: "AuctionStore", relatedMethod: "held(String name, String exceptLot)", sourcePath: "src/Server/repository/AuctionStore.java", slide: 11,
    description: "Hàm `usableForLot(long balance, List<LotSnap> lots, String user, String targetLotId)` bên dưới có 3 lỗi:\n1) Quên bỏ qua `targetLotId` khi cộng tiền giữ.\n2) Cộng luôn tiền giữ của phiên `CANCELED` và `PAID`.\n3) Quên giữ tiền cho phiên `PAUSED`.\nHãy sửa để hàm trả về số dư khả dụng đúng nhất cho `targetLotId` (khi `targetLotId == null`, tính số dư khả dụng cho rút tiền — trừ mọi phiên).",
    contract: "public static long usableForLot(long balance, List<LotSnap> lots, String user, String targetLotId)",
    constraints: ["Dùng Math.addExact khi cộng tổng held", "Giả định mỗi LotSnap lưu ruleMax của riêng user (0 nếu không có)"],
    examples: [{ input: "balance=500, lots=[(L1,RUNNING,an,200,0), (L2,RUNNING,an,150,0)], user=an, target=L1", output: "350 (chỉ trừ L2)" }],
    starterCode: `import java.util.*;

public class Solution {
    public record LotSnap(String id, String status, String leader, long price, long userRuleMax) {}

    public static long usableForLot(long balance, List<LotSnap> lots, String user, String targetLotId) {
        long held = 0;
        for (var lot : lots) {
            // BUGS: thiếu exceptLot, sai trạng thái, sai công thức FINISHED!
            if ("RUNNING".equals(lot.status()) || "CANCELED".equals(lot.status()) || "FINISHED".equals(lot.status())) {
                long leading = user.equals(lot.leader()) ? lot.price() : 0;
                long maxRule = lot.userRuleMax() > lot.price() ? lot.userRuleMax() : 0;
                held += Math.max(leading, maxRule);
            }
        }
        return balance - held;
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record LotSnap(String id, String status, String leader, long price, long userRuleMax) {}

    private static long reservation(LotSnap lot, String user) {
        String st = lot.status();
        if (!"RUNNING".equals(st) && !"PAUSED".equals(st) && !"FINISHED".equals(st)) return 0;
        long leading = user.equals(lot.leader()) ? lot.price() : 0;
        if ("FINISHED".equals(st)) return leading;
        long maxRule = lot.userRuleMax() > lot.price() ? lot.userRuleMax() : 0;
        return Math.max(leading, maxRule);
    }

    public static long usableForLot(long balance, List<LotSnap> lots, String user, String targetLotId) {
        long held = 0;
        for (var lot : lots) {
            if (!lot.id().equals(targetLotId)) {
                held = Math.addExact(held, reservation(lot, user));
            }
        }
        return balance - held;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record LotSnap(String id, String status, String leader, long price, long userRuleMax) {}
    public static long usableForLot(long balance, List<LotSnap> lots, String user, String targetLotId) {
        return balance;
    }
}`,
    hints: [
      "Kiểm tra `if (!lot.id().equals(targetLotId))` trước khi cộng `reservation(lot, user)` (tự an toàn khi `targetLotId == null`!).",
      "Trạng thái giữ tiền là `{RUNNING, PAUSED, FINISHED}`, không phải `CANCELED`/`PAID`.",
      "Với `FINISHED`, chỉ trả `leading`, không giữ `userRuleMax`!"
    ],
    guided: {
      prereq: "Ý nghĩa tham số `exceptLot` trong `AuctionStore.held(String name, String exceptLot)`.",
      pseudocode: "held = sum(reservation(lot, user) for lot where !lot.id.equals(targetLotId))\nreturn balance - held",
      lineNotes: ["Khi rút tiền (`moveMoney(false)`), `exceptLot = null`, nên mọi phiên đều bị tính vào `held`!"]
    },
    tests: [
      tc("Nâng giá trên L1 -> loại trừ L1, chỉ trừ L2", "bal=500, L1(200), L2(150), target=L1", "350", `var lots = List.of(new Solution.LotSnap("L1","RUNNING","an",200,0), new Solution.LotSnap("L2","RUNNING","an",150,0)); assertEq(350L, Solution.usableForLot(500, lots, "an", "L1"));`),
      tc("Rút tiền (target=null) -> trừ cả L1 và L2", "bal=500, target=null", "150", `var lots = List.of(new Solution.LotSnap("L1","RUNNING","an",200,0), new Solution.LotSnap("L2","RUNNING","an",150,0)); assertEq(150L, Solution.usableForLot(500, lots, "an", null));`),
      tc("PAUSED vẫn bị trừ tiền giữ", "PAUSED", "300", `var lots = List.of(new Solution.LotSnap("L1","PAUSED","an",200,0)); assertEq(300L, Solution.usableForLot(500, lots, "an", null));`, false, "trap"),
      tc("CANCELED & PAID không bị giữ tiền", "CANCELED + PAID", "500", `var lots = List.of(new Solution.LotSnap("L1","CANCELED","an",200,500), new Solution.LotSnap("L2","PAID","an",300,0)); assertEq(500L, Solution.usableForLot(500, lots, "an", null));`, true),
      tc("FINISHED chỉ giữ leading, bỏ ruleMax cũ", "FINISHED lead=200 rule=400", "300", `var lots = List.of(new Solution.LotSnap("L1","FINISHED","an",200,400)); assertEq(300L, Solution.usableForLot(500, lots, "an", null));`, true, "trap"),
      tc("Nhiều phiên hỗn hợp", "4 lots", "đúng từng đồng", `var lots = List.of(new Solution.LotSnap("L1","RUNNING","binh",100,250), new Solution.LotSnap("L2","PAUSED","an",100,100), new Solution.LotSnap("L3","OPEN",null,50,500), new Solution.LotSnap("L4","FINISHED","binh",300,500)); assertEq(650L, Solution.usableForLot(1000, lots, "an", null));`, true)
    ],
    stepExplanation: ["Loại trừ `targetLotId`, giữ tiền đúng tập trạng thái `{RUNNING, PAUSED, FINISHED}`, và tách riêng logic `FINISHED`."],
    commonMistakes: ["Gọi `targetLotId.equals(lot.id())` gây `NullPointerException` khi `targetLotId == null`!"],
    followUp: ["Tại sao trong Java viết `!lot.id().equals(exceptLot)` an toàn hơn `!exceptLot.equals(lot.id())`?"]
  }),

  makeProblem({
    id: "P3-12", title: "Sửa lỗi so sánh SemVer và bảo mật URL trong UpdateChecker",
    member: "tan", part: "p3", mandatory: true, priority: "A", category: "debug", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["SemVer", "Security Allowlist", "Auto-Updater"],
    btlLink: "UpdateChecker.java so sánh phiên bản theo số nguyên từng phần và chỉ chấp nhận tải .exe từ ALLOWED_DOWNLOAD_PREFIX kèm SHA-256 64 hex.",
    relatedClass: "UpdateChecker", relatedMethod: "isNewer() / validated()", sourcePath: "src/Client/network/UpdateChecker.java", slide: 15,
    description: "Đoạn code `UpdateChecker` rút gọn dưới đây có 2 lỗi lớn:\n1) `isNewer(\"1.10.0\", \"1.2.0\")` dùng `String.compareTo()` nên trả sai `false` (vì `'1' < '2'`).\n2) `isValidRelease(version, file, sha256, url)` chỉ kiểm `url.contains(\"github.com\")` (dễ bị lừa bởi `https://evil.com/?r=github.com`!) và quên kiểm tra `sha256` phải đúng 64 ký tự hex `[0-9a-f]{64}` & `file` kết thúc `.exe`.\nHãy sửa cả 2 hàm theo đúng chuẩn `UpdateChecker.java`.",
    contract: "isNewer(remote, current) -> boolean & isValidRelease(version, file, sha256, url) -> boolean",
    constraints: ["ALLOWED_PREFIX = \"https://github.com/ronaldobp223/8System-Website/releases/download/\"", "version khớp \\\\d+\\\\.\\\\d+\\\\.\\\\d+"],
    examples: [{ input: "isNewer(\"1.10.0\", \"1.2.0\")", output: "true" }],
    starterCode: `public class Solution {
    public static final String ALLOWED_PREFIX = "https://github.com/ronaldobp223/8System-Website/releases/download/";

    public static boolean isNewer(String remote, String current) {
        // BUG: So sánh chuỗi từ điển!
        return remote.compareTo(current) > 0;
    }

    public static boolean isValidRelease(String version, String file, String sha256, String url) {
        // BUG: Kiểm tra URL lỏng lẻo & thiếu regex version / sha256 / .exe!
        return url != null && url.contains("github.com");
    }
}`,
    referenceCode: String.raw`import java.util.Locale;

public class Solution {
    public static final String ALLOWED_PREFIX = "https://github.com/ronaldobp223/8System-Website/releases/download/";

    public static boolean isNewer(String remote, String current) {
        if (remote == null || current == null || !remote.matches("\\d+\\.\\d+\\.\\d+") || !current.matches("\\d+\\.\\d+\\.\\d+")) {
            return false;
        }
        String[] r = remote.split("\\.");
        String[] c = current.split("\\.");
        for (int i = 0; i < 3; i++) {
            int rv = Integer.parseInt(r[i]);
            int cv = Integer.parseInt(c[i]);
            if (rv != cv) return rv > cv;
        }
        return false;
    }

    public static boolean isValidRelease(String version, String file, String sha256, String url) {
        if (version == null || file == null || sha256 == null || url == null) return false;
        if (!version.matches("\\d+\\.\\d+\\.\\d+")) return false;
        if (!sha256.toLowerCase(Locale.ROOT).matches("[0-9a-f]{64}")) return false;
        if (!url.startsWith(ALLOWED_PREFIX) || !file.endsWith(".exe")) return false;
        return true;
    }
}`,
    wrongCode: `public class Solution {
    public static final String ALLOWED_PREFIX = "https://github.com/ronaldobp223/8System-Website/releases/download/";
    public static boolean isNewer(String remote, String current) { return remote.compareTo(current) > 0; }
    public static boolean isValidRelease(String version, String file, String sha256, String url) { return url != null && url.startsWith("https://"); }
}`,
    hints: [
      "Tách phiên bản bằng `split(\"\\\\.\")` rồi so sánh `Integer.parseInt` lần lượt major -> minor -> patch.",
      "Dùng `url.startsWith(ALLOWED_PREFIX)` tuyệt đối không dùng `contains`!",
      "Kiểm `sha256.toLowerCase(Locale.ROOT).matches(\"[0-9a-f]{64}\")` và `file.endsWith(\".exe\")`."
    ],
    guided: {
      prereq: "So sánh Semantic Versioning số học và phòng chống giả mạo URL (prefix allowlist) trong cơ chế tự cập nhật.",
      pseudocode: "parse 3 số int -> so sánh từng vị trí\nvalidate: regex version, 64 hex sha256, url.startsWith(ALLOWED_PREFIX), file.endsWith(.exe)",
      lineNotes: ["Nếu kẻ xấu thay metadata trỏ sang `https://attacker.com/github.com/...`, `startsWith(ALLOWED_PREFIX)` chặn đứng ngay lập tức!"]
    },
    tests: [
      tc("1.10.0 mới hơn 1.2.0 (lỗi String.compareTo)", "1.10.0 vs 1.2.0", "true", `assertTrue(Solution.isNewer("1.10.0", "1.2.0"), "1.10 > 1.2");`),
      tc("Cùng phiên bản hoặc cũ hơn -> false", "1.3.3 vs 1.3.3 & 1.2.9 vs 1.3.0", "false", `assertFalse(Solution.isNewer("1.3.3", "1.3.3"), "equal"); assertFalse(Solution.isNewer("1.2.9", "1.3.0"), "older");`),
      tc("Release hợp lệ từ đúng GitHub Releases của 8System", "valid", "true", `assertTrue(Solution.isValidRelease("1.4.0", "8System-Setup.exe", "a".repeat(64), Solution.ALLOWED_PREFIX + "v1.4.0/8System-Setup.exe"), "valid");`),
      tc("Chặn URL giả mạo chứa github.com ở query/domain khác", "spoofed url", "false", `assertFalse(Solution.isValidRelease("1.4.0", "8System.exe", "a".repeat(64), "https://evil.com/?u=" + Solution.ALLOWED_PREFIX + "x.exe"), "spoof");`, true, "trap"),
      tc("Chặn SHA-256 không đủ 64 hex hoặc chứa ký tự g", "bad sha256", "false", `assertFalse(Solution.isValidRelease("1.4.0", "8System.exe", "a".repeat(63), Solution.ALLOWED_PREFIX + "a.exe"), "63"); assertFalse(Solution.isValidRelease("1.4.0", "8System.exe", "g".repeat(64), Solution.ALLOWED_PREFIX + "a.exe"), "non-hex");`, true),
      tc("Chặn tệp không phải .exe và version sai định dạng", "bad file / version", "false", `assertFalse(Solution.isValidRelease("1.4.0", "setup.bat", "a".repeat(64), Solution.ALLOWED_PREFIX + "setup.bat"), "bat"); assertFalse(Solution.isValidRelease("v1.4", "a.exe", "a".repeat(64), Solution.ALLOWED_PREFIX + "a.exe"), "ver");`, true, "edge")
    ],
    stepExplanation: ["So sánh từng thành phần số nguyên của SemVer và siết chặt 4 kiểm tra bảo mật ở `isValidRelease()`."],
    commonMistakes: ["Quên escape dấu chấm `split(\".\")` trong Java regex (sẽ ra mảng rỗng!). Phải là `split(\"\\\\.\")`."],
    followUp: ["Tại sao sau khi kiểm tra URL đúng GitHub Releases rồi, `UpdateChecker.downloadAndVerify()` vẫn cần tính lại SHA-256 của tệp tải về?"]
  }),

  // ==================== 6 IMPLEMENT ====================
  makeProblem({
    id: "P3-13", title: "Tự viết hoàn chỉnh AuctionManager.resolve() + Anti-sniping",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "implement", difficulty: "Khó", targetMinutes: 18,
    topics: ["PriorityQueue", "Proxy Bidding", "Anti-sniping", "Immutability"],
    btlLink: "Phương thức cốt lõi nhất của P3 (AuctionManager.java dòng 221–240) — viết lại hoàn chỉnh từ đầu không cần khung mẫu.",
    relatedClass: "AuctionManager", relatedMethod: "resolve(Lot, List<BidTransaction>, List<Rule>)", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Viết hoàn chỉnh phương thức `resolve(long opening, long end, long now, List<Bid> existingBids, List<Bid> candidateBids, List<Rule> rules)`:\n- Nếu `now >= end` → ném `IllegalStateException(\"Phiên đã kết thúc.\")`.\n- Tạo bản sao làm việc `history = new ArrayList<>(candidateBids)` (không làm biến đổi `existingBids` và `candidateBids` đầu vào!).\n- `curPrice = history.isEmpty() ? opening : history.get(history.size() - 1).amount()`.\n- `curLeader = history.isEmpty() ? null : history.get(history.size() - 1).bidder()`.\n- Sắp xếp `rules` bằng `PriorityQueue` (`maximum` giảm dần, `priority` tăng dần).\n- Lấy `first = queue.poll()`. Nếu `first != null && first.maximum() > curPrice`:\n  + `rival = queue.isEmpty() ? 0 : queue.peek().maximum()`.\n  + `target = curPrice`.\n  + Nếu `!first.bidder().equals(curLeader) || rival >= target`: `target = Math.min(first.maximum(), Math.max(target, rival) + first.increment())`.\n  + Nếu `target > curPrice`: thêm `new Bid(first.bidder(), target, now, true)` vào `history`.\n- Anti-sniping: `long nextEnd = end; if (history.size() > existingBids.size() && nextEnd - now <= 10_000L) nextEnd += 60_000L;`.\n- Trả `new Result(nextEnd, List.copyOf(history))`.",
    contract: "public static Result resolve(long opening, long end, long now, List<Bid> existingBids, List<Bid> candidateBids, List<Rule> rules)",
    constraints: ["Độ phức tạp O(R log R) — không lặp từng đồng (test với trần 10 tỷ & increment 1!)", "Không làm thay đổi các List đầu vào"],
    examples: [{ input: "opening=100, end=50_000, now=45_000, existing=[], candidate=[], rules=[a:10B inc 1 prio 1, b:5B inc 1 prio 2]", output: "a thắng 5_000_000_001, nextEnd=110_000 trong < 1ms" }],
    starterCode: `import java.util.*;

public class Solution {
    public record Bid(String bidder, long amount, long time, boolean automatic) {}
    public record Rule(String bidder, long maximum, long increment, long priority) {}
    public record Result(long end, List<Bid> bids) {}

    public static Result resolve(long opening, long end, long now,
            List<Bid> existingBids, List<Bid> candidateBids, List<Rule> rules) {
        // TODO: Tự viết hoàn chỉnh thuật toán resolve() + Anti-sniping
        return null;
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record Bid(String bidder, long amount, long time, boolean automatic) {}
    public record Rule(String bidder, long maximum, long increment, long priority) {}
    public record Result(long end, List<Bid> bids) {}

    public static Result resolve(long opening, long end, long now,
            List<Bid> existingBids, List<Bid> candidateBids, List<Rule> rules) {
        if (now >= end) throw new IllegalStateException("Phiên đã kết thúc.");
        var history = new ArrayList<>(candidateBids);
        long curPrice = history.isEmpty() ? opening : history.get(history.size() - 1).amount();
        String curLeader = history.isEmpty() ? null : history.get(history.size() - 1).bidder();

        var queue = new PriorityQueue<>(Comparator.comparingLong(Rule::maximum).reversed().thenComparingLong(Rule::priority));
        queue.addAll(rules);
        Rule first = queue.poll();
        if (first != null && first.maximum() > curPrice) {
            long rival = queue.isEmpty() ? 0 : queue.peek().maximum();
            long target = curPrice;
            if (!first.bidder().equals(curLeader) || rival >= target) {
                target = Math.min(first.maximum(), Math.max(target, rival) + first.increment());
            }
            if (target > curPrice) {
                history.add(new Bid(first.bidder(), target, now, true));
            }
        }
        long nextEnd = end;
        if (history.size() > existingBids.size() && nextEnd - now <= 10_000L) {
            nextEnd += 60_000L;
        }
        return new Result(nextEnd, List.copyOf(history));
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record Bid(String bidder, long amount, long time, boolean automatic) {}
    public record Rule(String bidder, long maximum, long increment, long priority) {}
    public record Result(long end, List<Bid> bids) {}
    public static Result resolve(long opening, long end, long now,
            List<Bid> existingBids, List<Bid> candidateBids, List<Rule> rules) {
        var history = new ArrayList<>(candidateBids);
        if (!rules.isEmpty()) {
            Rule r = rules.get(0);
            history.add(new Bid(r.bidder(), r.maximum(), now, true));
        }
        return new Result(end, List.copyOf(history));
    }
}`,
    hints: [
      "Kiểm tra `if (now >= end) throw new IllegalStateException(...)` ngay dòng đầu.",
      "So sánh `history.size() > existingBids.size()` (chú ý: khi người dùng đặt thủ công, `candidateBids` đã dài hơn `existingBids` 1 phần tử nên vẫn kích hoạt Anti-sniping kể cả khi không có rule nào!).",
      "Chú ý dùng kiểu `long` cho `curPrice`, `rival`, `target` để không tràn ở mức 10 tỷ."
    ],
    guided: {
      prereq: "Hợp nhất cả 2 nhánh gọi `resolve()`: từ `bid()` (`candidateBids` có thêm 1 manual bid) và từ `autoBid()` (`candidateBids` bằng `existingBids`).",
      pseudocode: "check now<end -> copy history -> PriorityQueue(max DESC, prio ASC) -> poll first & peek rival -> tính target -> append auto bid nếu tăng -> kiểm anti-sniping với existingBids.size()",
      lineNotes: ["Phân biệt `existingBids` và `candidateBids` chính là lý do `bid()` thủ công trong 10 giây cuối vẫn gia hạn +60s!"]
    },
    tests: [
      tc("Bid thủ công ở 5 giây cuối (không có rule) vẫn gia hạn +60s", "manual bid in last 5s", "end+60s", `var b1 = new Solution.Bid("an", 150, 95_000, false); var r = Solution.resolve(100, 100_000, 95_000, List.of(), List.of(b1), List.of()); assertEq(160_000L, r.end()); assertEq(1, r.bids().size());`),
      tc("Đấu 2 proxy lớn 10 tỷ vs 5 tỷ, bước giá 1đ -> O(1) không TLE", "10B vs 5B, inc=1", "5_000_000_001", `var rules = List.of(new Solution.Rule("an", 10_000_000_000L, 1, 1), new Solution.Rule("binh", 5_000_000_000L, 1, 2)); var r = Solution.resolve(100, 100_000, 50_000, List.of(), List.of(), rules); assertEq(100_000L, r.end()); assertEq(5_000_000_001L, r.bids().get(0).amount()); assertEq("an", r.bids().get(0).bidder()); assertTrue(r.bids().get(0).automatic(), "auto");`),
      tc("Manual bid bị proxy cao hơn phản công ngay lập tức", "binh bid 200 vs an rule 500 inc 20", "2 bids: binh 200, an 220", `var m = new Solution.Bid("binh", 200, 50_000, false); var rules = List.of(new Solution.Rule("an", 500, 20, 1)); var r = Solution.resolve(100, 100_000, 50_000, List.of(), List.of(m), rules); assertEq(2, r.bids().size()); assertEq("an", r.bids().get(1).bidder()); assertEq(220L, r.bids().get(1).amount());`),
      tc("Hết giờ (now >= end) -> ném ngoại lệ", "now==end", "throws IllegalStateException", `assertThrowsMsg(() -> Solution.resolve(100, 100_000, 100_000, List.of(), List.of(), List.of()), "kết thúc");`),
      tc("3 người cùng tranh -> chỉ cần top-1 và top-2", "3 rules: 800, 600, 400", "winner 800 @ 650", `var rules = List.of(new Solution.Rule("c", 400, 50, 1), new Solution.Rule("a", 800, 50, 2), new Solution.Rule("b", 600, 50, 3)); var r = Solution.resolve(100, 100_000, 50_000, List.of(), List.of(), rules); assertEq("a", r.bids().get(0).bidder()); assertEq(650L, r.bids().get(0).amount());`, true),
      tc("Hòa trần 3 người -> priority nhỏ nhất thắng đúng tại trần", "3 rules same max 500", "prio 1 @ 500", `var rules = List.of(new Solution.Rule("c", 500, 20, 9), new Solution.Rule("a", 500, 50, 3), new Solution.Rule("b", 500, 10, 7)); var r = Solution.resolve(100, 100_000, 50_000, List.of(), List.of(), rules); assertEq("a", r.bids().get(0).bidder()); assertEq(500L, r.bids().get(0).amount());`, true, "trap"),
      tc("autoBid của người đang dẫn đầu không sinh bid -> không Anti-snipe dù còn 2s", "leader raises own max at 98s", "end=100k, no new bid", `var b0 = List.of(new Solution.Bid("an", 200, 50_000, false)); var rules = List.of(new Solution.Rule("an", 800, 50, 1)); var r = Solution.resolve(100, 100_000, 98_000, b0, b0, rules); assertEq(100_000L, r.end()); assertEq(1, r.bids().size());`, true, "trap"),
      tc("autoBid mới của đối thủ ở 10s cuối kích hoạt phản công + Anti-snipe", "rival at 90s", "end=160k, new bid", `var b0 = List.of(new Solution.Bid("an", 200, 50_000, false)); var rules = List.of(new Solution.Rule("an", 800, 50, 1), new Solution.Rule("binh", 400, 20, 2)); var r = Solution.resolve(100, 100_000, 90_000, b0, b0, rules); assertEq(160_000L, r.end()); assertEq(2, r.bids().size()); assertEq(450L, r.bids().get(1).amount());`, true),
      tc("Không sửa đổi danh sách đầu vào & trả List bất biến", "immutability", "OK", `var exist = new ArrayList<Solution.Bid>(); var cand = new ArrayList<Solution.Bid>(); var r = Solution.resolve(100, 100_000, 50_000, exist, cand, List.of(new Solution.Rule("an", 300, 20, 1))); assertEq(0, cand.size()); assertThrowsType(() -> r.bids().clear(), UnsupportedOperationException.class);`, true, "edge"),
      tc("Kẹp đúng trần khi curPrice + increment > maximum", "opening=100, rule max=115, inc=50", "115", `var r = Solution.resolve(100, 100_000, 50_000, List.of(), List.of(), List.of(new Solution.Rule("an", 115, 50, 1))); assertEq(115L, r.bids().get(0).amount());`, true, "edge")
    ],
    stepExplanation: ["Hiện thực đầy đủ thuật toán proxy bidding `O(R log R)` kết hợp kiểm tra biên thời gian và Anti-sniping."],
    commonMistakes: ["So sánh `history.size() > candidateBids.size()` thay vì `existingBids.size()` khiến bid thủ công 10s cuối KHÔNG được gia hạn!"],
    followUp: ["Nếu `existingBids` có 1 bid và người dùng gọi `bid()` thêm 1 bid (không có autoBid nào) lúc còn 4 giây, tại sao `resolve()` vẫn gia hạn +60 giây?"]
  }),

  makeProblem({
    id: "P3-14", title: "Tự viết hệ thống ký quỹ Escrow (reservation, held, usable)",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "implement", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["Escrow", "Math.addExact", "Stream API"],
    btlLink: "AuctionStore.reservation() & held() là xương sống bảo vệ ví khỏi chi tiêu quá hạn mức (double spending).",
    relatedClass: "AuctionStore", relatedMethod: "reservation() / held()", sourcePath: "src/Server/repository/AuctionStore.java", slide: 11,
    description: "Cài đặt lớp `EscrowLedger` với danh sách `Lot` (mỗi `Lot` gồm `id`, `status`, `leader`, `price`, `List<Rule> rules`) và 3 phương thức:\n1) `reservation(Lot lot, String user)` — theo đúng luật 8SYSTEM (`RUNNING`/`PAUSED`/`FINISHED`, lọc rule của `user` có `maximum > price`).\n2) `held(List<Lot> lots, String user, String exceptLot)` — cộng dồn bằng `Math.addExact` (ném `ArithmeticException` nếu tràn `long`), bỏ qua phiên có `id.equals(exceptLot)`.\n3) `canAfford(long balance, List<Lot> lots, String user, String lotId, long requiredAmount)` — trả `requiredAmount >= 0 && requiredAmount <= balance - held(lots, user, lotId)`.",
    contract: "EscrowLedger.reservation(lot, user), held(lots, user, exceptLot), canAfford(balance, lots, user, lotId, required)",
    constraints: ["1 user có thể xuất hiện với tối đa 1 rule trong 1 lot (nhưng dùng max() cho an toàn)", "Không trừ tiền ở lotId hiện tại khi kiểm canAfford cho chính lotId đó"],
    examples: [{ input: "balance=1000, L1(RUNNING,an,400,[an:600]), L2(FINISHED,an,300,[]), canAfford(L1, 700)", output: "true (usable = 1000 - 300 = 700)" }],
    starterCode: `import java.util.*;

public class Solution {
    public record Rule(String bidder, long maximum) {}
    public record Lot(String id, String status, String leader, long price, List<Rule> rules) {}

    public static class EscrowLedger {
        public static long reservation(Lot lot, String user) {
            // TODO
            return 0;
        }
        public static long held(List<Lot> lots, String user, String exceptLot) {
            // TODO
            return 0;
        }
        public static boolean canAfford(long balance, List<Lot> lots, String user, String lotId, long requiredAmount) {
            // TODO
            return false;
        }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record Rule(String bidder, long maximum) {}
    public record Lot(String id, String status, String leader, long price, List<Rule> rules) {}

    public static class EscrowLedger {
        public static long reservation(Lot lot, String user) {
            String st = lot.status();
            if (!"RUNNING".equals(st) && !"PAUSED".equals(st) && !"FINISHED".equals(st)) return 0;
            long leading = (user != null && user.equals(lot.leader())) ? lot.price() : 0;
            if ("FINISHED".equals(st)) return leading;
            long maximum = lot.rules().stream()
                    .filter(r -> r.bidder().equals(user) && r.maximum() > lot.price())
                    .mapToLong(Rule::maximum).max().orElse(0);
            return Math.max(leading, maximum);
        }
        public static long held(List<Lot> lots, String user, String exceptLot) {
            long total = 0;
            for (var lot : lots) {
                if (!lot.id().equals(exceptLot)) {
                    total = Math.addExact(total, reservation(lot, user));
                }
            }
            return total;
        }
        public static boolean canAfford(long balance, List<Lot> lots, String user, String lotId, long requiredAmount) {
            if (requiredAmount < 0) return false;
            long usable = balance - held(lots, user, lotId);
            return requiredAmount <= usable;
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record Rule(String bidder, long maximum) {}
    public record Lot(String id, String status, String leader, long price, List<Rule> rules) {}
    public static class EscrowLedger {
        public static long reservation(Lot lot, String user) { return user.equals(lot.leader()) ? lot.price() : 0; }
        public static long held(List<Lot> lots, String user, String exceptLot) { return lots.stream().mapToLong(l -> reservation(l, user)).sum(); }
        public static boolean canAfford(long balance, List<Lot> lots, String user, String lotId, long requiredAmount) { return requiredAmount <= balance; }
    }
}`,
    hints: [
      "Dùng Stream lọc `r.bidder().equals(user) && r.maximum() > lot.price()` rồi `.mapToLong(Rule::maximum).max().orElse(0)`.",
      "Dùng `Math.addExact(total, reservation(lot, user))` để bắt tràn `long`.",
      "Khi `lotId == null` ở `canAfford`, đó là kiểm tra rút tiền (không bỏ qua phiên nào)."
    ],
    guided: {
      prereq: "Ánh xạ trực tiếp từ `AuctionStore.java` dòng 59–73 và `AuctionManager.funded()` dòng 59–62.",
      pseudocode: "reservation -> held(exceptLot) bằng Math.addExact -> usable = balance - held",
      lineNotes: ["Nếu tổng tiền giữ trên nhiều phiên vượt `Long.MAX_VALUE`, `Math.addExact` ném `ArithmeticException` thay vì tràn âm!"]
    },
    tests: [
      tc("Đang dẫn đầu + có rule cao hơn -> giữ theo rule", "RUNNING lead 400 rule 600", "600", `var l = new Solution.Lot("L1","RUNNING","an",400,List.of(new Solution.Rule("an",600))); assertEq(600L, Solution.EscrowLedger.reservation(l, "an"));`),
      tc("Không dẫn đầu nhưng có rule cao hơn giá hiện tại", "RUNNING lead binh 400, an rule 600", "600", `var l = new Solution.Lot("L1","RUNNING","binh",400,List.of(new Solution.Rule("an",600))); assertEq(600L, Solution.EscrowLedger.reservation(l, "an"));`),
      tc("Không dẫn đầu và rule <= giá hiện tại -> 0", "rule==price", "0", `var l = new Solution.Lot("L1","RUNNING","binh",400,List.of(new Solution.Rule("an",400))); assertEq(0L, Solution.EscrowLedger.reservation(l, "an"));`),
      tc("canAfford trên L1 không trừ chính L1", "bal=1000, L1=600, L2=300", "canAfford(L1,700)=true, (L1,701)=false", `var lots = List.of(new Solution.Lot("L1","RUNNING","an",400,List.of(new Solution.Rule("an",600))), new Solution.Lot("L2","FINISHED","an",300,List.of(new Solution.Rule("an",900)))); assertTrue(Solution.EscrowLedger.canAfford(1000, lots, "an", "L1", 700), "700 ok"); assertFalse(Solution.EscrowLedger.canAfford(1000, lots, "an", "L1", 701), "701 fail");`),
      tc("Chống double spending trên 2 phiên đồng thời", "bal=500, L1 giữ 400, đặt L2 200 -> false", "false", `var lots = List.of(new Solution.Lot("L1","RUNNING","an",400,List.of()), new Solution.Lot("L2","RUNNING",null,100,List.of())); assertFalse(Solution.EscrowLedger.canAfford(500, lots, "an", "L2", 200), "double spend blocked");`, true, "trap"),
      tc("PAUSED giữ cả rule, FINISHED chỉ giữ leading", "PAUSED vs FINISHED", "500 & 200", `var p = new Solution.Lot("P","PAUSED","an",200,List.of(new Solution.Rule("an",500))); var f = new Solution.Lot("F","FINISHED","an",200,List.of(new Solution.Rule("an",500))); assertEq(500L, Solution.EscrowLedger.reservation(p, "an")); assertEq(200L, Solution.EscrowLedger.reservation(f, "an"));`, true),
      tc("Tràn long trong held() ném ArithmeticException", "Long.MAX_VALUE + 10", "throws ArithmeticException", `var lots = List.of(new Solution.Lot("A","RUNNING","an",Long.MAX_VALUE,List.of()), new Solution.Lot("B","RUNNING","an",10,List.of())); assertThrowsType(() -> Solution.EscrowLedger.held(lots, "an", null), ArithmeticException.class);`, true, "edge"),
      tc("Trạng thái PENDING/OPEN/PAID/CANCELED -> 0", "inactive statuses", "0", `for (String s : List.of("PENDING","OPEN","PAID","CANCELED")) assertEq(0L, Solution.EscrowLedger.reservation(new Solution.Lot("X",s,"an",500,List.of(new Solution.Rule("an",900))), "an"));`, true)
    ],
    stepExplanation: ["Tách rõ `reservation` theo từng phiên rồi tổng hợp trong `held` có hỗ trợ `exceptLot` và `Math.addExact`."],
    commonMistakes: ["Quên lọc `r.maximum() > lot.price()` khiến các rule đã thua vẫn khóa oan số dư của người dùng."],
    followUp: ["Khi người thắng thanh toán (`settle(pay=true)`), tại sao `AuctionManager` vẫn gọi `funded(user, id, a.price())` trước khi trừ tiền?"]
  }),

  makeProblem({
    id: "P3-15", title: "Tự viết hoàn chỉnh sổ cái nạp/rút moveMoney() nhiều người dùng",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "implement", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["Idempotency", "Multi-user Ledger", "Overflow Guard"],
    btlLink: "Sổ cái `wallet_entry` khóa chính `(owner, ref)` — hai người khác nhau có thể độc lập, nhưng cùng 1 người dùng cùng 1 UUID luôn bất biến.",
    relatedClass: "AuctionManager", relatedMethod: "moveMoney()", sourcePath: "src/Server/service/AuctionManager.java", slide: 11,
    description: "Viết lớp `MultiUserWallet` quản lý nhiều `userId` độc lập:\n- `setHeld(String userId, long held)` thiết lập số tiền đang giữ của `userId`.\n- `balance(String userId)` trả tổng `delta` của `userId`.\n- `moveMoney(String userId, boolean deposit, long amount, String requestId)`:\n  + Kiểm tra `userId` không null/blank, `0 < amount <= MAX_PRICE`, `requestId` là UUID hợp lệ (chuẩn hóa lowercase).\n  + Khóa idempotency là cặp `(userId, ref)`!\n  + Nếu `(userId, ref)` đã ghi: khớp `delta` → trả `balance(userId)`; khác `delta` → ném `IllegalArgumentException`.\n  + Kiểm `balance <= MAX_PRICE - amount` khi nạp, `amount <= balance - held` khi rút.\n  + Ghi bút toán và trả `balance` mới.\n- `historyCount(String userId)` trả số bút toán đã ghi của `userId`.",
    contract: "MultiUserWallet: setHeld, balance, moveMoney, historyCount",
    constraints: ["Hai người dùng khác nhau dùng cùng 1 UUID KHÔNG xung đột nhau (vì PK là (owner, ref))", "Đồng bộ hóa an toàn đa luồng (`synchronized`)"],
    examples: [{ input: "an nạp 500k, bình nạp 300k cùng UUID", output: "Cả hai đều thành công độc lập" }],
    starterCode: `import java.util.*;

public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;

    public static class MultiUserWallet {
        // TODO: Triển khai sổ cái đa người dùng khóa (userId, ref) + synchronized
        public synchronized void setHeld(String userId, long held) {}
        public synchronized long balance(String userId) { return 0; }
        public synchronized int historyCount(String userId) { return 0; }
        public synchronized long moveMoney(String userId, boolean deposit, long amount, String requestId) { return 0; }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;

    public static class MultiUserWallet {
        private final Map<String, Map<String, Long>> ledgers = new HashMap<>();
        private final Map<String, Long> balances = new HashMap<>();
        private final Map<String, Long> heldMap = new HashMap<>();

        public synchronized void setHeld(String userId, long held) {
            heldMap.put(userId, Math.max(0L, held));
        }
        public synchronized long balance(String userId) {
            return balances.getOrDefault(userId, 0L);
        }
        public synchronized int historyCount(String userId) {
            return ledgers.getOrDefault(userId, Map.of()).size();
        }
        public synchronized long moveMoney(String userId, boolean deposit, long amount, String requestId) {
            if (userId == null || userId.isBlank()) throw new IllegalArgumentException("Thiếu tài khoản.");
            if (amount <= 0 || amount > MAX_PRICE) throw new IllegalArgumentException("Số tiền không hợp lệ.");
            if (requestId == null || requestId.isBlank()) throw new IllegalArgumentException("Thiếu mã giao dịch.");
            final String ref;
            try { ref = UUID.fromString(requestId).toString(); }
            catch (IllegalArgumentException e) { throw new IllegalArgumentException("Mã giao dịch không hợp lệ."); }

            long delta = deposit ? amount : -amount;
            var userLedger = ledgers.computeIfAbsent(userId, k -> new HashMap<>());
            Long prev = userLedger.get(ref);
            if (prev != null) {
                if (prev != delta) throw new IllegalArgumentException("Mã giao dịch đã được dùng cho số tiền khác.");
                return balance(userId);
            }
            long cur = balance(userId);
            long held = heldMap.getOrDefault(userId, 0L);
            if (deposit) {
                if (cur > MAX_PRICE - amount) throw new IllegalArgumentException("Số dư vượt giới hạn.");
            } else {
                if (amount > cur - held) throw new IllegalArgumentException("Số dư khả dụng không đủ.");
            }
            userLedger.put(ref, delta);
            long next = cur + delta;
            balances.put(userId, next);
            return next;
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;
    public static class MultiUserWallet {
        private final Map<String, Long> refs = new HashMap<>();
        private final Map<String, Long> bal = new HashMap<>();
        public void setHeld(String u, long h) {}
        public long balance(String u) { return bal.getOrDefault(u, 0L); }
        public int historyCount(String u) { return refs.size(); }
        public long moveMoney(String u, boolean d, long a, String r) {
            if (refs.containsKey(r)) return balance(u);
            refs.put(r, d ? a : -a);
            bal.put(u, balance(u) + (d ? a : -a));
            return balance(u);
        }
    }
}`,
    hints: [
      "Lưu `Map<String, Map<String, Long>> ledgers` ánh xạ `userId -> (ref -> delta)` tương ứng khóa chính `PRIMARY KEY(owner, ref)`.",
      "Đặt `synchronized` để nếu 2 luồng cùng retry 1 UUID đồng thời, chỉ 1 luồng ghi sổ và luồng kia nhận kết quả idempotent!",
      "Đừng quên chuẩn hóa UUID bằng `UUID.fromString(requestId).toString()`."
    ],
    guided: {
      prereq: "Thiết kế sổ cái bất biến (Append-only Ledger) với khóa kép `(owner, ref)`.",
      pseudocode: "synchronized moveMoney: validate -> check ledgers[user][ref] -> check limit/held -> put & update balance",
      lineNotes: ["Sổ cái chỉ ghi thêm dòng (`INSERT`), không bao giờ sửa đè cột số dư trực tiếp, giúp đối soát đầy đủ lịch sử dòng tiền!"]
    },
    tests: [
      tc("2 người dùng độc lập dùng cùng 1 UUID đều thành công", "same UUID diff users", "an=500, binh=300", `var w = new Solution.MultiUserWallet(); String id = UUID.randomUUID().toString(); assertEq(500L, w.moveMoney("an", true, 500, id)); assertEq(300L, w.moveMoney("binh", true, 300, id)); assertEq(1, w.historyCount("an")); assertEq(1, w.historyCount("binh"));`),
      tc("Retry cùng user & cùng UUID không cộng đúp", "idempotent replay", "500, count=1", `var w = new Solution.MultiUserWallet(); String id = UUID.randomUUID().toString(); w.moveMoney("an", true, 500, id); assertEq(500L, w.moveMoney("an", true, 500, id.toUpperCase())); assertEq(1, w.historyCount("an"));`),
      tc("Cùng user & cùng UUID nhưng khác số tiền -> từ chối", "mismatch delta", "throws", `var w = new Solution.MultiUserWallet(); String id = UUID.randomUUID().toString(); w.moveMoney("an", true, 500, id); assertThrowsMsg(() -> w.moveMoney("an", true, 600, id), "số tiền khác");`),
      tc("Rút bị chặn bởi tiền giữ ký quỹ", "held=400, bal=500, withdraw 200", "throws", `var w = new Solution.MultiUserWallet(); w.moveMoney("an", true, 500, UUID.randomUUID().toString()); w.setHeld("an", 400); assertThrowsMsg(() -> w.moveMoney("an", false, 200, UUID.randomUUID().toString()), "khả dụng"); assertEq(400L, w.moveMoney("an", false, 100, UUID.randomUUID().toString()));`),
      tc("10 luồng đồng thời bấm đúp nạp cùng 1 UUID -> chỉ cộng ĐÚNG 1 LẦN!", "10 concurrent retries", "balance=1000, count=1", `var w = new Solution.MultiUserWallet(); String id = UUID.randomUUID().toString(); var latch = new CountDownLatch(1); List<Thread> ts = new ArrayList<>(); for (int i = 0; i < 10; i++) { Thread t = new Thread(() -> { try { latch.await(); w.moveMoney("an", true, 1000, id); } catch (Exception ignored) {} }); ts.add(t); t.start(); } latch.countDown(); for (Thread t : ts) t.join(); assertEq(1000L, w.balance("an")); assertEq(1, w.historyCount("an"));`, true, "trap"),
      tc("Chống tràn MAX_PRICE & số âm / 0 / UUID hỏng", "edge guards", "throws", `var w = new Solution.MultiUserWallet(); w.moveMoney("an", true, Solution.MAX_PRICE - 5, UUID.randomUUID().toString()); assertThrowsMsg(() -> w.moveMoney("an", true, 10, UUID.randomUUID().toString()), "vượt giới hạn"); assertThrowsMsg(() -> w.moveMoney("an", true, 0, UUID.randomUUID().toString()), "không hợp lệ"); assertThrowsMsg(() -> w.moveMoney("an", true, 10, "abc"), "không hợp lệ");`, true, "edge")
    ],
    stepExplanation: ["Phân vùng sổ cái theo `userId`, bảo vệ bằng `synchronized` và kiểm tra đầy đủ idempotency + giới hạn."],
    commonMistakes: ["Dùng chung 1 `Map<String, Long>` cho mọi người dùng làm 2 người trùng khóa, hoặc thiếu `synchronized`."],
    followUp: ["Trong 8SYSTEM thật, nếu bấm đúp nút Nạp tiền ở giao diện, phía Client hay Server tạo `requestId`? Vì sao?"]
  }),

  makeProblem({
    id: "P3-16", title: "Tự viết hoàn chỉnh finish() và settle(pay/cancel) kèm audit log",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "implement", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["Settlement", "Admin Audit", "State Machine"],
    btlLink: "AuctionManager.finish() đóng sớm phiên RUNNING/PAUSED -> FINISHED (giữ nguyên giá thắng); settle(true) chỉ cho winner thanh toán FINISHED -> PAID; settle(false) chỉ cho ADMIN hủy phiên chưa PAID/CANCELED.",
    relatedClass: "AuctionManager", relatedMethod: "finish() / settle()", sourcePath: "src/Server/service/AuctionManager.java", slide: 11,
    description: "Cài đặt `SettlementService` với 2 phương thức:\n1) `finish(String actor, String role, Lot lot, long now)`:\n   - Chỉ `ADMIN` được gọi; `lot.status` phải là `RUNNING` hoặc `PAUSED`.\n   - Ghi audit `\"FINISH\"`, trả `Lot` mới với `status = \"FINISHED\"`, `end = now`, `ruleCount = 0`.\n2) `settle(String actor, String role, Lot lot, boolean pay, long winnerUsable, long now)`:\n   - Nếu `pay == true`: chỉ được gọi khi `lot.status == \"FINISHED\"` VÀ `actor.equals(lot.leader)`! Kiểm `lot.price <= winnerUsable`. Không ghi audit Admin; trả `Lot` mới với `status = \"PAID\"`, `ruleCount = 0`.\n   - Nếu `pay == false`: chỉ `ADMIN` được gọi; `lot.status` không được là `PAID` hoặc `CANCELED`. Ghi audit `\"CANCEL\"`, trả `Lot` mới với `status = \"CANCELED\"`, `ruleCount = 0`.",
    contract: "SettlementService: finish(...), settle(...), auditActions()",
    constraints: ["Ném IllegalArgumentException khi vi phạm quyền hoặc trạng thái", "Audit lưu chuỗi \"<ACTION>:<actor>:<lotId>\""],
    examples: [{ input: "finish(admin, ADMIN, RUNNING lot) -> FINISHED; settle(winner, BIDDER, FINISHED lot, true, usable) -> PAID", output: "audit=[\"FINISH:admin:L1\"]" }],
    starterCode: `import java.util.*;

public class Solution {
    public record Lot(String id, String status, String leader, long price, long end, int ruleCount) {}

    public static class SettlementService {
        private final List<String> audits = new ArrayList<>();
        public List<String> auditActions() { return List.copyOf(audits); }

        public Lot finish(String actor, String role, Lot lot, long now) {
            // TODO
            return null;
        }
        public Lot settle(String actor, String role, Lot lot, boolean pay, long winnerUsable, long now) {
            // TODO
            return null;
        }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record Lot(String id, String status, String leader, long price, long end, int ruleCount) {}

    public static class SettlementService {
        private final List<String> audits = new ArrayList<>();
        public List<String> auditActions() { return List.copyOf(audits); }

        public Lot finish(String actor, String role, Lot lot, long now) {
            if (!"ADMIN".equals(role)) throw new IllegalArgumentException("Cần quyền quản trị.");
            if (!"RUNNING".equals(lot.status()) && !"PAUSED".equals(lot.status())) {
                throw new IllegalArgumentException("Chỉ đóng sớm phiên đang đấu hoặc đang tạm dừng.");
            }
            audits.add("FINISH:" + actor + ":" + lot.id());
            return new Lot(lot.id(), "FINISHED", lot.leader(), lot.price(), now, 0);
        }

        public Lot settle(String actor, String role, Lot lot, boolean pay, long winnerUsable, long now) {
            if (pay) {
                if (!"FINISHED".equals(lot.status()) || actor == null || !actor.equals(lot.leader())) {
                    throw new IllegalArgumentException("Chỉ người thắng được xác nhận thanh toán.");
                }
                if (lot.price() > winnerUsable) {
                    throw new IllegalArgumentException("Số dư khả dụng không đủ.");
                }
                return new Lot(lot.id(), "PAID", lot.leader(), lot.price(), lot.end(), 0);
            } else {
                if (!"ADMIN".equals(role)) throw new IllegalArgumentException("Cần quyền quản trị.");
                if ("PAID".equals(lot.status()) || "CANCELED".equals(lot.status())) {
                    throw new IllegalArgumentException("Phiên đã được xử lý.");
                }
                audits.add("CANCEL:" + actor + ":" + lot.id());
                return new Lot(lot.id(), "CANCELED", lot.leader(), lot.price(), lot.end(), 0);
            }
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record Lot(String id, String status, String leader, long price, long end, int ruleCount) {}
    public static class SettlementService {
        public List<String> auditActions() { return List.of(); }
        public Lot finish(String actor, String role, Lot lot, long now) { return new Lot(lot.id(), "PAID", lot.leader(), lot.price(), now, 0); }
        public Lot settle(String actor, String role, Lot lot, boolean pay, long winnerUsable, long now) { return new Lot(lot.id(), pay ? "PAID" : "CANCELED", lot.leader(), lot.price(), lot.end(), lot.ruleCount()); }
    }
}`,
    hints: [
      "`finish()` KHÔNG thanh toán ngay — nó chỉ đóng sớm sang `FINISHED` với `end = now` để người thắng tự bấm thanh toán!",
      "`finish()` hoạt động trên cả `RUNNING` và `PAUSED`, nhưng KHÔNG hoạt động trên `OPEN` hoặc `PENDING`.",
      "Cả `finish()` và `settle()` đều dọn `ruleCount = 0`."
    ],
    guided: {
      prereq: "Phân biệt rạch ròi 3 hành động kết thúc: `finish` (đóng sớm chờ thanh toán), `pay` (người thắng trả tiền), `cancel` (Admin hủy phiên).",
      pseudocode: "finish: ADMIN & (RUNNING|PAUSED) -> audit FINISH -> FINISHED(end=now, rules=0)\nsettle(pay): FINISHED & actor==leader & price<=usable -> PAID\nsettle(cancel): ADMIN & !(PAID|CANCELED) -> audit CANCEL -> CANCELED",
      lineNotes: ["Nhấn mạnh khi bảo vệ: `finish()` không tự trừ tiền ví — người thắng vẫn phải chủ động xác nhận `pay`!"]
    },
    tests: [
      tc("Admin đóng sớm phiên RUNNING -> FINISHED với end=now, rules=0", "finish RUNNING", "FINISHED", `var s = new Solution.SettlementService(); var l = new Solution.Lot("L1","RUNNING","an",300,99999,2); var r = s.finish("adm","ADMIN",l,5000); assertEq("FINISHED", r.status()); assertEq(5000L, r.end()); assertEq(0, r.ruleCount()); assertEq(List.of("FINISH:adm:L1"), s.auditActions());`),
      tc("Admin đóng sớm phiên PAUSED hợp lệ", "finish PAUSED", "FINISHED", `var s = new Solution.SettlementService(); var l = new Solution.Lot("L2","PAUSED","an",300,99999,1); assertEq("FINISHED", s.finish("adm","ADMIN",l,6000).status());`),
      tc("Seller hoặc Bidder không được gọi finish()", "non-admin finish", "throws", `var s = new Solution.SettlementService(); var l = new Solution.Lot("L1","RUNNING","an",300,99999,1); assertThrowsMsg(() -> s.finish("s1","SELLER",l,5000), "quản trị");`),
      tc("Winner thanh toán phiên FINISHED thành công", "pay winner", "PAID", `var s = new Solution.SettlementService(); var l = new Solution.Lot("L1","FINISHED","an",300,5000,0); var r = s.settle("an","BIDDER",l,true,500,5100); assertEq("PAID", r.status()); assertEq(0, s.auditActions().size());`),
      tc("Admin cũng KHÔNG được bấm pay thay người thắng", "admin calls pay=true", "throws", `var s = new Solution.SettlementService(); var l = new Solution.Lot("L1","FINISHED","an",300,5000,0); assertThrowsMsg(() -> s.settle("adm","ADMIN",l,true,500,5100), "người thắng");`, true, "trap"),
      tc("Winner thiếu số dư không được thanh toán", "insufficient usable", "throws", `var s = new Solution.SettlementService(); var l = new Solution.Lot("L1","FINISHED","an",300,5000,0); assertThrowsMsg(() -> s.settle("an","BIDDER",l,true,299,5100), "khả dụng");`, true),
      tc("Admin hủy phiên FINISHED hợp lệ, nhưng cấm hủy phiên PAID hoặc CANCELED", "cancel rules", "OK / throws", `var s = new Solution.SettlementService(); var f = new Solution.Lot("L1","FINISHED","an",300,5000,0); assertEq("CANCELED", s.settle("adm","ADMIN",f,false,0,5100).status()); assertEq(List.of("CANCEL:adm:L1"), s.auditActions()); assertThrowsMsg(() -> s.settle("adm","ADMIN",new Solution.Lot("L2","PAID","an",300,5000,0),false,0,5100), "xử lý");`, true),
      tc("Không cho finish phiên OPEN hoặc PENDING", "finish OPEN/PENDING", "throws", `var s = new Solution.SettlementService(); assertThrowsMsg(() -> s.finish("adm","ADMIN",new Solution.Lot("L3","OPEN",null,100,9000,0),5000), "đóng sớm"); assertThrowsMsg(() -> s.finish("adm","ADMIN",new Solution.Lot("L4","PENDING",null,100,9000,0),5000), "đóng sớm");`, true, "edge")
    ],
    stepExplanation: ["Tách luồng `finish`, `pay`, `cancel` theo đúng quyền vai trò, trạng thái hợp lệ và ghi `audit_log` cho thao tác quản trị."],
    commonMistakes: ["Cho `finish()` đổi thẳng sang `PAID`, hoặc cho Admin gọi `settle(..., true)` thay người thắng."],
    followUp: ["Tại sao trong `AuctionManager.settle(pay=false)` cho phép hủy phiên `FINISHED` nhưng CẤM hủy phiên `PAID`?"]
  }),

  makeProblem({
    id: "P3-17", title: "Tự viết lõi EmailOtpService (SHA-256, TTL, Cooldown, Rate-limit, Single-use)",
    member: "tan", part: "p3", mandatory: true, priority: "A", category: "implement", difficulty: "Khó", targetMinutes: 18,
    topics: ["SHA-256", "MessageDigest.isEqual", "Rate Limiting", "OTP Security"],
    btlLink: "Tính năng mở rộng thực chiến của Tân — gửi & xác minh OTP 6 chữ số không lưu plaintext OTP trong RAM.",
    relatedClass: "EmailOtpService", relatedMethod: "requestOtp() / verifyOrThrow()", sourcePath: "src/Server/service/EmailOtpService.java", slide: 13,
    description: "Viết lớp `MiniOtpService` nhận thời gian tường minh `nowSec` (giây) để dễ kiểm thử:\n- `requestOtp(String rawEmail, String fixedCodeForSend, long nowSec, boolean simulateSendFailure)`:\n  + Chuẩn hóa email (`trim().toLowerCase()`, regex `^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$`), sai ném `IllegalArgumentException`.\n  + Reset `sentCount = 0` nếu `nowSec - windowStart >= 3600` (giữ `lastSentAt`).\n  + Chặn cooldown nếu `nowSec - lastSentAt < 60`.\n  + Chặn rate-limit nếu `sentCount >= 5`.\n  + Lưu hash `SHA-256(email + \":\" + code)` dạng hex, `expiresAt = nowSec + 300`, `failedAttempts = 0`.\n  + Nếu `simulateSendFailure == true`: XÓA OTP vừa lưu (`activeOtps.remove(email)`) và ném `IllegalArgumentException(\"Gửi thất bại\")`.\n- `verifyOrThrow(String rawEmail, String rawCode, long nowSec)`:\n  + Code phải khớp `\\d{6}`.\n  + Phải tồn tại OTP cho email.\n  + Nếu `nowSec > expiresAt`: xóa OTP & ném `IllegalArgumentException(\"hết hạn\")`.\n  + Nếu `failedAttempts >= 5`: xóa OTP & ném `IllegalArgumentException(\"quá 5 lần\")`.\n  + So sánh hash bằng `MessageDigest.isEqual` (constant-time!). Sai → tăng `failedAttempts` và ném lỗi; Đúng → xóa OTP ngay (single-use!).\n- `storedHash(String email)` trả chuỗi hash 64 hex đang lưu (hoặc `null`) để test xác minh không lưu plaintext.",
    contract: "MiniOtpService: requestOtp, verifyOrThrow, storedHash",
    constraints: ["Tuyệt đối không lưu plaintext OTP trong Map", "Dùng MessageDigest.isEqual để so sánh hash"],
    examples: [{ input: "requestOtp(\"User@UET.vn\", \"123456\", 1000, false) -> verify(\"user@uet.vn\", \"123456\", 1200)", output: "OK; verify lại lần 2 bị chặn (single-use)" }],
    starterCode: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public class Solution {
    public static class MiniOtpService {
        // TODO: Triển khai EmailOtpService với SHA-256, TTL 300s, cooldown 60s, max 5/h, max 5 sai, single-use
        public synchronized void requestOtp(String rawEmail, String fixedCodeForSend, long nowSec, boolean simulateSendFailure) {}
        public synchronized void verifyOrThrow(String rawEmail, String rawCode, long nowSec) {}
        public synchronized String storedHash(String rawEmail) { return null; }
    }
}`,
    referenceCode: String.raw`import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public class Solution {
    public static class MiniOtpService {
        private record OtpRecord(String codeHash, long expiresAt, int failedAttempts) {}
        private record RateState(long windowStart, int sentCount, long lastSentAt) {}

        private final Map<String, OtpRecord> activeOtps = new HashMap<>();
        private final Map<String, RateState> rateLimits = new HashMap<>();

        private static String normalizeEmail(String raw) {
            if (raw == null || !raw.trim().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
                throw new IllegalArgumentException("Địa chỉ email không hợp lệ.");
            }
            return raw.trim().toLowerCase(Locale.ROOT);
        }

        private static String hashOtp(String email, String code) {
            try {
                byte[] d = MessageDigest.getInstance("SHA-256")
                        .digest((email + ":" + code).getBytes(StandardCharsets.UTF_8));
                return HexFormat.of().formatHex(d);
            } catch (Exception e) { throw new IllegalStateException(e); }
        }

        public synchronized void requestOtp(String rawEmail, String fixedCodeForSend, long nowSec, boolean simulateSendFailure) {
            String email = normalizeEmail(rawEmail);
            RateState rate = rateLimits.computeIfAbsent(email, k -> new RateState(nowSec, 0, Long.MIN_VALUE / 2));
            if (nowSec - rate.windowStart >= 3600) {
                rate = new RateState(nowSec, 0, rate.lastSentAt);
            }
            if (nowSec - rate.lastSentAt < 60) {
                throw new IllegalArgumentException("Vui lòng đợi cooldown 60 giây.");
            }
            if (rate.sentCount >= 5) {
                throw new IllegalArgumentException("Vượt quá 5 lần gửi OTP trong 1 giờ.");
            }
            activeOtps.put(email, new OtpRecord(hashOtp(email, fixedCodeForSend), nowSec + 300, 0));
            rateLimits.put(email, new RateState(rate.windowStart, rate.sentCount + 1, nowSec));
            if (simulateSendFailure) {
                activeOtps.remove(email);
                throw new IllegalArgumentException("Gửi email thất bại.");
            }
        }

        public synchronized void verifyOrThrow(String rawEmail, String rawCode, long nowSec) {
            String email = normalizeEmail(rawEmail);
            String code = rawCode == null ? "" : rawCode.trim();
            if (!code.matches("\\d{6}")) throw new IllegalArgumentException("Mã OTP phải gồm đúng 6 chữ số.");
            OtpRecord rec = activeOtps.get(email);
            if (rec == null) throw new IllegalArgumentException("Chưa có mã OTP hợp lệ.");
            if (nowSec > rec.expiresAt) {
                activeOtps.remove(email);
                throw new IllegalArgumentException("Mã OTP đã hết hạn.");
            }
            if (rec.failedAttempts >= 5) {
                activeOtps.remove(email);
                throw new IllegalArgumentException("Nhập sai OTP quá 5 lần.");
            }
            String expected = hashOtp(email, code);
            if (!MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), rec.codeHash.getBytes(StandardCharsets.UTF_8))) {
                activeOtps.put(email, new OtpRecord(rec.codeHash, rec.expiresAt, rec.failedAttempts + 1));
                throw new IllegalArgumentException("Mã OTP không đúng.");
            }
            activeOtps.remove(email);
        }

        public synchronized String storedHash(String rawEmail) {
            OtpRecord rec = activeOtps.get(normalizeEmail(rawEmail));
            return rec == null ? null : rec.codeHash;
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static class MiniOtpService {
        private final Map<String, String> map = new HashMap<>();
        public void requestOtp(String rawEmail, String code, long now, boolean fail) { map.put(rawEmail.toLowerCase(), code); }
        public void verifyOrThrow(String rawEmail, String code, long now) {
            if (!Objects.equals(map.get(rawEmail.toLowerCase()), code)) throw new IllegalArgumentException("sai");
        }
        public String storedHash(String rawEmail) { return map.get(rawEmail.toLowerCase()); }
    }
}`,
    hints: [
      "Khởi tạo `lastSentAt = Long.MIN_VALUE / 2` (tránh tràn khi tính `nowSec - Long.MIN_VALUE`!) để lần gửi đầu tiên luôn qua cooldown.",
      "Hash bằng `SHA-256(email + \":\" + code)` rồi chuyển sang hex 64 ký tự bằng `HexFormat.of().formatHex(d)`.",
      "Nhớ xóa OTP khỏi `activeOtps` ở 4 tình huống: gửi mail lỗi, hết hạn TTL, sai quá 5 lần, và ngay sau khi xác minh thành công!"
    ],
    guided: {
      prereq: "Thiết kế quy trình OTP chịu lỗi: không lưu plaintext, chống brute-force (5 lần sai), chống spam (60s + 5/h), chống replay (single-use).",
      pseudocode: "request: normalize -> window reset -> cooldown 60s -> max 5/h -> store SHA256(email:code) -> nếu gửi lỗi thì remove\nverify: regex 6 digits -> exists -> !expired -> failed<5 -> MessageDigest.isEqual -> remove",
      lineNotes: ["Nếu bị hỏi 'Tại sao lưu hash OTP trong RAM chứ không lưu chuỗi 6 số?': để nếu heap dump bị lộ, kẻ xấu cũng không đọc trực tiếp mã OTP đang hoạt động!"]
    },
    tests: [
      tc("Gửi & xác minh thành công, không lưu plaintext, single-use", "request -> verify -> replay fails", "hash 64 hex & replay blocked", `var s = new Solution.MiniOtpService(); s.requestOtp("Tan@UET.vn", "482910", 1000, false); String h = s.storedHash("tan@uet.vn"); assertTrue(h != null && h.length() == 64 && !h.contains("482910"), "must store SHA-256 hex"); s.verifyOrThrow("  tan@uet.vn ", "482910", 1299); assertEq(null, s.storedHash("tan@uet.vn")); assertThrowsMsg(() -> s.verifyOrThrow("tan@uet.vn", "482910", 1300), "Chưa có");`),
      tc("Chặn cooldown < 60s, cho phép tại đúng 60s", "1000 -> 1059 fail, 1060 ok", "cooldown enforced", `var s = new Solution.MiniOtpService(); s.requestOtp("a@b.vn", "111111", 1000, false); assertThrowsMsg(() -> s.requestOtp("a@b.vn", "222222", 1059, false), "cooldown"); s.requestOtp("a@b.vn", "222222", 1060, false); s.verifyOrThrow("a@b.vn", "222222", 1065);`),
      tc("Hết hạn sau 300s (TTL)", "now=1301", "expired", `var s = new Solution.MiniOtpService(); s.requestOtp("a@b.vn", "123456", 1000, false); assertThrowsMsg(() -> s.verifyOrThrow("a@b.vn", "123456", 1301), "hết hạn"); assertEq(null, s.storedHash("a@b.vn"));`),
      tc("Nhập sai 5 lần -> lần 6 khóa dù nhập đúng!", "5 wrong then right", "blocked", `var s = new Solution.MiniOtpService(); s.requestOtp("a@b.vn", "654321", 1000, false); for (int i = 0; i < 5; i++) { final int k = i; assertThrowsMsg(() -> s.verifyOrThrow("a@b.vn", "000000", 1010 + k), "không đúng"); } assertThrowsMsg(() -> s.verifyOrThrow("a@b.vn", "654321", 1020), "quá 5 lần");`, true, "trap"),
      tc("Giới hạn 5 lần gửi/giờ và reset sau 3600s", "5/hr then 6th blocked, +3600s ok", "rate limit & reset", `var s = new Solution.MiniOtpService(); for (int i = 0; i < 5; i++) s.requestOtp("r@b.vn", "10000" + i, 1000 + i * 70L, false); assertThrowsMsg(() -> s.requestOtp("r@b.vn", "999999", 1500, false), "5 lần"); s.requestOtp("r@b.vn", "999999", 4600, false); s.verifyOrThrow("r@b.vn", "999999", 4610);`, true),
      tc("Gửi mail thất bại -> rollback xóa OTP khỏi bộ nhớ", "simulateSendFailure=true", "storedHash==null", `var s = new Solution.MiniOtpService(); assertThrowsMsg(() -> s.requestOtp("f@b.vn", "111222", 1000, true), "thất bại"); assertEq(null, s.storedHash("f@b.vn"));`, true, "trap"),
      tc("Email sai định dạng & OTP sai định dạng 6 số", "bad email / code", "throws", `var s = new Solution.MiniOtpService(); assertThrowsMsg(() -> s.requestOtp("not-email", "123456", 1000, false), "email"); s.requestOtp("ok@b.vn", "123456", 1000, false); assertThrowsMsg(() -> s.verifyOrThrow("ok@b.vn", "12345a", 1010), "6 chữ số");`, true, "edge"),
      tc("OTP của email A không xác minh được cho email B (gắn email vào hash)", "cross-email", "isolated", `var s = new Solution.MiniOtpService(); s.requestOtp("a@b.vn", "123456", 1000, false); s.requestOtp("b@b.vn", "123456", 1000, false); assertFalse(s.storedHash("a@b.vn").equals(s.storedHash("b@b.vn")), "different hashes per email");`, true, "trap")
    ],
    stepExplanation: ["Tích hợp đủ 6 chốt bảo mật thực tế của `EmailOtpService.java`."],
    commonMistakes: ["Quên xử lý `Long.MIN_VALUE` underflow khi trừ `nowSec - lastSentAt`, hoặc chỉ băm `code` mà không kèm `email`."],
    followUp: ["Tại sao 8SYSTEM chọn chạy SMTP/Brevo hoặc in Dev OTP trên Server thay vì gửi email trực tiếp từ ứng dụng Desktop Client?"]
  }),

  makeProblem({
    id: "P3-18", title: "Tự viết hàm tạo PKCE S256 & xác thực OAuth Callback",
    member: "tan", part: "p3", mandatory: true, priority: "A", category: "implement", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["OAuth 2.0 PKCE", "SHA-256 Base64URL", "CSRF State"],
    btlLink: "GoogleOAuthClientHelper.java dùng PKCE S256 + `state` ngẫu nhiên trên loopback `127.0.0.1:0` để ứng dụng Desktop không bao giờ nhúng `client_secret` vào file `.exe`.",
    relatedClass: "GoogleOAuthClientHelper", relatedMethod: "sha256Base64Url() / parseQuery() / handleCallback()", sourcePath: "src/Client/network/GoogleOAuthClientHelper.java", slide: 13,
    description: "Viết 3 hàm theo đúng `GoogleOAuthClientHelper.java`:\n1) `pkceChallengeS256(String codeVerifier)`: băm `SHA-256` trên bytes `US_ASCII` của `codeVerifier`, mã hóa bằng `Base64.getUrlEncoder().withoutPadding()`.\n2) `parseQuery(String rawQuery)`: tách `k=v&...` và giải mã URL `UTF-8` (xử lý `null`/rỗng trả Map rỗng, khóa không có `=` trả value `\"\"`).\n3) `extractVerifiedCode(String rawQuery, String expectedState)`: đọc `parseQuery(rawQuery)`:\n   - Nếu có `error` khác rỗng → ném `IllegalArgumentException(\"OAUTH_ERROR:\" + error)`.\n   - Nếu `state` không khớp `expectedState` (dùng `MessageDigest.isEqual` hoặc so sánh an toàn) hoặc `code` null/blank → ném `IllegalArgumentException(\"STATE_OR_CODE_INVALID\")`.\n   - Trả về `code`.",
    contract: "pkceChallengeS256(verifier), parseQuery(raw), extractVerifiedCode(raw, expectedState)",
    constraints: ["Base64URL KHÔNG chứa `+`, `/`, hoặc dấu đệm `=`", "RFC 7636 test vector chuẩn phải khớp 100%"],
    examples: [{ input: "pkceChallengeS256(\"dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk\")", output: "\"E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM\"" }],
    starterCode: `import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public class Solution {
    public static String pkceChallengeS256(String codeVerifier) {
        // TODO
        return "";
    }
    public static Map<String, String> parseQuery(String rawQuery) {
        // TODO
        return Map.of();
    }
    public static String extractVerifiedCode(String rawQuery, String expectedState) {
        // TODO
        return "";
    }
}`,
    referenceCode: `import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public class Solution {
    public static String pkceChallengeS256(String codeVerifier) {
        try {
            byte[] d = MessageDigest.getInstance("SHA-256")
                    .digest(codeVerifier.getBytes(StandardCharsets.US_ASCII));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(d);
        } catch (Exception e) { throw new IllegalStateException(e); }
    }
    public static Map<String, String> parseQuery(String rawQuery) {
        Map<String, String> map = new HashMap<>();
        if (rawQuery == null || rawQuery.isBlank()) return map;
        for (String pair : rawQuery.split("&")) {
            if (pair.isEmpty()) continue;
            String[] kv = pair.split("=", 2);
            map.put(URLDecoder.decode(kv[0], StandardCharsets.UTF_8),
                    kv.length > 1 ? URLDecoder.decode(kv[1], StandardCharsets.UTF_8) : "");
        }
        return map;
    }
    public static String extractVerifiedCode(String rawQuery, String expectedState) {
        Map<String, String> q = parseQuery(rawQuery);
        String err = q.get("error");
        if (err != null && !err.isBlank()) throw new IllegalArgumentException("OAUTH_ERROR:" + err);
        String code = q.get("code");
        String st = q.get("state");
        if (expectedState == null || !expectedState.equals(st) || code == null || code.isBlank()) {
            throw new IllegalArgumentException("STATE_OR_CODE_INVALID");
        }
        return code;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static String pkceChallengeS256(String v) { return Base64.getEncoder().encodeToString(v.getBytes()); }
    public static Map<String, String> parseQuery(String r) { return Map.of(); }
    public static String extractVerifiedCode(String r, String s) { return "code"; }
}`,
    hints: [
      "RFC 7636 quy định PKCE S256 = `BASE64URL-ENCODE(SHA256(ASCII(code_verifier)))` KHÔNG có dấu `=`!",
      "Dùng `pair.split(\"=\", 2)` để không làm mất dấu `=` nằm trong giá trị của tham số.",
      "Kiểm tra `error` trước, sau đó kiểm tra đồng thời `expectedState.equals(st)` và `code != null && !code.isBlank()`."
    ],
    guided: {
      prereq: "Tại sao ứng dụng Desktop cài trên máy người dùng không thể giữ bí mật `client_secret`, và PKCE S256 bảo vệ Authorization Code như thế nào.",
      pseudocode: "S256: SHA-256(ASCII(verifier)) -> Base64Url.withoutPadding\ncallback: parse -> check error -> check state & code -> return code",
      lineNotes: ["Loopback `127.0.0.1:0` để hệ điều hành tự chọn cổng trống ngẫu nhiên, tránh đụng cổng cố định trên máy người dùng!"]
    },
    tests: [
      tc("Vector chuẩn RFC 7636 PKCE S256", "RFC 7636 Appendix B", "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM", `assertEq("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM", Solution.pkceChallengeS256("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"));`),
      tc("Challenge không chứa dấu đệm '=' hay '+' '/'", "base64url no padding", "length 43, url-safe", `String ch = Solution.pkceChallengeS256("8system-verifier-2026"); assertEq(43, ch.length()); assertFalse(ch.contains("=") || ch.contains("+") || ch.contains("/"), "url safe");`),
      tc("Callback hợp lệ có URL-encoded code", "state=s1&code=4%2Fabc%3D1", "\"4/abc=1\"", `assertEq("4/abc=1", Solution.extractVerifiedCode("state=s1&code=4%2Fabc%3D1", "s1"));`),
      tc("Người dùng bấm Hủy (error=access_denied)", "error=access_denied", "throws OAUTH_ERROR", `assertThrowsMsg(() -> Solution.extractVerifiedCode("error=access_denied&state=s1", "s1"), "OAUTH_ERROR:access_denied");`),
      tc("Sai state (tấn công CSRF) bị chặn ngay", "state mismatch", "throws STATE_OR_CODE_INVALID", `assertThrowsMsg(() -> Solution.extractVerifiedCode("state=evil&code=abc", "s1"), "STATE_OR_CODE_INVALID");`, true, "trap"),
      tc("Thiếu code hoặc query rỗng/null", "missing code / null", "throws", `assertThrowsMsg(() -> Solution.extractVerifiedCode("state=s1&code=", "s1"), "STATE_OR_CODE_INVALID"); assertEq(0, Solution.parseQuery(null).size()); assertEq("", Solution.parseQuery("flagOnly").get("flagOnly"));`, true, "edge")
    ],
    stepExplanation: ["Băm SHA-256 theo RFC 7636, tách query URL-decoded an toàn và kiểm chứng chặt `error`/`state`/`code`."],
    commonMistakes: ["Dùng `Base64.getEncoder()` thay vì `Base64.getUrlEncoder().withoutPadding()` sẽ làm Google từ chối challenge!"],
    followUp: ["Tại sao `GoogleOAuthClientHelper` lại mở `HttpServer` trên `127.0.0.1` cổng `0` và gọi `server.stop(1)` trong `finally`?"]
  }),

  // ==================== 3 EDGE CASES ====================
  makeProblem({
    id: "P3-19", title: "Trường hợp biên resolve(): hòa trần, tái đặt rule & cập nhật priority",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "edge", difficulty: "Khó", targetMinutes: 14,
    topics: ["Tie-Breaking", "Rule Priority Update", "Edge Cases"],
    btlLink: "Trong AuctionManager.autoBid(): khi người dùng cập nhật lại trần, rule cũ bị xóa và rule mới nhận `order = max(priority) + 1` (xếp SAU người đã đặt trước!).",
    relatedClass: "AuctionManager", relatedMethod: "autoBid() / resolve()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Viết lớp `ProxyEngine` mô phỏng chuỗi lệnh `setAuto(String bidder, long max, long inc)`:\n- Giá khởi điểm `opening`, ban đầu `price = opening`, `leader = null`, `rules = []`.\n- Khi gọi `setAuto(bidder, max, inc)`:\n  + Kiểm tra `max > price && inc > 0` (sai ném `IllegalArgumentException`).\n  + Tính `order = rules.stream().mapToLong(Rule::priority).max().orElse(0) + 1` (CHÚ Ý: tính `order` TRƯỚC khi `removeIf` rule cũ của `bidder` giống hệt `AuctionManager.java` dòng 198–199!).\n  + Xóa rule cũ của `bidder`, thêm `Rule(bidder, max, inc, order)`.\n  + Chạy `resolve()` cập nhật `price` & `leader`.\n- Trả về `state()` dạng `\"<leader>:<price>\"`.",
    contract: "new Solution.ProxyEngine(opening): setAuto(bidder, max, inc), state(), rulePriority(bidder)",
    constraints: ["Khi A đã đặt trần 500 (prio 1), B đặt 500 (prio 2) -> A thắng ở 500; nhưng nếu A tự đổi trần sang 600 (prio 3) rồi B nâng lên 600 (prio 4) -> A thắng 600; ngược lại nếu B đặt 600 trước (prio 3) rồi A mới đổi 500->600 (prio 4) -> B thắng 600!"],
    examples: [{ input: "A(500,10) -> B(500,10)", output: "A:500" }],
    starterCode: `import java.util.*;

public class Solution {
    public static class ProxyEngine {
        public ProxyEngine(long opening) {
            // TODO
        }
        public void setAuto(String bidder, long max, long inc) {
            // TODO
        }
        public String state() { return ""; }
        public long rulePriority(String bidder) { return -1; }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static class ProxyEngine {
        private record Rule(String bidder, long maximum, long increment, long priority) {}
        private long price;
        private String leader;
        private final List<Rule> rules = new ArrayList<>();

        public ProxyEngine(long opening) { this.price = opening; }

        public void setAuto(String bidder, long max, long inc) {
            if (max <= price || inc <= 0) throw new IllegalArgumentException("Trần giá và bước giá không hợp lệ.");
            long order = rules.stream().mapToLong(Rule::priority).max().orElse(0) + 1;
            rules.removeIf(r -> r.bidder().equals(bidder));
            rules.add(new Rule(bidder, max, inc, order));
            resolve();
        }

        private void resolve() {
            var q = new PriorityQueue<>(Comparator.comparingLong(Rule::maximum).reversed().thenComparingLong(Rule::priority));
            q.addAll(rules);
            Rule first = q.poll();
            if (first != null && first.maximum() > price) {
                long rival = q.isEmpty() ? 0 : q.peek().maximum();
                long target = price;
                if (!first.bidder().equals(leader) || rival >= target) {
                    target = Math.min(first.maximum(), Math.max(target, rival) + first.increment());
                }
                if (target > price) {
                    price = target;
                    leader = first.bidder();
                }
            }
        }

        public String state() { return (leader == null ? "NONE" : leader) + ":" + price; }
        public long rulePriority(String bidder) {
            return rules.stream().filter(r -> r.bidder().equals(bidder)).mapToLong(Rule::priority).findFirst().orElse(-1);
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static class ProxyEngine {
        private long price; private String leader;
        public ProxyEngine(long opening) { this.price = opening; }
        public void setAuto(String bidder, long max, long inc) { price = max; leader = bidder; }
        public String state() { return leader + ":" + price; }
        public long rulePriority(String bidder) { return 1; }
    }
}`,
    hints: [
      "Tính `order = rules.stream().mapToLong(Rule::priority).max().orElse(0) + 1;` TRƯỚC dòng `rules.removeIf(...)`!",
      "Khi A đặt 500 (opening 100, inc 20): không có rival -> A dẫn đầu ở 120. Sau đó B đặt 500 -> hòa trần, prio(A)=1 < prio(B)=2 -> A thắng đúng ở 500!",
      "Khi A tự sửa rule của mình từ 500 lên 600 sau khi B đã đặt 600: rule mới của A có `order` lớn hơn B -> B thắng 600."
    ],
    guided: {
      prereq: "Ý nghĩa của `order` trong `AuctionManager.autoBid()` khi có tranh chấp bằng giá trần.",
      pseudocode: "order = max(rules.priority) + 1 -> remove old bidder rule -> add new rule -> resolve()",
      lineNotes: ["Trường hợp biên kinh điển: nếu A đặt trần 500 rồi chỉ sửa bước giá `increment` (vẫn 500), A mất độ ưu tiên cũ nhận `order` mới!"]
    },
    tests: [
      tc("A đặt trước 500 -> dẫn ở 120; B đặt bằng 500 -> A thắng đúng tại 500", "A(500,20) then B(500,10)", "A:120 -> A:500", `var e = new Solution.ProxyEngine(100); e.setAuto("A", 500, 20); assertEq("A:120", e.state()); e.setAuto("B", 500, 10); assertEq("A:500", e.state());`),
      tc("A nâng trần khi không có đối thủ -> KHÔNG tự tăng giá!", "A(500,20) -> A(900,20)", "vẫn A:120", `var e = new Solution.ProxyEngine(100); e.setAuto("A", 500, 20); e.setAuto("A", 900, 20); assertEq("A:120", e.state()); assertEq(2L, e.rulePriority("A"));`),
      tc("B vượt lên 600 rồi A mới nâng bằng 600 -> B thắng ở 600 (priority B < A mới)", "A(500)->B(600)->A(600)", "B:600", `var e = new Solution.ProxyEngine(100); e.setAuto("A", 500, 20); e.setAuto("B", 600, 20); assertEq("B:520", e.state()); e.setAuto("A", 600, 20); assertEq("B:600", e.state());`, false, "trap"),
      tc("A hạ trần từ 800 xuống 400 khi giá đang 120 -> hợp lệ, nhận priority mới", "lower max still > price", "OK", `var e = new Solution.ProxyEngine(100); e.setAuto("A", 800, 20); e.setAuto("A", 400, 10); assertEq("A:120", e.state()); assertEq(2L, e.rulePriority("A"));`, true),
      tc("Đặt trần <= giá hiện tại bị từ chối", "max <= price", "throws", `var e = new Solution.ProxyEngine(100); e.setAuto("A", 500, 20); assertThrowsMsg(() -> e.setAuto("B", 120, 10), "không hợp lệ");`, true, "edge"),
      tc("Chuỗi 4 người liên tiếp tranh trần", "A->B->C->D", "D:650", `var e = new Solution.ProxyEngine(100); e.setAuto("A", 300, 50); e.setAuto("B", 450, 50); e.setAuto("C", 600, 50); e.setAuto("D", 900, 50); assertEq("D:650", e.state());`, true)
    ],
    stepExplanation: ["Quản lý `order` tăng đơn điệu và gọi `resolve()` ngay sau mỗi lần cập nhật `rules`."],
    commonMistakes: ["Tính `order` SAU `removeIf` — nếu chỉ có 1 người A cập nhật rule, `order` bị reset về 1 thay vì 2!"],
    followUp: ["Tại sao trong `AuctionManager.java` dòng 198 lại tính `order` TRƯỚC khi `rules.removeIf(...)`?"]
  }),

  makeProblem({
    id: "P3-20", title: "Trường hợp biên tràn số long (MAX_PRICE, increment & Math.addExact)",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "edge", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Long Overflow", "Math.addExact", "Defensive Arithmetic"],
    btlLink: "Khi `rival = MAX_PRICE - 1` và `increment = MAX_PRICE`, phép `rival + increment` trong `resolve()` có thể vượt `Long.MAX_VALUE` nếu giá trị cực lớn!",
    relatedClass: "AuctionManager & AuctionStore", relatedMethod: "resolve() / moveMoney() / pay()", sourcePath: "src/Server/service/AuctionManager.java", slide: 11,
    description: "Viết 3 hàm số học an toàn không bao giờ tràn số `long` âm:\n1) `safeCappedAdd(long base, long inc, long cap)`: tính `Math.min(cap, base + inc)` nhưng an toàn kể cả khi `base = Long.MAX_VALUE - 5` và `inc = 100` (KHÔNG tràn âm!).\n2) `canDeposit(long balance, long amount, long maxPrice)`: trả `true` khi `balance >= 0 && amount > 0 && amount <= maxPrice && balance <= maxPrice - amount`.\n3) `safeSumExact(long[] values)`: cộng tất cả phần tử dương bằng `Math.addExact`, ném `ArithmeticException` nếu tràn `long` và `IllegalArgumentException` nếu có phần tử âm.",
    contract: "safeCappedAdd(base, inc, cap), canDeposit(balance, amount, maxPrice), safeSumExact(values)",
    constraints: ["Tuyệt đối không viết `base + inc` trực tiếp trước khi kiểm tra tràn!", "Hỗ trợ tới tận Long.MAX_VALUE"],
    examples: [{ input: "safeCappedAdd(Long.MAX_VALUE - 10, 500, Long.MAX_VALUE - 1)", output: "Long.MAX_VALUE - 1" }],
    starterCode: `public class Solution {
    public static long safeCappedAdd(long base, long inc, long cap) {
        // TODO: Tránh tràn long khi base + inc > Long.MAX_VALUE
        return 0;
    }
    public static boolean canDeposit(long balance, long amount, long maxPrice) {
        // TODO
        return false;
    }
    public static long safeSumExact(long[] values) {
        // TODO
        return 0;
    }
}`,
    referenceCode: `public class Solution {
    public static long safeCappedAdd(long base, long inc, long cap) {
        if (base >= cap) return cap;
        if (inc >= cap - base) return cap;
        return base + inc;
    }
    public static boolean canDeposit(long balance, long amount, long maxPrice) {
        return balance >= 0 && amount > 0 && amount <= maxPrice && balance <= maxPrice - amount;
    }
    public static long safeSumExact(long[] values) {
        long sum = 0;
        for (long v : values) {
            if (v < 0) throw new IllegalArgumentException("Giá trị âm không hợp lệ.");
            sum = Math.addExact(sum, v);
        }
        return sum;
    }
}`,
    wrongCode: `public class Solution {
    public static long safeCappedAdd(long base, long inc, long cap) { return Math.min(cap, base + inc); }
    public static boolean canDeposit(long balance, long amount, long maxPrice) { return balance + amount <= maxPrice; }
    public static long safeSumExact(long[] values) { long s = 0; for (long v : values) s += v; return s; }
}`,
    hints: [
      "Khi `base < cap` và `inc >= 0`: thay `base + inc >= cap` bằng phép trừ không bao giờ tràn `inc >= cap - base`!",
      "Tương tự trong `canDeposit`: dùng `balance <= maxPrice - amount` thay vì `balance + amount <= maxPrice`.",
      "Dùng `Math.addExact(sum, v)` từ thư viện chuẩn Java."
    ],
    guided: {
      prereq: "Hiện tượng integer wrap-around (tràn số quay vòng thành số âm) trong Java `long` 64-bit.",
      pseudocode: "if base >= cap return cap\nif inc >= cap - base return cap\nreturn base + inc",
      lineNotes: ["Trong 8SYSTEM, `MAX_PRICE = 999_999_999_999_999L` (~10^15, nhỏ hơn `Long.MAX_VALUE ~ 9.2 * 10^18`) giúp 2 số <= MAX_PRICE cộng nhau không tràn, nhưng `AuctionStore.pay()` vẫn dùng `Math.addExact` đề phòng nhiều phiên cộng dồn!"]
    },
    tests: [
      tc("safeCappedAdd với Long.MAX_VALUE không tràn âm", "MAX-10 + 500 cap MAX-1", "MAX-1", `assertEq(Long.MAX_VALUE - 1, Solution.safeCappedAdd(Long.MAX_VALUE - 10, 500, Long.MAX_VALUE - 1));`),
      tc("safeCappedAdd trường hợp thường", "100 + 20 cap 500", "120", `assertEq(120L, Solution.safeCappedAdd(100, 20, 500));`),
      tc("safeCappedAdd khi base đã >= cap", "600 + 20 cap 500", "500", `assertEq(500L, Solution.safeCappedAdd(600, 20, 500));`),
      tc("canDeposit chống tràn với amount=Long.MAX_VALUE", "bal=100, amt=MAX, max=MAX", "false", `assertFalse(Solution.canDeposit(100, Long.MAX_VALUE, Long.MAX_VALUE), "must not wrap around!"); assertTrue(Solution.canDeposit(100, 900, 1000), "exact ok");`, true, "trap"),
      tc("safeSumExact phát hiện tràn long", "[MAX-5, 10]", "throws ArithmeticException", `assertThrowsType(() -> Solution.safeSumExact(new long[]{Long.MAX_VALUE - 5, 10}), ArithmeticException.class);`, true, "edge"),
      tc("safeSumExact từ chối số âm và cộng chuẩn mảng thường", "normal & negative", "sum / throws", `assertEq(60L, Solution.safeSumExact(new long[]{10, 20, 30})); assertThrowsType(() -> Solution.safeSumExact(new long[]{10, -1}), IllegalArgumentException.class);`, true)
    ],
    stepExplanation: ["Chuyển phép cộng kiểm tra biên sang phép trừ an toàn `inc >= cap - base` và dùng `Math.addExact`."],
    commonMistakes: ["Viết `Math.min(cap, base + inc)` — khi `base + inc` tràn thành số âm `-922337...`, `Math.min` sẽ chọn luôn số âm đó!"],
    followUp: ["Tại sao trong `AuctionManager.java`, `MAX_PRICE` được đặt ở `999_999_999_999_999L` ($10^{15}-1$) thay vì `Long.MAX_VALUE`?"]
  }),

  makeProblem({
    id: "P3-21", title: "Trường hợp biên phân tích Endpoint Pinggy (ClientConfig.parseEndpoint)",
    member: "tan", part: "p3", mandatory: true, priority: "A", category: "edge", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Regex Security", "Network Endpoint", "Pinggy Tunnel"],
    btlLink: "ClientConfig.parseEndpoint() đọc `endpoint.json` từ GitHub Pages để Client tự bắt địa chỉ TCP Pinggy mới nhất mà không cần cài lại app.",
    relatedClass: "ClientConfig", relatedMethod: "parseEndpoint() / fetchRemoteEndpoint()", sourcePath: "src/Client/config/ClientConfig.java", slide: 15,
    description: "Viết hàm `validateRemoteEndpoint(String endpointUrl, String host, int port)` mô phỏng đầy đủ các ràng buộc biên của `ClientConfig`:\n- `endpointUrl` phải bắt đầu bằng `\"https://\"` (cấm `http://`, `file://`, null).\n- `host` (sau khi `trim()`) phải khớp regex `[A-Za-z0-9.-]{1,253}`, không bắt đầu/kết thúc bằng dấu `.` hoặc `-`, không chứa `..`.\n- `port` phải thuộc `[1, 65535]`.\n- Nếu hợp lệ trả `host.trim() + \":\" + port`, nếu vi phạm bất kỳ điều kiện nào trả `\"INVALID\"`.",
    contract: "public static String validateRemoteEndpoint(String endpointUrl, String host, int port)",
    constraints: ["Chống CRLF injection / khoảng trắng trong host", "Chặn port 0, âm, và > 65535"],
    examples: [{ input: "\"https://ronaldobp223.github.io/8System/endpoint.json\", \"abc-123.a.free.pinggy.link\", 41235", output: "\"abc-123.a.free.pinggy.link:41235\"" }],
    starterCode: `public class Solution {
    public static String validateRemoteEndpoint(String endpointUrl, String host, int port) {
        // TODO: Kiểm tra HTTPS, hostname hợp lệ và dải cổng TCP 1..65535
        return "INVALID";
    }
}`,
    referenceCode: `public class Solution {
    public static String validateRemoteEndpoint(String endpointUrl, String host, int port) {
        if (endpointUrl == null || !endpointUrl.startsWith("https://")) return "INVALID";
        if (host == null) return "INVALID";
        String h = host.trim();
        if (!h.matches("[A-Za-z0-9.-]{1,253}")) return "INVALID";
        if (h.startsWith(".") || h.endsWith(".") || h.startsWith("-") || h.endsWith("-") || h.contains("..")) return "INVALID";
        if (port < 1 || port > 65535) return "INVALID";
        return h + ":" + port;
    }
}`,
    wrongCode: `public class Solution {
    public static String validateRemoteEndpoint(String endpointUrl, String host, int port) {
        return host + ":" + port;
    }
}`,
    hints: [
      "Chặn ngay nếu `endpointUrl == null || !endpointUrl.startsWith(\"https://\")` (chống MITM trên HTTP thường).",
      "Kiểm tra độ dài `1..253` (giới hạn DNS RFC 1035), không chứa `..`, không bắt đầu/kết thúc bằng `.` hay `-`.",
      "Cổng TCP hợp lệ là `1 <= port && port <= 65535`."
    ],
    guided: {
      prereq: "Cơ chế Dynamic Endpoint Discovery (Server tự đẩy địa chỉ Pinggy TCP lên GitHub Pages, Client tải về qua HTTPS).",
      pseudocode: "check https:// -> trim host -> regex [A-Za-z0-9.-]{1,253} -> no leading/trailing ./- or .. -> 1<=port<=65535",
      lineNotes: ["Đáp án ăn điểm khi bảo vệ: vì sao dùng `https://` để tải `endpoint.json`? Để chống kẻ trung gian trên Wi-Fi công cộng trỏ Client sang server giả mạo!"]
    },
    tests: [
      tc("Endpoint Pinggy hợp lệ", "https + pinggy host + port 41235", "host:41235", `assertEq("abc.a.free.pinggy.link:41235", Solution.validateRemoteEndpoint("https://ex.io/endpoint.json", "  abc.a.free.pinggy.link ", 41235));`),
      tc("Chặn HTTP thường (không HTTPS)", "http://...", "INVALID", `assertEq("INVALID", Solution.validateRemoteEndpoint("http://ex.io/endpoint.json", "127.0.0.1", 5050));`),
      tc("Chặn cổng biên 0, âm, 65536", "port 0 / -1 / 65536", "INVALID", `assertEq("INVALID", Solution.validateRemoteEndpoint("https://ex.io/e.json", "127.0.0.1", 0)); assertEq("INVALID", Solution.validateRemoteEndpoint("https://ex.io/e.json", "127.0.0.1", -5)); assertEq("INVALID", Solution.validateRemoteEndpoint("https://ex.io/e.json", "127.0.0.1", 65536));`),
      tc("Chấp nhận cổng biên 1 và 65535", "port 1 & 65535", "valid", `assertEq("127.0.0.1:1", Solution.validateRemoteEndpoint("https://ex.io/e.json", "127.0.0.1", 1)); assertEq("127.0.0.1:65535", Solution.validateRemoteEndpoint("https://ex.io/e.json", "127.0.0.1", 65535));`, true, "edge"),
      tc("Chặn host chứa khoảng trắng / ký tự lạ / dài 254", "injection & length", "INVALID", `assertEq("INVALID", Solution.validateRemoteEndpoint("https://ex.io/e.json", "a.com/evil", 5050)); assertEq("INVALID", Solution.validateRemoteEndpoint("https://ex.io/e.json", "a".repeat(254), 5050));`, true, "trap"),
      tc("Chặn dấu chấm kép .. hoặc đầu/cuối là dấu chấm", ".. / .a", "INVALID", `assertEq("INVALID", Solution.validateRemoteEndpoint("https://ex.io/e.json", "a..b.com", 5050)); assertEq("INVALID", Solution.validateRemoteEndpoint("https://ex.io/e.json", ".a.com", 5050));`, true, "edge")
    ],
    stepExplanation: ["Rào chặt giao thức HTTPS, định dạng hostname RFC và dải cổng TCP 16-bit."],
    commonMistakes: ["Cho phép `port == 0` (chỉ có ý nghĩa bind ephemeral port phía server, không kết nối TCP tới cổng 0 được)."],
    followUp: ["Tại sao khi đóng gói ứng dụng thật cho người dùng tải, nhóm phải tạo thêm cơ chế `endpoint.json` qua HTTPS thay vì hardcode IP máy tính?"]
  }),

  // ==================== 3 REQUIREMENT CHANGES ====================
  makeProblem({
    id: "P3-22", title: "Đổi nghiệp vụ: Anti-sniping giới hạn tối đa 3 lần gia hạn",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "change", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Requirement Change", "Anti-sniping Cap"],
    btlLink: "Câu hỏi giảng viên hay ra khi bảo vệ P3: 'Nếu người mua cứ đặt ở giây thứ 9 mãi thì phiên không bao giờ kết thúc — sửa thế nào để tối đa chỉ gia hạn 3 lần?'",
    relatedClass: "AuctionManager", relatedMethod: "resolve()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Viết lớp `CappedAntiSnipe` giữ trạng thái `(long end, int extensionsUsed, int maxExtensions)`:\n- Phương thức `onBid(long now, boolean bidAdded)`:\n  + Nếu `now >= end` → ném `IllegalStateException(\"Phiên đã kết thúc.\")`.\n  + Nếu `bidAdded && end - now <= 10_000L && extensionsUsed < maxExtensions`:\n    `end += 60_000L; extensionsUsed++; return true;`\n  + Ngược lại trả `false`.\n- Phương thức `end()` và `extensionsUsed()`.",
    contract: "new Solution.CappedAntiSnipe(initialEnd, maxExtensions): onBid(now, bidAdded), end(), extensionsUsed()",
    constraints: ["maxExtensions có thể bằng 0 (tắt hẳn anti-sniping)", "Lần thứ 4 đặt ở 5 giây cuối vẫn hợp lệ (không ném lỗi) nhưng KHÔNG gia hạn thêm"],
    examples: [{ input: "end=100k, max=3, đặt ở 95k, 155k, 215k, 275k", output: "3 lần đầu trả true (end=280k), lần 4 trả false (vẫn end=280k)" }],
    starterCode: `public class Solution {
    public static class CappedAntiSnipe {
        public CappedAntiSnipe(long initialEnd, int maxExtensions) {
            // TODO
        }
        public boolean onBid(long now, boolean bidAdded) {
            // TODO
            return false;
        }
        public long end() { return 0; }
        public int extensionsUsed() { return 0; }
    }
}`,
    referenceCode: `public class Solution {
    public static class CappedAntiSnipe {
        private long end;
        private int extensionsUsed;
        private final int maxExtensions;

        public CappedAntiSnipe(long initialEnd, int maxExtensions) {
            this.end = initialEnd;
            this.maxExtensions = Math.max(0, maxExtensions);
        }
        public boolean onBid(long now, boolean bidAdded) {
            if (now >= end) throw new IllegalStateException("Phiên đã kết thúc.");
            if (bidAdded && end - now <= 10_000L && extensionsUsed < maxExtensions) {
                end += 60_000L;
                extensionsUsed++;
                return true;
            }
            return false;
        }
        public long end() { return end; }
        public int extensionsUsed() { return extensionsUsed; }
    }
}`,
    wrongCode: `public class Solution {
    public static class CappedAntiSnipe {
        private long end; private int used;
        public CappedAntiSnipe(long e, int m) { this.end = e; }
        public boolean onBid(long now, boolean bidAdded) { end += 60_000L; used++; return true; }
        public long end() { return end; }
        public int extensionsUsed() { return used; }
    }
}`,
    hints: [
      "Cần thêm field `extensionsUsed` (nếu đưa vào 8SYSTEM thật thì phải thêm field này vào record `Auction` và lưu xuống JSON cột `body` của bảng `lot`).",
      "Chỉ tăng `extensionsUsed` khi thực sự gia hạn!",
      "Khi `extensionsUsed == maxExtensions`, `onBid` vẫn hợp lệ nếu `now < end`, chỉ trả `false`."
    ],
    guided: {
      prereq: "Mở rộng state của `Auction` mà không làm vỡ logic sẵn có.",
      pseudocode: "check now<end -> if bidAdded && end-now<=10000 && used<max: end+=60000; used++; return true",
      lineNotes: ["Khi trả lời vấn đáp, nhớ nêu thêm: trên 8SYSTEM thật cần thêm `int extensions` vào record `Auction` để persist qua restart server!"]
    },
    tests: [
      tc("Gia hạn tối đa 3 lần, lần 4 dừng lại", "max=3, 4 bids in last 5s", "end=280k, used=3", `var c = new Solution.CappedAntiSnipe(100_000, 3); assertTrue(c.onBid(95_000, true), "1"); assertTrue(c.onBid(155_000, true), "2"); assertTrue(c.onBid(215_000, true), "3"); assertFalse(c.onBid(275_000, true), "4th capped"); assertEq(280_000L, c.end()); assertEq(3, c.extensionsUsed());`),
      tc("Đặt sớm > 10s không tiêu tốn lượt gia hạn", "now=50k", "false, used=0", `var c = new Solution.CappedAntiSnipe(100_000, 2); assertFalse(c.onBid(50_000, true), "too early"); assertEq(0, c.extensionsUsed());`),
      tc("bidAdded=false trong 5s cuối không tiêu tốn lượt gia hạn", "bidAdded=false", "false, used=0", `var c = new Solution.CappedAntiSnipe(100_000, 2); assertFalse(c.onBid(95_000, false), "no bid"); assertEq(0, c.extensionsUsed()); assertEq(100_000L, c.end());`),
      tc("maxExtensions=0 tắt hoàn toàn gia hạn", "max=0", "false", `var c = new Solution.CappedAntiSnipe(100_000, 0); assertFalse(c.onBid(99_000, true), "disabled"); assertEq(100_000L, c.end());`, true, "edge"),
      tc("Quá giờ end sau khi hết 3 lần gia hạn -> ném lỗi", "now >= end", "throws", `var c = new Solution.CappedAntiSnipe(100_000, 1); c.onBid(95_000, true); assertThrowsMsg(() -> c.onBid(160_000, true), "kết thúc");`, true),
      tc("Đúng biên end - now == 10_000 -> gia hạn", "exact 10s", "true", `var c = new Solution.CappedAntiSnipe(100_000, 1); assertTrue(c.onBid(90_000, true), "boundary"); assertEq(160_000L, c.end());`, true, "edge")
    ],
    stepExplanation: ["Thêm bộ đếm `extensionsUsed` vào điều kiện Anti-sniping để chặn gia hạn vô hạn."],
    commonMistakes: ["Ném ngoại lệ ở lần đặt giá thứ 4 thay vì cho đặt bình thường nhưng không gia hạn nữa!"],
    followUp: ["Nếu bổ sung `extensionsUsed` vào `Auction` trong 8SYSTEM thật, những file nào cần sửa (Model, Server, Client)?"]
  }),

  makeProblem({
    id: "P3-23", title: "Đổi nghiệp vụ: Thêm bước giá tối thiểu 5% (tối thiểu 10.000đ)",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "change", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Requirement Change", "Minimum Increment", "Integer Ceiling"],
    btlLink: "Hiện tại 8SYSTEM cho phép `bid()` chỉ cần `amount > a.price()` (tăng 1 đồng cũng được). Giảng viên thường yêu cầu sửa thành bước giá tối thiểu theo phần trăm!",
    relatedClass: "AuctionManager", relatedMethod: "bid() / autoBid()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Viết 2 hàm thực thi yêu cầu nghiệp vụ mới:\n1) `minNextBid(long currentPrice)`: bước giá tối thiểu là `max(10_000L, ceil(currentPrice * 5 / 100))` (dùng số học nguyên `(currentPrice * 5 + 99) / 100`, KHÔNG dùng `double` gây sai số làm tròn!). Trả `currentPrice + step`.\n2) `validateSteppedBid(long currentPrice, long amount, long maxPrice)`: trả `true` nếu `amount >= minNextBid(currentPrice) && amount <= maxPrice`, ngược lại ném `IllegalArgumentException(\"Giá đặt tối thiểu là \" + minNextBid(currentPrice))`.",
    contract: "minNextBid(currentPrice) -> long & validateSteppedBid(currentPrice, amount, maxPrice) -> boolean",
    constraints: ["Tính ceil(currentPrice * 5 / 100) chính xác bằng số nguyên không dùng floating-point", "currentPrice >= 0"],
    examples: [{ input: "minNextBid(100_000)", output: "110_000 (5% là 5k < 10k -> dùng 10k)" }, { input: "minNextBid(500_000)", output: "525_000 (5% = 25k)" }],
    starterCode: `public class Solution {
    public static long minNextBid(long currentPrice) {
        // TODO: step = max(10_000, ceil(5% of currentPrice)) dùng số nguyên chính xác
        return 0;
    }
    public static boolean validateSteppedBid(long currentPrice, long amount, long maxPrice) {
        // TODO
        return false;
    }
}`,
    referenceCode: `public class Solution {
    public static long minNextBid(long currentPrice) {
        long pct5 = (currentPrice / 100) * 5 + ((currentPrice % 100) * 5 + 99) / 100;
        long step = Math.max(10_000L, pct5);
        return currentPrice + step;
    }
    public static boolean validateSteppedBid(long currentPrice, long amount, long maxPrice) {
        long min = minNextBid(currentPrice);
        if (amount < min || amount > maxPrice) {
            throw new IllegalArgumentException("Giá đặt tối thiểu là " + min);
        }
        return true;
    }
}`,
    wrongCode: `public class Solution {
    public static long minNextBid(long currentPrice) { return currentPrice + (long)(currentPrice * 0.05); }
    public static boolean validateSteppedBid(long currentPrice, long amount, long maxPrice) { return amount > currentPrice; }
}`,
    hints: [
      "Để tính `ceil(x * 5 / 100)` không bao giờ tràn `x * 5`: tách `x = q*100 + r` -> `q*5 + (r*5 + 99)/100`!",
      "Ví dụ `currentPrice = 200_001`: 5% là `10_000.05` -> làm tròn lên là `10_001` -> `minNextBid = 210_002`.",
      "So sánh `amount < min || amount > maxPrice`."
    ],
    guided: {
      prereq: "Tính phần trăm làm tròn lên bằng số nguyên tránh sai số dấu phẩy động (`double`) trong bài toán tiền tệ.",
      pseudocode: "pct5 = (p/100)*5 + ((p%100)*5 + 99)/100\nstep = max(10000, pct5)\nreturn p + step",
      lineNotes: ["Nhấn mạnh khi bảo vệ: 8SYSTEM dùng `long` cho mọi giá trị tiền tệ VNĐ thay vì `double` để không bao giờ gặp sai số `0.1 + 0.2 != 0.3`!"]
    },
    tests: [
      tc("Giá nhỏ 100k -> bước tối thiểu 10k", "100_000", "110_000", `assertEq(110_000L, Solution.minNextBid(100_000));`),
      tc("Giá 500k -> 5% = 25k", "500_000", "525_000", `assertEq(525_000L, Solution.minNextBid(500_000));`),
      tc("Giá lẻ 200_001 -> ceil(5%) = 10_001", "200_001", "210_002", `assertEq(210_002L, Solution.minNextBid(200_001));`, false, "trap"),
      tc("Đúng ngưỡng minNextBid hợp lệ, kém 1đ bị từ chối", "525_000 ok, 524_999 fail", "true / throws", `assertTrue(Solution.validateSteppedBid(500_000, 525_000, 999_999_999L), "ok"); assertThrowsMsg(() -> Solution.validateSteppedBid(500_000, 524_999, 999_999_999L), "525000");`),
      tc("Giá rất lớn 10^14 (double mất độ chính xác!) vẫn chính xác tuyệt đối", "10^14 + 1", "exact integer ceil", `long big = 100_000_000_000_001L; assertEq(big + 5_000_000_000_001L, Solution.minNextBid(big));`, true, "edge"),
      tc("Vượt maxPrice bị chặn", "amount > maxPrice", "throws", `assertThrowsMsg(() -> Solution.validateSteppedBid(100_000, 200_000, 150_000), "tối thiểu");`, true)
    ],
    stepExplanation: ["Tách thương và số dư cho 100 để tính `ceil(5%)` hoàn toàn bằng số nguyên 64-bit không tràn và không mất chính xác."],
    commonMistakes: ["Dùng `(long) Math.ceil(currentPrice * 0.05)` — với số lớn trên $2^{53}$ hoặc số lẻ biểu diễn nhị phân sẽ sai 1 đồng!"],
    followUp: ["Nếu áp dụng bước giá tối thiểu 5% vào `AuctionManager.bid()`, cần sửa cả `autoBid()` và `resolve()` ở chỗ nào cho nhất quán?"]
  }),

  makeProblem({
    id: "P3-24", title: "Đổi nghiệp vụ: Siết quyền delete() của Seller khi phiên đã RUNNING",
    member: "tan", part: "p3", mandatory: true, priority: "A", category: "change", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["Requirement Change", "RBAC Policy"],
    btlLink: "Hiện tại `AuctionManager.delete()` cho Seller xóa cả phiên `RUNNING` miễn chưa có bid. Giảng viên yêu cầu siết chặt: phiên đã `RUNNING` thì Seller không được tự ý rút bài!",
    relatedClass: "AuctionManager", relatedMethod: "delete(User, String)", sourcePath: "src/Server/service/AuctionManager.java", slide: 12,
    description: "Viết `canDeleteStrict(String actorId, String role, String sellerId, String status, boolean hasBids)` theo quy tắc mới:\n- Không ai được xóa phiên `PAID`.\n- Nếu `role` là `ADMIN`: xóa được nếu `!hasBids || \"CANCELED\".equals(status)`.\n- Nếu `role` là `SELLER`: chỉ xóa được phiên của CHÍNH MÌNH (`actorId.equals(sellerId)`), không có bid (`!hasBids`) VÀ trạng thái chỉ thuộc `{PENDING, OPEN, CANCELED}` (CẤM xóa `RUNNING`, `PAUSED`, `FINISHED`, `PAID`).\n- `BIDDER` không bao giờ được xóa.",
    contract: "public static boolean canDeleteStrict(String actorId, String role, String sellerId, String status, boolean hasBids)",
    constraints: ["Trả true/false (không ném ngoại lệ)"],
    examples: [{ input: "seller1, SELLER, seller1, RUNNING, false", output: "false (quy tắc mới chặn!)" }],
    starterCode: `public class Solution {
    public static boolean canDeleteStrict(String actorId, String role, String sellerId, String status, boolean hasBids) {
        // TODO
        return false;
    }
}`,
    referenceCode: `public class Solution {
    public static boolean canDeleteStrict(String actorId, String role, String sellerId, String status, boolean hasBids) {
        if ("PAID".equals(status)) return false;
        if ("ADMIN".equals(role)) {
            return !hasBids || "CANCELED".equals(status);
        }
        if ("SELLER".equals(role)) {
            if (actorId == null || !actorId.equals(sellerId)) return false;
            boolean allowedStatus = "PENDING".equals(status) || "OPEN".equals(status) || "CANCELED".equals(status);
            return allowedStatus && (!hasBids || "CANCELED".equals(status));
        }
        return false;
    }
}`,
    wrongCode: `public class Solution {
    public static boolean canDeleteStrict(String actorId, String role, String sellerId, String status, boolean hasBids) {
        return !hasBids && !"PAID".equals(status);
    }
}`,
    hints: [
      "Tách 3 nhánh vai trò rõ ràng: `ADMIN`, `SELLER`, còn lại (`BIDDER`) trả `false`.",
      "Kiểm tra `actorId.equals(sellerId)` cho nhánh `SELLER` và chỉ cho phép trạng thái thuộc `{PENDING, OPEN, CANCELED}`.",
      "Với `CANCELED`, tiền ký quỹ đã nhả hết nên kể cả `hasBids == true` vẫn xóa được; còn `PENDING`/`OPEN` đòi hỏi `!hasBids`."
    ],
    guided: {
      prereq: "Ma trận phân quyền RBAC giữa ADMIN, SELLER và BIDDER theo trạng thái phiên.",
      pseudocode: "PAID -> false\nADMIN -> !hasBids || CANCELED\nSELLER -> own && status in {PENDING,OPEN,CANCELED} && (!hasBids || CANCELED)\nelse -> false",
      lineNotes: ["Phiên đã `CANCELED` thì tiền ký quỹ đã được giải phóng hoàn toàn nên xóa kèm audit log an toàn."]
    },
    tests: [
      tc("Seller KHÔNG còn xóa được phiên RUNNING dù chưa có bid", "SELLER own RUNNING no bids", "false", `assertFalse(Solution.canDeleteStrict("s1", "SELLER", "s1", "RUNNING", false), "running blocked");`),
      tc("Seller xóa được PENDING và OPEN của mình khi chưa có bid", "PENDING / OPEN", "true", `assertTrue(Solution.canDeleteStrict("s1", "SELLER", "s1", "PENDING", false), "pending ok"); assertTrue(Solution.canDeleteStrict("s1", "SELLER", "s1", "OPEN", false), "open ok");`),
      tc("Seller KHÔNG xóa được phiên của Seller khác", "other seller", "false", `assertFalse(Solution.canDeleteStrict("s2", "SELLER", "s1", "OPEN", false), "not owner");`),
      tc("Admin xóa được phiên RUNNING chưa có bid và CANCELED đã có bid", "ADMIN privileges", "true", `assertTrue(Solution.canDeleteStrict("adm", "ADMIN", "s1", "RUNNING", false), "admin running no bid"); assertTrue(Solution.canDeleteStrict("adm", "ADMIN", "s1", "CANCELED", true), "admin canceled");`),
      tc("Admin cũng KHÔNG xóa được phiên PAID hoặc RUNNING đã có bid", "ADMIN blocked", "false", `assertFalse(Solution.canDeleteStrict("adm", "ADMIN", "s1", "PAID", true), "paid"); assertFalse(Solution.canDeleteStrict("adm", "ADMIN", "s1", "RUNNING", true), "running with bids");`, true, "trap"),
      tc("Bidder không bao giờ xóa được; Seller không xóa PAUSED/FINISHED", "BIDDER & PAUSED", "false", `assertFalse(Solution.canDeleteStrict("b1", "BIDDER", "b1", "OPEN", false), "bidder"); assertFalse(Solution.canDeleteStrict("s1", "SELLER", "s1", "PAUSED", false), "paused"); assertFalse(Solution.canDeleteStrict("s1", "SELLER", "s1", "FINISHED", false), "finished");`, true)
    ],
    stepExplanation: ["Thu hẹp tập trạng thái được phép xóa của Seller xuống `{PENDING, OPEN, CANCELED}` trong khi bảo toàn chốt chặn `PAID` và `hasBids`."],
    commonMistakes: ["Quên kiểm `actorId.equals(sellerId)` khiến Seller A xóa được phiên của Seller B!"],
    followUp: ["Tại sao trong `AuctionManager.delete()` phải gọi `store.removeWithAudit(...)` trong 1 SQLite transaction thay vì gọi `addAudit` rồi mới `remove` riêng lẻ?"]
  }),

  // ==================== 2 DEFENSE PRACTICAL EXAMS (BẮT BUỘC) ====================
  makeProblem({
    id: "P3-25", title: "[Đề thi thực hành #1 — Tân] MiniAuctionEngine đa luồng + Proxy + Escrow + Anti-sniping",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "exam", difficulty: "Khó", targetMinutes: 28,
    topics: ["Defense Exam", "AuctionManager", "Concurrency", "Escrow", "Proxy Bidding", "Anti-sniping"],
    btlLink: "Bài thi tổng hợp toàn bộ lõi P3 mà giảng viên có thể yêu cầu Tân tự cài đặt và giải thích luồng chạy thực tế.",
    relatedClass: "AuctionManager", relatedMethod: "bid() / autoBid() / resolve() / tick() / held()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Xây dựng hoàn chỉnh lớp `MiniAuctionEngine` (an toàn đa luồng với `synchronized`) tích hợp đủ 5 cơ chế cốt lõi P3:\n- `deposit(String user, long amount)`: cộng số dư cho `user` (amount > 0).\n- `createLot(String id, long opening, long start, long end, long now)`: tạo phiên (`start > now` -> `OPEN`, ngược lại `RUNNING`).\n- `tick(long now)`: chuyển trạng thái các phiên `OPEN`/`RUNNING` đã đến hạn; phiên sang `FINISHED` bị xóa hết `rules`.\n- `held(String user, String exceptLot)`: tính tổng tiền giữ ký quỹ đúng luật 8SYSTEM (`RUNNING`/`FINISHED`, `max(leading, activeRuleMax)`).\n- `bid(String user, String lotId, long amount, long now)`: gọi `tick(now)`, kiểm `RUNNING`, `amount > price`, `!user.equals(leader)`, `amount <= balance - held(user, lotId)`, thêm bid thủ công rồi chạy `resolve(lot, now, oldSize)` (kèm Anti-sniping +60s khi `end - now <= 10_000` và có bid mới!).\n- `autoBid(String user, String lotId, long max, long inc, long now)`: gọi `tick(now)`, kiểm `RUNNING`, `max > price`, `inc > 0`, `max <= balance - held(user, lotId)`, cập nhật rule với `order = maxPriority + 1`, rồi chạy `resolve`.\n- `summary(String lotId, long now)`: gọi `tick(now)`, trả `\"<status>|<leader_or_NONE>|<price>|<end>|<bidCount>\"`.",
    contract: "MiniAuctionEngine: deposit, createLot, tick, held, bid, autoBid, summary",
    constraints: ["Mọi lỗi nghiệp vụ ném IllegalArgumentException", "Phải chạy an toàn dưới kiểm thử đa luồng 16 thread"],
    examples: [{ input: "an nạp 1000, tạo L1(100, 0, 50_000), autoBid(an,L1,500,20,1000)", output: "\"RUNNING|an|120|50000|1\"" }],
    starterCode: `import java.util.*;

public class Solution {
    public static class MiniAuctionEngine {
        public synchronized void deposit(String user, long amount) {
            // TODO
        }
        public synchronized void createLot(String id, long opening, long start, long end, long now) {
            // TODO
        }
        public synchronized void tick(long now) {
            // TODO
        }
        public synchronized long held(String user, String exceptLot) {
            // TODO
            return 0;
        }
        public synchronized void bid(String user, String lotId, long amount, long now) {
            // TODO
        }
        public synchronized void autoBid(String user, String lotId, long max, long inc, long now) {
            // TODO
        }
        public synchronized String summary(String lotId, long now) {
            // TODO
            return "";
        }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static class MiniAuctionEngine {
        private record Bid(String bidder, long amount, long time, boolean auto) {}
        private record Rule(String bidder, long maximum, long increment, long priority) {}
        private static final class Lot {
            final String id;
            final long opening, start;
            long end;
            String status;
            final List<Bid> bids = new ArrayList<>();
            final List<Rule> rules = new ArrayList<>();
            Lot(String id, long opening, long start, long end, String status) {
                this.id = id; this.opening = opening; this.start = start; this.end = end; this.status = status;
            }
            long price() { return bids.isEmpty() ? opening : bids.get(bids.size() - 1).amount(); }
            String leader() { return bids.isEmpty() ? null : bids.get(bids.size() - 1).bidder(); }
        }

        private final Map<String, Long> balances = new HashMap<>();
        private final Map<String, Lot> lots = new LinkedHashMap<>();

        public synchronized void deposit(String user, long amount) {
            if (amount <= 0) throw new IllegalArgumentException("Số tiền phải dương.");
            balances.put(user, balances.getOrDefault(user, 0L) + amount);
        }

        public synchronized void createLot(String id, long opening, long start, long end, long now) {
            if (opening <= 0 || end <= Math.max(now, start)) throw new IllegalArgumentException("Thông số phiên không hợp lệ.");
            String st = start > now ? "OPEN" : "RUNNING";
            lots.put(id, new Lot(id, opening, start, end, st));
        }

        public synchronized void tick(long now) {
            for (Lot lot : lots.values()) {
                if ("OPEN".equals(lot.status)) {
                    if (now >= lot.end) { lot.status = "FINISHED"; lot.rules.clear(); }
                    else if (now >= lot.start) { lot.status = "RUNNING"; }
                } else if ("RUNNING".equals(lot.status) && now >= lot.end) {
                    lot.status = "FINISHED";
                    lot.rules.clear();
                }
            }
        }

        private long reservation(Lot lot, String user) {
            if (!"RUNNING".equals(lot.status) && !"FINISHED".equals(lot.status)) return 0;
            long leading = user.equals(lot.leader()) ? lot.price() : 0;
            if ("FINISHED".equals(lot.status)) return leading;
            long maxRule = lot.rules.stream()
                    .filter(r -> r.bidder().equals(user) && r.maximum() > lot.price())
                    .mapToLong(Rule::maximum).max().orElse(0);
            return Math.max(leading, maxRule);
        }

        public synchronized long held(String user, String exceptLot) {
            long total = 0;
            for (Lot lot : lots.values()) {
                if (!lot.id.equals(exceptLot)) total = Math.addExact(total, reservation(lot, user));
            }
            return total;
        }

        private Lot requireRunning(String lotId, long now) {
            tick(now);
            Lot lot = lots.get(lotId);
            if (lot == null) throw new IllegalArgumentException("Không tìm thấy phiên.");
            if (!"RUNNING".equals(lot.status)) throw new IllegalArgumentException("Phiên chưa mở hoặc đã kết thúc.");
            return lot;
        }

        private void resolve(Lot lot, long now, int oldSize) {
            var q = new PriorityQueue<>(Comparator.comparingLong(Rule::maximum).reversed().thenComparingLong(Rule::priority));
            q.addAll(lot.rules);
            Rule first = q.poll();
            if (first != null && first.maximum() > lot.price()) {
                long rival = q.isEmpty() ? 0 : q.peek().maximum();
                long target = lot.price();
                if (!first.bidder().equals(lot.leader()) || rival >= target) {
                    target = Math.min(first.maximum(), Math.max(target, rival) + first.increment());
                }
                if (target > lot.price()) {
                    lot.bids.add(new Bid(first.bidder(), target, now, true));
                }
            }
            if (lot.bids.size() > oldSize && lot.end - now <= 10_000L) {
                lot.end += 60_000L;
            }
        }

        public synchronized void bid(String user, String lotId, long amount, long now) {
            Lot lot = requireRunning(lotId, now);
            if (amount <= lot.price()) throw new IllegalArgumentException("Giá phải lớn hơn hiện tại.");
            if (user.equals(lot.leader())) throw new IllegalArgumentException("Bạn đang dẫn đầu.");
            long usable = balances.getOrDefault(user, 0L) - held(user, lotId);
            if (amount > usable) throw new IllegalArgumentException("Số dư khả dụng không đủ.");
            int oldSize = lot.bids.size();
            lot.bids.add(new Bid(user, amount, now, false));
            resolve(lot, now, oldSize);
        }

        public synchronized void autoBid(String user, String lotId, long max, long inc, long now) {
            Lot lot = requireRunning(lotId, now);
            if (max <= lot.price() || inc <= 0) throw new IllegalArgumentException("Trần/bước giá không hợp lệ.");
            long usable = balances.getOrDefault(user, 0L) - held(user, lotId);
            if (max > usable) throw new IllegalArgumentException("Số dư khả dụng không đủ.");
            long order = lot.rules.stream().mapToLong(Rule::priority).max().orElse(0) + 1;
            lot.rules.removeIf(r -> r.bidder().equals(user));
            lot.rules.add(new Rule(user, max, inc, order));
            resolve(lot, now, lot.bids.size());
        }

        public synchronized String summary(String lotId, long now) {
            tick(now);
            Lot lot = lots.get(lotId);
            if (lot == null) throw new IllegalArgumentException("Không tìm thấy phiên.");
            return lot.status + "|" + (lot.leader() == null ? "NONE" : lot.leader()) + "|" + lot.price() + "|" + lot.end + "|" + lot.bids.size();
        }
    }
}`,
    wrongCode: `public class Solution {
    public static class MiniAuctionEngine {
        public void deposit(String u, long a) {}
        public void createLot(String id, long o, long s, long e, long n) {}
        public void tick(long n) {}
        public long held(String u, String ex) { return 0; }
        public void bid(String u, String id, long a, long n) {}
        public void autoBid(String u, String id, long m, long i, long n) {}
        public String summary(String id, long n) { return "RUNNING|NONE|0|0|0"; }
    }
}`,
    hints: [
      "Mọi phương thức public đều đánh dấu `synchronized` để bảo vệ cả `balances`, `lots`, `bids`, `rules`.",
      "Nhớ ghi lại `int oldSize = lot.bids.size()` TRƯỚC khi thêm manual bid trong `bid()` để Anti-sniping biết có bid mới!",
      "Khi `tick(now)` chuyển phiên sang `FINISHED`, nhớ gọi `lot.rules.clear()` để giải phóng tiền giữ của các rule không thắng."
    ],
    guided: {
      prereq: "Tổng hợp toàn bộ kiến trúc lõi `AuctionManager` + `AuctionStore.reservation/held`.",
      pseudocode: "deposit -> createLot -> tick -> held(exceptLot) -> bid/autoBid -> resolve(PriorityQueue + Anti-sniping)",
      lineNotes: ["Đây chính là bản mô phỏng sống hoàn chỉnh nhất của phần P3 trong 1 file duy nhất!"]
    },
    tests: [
      tc("Kịch bản cơ bản: mở phiên OPEN -> tick sang RUNNING -> bid", "OPEN->RUNNING->bid", "RUNNING|an|150|50000|1", `var e = new Solution.MiniAuctionEngine(); e.deposit("an", 1000); e.createLot("L1", 100, 10_000, 50_000, 0); assertEq("OPEN|NONE|100|50000|0", e.summary("L1", 5_000)); assertThrowsMsg(() -> e.bid("an", "L1", 150, 5_000), "chưa mở"); e.bid("an", "L1", 150, 10_000); assertEq("RUNNING|an|150|50000|1", e.summary("L1", 10_000));`),
      tc("Proxy vs Proxy + Escrow khóa đúng số dư", "an 500 vs binh 300", "an thắng 320, held(an)=500, held(binh)=0", `var e = new Solution.MiniAuctionEngine(); e.deposit("an", 1000); e.deposit("binh", 1000); e.createLot("L1", 100, 0, 50_000, 0); e.autoBid("an", "L1", 500, 20, 1000); e.autoBid("binh", "L1", 300, 10, 2000); assertEq("RUNNING|an|320|50000|2", e.summary("L1", 2000)); assertEq(500L, e.held("an", null)); assertEq(0L, e.held("binh", null));`),
      tc("Chống double-spending trên 2 phiên song song", "bal=700, L1 giữ 500, L2 đặt 201 bị chặn, 200 OK", "201 throws, 200 OK", `var e = new Solution.MiniAuctionEngine(); e.deposit("an", 700); e.createLot("L1", 100, 0, 50_000, 0); e.createLot("L2", 100, 0, 50_000, 0); e.autoBid("an", "L1", 500, 20, 1000); assertThrowsMsg(() -> e.bid("an", "L2", 201, 1500), "khả dụng"); e.bid("an", "L2", 200, 1500); assertEq("RUNNING|an|200|50000|1", e.summary("L2", 1500));`),
      tc("Anti-sniping +60s ở 5 giây cuối và kết thúc sau tick", "bid at 45s -> end=110s -> tick 110s FINISHED", "FINISHED, held=price", `var e = new Solution.MiniAuctionEngine(); e.deposit("an", 1000); e.createLot("L1", 100, 0, 50_000, 0); e.autoBid("an", "L1", 500, 20, 45_000); assertEq("RUNNING|an|120|110000|1", e.summary("L1", 46_000)); assertEq("FINISHED|an|120|110000|1", e.summary("L1", 110_000)); assertEq(120L, e.held("an", null));`),
      tc("Cấm tự đặt giá thủ công khi đang dẫn đầu nhưng cho nâng trần auto", "leader guard", "bid throws, auto ok", `var e = new Solution.MiniAuctionEngine(); e.deposit("an", 1000); e.createLot("L1", 100, 0, 50_000, 0); e.bid("an", "L1", 200, 1000); assertThrowsMsg(() -> e.bid("an", "L1", 300, 2000), "dẫn đầu"); e.autoBid("an", "L1", 800, 50, 2000); assertEq("RUNNING|an|200|50000|1", e.summary("L1", 2000));`, true),
      tc("Manual bid kích hoạt proxy phản công ngay", "binh manual 250 -> an auto 270", "RUNNING|an|270|50000|3", `var e = new Solution.MiniAuctionEngine(); e.deposit("an", 1000); e.deposit("binh", 1000); e.createLot("L1", 100, 0, 50_000, 0); e.autoBid("an", "L1", 500, 20, 1000); e.bid("binh", "L1", 250, 2000); assertEq("RUNNING|an|270|50000|3", e.summary("L1", 2000));`, true),
      tc("Hòa trần 2 người -> người đặt trước thắng", "tie max 500", "an @ 500", `var e = new Solution.MiniAuctionEngine(); e.deposit("an", 1000); e.deposit("binh", 1000); e.createLot("L1", 100, 0, 50_000, 0); e.autoBid("an", "L1", 500, 20, 1000); e.autoBid("binh", "L1", 500, 20, 2000); assertEq("RUNNING|an|500|50000|2", e.summary("L1", 2000));`, true, "trap"),
      tc("Đa luồng 16 thread tranh đặt cùng mức giá 500 -> đúng 1 người thắng", "16 threads", "bidCount==1", `var e = new Solution.MiniAuctionEngine(); e.createLot("L1", 100, 0, 50_000, 0); var latch = new CountDownLatch(1); var ok = new AtomicInteger(); List<Thread> ts = new ArrayList<>(); for (int i = 0; i < 16; i++) { final String u = "u" + i; e.deposit(u, 1000); Thread t = new Thread(() -> { try { latch.await(); e.bid(u, "L1", 500, 1000); ok.incrementAndGet(); } catch (Exception ignored) {} }); ts.add(t); t.start(); } latch.countDown(); for (Thread t : ts) t.join(); assertEq(1, ok.get()); assertTrue(e.summary("L1", 1000).endsWith("|500|50000|1"), "only 1 bid");`, true, "stress"),
      tc("Phiên hết hạn không cho bid hoặc autoBid nữa", "after end", "throws", `var e = new Solution.MiniAuctionEngine(); e.deposit("an", 1000); e.createLot("L1", 100, 0, 50_000, 0); assertThrowsMsg(() -> e.bid("an", "L1", 200, 50_000), "kết thúc"); assertThrowsMsg(() -> e.autoBid("an", "L1", 500, 10, 50_000), "kết thúc");`, true, "edge"),
      tc("Nâng trần trên L1 chỉ cần đủ số dư sau khi loại trừ L1", "bal=500, L1=300 -> nâng L1 lên 500 OK", "OK", `var e = new Solution.MiniAuctionEngine(); e.deposit("an", 500); e.createLot("L1", 100, 0, 50_000, 0); e.autoBid("an", "L1", 300, 20, 1000); e.autoBid("an", "L1", 500, 20, 2000); assertEq(500L, e.held("an", null));`, true, "trap")
    ],
    stepExplanation: ["Kết nối trọn vẹn `tick`, `held`, `bid`, `autoBid`, `resolve` và `synchronized` trong 1 engine nhất quán."],
    commonMistakes: ["Trong test 3 chú ý: `bal=600, held(L1)=500 -> usable cho L2 là 100`, nên `bid(L2, 101)` cũng phải bị chặn!"],
    followUp: ["Trong 8SYSTEM thật, nếu Server bị tắt đột ngột giữa phiên đấu giá, làm sao `AuctionManager` khôi phục lại toàn bộ `rules` và `held` khi khởi động lại?"]
  }),

  makeProblem({
    id: "P3-26", title: "[Đề thi thực hành #2 — Tân Mở rộng] Security Suite: OTP + Updater SHA-256 + Chat Policy",
    member: "tan", part: "p3", mandatory: true, priority: "S", category: "exam", difficulty: "Khó", targetMinutes: 25,
    topics: ["Defense Exam", "Email OTP", "SHA-256 Integrity", "Updater", "Chat Guard"],
    btlLink: "Bài thi tổng hợp toàn bộ phần Mở rộng của Tân: OTP Email, kiểm tra toàn vẹn bản cập nhật SHA-256 và quy tắc phòng chat phiên đấu.",
    relatedClass: "EmailOtpService & UpdateChecker & AuctionServer", relatedMethod: "verifyOrThrow() / downloadAndVerify() / sendChat", sourcePath: "src/Server/service/EmailOtpService.java", slide: 13,
    description: "Xây dựng lớp `SecuritySuite` gồm 3 module thực chiến:\n1) **OTP**: `issueOtp(email, code, nowSec)` (TTL 300s, cooldown 60s, max 5/h, lưu SHA-256 `email:code`) và `consumeOtp(email, code, nowSec)` (xác minh `MessageDigest.isEqual`, max 5 lần sai, single-use).\n2) **Updater Integrity**: `verifyPackage(String currentVer, String remoteVer, String url, byte[] payload, String expectedSha256Hex)`:\n   - Chỉ trả `true` khi `remoteVer` mới hơn `currentVer` (theo SemVer số học), `url` bắt đầu bằng `\"https://github.com/ronaldobp223/8System-Website/releases/download/\"` và kết thúc `\".exe\"`, và `SHA-256(payload)` khớp `expectedSha256Hex` (dùng `MessageDigest.isEqual`, không phân biệt hoa/thường hex).\n3) **Chat Sanitizer**: `sanitizeChat(String status, boolean allowedParticipant, String raw)` — chỉ cho phép khi `RUNNING` & `allowedParticipant`, strip khoảng trắng, dài `1..400`, cấm ký tự điều khiển ISO trừ `\\n`.",
    contract: "SecuritySuite: issueOtp, consumeOtp, verifyPackage, sanitizeChat",
    constraints: ["Mọi lỗi kiểm tra OTP và Chat ném IllegalArgumentException", "verifyPackage trả false nếu bất kỳ điều kiện bảo mật nào không đạt"],
    examples: [{ input: "verifyPackage(\"1.3.3\", \"1.10.0\", allowedUrl, bytes, sha256(bytes))", output: "true" }],
    starterCode: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public class Solution {
    public static class SecuritySuite {
        public static final String ALLOWED_PREFIX = "https://github.com/ronaldobp223/8System-Website/releases/download/";

        public synchronized void issueOtp(String email, String code, long nowSec) {
            // TODO
        }
        public synchronized void consumeOtp(String email, String code, long nowSec) {
            // TODO
        }
        public static boolean verifyPackage(String currentVer, String remoteVer, String url, byte[] payload, String expectedSha256Hex) {
            // TODO
            return false;
        }
        public static String sanitizeChat(String status, boolean allowedParticipant, String raw) {
            // TODO
            return "";
        }
    }
}`,
    referenceCode: String.raw`import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public class Solution {
    public static class SecuritySuite {
        public static final String ALLOWED_PREFIX = "https://github.com/ronaldobp223/8System-Website/releases/download/";
        private record Otp(String hash, long exp, int fails) {}
        private record Rate(long winStart, int count, long last) {}
        private final Map<String, Otp> otps = new HashMap<>();
        private final Map<String, Rate> rates = new HashMap<>();

        private static String sha256Hex(byte[] data) {
            try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data)); }
            catch (Exception e) { throw new IllegalStateException(e); }
        }
        private static String normEmail(String e) {
            if (e == null || !e.trim().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) throw new IllegalArgumentException("Email sai.");
            return e.trim().toLowerCase(Locale.ROOT);
        }

        public synchronized void issueOtp(String email, String code, long nowSec) {
            String em = normEmail(email);
            if (code == null || !code.matches("\\d{6}")) throw new IllegalArgumentException("OTP 6 số.");
            Rate r = rates.computeIfAbsent(em, k -> new Rate(nowSec, 0, Long.MIN_VALUE / 2));
            if (nowSec - r.winStart >= 3600) r = new Rate(nowSec, 0, r.last);
            if (nowSec - r.last < 60) throw new IllegalArgumentException("Chờ cooldown 60s.");
            if (r.count >= 5) throw new IllegalArgumentException("Vượt 5 lần/giờ.");
            otps.put(em, new Otp(sha256Hex((em + ":" + code).getBytes(StandardCharsets.UTF_8)), nowSec + 300, 0));
            rates.put(em, new Rate(r.winStart, r.count + 1, nowSec));
        }

        public synchronized void consumeOtp(String email, String code, long nowSec) {
            String em = normEmail(email);
            String c = code == null ? "" : code.trim();
            if (!c.matches("\\d{6}")) throw new IllegalArgumentException("OTP 6 số.");
            Otp o = otps.get(em);
            if (o == null) throw new IllegalArgumentException("Không có OTP.");
            if (nowSec > o.exp) { otps.remove(em); throw new IllegalArgumentException("OTP hết hạn."); }
            if (o.fails >= 5) { otps.remove(em); throw new IllegalArgumentException("Sai quá 5 lần."); }
            String h = sha256Hex((em + ":" + c).getBytes(StandardCharsets.UTF_8));
            if (!MessageDigest.isEqual(h.getBytes(StandardCharsets.US_ASCII), o.hash.getBytes(StandardCharsets.US_ASCII))) {
                otps.put(em, new Otp(o.hash, o.exp, o.fails + 1));
                throw new IllegalArgumentException("OTP sai.");
            }
            otps.remove(em);
        }

        private static boolean isNewer(String remote, String current) {
            if (remote == null || current == null || !remote.matches("\\d+\\.\\d+\\.\\d+") || !current.matches("\\d+\\.\\d+\\.\\d+")) return false;
            String[] r = remote.split("\\."), c = current.split("\\.");
            for (int i = 0; i < 3; i++) {
                int rv = Integer.parseInt(r[i]), cv = Integer.parseInt(c[i]);
                if (rv != cv) return rv > cv;
            }
            return false;
        }

        public static boolean verifyPackage(String currentVer, String remoteVer, String url, byte[] payload, String expectedSha256Hex) {
            if (url == null || payload == null || expectedSha256Hex == null) return false;
            if (!isNewer(remoteVer, currentVer)) return false;
            if (!url.startsWith(ALLOWED_PREFIX) || !url.endsWith(".exe")) return false;
            String exp = expectedSha256Hex.trim().toLowerCase(Locale.ROOT);
            if (!exp.matches("[0-9a-f]{64}")) return false;
            String actual = sha256Hex(payload);
            return MessageDigest.isEqual(actual.getBytes(StandardCharsets.US_ASCII), exp.getBytes(StandardCharsets.US_ASCII));
        }

        public static String sanitizeChat(String status, boolean allowedParticipant, String raw) {
            if (!"RUNNING".equals(status)) throw new IllegalArgumentException("Phòng chat đã khóa.");
            if (!allowedParticipant) throw new IllegalArgumentException("Không có quyền chat.");
            if (raw == null) throw new IllegalArgumentException("Tin nhắn rỗng.");
            String s = raw.strip();
            if (s.isEmpty() || s.length() > 400 || s.chars().anyMatch(ch -> Character.isISOControl(ch) && ch != '\n')) {
                throw new IllegalArgumentException("Tin nhắn không hợp lệ.");
            }
            return s;
        }
    }
}`,
    wrongCode: `public class Solution {
    public static class SecuritySuite {
        public static final String ALLOWED_PREFIX = "https://github.com/ronaldobp223/8System-Website/releases/download/";
        public void issueOtp(String e, String c, long n) {}
        public void consumeOtp(String e, String c, long n) {}
        public static boolean verifyPackage(String c, String r, String u, byte[] p, String s) { return true; }
        public static String sanitizeChat(String s, boolean a, String r) { return r; }
    }
}`,
    hints: [
      "Tách hàm tiện ích `sha256Hex(byte[])` dùng chung cho cả OTP lẫn Updater!",
      "Trong `verifyPackage`: kiểm tra đủ 4 lớp: SemVer `isNewer`, `url.startsWith(ALLOWED_PREFIX) && url.endsWith(\".exe\")`, regex 64 hex, và `MessageDigest.isEqual` trên SHA-256 thực tế của `payload`.",
      "Trong `consumeOtp`: nhớ xóa OTP khi hết hạn, quá 5 lần sai, và ngay sau khi dùng thành công."
    ],
    guided: {
      prereq: "Chuỗi bảo mật đầu-cuối của các tính năng mở rộng 8SYSTEM (xác thực đăng ký -> bảo vệ cập nhật -> lọc tin nhắn).",
      pseudocode: "OTP(hash+rate+TTL+single-use) + Updater(SemVer+Prefix+SHA256) + Chat(RUNNING+auth+1..400+noISO)",
      lineNotes: ["Sẵn sàng demo cho giảng viên thấy bộ cài Windows `.exe` không bị cài mã độc nhờ đối chiếu SHA-256 thật!"]
    },
    tests: [
      tc("OTP hợp lệ & single-use", "issue -> consume -> replay fail", "OK / throws", `var s = new Solution.SecuritySuite(); s.issueOtp("tan@uet.vn", "901234", 100); s.consumeOtp("TAN@uet.vn", "901234", 250); assertThrowsMsg(() -> s.consumeOtp("tan@uet.vn", "901234", 260), "Không có");`),
      tc("OTP cooldown + hết hạn + sai 5 lần", "all OTP guards", "throws", `var s = new Solution.SecuritySuite(); s.issueOtp("a@b.vn", "111111", 100); assertThrowsMsg(() -> s.issueOtp("a@b.vn", "222222", 130), "cooldown"); assertThrowsMsg(() -> s.consumeOtp("a@b.vn", "111111", 401), "hết hạn"); s.issueOtp("a@b.vn", "333333", 500); for (int i = 0; i < 5; i++) { final int k = i; assertThrowsMsg(() -> s.consumeOtp("a@b.vn", "000000", 510 + k), "sai"); } assertThrowsMsg(() -> s.consumeOtp("a@b.vn", "333333", 520), "5 lần");`),
      tc("verifyPackage khớp SHA-256 thật với 1.10.0 > 1.3.3", "real SHA-256 match", "true", `byte[] bin = "8SYSTEM-INSTALLER-V1.10".getBytes(StandardCharsets.UTF_8); String hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bin)); assertTrue(Solution.SecuritySuite.verifyPackage("1.3.3", "1.10.0", Solution.SecuritySuite.ALLOWED_PREFIX + "v1.10.0/8System.exe", bin, hash.toUpperCase()), "valid pkg");`),
      tc("verifyPackage phát hiện sửa đổi chỉ 1 bit trong payload!", "tampered 1 byte", "false", `byte[] bin = "8SYSTEM-INSTALLER-V1.10".getBytes(StandardCharsets.UTF_8); String hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bin)); byte[] tampered = "8SYSTEM-INSTALLER-V1.11".getBytes(StandardCharsets.UTF_8); assertFalse(Solution.SecuritySuite.verifyPackage("1.3.3", "1.10.0", Solution.SecuritySuite.ALLOWED_PREFIX + "v1.10.0/8System.exe", tampered, hash), "tampered");`, false, "trap"),
      tc("verifyPackage chặn nguồn lạ & phiên bản cũ", "bad url & old ver", "false", `byte[] bin = "x".getBytes(StandardCharsets.UTF_8); String hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bin)); assertFalse(Solution.SecuritySuite.verifyPackage("1.3.3", "1.3.3", Solution.SecuritySuite.ALLOWED_PREFIX + "a.exe", bin, hash), "same ver"); assertFalse(Solution.SecuritySuite.verifyPackage("1.3.3", "1.4.0", "https://evil.com/a.exe", bin, hash), "evil url");`, true),
      tc("sanitizeChat hợp lệ và chặn vi phạm", "chat policy", "stripped / throws", `assertEq("Chào bạn\\nOK", Solution.SecuritySuite.sanitizeChat("RUNNING", true, " Chào bạn\\nOK ")); assertThrowsMsg(() -> Solution.SecuritySuite.sanitizeChat("FINISHED", true, "Hi"), "khóa"); assertThrowsMsg(() -> Solution.SecuritySuite.sanitizeChat("RUNNING", false, "Hi"), "quyền"); assertThrowsMsg(() -> Solution.SecuritySuite.sanitizeChat("RUNNING", true, "abc\\rdef"), "không hợp lệ");`, true),
      tc("OTP rate limit 5/giờ", "5 sends then 6th blocked", "throws", `var s = new Solution.SecuritySuite(); for (int i = 0; i < 5; i++) s.issueOtp("z@b.vn", "12345" + i, 100 + i * 65L); assertThrowsMsg(() -> s.issueOtp("z@b.vn", "999999", 500), "5 lần");`, true),
      tc("verifyPackage chặn tệp không phải .exe", "zip instead of exe", "false", `byte[] bin = "x".getBytes(StandardCharsets.UTF_8); String hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bin)); assertFalse(Solution.SecuritySuite.verifyPackage("1.0.0", "2.0.0", Solution.SecuritySuite.ALLOWED_PREFIX + "v2/app.zip", bin, hash), "zip blocked");`, true, "edge")
    ],
    stepExplanation: ["Kết hợp mã hóa SHA-256, so sánh constant-time `MessageDigest.isEqual`, giới hạn tần suất và lọc dữ liệu đầu vào."],
    commonMistakes: ["So sánh SHA-256 bằng `==` hoặc quên chuyển `expectedSha256Hex` về chữ thường trước khi so sánh."],
    followUp: ["Tại sao so sánh chữ ký/hash dùng `MessageDigest.isEqual` thay vì `String.equals`?"]
  }),

  // ==================== 5 BACKUP (DỰ PHÒNG) ====================
  makeProblem({
    id: "P3-27", title: "[Dự phòng] Mô phỏng tick() hàng loạt & tính cột chỉ mục next_change",
    member: "tan", part: "p3", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["Index next_change", "Batch Tick"],
    btlLink: "AuctionStore.save() chỉ gán `next_change` cho OPEN (`start`) và RUNNING (`end`), còn lại là `null` để truy vấn `WHERE next_change <= ?` đạt O(log N).",
    relatedClass: "AuctionManager & AuctionStore", relatedMethod: "tick() / save()", sourcePath: "src/Server/repository/AuctionStore.java", slide: 11,
    description: "Viết `computeNextChange(String status, long start, long end)` trả `Long` (`start` cho `OPEN`, `end` cho `RUNNING`, `null` cho tất cả trạng thái khác) và `countDue(List<LotMeta> lots, long now)` đếm số phiên có `next_change != null && next_change <= now`.",
    contract: "computeNextChange(status, start, end) -> Long & countDue(lots, now) -> int",
    constraints: ["PAUSED, PENDING, FINISHED, PAID, CANCELED trả null"],
    examples: [{ input: "computeNextChange(\"OPEN\", 1000, 5000)", output: "1000L" }],
    starterCode: `import java.util.*;

public class Solution {
    public record LotMeta(String status, long start, long end) {}
    public static Long computeNextChange(String status, long start, long end) { return null; }
    public static int countDue(List<LotMeta> lots, long now) { return 0; }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record LotMeta(String status, long start, long end) {}
    public static Long computeNextChange(String status, long start, long end) {
        if ("OPEN".equals(status)) return start;
        if ("RUNNING".equals(status)) return end;
        return null;
    }
    public static int countDue(List<LotMeta> lots, long now) {
        int c = 0;
        for (var l : lots) {
            Long nc = computeNextChange(l.status(), l.start(), l.end());
            if (nc != null && nc <= now) c++;
        }
        return c;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record LotMeta(String status, long start, long end) {}
    public static Long computeNextChange(String status, long start, long end) { return end; }
    public static int countDue(List<LotMeta> lots, long now) { return lots.size(); }
}`,
    hints: [
      "Dùng `Math.max(1, ...)` hoặc `computeNextChange` trả `null` cho mọi trạng thái không thuộc `OPEN`/`RUNNING`.",
      "Xem `AuctionStore.java` dòng 256–260: `OPEN -> start`, `RUNNING -> end`, `default -> null`.",
      "Trong `countDue`, kiểm `nc != null && nc <= now` rồi tăng biến đếm."
    ],
    guided: { prereq: "Chỉ mục `CREATE INDEX due ON lot(next_change)` giúp tick() 250ms không phải full-table scan.", pseudocode: "switch(status): OPEN->start, RUNNING->end, else->null", lineNotes: ["Các phiên đã xong có `next_change = NULL` nên hoàn toàn nằm ngoài truy vấn `<= now`."] },
    tests: [
      tc("OPEN -> start", "OPEN", "start", `assertEq(1000L, Solution.computeNextChange("OPEN", 1000, 5000));`),
      tc("RUNNING -> end", "RUNNING", "end", `assertEq(5000L, Solution.computeNextChange("RUNNING", 1000, 5000));`),
      tc("PAUSED / PENDING / FINISHED -> null", "inactive", "null", `assertEq(null, Solution.computeNextChange("PAUSED", 1000, 5000)); assertEq(null, Solution.computeNextChange("PENDING", 1000, 5000)); assertEq(null, Solution.computeNextChange("FINISHED", 1000, 5000));`),
      tc("countDue đếm đúng phiên đến hạn", "4 lots, now=3000", "2", `var list = List.of(new Solution.LotMeta("OPEN", 2000, 9000), new Solution.LotMeta("RUNNING", 1000, 3000), new Solution.LotMeta("RUNNING", 1000, 4000), new Solution.LotMeta("PAUSED", 0, 100)); assertEq(2, Solution.countDue(list, 3000));`),
      tc("PAID và CANCELED không bao giờ due", "PAID/CANCELED", "0", `var list = List.of(new Solution.LotMeta("PAID", 0, 1), new Solution.LotMeta("CANCELED", 0, 1)); assertEq(0, Solution.countDue(list, 9999));`, true),
      tc("Danh sách rỗng -> 0", "empty", "0", `assertEq(0, Solution.countDue(List.of(), 9999));`, true, "edge")
    ],
    stepExplanation: ["Ánh xạ trạng thái sang mốc `next_change` và lọc bằng ngưỡng `<= now`."],
    commonMistakes: ["Trả `end` cho `PAUSED` làm `tick()` đếm nhầm phiên đang tạm dừng."],
    followUp: ["Tại sao `tick()` chạy định kỳ mỗi 250ms nhưng các phương thức `bid()`, `wallet()`, `list()` vẫn chủ động gọi `tick()` trước khi đọc dữ liệu?"]
  }),

  makeProblem({
    id: "P3-28", title: "[Dự phòng] Quản lý disableAuto() & ownRule() và hoàn giải phóng tiền ký quỹ",
    member: "tan", part: "p3", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["Auto-Bid Management", "Escrow Release"],
    btlLink: "AuctionManager.disableAuto() chỉ gọi save() khi thực sự có rule bị xóa; tiền giữ giảm ngay xuống mức `leading` nếu người đó vẫn dẫn đầu.",
    relatedClass: "AuctionManager", relatedMethod: "disableAuto() / ownRule()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Viết lớp `AutoRuleBook` (khởi tạo với `long currentPrice, String currentLeader`):\n- `putRule(String bidder, long max, long inc)`: thêm/cập nhật rule.\n- `ownRule(String bidder)`: trả `Long` là `max` của rule (hoặc `null` nếu không có).\n- `disableAuto(String bidder)`: xóa rule của `bidder`, trả `true` nếu thực sự có rule bị xóa, `false` nếu không có.\n- `held(String bidder)`: tính tiền giữ theo luật `RUNNING` (`max(leading, activeRuleMax)`).",
    contract: "AutoRuleBook: putRule, ownRule, disableAuto, held",
    constraints: ["Hủy autoBid khi đang dẫn đầu chỉ giải phóng phần chênh (max - price), vẫn giữ `price`!"],
    examples: [{ input: "price=200, leader=an, putRule(an,500,20) -> held=500 -> disableAuto(an) -> held=200", output: "200" }],
    starterCode: `import java.util.*;

public class Solution {
    public static class AutoRuleBook {
        public AutoRuleBook(long currentPrice, String currentLeader) {}
        public void putRule(String bidder, long max, long inc) {}
        public Long ownRule(String bidder) { return null; }
        public boolean disableAuto(String bidder) { return false; }
        public long held(String bidder) { return 0; }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static class AutoRuleBook {
        private final long currentPrice;
        private final String currentLeader;
        private final Map<String, Long> rules = new HashMap<>();

        public AutoRuleBook(long currentPrice, String currentLeader) {
            this.currentPrice = currentPrice;
            this.currentLeader = currentLeader;
        }
        public void putRule(String bidder, long max, long inc) {
            if (max <= currentPrice || inc <= 0) throw new IllegalArgumentException("Rule không hợp lệ.");
            rules.put(bidder, max);
        }
        public Long ownRule(String bidder) { return rules.get(bidder); }
        public boolean disableAuto(String bidder) { return rules.remove(bidder) != null; }
        public long held(String bidder) {
            long leading = bidder != null && bidder.equals(currentLeader) ? currentPrice : 0;
            Long m = rules.get(bidder);
            long activeMax = (m != null && m > currentPrice) ? m : 0;
            return Math.max(leading, activeMax);
        }
    }
}`,
    wrongCode: `public class Solution {
    public static class AutoRuleBook {
        public AutoRuleBook(long p, String l) {}
        public void putRule(String b, long m, long i) {}
        public Long ownRule(String b) { return null; }
        public boolean disableAuto(String b) { return true; }
        public long held(String b) { return 0; }
    }
}`,
    hints: [
      "Trong `putRule`: kiểm tra `max <= currentPrice || inc <= 0` thì ném `IllegalArgumentException`.",
      "`rules.remove(bidder) != null` trả ngay `true` nếu có rule bị xóa và `false` nếu không có.",
      "Khi `an` là `currentLeader`, sau khi `disableAuto(\"an\")`, `held(\"an\")` vẫn phải là `currentPrice`!"
    ],
    guided: { prereq: "Tránh ghi SQLite thừa khi người dùng bấm hủy autoBid lúc chưa cài rule.", pseudocode: "disableAuto: return rules.remove(bidder) != null; held: max(leading, activeMax)", lineNotes: ["Trong `AuctionManager.java` dòng 209: `if (remaining.size() < lot.rules().size()) save(...)` tránh broadcast push thừa!"] },
    tests: [
      tc("Hủy auto khi đang dẫn đầu: held giảm từ 500 xuống 200", "leader disables auto", "500 -> 200", `var b = new Solution.AutoRuleBook(200, "an"); b.putRule("an", 500, 20); assertEq(500L, b.held("an")); assertEq(500L, b.ownRule("an")); assertTrue(b.disableAuto("an"), "removed"); assertEq(null, b.ownRule("an")); assertEq(200L, b.held("an"));`),
      tc("Hủy auto khi không dẫn đầu: held giảm về 0", "non-leader disables", "500 -> 0", `var b = new Solution.AutoRuleBook(200, "an"); b.putRule("binh", 500, 20); assertEq(500L, b.held("binh")); assertTrue(b.disableAuto("binh"), "removed"); assertEq(0L, b.held("binh"));`),
      tc("Gọi disableAuto lần 2 trả false", "idempotent disable", "false", `var b = new Solution.AutoRuleBook(200, "an"); assertFalse(b.disableAuto("an"), "nothing to remove");`),
      tc("Cập nhật lại rule thay thế trần cũ", "update rule", "700", `var b = new Solution.AutoRuleBook(200, "an"); b.putRule("an", 400, 10); b.putRule("an", 700, 10); assertEq(700L, b.held("an"));`, true),
      tc("Rule không hợp lệ bị từ chối", "max <= price", "throws", `var b = new Solution.AutoRuleBook(200, "an"); assertThrowsMsg(() -> b.putRule("an", 200, 10), "không hợp lệ");`, true, "edge"),
      tc("Người lạ không dẫn đầu & không rule -> held=0, ownRule=null", "stranger", "0 / null", `var b = new Solution.AutoRuleBook(200, "an"); assertEq(0L, b.held("c")); assertEq(null, b.ownRule("c"));`, true)
    ],
    stepExplanation: ["Quản lý vòng đời rule tự động và đảm bảo tiền giữ tự co lại đúng mức `leading` khi tắt autoBid."],
    commonMistakes: ["Xóa luôn cả tiền giữ `leading` khi người đang dẫn đầu tắt autoBid."],
    followUp: ["Tại sao `disableAuto()` vẫn cần gọi `bidding()` (chỉ chạy khi phiên `RUNNING`)?"]
  }),

  makeProblem({
    id: "P3-29", title: "[Dự phòng] Thứ tự ưu tiên cấu hình 4 tầng trong ClientConfig",
    member: "tan", part: "p3", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["Configuration Precedence", "Packaging"],
    btlLink: "ClientConfig.java nạp cấu hình theo thứ tự: default -> cwd -> exeDir (jpackage) -> %APPDATA% -> -Dauction.* để bản cài `.exe` chạy ở mọi thư mục!",
    relatedClass: "ClientConfig", relatedMethod: "loadDefault() / resolve()", sourcePath: "src/Client/config/ClientConfig.java", slide: 15,
    description: "Viết hàm `resolveConfig(Map<String, String> cwdProps, Map<String, String> exeProps, Map<String, String> appDataProps, Map<String, String> sysProps, String key, String fallback)` trả giá trị sau khi trộn theo đúng độ ưu tiên tăng dần (`fallback < cwd < exeDir < appData < sysProps`), bỏ qua giá trị `null` hoặc `blank` và `trim()` giá trị kết quả.",
    contract: "resolveConfig(cwd, exe, appData, sys, key, fallback) -> String",
    constraints: ["Các Map có thể null", "Giá trị chỉ chứa khoảng trắng được coi là chưa cấu hình (fallback xuống tầng dưới)"],
    examples: [{ input: "cwd={host:A}, appData={host:\"  \"}, sys={}, key=host, fallback=127.0.0.1", output: "\"A\"" }],
    starterCode: `import java.util.*;

public class Solution {
    public static String resolveConfig(Map<String, String> cwdProps, Map<String, String> exeProps,
            Map<String, String> appDataProps, Map<String, String> sysProps, String key, String fallback) {
        // TODO
        return fallback;
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static String resolveConfig(Map<String, String> cwdProps, Map<String, String> exeProps,
            Map<String, String> appDataProps, Map<String, String> sysProps, String key, String fallback) {
        String result = fallback;
        for (Map<String, String> layer : Arrays.asList(cwdProps, exeProps, appDataProps, sysProps)) {
            if (layer == null) continue;
            String v = layer.get(key);
            if (v != null && !v.isBlank()) result = v.trim();
        }
        return result;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static String resolveConfig(Map<String, String> cwd, Map<String, String> exe,
            Map<String, String> appData, Map<String, String> sys, String key, String fallback) {
        if (cwd != null && cwd.containsKey(key)) return cwd.get(key);
        return fallback;
    }
}`,
    hints: [
      "Duyệt 4 lớp từ ưu tiên THẤP lên CAO: `cwdProps -> exeProps -> appDataProps -> sysProps`.",
      "Dùng `Arrays.asList(...)` để cho phép các tầng `Map` là `null` mà không bị NPE.",
      "Chỉ ghi đè `result` khi `v != null && !v.isBlank()`, đồng thời nhớ `v.trim()`."
    ],
    guided: { prereq: "Layered Configuration giúp người dùng ghi đè endpoint trong `%APPDATA%` mà không mất khi nâng cấp ứng dụng.", pseudocode: "res = fallback; for layer in [cwd, exe, appData, sys]: if nonBlank(layer[key]) res = trim", lineNotes: ["Dùng `Arrays.asList(...)` thay vì `List.of(...)` vì `List.of` ném NPE nếu có phần tử `null`!"] },
    tests: [
      tc("sysProps thắng tất cả các tầng dưới", "all set", "sys", `assertEq("sys", Solution.resolveConfig(Map.of("h","cwd"), Map.of("h","exe"), Map.of("h","app"), Map.of("h"," sys "), "h", "def"));`),
      tc("Tầng trên để trống (blank) -> giữ tầng dưới", "appData blank", "exe", `assertEq("exe", Solution.resolveConfig(Map.of("h","cwd"), Map.of("h","exe"), Map.of("h","   "), Map.of(), "h", "def"));`),
      tc("Không tầng nào có -> trả fallback", "none", "127.0.0.1", `assertEq("127.0.0.1", Solution.resolveConfig(Map.of(), Map.of(), Map.of(), Map.of(), "h", "127.0.0.1"));`),
      tc("Map null không gây NullPointerException", "null maps", "app", `assertEq("app", Solution.resolveConfig(null, null, Map.of("h","app"), null, "h", "def"));`, true, "edge"),
      tc("exeProps ghi đè cwdProps", "cwd vs exe", "exe", `assertEq("exe", Solution.resolveConfig(Map.of("h","cwd"), Map.of("h","exe"), null, null, "h", "def"));`, true),
      tc("Tất cả đều null -> fallback", "all null", "5050", `assertEq("5050", Solution.resolveConfig(null, null, null, null, "port", "5050"));`, true, "edge")
    ],
    stepExplanation: ["Trộn 4 tầng cấu hình từ thấp đến cao và bỏ qua tầng null hoặc rỗng."],
    commonMistakes: ["Dùng `List.of(cwdProps, exeProps, ...)` sẽ ném `NullPointerException` ngay khi có 1 tầng `null`!"],
    followUp: ["Tại sao bản đóng gói `jpackage` không thể chỉ đọc `config/client.properties` theo thư mục làm việc hiện tại?"]
  }),

  makeProblem({
    id: "P3-30", title: "[Dự phòng] Sinh tham số ghi đè Inno Setup trong UpdateChecker.buildInstallerCommand()",
    member: "tan", part: "p3", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["Windows Installer", "Inno Setup", "Auto-Update"],
    btlLink: "UpdateChecker.buildInstallerCommand() truyền `/DIR=...` và `/ALLUSERS` hoặc `/CURRENTUSER` để ghi đè ĐÚNG thư mục cũ thay vì cài song song 2 bản 8System!",
    relatedClass: "UpdateChecker", relatedMethod: "buildInstallerCommand()", sourcePath: "src/Client/network/UpdateChecker.java", slide: 15,
    description: "Viết `buildArgs(String installerPath, String installDir, String programFiles, String userHome)` trả `List<String>`:\n- Luôn mở đầu bằng: `[installerPath, \"/SP-\", \"/SILENT\", \"/NORESTART\", \"/CLOSEAPPLICATIONS\", \"/FORCECLOSEAPPLICATIONS\"]`.\n- Nếu `installDir` khác null/blank:\n  + Thêm `\"/DIR=\" + installDir`.\n  + So sánh không phân biệt hoa/thường: nếu `installDir` bắt đầu bằng `programFiles` (khác rỗng) → thêm `\"/ALLUSERS\"`; ngược lại nếu bắt đầu bằng `userHome` (khác rỗng) → thêm `\"/CURRENTUSER\"`; thư mục tùy chỉnh ngoài cả hai (như `D:\\Apps\\8System`) → KHÔNG thêm cờ scope nào (để Inno tự dùng `UsePreviousPrivileges=yes`).",
    contract: "buildArgs(installerPath, installDir, programFiles, userHome) -> List<String>",
    constraints: ["So sánh tiền tố thư mục không phân biệt hoa/thường (Windows)"],
    examples: [{ input: "setup.exe, C:\\Program Files\\8System, C:\\Program Files, C:\\Users\\Tan", output: "[..., /DIR=..., /ALLUSERS]" }],
    starterCode: `import java.util.*;

public class Solution {
    public static List<String> buildArgs(String installerPath, String installDir, String programFiles, String userHome) {
        // TODO
        return List.of();
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static List<String> buildArgs(String installerPath, String installDir, String programFiles, String userHome) {
        List<String> cmd = new ArrayList<>();
        cmd.add(installerPath);
        cmd.add("/SP-");
        cmd.add("/SILENT");
        cmd.add("/NORESTART");
        cmd.add("/CLOSEAPPLICATIONS");
        cmd.add("/FORCECLOSEAPPLICATIONS");
        if (installDir != null && !installDir.isBlank()) {
            cmd.add("/DIR=" + installDir);
            String norm = installDir.toLowerCase(Locale.ROOT);
            if (programFiles != null && !programFiles.isBlank() && norm.startsWith(programFiles.toLowerCase(Locale.ROOT))) {
                cmd.add("/ALLUSERS");
            } else if (userHome != null && !userHome.isBlank() && norm.startsWith(userHome.toLowerCase(Locale.ROOT))) {
                cmd.add("/CURRENTUSER");
            }
        }
        return cmd;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static List<String> buildArgs(String p, String d, String pf, String uh) { return List.of(p, "/SILENT"); }
}`,
    hints: [
      "6 cờ cơ bản luôn cố định để cập nhật im lặng và tự đóng app đang chạy.",
      "Nếu `installDir` khác null/blank thì thêm `/DIR=<installDir>` và đưa về chữ thường (`Locale.ROOT`) để so tiền tố Windows.",
      "Phân loại 3 trường hợp: `Program Files` -> `/ALLUSERS`, `user.home` -> `/CURRENTUSER`, ổ đĩa tùy chỉnh (`D:\\...`) -> không thêm cờ scope."
    ],
    guided: { prereq: "Khắc phục lỗi thực tế khi người dùng cài ở thư mục tùy chỉnh rồi cập nhật bị đẻ ra 2 bản song song.", pseudocode: "6 cờ chuẩn + /DIR + (ALLUSERS | CURRENTUSER | none)", lineNotes: ["Đây là bug thực tế Tân đã từng fix trong dự án — kể lại khi bảo vệ cực kỳ ấn tượng!"] },
    tests: [
      tc("Cài trong Program Files -> thêm /ALLUSERS", "Program Files", "/ALLUSERS", `var r = Solution.buildArgs("s.exe", "C:\\\\Program Files\\\\8System", "C:\\\\Program Files", "C:\\\\Users\\\\Tan"); assertTrue(r.contains("/DIR=C:\\\\Program Files\\\\8System"), "dir"); assertTrue(r.contains("/ALLUSERS"), "allusers"); assertFalse(r.contains("/CURRENTUSER"), "no cur");`),
      tc("Cài trong AppData của User -> thêm /CURRENTUSER", "Users/Tan", "/CURRENTUSER", `var r = Solution.buildArgs("s.exe", "c:\\\\users\\\\tan\\\\AppData\\\\8System", "C:\\\\Program Files", "C:\\\\Users\\\\Tan"); assertTrue(r.contains("/CURRENTUSER"), "curuser"); assertFalse(r.contains("/ALLUSERS"), "no all");`),
      tc("Cài ở ổ D tùy chỉnh -> chỉ có /DIR, không thêm scope", "D:\\Apps\\8System", "no scope flag", `var r = Solution.buildArgs("s.exe", "D:\\\\Apps\\\\8System", "C:\\\\Program Files", "C:\\\\Users\\\\Tan"); assertEq(7, r.size()); assertTrue(r.contains("/DIR=D:\\\\Apps\\\\8System"), "dir");`),
      tc("installDir null -> chỉ 6 cờ cơ bản", "null dir", "size 6", `var r = Solution.buildArgs("s.exe", null, "C:\\\\Program Files", "C:\\\\Users\\\\Tan"); assertEq(6, r.size());`, true, "edge"),
      tc("Đủ cả 5 cờ silent/close chuẩn Inno Setup", "base flags", "exact order", `var r = Solution.buildArgs("s.exe", "", "", ""); assertEq(List.of("s.exe","/SP-","/SILENT","/NORESTART","/CLOSEAPPLICATIONS","/FORCECLOSEAPPLICATIONS"), r);`, true),
      tc("programFiles null vẫn xử lý userHome bình thường", "pf null", "/CURRENTUSER", `var r = Solution.buildArgs("s.exe", "C:\\\\Users\\\\A\\\\App", null, "C:\\\\Users\\\\A"); assertTrue(r.contains("/CURRENTUSER"), "cur");`, true, "edge")
    ],
    stepExplanation: ["Ghép danh sách tham số `ProcessBuilder` chuẩn Inno Setup khớp đúng phạm vi cài đặt."],
    commonMistakes: ["So sánh phân biệt chữ hoa/thường trên đường dẫn Windows (`c:\\users` vs `C:\\Users`)."],
    followUp: ["Tại sao phải truyền cả `/CLOSEAPPLICATIONS` và `/FORCECLOSEAPPLICATIONS` khi tự cập nhật ứng dụng JavaFX đang mở?"]
  }),

  makeProblem({
    id: "P3-31", title: "[Dự phòng — Full Program] CLI mô phỏng phiên đấu giá 8SYSTEM (stdin/stdout)",
    member: "tan", part: "p3", mandatory: false, priority: "B", category: "implement", difficulty: "Trung bình", targetMinutes: 15,
    judgeType: "java-program", className: "Main",
    topics: ["Full Java Program", "Proxy Bidding", "Anti-sniping", "Stdin/Stdout"],
    btlLink: "Bài chạy chương trình Java hoàn chỉnh (`public static void main`) đọc kịch bản đấu giá từ `stdin` và in trạng thái phiên sau mỗi lệnh.",
    relatedClass: "AuctionManager", relatedMethod: "bid() / autoBid() / resolve()", sourcePath: "src/Server/service/AuctionManager.java", slide: 10,
    description: "Viết chương trình Java hoàn chỉnh (`public class Main`) đọc từ `stdin`:\n- Dòng 1: `opening endTime N` (giá khởi điểm, thời điểm đóng phiên tính bằng ms, số lệnh `N`).\n- `N` dòng tiếp theo, mỗi dòng thuộc 1 trong 3 dạng:\n  + `BID <user> <amount> <now>`: đặt giá thủ công (hợp lệ nếu `now < end && amount > price && !user.equals(leader)`), chạy `resolve` + Anti-sniping (`+60000` nếu có bid mới và `end - now <= 10000`). Nếu không hợp lệ in `ERR`, hợp lệ in `OK <leader> <price> <end>`.\n  + `AUTO <user> <max> <inc> <now>`: đặt/cập nhật rule tự động (hợp lệ nếu `now < end && max > price && inc > 0`), chạy `resolve` + Anti-sniping. Hợp lệ in `OK <leader_or_NONE> <price> <end>`, sai in `ERR`.\n  + `STATUS`: in `<leader_or_NONE> <price> <end>`.",
    contract: "public class Main { public static void main(String[] args) }",
    constraints: ["1 <= N <= 500", "Tất cả số tiền và thời gian là số nguyên long"],
    examples: [{ input: "100 50000 3\nAUTO an 500 20 1000\nAUTO binh 300 10 2000\nBID chi 400 45000", output: "OK an 120 50000\nOK an 320 50000\nOK an 420 110000" }],
    starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // TODO: Đọc opening, endTime, N rồi xử lý các lệnh BID / AUTO / STATUS
    }
}`,
    referenceCode: String.raw`import java.util.*;

public class Main {
    record Rule(String bidder, long max, long inc, long prio) {}

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextLong()) return;
        long price = sc.nextLong();
        long end = sc.nextLong();
        int n = sc.nextInt();
        String leader = null;
        int bidCount = 0;
        List<Rule> rules = new ArrayList<>();
        StringBuilder out = new StringBuilder();

        for (int i = 0; i < n; i++) {
            String cmd = sc.next();
            if ("STATUS".equals(cmd)) {
                out.append(leader == null ? "NONE" : leader).append(' ').append(price).append(' ').append(end).append('\n');
                continue;
            }
            if ("BID".equals(cmd)) {
                String u = sc.next();
                long amt = sc.nextLong();
                long now = sc.nextLong();
                if (now >= end || amt <= price || u.equals(leader)) {
                    out.append("ERR\n");
                    continue;
                }
                int oldCount = bidCount;
                price = amt; leader = u; bidCount++;
                // resolve
                var q = new PriorityQueue<>(Comparator.comparingLong(Rule::max).reversed().thenComparingLong(Rule::prio));
                q.addAll(rules);
                Rule first = q.poll();
                if (first != null && first.max() > price) {
                    long rival = q.isEmpty() ? 0 : q.peek().max();
                    long target = price;
                    if (!first.bidder().equals(leader) || rival >= target) {
                        target = Math.min(first.max(), Math.max(target, rival) + first.inc());
                    }
                    if (target > price) { price = target; leader = first.bidder(); bidCount++; }
                }
                if (bidCount > oldCount && end - now <= 10_000L) end += 60_000L;
                out.append("OK ").append(leader).append(' ').append(price).append(' ').append(end).append('\n');
            } else if ("AUTO".equals(cmd)) {
                String u = sc.next();
                long max = sc.nextLong();
                long inc = sc.nextLong();
                long now = sc.nextLong();
                if (now >= end || max <= price || inc <= 0) {
                    out.append("ERR\n");
                    continue;
                }
                long order = rules.stream().mapToLong(Rule::prio).max().orElse(0) + 1;
                rules.removeIf(r -> r.bidder().equals(u));
                rules.add(new Rule(u, max, inc, order));
                int oldCount = bidCount;
                var q = new PriorityQueue<>(Comparator.comparingLong(Rule::max).reversed().thenComparingLong(Rule::prio));
                q.addAll(rules);
                Rule first = q.poll();
                if (first != null && first.max() > price) {
                    long rival = q.isEmpty() ? 0 : q.peek().max();
                    long target = price;
                    if (!first.bidder().equals(leader) || rival >= target) {
                        target = Math.min(first.max(), Math.max(target, rival) + first.inc());
                    }
                    if (target > price) { price = target; leader = first.bidder(); bidCount++; }
                }
                if (bidCount > oldCount && end - now <= 10_000L) end += 60_000L;
                out.append("OK ").append(leader == null ? "NONE" : leader).append(' ').append(price).append(' ').append(end).append('\n');
            }
        }
        System.out.print(out);
    }
}`,
    wrongCode: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        System.out.println("ERR");
    }
}`,
    hints: [
      "Dùng `StringBuilder` gom kết quả từng lệnh và in 1 lần ở cuối `main`.",
      "Lưu `long order = max(prio) + 1` TRƯỚC khi `removeIf` rule cũ của user trong lệnh `AUTO`.",
      "Hỗ trợ `BID`, `AUTO`, `STATUS` với đúng quy tắc `resolve()` và Anti-sniping `+60000` khi `bidCount > oldCount && end - now <= 10000`."
    ],
    guided: { prereq: "Luyện tập bài lập trình chuẩn stdin/stdout dùng `Scanner` + `PriorityQueue`.", pseudocode: "đọc header -> lặp N lệnh -> cập nhật state + resolve + anti-snipe -> in kết quả", lineNotes: ["Bài này kiểm chứng chế độ chấm `java-program` và hỗ trợ Custom Input!"] },
    tests: [
      ioTc("Proxy + Manual + Anti-sniping", "100 50000 3\nAUTO an 500 20 1000\nAUTO binh 300 10 2000\nBID chi 400 45000\n", "OK an 120 50000\nOK an 320 50000\nOK an 420 110000"),
      ioTc("Lỗi tự đặt khi đang dẫn đầu và quá giờ", "100 50000 4\nBID an 150 1000\nBID an 200 2000\nBID binh 200 50000\nSTATUS\n", "OK an 150 50000\nERR\nERR\nan 150 50000"),
      ioTc("Hòa trần: người đặt trước thắng đúng trần", "100 50000 2\nAUTO an 500 20 1000\nAUTO binh 500 20 2000\n", "OK an 120 50000\nOK an 500 50000"),
      ioTc("Nâng trần khi đang dẫn đầu ở 5s cuối -> KHÔNG gia hạn", "100 50000 2\nBID an 200 1000\nAUTO an 800 50 45000\n", "OK an 200 50000\nOK an 200 50000", true, "trap"),
      ioTc("Hủy tự tăng khi giá thấp hơn", "100 50000 3\nBID an 300 1000\nAUTO binh 300 10 2000\nSTATUS\n", "OK an 300 50000\nERR\nan 300 50000", true, "edge"),
      ioTc("Gia hạn nhiều lần liên tiếp", "100 50000 3\nBID a 200 40000\nBID b 300 105000\nSTATUS\n", "OK a 200 110000\nOK b 300 170000\nb 300 170000", true)
    ],
    stepExplanation: ["Đọc lệnh từ `stdin`, xử lý đồng nhất `resolve()` và Anti-sniping rồi xuất `stdout`."],
    commonMistakes: ["Quên xử lý lệnh `AUTO` của người đang dẫn đầu không được gia hạn thời gian."],
    followUp: ["Nếu bài CLI này nhận 100.000 lệnh, nên thay `Scanner` bằng gì để không bị TLE?"]
  })
];
