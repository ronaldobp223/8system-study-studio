import { makeProblem, tc, ioTc } from "./_schema.mjs";

// TUẤN — P1 (JavaFX Client): 18 bắt buộc + 5 dự phòng = 23 bài
// Bắt buộc: 3 reading, 3 fill, 3 debug, 4 implement, 1 edge, 2 change, 2 exam
export const P1_PROBLEMS = [
  // ==================== 3 READING ====================
  makeProblem({
    id: "P1-01", title: "Đọc hiểu & dự đoán kết quả Display.parseAmount()",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "reading", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["Regex", "Exception Handling", "String"],
    btlLink: "Display.parseAmount chuẩn hóa số tiền VNĐ người mua gõ vào ô đặt giá ở RoomController.",
    relatedClass: "Display", relatedMethod: "parseAmount(String raw)", sourcePath: "src/Client/state/Display.java", slide: 7,
    description: "Đọc kỹ mã nguồn `Display.parseAmount` của 8SYSTEM:\n- Nếu `raw == null` hoặc sau khi bỏ khoảng trắng bị rỗng → ném `NumberFormatException`.\n- Nếu khớp `\\\\d+` → `Long.parseLong`.\n- Nếu khớp `\\\\d{1,3}([.,_]\\\\d{3})+` → xóa `.`, `,`, `_` rồi parse.\n- Mọi trường hợp khác (số thập phân `120.5`, số âm `-500`, chữ) → ném `NumberFormatException`.\nHãy cài đặt `predict(String raw)` trả về chuỗi kết quả số (ví dụ `\"750000\"`) hoặc `\"ERR\"` nếu hàm gốc ném lỗi.",
    contract: "public static String predict(String raw)",
    constraints: ["Không gọi thư viện ngoài", "Xử lý được null, khoảng trắng thừa, số lớn kiểu long"],
    examples: [{ input: "\" 750.000 \"", output: "\"750000\"" }, { input: "\"120.5\"", output: "\"ERR\"" }],
    starterCode: `public class Solution {
    public static String predict(String raw) {
        // TODO: Dự đoán kết quả Display.parseAmount(raw); trả về "ERR" nếu lỗi
        return "";
    }
}`,
    referenceCode: `public class Solution {
    public static String predict(String raw) {
        if (raw == null) return "ERR";
        String trimmed = raw.strip().replaceAll("\\\\s+", "");
        if (trimmed.isEmpty()) return "ERR";
        try {
            if (trimmed.matches("\\\\d+")) return Long.toString(Long.parseLong(trimmed));
            if (trimmed.matches("\\\\d{1,3}([.,_]\\\\d{3})+"))
                return Long.toString(Long.parseLong(trimmed.replaceAll("[.,_]", "")));
        } catch (NumberFormatException ignored) {}
        return "ERR";
    }
}`,
    wrongCode: `public class Solution {
    public static String predict(String raw) {
        if (raw == null || raw.isBlank()) return "ERR";
        return raw.replaceAll("[.,_\\\\s]", "");
    }
}`,
    hints: [
      "Bước 1: Kiểm tra null trước rồi mới strip() và xóa toàn bộ khoảng trắng bằng replaceAll(\"\\\\s+\", \"\").",
      "Bước 2: Nhánh nhóm 3 chữ số dùng regex \"\\\\d{1,3}([.,_]\\\\d{3})+\" nên \"120.5\" hoặc \"1.23\" phải trả về \"ERR\".",
      "Bước 3: Dùng Long.parseLong trong try/catch để bắt cả trường hợp chuỗi quá lớn vượt Long.MAX_VALUE."
    ],
    guided: {
      prereq: "Hiểu `String.strip()`, biểu thức chính quy `\\\\d+`, `\\\\d{1,3}([.,_]\\\\d{3})+` và giới hạn của `Long.parseLong`.",
      pseudocode: "1. Nếu raw == null -> ERR\n2. trimmed = raw.strip().replaceAll(\"\\\\s+\", \"\")\n3. Nếu rỗng -> ERR\n4. Nếu khớp \\\\d+ -> parseLong\n5. Nếu khớp nhóm 3 chữ số -> bỏ [.,_] rồi parseLong\n6. Còn lại -> ERR",
      lineNotes: ["Tại sao không replaceAll(\"[.,]\", \"\") thẳng? Vì sẽ biến số thập phân 120.5 thành 1205 — sai lệch 10 lần tiền thật!"]
    },
    tests: [
      tc("Số nguyên thường", "\"750000\"", "\"750000\"", `assertEq("750000", Solution.predict("750000"));`),
      tc("Phân tách dấu chấm + khoảng trắng", "\" 750.000 \"", "\"750000\"", `assertEq("750000", Solution.predict(" 750.000 "));`),
      tc("Từ chối số thập phân", "\"120.5\"", "\"ERR\"", `assertEq("ERR", Solution.predict("120.5"));`),
      tc("Phân tách dấu phẩy", "\"1,250,000\"", "\"1250000\"", `assertEq("1250000", Solution.predict("1,250,000"));`, true),
      tc("Phân tách dấu cách giữa các nhóm", "\"8 500 000\"", "\"8500000\"", `assertEq("8500000", Solution.predict("8 500 000"));`, true),
      tc("Từ chối số âm", "\"-500000\"", "\"ERR\"", `assertEq("ERR", Solution.predict("-500000"));`, true, "edge"),
      tc("Từ chối null và rỗng", "null / \"   \"", "\"ERR\"", `assertEq("ERR", Solution.predict(null)); assertEq("ERR", Solution.predict("   "));`, true, "edge"),
      tc("Từ chối sai nhóm 3 số", "\"12.34\"", "\"ERR\"", `assertEq("ERR", Solution.predict("12.34"));`, true, "trap")
    ],
    stepExplanation: ["Xóa khoảng trắng trước khi khớp regex.", "Chỉ chấp nhận chuỗi toàn chữ số hoặc phân nhóm đúng 3 chữ số.", "Bọc `Long.parseLong` để từ chối tràn số nguyên 64-bit."],
    commonMistakes: ["Xóa dấu chấm trực tiếp làm `120.5` trở thành `1205`.", "Quên kiểm tra `raw == null` gây `NullPointerException`."],
    followUp: ["Nếu người dùng gõ `1.200,500` (trộn dấu chấm và phẩy) thì regex trong 8SYSTEM chấp nhận hay từ chối? Tại sao?"]
  }),

  makeProblem({
    id: "P1-02", title: "Đọc hiểu máy trạng thái coalescing trong RoomController.refresh()",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "reading", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["State Machine", "Concurrency Concept", "Coalescing"],
    btlLink: "RoomController dùng cặp cờ `loading` và `again` để gộp nhiều gói push \"changed\" dồn dập thành tối đa 1 lượt tải tiếp theo.",
    relatedClass: "RoomController", relatedMethod: "refresh()", sourcePath: "src/Client/controller/RoomController.java", slide: 6,
    description: "Cho chuỗi sự kiện gồm `\"PUSH\"` (gọi `refresh()`), `\"DONE\"` (luồng nền tải xong, chạy khối `finally`), và `\"STOP\"` (đặt `stopped = true`).\nMô phỏng chính xác logic trong `RoomController.refresh()`:\n- Khi `stopped == true`: bỏ qua mọi `PUSH` và không khởi chạy lại trong `DONE`.\n- Khi `PUSH`: nếu `loading == true` thì đặt `again = true`; ngược lại đặt `loading = true` và tăng `networkCalls` lên 1.\n- Khi `DONE`: đặt `loading = false`; nếu `!stopped && again` thì đặt `again = false` và lập tức kích hoạt 1 lượt tải mới (`loading = true`, `networkCalls++`).\nTrả về tổng số lần gọi mạng `networkCalls`.",
    contract: "public static int countNetworkCalls(String[] events)",
    constraints: ["0 <= events.length <= 1000", "Chỉ gồm PUSH, DONE, STOP"],
    examples: [{ input: "[PUSH, PUSH, PUSH, DONE, DONE]", output: "2" }, { input: "[PUSH, PUSH, STOP, DONE]", output: "1" }],
    starterCode: `public class Solution {
    public static int countNetworkCalls(String[] events) {
        // TODO: Mô phỏng cờ stopped, loading, again của RoomController.refresh()
        return 0;
    }
}`,
    referenceCode: `public class Solution {
    public static int countNetworkCalls(String[] events) {
        boolean stopped = false, loading = false, again = false;
        int calls = 0;
        for (String ev : events) {
            if ("STOP".equals(ev)) {
                stopped = true;
            } else if ("PUSH".equals(ev)) {
                if (stopped) continue;
                if (loading) again = true;
                else { loading = true; calls++; }
            } else if ("DONE".equals(ev)) {
                if (!loading) continue;
                loading = false;
                if (!stopped && again) {
                    again = false;
                    loading = true;
                    calls++;
                }
            }
        }
        return calls;
    }
}`,
    wrongCode: `public class Solution {
    public static int countNetworkCalls(String[] events) {
        int calls = 0;
        for (String ev : events) if ("PUSH".equals(ev)) calls++;
        return calls;
    }
}`,
    hints: [
      "Dùng 3 biến boolean: stopped, loading, again.",
      "Khi có 5 PUSH liên tiếp trong lúc loading=true, biến again chỉ giữ giá trị true (không đếm thành 5).",
      "Khi gặp DONE, chỉ xử lý nếu đang loading=true; và trước khi tự gọi lại refresh() phải kiểm tra !stopped."
    ],
    guided: {
      prereq: "Hiểu cơ chế gộp sự kiện (coalescing) để tránh gọi mạng dư thừa trên Client JavaFX.",
      pseudocode: "PUSH -> nếu stopped bỏ; nếu loading -> again=true; else loading=true, calls++\nDONE -> nếu loading: loading=false; nếu !stopped && again: again=false, loading=true, calls++\nSTOP -> stopped=true",
      lineNotes: ["Nhờ cơ chế này, dù Server đẩy 10 lần liên tiếp trong lúc mạng chậm, Client chỉ tải tối đa 2 lần (lần đang chạy + 1 lần chốt mới nhất)."]
    },
    tests: [
      tc("3 PUSH dồn dập gộp thành 2 lần gọi", "[PUSH,PUSH,PUSH,DONE,DONE]", "2", `assertEq(2, Solution.countNetworkCalls(new String[]{"PUSH","PUSH","PUSH","DONE","DONE"}));`),
      tc("STOP chặn lần gọi lại", "[PUSH,PUSH,STOP,DONE]", "1", `assertEq(1, Solution.countNetworkCalls(new String[]{"PUSH","PUSH","STOP","DONE"}));`),
      tc("PUSH tuần tự không chồng lấp", "[PUSH,DONE,PUSH,DONE]", "2", `assertEq(2, Solution.countNetworkCalls(new String[]{"PUSH","DONE","PUSH","DONE"}));`),
      tc("Rỗng", "[]", "0", `assertEq(0, Solution.countNetworkCalls(new String[]{}));`, true, "edge"),
      tc("DONE thừa khi chưa loading", "[DONE,PUSH,DONE]", "1", `assertEq(1, Solution.countNetworkCalls(new String[]{"DONE","PUSH","DONE"}));`, true, "edge"),
      tc("Chuỗi nhiều đợt burst", "[PUSH,PUSH,DONE,PUSH,PUSH,PUSH,DONE,DONE]", "3", `assertEq(3, Solution.countNetworkCalls(new String[]{"PUSH","PUSH","DONE","PUSH","PUSH","PUSH","DONE","DONE"}));`, true),
      tc("PUSH sau khi STOP", "[STOP,PUSH,PUSH]", "0", `assertEq(0, Solution.countNetworkCalls(new String[]{"STOP","PUSH","PUSH"}));`, true)
    ],
    stepExplanation: ["PUSH đầu tiên bật loading=true.", "Các PUSH tiếp theo chỉ đánh dấu again=true.", "Khi DONE, nếu !stopped && again thì bắt đầu đúng 1 lượt tải mới."],
    commonMistakes: ["Đếm mỗi PUSH là 1 lượt gọi mạng.", "Quên kiểm tra `!stopped` trong nhánh `DONE` khi người dùng vừa thoát phòng đấu."],
    followUp: ["Ngoài cờ `loading`/`again` phía Client, tầng Server còn gộp sự kiện push bằng cấu trúc dữ liệu nào?"]
  }),

  makeProblem({
    id: "P1-03", title: "Đọc hiểu guard chống sự kiện socket cũ trong MainFx",
    member: "tuan", part: "p1", mandatory: true, priority: "A", category: "reading", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["Object Reference", "Session Lifecycle"],
    btlLink: "MainFx.changed(client) và MainFx.disconnected(client) luôn kiểm tra `client == session` để bỏ qua callback trễ từ socket cũ.",
    relatedClass: "MainFx", relatedMethod: "enter() / changed() / disconnected()", sourcePath: "src/Client/MainFx.java", slide: 7,
    description: "Cho danh sách lệnh tác động lên `MainFx`:\n- `\"ENTER:<id>\"`: đặt `session = id`, chuyển trạng thái sang `\"ROOM:<id>\"`.\n- `\"LOGOUT\"`: đặt `session = null`, chuyển sang `\"LOGIN\"`.\n- `\"CHANGED:<id>\"`: chỉ tăng biến đếm `refreshes` nếu `session != null && session.equals(id)`.\n- `\"DISC:<id>\"`: chỉ đặt `session = null` và chuyển sang `\"LOGIN\"` nếu `session != null && session.equals(id)`.\nTrả về chuỗi `\"<screen>|<refreshes>\"` sau khi chạy hết mảng sự kiện (trạng thái ban đầu `\"LOGIN\"`, `session = null`).",
    contract: "public static String simulate(String[] events)",
    constraints: ["Không ném NullPointerException khi session là null"],
    examples: [{ input: "[ENTER:c1, ENTER:c2, DISC:c1, CHANGED:c2]", output: "\"ROOM:c2|1\"" }],
    starterCode: `public class Solution {
    public static String simulate(String[] events) {
        // TODO: Mô phỏng guard phiên hiện hành trong MainFx
        return "LOGIN|0";
    }
}`,
    referenceCode: `public class Solution {
    public static String simulate(String[] events) {
        String session = null;
        String screen = "LOGIN";
        int refreshes = 0;
        for (String ev : events) {
            if (ev.startsWith("ENTER:")) {
                session = ev.substring(6);
                screen = "ROOM:" + session;
            } else if ("LOGOUT".equals(ev)) {
                session = null;
                screen = "LOGIN";
            } else if (ev.startsWith("CHANGED:")) {
                String id = ev.substring(8);
                if (session != null && session.equals(id)) refreshes++;
            } else if (ev.startsWith("DISC:")) {
                String id = ev.substring(5);
                if (session != null && session.equals(id)) {
                    session = null;
                    screen = "LOGIN";
                }
            }
        }
        return screen + "|" + refreshes;
    }
}`,
    wrongCode: `public class Solution {
    public static String simulate(String[] events) {
        String screen = "LOGIN"; int refreshes = 0;
        for (String ev : events) {
            if (ev.startsWith("ENTER:")) screen = "ROOM:" + ev.substring(6);
            else if (ev.startsWith("CHANGED:")) refreshes++;
            else if (ev.startsWith("DISC:") || "LOGOUT".equals(ev)) screen = "LOGIN";
        }
        return screen + "|" + refreshes;
    }
}`,
    hints: [
      "Lưu `session` riêng biệt với chuỗi `screen`.",
      "Sự kiện `DISC:c1` sau khi đã `ENTER:c2` PHẢI bị bỏ qua hoàn toàn.",
      "Khi `LOGOUT` xảy ra, `session` về `null` nên `CHANGED:c1` đến trễ không làm tăng `refreshes`."
    ],
    guided: {
      prereq: "Hiểu callback bất đồng bộ từ socket cũ có thể đến sau khi người dùng đã chuyển phiên.",
      pseudocode: "ENTER:x -> session=x, screen=ROOM:x\nCHANGED:x -> nếu x == session thì refreshes++\nDISC:x -> nếu x == session thì session=null, screen=LOGIN",
      lineNotes: ["Trong Java thật của MainFx, dấu `==` so sánh đúng tham chiếu đối tượng `AuctionClient` trên Heap."]
    },
    tests: [
      tc("Socket cũ c1 ngắt không ảnh hưởng c2", "[ENTER:c1,ENTER:c2,DISC:c1,CHANGED:c2]", "\"ROOM:c2|1\"", `assertEq("ROOM:c2|1", Solution.simulate(new String[]{"ENTER:c1","ENTER:c2","DISC:c1","CHANGED:c2"}));`),
      tc("Socket hiện tại c2 ngắt quay về LOGIN", "[ENTER:c2,DISC:c2,CHANGED:c2]", "\"LOGIN|0\"", `assertEq("LOGIN|0", Solution.simulate(new String[]{"ENTER:c2","DISC:c2","CHANGED:c2"}));`),
      tc("Sự kiện trước khi đăng nhập", "[CHANGED:c1,DISC:c1]", "\"LOGIN|0\"", `assertEq("LOGIN|0", Solution.simulate(new String[]{"CHANGED:c1","DISC:c1"}));`),
      tc("Logout rồi nhận CHANGED trễ", "[ENTER:c1,LOGOUT,CHANGED:c1]", "\"LOGIN|0\"", `assertEq("LOGIN|0", Solution.simulate(new String[]{"ENTER:c1","LOGOUT","CHANGED:c1"}));`, true),
      tc("Nhiều CHANGED hợp lệ", "[ENTER:c1,CHANGED:c1,CHANGED:c1,CHANGED:c2]", "\"ROOM:c1|2\"", `assertEq("ROOM:c1|2", Solution.simulate(new String[]{"ENTER:c1","CHANGED:c1","CHANGED:c1","CHANGED:c2"}));`, true),
      tc("Đăng nhập lại sau khi rớt mạng", "[ENTER:c1,DISC:c1,ENTER:c2,CHANGED:c1,CHANGED:c2]", "\"ROOM:c2|1\"", `assertEq("ROOM:c2|1", Solution.simulate(new String[]{"ENTER:c1","DISC:c1","ENTER:c2","CHANGED:c1","CHANGED:c2"}));`, true)
    ],
    stepExplanation: ["Mỗi callback chỉ có hiệu lực khi khớp chính xác phiên hiện hành `session`."],
    commonMistakes: ["Bỏ quên kiểm tra `session != null` hoặc đặt lại về `LOGIN` cho mọi sự kiện `DISC`."],
    followUp: ["Tại sao trong `MainFx.java` tác giả dùng `client == session` thay vì `.equals()`?"]
  }),

  // ==================== 3 FILL ====================
  makeProblem({
    id: "P1-04", title: "Điền code Display.countdown() làm tròn lên giây & định dạng ngày",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "fill", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["Time Arithmetic", "String.formatted"],
    btlLink: "Display.countdown() vẽ đồng hồ đếm ngược phiên đấu trong RoomController và được kiểm thử trong ViewTest.",
    relatedClass: "Display", relatedMethod: "countdown(long remainingMillis)", sourcePath: "src/Client/state/Display.java", slide: 7,
    description: "Hoàn thiện phương thức `countdown(long remainingMillis)` đúng theo `Display.java`:\n- Nếu `remainingMillis <= 0` → `00:00:00`.\n- Làm tròn LÊN giây: `secs = Math.max(0, (remainingMillis + 999) / 1000)` để tránh hiện `00:00:00` khi còn 500ms.\n- Tách `days`, `hours`, `mins`, `s`.\n- Nếu `days > 0`: trả về `\"%d ngày %02d:%02d:%02d\"`, ngược lại `\"%02d:%02d:%02d\"`.",
    contract: "public static String countdown(long remainingMillis)",
    constraints: ["remainingMillis có thể âm, 0, vài trăm ms hoặc nhiều ngày"],
    examples: [{ input: "500", output: "\"00:00:01\"" }, { input: "90061000", output: "\"1 ngày 01:01:01\"" }],
    starterCode: `public class Solution {
    public static String countdown(long remainingMillis) {
        long secs = 0; // TODO 1: làm tròn lên giây và chặn âm
        long days = 0; // TODO 2: tách ngày, giờ, phút, giây
        long hours = 0;
        long mins = 0;
        long s = 0;
        // TODO 3: trả về đúng định dạng
        return "";
    }
}`,
    referenceCode: `public class Solution {
    public static String countdown(long remainingMillis) {
        long secs = remainingMillis <= 0 ? 0 : (remainingMillis + 999) / 1000;
        long days = secs / 86_400;
        long hours = (secs % 86_400) / 3600;
        long mins = (secs % 3600) / 60;
        long s = secs % 60;
        if (days > 0) return "%d ngày %02d:%02d:%02d".formatted(days, hours, mins, s);
        return "%02d:%02d:%02d".formatted(hours, mins, s);
    }
}`,
    wrongCode: `public class Solution {
    public static String countdown(long remainingMillis) {
        long secs = Math.max(0, remainingMillis / 1000);
        return "%02d:%02d:%02d".formatted(secs / 3600, (secs % 3600) / 60, secs % 60);
    }
}`,
    hints: [
      "Khi remainingMillis <= 0 hãy trả secs = 0 ngay (chú ý phép (-1 + 999)/1000 = 0 nhưng (-500 + 999)/1000 vẫn là 0, còn remainingMillis = 1ms phải ra 1 giây!).",
      "1 ngày = 86_400 giây; 1 giờ = 3600 giây; 1 phút = 60 giây.",
      "Dùng \"%02d\" để luôn có 2 chữ số cho giờ, phút, giây."
    ],
    guided: {
      prereq: "Phép chia nguyên làm tròn lên `(x + 999) / 1000` và định dạng chuỗi `%02d`.",
      pseudocode: "secs = remaining <= 0 ? 0 : (remaining + 999) / 1000\ndays = secs / 86400; hours = (secs % 86400) / 3600; mins = (secs % 3600) / 60; s = secs % 60",
      lineNotes: ["ViewTest.displayMoneyAndCountdownFormatting kiểm thử trực tiếp hàm này!"]
    },
    tests: [
      tc("0 ms", "0", "\"00:00:00\"", `assertEq("00:00:00", Solution.countdown(0));`),
      tc("Số âm", "-5000", "\"00:00:00\"", `assertEq("00:00:00", Solution.countdown(-5000));`),
      tc("Làm tròn lên từ 1 ms", "1", "\"00:00:01\"", `assertEq("00:00:01", Solution.countdown(1));`),
      tc("Đúng 1000 ms không bị thành 2s", "1000", "\"00:00:01\"", `assertEq("00:00:01", Solution.countdown(1000));`, true, "edge"),
      tc("1001 ms lên 2s", "1001", "\"00:00:02\"", `assertEq("00:00:02", Solution.countdown(1001));`, true, "edge"),
      tc("23:59:59", "86399000", "\"23:59:59\"", `assertEq("23:59:59", Solution.countdown(86_399_000L));`, true),
      tc("Đúng 1 ngày", "86400000", "\"1 ngày 00:00:00\"", `assertEq("1 ngày 00:00:00", Solution.countdown(86_400_000L));`, true),
      tc("1 ngày 01:01:01", "90061000", "\"1 ngày 01:01:01\"", `assertEq("1 ngày 01:01:01", Solution.countdown(90_061_000L));`, true)
    ],
    stepExplanation: ["Xử lý `remainingMillis <= 0` trả 0 giây.", "Dùng `(remainingMillis + 999) / 1000` làm tròn lên.", "Tách ngày/giờ/phút/giây bằng phép chia nguyên và chia dư."],
    commonMistakes: ["Quên `+ 999` khiến 500ms hiển thị `00:00:00` dù phiên chưa đóng.", "Quên nhánh `days > 0` nên hiển thị `25:01:01`."],
    followUp: ["Tại sao đồng hồ đếm ngược 1 giây chạy trên `Timeline` lại không cần bọc `Platform.runLater`?"]
  }),

  makeProblem({
    id: "P1-05", title: "Điền code Display.price() định dạng tiền tệ VNĐ nhất quán",
    member: "tuan", part: "p1", mandatory: true, priority: "A", category: "fill", difficulty: "Cơ bản", targetMinutes: 6,
    topics: ["NumberFormat", "Locale"],
    btlLink: "Display.price() hiển thị giá hiện tại, bước giá, số dư ví trên toàn bộ 8SYSTEM.",
    relatedClass: "Display", relatedMethod: "price(long value)", sourcePath: "src/Client/state/Display.java", slide: 7,
    description: "Hoàn thiện `price(long value)` sử dụng `NumberFormat.getIntegerInstance(Locale.forLanguageTag(\"vi-VN\"))` và hậu tố `\" ₫\"` sao cho `8500000` → `\"8.500.000 ₫\"`, `-250000` → `\"-250.000 ₫\"`.",
    contract: "public static String price(long value)",
    constraints: ["Hỗ trợ số âm, 0 và số hàng nghìn tỷ (long)"],
    examples: [{ input: "8500000", output: "\"8.500.000 ₫\"" }, { input: "0", output: "\"0 ₫\"" }],
    starterCode: `import java.text.NumberFormat;
import java.util.Locale;

public class Solution {
    public static String price(long value) {
        // TODO: Định dạng số nguyên theo Locale vi-VN + " ₫"
        return "";
    }
}`,
    referenceCode: `import java.text.NumberFormat;
import java.util.Locale;

public class Solution {
    public static String price(long value) {
        return NumberFormat.getIntegerInstance(Locale.forLanguageTag("vi-VN")).format(value) + " ₫";
    }
}`,
    wrongCode: `public class Solution {
    public static String price(long value) {
        return String.format("%,d VND", value);
    }
}`,
    hints: [
      "Sử dụng Locale.forLanguageTag(\"vi-VN\") thay vì Locale.getDefault() để không bị lệch dấu phẩy/chấm giữa các máy.",
      "Hậu tố của 8SYSTEM là dấu cách + ký tự '₫' (\\u20AB), không phải 'VND'.",
      "NumberFormat.getIntegerInstance(...) KHÔNG thread-safe nên tạo mới trong phương thức hoặc dùng ThreadLocal."
    ],
    guided: {
      prereq: "Biết vì sao phải chỉ định rõ `Locale.forLanguageTag(\"vi-VN\")` thay vì phụ thuộc ngôn ngữ hệ điều hành.",
      pseudocode: "NumberFormat.getIntegerInstance(Locale.forLanguageTag(\"vi-VN\")).format(value) + \" ₫\"",
      lineNotes: ["Dùng Locale tường minh đảm bảo CI chạy trên Ubuntu tiếng Anh vẫn ra đúng dấu chấm phân tách hàng nghìn như Windows Việt Nam."]
    },
    tests: [
      tc("0 đồng", "0", "\"0 ₫\"", `assertEq("0 ₫", Solution.price(0));`),
      tc("8.5 triệu", "8500000", "\"8.500.000 ₫\"", `assertEq("8.500.000 ₫", Solution.price(8_500_000L));`),
      tc("Số âm lịch sử ví", "-250000", "\"-250.000 ₫\"", `assertEq("-250.000 ₫", Solution.price(-250_000L));`),
      tc("650 nghìn", "650000", "\"650.000 ₫\"", `assertEq("650.000 ₫", Solution.price(650_000L));`, true),
      tc("Hàng nghìn tỷ", "1234567890000", "\"1.234.567.890.000 ₫\"", `assertEq("1.234.567.890.000 ₫", Solution.price(1_234_567_890_000L));`, true, "edge"),
      tc("Nhỏ hơn 1000", "999", "\"999 ₫\"", `assertEq("999 ₫", Solution.price(999L));`, true)
    ],
    stepExplanation: ["Chỉ định `Locale.forLanguageTag(\"vi-VN\")` để cố định dấu chấm hàng nghìn bất kể môi trường máy chủ."],
    commonMistakes: ["Dùng `String.format(\"%,d\")` theo Locale mặc định tiếng Anh sẽ ra dấu phẩy và lỗi trên CI."],
    followUp: ["Tại sao không nên khai báo một biến `static final NumberFormat` dùng chung cho nhiều luồng?"]
  }),

  makeProblem({
    id: "P1-06", title: "Điền code RoomController.suggestBid() tính giá gợi ý an toàn tràn số",
    member: "tuan", part: "p1", mandatory: true, priority: "A", category: "fill", difficulty: "Cơ bản", targetMinutes: 7,
    topics: ["Overflow Safety", "UI Action Handler"],
    btlLink: "Các nút +10k, +50k, +100k, +500k trong RoomController.suggestBid cộng bước vào giá hiện tại.",
    relatedClass: "RoomController", relatedMethod: "suggestBid(ActionEvent e)", sourcePath: "src/Client/controller/RoomController.java", slide: 6,
    description: "Hoàn thiện hàm `suggest(long currentPrice, long step, long maxPrice)`:\n- Nếu `currentPrice < 0` hoặc `step <= 0` hoặc `currentPrice >= maxPrice` → trả `-1` (không gợi ý được).\n- Nếu `currentPrice + step` vượt `maxPrice` (chú ý không để tràn `long` khi cộng!) → kẹp về `maxPrice`.\n- Ngược lại trả `currentPrice + step`.",
    contract: "public static long suggest(long currentPrice, long step, long maxPrice)",
    constraints: ["maxPrice có thể tới Long.MAX_VALUE hoặc 999_999_999_999_999L"],
    examples: [{ input: "850000, 50000, 999999999999999", output: "900000" }, { input: "999990, 50000, 1000000", output: "1000000" }],
    starterCode: `public class Solution {
    public static long suggest(long currentPrice, long step, long maxPrice) {
        // TODO: Kiểm tra hợp lệ và cộng an toàn không tràn long
        return -1;
    }
}`,
    referenceCode: `public class Solution {
    public static long suggest(long currentPrice, long step, long maxPrice) {
        if (currentPrice < 0 || step <= 0 || currentPrice >= maxPrice) return -1;
        if (step > maxPrice - currentPrice) return maxPrice;
        return currentPrice + step;
    }
}`,
    wrongCode: `public class Solution {
    public static long suggest(long currentPrice, long step, long maxPrice) {
        long next = currentPrice + step;
        return next > maxPrice ? maxPrice : next;
    }
}`,
    hints: [
      "Kiểm tra điều kiện không hợp lệ trước: currentPrice < 0 || step <= 0 || currentPrice >= maxPrice.",
      "So sánh `step > maxPrice - currentPrice` thay vì `currentPrice + step > maxPrice` để tránh tràn số khi maxPrice = Long.MAX_VALUE.",
      "Nhớ trả -1 nếu đã chạm hoặc vượt maxPrice."
    ],
    guided: {
      prereq: "Phòng tránh tràn số nguyên 64-bit (`long` overflow) khi tính phép cộng.",
      pseudocode: "nếu current < 0 || step <= 0 || current >= max -> -1\nnếu step > max - current -> max\ntrả current + step",
      lineNotes: ["Trong Java, Long.MAX_VALUE + 1 quay vòng thành Long.MIN_VALUE (số âm)!"]
    },
    tests: [
      tc("Cộng bước +50k", "850000, 50000", "900000", `assertEq(900_000L, Solution.suggest(850_000L, 50_000L, 999_999_999_999_999L));`),
      tc("Kẹp trần maxPrice", "990000, 50000, 1000000", "1000000", `assertEq(1_000_000L, Solution.suggest(990_000L, 50_000L, 1_000_000L));`),
      tc("Đã đạt trần", "1000000, 10000, 1000000", "-1", `assertEq(-1L, Solution.suggest(1_000_000L, 10_000L, 1_000_000L));`),
      tc("Bước không dương", "500000, 0", "-1", `assertEq(-1L, Solution.suggest(500_000L, 0L, 1_000_000L));`, true, "edge"),
      tc("Chống tràn Long.MAX_VALUE", "Long.MAX_VALUE - 10, 100, Long.MAX_VALUE", "Long.MAX_VALUE", `assertEq(Long.MAX_VALUE, Solution.suggest(Long.MAX_VALUE - 10, 100L, Long.MAX_VALUE));`, true, "trap"),
      tc("Giá hiện tại âm", "-100, 50, 1000", "-1", `assertEq(-1L, Solution.suggest(-100L, 50L, 1000L));`, true, "edge")
    ],
    stepExplanation: ["Dùng phép trừ `maxPrice - currentPrice` để kiểm tra ngưỡng mà không bị tràn số dương."],
    commonMistakes: ["Cộng `currentPrice + step` trước rồi mới so sánh với `Long.MAX_VALUE`."],
    followUp: ["Trong `Room.fxml`, thuộc tính nào truyền giá trị bước (+10000, +50000) vào nút bấm cho `suggestBid` đọc bằng `getUserData()`?"]
  }),

  // ==================== 3 DEBUG ====================
  makeProblem({
    id: "P1-07", title: "Sửa lỗi kiểm tra Host và Port trong LoginController",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "debug", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["Input Validation", "NumberFormatException"],
    btlLink: "LoginController xác thực host không rỗng và port là số nguyên 1..65535 trước khi mở AuctionClient.",
    relatedClass: "LoginController", relatedMethod: "submit()", sourcePath: "src/Client/controller/LoginController.java", slide: 7,
    description: "Đoạn code dưới đây trong một bản nháp `LoginController` bị 3 lỗi: (1) quên `strip()` khoảng trắng, (2) cho phép cổng `0` và `65536`, (3) ném `NumberFormatException` chưa bắt thay vì trả thông báo lỗi tiếng Việt.\nHãy sửa `validateEndpoint(String host, String portText)` trả về:\n- `\"HOST_ERR\"` nếu `host` null hoặc blank (hoặc chứa khoảng trắng bên trong sau khi strip).\n- `\"PORT_ERR\"` nếu `portText` không phải số nguyên trong `[1, 65535]`.\n- `\"OK:<host>:<port>\"` nếu hợp lệ (đã strip).",
    contract: "public static String validateEndpoint(String host, String portText)",
    constraints: ["Cổng hợp lệ chỉ từ 1 đến 65535"],
    examples: [{ input: "\" 127.0.0.1 \", \" 5050 \"", output: "\"OK:127.0.0.1:5050\"" }, { input: "\"localhost\", \"0\"", output: "\"PORT_ERR\"" }],
    starterCode: `public class Solution {
    public static String validateEndpoint(String host, String portText) {
        // BUGGY CODE — hãy sửa lại cho đúng
        if (host == null || host.isEmpty()) return "HOST_ERR";
        int p = Integer.parseInt(portText);
        if (p < 0 || p > 65536) return "PORT_ERR";
        return "OK:" + host + ":" + p;
    }
}`,
    referenceCode: `public class Solution {
    public static String validateEndpoint(String host, String portText) {
        if (host == null) return "HOST_ERR";
        String h = host.strip();
        if (h.isEmpty() || h.chars().anyMatch(Character::isWhitespace)) return "HOST_ERR";
        if (portText == null) return "PORT_ERR";
        try {
            int p = Integer.parseInt(portText.strip());
            if (p < 1 || p > 65535) return "PORT_ERR";
            return "OK:" + h + ":" + p;
        } catch (NumberFormatException e) {
            return "PORT_ERR";
        }
    }
}`,
    wrongCode: `public class Solution {
    public static String validateEndpoint(String host, String portText) {
        if (host == null || host.isEmpty()) return "HOST_ERR";
        try {
            int p = Integer.parseInt(portText.strip());
            if (p < 0 || p > 65536) return "PORT_ERR";
            return "OK:" + host.strip() + ":" + p;
        } catch (Exception e) { return "PORT_ERR"; }
    }
}`,
    hints: [
      "Dùng host.strip() và kiểm tra rỗng + không chứa khoảng trắng bên trong.",
      "Cổng TCP hợp lệ là 1 <= p <= 65535 (0 và 65536 đều sai!).",
      "Bọc Integer.parseInt trong try-catch NumberFormatException và kiểm tra portText != null."
    ],
    guided: {
      prereq: "Hiểu dải cổng TCP 16-bit không dấu (1..65535) và xử lý NumberFormatException.",
      pseudocode: "strip host -> kiểm rỗng & whitespace -> parseInt(portText.strip()) trong try/catch -> kiểm 1..65535",
      lineNotes: ["Nếu không bắt NumberFormatException ở Client, lỗi sẽ bắn thẳng lên JavaFX Thread uncaught exception handler."]
    },
    tests: [
      tc("Hợp lệ có khoảng trắng", "\" 127.0.0.1 \", \" 5050 \"", "\"OK:127.0.0.1:5050\"", `assertEq("OK:127.0.0.1:5050", Solution.validateEndpoint(" 127.0.0.1 ", " 5050 "));`),
      tc("Cổng 0 không hợp lệ", "\"localhost\", \"0\"", "\"PORT_ERR\"", `assertEq("PORT_ERR", Solution.validateEndpoint("localhost", "0"));`),
      tc("Cổng 65536 vượt biên", "\"localhost\", \"65536\"", "\"PORT_ERR\"", `assertEq("PORT_ERR", Solution.validateEndpoint("localhost", "65536"));`),
      tc("Cổng chữ cái", "\"localhost\", \"abc\"", "\"PORT_ERR\"", `assertEq("PORT_ERR", Solution.validateEndpoint("localhost", "abc"));`, true),
      tc("Host toàn khoảng trắng", "\"   \", \"5050\"", "\"HOST_ERR\"", `assertEq("HOST_ERR", Solution.validateEndpoint("   ", "5050"));`, true, "edge"),
      tc("Host có khoảng trắng ở giữa", "\"my host\", \"5050\"", "\"HOST_ERR\"", `assertEq("HOST_ERR", Solution.validateEndpoint("my host", "5050"));`, true, "trap"),
      tc("Biên 1 và 65535 hợp lệ", "1 và 65535", "OK", `assertEq("OK:a.io:1", Solution.validateEndpoint("a.io", "1")); assertEq("OK:a.io:65535", Solution.validateEndpoint("a.io", "65535"));`, true, "edge")
    ],
    stepExplanation: ["Strip cả host và portText.", "Kiểm tra host không chứa khoảng trắng.", "Bắt NumberFormatException và kiểm tra đúng đoạn `[1, 65535]`."],
    commonMistakes: ["Viết `p < 0 || p > 65536` nên lọt cổng 0 và 65536.", "Quên bắt lỗi khi `portText` là chữ hoặc `null`."],
    followUp: ["Khi kết nối thật bị từ chối, `LoginController` phân biệt lỗi nghiệp vụ từ Server với lỗi mạng bằng kiểu ngoại lệ nào?"]
  }),

  makeProblem({
    id: "P1-08", title: "Sửa lỗi chặn bấm đúp (double-submit) và kiểm tra mất kết nối trong RoomController.send()",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "debug", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Concurrency Guard", "State Reset in Finally"],
    btlLink: "RoomController.send() dùng cờ `submitting` chặn bấm đúp nút Đặt giá và bắt buộc mở lại cờ trong khối `finally` kể cả khi lỗi.",
    relatedClass: "RoomController", relatedMethod: "send(String action, JsonObject data, String success)", sourcePath: "src/Client/controller/RoomController.java", slide: 6,
    description: "Lớp `SendGuard` mô phỏng `RoomController.send()` đang có 2 lỗi nghiêm trọng:\n1) Khi lệnh bị lỗi (`throw`), cờ `submitting` không bao giờ được reset về `false` → nút Đặt giá bị khóa vĩnh viễn!\n2) Quên kiểm tra `connected == false` trước khi chạy.\nHãy sửa `execute(boolean connected, Runnable task)` sao cho:\n- Nếu đang `submitting` → trả `\"BUSY\"`.\n- Nếu `!connected` → trả `\"DISCONNECTED\"`.\n- Đặt `submitting = true`, chạy `task.run()`, luôn đặt lại `submitting = false` trong `finally`!\n- Thành công trả `\"OK\"`; nếu ném `RuntimeException` trả `\"ERR:\" + e.getMessage()`.",
    contract: "public class Solution { public boolean isSubmitting(); public String execute(boolean connected, Runnable task); }",
    constraints: ["Đảm bảo isSubmitting() luôn là false sau khi execute() trả về"],
    examples: [{ input: "connected=true, task ném RuntimeException(\"Thiếu tiền\")", output: "\"ERR:Thiếu tiền\" và isSubmitting()==false" }],
    starterCode: `public class Solution {
    private boolean submitting = false;
    public boolean isSubmitting() { return submitting; }

    public String execute(boolean connected, Runnable task) {
        // BUGGY CODE — hãy sửa lại
        if (submitting) return "BUSY";
        submitting = true;
        try {
            task.run();
            submitting = false;
            return "OK";
        } catch (RuntimeException e) {
            return "ERR:" + e.getMessage();
        }
    }
}`,
    referenceCode: `public class Solution {
    private boolean submitting = false;
    public boolean isSubmitting() { return submitting; }

    public String execute(boolean connected, Runnable task) {
        if (submitting) return "BUSY";
        if (!connected) return "DISCONNECTED";
        submitting = true;
        try {
            task.run();
            return "OK";
        } catch (RuntimeException e) {
            return "ERR:" + (e.getMessage() == null ? "" : e.getMessage());
        } finally {
            submitting = false;
        }
    }
}`,
    wrongCode: `public class Solution {
    private boolean submitting = false;
    public boolean isSubmitting() { return submitting; }
    public String execute(boolean connected, Runnable task) {
        if (submitting) return "BUSY";
        if (!connected) return "DISCONNECTED";
        submitting = true;
        try { task.run(); submitting = false; return "OK"; }
        catch (RuntimeException e) { return "ERR:" + e.getMessage(); }
    }
}`,
    hints: [
      "Kiểm tra `if (!connected) return \"DISCONNECTED\";` trước khi đặt `submitting = true`.",
      "Đưa `submitting = false;` vào khối `finally` để chắc chắn luôn chạy dù thành công hay ném ngoại lệ.",
      "Kiểm tra trường hợp lồng nhau (task gọi lại execute() trong lúc đang chạy phải nhận \"BUSY\")."
    ],
    guided: {
      prereq: "Ý nghĩa của khối `finally` trong quản lý trạng thái giao diện (tránh treo nút bấm khi lỗi).",
      pseudocode: "nếu submitting -> BUSY\nnếu !connected -> DISCONNECTED\nsubmitting = true\ntry { task.run(); return OK; } catch -> ERR finally { submitting = false; }",
      lineNotes: ["Trong RoomController.java, khối finally còn phải bọc Platform.runLater(() -> submitting = false)."]
    },
    tests: [
      tc("Gửi thành công", "connected=true, task OK", "\"OK\" + !submitting", `var s = new Solution(); assertEq("OK", s.execute(true, () -> {})); assertFalse(s.isSubmitting(), "must reset");`),
      tc("Mất kết nối từ chối ngay", "connected=false", "\"DISCONNECTED\"", `var s = new Solution(); assertEq("DISCONNECTED", s.execute(false, () -> { throw new RuntimeException("should not run"); }));`),
      tc("Ngoại lệ vẫn phải reset submitting", "task throws", "\"ERR:Thieu tien\" + !submitting", `var s = new Solution(); assertEq("ERR:Thieu tien", s.execute(true, () -> { throw new RuntimeException("Thieu tien"); })); assertFalse(s.isSubmitting(), "stuck!"); assertEq("OK", s.execute(true, () -> {}));`),
      tc("Chặn gọi lồng nhau (double-click)", "re-entrant execute", "\"BUSY\"", `var s = new Solution(); String[] inner = new String[1]; s.execute(true, () -> { inner[0] = s.execute(true, () -> {}); }); assertEq("BUSY", inner[0]);`, true, "trap"),
      tc("Mất kết nối sau khi lỗi vẫn kiểm tra đúng", "error then disconnected", "\"DISCONNECTED\"", `var s = new Solution(); s.execute(true, () -> { throw new RuntimeException("x"); }); assertEq("DISCONNECTED", s.execute(false, () -> {}));`, true),
      tc("Ngoại lệ có message null", "new RuntimeException()", "\"ERR:\"", `var s = new Solution(); assertEq("ERR:", s.execute(true, () -> { throw new RuntimeException(); })); assertFalse(s.isSubmitting(), "reset");`, true, "edge")
    ],
    stepExplanation: ["Kiểm tra `submitting`, sau đó `!connected`.", "Dùng `finally { submitting = false; }` đảm bảo nút không bao giờ bị kẹt."],
    commonMistakes: ["Đặt `submitting = false` cuối khối `try` nên quên reset khi vào `catch`."],
    followUp: ["Nếu gói đặt giá bị `TimeoutException` sau 10 giây, `RoomController.send` nhắc người dùng điều gì và tại sao không tự động gửi lại?"]
  }),

  makeProblem({
    id: "P1-09", title: "Sửa lỗi định dạng trục thời gian biểu đồ Display.chartTime()",
    member: "tuan", part: "p1", mandatory: true, priority: "A", category: "debug", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["DateTimeFormatter", "Instant", "ZoneOffset"],
    btlLink: "Display.chartTime(millis, spanMillis) chọn nhãn ngắn HH:mm:ss cho phiên dưới 12 giờ và dd/MM HH:mm cho phiên dài.",
    relatedClass: "Display", relatedMethod: "chartTime(long millis, long spanMillis)", sourcePath: "src/Client/state/Display.java", slide: 7,
    description: "Hàm `chartTimeUtc(long millis, long spanMillis)` đang bị 2 lỗi: (1) dùng sai ngưỡng (dùng 12 phút thay vì 12 giờ = `43_200_000L` ms), (2) dùng định dạng `hh:mm:ss` (12 giờ AM/PM) thay vì `HH:mm:ss` (24 giờ) và `DD/MM` (ngày trong năm!) thay vì `dd/MM`.\nHãy sửa lại theo múi giờ UTC (`ZoneOffset.UTC`): nếu `spanMillis > 43_200_000L` dùng `dd/MM HH:mm`, ngược lại `HH:mm:ss`.",
    contract: "public static String chartTimeUtc(long millis, long spanMillis)",
    constraints: ["Dùng ZoneOffset.UTC để kết quả ổn định trên mọi máy"],
    examples: [{ input: "0, 3600000", output: "\"00:00:00\"" }, { input: "0, 86400000", output: "\"01/01 00:00\"" }],
    starterCode: `import java.time.*;
import java.time.format.DateTimeFormatter;

public class Solution {
    private static final DateTimeFormatter SHORT = DateTimeFormatter.ofPattern("hh:mm:ss");
    private static final DateTimeFormatter LONG = DateTimeFormatter.ofPattern("DD/MM hh:mm");

    public static String chartTimeUtc(long millis, long spanMillis) {
        // BUGGY CODE — hãy sửa lại pattern và ngưỡng 12 giờ
        var fmt = spanMillis > 12 * 60_000L ? LONG : SHORT;
        return fmt.format(Instant.ofEpochMilli(millis).atZone(ZoneOffset.UTC));
    }
}`,
    referenceCode: `import java.time.*;
import java.time.format.DateTimeFormatter;

public class Solution {
    private static final DateTimeFormatter SHORT = DateTimeFormatter.ofPattern("HH:mm:ss");
    private static final DateTimeFormatter LONG = DateTimeFormatter.ofPattern("dd/MM HH:mm");

    public static String chartTimeUtc(long millis, long spanMillis) {
        var fmt = spanMillis > 12L * 3600_000L ? LONG : SHORT;
        return fmt.format(Instant.ofEpochMilli(millis).atZone(ZoneOffset.UTC));
    }
}`,
    wrongCode: `import java.time.*;
import java.time.format.DateTimeFormatter;
public class Solution {
    public static String chartTimeUtc(long millis, long spanMillis) {
        var fmt = DateTimeFormatter.ofPattern(spanMillis > 12L * 3600_000L ? "DD/MM HH:mm" : "hh:mm:ss");
        return fmt.format(Instant.ofEpochMilli(millis).atZone(ZoneOffset.UTC));
    }
}`,
    hints: [
      "Trong DateTimeFormatter: `HH` là giờ 00–23 (còn `hh` là 01–12!); `dd` là ngày trong tháng (còn `DD` là ngày trong năm 1..366!).",
      "12 giờ = 12L * 3_600_000L = 43_200_000L ms.",
      "Đúng mốc 12 giờ (`spanMillis == 43_200_000L`) vẫn dùng định dạng ngắn `HH:mm:ss`."
    ],
    guided: {
      prereq: "Bẫy kinh điển của `DateTimeFormatter` trong Java: `HH` vs `hh`, `dd` vs `DD`, `MM` vs `mm`.",
      pseudocode: "SHORT = HH:mm:ss; LONG = dd/MM HH:mm; nếu spanMillis > 43_200_000L dùng LONG",
      lineNotes: ["Lỗi dùng `DD` chỉ bộc lộ từ tháng 2 trở đi (ngày 01/02 bị in thành 32/02)!"]
    },
    tests: [
      tc("00:00:00 (24h)", "epoch 0, 1h", "\"00:00:00\"", `assertEq("00:00:00", Solution.chartTimeUtc(0L, 3_600_000L));`),
      tc("15:30:45 buổi chiều", "15:30:45 UTC, 2h", "\"15:30:45\"", `assertEq("15:30:45", Solution.chartTimeUtc(55_845_000L, 7_200_000L));`),
      tc("Tháng 12 dài > 12h (bẫy DD vs dd)", "2026-12-19 14:05 UTC, 24h", "\"19/12 14:05\"", `long t = Instant.parse("2026-12-19T14:05:00Z").toEpochMilli(); assertEq("19/12 14:05", Solution.chartTimeUtc(t, 86_400_000L));`),
      tc("Biên đúng 12 giờ dùng SHORT", "span = 43_200_000", "\"14:05:00\"", `long t = Instant.parse("2026-12-19T14:05:00Z").toEpochMilli(); assertEq("14:05:00", Solution.chartTimeUtc(t, 43_200_000L));`, true, "edge"),
      tc("Vượt 12 giờ 1 ms dùng LONG", "span = 43_200_001", "\"19/12 14:05\"", `long t = Instant.parse("2026-12-19T14:05:00Z").toEpochMilli(); assertEq("19/12 14:05", Solution.chartTimeUtc(t, 43_200_001L));`, true, "edge"),
      tc("Nửa đêm 00:00 giờ 24h không thành 12:00", "2026-02-05T00:00:00Z, 24h", "\"05/02 00:00\"", `long t = Instant.parse("2026-02-05T00:00:00Z").toEpochMilli(); assertEq("05/02 00:00", Solution.chartTimeUtc(t, 86_400_000L));`, true, "trap")
    ],
    stepExplanation: ["Đổi `hh` → `HH`, `DD` → `dd`, và sửa ngưỡng từ `12 * 60_000L` thành `12L * 3600_000L`."],
    commonMistakes: ["Quên hậu tố `L` khi nhân số nguyên gây tràn `int` với khoảng thời gian dài."],
    followUp: ["`AreaChart` trong `RoomController` cập nhật điểm mới khi nào và có bị trùng điểm mở phiên không?"]
  }),

  // ==================== 4 IMPLEMENT ====================
  makeProblem({
    id: "P1-10", title: "Tự viết lại hoàn chỉnh Display.parseAmount() ném NumberFormatException chuẩn",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "implement", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Regex", "Parsing", "Exception"],
    btlLink: "Phương thức trọng tâm của Display.java, được gọi trước mỗi lệnh bid, autoBid, deposit, withdraw.",
    relatedClass: "Display", relatedMethod: "parseAmount(String raw)", sourcePath: "src/Client/state/Display.java", slide: 7,
    description: "Viết lại hoàn chỉnh `public static long parseAmount(String raw)`:\n- Nhận chuỗi tiền VNĐ nguyên dương/không âm dạng `\"700000\"`, `\"700.000\"`, `\"700,000\"`, `\"700_000\"`, `\"700 000\"`.\n- Bắt buộc ném `NumberFormatException` với `null`, chuỗi rỗng, số âm, số thập phân (`120.5`), ký tự lạ (`700k`), hoặc sai quy tắc nhóm 3 chữ số (`1.23`, `.500`).",
    contract: "public static long parseAmount(String raw) throws NumberFormatException",
    constraints: ["Trả về kiểu long", "Phải ném đúng NumberFormatException khi đầu vào sai"],
    examples: [{ input: "\"1.250.000\"", output: "1250000L" }, { input: "\"120.5\"", output: "throws NumberFormatException" }],
    starterCode: `public class Solution {
    public static long parseAmount(String raw) {
        // TODO: Tự viết lại Display.parseAmount
        throw new UnsupportedOperationException();
    }
}`,
    referenceCode: `public class Solution {
    public static long parseAmount(String raw) {
        if (raw == null) throw new NumberFormatException("empty");
        String trimmed = raw.strip().replaceAll("\\\\s+", "");
        if (trimmed.isEmpty()) throw new NumberFormatException("empty");
        if (trimmed.matches("\\\\d+")) return Long.parseLong(trimmed);
        if (trimmed.matches("\\\\d{1,3}([.,_]\\\\d{3})+")) {
            return Long.parseLong(trimmed.replaceAll("[.,_]", ""));
        }
        throw new NumberFormatException("invalid amount: " + raw);
    }
}`,
    wrongCode: `public class Solution {
    public static long parseAmount(String raw) {
        if (raw == null || raw.isBlank()) return 0;
        return Long.parseLong(raw.replaceAll("[.,_\\\\s]", ""));
    }
}`,
    hints: [
      "Khác với bài P1-01, lần này bạn phải NÉM NumberFormatException thật sự (không trả về 0 hay -1).",
      "Xử lý khoảng trắng bằng `raw.strip().replaceAll(\"\\\\s+\", \"\")` để hỗ trợ cả \"700 000\".",
      "Khớp nhánh `\\\\d+` hoặc `\\\\d{1,3}([.,_]\\\\d{3})+`, các trường hợp khác ném `new NumberFormatException(...)`."
    ],
    guided: {
      prereq: "Viết parser đầu vào an toàn, không trả giá trị mặc định 0 khi nhập sai.",
      pseudocode: "null/empty -> throw NFE\nstrip + xóa whitespace\nmatch \\d+ -> parseLong\nmatch \\d{1,3}([.,_]\\d{3})+ -> bỏ dấu + parseLong\nelse -> throw NFE",
      lineNotes: ["Trả về 0 khi lỗi là bug cực nguy hiểm vì có thể gửi lệnh đặt 0đ lên Server."]
    },
    tests: [
      tc("Số liền mạch", "\"700000\"", "700000", `assertEq(700_000L, Solution.parseAmount("700000"));`),
      tc("Phân tách chấm", "\"8.500.000\"", "8500000", `assertEq(8_500_000L, Solution.parseAmount("8.500.000"));`),
      tc("Phân tách phẩy & cách", "\" 1,200,000 \"", "1200000", `assertEq(1_200_000L, Solution.parseAmount(" 1,200,000 "));`),
      tc("Phân tách khoảng trắng", "\"700 000\"", "700000", `assertEq(700_000L, Solution.parseAmount("700 000"));`, true),
      tc("Phân tách gạch dưới", "\"2_400_000\"", "2400000", `assertEq(2_400_000L, Solution.parseAmount("2_400_000"));`, true),
      tc("Ném NFE với thập phân", "\"120.5\"", "NumberFormatException", `assertThrowsType(() -> Solution.parseAmount("120.5"), NumberFormatException.class);`, true, "exception"),
      tc("Ném NFE với null/rỗng", "null / \"\"", "NumberFormatException", `assertThrowsType(() -> Solution.parseAmount(null), NumberFormatException.class); assertThrowsType(() -> Solution.parseAmount("  "), NumberFormatException.class);`, true, "exception"),
      tc("Ném NFE với số âm/chữ", "\"-100\" / \"500k\"", "NumberFormatException", `assertThrowsType(() -> Solution.parseAmount("-100"), NumberFormatException.class); assertThrowsType(() -> Solution.parseAmount("500k"), NumberFormatException.class);`, true, "exception"),
      tc("Ném NFE với sai nhóm 3 số", "\"12.3456\" / \".500\"", "NumberFormatException", `assertThrowsType(() -> Solution.parseAmount("12.3456"), NumberFormatException.class); assertThrowsType(() -> Solution.parseAmount(".500"), NumberFormatException.class);`, true, "trap")
    ],
    stepExplanation: ["Chuẩn hóa khoảng trắng → kiểm tra regex chặt → parseLong hoặc ném NumberFormatException."],
    commonMistakes: ["Trả về `0` khi chuỗi rỗng.", "Cho phép `1.23` hoặc `120.5` vượt qua."],
    followUp: ["Vì sao sau khi Client đã gọi `Display.parseAmount()`, Server vẫn phải kiểm tra lại `amount > a.price()` và `<= MAX_PRICE`?"]
  }),

  makeProblem({
    id: "P1-11", title: "Tự viết bộ lọc đa tiêu chí danh sách phiên trong RoomController",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "implement", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["Java Streams", "Filtering", "Collections"],
    btlLink: "RoomController lọc danh sách phiên theo từ khóa (tên/mô tả/người bán), danh mục, trạng thái, chỉ phiên theo dõi và chỉ phiên của tôi.",
    relatedClass: "RoomController", relatedMethod: "filtered() / render()", sourcePath: "src/Client/controller/RoomController.java", slide: 6,
    description: "Viết `filterLots(List<LotView> lots, String query, String category, String status, boolean watchedOnly, boolean mineOnly, Set<String> watchedIds, String me)`:\n- `query`: tìm không phân biệt hoa thường (đã strip) trong `name`, `description` hoặc `seller` (nếu null/blank thì bỏ qua).\n- `category` / `status`: nếu null, rỗng hoặc `\"ALL\"` thì bỏ qua; ngược lại khớp chính xác.\n- `watchedOnly`: chỉ giữ phiên có `id` nằm trong `watchedIds`.\n- `mineOnly`: chỉ giữ phiên có `seller.equals(me)` HOẶC `me` có trong `bidders`.\n- Trả về danh sách `id` theo đúng thứ tự ban đầu.",
    contract: "public static List<String> filterLots(...)",
    constraints: ["Không làm thay đổi danh sách đầu vào", "Xử lý an toàn khi query/watchedIds là null"],
    examples: [{ input: "query=\"fujifilm\", status=\"RUNNING\"", output: "[\"L1\"]" }],
    supportCode: `import java.util.*;
public record LotView(String id, String name, String description, String seller, String category, String status, Set<String> bidders) {}`,
    starterCode: `import java.util.*;

public class Solution {
    public static List<String> filterLots(
            List<LotView> lots, String query, String category, String status,
            boolean watchedOnly, boolean mineOnly, Set<String> watchedIds, String me) {
        // TODO: Lọc danh sách phiên theo đủ 5 tiêu chí
        return List.of();
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static List<String> filterLots(
            List<LotView> lots, String query, String category, String status,
            boolean watchedOnly, boolean mineOnly, Set<String> watchedIds, String me) {
        String q = query == null ? "" : query.strip().toLowerCase(Locale.ROOT);
        Set<String> watched = watchedIds == null ? Set.of() : watchedIds;
        List<String> out = new ArrayList<>();
        for (LotView l : lots) {
            if (!q.isEmpty()) {
                String hay = (l.name() + " " + l.description() + " " + l.seller()).toLowerCase(Locale.ROOT);
                if (!hay.contains(q)) continue;
            }
            if (category != null && !category.isBlank() && !"ALL".equals(category) && !category.equals(l.category())) continue;
            if (status != null && !status.isBlank() && !"ALL".equals(status) && !status.equals(l.status())) continue;
            if (watchedOnly && !watched.contains(l.id())) continue;
            if (mineOnly) {
                boolean isSeller = l.seller().equals(me);
                boolean isBidder = l.bidders() != null && l.bidders().contains(me);
                if (!isSeller && !isBidder) continue;
            }
            out.add(l.id());
        }
        return out;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static List<String> filterLots(List<LotView> lots, String query, String category, String status, boolean watchedOnly, boolean mineOnly, Set<String> watchedIds, String me) {
        List<String> out = new ArrayList<>();
        for (LotView l : lots) {
            if (query != null && !l.name().contains(query)) continue;
            if (mineOnly && !l.seller().equals(me)) continue;
            out.add(l.id());
        }
        return out;
    }
}`,
    hints: [
      "Chuẩn hóa `query` bằng `strip().toLowerCase(Locale.ROOT)` để tìm kiếm không phân biệt hoa thường.",
      "Điều kiện `mineOnly` bao gồm CẢ người bán (`seller.equals(me)`) LẪN người đã tham gia đặt giá (`bidders.contains(me)`).",
      "Kiểm tra `watchedIds != null` và `l.bidders() != null` trước khi gọi `.contains(...)`."
    ],
    guided: {
      prereq: "Kết hợp nhiều điều kiện lọc (AND) trong Java Streams hoặc vòng lặp for-each.",
      pseudocode: "Với mỗi lot: kiểm query -> category -> status -> watchedOnly -> mineOnly -> nếu qua hết thì thêm lot.id()",
      lineNotes: ["Nhớ dùng `Locale.ROOT` khi `.toLowerCase()` để tránh lỗi ký tự đặc biệt theo vùng."]
    },
    tests: [
      tc("Tìm không phân biệt hoa thường", "query=\"FUJI\"", "[\"L1\"]", `var ls = List.of(new LotView("L1","Fujifilm X-T30","May anh","nhaban","ELECTRONICS","RUNNING",Set.of("alice")), new LotView("L2","Pho co","Tranh","nhaban","ART","OPEN",Set.of())); assertEq(List.of("L1"), Solution.filterLots(ls," FUJI ","ALL","ALL",false,false,Set.of(),"alice"));`),
      tc("Lọc theo mô tả và người bán", "query=\"tranh\"", "[\"L2\"]", `var ls = List.of(new LotView("L1","Fujifilm","May anh","nhaban","ELECTRONICS","RUNNING",Set.of()), new LotView("L2","Pho co","Tranh mau nuoc","studio","ART","RUNNING",Set.of())); assertEq(List.of("L2"), Solution.filterLots(ls,"tranh",null,null,false,false,null,"alice"));`),
      tc("Lọc mineOnly gồm cả bidder đã đặt", "mineOnly=true, me=alice", "[\"L1\"]", `var ls = List.of(new LotView("L1","A","d","nhaban","ART","RUNNING",Set.of("alice")), new LotView("L2","B","d","nhaban","ART","RUNNING",Set.of("bob"))); assertEq(List.of("L1"), Solution.filterLots(ls,"","ALL","ALL",false,true,Set.of(),"alice"));`),
      tc("Kết hợp watchedOnly + status", "watchedOnly + RUNNING", "[\"L1\"]", `var ls = List.of(new LotView("L1","A","d","s","ART","RUNNING",Set.of()), new LotView("L2","B","d","s","ART","FINISHED",Set.of())); assertEq(List.of("L1"), Solution.filterLots(ls,"","ALL","RUNNING",true,false,Set.of("L1","L2"),"alice"));`, true),
      tc("Lọc category", "category=VEHICLE", "[\"L3\"]", `var ls = List.of(new LotView("L1","A","d","s","ART","RUNNING",Set.of()), new LotView("L3","Xe","d","s","VEHICLE","OPEN",Set.of())); assertEq(List.of("L3"), Solution.filterLots(ls,"","VEHICLE","ALL",false,false,Set.of(),"alice"));`, true),
      tc("watchedIds null không ném NPE", "watchedIds=null, watchedOnly=true", "[]", `var ls = List.of(new LotView("L1","A","d","s","ART","RUNNING",Set.of())); assertEq(List.of(), Solution.filterLots(ls,"","ALL","ALL",true,false,null,"alice"));`, true, "edge"),
      tc("Seller xem mineOnly của mình", "mineOnly=true, me=nhaban", "[\"L1\",\"L2\"]", `var ls = List.of(new LotView("L1","A","d","nhaban","ART","RUNNING",Set.of()), new LotView("L2","B","d","nhaban","ART","OPEN",Set.of()), new LotView("L3","C","d","other","ART","OPEN",Set.of())); assertEq(List.of("L1","L2"), Solution.filterLots(ls,"","ALL","ALL",false,true,Set.of(),"nhaban"));`, true)
    ],
    stepExplanation: ["Kết hợp 5 bộ lọc bằng phép AND, giữ nguyên thứ tự gốc của danh sách."],
    commonMistakes: ["Quên kiểm tra `bidders.contains(me)` trong `mineOnly`.", "So sánh phân biệt chữ hoa/thường."],
    followUp: ["Tại sao bộ lọc `PENDING` vẫn phải được lọc sẵn ở phía `AuctionServer.list()` chứ không chỉ ẩn bằng `RoomController`?"]
  }),

  makeProblem({
    id: "P1-12", title: "Tự viết bộ phát hiện sự kiện thay đổi thực tế detectRealDiffEvents()",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "implement", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["Map Diffing", "Event Detection", "Null Safety"],
    btlLink: "RoomController.detectRealDiffEvents() so sánh snapshot cũ và mới sau mỗi lần refresh() để hiện thông báo khi bạn bị vượt giá hoặc phiên thắng/kết thúc.",
    relatedClass: "RoomController", relatedMethod: "detectRealDiffEvents(List<Auction> next)", sourcePath: "src/Client/controller/RoomController.java", slide: 6,
    description: "Viết `detectEvents(List<Snap> prev, List<Snap> next, String me)` trả về danh sách sự kiện (theo thứ tự trong `next`):\n- Nếu `prev` rỗng (lần tải đầu tiên) → trả danh sách rỗng (tránh bắn spam thông báo lúc mới mở app!).\n- Với mỗi phiên `cur` trong `next` tìm phiên cũ `old` cùng `id` trong `prev`:\n  1) Nếu `me.equals(old.leader())` và `cur.leader() != null` và `!me.equals(cur.leader())` và `cur.price() > old.price()` → thêm `\"OUTBID:\" + cur.id() + \":\" + cur.price()`.\n  2) Nếu `\"RUNNING\".equals(old.status())` và `\"FINISHED\".equals(cur.status())`: nếu `me.equals(cur.leader())` → thêm `\"WON:\" + cur.id()`, ngược lại nếu `old.watched()` → thêm `\"ENDED:\" + cur.id()`.",
    contract: "public static List<String> detectEvents(List<Snap> prev, List<Snap> next, String me)",
    constraints: ["Dùng Map<String, Snap> để so sánh O(N), không dùng 2 vòng lặp O(N^2)"],
    examples: [{ input: "prev=[L1:leader=me,100], next=[L1:leader=bob,150]", output: "[\"OUTBID:L1:150\"]" }],
    supportCode: `public record Snap(String id, String status, String leader, long price, boolean watched) {}`,
    starterCode: `import java.util.*;

public class Solution {
    public static List<String> detectEvents(List<Snap> prev, List<Snap> next, String me) {
        // TODO: Phát hiện OUTBID, WON, ENDED giữa 2 snapshot
        return List.of();
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static List<String> detectEvents(List<Snap> prev, List<Snap> next, String me) {
        if (prev == null || prev.isEmpty() || next == null) return List.of();
        Map<String, Snap> oldMap = new HashMap<>();
        for (Snap s : prev) oldMap.put(s.id(), s);
        List<String> events = new ArrayList<>();
        for (Snap cur : next) {
            Snap old = oldMap.get(cur.id());
            if (old == null) continue;
            if (me.equals(old.leader()) && cur.leader() != null && !me.equals(cur.leader()) && cur.price() > old.price()) {
                events.add("OUTBID:" + cur.id() + ":" + cur.price());
            }
            if ("RUNNING".equals(old.status()) && "FINISHED".equals(cur.status())) {
                if (me.equals(cur.leader())) events.add("WON:" + cur.id());
                else if (old.watched()) events.add("ENDED:" + cur.id());
            }
        }
        return events;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static List<String> detectEvents(List<Snap> prev, List<Snap> next, String me) {
        List<String> events = new ArrayList<>();
        for (Snap cur : next) {
            if ("FINISHED".equals(cur.status()) && me.equals(cur.leader())) events.add("WON:" + cur.id());
        }
        return events;
    }
}`,
    hints: [
      "Nếu prev rỗng (lần tải đầu) thì return List.of() ngay để không bắn thông báo giả.",
      "Đưa prev vào HashMap<String, Snap> theo id để tra cứu O(1).",
      "Cẩn thận NullPointerException: gọi `me.equals(old.leader())` thay vì `old.leader().equals(me)`."
    ],
    guided: {
      prereq: "Diffing hai ảnh chụp bất biến (`Auction`) bằng `HashMap` trong O(N).",
      pseudocode: "prev rỗng -> []\noldMap = map(prev)\nfor cur in next: kiểm OUTBID (mất ngôi đầu + giá tăng), kiểm WON/ENDED (RUNNING -> FINISHED)",
      lineNotes: ["Nhờ `Auction` là record bất biến, việc giữ snapshot cũ để so sánh diff hoàn toàn an toàn không sợ bị ghi đè."]
    },
    tests: [
      tc("Lần tải đầu không báo", "prev=[]", "[]", `assertEq(List.of(), Solution.detectEvents(List.of(), List.of(new Snap("L1","FINISHED","me",200,true)), "me"));`),
      tc("Phát hiện bị vượt giá (OUTBID)", "me->bob, 100->150", "[\"OUTBID:L1:150\"]", `assertEq(List.of("OUTBID:L1:150"), Solution.detectEvents(List.of(new Snap("L1","RUNNING","me",100,false)), List.of(new Snap("L1","RUNNING","bob",150,false)), "me"));`),
      tc("Phát hiện thắng phiên (WON)", "RUNNING->FINISHED, leader=me", "[\"WON:L1\"]", `assertEq(List.of("WON:L1"), Solution.detectEvents(List.of(new Snap("L1","RUNNING","me",200,false)), List.of(new Snap("L1","FINISHED","me",200,false)), "me"));`),
      tc("Phát hiện phiên theo dõi kết thúc (ENDED)", "watched=true, leader=bob", "[\"ENDED:L1\"]", `assertEq(List.of("ENDED:L1"), Solution.detectEvents(List.of(new Snap("L1","RUNNING","bob",200,true)), List.of(new Snap("L1","FINISHED","bob",200,true)), "me"));`, true),
      tc("Phiên đã FINISHED từ trước không báo lại", "FINISHED->FINISHED", "[]", `assertEq(List.of(), Solution.detectEvents(List.of(new Snap("L1","FINISHED","me",200,true)), List.of(new Snap("L1","FINISHED","me",200,true)), "me"));`, true, "trap"),
      tc("Leader cũ là null không NPE", "leader=null->bob", "[]", `assertEq(List.of(), Solution.detectEvents(List.of(new Snap("L1","RUNNING",null,100,false)), List.of(new Snap("L1","RUNNING","bob",150,false)), "me"));`, true, "edge"),
      tc("Vừa bị vượt vừa kết thúc cùng nhịp", "me->bob + FINISHED", "[\"OUTBID:L1:250\",\"ENDED:L1\"]", `assertEq(List.of("OUTBID:L1:250","ENDED:L1"), Solution.detectEvents(List.of(new Snap("L1","RUNNING","me",200,true)), List.of(new Snap("L1","FINISHED","bob",250,true)), "me"));`, true, "edge")
    ],
    stepExplanation: ["Bỏ qua nếu `prev` rỗng.", "Tạo `Map` theo `id`, phát hiện chuyển trạng thái thay vì chỉ kiểm tra trạng thái hiện tại."],
    commonMistakes: ["Báo `WON` lặp lại ở mọi lần refresh vì quên kiểm tra `old.status()` phải là `RUNNING`."],
    followUp: ["Trong 8SYSTEM, sau khi `detectRealDiffEvents` phát hiện bị vượt giá, thông báo toast hiển thị trên luồng nào?"]
  }),

  makeProblem({
    id: "P1-13", title: "Tự viết bộ dựng chuỗi điểm dữ liệu cho biểu đồ AreaChart",
    member: "tuan", part: "p1", mandatory: true, priority: "A", category: "implement", difficulty: "Cơ bản", targetMinutes: 10,
    topics: ["Data Transformation", "Sorting", "Charting"],
    btlLink: "RoomController dựng `XYChart.Series` gồm điểm mở phiên `(start, opening)` nối tiếp các điểm `(bid.time, bid.amount)`.",
    relatedClass: "RoomController", relatedMethod: "show(Auction a)", sourcePath: "src/Client/controller/RoomController.java", slide: 6,
    description: "Viết `buildChartPoints(long start, long opening, long[][] bids)` (mỗi phần tử `bids[i] = {time, amount}`):\n- Luôn thêm điểm đầu `(start, opening)`.\n- Với các lượt đặt giá: nếu có nhiều lượt cùng mốc `time`, gộp giữ mức `amount` cao nhất tại mốc đó (tránh đoạn thẳng dựng đứng trùng trục X), và sắp xếp các điểm theo `time` tăng dần.\n- Trả về danh sách chuỗi `\"time:amount\"`.",
    contract: "public static List<String> buildChartPoints(long start, long opening, long[][] bids)",
    constraints: ["bids có thể rỗng", "time của các bid >= start"],
    examples: [{ input: "start=1000, opening=500, bids=[[2000,600],[2000,650],[3000,700]]", output: "[\"1000:500\",\"2000:650\",\"3000:700\"]" }],
    starterCode: `import java.util.*;

public class Solution {
    public static List<String> buildChartPoints(long start, long opening, long[][] bids) {
        // TODO: Dùng TreeMap gộp trùng mốc thời gian và giữ mức cao nhất
        return List.of();
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static List<String> buildChartPoints(long start, long opening, long[][] bids) {
        TreeMap<Long, Long> byTime = new TreeMap<>();
        byTime.put(start, opening);
        if (bids != null) {
            for (long[] b : bids) {
                byTime.merge(b[0], b[1], Math::max);
            }
        }
        List<String> res = new ArrayList<>(byTime.size());
        for (var e : byTime.entrySet()) res.add(e.getKey() + ":" + e.getValue());
        return res;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static List<String> buildChartPoints(long start, long opening, long[][] bids) {
        List<String> res = new ArrayList<>();
        res.add(start + ":" + opening);
        for (long[] b : bids) res.add(b[0] + ":" + b[1]);
        return res;
    }
}`,
    hints: [
      "`TreeMap<Long, Long>` tự động sắp xếp khóa `time` tăng dần trong O(N log N).",
      "Dùng `byTime.merge(b[0], b[1], Math::max)` để giữ giá lớn nhất khi 2 lượt (ví dụ bid tay + auto-bid tức thì) rơi vào cùng 1 mili-giây!",
      "Đừng quên xử lý `bids == null` hoặc rỗng."
    ],
    guided: {
      prereq: "Sử dụng `TreeMap` và `Map.merge(..., Math::max)`.",
      pseudocode: "TreeMap m; m.put(start, opening); for b in bids: m.merge(b[0], b[1], Math::max); xuất key:value",
      lineNotes: ["Khi `bid()` kích hoạt ngay `resolve()` auto-bid trong cùng 1ms (trên Clock test hoặc máy nhanh), 2 điểm có cùng `time`!"]
    },
    tests: [
      tc("Chưa có lượt đặt", "bids=[]", "[\"1000:500\"]", `assertEq(List.of("1000:500"), Solution.buildChartPoints(1000L, 500L, new long[][]{}));`),
      tc("Gộp 2 lượt cùng mili-giây (auto-bid)", "[2000,600] & [2000,650]", "[\"1000:500\",\"2000:650\",\"3000:700\"]", `assertEq(List.of("1000:500","2000:650","3000:700"), Solution.buildChartPoints(1000L, 500L, new long[][]{{2000,600},{2000,650},{3000,700}}));`),
      tc("Đầu vào chưa sắp thứ tự thời gian", "[4000,800],[2000,600]", "tăng dần", `assertEq(List.of("1000:500","2000:600","4000:800"), Solution.buildChartPoints(1000L, 500L, new long[][]{{4000,800},{2000,600}}));`, true),
      tc("Bid trùng đúng mốc start", "[1000,550]", "[\"1000:550\"]", `assertEq(List.of("1000:550"), Solution.buildChartPoints(1000L, 500L, new long[][]{{1000,550}}));`, true, "edge"),
      tc("bids = null", "null", "[\"1000:500\"]", `assertEq(List.of("1000:500"), Solution.buildChartPoints(1000L, 500L, null));`, true, "edge"),
      tc("Nhiều lượt tăng đều", "3 bids", "4 điểm", `assertEq(List.of("0:100","10:120","20:150","30:200"), Solution.buildChartPoints(0L, 100L, new long[][]{{10,120},{20,150},{30,200}}));`, true)
    ],
    stepExplanation: ["`TreeMap.merge(time, amount, Math::max)` giải quyết gọn cả sắp xếp lẫn gộp trùng mốc thời gian."],
    commonMistakes: ["Thêm trực tiếp vào danh sách làm trùng trục X khi bid tay và auto-bid xảy ra cùng 1 mili-giây."],
    followUp: ["Tại sao trong `Room.fxml` biểu đồ `AreaChart` đặt `animated=\"false\"`?"]
  }),

  // ==================== 1 EDGE ====================
  makeProblem({
    id: "P1-14", title: "Xử lý trường hợp biên biểu mẫu đăng sản phẩm ListingDialog",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "edge", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["Form Validation", "Boundary Testing"],
    btlLink: "ListingDialog kiểm tra tên, mô tả, giá khởi điểm và khung giờ start/end trước khi gửi lệnh publish (khớp quy tắc AuctionManager.publish).",
    relatedClass: "ListingDialog", relatedMethod: "show(Window owner, Auction a)", sourcePath: "src/Client/controller/ListingDialog.java", slide: 7,
    description: "Viết `validateListing(String name, String desc, long opening, long start, long end, long now)` kiểm tra lần lượt đúng thứ tự biên của 8SYSTEM (`MAX_PRICE = 999_999_999_999_999L`):\n1) `name` null/blank hoặc sau strip có độ dài `> 100` → `\"NAME_ERR\"`.\n2) `desc` null/blank hoặc sau strip có độ dài `> 4000` → `\"DESC_ERR\"`.\n3) `opening <= 0` hoặc `opening >= MAX_PRICE` (chú ý: nhỏ hơn hẳn `MAX_PRICE`!) → `\"PRICE_ERR\"`.\n4) `start <= 0` hoặc `end <= Math.max(now, start)` → `\"TIME_ERR\"`.\n5) Hợp lệ → `\"OK\"`.",
    contract: "public static String validateListing(String name, String desc, long opening, long start, long end, long now)",
    constraints: ["opening phải thỏa 0 < opening < 999_999_999_999_999L"],
    examples: [{ input: "\"May anh\", \"Dep\", 100000, 1000, 5000, 2000", output: "\"OK\"" }, { input: "opening=MAX_PRICE", output: "\"PRICE_ERR\"" }],
    starterCode: `public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;
    public static String validateListing(String name, String desc, long opening, long start, long end, long now) {
        // TODO: Kiểm tra đầy đủ 4 nhóm biên
        return "OK";
    }
}`,
    referenceCode: `public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;
    public static String validateListing(String name, String desc, long opening, long start, long end, long now) {
        if (name == null || name.isBlank() || name.strip().length() > 100) return "NAME_ERR";
        if (desc == null || desc.isBlank() || desc.strip().length() > 4000) return "DESC_ERR";
        if (opening <= 0 || opening >= MAX_PRICE) return "PRICE_ERR";
        if (start <= 0 || end <= Math.max(now, start)) return "TIME_ERR";
        return "OK";
    }
}`,
    wrongCode: `public class Solution {
    public static final long MAX_PRICE = 999_999_999_999_999L;
    public static String validateListing(String name, String desc, long opening, long start, long end, long now) {
        if (name == null || name.isBlank() || name.length() > 100) return "NAME_ERR";
        if (desc == null || desc.isBlank()) return "DESC_ERR";
        if (opening <= 0 || opening > MAX_PRICE) return "PRICE_ERR";
        if (end <= start) return "TIME_ERR";
        return "OK";
    }
}`,
    hints: [
      "Nhớ kiểm tra độ dài sau khi `.strip()` (tên dài 100 ký tự có thêm dấu cách đầu/cuối vẫn hợp lệ!).",
      "Tại sao `opening >= MAX_PRICE` bị từ chối? Vì nếu opening == MAX_PRICE thì không ai đặt giá cao hơn được nữa!",
      "Điều kiện thời gian: `end` phải lớn hơn CẢ `start` LẪN `now` (`end > Math.max(now, start)`)."
    ],
    guided: {
      prereq: "Kiểm thử giá trị biên (Boundary Value Analysis): 0, 1, 100, 101, MAX_PRICE - 1, MAX_PRICE.",
      pseudocode: "check name(1..100 sau strip) -> desc(1..4000 sau strip) -> 0 < opening < MAX_PRICE -> start > 0 && end > max(now, start)",
      lineNotes: ["Kiểm tra khớp hoàn toàn dòng 84–88 của `AuctionManager.java`!"]
    },
    tests: [
      tc("Hợp lệ bình thường", "start < now < end", "\"OK\"", `assertEq("OK", Solution.validateListing("Fujifilm", "Tot", 100_000, 1000, 5000, 2000));`),
      tc("Biên tên đúng 100 ký tự + khoảng trắng", "100 chars + spaces", "\"OK\"", `assertEq("OK", Solution.validateListing("  " + "a".repeat(100) + "  ", "desc", 100, 1000, 2000, 500));`),
      tc("Biên tên 101 ký tự", "101 chars", "\"NAME_ERR\"", `assertEq("NAME_ERR", Solution.validateListing("a".repeat(101), "desc", 100, 1000, 2000, 500));`),
      tc("Biên opening == MAX_PRICE bị chặn", "MAX_PRICE", "\"PRICE_ERR\"", `assertEq("PRICE_ERR", Solution.validateListing("A", "B", Solution.MAX_PRICE, 1000, 2000, 500));`, true, "trap"),
      tc("Biên opening == MAX_PRICE - 1 hợp lệ", "MAX_PRICE - 1", "\"OK\"", `assertEq("OK", Solution.validateListing("A", "B", Solution.MAX_PRICE - 1, 1000, 2000, 500));`, true, "edge"),
      tc("end > start nhưng end <= now", "start=100, end=500, now=500", "\"TIME_ERR\"", `assertEq("TIME_ERR", Solution.validateListing("A", "B", 100, 100, 500, 500));`, true, "trap"),
      tc("Mô tả 4001 ký tự", "4001 chars", "\"DESC_ERR\"", `assertEq("DESC_ERR", Solution.validateListing("A", "x".repeat(4001), 100, 1000, 2000, 500));`, true, "edge"),
      tc("start == 0 bị chặn", "start=0", "\"TIME_ERR\"", `assertEq("TIME_ERR", Solution.validateListing("A", "B", 100, 0, 2000, 500));`, true, "edge")
    ],
    stepExplanation: ["Kiểm tra tuần tự từng trường với đúng toán tử biên `<` / `<=` / `>` / `>=`."],
    commonMistakes: ["Cho phép `opening == MAX_PRICE` làm phiên không bao giờ nhận được lượt đặt nào.", "Chỉ kiểm `end > start` mà quên `end > now`."],
    followUp: ["Nếu người bán chọn ảnh mới trong `ListingDialog` khi chỉnh sửa phiên, hệ thống xử lý thế nào nếu người bán KHÔNG đổi ảnh?"]
  }),

  // ==================== 2 CHANGE ====================
  makeProblem({
    id: "P1-15", title: "Thay đổi nghiệp vụ: Mở rộng Display.parseAmount() hỗ trợ hậu tố k và tr",
    member: "tuan", part: "p1", mandatory: true, priority: "A", category: "change", difficulty: "Trung bình", targetMinutes: 15,
    topics: ["Requirement Change", "Regex", "Exact Multiplication"],
    btlLink: "Giảng viên hỏi: 'Nếu người dùng gõ nhanh 750k hoặc 1.5tr trong ô đặt giá thì sửa Display.parseAmount thế nào mà vẫn an toàn?'",
    relatedClass: "Display", relatedMethod: "parseAmount(String raw)", sourcePath: "src/Client/state/Display.java", slide: 7,
    description: "Mở rộng `parseSmartAmount(String raw)` hỗ trợ:\n1) Mọi định dạng số nguyên cũ của `Display.parseAmount` (`750000`, `750.000`, `750,000`).\n2) Hậu tố `k` / `K` (nhân 1.000) chỉ nhận số nguyên dương trước `k` (ví dụ `750k` → `750000`, từ chối `1.5k` nếu không nguyên đồng hoặc chấp nhận tối đa 1 chữ số thập phân? Quy ước: hỗ trợ tối đa 1 chữ số thập phân cho cả `k` và `tr`, ví dụ `1.5k` → `1500`, `2.5tr` → `2500000`, `1.25tr` → ném `NumberFormatException` vì > 1 chữ số thập phân!).\n3) Dùng `Math.multiplyExact` để chống tràn `long` (nếu tràn ném `NumberFormatException`).\n4) Từ chối mọi chuỗi sai định dạng bằng `NumberFormatException`.",
    contract: "public static long parseSmartAmount(String raw)",
    constraints: ["Không dùng double để tránh sai số dấu phẩy động (VD 1.15 * 1_000_000)!"],
    examples: [{ input: "\"750k\"", output: "750000" }, { input: "\"2.5tr\"", output: "2500000" }],
    starterCode: `public class Solution {
    public static long parseSmartAmount(String raw) {
        // TODO: Hỗ trợ định dạng cũ + hậu tố k / tr (tối đa 1 số lẻ, tính bằng số nguyên)
        throw new UnsupportedOperationException();
    }
}`,
    referenceCode: `public class Solution {
    public static long parseSmartAmount(String raw) {
        if (raw == null) throw new NumberFormatException("empty");
        String t = raw.strip().replaceAll("\\\\s+", "").toLowerCase(java.util.Locale.ROOT);
        if (t.isEmpty()) throw new NumberFormatException("empty");
        try {
            if (t.endsWith("tr") || t.endsWith("k")) {
                long mult = t.endsWith("tr") ? 1_000_000L : 1_000L;
                String num = t.endsWith("tr") ? t.substring(0, t.length() - 2) : t.substring(0, t.length() - 1);
                if (num.matches("\\\\d+")) {
                    return Math.multiplyExact(Long.parseLong(num), mult);
                }
                if (num.matches("\\\\d+\\\\.\\\\d")) {
                    int dot = num.indexOf('.');
                    long whole = Long.parseLong(num.substring(0, dot));
                    long frac = Long.parseLong(num.substring(dot + 1));
                    return Math.addExact(Math.multiplyExact(whole, mult), frac * (mult / 10));
                }
                throw new NumberFormatException("bad suffix: " + raw);
            }
            if (t.matches("\\\\d+")) return Long.parseLong(t);
            if (t.matches("\\\\d{1,3}([.,_]\\\\d{3})+")) return Long.parseLong(t.replaceAll("[.,_]", ""));
        } catch (ArithmeticException e) {
            throw new NumberFormatException("overflow");
        }
        throw new NumberFormatException("invalid: " + raw);
    }
}`,
    wrongCode: `public class Solution {
    public static long parseSmartAmount(String raw) {
        String t = raw.strip().toLowerCase();
        if (t.endsWith("tr")) return (long)(Double.parseDouble(t.replace("tr","")) * 1_000_000);
        if (t.endsWith("k")) return (long)(Double.parseDouble(t.replace("k","")) * 1_000);
        return Long.parseLong(t.replace(".", ""));
    }
}`,
    hints: [
      "Tách phần nguyên và 1 chữ số thập phân trước dấu chấm, nhân hoàn toàn bằng `long` (`whole * mult + frac * (mult / 10)`).",
      "Dùng `Math.multiplyExact` và `Math.addExact`, bắt `ArithmeticException` và chuyển thành `NumberFormatException`.",
      "Vẫn phải giữ tương thích 100% với định dạng cũ như `\"8.500.000\"` và vẫn từ chối `\"120.5\"` (không có hậu tố)."
    ],
    guided: {
      prereq: "Tránh hoàn toàn kiểu `double` khi xử lý tiền tệ; dùng số nguyên + `Math.multiplyExact`.",
      pseudocode: "nếu kết thúc bằng tr/k -> tách whole & 1 chữ số frac -> whole*mult + frac*(mult/10)\nngược lại -> luật parseAmount cũ",
      lineNotes: ["Khi bảo vệ, nêu lý do KHÔNG dùng `double` cho tiền tệ là một điểm cộng lớn về tư duy kỹ thuật!"]
    },
    tests: [
      tc("Hậu tố k nguyên", "\"750k\"", "750000", `assertEq(750_000L, Solution.parseSmartAmount("750k"));`),
      tc("Hậu tố TR hoa + thập phân 1 số", "\"2.5TR\"", "2500000", `assertEq(2_500_000L, Solution.parseSmartAmount("2.5TR"));`),
      tc("Hậu tố k thập phân 1 số", "\"1.5k\"", "1500", `assertEq(1_500L, Solution.parseSmartAmount("1.5k"));`),
      tc("Giữ tương thích cũ", "\"8.500.000\"", "8500000", `assertEq(8_500_000L, Solution.parseSmartAmount("8.500.000"));`, true),
      tc("Từ chối > 1 chữ số lẻ", "\"1.25tr\"", "NumberFormatException", `assertThrowsType(() -> Solution.parseSmartAmount("1.25tr"), NumberFormatException.class);`, true, "trap"),
      tc("Từ chối số lẻ không hậu tố", "\"120.5\"", "NumberFormatException", `assertThrowsType(() -> Solution.parseSmartAmount("120.5"), NumberFormatException.class);`, true, "trap"),
      tc("Chống tràn long khi nhân tr", "\"99999999999999tr\"", "NumberFormatException", `assertThrowsType(() -> Solution.parseSmartAmount("99999999999999tr"), NumberFormatException.class);`, true, "edge"),
      tc("Hậu tố rỗng \"k\" bị từ chối", "\"k\"", "NumberFormatException", `assertThrowsType(() -> Solution.parseSmartAmount("k"), NumberFormatException.class);`, true, "edge")
    ],
    stepExplanation: ["Tách hậu tố `tr`/`k`, tính bằng số nguyên `Math.multiplyExact`/`addExact`, giữ nguyên luật cũ cho chuỗi không hậu tố."],
    commonMistakes: ["Ép kiểu sang `double` gây sai số làm tròn hoặc bỏ sót tràn `long`."],
    followUp: ["Nếu mở rộng cách nhập này ở Client, có cần thay đổi gì trong giao thức `Wire` hay `AuctionServer` không?"]
  }),

  makeProblem({
    id: "P1-16", title: "Thay đổi nghiệp vụ: Sắp xếp thông minh ưu tiên phiên sắp chốt (≤ 60s)",
    member: "tuan", part: "p1", mandatory: true, priority: "A", category: "change", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["Comparator", "Sorting", "UI Priority"],
    btlLink: "Giảng viên hỏi: 'Làm sao đưa các phiên RUNNING sắp hết giờ (≤ 60 giây) lên đầu danh sách phòng đấu để người mua không bỏ lỡ?'",
    relatedClass: "RoomController", relatedMethod: "render()", sourcePath: "src/Client/controller/RoomController.java", slide: 6,
    description: "Viết `rankLots(List<ItemLot> lots, long now)` sắp xếp bản sao mới của danh sách (KHÔNG sửa list gốc!) theo thứ tự ưu tiên:\n1) Nhóm 0: `RUNNING` và `0 < end - now <= 60_000` (sắp chốt trong 60s) → bên trong sắp theo `end` tăng dần.\n2) Nhóm 1: `RUNNING` còn lại → bên trong sắp theo `price` giảm dần.\n3) Nhóm 2: `OPEN` → bên trong sắp theo `end` tăng dần.\n4) Nhóm 3: các trạng thái khác → sắp theo `id` tăng dần.\nKhi đồng hạng trong cùng nhóm, phá hòa bằng `id` tăng dần. Trả về danh sách `id`.",
    contract: "public static List<String> rankLots(List<ItemLot> lots, long now)",
    constraints: ["Không mutate danh sách đầu vào", "Tránh phép trừ `a.end - b.end` gây tràn số (dùng Long.compare)"],
    examples: [{ input: "L1(RUNNING, +30s), L2(RUNNING, +5m, giá cao)", output: "[\"L1\", \"L2\"]" }],
    supportCode: `public record ItemLot(String id, String status, long price, long end) {}`,
    starterCode: `import java.util.*;

public class Solution {
    public static List<String> rankLots(List<ItemLot> lots, long now) {
        // TODO: Sắp xếp đa tiêu chí theo nhóm ưu tiên UI
        return List.of();
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    private static int tier(ItemLot l, long now) {
        if ("RUNNING".equals(l.status())) {
            long rem = l.end() - now;
            return (rem > 0 && rem <= 60_000L) ? 0 : 1;
        }
        return "OPEN".equals(l.status()) ? 2 : 3;
    }

    public static List<String> rankLots(List<ItemLot> lots, long now) {
        List<ItemLot> copy = new ArrayList<>(lots);
        copy.sort((a, b) -> {
            int ta = tier(a, now), tb = tier(b, now);
            if (ta != tb) return Integer.compare(ta, tb);
            int cmp = switch (ta) {
                case 0, 2 -> Long.compare(a.end(), b.end());
                case 1 -> Long.compare(b.price(), a.price());
                default -> 0;
            };
            return cmp != 0 ? cmp : a.id().compareTo(b.id());
        });
        return copy.stream().map(ItemLot::id).toList();
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static List<String> rankLots(List<ItemLot> lots, long now) {
        lots.sort(Comparator.comparingLong(ItemLot::price).reversed());
        return lots.stream().map(ItemLot::id).toList();
    }
}`,
    hints: [
      "Tách hàm phụ `tier(ItemLot l, long now)` trả về 0, 1, 2, 3 giúp Comparator cực kỳ gọn và dễ kiểm chứng.",
      "Nhớ tạo `new ArrayList<>(lots)` trước khi `sort` để không ném lỗi nếu đầu vào là `List.of(...)` bất biến!",
      "Luôn dùng `Long.compare` thay vì `(int)(a - b)`."
    ],
    guided: {
      prereq: "Viết `Comparator` nhiều tầng và không mutate tham số đầu vào bất biến.",
      pseudocode: "copy = new ArrayList<>(lots)\ncopy.sort theo tier -> khóa phụ từng tier -> id",
      lineNotes: ["Sắp xếp diễn ra ngay trong bộ nhớ Client (nhóm danh sách nhỏ) mà không cần thêm truy vấn SQL."]
    },
    tests: [
      tc("Ưu tiên phiên ≤60s trước phiên giá cao", "L1(+30s), L2(+300s, giá cao)", "[\"L1\",\"L2\"]", `var ls = List.of(new ItemLot("L2","RUNNING",9000,300_000), new ItemLot("L1","RUNNING",100,30_000)); assertEq(List.of("L1","L2"), Solution.rankLots(ls, 0));`),
      tc("Hai phiên sắp chốt sắp theo end tăng dần", "+45s vs +10s", "[\"L2\",\"L1\"]", `var ls = List.of(new ItemLot("L1","RUNNING",9000,45_000), new ItemLot("L2","RUNNING",100,10_000)); assertEq(List.of("L2","L1"), Solution.rankLots(ls, 0));`),
      tc("Đủ cả 4 nhóm ưu tiên", "4 tiers", "0->1->2->3", `var ls = List.of(new ItemLot("F1","FINISHED",9999,100), new ItemLot("O1","OPEN",500,200), new ItemLot("R2","RUNNING",5000,90_000), new ItemLot("R1","RUNNING",100,60_000)); assertEq(List.of("R1","R2","O1","F1"), Solution.rankLots(ls, 0));`),
      tc("Phiên RUNNING đã hết giờ (end <= now) không vào nhóm 0", "end==now", "nhóm 1", `var ls = List.of(new ItemLot("L1","RUNNING",100,1000), new ItemLot("L2","RUNNING",500,50_000)); assertEq(List.of("L2","L1"), Solution.rankLots(ls, 1000));`, true, "edge"),
      tc("Phá hòa bằng id tăng dần", "bằng giá ở nhóm 1", "[\"A\",\"B\"]", `var ls = List.of(new ItemLot("B","RUNNING",500,100_000), new ItemLot("A","RUNNING",500,100_000)); assertEq(List.of("A","B"), Solution.rankLots(ls, 0));`, true),
      tc("Không sửa danh sách gốc", "immutable List.of", "không ném exception", `var ls = List.of(new ItemLot("B","FINISHED",1,1), new ItemLot("A","FINISHED",1,1)); assertEq(List.of("A","B"), Solution.rankLots(ls, 0));`, true, "edge")
    ],
    stepExplanation: ["Phân 4 hạng ưu tiên, copy list để tránh lỗi với `List.of()`, so sánh an toàn bằng `Long.compare`."],
    commonMistakes: ["Gọi `lots.sort(...)` trực tiếp trên `List.of(...)` gây `UnsupportedOperationException`."],
    followUp: ["Trong JavaFX `TableView`, sắp xếp ở tầng dữ liệu trước khi đưa vào `ObservableList` có ưu điểm gì?"]
  }),

  // ==================== 2 EXAM ====================
  makeProblem({
    id: "P1-17", title: "[Đề thi P1 · #1] Bộ định dạng, kiểm tra nhập liệu & cảnh báo đồng hồ Anti-sniping",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "exam", difficulty: "Khó", targetMinutes: 25,
    topics: ["Display", "Validation", "Anti-sniping UI"],
    btlLink: "Tổng hợp Display + RoomController: phân tích tiền đặt, kiểm tra đủ lớn hơn giá hiện tại, định dạng đồng hồ và trạng thái khẩn cấp ≤ 10s.",
    relatedClass: "Display & RoomController", relatedMethod: "parseAmount / countdown / price / offer", sourcePath: "src/Client/state/Display.java", slide: 6,
    description: "Xây dựng lớp `Solution` gồm 3 phương thức phục vụ màn hình phòng đấu:\n1) `long parseAmount(String raw)`: chuẩn xác như `Display.parseAmount` (ném `NumberFormatException` khi sai).\n2) `String formatUrgency(long remainingMillis)`: trả `\"CLOSED|00:00:00\"` nếu `<= 0`; `\"SNIPE|\" + countdown` nếu `0 < remainingMillis <= 10_000` (vùng Anti-sniping!); `\"NORMAL|\" + countdown` nếu `> 10_000`.\n3) `String validateBidInput(String rawAmount, long currentPrice, long availableBalance)`: kiểm tra theo đúng thứ tự: parse lỗi → `\"FORMAT_ERR\"`; `<= currentPrice` → `\"LOW_BID\"`; `> availableBalance` → `\"NO_FUNDS\"`; hợp lệ → `\"OK:\" + amount`.",
    contract: "parseAmount(String), formatUrgency(long), validateBidInput(String, long, long)",
    constraints: ["Làm tròn lên giây cho countdown", "Hỗ trợ > 24h theo định dạng `%d ngày %02d:%02d:%02d`"],
    examples: [{ input: "formatUrgency(9500)", output: "\"SNIPE|00:00:10\"" }, { input: "validateBidInput(\"750.000\", 700000, 800000)", output: "\"OK:750000\"" }],
    starterCode: `public class Solution {
    public static long parseAmount(String raw) {
        throw new UnsupportedOperationException();
    }
    public static String formatUrgency(long remainingMillis) {
        throw new UnsupportedOperationException();
    }
    public static String validateBidInput(String rawAmount, long currentPrice, long availableBalance) {
        throw new UnsupportedOperationException();
    }
}`,
    referenceCode: `public class Solution {
    public static long parseAmount(String raw) {
        if (raw == null) throw new NumberFormatException("empty");
        String t = raw.strip().replaceAll("\\\\s+", "");
        if (t.isEmpty()) throw new NumberFormatException("empty");
        if (t.matches("\\\\d+")) return Long.parseLong(t);
        if (t.matches("\\\\d{1,3}([.,_]\\\\d{3})+")) return Long.parseLong(t.replaceAll("[.,_]", ""));
        throw new NumberFormatException("invalid");
    }
    private static String countdown(long rem) {
        long secs = rem <= 0 ? 0 : (rem + 999) / 1000;
        long d = secs / 86_400, h = (secs % 86_400) / 3600, m = (secs % 3600) / 60, s = secs % 60;
        return d > 0 ? "%d ngày %02d:%02d:%02d".formatted(d, h, m, s) : "%02d:%02d:%02d".formatted(h, m, s);
    }
    public static String formatUrgency(long remainingMillis) {
        if (remainingMillis <= 0) return "CLOSED|00:00:00";
        String tag = remainingMillis <= 10_000L ? "SNIPE|" : "NORMAL|";
        return tag + countdown(remainingMillis);
    }
    public static String validateBidInput(String rawAmount, long currentPrice, long availableBalance) {
        final long amt;
        try { amt = parseAmount(rawAmount); }
        catch (NumberFormatException e) { return "FORMAT_ERR"; }
        if (amt <= currentPrice) return "LOW_BID";
        if (amt > availableBalance) return "NO_FUNDS";
        return "OK:" + amt;
    }
}`,
    wrongCode: `public class Solution {
    public static long parseAmount(String raw) { return Long.parseLong(raw.replace(".", "")); }
    public static String formatUrgency(long r) { return r <= 0 ? "CLOSED|00:00:00" : "NORMAL|00:00:10"; }
    public static String validateBidInput(String raw, long cur, long bal) { return "OK:" + raw; }
}`,
    hints: [
      "Tách hàm phụ `countdown(long rem)` giống bài P1-04 để tái sử dụng.",
      "Biên `remainingMillis == 10_000L` thuộc vùng `SNIPE|` (khớp `end - now <= 10_000` của Server).",
      "Trong `validateBidInput`, bắt `NumberFormatException` từ `parseAmount` rồi kiểm `amt <= currentPrice` trước `amt > availableBalance`."
    ],
    guided: {
      prereq: "Kết hợp 3 phần quan trọng nhất của `Display` và `RoomController`.",
      pseudocode: "parseAmount -> regex strict\nformatUrgency -> <=0 CLOSED, <=10_000 SNIPE, else NORMAL\nvalidateBidInput -> try parse -> <=cur LOW_BID -> >bal NO_FUNDS -> OK",
      lineNotes: ["Trong thi thực hành (Defense Mode), không được mở gợi ý hay AI Mentor."]
    },
    tests: [
      tc("parseAmount dấu chấm", "\"1.250.000\"", "1250000", `assertEq(1_250_000L, Solution.parseAmount("1.250.000"));`),
      tc("parseAmount từ chối số lẻ", "\"12.5\"", "NFE", `assertThrowsType(() -> Solution.parseAmount("12.5"), NumberFormatException.class);`),
      tc("formatUrgency vùng SNIPE 9500ms", "9500", "\"SNIPE|00:00:10\"", `assertEq("SNIPE|00:00:10", Solution.formatUrgency(9500));`),
      tc("formatUrgency biên đúng 10000ms", "10000", "\"SNIPE|00:00:10\"", `assertEq("SNIPE|00:00:10", Solution.formatUrgency(10_000));`, true, "edge"),
      tc("formatUrgency 10001ms ra NORMAL", "10001", "\"NORMAL|00:00:11\"", `assertEq("NORMAL|00:00:11", Solution.formatUrgency(10_001));`, true, "edge"),
      tc("formatUrgency <= 0", "-10", "\"CLOSED|00:00:00\"", `assertEq("CLOSED|00:00:00", Solution.formatUrgency(-10));`, true),
      tc("formatUrgency > 1 ngày", "90061000", "\"NORMAL|1 ngày 01:01:01\"", `assertEq("NORMAL|1 ngày 01:01:01", Solution.formatUrgency(90_061_000L));`, true),
      tc("validateBidInput hợp lệ", "\"750.000\", 700000, 800000", "\"OK:750000\"", `assertEq("OK:750000", Solution.validateBidInput("750.000", 700_000, 800_000));`),
      tc("validateBidInput sai định dạng", "\"750.5\"", "\"FORMAT_ERR\"", `assertEq("FORMAT_ERR", Solution.validateBidInput("750.5", 700_000, 800_000));`, true),
      tc("validateBidInput giá bằng hiện tại", "\"700.000\", 700000", "\"LOW_BID\"", `assertEq("LOW_BID", Solution.validateBidInput("700.000", 700_000, 900_000));`, true, "edge"),
      tc("validateBidInput không đủ khả dụng", "\"900.000\", 700000, 800000", "\"NO_FUNDS\"", `assertEq("NO_FUNDS", Solution.validateBidInput("900.000", 700_000, 800_000));`, true),
      tc("validateBidInput bằng đúng số dư khả dụng", "\"800.000\", 700000, 800000", "\"OK:800000\"", `assertEq("OK:800000", Solution.validateBidInput("800.000", 700_000, 800_000));`, true, "edge")
    ],
    stepExplanation: ["Ghép đủ parser, đồng hồ anti-sniping và bộ tiền kiểm phía Client."],
    commonMistakes: ["Quên biên `amt == currentPrice` phải trả `LOW_BID` và `amt == availableBalance` là hợp lệ."],
    followUp: ["Nếu Client đã qua `validateBidInput` là `OK`, những lý do nào có thể khiến Server vẫn từ chối lệnh `bid`?"]
  }),

  makeProblem({
    id: "P1-18", title: "[Đề thi P1 · #2] Bộ điều phối trạng thái phòng đấu RoomStateCoordinator",
    member: "tuan", part: "p1", mandatory: true, priority: "S", category: "exam", difficulty: "Khó", targetMinutes: 25,
    topics: ["State Management", "Coalescing", "Diffing", "Session Guard"],
    btlLink: "Tổng hợp cơ chế điều phối trung tâm của MainFx + RoomController: guard session, gộp refresh, phát hiện diff OUTBID/WON.",
    relatedClass: "RoomController & MainFx", relatedMethod: "refresh() / detectRealDiffEvents() / changed()", sourcePath: "src/Client/controller/RoomController.java", slide: 6,
    description: "Viết lớp `Solution` quản lý phiên phòng đấu của người dùng `me`:\n- Constructor `Solution(String sessionId, String me)`.\n- `boolean onPush(String fromSession)`: nếu `stopped` hoặc `!sessionId.equals(fromSession)` trả `false`; nếu đang `loading` thì đặt `again = true` và trả `false` (không mở thêm request); ngược lại đặt `loading = true`, `fetchCount++` và trả `true`.\n- `List<String> onFetchComplete(List<Snap> snapshot)`: đặt `loading = false`; nếu `stopped` trả `List.of()`; tính sự kiện diff (`OUTBID:<id>:<price>` và `WON:<id>`) so với snapshot trước (lần đầu không báo), cập nhật snapshot hiện tại; nếu `again` thì đặt `again = false`, `loading = true`, `fetchCount++`.\n- `void stop()`: đặt `stopped = true`.\n- `int getFetchCount()`.",
    contract: "Solution(String sessionId, String me), onPush, onFetchComplete, stop, getFetchCount",
    constraints: ["Bảo vệ đúng mọi chuyển trạng thái sau stop()"],
    examples: [{ input: "onPush(s1)->true, onPush(s1)->false, onFetchComplete(...)->tự kích fetch #2", output: "getFetchCount()==2" }],
    supportCode: `public record Snap(String id, String status, String leader, long price) {}`,
    starterCode: `import java.util.*;

public class Solution {
    public Solution(String sessionId, String me) {
        // TODO
    }
    public boolean onPush(String fromSession) { throw new UnsupportedOperationException(); }
    public List<String> onFetchComplete(List<Snap> snapshot) { throw new UnsupportedOperationException(); }
    public void stop() { throw new UnsupportedOperationException(); }
    public int getFetchCount() { throw new UnsupportedOperationException(); }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    private final String sessionId, me;
    private boolean stopped, loading, again;
    private int fetchCount;
    private Map<String, Snap> prev;

    public Solution(String sessionId, String me) {
        this.sessionId = sessionId;
        this.me = me;
    }
    public boolean onPush(String fromSession) {
        if (stopped || !Objects.equals(sessionId, fromSession)) return false;
        if (loading) { again = true; return false; }
        loading = true;
        fetchCount++;
        return true;
    }
    public List<String> onFetchComplete(List<Snap> snapshot) {
        loading = false;
        if (stopped) return List.of();
        List<String> events = new ArrayList<>();
        if (prev != null && snapshot != null) {
            for (Snap cur : snapshot) {
                Snap old = prev.get(cur.id());
                if (old == null) continue;
                if (me.equals(old.leader()) && cur.leader() != null && !me.equals(cur.leader()) && cur.price() > old.price()) {
                    events.add("OUTBID:" + cur.id() + ":" + cur.price());
                }
                if ("RUNNING".equals(old.status()) && "FINISHED".equals(cur.status()) && me.equals(cur.leader())) {
                    events.add("WON:" + cur.id());
                }
            }
        }
        prev = new HashMap<>();
        if (snapshot != null) for (Snap s : snapshot) prev.put(s.id(), s);
        if (again) { again = false; loading = true; fetchCount++; }
        return events;
    }
    public void stop() { stopped = true; }
    public int getFetchCount() { return fetchCount; }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    private int fetchCount;
    public Solution(String s, String m) {}
    public boolean onPush(String f) { fetchCount++; return true; }
    public List<String> onFetchComplete(List<Snap> s) { return List.of(); }
    public void stop() {}
    public int getFetchCount() { return fetchCount; }
}`,
    hints: [
      "Phân biệt `prev == null` (chưa tải lần nào) với `prev` đã có dữ liệu.",
      "Chỉ đặt lại `again = false; loading = true; fetchCount++;` ở cuối `onFetchComplete` khi `!stopped`.",
      "Luôn kiểm tra `Objects.equals(sessionId, fromSession)` trong `onPush`."
    ],
    guided: {
      prereq: "Kết hợp quản lý phiên (MainFx) + gộp push (refresh) + diff snapshot (detectRealDiffEvents).",
      pseudocode: "onPush: check stopped & sessionId -> check loading -> set again / start fetch\nonFetchComplete: clear loading -> check stopped -> diff prev vs snapshot -> update prev -> if again start next fetch",
      lineNotes: ["Đây là toàn bộ xương sống vòng đời reactive của JavaFX Client!"]
    },
    tests: [
      tc("Từ chối push từ socket cũ", "onPush(old)", "false, fetch=0", `var c = new Solution("s2", "me"); assertFalse(c.onPush("s1"), "stale"); assertEq(0, c.getFetchCount());`),
      tc("Gộp 3 push thành 2 lượt tải", "3 push + 1 complete", "fetchCount=2", `var c = new Solution("s1", "me"); assertTrue(c.onPush("s1"), "1st"); assertFalse(c.onPush("s1"), "2nd"); assertFalse(c.onPush("s1"), "3rd"); assertEq(1, c.getFetchCount()); c.onFetchComplete(List.of()); assertEq(2, c.getFetchCount());`),
      tc("Lần tải đầu không sinh sự kiện", "1st complete", "[]", `var c = new Solution("s1", "me"); c.onPush("s1"); assertEq(List.of(), c.onFetchComplete(List.of(new Snap("L1","FINISHED","me",500))));`),
      tc("Phát hiện OUTBID ở lần tải 2", "me->bob", "OUTBID", `var c = new Solution("s1", "me"); c.onPush("s1"); c.onFetchComplete(List.of(new Snap("L1","RUNNING","me",100))); c.onPush("s1"); assertEq(List.of("OUTBID:L1:200"), c.onFetchComplete(List.of(new Snap("L1","RUNNING","bob",200))));`),
      tc("Phát hiện WON ở lần tải 2", "RUNNING->FINISHED", "WON", `var c = new Solution("s1", "me"); c.onPush("s1"); c.onFetchComplete(List.of(new Snap("L1","RUNNING","me",300))); c.onPush("s1"); assertEq(List.of("WON:L1"), c.onFetchComplete(List.of(new Snap("L1","FINISHED","me",300))));`, true),
      tc("stop() chặn fetch kế tiếp khi có again", "push, push, stop, complete", "fetchCount=1", `var c = new Solution("s1", "me"); c.onPush("s1"); c.onPush("s1"); c.stop(); assertEq(List.of(), c.onFetchComplete(List.of(new Snap("L1","RUNNING","me",100)))); assertEq(1, c.getFetchCount());`, true, "edge"),
      tc("onPush(null) không NPE", "null", "false", `var c = new Solution("s1", "me"); assertFalse(c.onPush(null), "null");`, true, "edge"),
      tc("Không lặp lại WON ở lần 3", "FINISHED->FINISHED", "[]", `var c = new Solution("s1", "me"); c.onPush("s1"); c.onFetchComplete(List.of(new Snap("L1","RUNNING","me",100))); c.onPush("s1"); c.onFetchComplete(List.of(new Snap("L1","FINISHED","me",100))); c.onPush("s1"); assertEq(List.of(), c.onFetchComplete(List.of(new Snap("L1","FINISHED","me",100))));`, true, "trap")
    ],
    stepExplanation: ["Kết hợp 3 guard cốt lõi của tầng giao diện giúp app không bị đơ, không lặp request và không báo sai sự kiện."],
    commonMistakes: ["Quên cập nhật `prev` ở lần tải đầu tiên nên lần 2 cũng không phát hiện được diff."],
    followUp: ["Nếu người dùng đóng cửa sổ (`MainFx.stop()`), những tài nguyên nào trong `RoomController` cần được giải phóng?"]
  }),

  // ==================== 5 BACKUP (DỰ PHÒNG) ====================
  makeProblem({
    id: "P1-B1", title: "[Dự phòng] Ánh xạ vai trò tiếng Việt và nhãn nút chủ đề trong Display",
    member: "tuan", part: "p1", mandatory: false, priority: "B", category: "fill", difficulty: "Cơ bản", targetMinutes: 6,
    topics: ["Switch Expression", "UI Localization"],
    btlLink: "Display.role() chuyển mã vai trò BIDDER/SELLER/ADMIN sang nhãn tiếng Việt hiển thị trên thanh trạng thái.",
    relatedClass: "Display", relatedMethod: "role(String value)", sourcePath: "src/Client/state/Display.java", slide: 7,
    description: "Viết `roleLabel(String raw)`: `BIDDER` → `\"Người mua\"`, `SELLER` → `\"Người bán\"`, `ADMIN` → `\"Quản trị\"` (không phân biệt hoa thường, có strip); null hoặc lạ → `\"Không xác định\"`.",
    contract: "public static String roleLabel(String raw)",
    constraints: ["Xử lý an toàn với null"],
    examples: [{ input: "\"seller\"", output: "\"Người bán\"" }],
    starterCode: `public class Solution {
    public static String roleLabel(String raw) {
        // TODO
        return "";
    }
}`,
    referenceCode: `public class Solution {
    public static String roleLabel(String raw) {
        if (raw == null) return "Không xác định";
        return switch (raw.strip().toUpperCase(java.util.Locale.ROOT)) {
            case "BIDDER" -> "Người mua";
            case "SELLER" -> "Người bán";
            case "ADMIN" -> "Quản trị";
            default -> "Không xác định";
        };
    }
}`,
    wrongCode: `public class Solution { public static String roleLabel(String raw) { return raw.equals("BIDDER") ? "Người mua" : "Người bán"; } }`,
    hints: ["Kiểm tra raw == null trước.", "Chuẩn hóa bằng strip().toUpperCase(Locale.ROOT).", "Dùng switch expression với default."],
    guided: { prereq: "Switch expression Java 21.", pseudocode: "null -> Không xác định; switch(strip().toUpperCase())", lineNotes: ["Khớp Display.role()."] },
    tests: [
      tc("BIDDER", "\"BIDDER\"", "\"Người mua\"", `assertEq("Người mua", Solution.roleLabel("BIDDER"));`),
      tc("seller thường", "\" seller \"", "\"Người bán\"", `assertEq("Người bán", Solution.roleLabel(" seller "));`),
      tc("ADMIN", "\"admin\"", "\"Quản trị\"", `assertEq("Quản trị", Solution.roleLabel("admin"));`),
      tc("null", "null", "\"Không xác định\"", `assertEq("Không xác định", Solution.roleLabel(null));`, true),
      tc("Lạ", "\"GUEST\"", "\"Không xác định\"", `assertEq("Không xác định", Solution.roleLabel("GUEST"));`, true),
      tc("Rỗng", "\"\"", "\"Không xác định\"", `assertEq("Không xác định", Solution.roleLabel(""));`, true)
    ],
    stepExplanation: ["Chuẩn hóa chữ hoa và dùng switch expression có nhánh default."],
    commonMistakes: ["Quên kiểm tra null."],
    followUp: ["Làm sao CSS của 8SYSTEM đổi được toàn bộ màu khi `Display.toggleTheme()` được gọi?"]
  }),

  makeProblem({
    id: "P1-B2", title: "[Dự phòng] Tính xem trước ví AccountDialog trước khi nạp/rút",
    member: "tuan", part: "p1", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["UI Preview", "Wallet Math"],
    btlLink: "AccountDialog.updateAmountPreview() hiển thị trước số dư khả dụng dự kiến khi người dùng gõ số tiền nạp hoặc rút.",
    relatedClass: "AccountDialog", relatedMethod: "updateAmountPreview()", sourcePath: "src/Client/controller/AccountDialog.java", slide: 7,
    description: "Viết `previewAvailable(long balance, long held, long amount, boolean deposit)`:\n- Nếu `amount <= 0` → trả `-1`.\n- `available = balance - held`.\n- Nếu `deposit`: trả `available + amount` (nếu tràn `long` trả `-2`).\n- Nếu rút (`!deposit`): nếu `amount > available` trả `-3` (không đủ khả dụng), ngược lại trả `available - amount`.",
    contract: "public static long previewAvailable(long balance, long held, long amount, boolean deposit)",
    constraints: ["balance >= held >= 0"],
    examples: [{ input: "1000, 300, 500, false", output: "200" }, { input: "1000, 300, 800, false", output: "-3" }],
    starterCode: `public class Solution {
    public static long previewAvailable(long balance, long held, long amount, boolean deposit) {
        return -1;
    }
}`,
    referenceCode: `public class Solution {
    public static long previewAvailable(long balance, long held, long amount, boolean deposit) {
        if (amount <= 0) return -1;
        long avail = balance - held;
        if (deposit) {
            try { return Math.addExact(avail, amount); }
            catch (ArithmeticException e) { return -2; }
        }
        return amount > avail ? -3 : avail - amount;
    }
}`,
    wrongCode: `public class Solution { public static long previewAvailable(long b, long h, long a, boolean d) { return d ? b + a : b - a; } }`,
    hints: ["Số dư khả dụng là `balance - held`, KHÔNG phải `balance`!", "Dùng `Math.addExact` để bắt tràn số khi nạp.", "Rút vượt `avail` trả `-3`."],
    guided: { prereq: "Phân biệt tổng số dư `balance`, tiền ký quỹ `held` và khả dụng `available`.", pseudocode: "avail = balance - held; deposit ? addExact : (amount > avail ? -3 : avail - amount)", lineNotes: ["Khớp Wallet.available() trong Shared/model/Wallet.java."] },
    tests: [
      tc("Rút hợp lệ", "1000,300,500,false", "200", `assertEq(200L, Solution.previewAvailable(1000, 300, 500, false));`),
      tc("Rút vượt khả dụng dù <= balance", "1000,300,800,false", "-3", `assertEq(-3L, Solution.previewAvailable(1000, 300, 800, false));`),
      tc("Nạp hợp lệ", "1000,300,500,true", "1200", `assertEq(1200L, Solution.previewAvailable(1000, 300, 500, true));`),
      tc("Số tiền <= 0", "amount=0", "-1", `assertEq(-1L, Solution.previewAvailable(1000, 0, 0, true));`, true),
      tc("Rút đúng bằng khả dụng", "1000,300,700,false", "0", `assertEq(0L, Solution.previewAvailable(1000, 300, 700, false));`, true, "edge"),
      tc("Tràn long khi nạp", "MAX_VALUE, 0, 10, true", "-2", `assertEq(-2L, Solution.previewAvailable(Long.MAX_VALUE, 0, 10, true));`, true, "edge")
    ],
    stepExplanation: ["Luôn trừ `held` trước khi tính số dư khả dụng và dùng `Math.addExact`."],
    commonMistakes: ["Quên trừ `held` khiến người dùng tưởng rút được phần tiền đang ký quỹ."],
    followUp: ["Khi người dùng bấm Xác nhận rút tiền trong `AccountDialog`, mã nào được tạo để gửi kèm lên Server chống trừ 2 lần?"]
  }),

  makeProblem({
    id: "P1-B3", title: "[Dự phòng] Phân loại thông báo lỗi mạng vs lỗi nghiệp vụ trong LoginController",
    member: "tuan", part: "p1", mandatory: false, priority: "B", category: "reading", difficulty: "Cơ bản", targetMinutes: 7,
    topics: ["Exception Classification", "UX Error Copy"],
    btlLink: "AuctionClient biến lỗi nghiệp vụ từ Server thành IllegalArgumentException; LoginController dựa vào kiểu exception để hiển thị đúng nguyên nhân.",
    relatedClass: "LoginController", relatedMethod: "submit()", sourcePath: "src/Client/controller/LoginController.java", slide: 7,
    description: "Viết `formatError(Throwable ex, String host, int port)`:\n- Nếu `ex instanceof IllegalArgumentException` và message không null/blank → trả chính `ex.getMessage()`.\n- Ngược lại → trả `\"Không thể liên lạc với \" + host + \":\" + port`.",
    contract: "public static String formatError(Throwable ex, String host, int port)",
    constraints: ["Xử lý an toàn khi ex == null hoặc message == null"],
    examples: [{ input: "new IllegalArgumentException(\"Sai mật khẩu\")", output: "\"Sai mật khẩu\"" }],
    starterCode: `public class Solution {
    public static String formatError(Throwable ex, String host, int port) {
        return "";
    }
}`,
    referenceCode: `public class Solution {
    public static String formatError(Throwable ex, String host, int port) {
        if (ex instanceof IllegalArgumentException && ex.getMessage() != null && !ex.getMessage().isBlank()) {
            return ex.getMessage();
        }
        return "Không thể liên lạc với " + host + ":" + port;
    }
}`,
    wrongCode: `public class Solution { public static String formatError(Throwable ex, String host, int port) { return ex.getMessage(); } }`,
    hints: ["Kiểm tra `ex instanceof IllegalArgumentException`.", "Kiểm tra `ex.getMessage() != null && !ex.getMessage().isBlank()`.", "Mọi lỗi khác (IOException, TimeoutException, null) trả thông báo không liên lạc được."],
    guided: { prereq: "Toán tử `instanceof` và thiết kế thông báo lỗi thân thiện cho người dùng cuối.", pseudocode: "if IAE && msg non-blank -> msg else fallback host:port", lineNotes: ["Khớp dòng 310 LoginController.java."] },
    tests: [
      tc("Lỗi nghiệp vụ IAE", "IAE", "\"Tài khoản đã bị khóa.\"", `assertEq("Tài khoản đã bị khóa.", Solution.formatError(new IllegalArgumentException("Tài khoản đã bị khóa."), "127.0.0.1", 5050));`),
      tc("Lỗi IOException", "IOException", "fallback", `assertEq("Không thể liên lạc với 127.0.0.1:5050", Solution.formatError(new java.io.IOException("Connection refused"), "127.0.0.1", 5050));`),
      tc("IAE có message null", "IAE(null)", "fallback", `assertEq("Không thể liên lạc với 10.0.0.1:5050", Solution.formatError(new IllegalArgumentException(), "10.0.0.1", 5050));`, true),
      tc("ex là null", "null", "fallback", `assertEq("Không thể liên lạc với a:1", Solution.formatError(null, "a", 1));`, true),
      tc("TimeoutException", "Timeout", "fallback", `assertEq("Không thể liên lạc với h:5050", Solution.formatError(new java.util.concurrent.TimeoutException(), "h", 5050));`, true),
      tc("IAE message toàn dấu cách", "IAE(\"   \")", "fallback", `assertEq("Không thể liên lạc với h:5050", Solution.formatError(new IllegalArgumentException("   "), "h", 5050));`, true)
    ],
    stepExplanation: ["Chỉ hiển thị thẳng message của `IllegalArgumentException` vì đó là thông điệp tiếng Việt có kiểm soát từ `AuctionException` phía Server."],
    commonMistakes: ["Hiển thị nguyên stack message tiếng Anh của `IOException` ra màn hình."],
    followUp: ["Tại sao `AuctionClient` gói `reply.error()` thành `IllegalArgumentException`?"]
  }),

  makeProblem({
    id: "P1-B4", title: "[Dự phòng] Dựng dải băng chạy giá trực tiếp (Live Ticker) trong RoomController",
    member: "tuan", part: "p1", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["StringBuilder", "Streams"],
    btlLink: "Thanh Live Tape phía trên phòng đấu hiển thị tối đa 5 phiên RUNNING có giá cao nhất.",
    relatedClass: "RoomController", relatedMethod: "updateLiveTape()", sourcePath: "src/Client/controller/RoomController.java", slide: 6,
    description: "Viết `buildTicker(List<String[]> lots)` (mỗi phần tử `{name, status, priceStr}`):\n- Chỉ lấy các phiên `status.equals(\"RUNNING\")`.\n- Sắp theo giá trị số của `priceStr` giảm dần (bằng giá giữ nguyên thứ tự gốc? Dùng tên tăng dần).\n- Lấy tối đa 5 phiên, nối bằng `\"  •  \"` theo mẫu `\"name: priceStr\"`; nếu không có phiên nào trả `\"Chưa có phiên đang đấu\"`.",
    contract: "public static String buildTicker(List<String[]> lots)",
    constraints: ["priceStr là số nguyên dương dạng chuỗi"],
    examples: [{ input: "[[\"A\",\"RUNNING\",\"500\"],[\"B\",\"RUNNING\",\"900\"]]", output: "\"B: 900  •  A: 500\"" }],
    starterCode: `import java.util.*;
public class Solution {
    public static String buildTicker(List<String[]> lots) {
        return "";
    }
}`,
    referenceCode: `import java.util.*;
import java.util.stream.*;
public class Solution {
    public static String buildTicker(List<String[]> lots) {
        if (lots == null) return "Chưa có phiên đang đấu";
        List<String> items = lots.stream()
            .filter(l -> "RUNNING".equals(l[1]))
            .sorted(Comparator.<String[]>comparingLong(l -> Long.parseLong(l[2])).reversed().thenComparing(l -> l[0]))
            .limit(5)
            .map(l -> l[0] + ": " + l[2])
            .toList();
        return items.isEmpty() ? "Chưa có phiên đang đấu" : String.join("  •  ", items);
    }
}`,
    wrongCode: `import java.util.*;
public class Solution { public static String buildTicker(List<String[]> lots) { return String.join(" • ", lots.stream().map(l -> l[0]).toList()); } }`,
    hints: ["Lọc `RUNNING`, sắp theo `Long.parseLong(l[2])` giảm dần, `limit(5)`.", "Phá hòa bằng tên `l[0]` tăng dần.", "Danh sách rỗng trả `\"Chưa có phiên đang đấu\"`."],
    guided: { prereq: "Java Stream pipeline: filter → sorted → limit → map → joining.", pseudocode: "filter RUNNING -> sort price desc, name asc -> limit 5 -> join(\"  •  \")", lineNotes: ["Stream ngắn gọn, không mutate list gốc."] },
    tests: [
      tc("2 phiên RUNNING", "A:500, B:900", "\"B: 900  •  A: 500\"", `assertEq("B: 900  •  A: 500", Solution.buildTicker(List.of(new String[]{"A","RUNNING","500"}, new String[]{"B","RUNNING","900"})));`),
      tc("Không có phiên RUNNING", "OPEN only", "empty msg", `assertEq("Chưa có phiên đang đấu", Solution.buildTicker(List.<String[]>of(new String[]{"A","OPEN","500"})));`),
      tc("Giới hạn tối đa 5 phiên", "7 phiên", "5 phiên cao nhất", `var ls = new ArrayList<String[]>(); for(int i=1;i<=7;i++) ls.add(new String[]{"L"+i,"RUNNING",""+(i*100)}); assertEq("L7: 700  •  L6: 600  •  L5: 500  •  L4: 400  •  L3: 300", Solution.buildTicker(ls));`, true),
      tc("Bằng giá phá hòa theo tên", "B:500, A:500", "A trước B", `assertEq("A: 500  •  B: 500", Solution.buildTicker(List.of(new String[]{"B","RUNNING","500"}, new String[]{"A","RUNNING","500"})));`, true),
      tc("Input null", "null", "empty msg", `assertEq("Chưa có phiên đang đấu", Solution.buildTicker(null));`, true, "edge"),
      tc("Lọc bỏ FINISHED & CANCELED", "mixed", "chỉ RUNNING", `assertEq("X: 100", Solution.buildTicker(List.of(new String[]{"Z","FINISHED","999"}, new String[]{"X","RUNNING","100"}, new String[]{"Y","CANCELED","888"})));`, true)
    ],
    stepExplanation: ["Dùng Stream lọc, sắp xếp, cắt top 5 và nối chuỗi sạch."],
    commonMistakes: ["So sánh `priceStr` theo thứ tự từ điển (\"90\" > \"100\") thay vì `Long.parseLong`."],
    followUp: ["Vì sao phải dùng `Long.parseLong` thay vì so sánh chuỗi số?"]
  }),

  makeProblem({
    id: "P1-B5", title: "[Dự phòng · Full Program] Bộ chuẩn hóa bảng tóm tắt phiên từ stdin",
    member: "tuan", part: "p1", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 12,
    judgeType: "java-program", className: "Main",
    topics: ["Stdin/Stdout", "Display Formatting"],
    btlLink: "Luyện chế độ Java Full Program (đọc stdin / ghi stdout) áp dụng quy tắc định dạng Display của P1.",
    relatedClass: "Display", relatedMethod: "price() & countdown()", sourcePath: "src/Client/state/Display.java", slide: 7,
    description: "Đọc từ `System.in`:\n- Dòng 1: số nguyên `n`.\n- `n` dòng tiếp theo: `id price remainingMillis` (cách nhau bởi dấu cách).\nIn ra `n` dòng theo mẫu: `id | <giá vi-VN> | <HH:MM:SS hoặc d ngày HH:MM:SS>` (chú ý không có dấu `₫` để dễ kiểm tra ASCII, dùng dấu chấm hàng nghìn theo `vi-VN` + ` VND`).",
    contract: "public class Main { public static void main(String[] args) }",
    constraints: ["1 <= n <= 50"],
    examples: [{ input: "1\nL1 8500000 5000", output: "L1 | 8.500.000 VND | 00:00:05" }],
    starterCode: `import java.text.NumberFormat;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // TODO: Đọc n dòng và xuất bảng định dạng
    }
}`,
    referenceCode: `import java.text.NumberFormat;
import java.util.*;

public class Main {
    static String fmtTime(long rem) {
        long secs = rem <= 0 ? 0 : (rem + 999) / 1000;
        long d = secs / 86_400, h = (secs % 86_400) / 3600, m = (secs % 3600) / 60, s = secs % 60;
        return d > 0 ? "%d ngay %02d:%02d:%02d".formatted(d, h, m, s) : "%02d:%02d:%02d".formatted(h, m, s);
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        var nf = NumberFormat.getIntegerInstance(Locale.forLanguageTag("vi-VN"));
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            String id = sc.next();
            long price = sc.nextLong();
            long rem = sc.nextLong();
            sb.append(id).append(" | ").append(nf.format(price)).append(" VND | ").append(fmtTime(rem)).append("\\n");
        }
        System.out.print(sb);
    }
}`,
    wrongCode: `import java.util.*;
public class Main { public static void main(String[] a){ Scanner s=new Scanner(System.in); int n=s.nextInt(); for(int i=0;i<n;i++) System.out.println(s.next()+" "+s.nextLong()+" "+s.nextLong()); } }`,
    hints: ["Dùng Locale.forLanguageTag(\"vi-VN\") cho NumberFormat.", "Làm tròn lên giây bằng `(rem + 999) / 1000` khi `rem > 0`.", "Với `d > 0` in `%d ngay %02d:%02d:%02d`."],
    guided: { prereq: "Đọc input bằng Scanner và định dạng xuất bằng StringBuilder.", pseudocode: "đọc n -> lặp n dòng đọc id, price, rem -> in id | price VND | countdown", lineNotes: ["Bài này kiểm chứng trực tiếp chế độ Java Full Program (stdin/stdout) + Custom Input!"] },
    tests: [
      ioTc("1 phiên cơ bản", "1\nL1 8500000 5000\n", "L1 | 8.500.000 VND | 00:00:05"),
      ioTc("Làm tròn lên và hết giờ", "2\nA 650000 1\nB 1000000 -50\n", "A | 650.000 VND | 00:00:01\nB | 1.000.000 VND | 00:00:00"),
      ioTc("Trên 1 ngày", "1\nC 2400000 90061000\n", "C | 2.400.000 VND | 1 ngay 01:01:01", true),
      ioTc("Giá 0", "1\nD 0 0\n", "D | 0 VND | 00:00:00", true, "edge"),
      ioTc("Giá hàng tỷ", "1\nE 1500000000 3661000\n", "E | 1.500.000.000 VND | 01:01:01", true),
      ioTc("Nhiều dòng", "3\nX 100 1000\nY 200 1001\nZ 300 60000\n", "X | 100 VND | 00:00:01\nY | 200 VND | 00:00:02\nZ | 300 VND | 00:01:00", true)
    ],
    stepExplanation: ["Đọc từng dòng bằng Scanner, dùng `NumberFormat` theo `vi-VN` và công thức làm tròn lên giây."],
    commonMistakes: ["Quên dùng `nextLong()` nên tràn `int` với giá hàng tỷ."],
    followUp: ["So sánh ưu/nhược điểm giữa Java Method Challenge và Java Full Program khi luyện bảo vệ?"]
  })
];
