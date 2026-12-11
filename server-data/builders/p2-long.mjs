import { makeProblem, tc, ioTc } from "./_schema.mjs";

// LONG — P2 (OOP, Model & UserService): 18 bắt buộc + 5 dự phòng = 23 bài
// Bắt buộc: 3 reading, 3 fill, 3 debug, 4 implement, 1 edge, 2 change, 2 exam
export const P2_PROBLEMS = [
  // ==================== 3 READING ====================
  makeProblem({
    id: "P2-01", title: "Đọc hiểu cây kế thừa Entity / User / Item & Dynamic Dispatch",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "reading", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["OOP Inheritance", "Polymorphism", "Dynamic Dispatch"],
    btlLink: "User.of(id, role) và ItemFactory.create(...) trả về lớp con cụ thể dưới kiểu tham chiếu lớp cha abstract.",
    relatedClass: "User & Item", relatedMethod: "User.of() / ItemFactory.create()", sourcePath: "src/Shared/model/User.java", slide: 8,
    description: "Cho sẵn mã nguồn 8SYSTEM với `Entity`, `User` (`Bidder`/`Seller`/`Admin`) và `Item` (`Electronics`/`Art`/`Vehicle`).\nViết hàm `inspect(String kind, String subType, String id)` trả về chuỗi mô tả hành vi đa hình:\n- Nếu `kind.equals(\"USER\")`: tạo đối tượng theo `subType` (`BIDDER`/`SELLER`/`ADMIN`) và trả `\"<SimpleClassName>:<id>:<role>\"` (ví dụ `\"Bidder:alice:BIDDER\"`).\n- Nếu `kind.equals(\"ITEM\")`: tạo đối tượng theo `subType` (`ELECTRONICS`/`ART`/`VEHICLE`) và trả `\"<SimpleClassName>:<id>:<VietnameseLabel>\"` (`Điện tử` / `Nghệ thuật` / `Phương tiện`).\n- Nếu `subType` không hợp lệ → trả `\"INVALID\"`.",
    contract: "public static String inspect(String kind, String subType, String id)",
    constraints: ["Thể hiện đúng tên lớp con thực tế lúc chạy (getClass().getSimpleName())"],
    examples: [{ input: "\"USER\", \"SELLER\", \"nhaban\"", output: "\"Seller:nhaban:SELLER\"" }, { input: "\"ITEM\", \"ART\", \"I1\"", output: "\"Art:I1:Nghệ thuật\"" }],
    starterCode: `public class Solution {
    public static String inspect(String kind, String subType, String id) {
        // TODO: Mô phỏng cây kế thừa Entity <- User / Item và dynamic dispatch
        return "";
    }
}`,
    referenceCode: `public class Solution {
    interface Entity { String id(); }
    static abstract class User implements Entity {
        private final String id;
        protected User(String id) { this.id = id; }
        public final String id() { return id; }
        public abstract String role();
    }
    static final class Bidder extends User { Bidder(String id){ super(id); } public String role(){ return "BIDDER"; } }
    static final class Seller extends User { Seller(String id){ super(id); } public String role(){ return "SELLER"; } }
    static final class Admin  extends User { Admin(String id){ super(id); }  public String role(){ return "ADMIN"; } }

    static abstract class Item implements Entity {
        private final String id;
        protected Item(String id) { this.id = id; }
        public final String id() { return id; }
        public abstract String label();
    }
    static final class Electronics extends Item { Electronics(String id){ super(id); } public String label(){ return "Điện tử"; } }
    static final class Art         extends Item { Art(String id){ super(id); }         public String label(){ return "Nghệ thuật"; } }
    static final class Vehicle     extends Item { Vehicle(String id){ super(id); }     public String label(){ return "Phương tiện"; } }

    public static String inspect(String kind, String subType, String id) {
        if (kind == null || subType == null || id == null) return "INVALID";
        if ("USER".equals(kind)) {
            User u = switch (subType) {
                case "BIDDER" -> new Bidder(id);
                case "SELLER" -> new Seller(id);
                case "ADMIN" -> new Admin(id);
                default -> null;
            };
            return u == null ? "INVALID" : u.getClass().getSimpleName() + ":" + u.id() + ":" + u.role();
        }
        if ("ITEM".equals(kind)) {
            Item it = switch (subType) {
                case "ELECTRONICS" -> new Electronics(id);
                case "ART" -> new Art(id);
                case "VEHICLE" -> new Vehicle(id);
                default -> null;
            };
            return it == null ? "INVALID" : it.getClass().getSimpleName() + ":" + it.id() + ":" + it.label();
        }
        return "INVALID";
    }
}`,
    wrongCode: `public class Solution {
    public static String inspect(String kind, String subType, String id) {
        return subType + ":" + id;
    }
}`,
    hints: [
      "Biến kiểu cha `User u` trỏ tới đối tượng `new Bidder(id)` trên Heap; `u.getClass().getSimpleName()` trả về `Bidder`.",
      "Nhãn tiếng Việt trong `Item.Category`: ELECTRONICS -> Điện tử, ART -> Nghệ thuật, VEHICLE -> Phương tiện.",
      "Xử lý nhánh `default` và `null` trả về `\"INVALID\"`."
    ],
    guided: {
      prereq: "Phân biệt kiểu khai báo (compile-time type `User`) và kiểu thực tế trên Heap (runtime type `Bidder`).",
      pseudocode: "switch(kind): USER -> tạo Bidder/Seller/Admin; ITEM -> tạo Electronics/Art/Vehicle -> trả SimpleName:id:method()",
      lineNotes: ["Khi bảo vệ, hãy nhấn mạnh: gọi `u.role()` chạy đúng bản `@Override` của lớp con nhờ Dynamic Dispatch."]
    },
    tests: [
      tc("User Bidder", "USER, BIDDER, alice", "\"Bidder:alice:BIDDER\"", `assertEq("Bidder:alice:BIDDER", Solution.inspect("USER", "BIDDER", "alice"));`),
      tc("User Seller", "USER, SELLER, nhaban", "\"Seller:nhaban:SELLER\"", `assertEq("Seller:nhaban:SELLER", Solution.inspect("USER", "SELLER", "nhaban"));`),
      tc("Item Art", "ITEM, ART, I1", "\"Art:I1:Nghệ thuật\"", `assertEq("Art:I1:Nghệ thuật", Solution.inspect("ITEM", "ART", "I1"));`),
      tc("User Admin", "USER, ADMIN, admin", "\"Admin:admin:ADMIN\"", `assertEq("Admin:admin:ADMIN", Solution.inspect("USER", "ADMIN", "admin"));`, true),
      tc("Item Electronics & Vehicle", "ELECTRONICS / VEHICLE", "nhãn tiếng Việt", `assertEq("Electronics:E1:Điện tử", Solution.inspect("ITEM", "ELECTRONICS", "E1")); assertEq("Vehicle:V1:Phương tiện", Solution.inspect("ITEM", "VEHICLE", "V1"));`, true),
      tc("Loại không hợp lệ / null", "UNKNOWN / null", "\"INVALID\"", `assertEq("INVALID", Solution.inspect("USER", "GUEST", "x")); assertEq("INVALID", Solution.inspect(null, "ART", "x"));`, true, "edge")
    ],
    stepExplanation: ["Khai báo phân cấp kế thừa đúng 8SYSTEM và gọi phương thức trừu tượng đa hình."],
    commonMistakes: ["Trả nhầm tên enum viết hoa thay vì `SimpleClassName` (`Bidder`, `Electronics`)."],
    followUp: ["Tại sao `Entity` là `interface` còn `User` là `abstract class`? Nếu đổi `User` thành `interface` thì mất gì?"]
  }),

  makeProblem({
    id: "P2-02", title: "Đọc hiểu tính bất biến của record Auction & bẫy tham chiếu ArrayList",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "reading", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Java Record", "Immutability", "Defensive Copy"],
    btlLink: "Auction.java dùng `public Auction { bids = List.copyOf(bids); }` và `withState(...)` trả về record mới thay vì sửa record cũ.",
    relatedClass: "Auction", relatedMethod: "Auction() / withState() / price() / leader()", sourcePath: "src/Shared/model/Auction.java", slide: 9,
    description: "Cho 2 phiên bản `Auction`: `SafeAuction` (có `List.copyOf(bids)`) và `LeakyAuction` (không có defensive copy).\nMô phỏng kịch bản:\n1) Tạo `raw = new ArrayList<>(initialBids)`.\n2) Tạo `a1` từ `raw` (opening = `opening`).\n3) Bên ngoài gọi `raw.add(externalAdd)`.\n4) Tạo `a2 = a1.withNewBid(newBid)` (tạo danh sách mới từ `a1.bids` rồi thêm `newBid`).\nHãy viết `compareSafety(long opening, List<Long> initialBids, long externalAdd, long newBid)` trả về chuỗi `\"safe:<a1Price>,<a2Price>|leaky:<l1Price>,<l2Price>\"`.",
    contract: "public static String compareSafety(long opening, List<Long> initialBids, long externalAdd, long newBid)",
    constraints: ["initialBids có thể rỗng", "Không sửa initialBids đầu vào"],
    examples: [{ input: "100, [150], 999, 200", output: "\"safe:150,200|leaky:999,200\"" }],
    starterCode: `import java.util.*;

public class Solution {
    public static String compareSafety(long opening, List<Long> initialBids, long externalAdd, long newBid) {
        // TODO: So sánh hành vi record có List.copyOf và không có List.copyOf
        return "";
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    record Safe(long opening, List<Long> bids) {
        Safe { bids = List.copyOf(bids); }
        long price() { return bids.isEmpty() ? opening : bids.get(bids.size() - 1); }
        Safe withBid(long amt) {
            var next = new ArrayList<>(bids);
            next.add(amt);
            return new Safe(opening, next);
        }
    }
    record Leaky(long opening, List<Long> bids) {
        long price() { return bids.isEmpty() ? opening : bids.get(bids.size() - 1); }
        Leaky withBid(long amt) {
            var next = new ArrayList<>(bids);
            next.add(amt);
            return new Leaky(opening, next);
        }
    }
    public static String compareSafety(long opening, List<Long> initialBids, long externalAdd, long newBid) {
        var rawSafe = new ArrayList<>(initialBids);
        var s1 = new Safe(opening, rawSafe);
        rawSafe.add(externalAdd);
        var s2 = s1.withBid(newBid);

        var rawLeaky = new ArrayList<>(initialBids);
        var l1 = new Leaky(opening, rawLeaky);
        rawLeaky.add(externalAdd);
        var l2 = l1.withBid(newBid);

        return "safe:" + s1.price() + "," + s2.price() + "|leaky:" + l1.price() + "," + l2.price();
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static String compareSafety(long opening, List<Long> initialBids, long externalAdd, long newBid) {
        return "safe:" + opening + "," + newBid + "|leaky:" + opening + "," + newBid;
    }
}`,
    hints: [
      "Khi `initialBids` rỗng: `s1.price()` trả về `opening`, còn `l1.price()` bị rò rỉ nên trả về `externalAdd`!",
      "Định nghĩa `record Safe { Safe { bids = List.copyOf(bids); } }` vs `record Leaky` không copy.",
      "`price()` trả `bids.isEmpty() ? opening : bids.get(bids.size() - 1)`."
    ],
    guided: {
      prereq: "Bẫy shallow immutability của Java `record` khi chứa `List` khả biến.",
      pseudocode: "Safe copy list -> raw.add không ảnh hưởng s1; Leaky giữ tham chiếu raw -> raw.add sửa ngầm l1!",
      lineNotes: ["Nếu thầy cô hỏi: 'Record đã là final rồi sao còn cần List.copyOf?' — đây chính là câu trả lời hoàn hảo!"]
    },
    tests: [
      tc("Có sẵn 1 bid", "100, [150], 999, 200", "\"safe:150,200|leaky:999,200\"", `assertEq("safe:150,200|leaky:999,200", Solution.compareSafety(100, List.of(150L), 999, 200));`),
      tc("Ban đầu chưa có bid nào", "100, [], 999, 120", "\"safe:100,120|leaky:999,120\"", `assertEq("safe:100,120|leaky:999,120", Solution.compareSafety(100, List.of(), 999, 120));`),
      tc("Nhiều bid ban đầu", "50, [60,80], 10, 100", "\"safe:80,100|leaky:10,100\"", `assertEq("safe:80,100|leaky:10,100", Solution.compareSafety(50, List.of(60L, 80L), 10, 100));`),
      tc("externalAdd bằng opening", "100, [150], 100, 180", "\"safe:150,180|leaky:100,180\"", `assertEq("safe:150,180|leaky:100,180", Solution.compareSafety(100, List.of(150L), 100, 180));`, true),
      tc("Không làm thay đổi initialBids đầu vào", "List.of bất biến", "không lỗi", `var init = List.of(200L); assertEq("safe:200,300|leaky:500,300", Solution.compareSafety(100, init, 500, 300)); assertEq(1, init.size());`, true, "edge"),
      tc("Giá trị lớn kiểu long", "10 tỷ", "chính xác", `assertEq("safe:10000000000,12000000000|leaky:999,12000000000", Solution.compareSafety(10_000_000_000L, List.of(), 999L, 12_000_000_000L));`, true)
    ],
    stepExplanation: ["Minh họa trực tiếp sự khác biệt giữa defensive copy `List.copyOf` và giữ tham chiếu trực tiếp."],
    commonMistakes: ["Gán `bids = Collections.unmodifiableList(bids)` — cách này chỉ bọc view, sửa `raw` bên ngoài VẪN làm thay đổi view! Phải dùng `List.copyOf`."],
    followUp: ["`Collections.unmodifiableList(raw)` khác gì `List.copyOf(raw)` khi bên ngoài gọi `raw.add(...)`?"]
  }),

  makeProblem({
    id: "P2-03", title: "Đọc hiểu thứ tự kiểm tra bảo mật trong UserService.login()",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "reading", difficulty: "Trung bình", targetMinutes: 8,
    topics: ["Authentication Flow", "Security Enumeration"],
    btlLink: "UserService.login() kiểm tra mật khẩu sai/tài khoản không tồn tại TRƯỚC khi kiểm tra locked, tránh lộ thông tin tài khoản bị khóa cho người lạ.",
    relatedClass: "UserService", relatedMethod: "login(String name, String password)", sourcePath: "src/Server/service/UserService.java", slide: 8,
    description: "Cho trạng thái đầu vào của `loginCheck(boolean accountExists, boolean passwordValid, boolean passwordTooLong, boolean locked)`:\nMô phỏng chính xác thứ tự trong `UserService.login()`:\n1) Nếu `passwordTooLong || !accountExists || !passwordValid` → trả `\"BAD_CREDENTIALS\"` (cùng 1 thông báo chung, không lộ tài khoản có tồn tại hay bị khóa hay không!).\n2) Chỉ sau khi mật khẩu ĐÚNG mới kiểm tra `locked`: nếu `locked` → trả `\"LOCKED\"`.\n3) Ngược lại → trả `\"OK\"`.",
    contract: "public static String loginCheck(boolean accountExists, boolean passwordValid, boolean passwordTooLong, boolean locked)",
    constraints: ["Đảm bảo tài khoản bị khóa nhưng nhập sai mật khẩu vẫn trả BAD_CREDENTIALS"],
    examples: [{ input: "true, false, false, true", output: "\"BAD_CREDENTIALS\"" }, { input: "true, true, false, true", output: "\"LOCKED\"" }],
    starterCode: `public class Solution {
    public static String loginCheck(boolean accountExists, boolean passwordValid, boolean passwordTooLong, boolean locked) {
        // TODO: Theo đúng thứ tự kiểm tra bảo mật của UserService.login()
        return "";
    }
}`,
    referenceCode: `public class Solution {
    public static String loginCheck(boolean accountExists, boolean passwordValid, boolean passwordTooLong, boolean locked) {
        if (passwordTooLong || !accountExists || !passwordValid) return "BAD_CREDENTIALS";
        if (locked) return "LOCKED";
        return "OK";
    }
}`,
    wrongCode: `public class Solution {
    public static String loginCheck(boolean accountExists, boolean passwordValid, boolean passwordTooLong, boolean locked) {
        if (!accountExists) return "NOT_FOUND";
        if (locked) return "LOCKED";
        return passwordValid ? "OK" : "BAD_CREDENTIALS";
    }
}`,
    hints: [
      "KHÔNG kiểm tra `locked` trước khi xác minh mật khẩu đúng!",
      "Kiểm tra `passwordTooLong` (độ dài > 128) trước để chống DoS băm PBKDF2 trên chuỗi dài 10 MB.",
      "Gộp `!accountExists || !passwordValid || passwordTooLong` về cùng 1 mã `BAD_CREDENTIALS`."
    ],
    guided: {
      prereq: "Nguyên tắc chống Account Enumeration và chống DoS khi băm PBKDF2.",
      pseudocode: "nếu tooLong || !exists || !valid -> BAD_CREDENTIALS\nnếu locked -> LOCKED\nreturn OK",
      lineNotes: ["Bởi vì PBKDF2 chạy 210.000 vòng, nếu không chặn `password.length() > 128` kẻ tấn công có thể gửi mật khẩu dài hàng megabyte làm treo CPU Server!"]
    },
    tests: [
      tc("Đăng nhập thành công", "exists, valid, !tooLong, !locked", "\"OK\"", `assertEq("OK", Solution.loginCheck(true, true, false, false));`),
      tc("Đúng mật khẩu nhưng bị khóa", "exists, valid, !tooLong, locked", "\"LOCKED\"", `assertEq("LOCKED", Solution.loginCheck(true, true, false, true));`),
      tc("Bị khóa nhưng sai mật khẩu -> KHÔNG lộ LOCKED", "exists, !valid, !tooLong, locked", "\"BAD_CREDENTIALS\"", `assertEq("BAD_CREDENTIALS", Solution.loginCheck(true, false, false, true));`, false, "trap"),
      tc("Không tồn tại tài khoản", "!exists", "\"BAD_CREDENTIALS\"", `assertEq("BAD_CREDENTIALS", Solution.loginCheck(false, false, false, false));`, true),
      tc("Mật khẩu quá 128 ký tự (chống DoS)", "tooLong=true", "\"BAD_CREDENTIALS\"", `assertEq("BAD_CREDENTIALS", Solution.loginCheck(true, true, true, false));`, true, "edge"),
      tc("Quá dài + bị khóa vẫn trả BAD_CREDENTIALS", "tooLong + locked", "\"BAD_CREDENTIALS\"", `assertEq("BAD_CREDENTIALS", Solution.loginCheck(true, true, true, true));`, true, "edge")
    ],
    stepExplanation: ["Kiểm giới hạn độ dài + xác thực mật khẩu trước khi báo trạng thái bị khóa."],
    commonMistakes: ["Báo riêng \"Không tìm thấy tài khoản\" hoặc kiểm `locked` trước khi kiểm mật khẩu."],
    followUp: ["Tại sao `UserService.login()` phải chặn `password.length() > 128` trước khi gọi hàm `hash()`?"]
  }),

  // ==================== 3 FILL ====================
  makeProblem({
    id: "P2-04", title: "Điền code Factory Pattern cho User.of() và ItemFactory.create()",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "fill", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["Factory Pattern", "Switch Expression", "Abstract Class"],
    btlLink: "User.of() và ItemFactory.create() gom điểm khởi tạo lớp con về 1 nơi duy nhất trong src/Shared/model.",
    relatedClass: "ItemFactory & User", relatedMethod: "create() / of()", sourcePath: "src/Shared/model/ItemFactory.java", slide: 8,
    description: "Hoàn thiện `User.of(String id, Role role)` và `ItemFactory.create(Category cat, String id, String name, String desc)` đúng như trong 8SYSTEM (ném `IllegalArgumentException` nếu enum là `null`).",
    contract: "Solution.createUser(id, role), Solution.createItem(cat, id, name, desc)",
    constraints: ["Dùng switch expression Java 21", "Không cho trả null"],
    examples: [{ input: "createItem(Category.ELECTRONICS, \"1\", \"Cam\", \"New\")", output: "instanceof Electronics" }],
    starterCode: `public class Solution {
    public enum Role { BIDDER, SELLER, ADMIN }
    public enum Category { ELECTRONICS, ART, VEHICLE }
    public interface Entity { String id(); }

    public static abstract class User implements Entity {
        private final String id;
        protected User(String id) { this.id = id; }
        public final String id() { return id; }
        public abstract Role role();
    }
    public static final class Bidder extends User { public Bidder(String id){ super(id); } public Role role(){ return Role.BIDDER; } }
    public static final class Seller extends User { public Seller(String id){ super(id); } public Role role(){ return Role.SELLER; } }
    public static final class Admin  extends User { public Admin(String id){ super(id); }  public Role role(){ return Role.ADMIN; } }

    public static abstract class Item implements Entity {
        private final String id, name, description;
        protected Item(String id, String name, String description) { this.id = id; this.name = name; this.description = description; }
        public final String id() { return id; }
        public final String name() { return name; }
        public final String description() { return description; }
        public abstract Category category();
    }
    public static final class Electronics extends Item { public Electronics(String id, String n, String d){ super(id,n,d); } public Category category(){ return Category.ELECTRONICS; } }
    public static final class Art         extends Item { public Art(String id, String n, String d){ super(id,n,d); }         public Category category(){ return Category.ART; } }
    public static final class Vehicle     extends Item { public Vehicle(String id, String n, String d){ super(id,n,d); }     public Category category(){ return Category.VEHICLE; } }

    public static User createUser(String id, Role role) {
        // TODO 1: kiểm tra role != null rồi dùng switch expression trả đúng lớp con
        return null;
    }
    public static Item createItem(Category cat, String id, String name, String desc) {
        // TODO 2: kiểm tra cat != null rồi dùng switch expression trả đúng lớp con
        return null;
    }
}`,
    referenceCode: `public class Solution {
    public enum Role { BIDDER, SELLER, ADMIN }
    public enum Category { ELECTRONICS, ART, VEHICLE }
    public interface Entity { String id(); }

    public static abstract class User implements Entity {
        private final String id;
        protected User(String id) { this.id = id; }
        public final String id() { return id; }
        public abstract Role role();
    }
    public static final class Bidder extends User { public Bidder(String id){ super(id); } public Role role(){ return Role.BIDDER; } }
    public static final class Seller extends User { public Seller(String id){ super(id); } public Role role(){ return Role.SELLER; } }
    public static final class Admin  extends User { public Admin(String id){ super(id); }  public Role role(){ return Role.ADMIN; } }

    public static abstract class Item implements Entity {
        private final String id, name, description;
        protected Item(String id, String name, String description) { this.id = id; this.name = name; this.description = description; }
        public final String id() { return id; }
        public final String name() { return name; }
        public final String description() { return description; }
        public abstract Category category();
    }
    public static final class Electronics extends Item { public Electronics(String id, String n, String d){ super(id,n,d); } public Category category(){ return Category.ELECTRONICS; } }
    public static final class Art         extends Item { public Art(String id, String n, String d){ super(id,n,d); }         public Category category(){ return Category.ART; } }
    public static final class Vehicle     extends Item { public Vehicle(String id, String n, String d){ super(id,n,d); }     public Category category(){ return Category.VEHICLE; } }

    public static User createUser(String id, Role role) {
        if (role == null) throw new IllegalArgumentException("role");
        return switch (role) {
            case BIDDER -> new Bidder(id);
            case SELLER -> new Seller(id);
            case ADMIN -> new Admin(id);
        };
    }
    public static Item createItem(Category cat, String id, String name, String desc) {
        if (cat == null) throw new IllegalArgumentException("category");
        return switch (cat) {
            case ELECTRONICS -> new Electronics(id, name, desc);
            case ART -> new Art(id, name, desc);
            case VEHICLE -> new Vehicle(id, name, desc);
        };
    }
}`,
    wrongCode: `public class Solution {
    public enum Role { BIDDER, SELLER, ADMIN }
    public enum Category { ELECTRONICS, ART, VEHICLE }
    public interface Entity { String id(); }
    public static abstract class User implements Entity { private final String id; protected User(String id){this.id=id;} public final String id(){return id;} public abstract Role role(); }
    public static final class Bidder extends User { public Bidder(String id){ super(id); } public Role role(){ return Role.BIDDER; } }
    public static final class Seller extends User { public Seller(String id){ super(id); } public Role role(){ return Role.SELLER; } }
    public static final class Admin  extends User { public Admin(String id){ super(id); }  public Role role(){ return Role.ADMIN; } }
    public static abstract class Item implements Entity { private final String id,n,d; protected Item(String id,String n,String d){this.id=id;this.n=n;this.d=d;} public final String id(){return id;} public final String name(){return n;} public final String description(){return d;} public abstract Category category(); }
    public static final class Electronics extends Item { public Electronics(String id,String n,String d){super(id,n,d);} public Category category(){return Category.ELECTRONICS;} }
    public static final class Art extends Item { public Art(String id,String n,String d){super(id,n,d);} public Category category(){return Category.ART;} }
    public static final class Vehicle extends Item { public Vehicle(String id,String n,String d){super(id,n,d);} public Category category(){return Category.VEHICLE;} }
    public static User createUser(String id, Role role) { return new Bidder(id); }
    public static Item createItem(Category cat, String id, String name, String desc) { return new Art(id, name, desc); }
}`,
    hints: ["Kiểm tra `role == null` và `cat == null` ném `IllegalArgumentException`.", "Switch expression trên enum tự động kiểm tra phủ đủ mọi nhánh lúc biên dịch!", "Kiểm tra lại thứ tự tham số `(id, name, desc)`."],
    guided: { prereq: "Factory Method & Exhaustive Switch Expression.", pseudocode: "null -> throw IAE; return switch(enum) { case ... -> new Subclass(...); };", lineNotes: ["Nếu sau này thêm enum mới mà quên thêm nhánh vào Factory, trình biên dịch Java sẽ báo lỗi ngay!"] },
    tests: [
      tc("Tạo Bidder", "BIDDER", "Bidder", `var u = Solution.createUser("a", Solution.Role.BIDDER); assertTrue(u instanceof Solution.Bidder, "Bidder"); assertEq(Solution.Role.BIDDER, u.role());`),
      tc("Tạo Seller & Admin", "SELLER / ADMIN", "Seller & Admin", `assertTrue(Solution.createUser("s", Solution.Role.SELLER) instanceof Solution.Seller, "Seller"); assertTrue(Solution.createUser("ad", Solution.Role.ADMIN) instanceof Solution.Admin, "Admin");`),
      tc("Tạo Electronics", "ELECTRONICS", "Electronics", `var it = Solution.createItem(Solution.Category.ELECTRONICS, "1", "Cam", "Good"); assertTrue(it instanceof Solution.Electronics, "Electronics"); assertEq("Cam", it.name());`),
      tc("Tạo Art & Vehicle", "ART / VEHICLE", "Art & Vehicle", `assertTrue(Solution.createItem(Solution.Category.ART, "2", "Tranh", "d") instanceof Solution.Art, "Art"); assertTrue(Solution.createItem(Solution.Category.VEHICLE, "3", "Xe", "d") instanceof Solution.Vehicle, "Vehicle");`, true),
      tc("Role null ném IAE", "null", "IAE", `assertThrowsType(() -> Solution.createUser("a", null), IllegalArgumentException.class);`, true, "exception"),
      tc("Category null ném IAE", "null", "IAE", `assertThrowsType(() -> Solution.createItem(null, "1", "a", "b"), IllegalArgumentException.class);`, true, "exception")
    ],
    stepExplanation: ["Kiểm tra null rồi ánh xạ 1-1 từ enum sang lớp con cụ thể."],
    commonMistakes: ["Quên kiểm tra null khiến switch ném NullPointerException thay vì IllegalArgumentException."],
    followUp: ["Trong 8SYSTEM, những nơi nào gọi `User.of()` và `ItemFactory.create()`?"]
  }),

  makeProblem({
    id: "P2-05", title: "Điền code record Auction: defensive copy, price(), leader(), withState()",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "fill", difficulty: "Cơ bản", targetMinutes: 10,
    topics: ["Java Record", "Immutable Design"],
    btlLink: "Auction.java là model công khai chính trao đổi qua JSON giữa Server và Client.",
    relatedClass: "Auction", relatedMethod: "price() / leader() / withState()", sourcePath: "src/Shared/model/Auction.java", slide: 9,
    description: "Hoàn thiện `Solution.Auction` record:\n- Compact constructor: `bids = List.copyOf(bids);`.\n- `price()`: trả `opening` nếu `bids` rỗng, ngược lại trả `amount()` của lượt cuối.\n- `leader()`: trả `null` nếu `bids` rỗng, ngược lại trả `bidder()` của lượt cuối.\n- `withState(String nextStatus, long nextEnd, List<Bid> nextHistory)`: trả về bản ghi `Auction` mới giữ nguyên `id`, `opening`, cập nhật `status`, `end`, `bids`.",
    contract: "Solution.Bid, Solution.Auction (price, leader, withState)",
    constraints: ["bids bên trong Auction phải không sửa được (ném UnsupportedOperationException nếu gọi add)"],
    examples: [{ input: "opening=100, bids=[]", output: "price()=100, leader()=null" }],
    starterCode: `import java.util.*;

public class Solution {
    public record Bid(String bidder, long amount, long time, boolean automatic) {}
    public record Auction(String id, long opening, long end, String status, List<Bid> bids) {
        public Auction {
            // TODO 1: defensive copy
        }
        public long price() { return 0; }
        public String leader() { return null; }
        public Auction withState(String nextStatus, long nextEnd, List<Bid> nextHistory) { return null; }
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record Bid(String bidder, long amount, long time, boolean automatic) {}
    public record Auction(String id, long opening, long end, String status, List<Bid> bids) {
        public Auction {
            bids = List.copyOf(bids);
        }
        public long price() {
            return bids.isEmpty() ? opening : bids.get(bids.size() - 1).amount();
        }
        public String leader() {
            return bids.isEmpty() ? null : bids.get(bids.size() - 1).bidder();
        }
        public Auction withState(String nextStatus, long nextEnd, List<Bid> nextHistory) {
            return new Auction(id, opening, nextEnd, nextStatus, nextHistory);
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record Bid(String bidder, long amount, long time, boolean automatic) {}
    public record Auction(String id, long opening, long end, String status, List<Bid> bids) {
        public long price() { return opening; }
        public String leader() { return bids.isEmpty() ? "" : bids.get(0).bidder(); }
        public Auction withState(String s, long e, List<Bid> h) { return this; }
    }
}`,
    hints: ["Compact constructor gán trực tiếp `bids = List.copyOf(bids);` (không dùng `this.bids`).", "Lượt mới nhất nằm ở cuối danh sách (`bids.get(bids.size() - 1)` hoặc `bids.getLast()` trong Java 21).", "`withState` luôn `new Auction(...)`."],
    guided: { prereq: "Cú pháp compact constructor trong Java Record.", pseudocode: "bids = List.copyOf(bids); price -> last.amount : opening; leader -> last.bidder : null", lineNotes: ["Khớp gần như từng chữ với `src/Shared/model/Auction.java`!"] },
    tests: [
      tc("Chưa có lượt đặt", "bids=[]", "price=opening, leader=null", `var a = new Solution.Auction("L1", 500, 1000, "OPEN", new ArrayList<>()); assertEq(500L, a.price()); assertEq(null, a.leader());`),
      tc("Có 2 lượt đặt lấy lượt cuối", "[600, 750]", "750, bob", `var a = new Solution.Auction("L1", 500, 1000, "RUNNING", List.of(new Solution.Bid("alice",600,1,false), new Solution.Bid("bob",750,2,true))); assertEq(750L, a.price()); assertEq("bob", a.leader());`),
      tc("Danh sách gốc bị sửa không ảnh hưởng Auction", "raw.add()", "vẫn 1 phần tử", `var raw = new ArrayList<>(List.of(new Solution.Bid("alice",600,1,false))); var a = new Solution.Auction("L1", 500, 1000, "RUNNING", raw); raw.add(new Solution.Bid("hacker",999,2,false)); assertEq(1, a.bids().size()); assertEq(600L, a.price());`),
      tc("Gọi a.bids().add() bị chặn", "unmodifiable", "UnsupportedOperationException", `var a = new Solution.Auction("L1", 500, 1000, "RUNNING", new ArrayList<>()); assertThrowsType(() -> a.bids().add(new Solution.Bid("x",1,1,false)), UnsupportedOperationException.class);`, true, "exception"),
      tc("withState tạo bản mới không đổi bản cũ", "withState", "a cũ giữ nguyên", `var a1 = new Solution.Auction("L1", 500, 1000, "RUNNING", List.of()); var a2 = a1.withState("FINISHED", 2000, List.of(new Solution.Bid("alice",600,1,false))); assertEq("RUNNING", a1.status()); assertEq(500L, a1.price()); assertEq("FINISHED", a2.status()); assertEq(600L, a2.price()); assertEq(2000L, a2.end());`, true),
      tc("withState cũng copy defensive", "raw2.add()", "a2 không đổi", `var a1 = new Solution.Auction("L1", 500, 1000, "RUNNING", List.of()); var h = new ArrayList<>(List.of(new Solution.Bid("a",600,1,false))); var a2 = a1.withState("RUNNING", 1000, h); h.clear(); assertEq(1, a2.bids().size());`, true, "edge")
    ],
    stepExplanation: ["Dùng compact constructor khóa bất biến và tạo bản ghi mới trong `withState()`."],
    commonMistakes: ["Lấy phần tử đầu `bids.get(0)` thay vì phần tử cuối `bids.getLast()`."],
    followUp: ["Tại sao giá trần auto-bid bí mật KHÔNG nằm trong record `Auction`?"]
  }),

  makeProblem({
    id: "P2-06", title: "Điền code chuẩn hóa và kiểm tra tên đăng nhập trong UserService",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "fill", difficulty: "Cơ bản", targetMinutes: 7,
    topics: ["Normalization", "Regex", "Validation"],
    btlLink: "UserService.normalize() và create() ép tên tài khoản về chữ thường và kiểm tra regex `[a-z0-9_.-]{3,32}`.",
    relatedClass: "UserService", relatedMethod: "normalize() / create()", sourcePath: "src/Server/service/UserService.java", slide: 9,
    description: "Viết `normalizeAndValidate(String raw)`:\n- Chuẩn hóa: `raw == null ? \"\" : raw.strip().toLowerCase(Locale.ROOT)`.\n- Nếu không khớp `[a-z0-9_.-]{3,32}` → ném `IllegalArgumentException(\"Tên tài khoản cần 3–32 ký tự\")`.\n- Hợp lệ → trả về chuỗi đã chuẩn hóa.",
    contract: "public static String normalizeAndValidate(String raw)",
    constraints: ["Cho phép chữ thường a-z, số 0-9, dấu chấm, gạch ngang, gạch dưới; dài 3..32"],
    examples: [{ input: "\"  NguoiMua_01  \"", output: "\"nguoimua_01\"" }, { input: "\"ab\"", output: "throws IllegalArgumentException" }],
    starterCode: `import java.util.Locale;

public class Solution {
    public static String normalizeAndValidate(String raw) {
        // TODO: Chuẩn hóa và kiểm tra regex [a-z0-9_.-]{3,32}
        return "";
    }
}`,
    referenceCode: `import java.util.Locale;

public class Solution {
    public static String normalizeAndValidate(String raw) {
        String name = raw == null ? "" : raw.strip().toLowerCase(Locale.ROOT);
        if (!name.matches("[a-z0-9_.-]{3,32}")) {
            throw new IllegalArgumentException("Tên tài khoản cần 3–32 ký tự thường, số, dấu chấm, gạch ngang hoặc gạch dưới.");
        }
        return name;
    }
}`,
    wrongCode: `public class Solution {
    public static String normalizeAndValidate(String raw) {
        if (raw.length() < 3) throw new IllegalArgumentException("short");
        return raw.trim();
    }
}`,
    hints: ["Dùng `strip().toLowerCase(Locale.ROOT)`.", "Regex chính xác là `[a-z0-9_.-]{3,32}`.", "Không quên chặn tên có khoảng trắng ở giữa, dấu tiếng Việt hoặc quá 32 ký tự."],
    guided: { prereq: "Chuẩn hóa đầu vào trước khi kiểm tra trùng khóa chính trong DB.", pseudocode: "name = raw == null ? \"\" : raw.strip().toLowerCase(ROOT); if !matches -> throw IAE; return name", lineNotes: ["Chuẩn hóa chữ thường giúp `Alice` và `alice` không bị đăng ký thành 2 tài khoản khác nhau!"] },
    tests: [
      tc("Hoa + khoảng trắng", "\"  NguoiMua_01  \"", "\"nguoimua_01\"", `assertEq("nguoimua_01", Solution.normalizeAndValidate("  NguoiMua_01  "));`),
      tc("Biên 3 ký tự", "\"a-b\"", "\"a-b\"", `assertEq("a-b", Solution.normalizeAndValidate("a-b"));`),
      tc("Biên 32 ký tự", "32 chars", "hợp lệ", `String s = "a".repeat(32); assertEq(s, Solution.normalizeAndValidate(s));`, true, "edge"),
      tc("2 ký tự bị từ chối", "\"ab\"", "IAE", `assertThrowsType(() -> Solution.normalizeAndValidate("ab"), IllegalArgumentException.class);`, true, "exception"),
      tc("33 ký tự bị từ chối", "33 chars", "IAE", `assertThrowsType(() -> Solution.normalizeAndValidate("a".repeat(33)), IllegalArgumentException.class);`, true, "exception"),
      tc("Khoảng trắng ở giữa / ký tự đặc biệt", "\"a b\" / \"tan@uet\"", "IAE", `assertThrowsType(() -> Solution.normalizeAndValidate("a b"), IllegalArgumentException.class); assertThrowsType(() -> Solution.normalizeAndValidate("tan@uet"), IllegalArgumentException.class);`, true, "exception"),
      tc("null bị từ chối sạch", "null", "IAE", `assertThrowsType(() -> Solution.normalizeAndValidate(null), IllegalArgumentException.class);`, true, "edge")
    ],
    stepExplanation: ["Chuẩn hóa chữ thường trước rồi mới đối khớp regex để tránh trùng lặp case-insensitive."],
    commonMistakes: ["Quên `.toLowerCase(Locale.ROOT)` khiến chữ hoa không khớp `[a-z0-9_.-]`."],
    followUp: ["Tại sao dùng `Locale.ROOT` thay vì `Locale.getDefault()` khi gọi `.toLowerCase()`?"]
  }),

  // ==================== 3 DEBUG ====================
  makeProblem({
    id: "P2-07", title: "Sửa lỗ hổng leo thang đặc quyền trong UserService.register()",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "debug", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["Privilege Escalation", "Role Validation"],
    btlLink: "UserService.register() chặn người dùng tự đăng ký vai trò ADMIN hoặc lấy tên tài khoản \"admin\" (kể cả viết hoa \"ADMIN\" hay có khoảng trắng).",
    relatedClass: "UserService", relatedMethod: "register(String name, String password, Role role)", sourcePath: "src/Server/service/UserService.java", slide: 8,
    description: "Đoạn code `canPublicRegister(String name, String role)` dưới đây có lỗ hổng: so sánh `name.equals(\"admin\")` mà không chuẩn hóa → kẻ tấn công gửi `\" Admin \"` vẫn lọt! Và quên kiểm tra `role == null` hoặc `role` khác `BIDDER`/`SELLER`.\nHãy sửa lại trả về `\"OK\"` chỉ khi tên hợp lệ `[a-z0-9_.-]{3,32}`, tên chuẩn hóa khác `\"admin\"`, và `role` là `\"BIDDER\"` hoặc `\"SELLER\"`; ngược lại trả `\"FORBIDDEN\"` (nếu đụng admin) hoặc `\"INVALID\"` (nếu tên/role sai định dạng).",
    contract: "public static String canPublicRegister(String name, String role)",
    constraints: ["Ưu tiên kiểm tra role null/sai -> FORBIDDEN nếu role ADMIN hoặc tên chuẩn hóa là admin -> INVALID nếu tên sai regex"],
    examples: [{ input: "\" Admin \", \"BIDDER\"", output: "\"FORBIDDEN\"" }, { input: "\"alice\", \"ADMIN\"", output: "\"FORBIDDEN\"" }],
    starterCode: `public class Solution {
    public static String canPublicRegister(String name, String role) {
        // BUGGY CODE — hãy vá lỗ hổng bảo mật
        if (name.equals("admin")) return "FORBIDDEN";
        if (role.equals("ADMIN")) return "FORBIDDEN";
        return "OK";
    }
}`,
    referenceCode: `import java.util.Locale;

public class Solution {
    public static String canPublicRegister(String name, String role) {
        if (role == null) return "INVALID";
        String r = role.strip().toUpperCase(Locale.ROOT);
        if ("ADMIN".equals(r)) return "FORBIDDEN";
        if (!"BIDDER".equals(r) && !"SELLER".equals(r)) return "INVALID";
        String n = name == null ? "" : name.strip().toLowerCase(Locale.ROOT);
        if ("admin".equals(n)) return "FORBIDDEN";
        if (!n.matches("[a-z0-9_.-]{3,32}")) return "INVALID";
        return "OK";
    }
}`,
    wrongCode: `public class Solution {
    public static String canPublicRegister(String name, String role) {
        if (role == null || name == null) return "INVALID";
        if (role.equals("ADMIN") || name.equals("admin")) return "FORBIDDEN";
        return "OK";
    }
}`,
    hints: ["Chuẩn hóa `name` bằng `strip().toLowerCase(Locale.ROOT)` trước khi so với `\"admin\"`.", "Chuẩn hóa `role` trước khi kiểm `ADMIN` / `BIDDER` / `SELLER`.", "Kiểm tra cả regex tên `[a-z0-9_.-]{3,32}`."],
    guided: { prereq: "Nguyên tắc chuẩn hóa trước khi kiểm tra danh sách cấm (canonicalization before check).", pseudocode: "normalize role -> ADMIN=FORBIDDEN, khác BIDDER/SELLER=INVALID -> normalize name -> admin=FORBIDDEN, sai regex=INVALID -> OK", lineNotes: ["Tài khoản admin chỉ được tạo nội bộ bởi `MainServer` thông qua biến môi trường `AUCTION_ADMIN_PASSWORD`."] },
    tests: [
      tc("Chặn biến thể \" Admin \"", "\" Admin \", \"BIDDER\"", "\"FORBIDDEN\"", `assertEq("FORBIDDEN", Solution.canPublicRegister(" Admin ", "BIDDER"));`),
      tc("Chặn vai trò ADMIN thường", "\"alice\", \"admin\"", "\"FORBIDDEN\"", `assertEq("FORBIDDEN", Solution.canPublicRegister("alice", "admin"));`),
      tc("Đăng ký hợp lệ BIDDER/SELLER", "alice/nhaban", "\"OK\"", `assertEq("OK", Solution.canPublicRegister("Alice_01", "BIDDER")); assertEq("OK", Solution.canPublicRegister("nhaban2", "SELLER"));`),
      tc("Vai trò lạ hoặc null", "SUPERUSER / null", "\"INVALID\"", `assertEq("INVALID", Solution.canPublicRegister("alice", "SUPERUSER")); assertEq("INVALID", Solution.canPublicRegister("alice", null));`, true),
      tc("Tên quá ngắn", "\"ab\", \"BIDDER\"", "\"INVALID\"", `assertEq("INVALID", Solution.canPublicRegister("ab", "BIDDER"));`, true, "edge"),
      tc("Tên chứa admin nhưng không phải admin vẫn hợp lệ", "\"admin_2\", \"BIDDER\"", "\"OK\"", `assertEq("OK", Solution.canPublicRegister("admin_2", "BIDDER"));`, true, "trap")
    ],
    stepExplanation: ["Luôn chuẩn hóa (strip + đổi chữ hoa/thường) trước khi so khớp danh sách cấm."],
    commonMistakes: ["Dùng `contains(\"admin\")` chặn nhầm tên hợp lệ như `user_admin` mà OAuth tạo ra."],
    followUp: ["Nếu kẻ tấn công tự mở socket gửi gói JSON `{\"action\":\"register\",\"data\":{\"role\":\"ADMIN\"...}}` bỏ qua UI JavaFX thì điều gì xảy ra?"]
  }),

  makeProblem({
    id: "P2-08", title: "Sửa lỗi logic đổi mật khẩu trong UserService.changePassword()",
    member: "long", part: "p2", mandatory: true, priority: "A", category: "debug", difficulty: "Cơ bản", targetMinutes: 9,
    topics: ["Password Policy", "Control Flow"],
    btlLink: "UserService.changePassword() phải xác minh mật khẩu hiện tại, chặn trùng mật khẩu cũ, và kiểm độ dài 8..128 ký tự.",
    relatedClass: "UserService", relatedMethod: "changePassword(User user, String current, String next)", sourcePath: "src/Server/service/UserService.java", slide: 9,
    description: "Hàm `validateChangePassword(String storedActual, String currentInput, String nextInput)` đang có 3 lỗi:\n1) Dùng `==` so sánh chuỗi thay vì `.equals()`.\n2) Không chặn mật khẩu mới giống hệt mật khẩu hiện tại.\n3) Chấp nhận mật khẩu mới < 8 hoặc > 128 ký tự (hoặc null).\nHãy sửa trả về lần lượt:\n- `\"WRONG_CURRENT\"` nếu `currentInput == null || !storedActual.equals(currentInput)`.\n- `\"SAME_PASSWORD\"` nếu `currentInput.equals(nextInput)`.\n- `\"BAD_LENGTH\"` nếu `nextInput == null || nextInput.length() < 8 || nextInput.length() > 128`.\n- `\"OK\"` nếu hợp lệ.",
    contract: "public static String validateChangePassword(String storedActual, String currentInput, String nextInput)",
    constraints: ["Mật khẩu giữ nguyên khoảng trắng (KHÔNG strip mật khẩu!)"],
    examples: [{ input: "\"OldPass12\", \"OldPass12\", \"NewPass12\"", output: "\"OK\"" }],
    starterCode: `public class Solution {
    public static String validateChangePassword(String storedActual, String currentInput, String nextInput) {
        // BUGGY CODE — hãy sửa lại
        if (storedActual != currentInput) return "WRONG_CURRENT";
        if (nextInput.length() < 6) return "BAD_LENGTH";
        return "OK";
    }
}`,
    referenceCode: `public class Solution {
    public static String validateChangePassword(String storedActual, String currentInput, String nextInput) {
        if (storedActual == null || currentInput == null || !storedActual.equals(currentInput)) return "WRONG_CURRENT";
        if (currentInput.equals(nextInput)) return "SAME_PASSWORD";
        if (nextInput == null || nextInput.length() < 8 || nextInput.length() > 128) return "BAD_LENGTH";
        return "OK";
    }
}`,
    wrongCode: `public class Solution {
    public static String validateChangePassword(String a, String c, String n) {
        if (a != c) return "WRONG_CURRENT";
        if (n == null || n.length() < 8) return "BAD_LENGTH";
        return "OK";
    }
}`,
    hints: ["Luôn dùng `.equals()` so sánh nội dung String trong Java (vì `new String(...) != literal`).", "Thứ tự kiểm tra: sai mật khẩu hiện tại -> trùng mật khẩu cũ -> sai độ dài [8, 128].", "KHÔNG gọi `strip()` trên mật khẩu vì mật khẩu được phép chứa khoảng trắng!"],
    guided: { prereq: "Khác biệt giữa `==` và `.equals()` trên đối tượng String; thứ tự kiểm tra bảo mật.", pseudocode: "!stored.equals(current) -> WRONG_CURRENT; current.equals(next) -> SAME_PASSWORD; next len not in 8..128 -> BAD_LENGTH; OK", lineNotes: ["Sau khi đổi mật khẩu thành công, `AuctionServer` còn gọi `revokeOthers(user.id())` dưới `writeLock` để đăng xuất các thiết bị khác!"] },
    tests: [
      tc("Hợp lệ với String cấp phát mới trên Heap", "new String()", "\"OK\"", `assertEq("OK", Solution.validateChangePassword("OldPass12", new String("OldPass12"), "NewPass34"));`),
      tc("Trùng mật khẩu cũ", "same", "\"SAME_PASSWORD\"", `assertEq("SAME_PASSWORD", Solution.validateChangePassword("OldPass12", "OldPass12", "OldPass12"));`),
      tc("Sai mật khẩu hiện tại", "wrong", "\"WRONG_CURRENT\"", `assertEq("WRONG_CURRENT", Solution.validateChangePassword("OldPass12", "WrongPass", "NewPass34"));`),
      tc("Ngắn hơn 8 ký tự (7)", "7 chars", "\"BAD_LENGTH\"", `assertEq("BAD_LENGTH", Solution.validateChangePassword("OldPass12", "OldPass12", "1234567"));`, true, "edge"),
      tc("Biên 8 và 128 ký tự hợp lệ", "8 & 128", "\"OK\"", `assertEq("OK", Solution.validateChangePassword("OldPass12", "OldPass12", "12345678")); assertEq("OK", Solution.validateChangePassword("OldPass12", "OldPass12", "x".repeat(128)));`, true, "edge"),
      tc("Quá 128 ký tự (129)", "129 chars", "\"BAD_LENGTH\"", `assertEq("BAD_LENGTH", Solution.validateChangePassword("OldPass12", "OldPass12", "x".repeat(129)));`, true, "edge"),
      tc("nextInput là null", "null", "\"BAD_LENGTH\"", `assertEq("BAD_LENGTH", Solution.validateChangePassword("OldPass12", "OldPass12", null));`, true, "edge")
    ],
    stepExplanation: ["Dùng `.equals()` so sánh chuỗi, chặn trùng mật khẩu cũ và ép độ dài 8..128."],
    commonMistakes: ["So sánh chuỗi bằng `!=` nên fail ngay với `new String(...)`."],
    followUp: ["Sau khi `UserService.changePassword()` đổi mật khẩu trong DB xong, `AuctionServer` làm gì với các kết nối khác của tài khoản này?"]
  }),

  makeProblem({
    id: "P2-09", title: "Sửa lỗi tính tỉ lệ thu nhỏ ảnh trong ProductPhoto.prepare()",
    member: "long", part: "p2", mandatory: true, priority: "A", category: "debug", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Integer Division Bug", "Image Scaling Math"],
    btlLink: "ProductPhoto.prepare() tính `sample` để subsampling trước khi decode và `scale` để giữ tỉ lệ cạnh tối đa 1000px mà không méo ảnh hay chia 0.",
    relatedClass: "ProductPhoto", relatedMethod: "prepare(File file)", sourcePath: "src/Shared/model/ProductPhoto.java", slide: 9,
    description: "Hàm `targetSize(int origW, int origH, int maxSide)` tính kích thước `(newW, newH)` mới giữ nguyên tỉ lệ ảnh sao cho cạnh lớn nhất `<= maxSide` (nếu ảnh đã nhỏ hơn hoặc bằng `maxSide` thì giữ nguyên, KHÔNG phóng to!), đảm bảo cả `newW >= 1` và `newH >= 1`.\nĐoạn code mẫu bị 2 lỗi kinh điển: (1) dùng chia nguyên `maxSide / maxDim` nên ra `0` cho mọi ảnh lớn hơn `maxSide`!, (2) phóng to cả ảnh nhỏ.\nHãy sửa trả về mảng `int[]{newW, newH}` (ném `IllegalArgumentException` nếu `origW <= 0 || origH <= 0 || maxSide <= 0`).",
    contract: "public static int[] targetSize(int origW, int origH, int maxSide)",
    constraints: ["Làm tròn xuống bằng ép kiểu `(int)(orig * scale)`, tối thiểu 1 pixel"],
    examples: [{ input: "4000, 2000, 1000", output: "[1000, 500]" }, { input: "600, 400, 1000", output: "[600, 400]" }],
    starterCode: `public class Solution {
    public static int[] targetSize(int origW, int origH, int maxSide) {
        // BUGGY CODE — sửa lỗi chia nguyên và phóng to ảnh nhỏ
        double scale = maxSide / Math.max(origW, origH);
        return new int[]{(int)(origW * scale), (int)(origH * scale)};
    }
}`,
    referenceCode: `public class Solution {
    public static int[] targetSize(int origW, int origH, int maxSide) {
        if (origW <= 0 || origH <= 0 || maxSide <= 0) throw new IllegalArgumentException("invalid dims");
        double scale = Math.min(1.0, maxSide / (double) Math.max(origW, origH));
        int w = Math.max(1, (int) (origW * scale));
        int h = Math.max(1, (int) (origH * scale));
        return new int[]{w, h};
    }
}`,
    wrongCode: `public class Solution {
    public static int[] targetSize(int origW, int origH, int maxSide) {
        double scale = maxSide / (double) Math.max(origW, origH);
        return new int[]{(int)(origW * scale), (int)(origH * scale)};
    }
}`,
    hints: [
      "Ép `(double) Math.max(origW, origH)` trước khi chia để tránh phép chia nguyên `1000 / 4000 == 0`!",
      "Dùng `Math.min(1.0, ...)` để không bao giờ phóng to ảnh đã nhỏ sẵn.",
      "Dùng `Math.max(1, ...)` cho ảnh cực mảnh (ví dụ 5000×2) để không bị chiều cao `0` pixel."
    ],
    guided: { prereq: "Bẫy phép chia `int / int` trong Java và giữ tỉ lệ khung hình.", pseudocode: "scale = min(1.0, maxSide / (double)max(w, h)); return [max(1,(int)(w*scale)), max(1,(int)(h*scale))]", lineNotes: ["Khớp chính xác dòng 37–39 của `src/Shared/model/ProductPhoto.java`!"] },
    tests: [
      tc("Thu nhỏ ảnh ngang 4000x2000", "4000, 2000, 1000", "[1000, 500]", `int[] r = Solution.targetSize(4000, 2000, 1000); assertEq(1000, r[0]); assertEq(500, r[1]);`),
      tc("Thu nhỏ ảnh dọc 1500x3000", "1500, 3000, 1000", "[500, 1000]", `int[] r = Solution.targetSize(1500, 3000, 1000); assertEq(500, r[0]); assertEq(1000, r[1]);`),
      tc("Không phóng to ảnh nhỏ 600x400", "600, 400, 1000", "[600, 400]", `int[] r = Solution.targetSize(600, 400, 1000); assertEq(600, r[0]); assertEq(400, r[1]);`),
      tc("Ảnh siêu mảnh 5000x2 không về 0px", "5000, 2, 1000", "[1000, 1]", `int[] r = Solution.targetSize(5000, 2, 1000); assertEq(1000, r[0]); assertEq(1, r[1]);`, true, "edge"),
      tc("Đúng bằng maxSide", "1000, 1000, 1000", "[1000, 1000]", `int[] r = Solution.targetSize(1000, 1000, 1000); assertEq(1000, r[0]); assertEq(1000, r[1]);`, true, "edge"),
      tc("Kích thước <= 0 ném IAE", "0, 100, 1000", "IAE", `assertThrowsType(() -> Solution.targetSize(0, 100, 1000), IllegalArgumentException.class); assertThrowsType(() -> Solution.targetSize(100, -5, 1000), IllegalArgumentException.class);`, true, "exception")
    ],
    stepExplanation: ["Ép kiểu `double` tránh chia nguyên, `Math.min(1.0, ...)` tránh phóng to, `Math.max(1, ...)` tránh cạnh 0px."],
    commonMistakes: ["Quên ép `double` nên `1000 / 4000` bằng `0`."],
    followUp: ["Tại sao `ProductPhoto.prepare()` còn dùng `params.setSourceSubsampling(sample, sample, 0, 0)` trước khi gọi `reader.read(...)`?"]
  }),

  // ==================== 4 IMPLEMENT ====================
  makeProblem({
    id: "P2-10", title: "Tự viết lại PBKDF2WithHmacSHA256 + Salt 16B + MessageDigest.isEqual",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "implement", difficulty: "Khó", targetMinutes: 16,
    topics: ["PBKDF2WithHmacSHA256", "SecureRandom", "Constant-time Compare"],
    btlLink: "Phương thức bảo mật quan trọng nhất của UserService.java (210.000 vòng, khóa 256-bit, salt 16 byte).",
    relatedClass: "UserService", relatedMethod: "credentials() / hash() / login()", sourcePath: "src/Server/service/UserService.java", slide: 8,
    description: "Tự viết lại 2 phương thức mật mã thực tế (chạy thật trên JVM!):\n1) `String[] hashPassword(String password)`: tạo salt 16 byte từ `SecureRandom`, băm `PBKDF2WithHmacSHA256` (210.000 vòng, 256 bit), nhớ gọi `spec.clearPassword()` trong `finally`, trả về `new String[]{saltBase64, hashBase64}`.\n2) `boolean verifyPassword(String password, String saltBase64, String hashBase64)`: giải mã Base64, băm lại với đúng salt và so sánh bằng `MessageDigest.isEqual(...)` (trả `false` nếu đầu vào null hoặc Base64 hỏng).",
    contract: "hashPassword(String), verifyPassword(String, String, String)",
    constraints: ["Số vòng = 210_000, độ dài khóa = 256 bit, salt = 16 byte", "Cùng 1 mật khẩu gọi 2 lần phải ra 2 salt và 2 hash khác nhau"],
    examples: [{ input: "hashPassword(\"Phien08demo\")", output: "verifyPassword trả true, sai mật khẩu trả false" }],
    starterCode: `import java.security.*;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

public class Solution {
    private static final SecureRandom RANDOM = new SecureRandom();

    public static String[] hashPassword(String password) {
        // TODO: 16-byte salt + PBKDF2WithHmacSHA256 (210_000, 256)
        throw new UnsupportedOperationException();
    }

    public static boolean verifyPassword(String password, String saltBase64, String hashBase64) {
        // TODO: Băm lại và so bằng MessageDigest.isEqual
        throw new UnsupportedOperationException();
    }
}`,
    referenceCode: `import java.security.*;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

public class Solution {
    private static final SecureRandom RANDOM = new SecureRandom();

    private static byte[] pbkdf2(String password, byte[] salt) {
        var spec = new PBEKeySpec(password.toCharArray(), salt, 210_000, 256);
        try {
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException(ex);
        } finally {
            spec.clearPassword();
        }
    }

    public static String[] hashPassword(String password) {
        if (password == null || password.isEmpty()) throw new IllegalArgumentException("password");
        byte[] salt = new byte[16];
        RANDOM.nextBytes(salt);
        var enc = Base64.getEncoder();
        return new String[]{enc.encodeToString(salt), enc.encodeToString(pbkdf2(password, salt))};
    }

    public static boolean verifyPassword(String password, String saltBase64, String hashBase64) {
        if (password == null || saltBase64 == null || hashBase64 == null) return false;
        try {
            byte[] salt = Base64.getDecoder().decode(saltBase64);
            byte[] expected = Base64.getDecoder().decode(hashBase64);
            return MessageDigest.isEqual(expected, pbkdf2(password, salt));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}`,
    wrongCode: `import java.security.*;
import java.util.Base64;
public class Solution {
    public static String[] hashPassword(String password) {
        return new String[]{"fixedsalt", Base64.getEncoder().encodeToString(password.getBytes())};
    }
    public static boolean verifyPassword(String p, String s, String h) {
        return Base64.getEncoder().encodeToString(p.getBytes()).equals(h);
    }
}`,
    hints: [
      "Tạo `new PBEKeySpec(password.toCharArray(), salt, 210_000, 256)` và gọi `SecretKeyFactory.getInstance(\"PBKDF2WithHmacSHA256\").generateSecret(spec).getEncoded()`.",
      "Độ dài mảng byte sau giải mã: `salt` phải đúng 16 byte, `hash` phải đúng 32 byte (256 bit / 8).",
      "Trong `verifyPassword`, dùng `MessageDigest.isEqual(expected, actual)` và bắt `IllegalArgumentException` nếu chuỗi Base64 hỏng."
    ],
    guided: {
      prereq: "Mật mã ứng dụng Java (`javax.crypto.SecretKeyFactory`, `PBEKeySpec`, `SecureRandom`, `MessageDigest.isEqual`).",
      pseudocode: "salt = 16 random bytes -> hash = PBKDF2(pass, salt, 210000, 256) -> encode Base64\nverify: decode -> recompute -> MessageDigest.isEqual",
      lineNotes: ["Nhớ gọi `spec.clearPassword()` trong `finally` để xóa mảng ký tự mật khẩu khỏi RAM sớm nhất có thể."]
    },
    tests: [
      tc("Độ dài salt 16 byte và hash 32 byte", "Phien08demo", "16B & 32B", `String[] r = Solution.hashPassword("Phien08demo"); assertEq(16, Base64.getDecoder().decode(r[0]).length); assertEq(32, Base64.getDecoder().decode(r[1]).length);`),
      tc("Xác minh đúng mật khẩu", "verify đúng", "true", `String[] r = Solution.hashPassword("Phien08demo"); assertTrue(Solution.verifyPassword("Phien08demo", r[0], r[1]), "valid pass");`),
      tc("Từ chối sai mật khẩu", "verify sai", "false", `String[] r = Solution.hashPassword("Phien08demo"); assertFalse(Solution.verifyPassword("Phien08Demo", r[0], r[1]), "wrong case");`),
      tc("Cùng mật khẩu sinh 2 salt & 2 hash khác nhau", "random salt", "khác nhau", `String[] r1 = Solution.hashPassword("SamePass1"); String[] r2 = Solution.hashPassword("SamePass1"); assertFalse(r1[0].equals(r2[0]), "salt must differ"); assertFalse(r1[1].equals(r2[1]), "hash must differ");`, true, "trap"),
      tc("Khớp chuẩn thuật toán PBKDF2 210.000 vòng", "oracle verify", "true", `byte[] salt = new byte[16]; Arrays.fill(salt, (byte)7); var spec = new PBEKeySpec("UetTest123".toCharArray(), salt, 210_000, 256); byte[] exp = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded(); assertTrue(Solution.verifyPassword("UetTest123", Base64.getEncoder().encodeToString(salt), Base64.getEncoder().encodeToString(exp)), "must match 210k PBKDF2");`, true, "trap"),
      tc("Xử lý null & Base64 hỏng an toàn", "null / bad base64", "false", `assertFalse(Solution.verifyPassword(null, "AA==", "AA=="), "null"); assertFalse(Solution.verifyPassword("abc", "!!!notbase64!!!", "AA=="), "bad b64");`, true, "edge")
    ],
    stepExplanation: ["Dùng `SecureRandom` 16 byte + `PBKDF2WithHmacSHA256` 210.000 vòng + `MessageDigest.isEqual`."],
    commonMistakes: ["Quên `spec.clearPassword()`.", "Dùng salt cố định hoặc số vòng thấp hơn 210.000."],
    followUp: ["Tại sao PBKDF2 cố tình chạy chậm (210.000 vòng) mà không dùng SHA-256 nhanh hơn hàng nghìn lần?"]
  }),

  makeProblem({
    id: "P2-11", title: "Tự viết UserService.rename() chặn ký tự điều khiển ISO",
    member: "long", part: "p2", mandatory: true, priority: "A", category: "implement", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["String Sanitization", "Character.isISOControl"],
    btlLink: "UserService.rename() làm sạch tên hiển thị (1..60 ký tự, không chứa ký tự điều khiển như \\n, \\r, \\0 làm hỏng giao diện/log).",
    relatedClass: "UserService", relatedMethod: "rename(User user, String display)", sourcePath: "src/Server/service/UserService.java", slide: 9,
    description: "Viết `cleanDisplayName(String display)`:\n- Strip khoảng trắng hai đầu (`display == null ? \"\" : display.strip()`).\n- Nếu rỗng, dài `> 60`, hoặc chứa bất kỳ ký tự điều khiển ISO nào (`Character.isISOControl`) → ném `IllegalArgumentException`.\n- Ngược lại trả về chuỗi đã strip (giữ nguyên dấu tiếng Việt và khoảng trắng ở giữa).",
    contract: "public static String cleanDisplayName(String display)",
    constraints: ["Cho phép tiếng Việt có dấu (Unicode)", "Chặn \\n, \\r, \\t, \\0"],
    examples: [{ input: "\"  Nguyễn Đình Hải Long  \"", output: "\"Nguyễn Đình Hải Long\"" }],
    starterCode: `public class Solution {
    public static String cleanDisplayName(String display) {
        // TODO
        throw new UnsupportedOperationException();
    }
}`,
    referenceCode: `public class Solution {
    public static String cleanDisplayName(String display) {
        String clean = display == null ? "" : display.strip();
        if (clean.isEmpty() || clean.length() > 60 || clean.chars().anyMatch(Character::isISOControl)) {
            throw new IllegalArgumentException("Tên hiển thị cần từ 1 đến 60 ký tự.");
        }
        return clean;
    }
}`,
    wrongCode: `public class Solution {
    public static String cleanDisplayName(String display) {
        if (display == null || display.isEmpty()) throw new IllegalArgumentException();
        return display.trim();
    }
}`,
    hints: ["Dùng `clean.chars().anyMatch(Character::isISOControl)` như đúng `UserService.java` dòng 42.", "Dùng `.strip()` trước khi kiểm tra độ dài 1..60.", "Chú ý: `\\t` và `\\n` đều là ký tự điều khiển ISO nên phải bị chặn!"],
    guided: { prereq: "Kiểm tra ký tự điều khiển Unicode bằng `IntStream` `chars().anyMatch(Character::isISOControl)`.", pseudocode: "clean = strip; if empty || len > 60 || anyMatch(isISOControl) -> throw IAE; return clean", lineNotes: ["Chặn ký tự xuống dòng `\\n` cũng giúp chống Log Injection!"] },
    tests: [
      tc("Tiếng Việt hợp lệ", "\"  Nguyễn Đình Hải Long  \"", "\"Nguyễn Đình Hải Long\"", `assertEq("Nguyễn Đình Hải Long", Solution.cleanDisplayName("  Nguyễn Đình Hải Long  "));`),
      tc("Chặn ký tự xuống dòng \\n", "\"Long\\nAdmin\"", "IAE", String.raw`assertThrowsType(() -> Solution.cleanDisplayName("Long\nAdmin"), IllegalArgumentException.class);`),
      tc("Chặn ký tự null byte \\0 và tab \\t", "\\0 / \\t", "IAE", String.raw`assertThrowsType(() -> Solution.cleanDisplayName("A\0B"), IllegalArgumentException.class); assertThrowsType(() -> Solution.cleanDisplayName("A\tB"), IllegalArgumentException.class);`),
      tc("Biên 60 ký tự hợp lệ", "60 chars", "OK", `String s = "a".repeat(60); assertEq(s, Solution.cleanDisplayName(" " + s + " "));`, true, "edge"),
      tc("61 ký tự bị chặn", "61 chars", "IAE", `assertThrowsType(() -> Solution.cleanDisplayName("a".repeat(61)), IllegalArgumentException.class);`, true, "edge"),
      tc("null và toàn dấu cách", "null / spaces", "IAE", `assertThrowsType(() -> Solution.cleanDisplayName(null), IllegalArgumentException.class); assertThrowsType(() -> Solution.cleanDisplayName("   "), IllegalArgumentException.class);`, true, "edge")
    ],
    stepExplanation: ["Strip hai đầu, kiểm độ dài `1..60` và chặn `Character::isISOControl`."],
    commonMistakes: ["Quên chặn `\\n` / `\\t` ở giữa tên."],
    followUp: ["Tại sao `UserService.rename()` cho phép tiếng Việt có dấu nhưng `UserService.create()` lại chỉ cho username ASCII `[a-z0-9_.-]`?"]
  }),

  makeProblem({
    id: "P2-12", title: "Tự viết UserService.generateUniqueUsername() cho đăng nhập OAuth",
    member: "long", part: "p2", mandatory: true, priority: "A", category: "implement", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["String Normalization", "Collision Resolution"],
    btlLink: "Khi người dùng lần đầu đăng nhập Google OAuth, UserService tự sinh username hợp lệ không trùng từ email.",
    relatedClass: "UserService", relatedMethod: "generateUniqueUsername(String email)", sourcePath: "src/Server/service/UserService.java", slide: 9,
    description: "Viết `generateUsername(String email, Set<String> existing)`: theo logic chuẩn của `UserService` (nhưng hậu tố xác định để dễ test!):\n1) Lấy phần trước `@` của `email` (nếu `email == null` hoặc không có `@` thì dùng `\"user\"`), đổi chữ thường và xóa mọi ký tự ngoài `[a-z0-9_.-]`.\n2) Nếu độ dài `< 3` → đổi thành `\"u_\" + prefix + \"100\"`.\n3) Nếu độ dài `> 24` → cắt lấy 24 ký tự đầu.\n4) Nếu bằng `\"admin\"` → đổi thành `\"user_admin\"`.\n5) Nếu `candidate` đã có trong `existing` → thử lần lượt `prefix + \"_1\"`, `prefix + \"_2\"`, ... cho tới khi chưa tồn tại.",
    contract: "public static String generateUsername(String email, Set<String> existing)",
    constraints: ["Kết quả luôn khớp `[a-z0-9_.-]{3,32}` và không nằm trong existing"],
    examples: [{ input: "\"Admin@gmail.com\", Set.of()", output: "\"user_admin\"" }, { input: "\"Long.2026+uet@gmail.com\", Set.of(\"long.2026uet\")", output: "\"long.2026uet_1\"" }],
    starterCode: `import java.util.*;

public class Solution {
    public static String generateUsername(String email, Set<String> existing) {
        // TODO
        return "";
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static String generateUsername(String email, Set<String> existing) {
        String prefix = (email != null && email.contains("@"))
                ? email.substring(0, email.indexOf('@')).toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9_.-]", "")
                : "user";
        if (prefix.length() < 3) prefix = "u_" + prefix + "100";
        if (prefix.length() > 24) prefix = prefix.substring(0, 24);
        if ("admin".equals(prefix)) prefix = "user_admin";
        Set<String> taken = existing == null ? Set.of() : existing;
        String candidate = prefix;
        int n = 1;
        while (taken.contains(candidate)) {
            candidate = prefix + "_" + (n++);
        }
        return candidate;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static String generateUsername(String email, Set<String> existing) {
        return email.split("@")[0].toLowerCase();
    }
}`,
    hints: ["Lọc ký tự lạ bằng `replaceAll(\"[^a-z0-9_.-]\", \"\")`.", "Nhớ xử lý thứ tự: lọc ký tự → kiểm `< 3` → cắt `> 24` → đổi `\"admin\"` → giải quyết đụng độ với `existing`.", "Xử lý an toàn khi `existing` là `null`."],
    guided: { prereq: "Làm sạch định danh sinh tự động từ email bên thứ ba.", pseudocode: "extract before @ -> clean -> pad if <3 -> cut at 24 -> avoid 'admin' -> increment suffix while taken", lineNotes: ["Trong `UserService.java` thật, hậu tố trùng dùng `1000 + random.nextInt(9000)` để tránh đoán tuần tự."] },
    tests: [
      tc("Email thường có dấu +", "\"Long.2026+uet@gmail.com\"", "\"long.2026uet\"", `assertEq("long.2026uet", Solution.generateUsername("Long.2026+uet@gmail.com", Set.of()));`),
      tc("Email bắt đầu bằng admin", "\"Admin@uet.vnu.edu.vn\"", "\"user_admin\"", `assertEq("user_admin", Solution.generateUsername("Admin@uet.vnu.edu.vn", Set.of()));`),
      tc("Xử lý trùng tên liên tiếp", "existing={tan, tan_1}", "\"tan_2\"", `assertEq("tan_2", Solution.generateUsername("tan@gmail.com", Set.of("tan", "tan_1")));`),
      tc("Prefix quá ngắn sau khi lọc", "\"a!@gmail.com\"", "\"u_a100\"", `assertEq("u_a100", Solution.generateUsername("a!@gmail.com", Set.of()));`, true, "edge"),
      tc("Prefix dài > 24 bị cắt về 24", "30 chars", "24 chars", `assertEq("a".repeat(24), Solution.generateUsername("a".repeat(30) + "@x.com", Set.of()));`, true, "edge"),
      tc("Email null / không có @", "null / invalid", "\"user\"", `assertEq("user", Solution.generateUsername(null, Set.of())); assertEq("user", Solution.generateUsername("no-at", Set.of()));`, true, "edge")
    ],
    stepExplanation: ["Tách tiền tố email, làm sạch ký tự, xử lý biên độ dài, tránh `admin`, và giải quyết đụng độ."],
    commonMistakes: ["Quên đổi `admin` thành `user_admin` khiến lệnh `create` hoặc quy ước bảo mật bị vi phạm."],
    followUp: ["Tại sao tài khoản tạo qua Google OAuth vẫn được sinh một mật khẩu ngẫu nhiên 24 byte trong `UserService.registerOrLoginOAuth`?"]
  }),

  makeProblem({
    id: "P2-13", title: "Tự viết ma trận kiểm tra phân quyền tập trung phía Server",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "implement", difficulty: "Trung bình", targetMinutes: 12,
    topics: ["RBAC Authorization", "Ownership Check"],
    btlLink: "Mọi hành động nhạy cảm (publish, bid, auto, finish, cancel, lockAccount, delete) đều kiểm tra `User.role()` và quyền sở hữu tại Server.",
    relatedClass: "User & AuctionManager & AuctionServer", relatedMethod: "role() / requireAdmin()", sourcePath: "src/Server/service/AuctionManager.java", slide: 8,
    description: "Viết `authorize(String role, String userId, String action, String ownerId, String lotStatus, boolean hasBids)` trả về `true` nếu được phép, `false` nếu bị chặn theo đúng luật 8SYSTEM:\n- `publish`: chỉ `SELLER` (nếu `ownerId == null` là tạo mới; nếu sửa thì phải `ownerId.equals(userId)` và `!hasBids` và status thuộc `PENDING/OPEN/RUNNING`).\n- `bid` / `auto`: chỉ `BIDDER`, status phải là `RUNNING`.\n- `finish`: chỉ `ADMIN`, status là `RUNNING` hoặc `PAUSED`.\n- `cancel` / `lockAccount` / `approve`: chỉ `ADMIN` (riêng `cancel` không được khi `PAID`/`CANCELED`).\n- `delete`: không ai xóa được `PAID`. `ADMIN` xóa được nếu `!hasBids || CANCELED`. `SELLER` chỉ xóa được phiên của mình (`ownerId.equals(userId)`), status khác `PAUSED`, và (`!hasBids || CANCELED`).",
    contract: "public static boolean authorize(String role, String userId, String action, String ownerId, String lotStatus, boolean hasBids)",
    constraints: ["Trả false với action hoặc role không hợp lệ / null"],
    examples: [{ input: "BIDDER, alice, bid, nhaban, RUNNING, false", output: "true" }, { input: "SELLER, nhaban, bid, nhaban, RUNNING, false", output: "false" }],
    starterCode: `public class Solution {
    public static boolean authorize(String role, String userId, String action, String ownerId, String lotStatus, boolean hasBids) {
        // TODO: Cài đặt ma trận phân quyền Server-side của 8SYSTEM
        return false;
    }
}`,
    referenceCode: `public class Solution {
    public static boolean authorize(String role, String userId, String action, String ownerId, String lotStatus, boolean hasBids) {
        if (role == null || userId == null || action == null) return false;
        return switch (action) {
            case "publish" -> {
                if (!"SELLER".equals(role)) yield false;
                if (ownerId == null) yield true;
                yield ownerId.equals(userId) && !hasBids
                    && ("PENDING".equals(lotStatus) || "OPEN".equals(lotStatus) || "RUNNING".equals(lotStatus));
            }
            case "bid", "auto" -> "BIDDER".equals(role) && "RUNNING".equals(lotStatus);
            case "finish" -> "ADMIN".equals(role) && ("RUNNING".equals(lotStatus) || "PAUSED".equals(lotStatus));
            case "cancel" -> "ADMIN".equals(role) && !"PAID".equals(lotStatus) && !"CANCELED".equals(lotStatus);
            case "lockAccount", "approve" -> "ADMIN".equals(role);
            case "delete" -> {
                if ("PAID".equals(lotStatus)) yield false;
                boolean safeBids = !hasBids || "CANCELED".equals(lotStatus);
                if ("ADMIN".equals(role)) yield safeBids;
                if ("SELLER".equals(role)) yield userId.equals(ownerId) && !"PAUSED".equals(lotStatus) && safeBids;
                yield false;
            }
            default -> false;
        };
    }
}`,
    wrongCode: `public class Solution {
    public static boolean authorize(String role, String userId, String action, String ownerId, String lotStatus, boolean hasBids) {
        if ("ADMIN".equals(role)) return true;
        if ("SELLER".equals(role)) return "publish".equals(action) || "delete".equals(action);
        return "BIDDER".equals(role) && ("bid".equals(action) || "auto".equals(action));
    }
}`,
    hints: ["Ngay cả ADMIN cũng KHÔNG được xóa phiên `PAID` và KHÔNG được đặt giá `bid`!", "SELLER muốn sửa (`ownerId != null`) phải là chủ phiên và chưa có lượt đặt (`!hasBids`).", "SELLER không được xóa phiên đang bị Admin `PAUSED` để kiểm tra hợp lệ."],
    guided: { prereq: "Kiểm soát truy cập kết hợp vai trò (RBAC) và quyền sở hữu + trạng thái (ABAC).", pseudocode: "switch(action): kiểm role, ownership, status, hasBids", lineNotes: ["Luật này đối chiếu trực tiếp từ `AuctionManager.java` và `AuctionServer.java`."] },
    tests: [
      tc("Bidder đặt giá phiên RUNNING", "BIDDER + bid + RUNNING", "true", `assertTrue(Solution.authorize("BIDDER", "alice", "bid", "nhaban", "RUNNING", false), "allow");`),
      tc("Admin không được đặt giá", "ADMIN + bid", "false", `assertFalse(Solution.authorize("ADMIN", "admin", "bid", "nhaban", "RUNNING", false), "admin cannot bid");`),
      tc("Admin không được xóa phiên PAID", "ADMIN + delete + PAID", "false", `assertFalse(Solution.authorize("ADMIN", "admin", "delete", "nhaban", "PAID", true), "cannot delete PAID");`),
      tc("Seller không được xóa phiên PAUSED", "SELLER + delete + PAUSED", "false", `assertFalse(Solution.authorize("SELLER", "nhaban", "delete", "nhaban", "PAUSED", false), "paused");`, true, "trap"),
      tc("Seller được xóa phiên CANCELED dù từng có bid", "SELLER + delete + CANCELED + hasBids", "true", `assertTrue(Solution.authorize("SELLER", "nhaban", "delete", "nhaban", "CANCELED", true), "canceled ok");`, true),
      tc("Seller không sửa được phiên người khác", "SELLER + publish + other", "false", `assertFalse(Solution.authorize("SELLER", "s2", "publish", "s1", "OPEN", false), "not owner");`, true),
      tc("Admin đóng sớm được phiên PAUSED", "ADMIN + finish + PAUSED", "true", `assertTrue(Solution.authorize("ADMIN", "admin", "finish", "nhaban", "PAUSED", true), "finish paused");`, true),
      tc("Admin không hủy lại phiên đã CANCELED", "ADMIN + cancel + CANCELED", "false", `assertFalse(Solution.authorize("ADMIN", "admin", "cancel", "nhaban", "CANCELED", false), "already canceled");`, true, "edge")
    ],
    stepExplanation: ["Kết hợp 4 yếu tố: role, ownership, lotStatus và hasBids cho từng action."],
    commonMistakes: ["Cho `ADMIN` trả `true` cho mọi lệnh kể cả `bid` hay `delete(PAID)`."],
    followUp: ["Vì sao phiên `PAID` bị cấm xóa ngay cả với tài khoản `ADMIN`?"]
  }),

  // ==================== 1 EDGE ====================
  makeProblem({
    id: "P2-14", title: "Xử lý trường hợp biên trên các model record Wallet & Auction",
    member: "long", part: "p2", mandatory: true, priority: "A", category: "edge", difficulty: "Trung bình", targetMinutes: 10,
    topics: ["Record Validation", "Null Safety", "Immutability"],
    btlLink: "Kiểm tra các biên của Wallet (available, entries bất biến) và Auction (null bids, negative opening).",
    relatedClass: "Wallet & Auction", relatedMethod: "available() / compact constructors", sourcePath: "src/Shared/model/Wallet.java", slide: 9,
    description: "Viết lớp `Solution` chứa:\n- `record WalletSnap(long balance, long held, List<Long> entries)`: compact constructor ném `IllegalArgumentException` nếu `balance < 0` hoặc `held < 0` hoặc `held > balance`; nếu `entries == null` thay bằng `List.of()`, ngược lại `List.copyOf(entries)`. Phương thức `available()` trả `balance - held`.\n- `static long totalAvailable(List<WalletSnap> wallets)`: cộng tổng `available()` bằng `Math.addExact` (bỏ qua phần tử null, danh sách null trả 0).",
    contract: "Solution.WalletSnap, Solution.totalAvailable(List<WalletSnap>)",
    constraints: ["entries luôn bất biến", "held không được vượt balance"],
    examples: [{ input: "new WalletSnap(1000, 300, null).available()", output: "700" }],
    starterCode: `import java.util.*;

public class Solution {
    public record WalletSnap(long balance, long held, List<Long> entries) {
        public WalletSnap {
            // TODO: Kiểm tra biên và copy bất biến
        }
        public long available() { return 0; }
    }
    public static long totalAvailable(List<WalletSnap> wallets) {
        // TODO
        return 0;
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public record WalletSnap(long balance, long held, List<Long> entries) {
        public WalletSnap {
            if (balance < 0 || held < 0 || held > balance) throw new IllegalArgumentException("invalid wallet");
            entries = entries == null ? List.of() : List.copyOf(entries);
        }
        public long available() { return balance - held; }
    }
    public static long totalAvailable(List<WalletSnap> wallets) {
        if (wallets == null) return 0;
        long sum = 0;
        for (WalletSnap w : wallets) {
            if (w != null) sum = Math.addExact(sum, w.available());
        }
        return sum;
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public record WalletSnap(long balance, long held, List<Long> entries) {
        public long available() { return balance - held; }
    }
    public static long totalAvailable(List<WalletSnap> ws) { return ws.stream().mapToLong(WalletSnap::available).sum(); }
}`,
    hints: ["Kiểm tra `balance < 0 || held < 0 || held > balance` trong compact constructor.", "List.copyOf(null) ném NPE nên phải kiểm tra `entries == null` trước.", "Dùng `Math.addExact` trong `totalAvailable` để bắt tràn `long`."],
    guided: { prereq: "Bảo vệ bất biến (invariant enforcement) ngay tại constructor của model.", pseudocode: "constructor: check 0 <= held <= balance; entries = null ? List.of() : List.copyOf(entries)", lineNotes: ["Ép bất biến ở constructor giúp không bao giờ tồn tại đối tượng `Wallet` ở trạng thái vô lý trong bộ nhớ."] },
    tests: [
      tc("Hợp lệ + entries null", "1000, 300, null", "700 & empty", `var w = new Solution.WalletSnap(1000, 300, null); assertEq(700L, w.available()); assertEq(0, w.entries().size());`),
      tc("held > balance ném IAE", "100, 200", "IAE", `assertThrowsType(() -> new Solution.WalletSnap(100, 200, List.of()), IllegalArgumentException.class);`),
      tc("balance âm ném IAE", "-1, 0", "IAE", `assertThrowsType(() -> new Solution.WalletSnap(-1, 0, List.of()), IllegalArgumentException.class);`),
      tc("entries bất biến", "raw.add()", "không đổi", `var raw = new ArrayList<>(List.of(100L)); var w = new Solution.WalletSnap(100, 0, raw); raw.add(50L); assertEq(1, w.entries().size());`, true),
      tc("totalAvailable bỏ qua null", "[w1, null, w2]", "tổng đúng", `var list = Arrays.asList(new Solution.WalletSnap(500, 100, null), null, new Solution.WalletSnap(300, 300, null)); assertEq(400L, Solution.totalAvailable(list));`, true, "edge"),
      tc("totalAvailable bắt tràn số", "2x Long.MAX_VALUE", "ArithmeticException", `var list = List.of(new Solution.WalletSnap(Long.MAX_VALUE, 0, null), new Solution.WalletSnap(1, 0, null)); assertThrowsType(() -> Solution.totalAvailable(list), ArithmeticException.class);`, true, "edge")
    ],
    stepExplanation: ["Kiểm tra bất biến ngay trong compact constructor và dùng `Math.addExact` khi tổng hợp."],
    commonMistakes: ["Gọi `List.copyOf(entries)` thẳng khi `entries == null` gây NullPointerException."],
    followUp: ["Trong `AuctionStore.java`, khi nào số dư có thể bị tràn `long` và 8SYSTEM dùng phương thức nào để chặn?"]
  }),

  // ==================== 2 CHANGE ====================
  makeProblem({
    id: "P2-15", title: "Thay đổi nghiệp vụ: Mở rộng ItemFactory thêm danh mục COLLECTIBLE & phí kiểm định",
    member: "long", part: "p2", mandatory: true, priority: "A", category: "change", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["Open/Closed Principle", "Polymorphism", "Factory Extension"],
    btlLink: "Giảng viên hỏi: 'Nếu thêm danh mục thứ 4 là Đồ sưu tầm (COLLECTIBLE) có phí kiểm định riêng theo từng loại sản phẩm thì sửa cây Item & ItemFactory thế nào?'",
    relatedClass: "Item & ItemFactory", relatedMethod: "ItemFactory.create()", sourcePath: "src/Shared/model/ItemFactory.java", slide: 8,
    description: "Mở rộng cây `Item` gồm 4 danh mục (`ELECTRONICS`, `ART`, `VEHICLE`, `COLLECTIBLE`), bổ sung phương thức đa hình `public abstract long inspectionFee(long opening)` trên `Item` (KHÔNG dùng `if/else instanceof` bên ngoài!):\n- `Electronics`: 1% giá khởi điểm (`opening / 100`), tối thiểu `20_000`.\n- `Art`: 2% giá khởi điểm (`opening * 2 / 100`), tối thiểu `50_000`.\n- `Vehicle`: phí cố định `300_000`.\n- `Collectible`: 3% giá khởi điểm (`opening * 3 / 100`), tối thiểu `100_000`, tối đa `2_000_000`.\nViết `computeFee(String categoryCode, long opening)` tạo đối tượng qua `ItemFactory.create(...)` rồi gọi đa hình `item.inspectionFee(opening)`.",
    contract: "Solution.computeFee(String categoryCode, long opening)",
    constraints: ["Ném IllegalArgumentException nếu categoryCode không hợp lệ hoặc opening <= 0"],
    examples: [{ input: "\"COLLECTIBLE\", 10000000", output: "300000" }, { input: "\"VEHICLE\", 500000", output: "300000" }],
    starterCode: `public class Solution {
    // TODO: Xây dựng cây Item (4 lớp con) + ItemFactory + đa hình inspectionFee(long opening)
    public static long computeFee(String categoryCode, long opening) {
        throw new UnsupportedOperationException();
    }
}`,
    referenceCode: `public class Solution {
    enum Category { ELECTRONICS, ART, VEHICLE, COLLECTIBLE }
    static abstract class Item {
        public abstract long inspectionFee(long opening);
    }
    static final class Electronics extends Item {
        public long inspectionFee(long opening) { return Math.max(20_000L, opening / 100); }
    }
    static final class Art extends Item {
        public long inspectionFee(long opening) { return Math.max(50_000L, opening * 2 / 100); }
    }
    static final class Vehicle extends Item {
        public long inspectionFee(long opening) { return 300_000L; }
    }
    static final class Collectible extends Item {
        public long inspectionFee(long opening) { return Math.min(2_000_000L, Math.max(100_000L, opening * 3 / 100)); }
    }
    static Item create(Category c) {
        return switch (c) {
            case ELECTRONICS -> new Electronics();
            case ART -> new Art();
            case VEHICLE -> new Vehicle();
            case COLLECTIBLE -> new Collectible();
        };
    }
    public static long computeFee(String categoryCode, long opening) {
        if (categoryCode == null || opening <= 0) throw new IllegalArgumentException("invalid");
        Category c = Category.valueOf(categoryCode.strip().toUpperCase(java.util.Locale.ROOT));
        return create(c).inspectionFee(opening);
    }
}`,
    wrongCode: `public class Solution {
    public static long computeFee(String c, long opening) { return opening / 100; }
}`,
    hints: ["Mỗi lớp con tự `@Override inspectionFee(long opening)` — thể hiện đúng nguyên tắc Open/Closed & Đa hình!", "Với `Collectible`, áp dụng cả sàn `Math.max(100_000L, ...)` lẫn trần `Math.min(2_000_000L, ...)`.", "`Category.valueOf(...)` tự ném `IllegalArgumentException` nếu mã loại không tồn tại."],
    guided: { prereq: "Áp dụng Đa hình thay cho `if/else` rải rác khi mở rộng hành vi theo loại đối tượng.", pseudocode: "abstract Item { abstract long inspectionFee(long); } -> 4 subclass -> Factory.create(cat).inspectionFee(opening)", lineNotes: ["Đó chính là ưu điểm lớn nhất khi dùng cây kế thừa + Factory so với cấu trúc phẳng!"] },
    tests: [
      tc("Electronics sàn 20k", "ELECTRONICS, 500_000", "20000", `assertEq(20_000L, Solution.computeFee("ELECTRONICS", 500_000));`),
      tc("Electronics 1%", "ELECTRONICS, 8_500_000", "85000", `assertEq(85_000L, Solution.computeFee("ELECTRONICS", 8_500_000));`),
      tc("Art sàn 50k & 2%", "ART", "50k / 200k", `assertEq(50_000L, Solution.computeFee("ART", 1_000_000)); assertEq(200_000L, Solution.computeFee("ART", 10_000_000));`),
      tc("Vehicle cố định 300k", "VEHICLE", "300000", `assertEq(300_000L, Solution.computeFee("VEHICLE", 2_400_000));`, true),
      tc("Collectible sàn 100k, 3% và trần 2 triệu", "COLLECTIBLE", "100k / 300k / 2M", `assertEq(100_000L, Solution.computeFee("COLLECTIBLE", 1_000_000)); assertEq(300_000L, Solution.computeFee("COLLECTIBLE", 10_000_000)); assertEq(2_000_000L, Solution.computeFee("COLLECTIBLE", 100_000_000));`, true, "edge"),
      tc("Mã lạ hoặc opening <= 0 ném IAE", "UNKNOWN / 0", "IAE", `assertThrowsType(() -> Solution.computeFee("FOOD", 1000), IllegalArgumentException.class); assertThrowsType(() -> Solution.computeFee("ART", 0), IllegalArgumentException.class);`, true, "exception")
    ],
    stepExplanation: ["Thêm lớp con `Collectible` và phương thức trừu tượng đa hình `inspectionFee`."],
    commonMistakes: ["Quên kẹp trần 2.000.000 cho `Collectible`."],
    followUp: ["Nếu thêm `COLLECTIBLE` trong 8SYSTEM thật, ngoài `Item` và `ItemFactory` còn file nào cần cập nhật?"]
  }),

  makeProblem({
    id: "P2-16", title: "Thay đổi nghiệp vụ: Nâng cấp chính sách mật khẩu mạnh & chặn tái sử dụng 3 mật khẩu gần nhất",
    member: "long", part: "p2", mandatory: true, priority: "A", category: "change", difficulty: "Trung bình", targetMinutes: 14,
    topics: ["Password Policy", "Character Classification", "History Queue"],
    btlLink: "Giảng viên hỏi: 'Nếu yêu cầu mật khẩu mạnh hơn (hoa, thường, số) và không trùng 3 mật khẩu gần nhất thì viết thế nào?'",
    relatedClass: "UserService", relatedMethod: "credentials() / changePassword()", sourcePath: "src/Server/service/UserService.java", slide: 9,
    description: "Viết `checkStrongPassword(String nextPass, List<String> recentPasswords)` (danh sách tối đa lịch sử cũ, mới nhất ở CUỐI):\n- `nextPass` phải không null, dài `8..128`, chứa ít nhất 1 chữ hoa (`A-Z`), 1 chữ thường (`a-z`), 1 chữ số (`0-9`) → sai trả `\"WEAK\"`.\n- Nếu `nextPass` trùng với bất kỳ mật khẩu nào trong **3 phần tử cuối cùng** của `recentPasswords` → trả `\"REUSED\"`.\n- Hợp lệ (kể cả trùng phần tử thứ 4 tính từ cuối trở về trước!) → trả `\"OK\"`.",
    contract: "public static String checkStrongPassword(String nextPass, List<String> recentPasswords)",
    constraints: ["recentPasswords có thể null hoặc rỗng hoặc dài hơn 3"],
    examples: [{ input: "\"Abcdef12\", [\"Old1\",\"Old2\",\"Old3\",\"Abcdef12\"]", output: "\"REUSED\"" }],
    starterCode: `import java.util.*;

public class Solution {
    public static String checkStrongPassword(String nextPass, List<String> recentPasswords) {
        // TODO
        return "";
    }
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public static String checkStrongPassword(String nextPass, List<String> recentPasswords) {
        if (nextPass == null || nextPass.length() < 8 || nextPass.length() > 128) return "WEAK";
        boolean up = false, low = false, dig = false;
        for (int i = 0; i < nextPass.length(); i++) {
            char c = nextPass.charAt(i);
            if (c >= 'A' && c <= 'Z') up = true;
            else if (c >= 'a' && c <= 'z') low = true;
            else if (c >= '0' && c <= '9') dig = true;
        }
        if (!up || !low || !dig) return "WEAK";
        if (recentPasswords != null) {
            int start = Math.max(0, recentPasswords.size() - 3);
            for (int i = start; i < recentPasswords.size(); i++) {
                if (nextPass.equals(recentPasswords.get(i))) return "REUSED";
            }
        }
        return "OK";
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public static String checkStrongPassword(String n, List<String> r) {
        if (n == null || n.length() < 8) return "WEAK";
        if (r != null && r.contains(n)) return "REUSED";
        return "OK";
    }
}`,
    hints: ["Kiểm tra đủ 3 cờ: chữ hoa, chữ thường, chữ số và độ dài 8..128.", "Chỉ quét từ `Math.max(0, recentPasswords.size() - 3)` đến cuối danh sách!", "Nếu mật khẩu cũ đã bị đẩy ra vị trí thứ 4 từ cuối thì được phép dùng lại."],
    guided: { prereq: "Duyệt ký tự O(L) và cắt cửa sổ 3 phần tử cuối.", pseudocode: "check len 8..128 + upper + lower + digit -> scan last 3 of recent -> REUSED else OK", lineNotes: ["Trong thực tế DB, lịch sử 3 mật khẩu gần nhất cũng PHẢI lưu dưới dạng `(salt, pbkdf2_hash)`, không bao giờ lưu plain text!"] },
    tests: [
      tc("Mật khẩu mạnh mới", "\"Phien08demo\"", "\"OK\"", `assertEq("OK", Solution.checkStrongPassword("Phien08demo", List.of("OldPass11")));`),
      tc("Thiếu chữ hoa / thiếu số", "\"phien08demo\" / \"PhienDemo\"", "\"WEAK\"", `assertEq("WEAK", Solution.checkStrongPassword("phien08demo", List.of())); assertEq("WEAK", Solution.checkStrongPassword("PhienDemo", List.of()));`),
      tc("Trùng 1 trong 3 mật khẩu gần nhất", "trong 3 phần tử cuối", "\"REUSED\"", `assertEq("REUSED", Solution.checkStrongPassword("Pass1111", List.of("Old00000", "Pass1111", "Pass2222", "Pass3333")));`),
      tc("Trùng phần tử thứ 4 từ cuối -> ĐƯỢC PHÉP", "vị trí 0 trong list 4 phần tử", "\"OK\"", `assertEq("OK", Solution.checkStrongPassword("Pass0000", List.of("Pass0000", "Pass1111", "Pass2222", "Pass3333")));`, true, "trap"),
      tc("recentPasswords là null", "null", "\"OK\"", `assertEq("OK", Solution.checkStrongPassword("Valid123", null));`, true, "edge"),
      tc("Quá 128 ký tự -> WEAK", "129 chars", "\"WEAK\"", `assertEq("WEAK", Solution.checkStrongPassword("Aa1" + "x".repeat(126), List.of()));`, true, "edge")
    ],
    stepExplanation: ["Kiểm độ mạnh theo 3 nhóm ký tự và chỉ đối chiếu cửa sổ 3 phần tử cuối."],
    commonMistakes: ["Gọi `recentPasswords.contains(nextPass)` trên toàn bộ lịch sử thay vì chỉ 3 phần tử gần nhất."],
    followUp: ["Nếu lưu lịch sử 3 mật khẩu trong SQLite của 8SYSTEM, ta phải lưu gì thay vì lưu chuỗi mật khẩu gốc?"]
  }),

  // ==================== 2 EXAM ====================
  makeProblem({
    id: "P2-17", title: "[Đề thi P2 · #1] Xây dựng hệ phân cấp OOP Entity/User/Item/ItemFactory/Auction + Phân quyền",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "exam", difficulty: "Khó", targetMinutes: 25,
    topics: ["OOP Architecture", "Factory", "Immutable Record", "RBAC"],
    btlLink: "Bài tổng hợp toàn bộ nhóm model trong `src/Shared/model/` của Phần 2.",
    relatedClass: "Entity, User, Item, ItemFactory, Auction", relatedMethod: "of() / create() / withBid()", sourcePath: "src/Shared/model/", slide: 8,
    description: "Xây dựng hoàn chỉnh trong `Solution`:\n1) `interface Entity { String id(); }`.\n2) `abstract class User implements Entity` với `enum Role { BIDDER, SELLER, ADMIN }`, `User.of(id, role)` trả `Bidder`/`Seller`/`Admin`.\n3) `abstract class Item implements Entity` với `enum Category { ELECTRONICS, ART, VEHICLE }`, `Item.create(cat, id, name)` trả `Electronics`/`Art`/`Vehicle`.\n4) `record Bid(String bidder, long amount)` và `record Auction(String id, String seller, Item item, long opening, List<Bid> bids) implements Entity` có defensive copy `List.copyOf(bids)`, `price()`, `leader()`, và `Auction applyBid(User actor, long amount)`: ném `IllegalArgumentException` nếu `actor.role() != Role.BIDDER` hoặc `amount <= price()` hoặc `actor.id().equals(leader())`, ngược lại trả về `Auction` mới có thêm `Bid`.",
    contract: "Solution.User.of, Solution.Item.create, Solution.Auction.applyBid",
    constraints: ["Auction gốc không bao giờ bị biến đổi sau khi gọi applyBid"],
    examples: [{ input: "a.applyBid(User.of(\"alice\", BIDDER), 200)", output: "Auction mới có price()=200, leader()=\"alice\"" }],
    starterCode: `import java.util.*;

public class Solution {
    public enum Role { BIDDER, SELLER, ADMIN }
    public enum Category { ELECTRONICS, ART, VEHICLE }
    public interface Entity { String id(); }
    public record Bid(String bidder, long amount) {}

    // TODO: Viết User (+ Bidder/Seller/Admin + User.of), Item (+ Electronics/Art/Vehicle + Item.create), record Auction (+ applyBid)
}`,
    referenceCode: `import java.util.*;

public class Solution {
    public enum Role { BIDDER, SELLER, ADMIN }
    public enum Category { ELECTRONICS, ART, VEHICLE }
    public interface Entity { String id(); }
    public record Bid(String bidder, long amount) {}

    public static abstract class User implements Entity {
        private final String id;
        protected User(String id) { this.id = id; }
        public final String id() { return id; }
        public abstract Role role();
        public static User of(String id, Role role) {
            if (role == null) throw new IllegalArgumentException("role");
            return switch (role) {
                case BIDDER -> new Bidder(id);
                case SELLER -> new Seller(id);
                case ADMIN -> new Admin(id);
            };
        }
    }
    public static final class Bidder extends User { public Bidder(String id){ super(id); } public Role role(){ return Role.BIDDER; } }
    public static final class Seller extends User { public Seller(String id){ super(id); } public Role role(){ return Role.SELLER; } }
    public static final class Admin  extends User { public Admin(String id){ super(id); }  public Role role(){ return Role.ADMIN; } }

    public static abstract class Item implements Entity {
        private final String id, name;
        protected Item(String id, String name) { this.id = id; this.name = name; }
        public final String id() { return id; }
        public final String name() { return name; }
        public abstract Category category();
        public static Item create(Category cat, String id, String name) {
            if (cat == null) throw new IllegalArgumentException("category");
            return switch (cat) {
                case ELECTRONICS -> new Electronics(id, name);
                case ART -> new Art(id, name);
                case VEHICLE -> new Vehicle(id, name);
            };
        }
    }
    public static final class Electronics extends Item { public Electronics(String id, String n){ super(id, n); } public Category category(){ return Category.ELECTRONICS; } }
    public static final class Art         extends Item { public Art(String id, String n){ super(id, n); }         public Category category(){ return Category.ART; } }
    public static final class Vehicle     extends Item { public Vehicle(String id, String n){ super(id, n); }     public Category category(){ return Category.VEHICLE; } }

    public record Auction(String id, String seller, Item item, long opening, List<Bid> bids) implements Entity {
        public Auction { bids = List.copyOf(bids); }
        public long price() { return bids.isEmpty() ? opening : bids.get(bids.size() - 1).amount(); }
        public String leader() { return bids.isEmpty() ? null : bids.get(bids.size() - 1).bidder(); }
        public Auction applyBid(User actor, long amount) {
            if (actor == null || actor.role() != Role.BIDDER) throw new IllegalArgumentException("Chỉ người mua được đặt giá.");
            if (amount <= price()) throw new IllegalArgumentException("Giá phải lớn hơn hiện tại.");
            if (actor.id().equals(leader())) throw new IllegalArgumentException("Bạn đang dẫn đầu.");
            var next = new ArrayList<>(bids);
            next.add(new Bid(actor.id(), amount));
            return new Auction(id, seller, item, opening, next);
        }
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    public enum Role { BIDDER, SELLER, ADMIN }
    public enum Category { ELECTRONICS, ART, VEHICLE }
    public interface Entity { String id(); }
    public record Bid(String bidder, long amount) {}
    public static class User implements Entity {
        String id; Role r; User(String i, Role r){this.id=i;this.r=r;}
        public String id(){return id;} public Role role(){return r;}
        public static User of(String i, Role r){return new User(i,r);}
    }
    public static class Item implements Entity {
        String id, n; Category c; Item(String i,String n,Category c){this.id=i;this.n=n;this.c=c;}
        public String id(){return id;} public String name(){return n;} public Category category(){return c;}
        public static Item create(Category c,String i,String n){return new Item(i,n,c);}
    }
    public record Auction(String id, String seller, Item item, long opening, List<Bid> bids) implements Entity {
        public long price(){return opening;} public String leader(){return null;}
        public Auction applyBid(User a, long amt){return this;}
    }
}`,
    hints: ["Đảm bảo `User`, `Item` là `abstract class` và `Auction` `implements Entity`.", "Trong `applyBid`, tạo `new ArrayList<>(bids)` rồi thêm `Bid` mới và `new Auction(...)`.", "Kiểm tra đầy đủ: role BIDDER, amount > price(), !actor.id().equals(leader())."],
    guided: { prereq: "Tổng hợp 4 trụ cột OOP + Factory + Record bất biến.", pseudocode: "Entity -> User(3), Item(3), Auction(defensive copy + applyBid)", lineNotes: ["Bài thi kiểm chứng toàn bộ phần thiết kế mô hình P2 của Long!"] },
    tests: [
      tc("User.of trả đúng lớp con", "Bidder/Seller/Admin", "đúng lớp", `assertTrue(Solution.User.of("a", Solution.Role.BIDDER) instanceof Solution.Bidder, "Bidder"); assertTrue(Solution.User.of("s", Solution.Role.SELLER) instanceof Solution.Seller, "Seller"); assertTrue(Solution.User.of("x", Solution.Role.ADMIN) instanceof Solution.Admin, "Admin");`),
      tc("Item.create trả đúng lớp con", "3 loại", "đúng lớp", `assertTrue(Solution.Item.create(Solution.Category.ELECTRONICS,"1","Cam") instanceof Solution.Electronics, "E"); assertTrue(Solution.Item.create(Solution.Category.ART,"2","Art") instanceof Solution.Art, "A"); assertTrue(Solution.Item.create(Solution.Category.VEHICLE,"3","Bike") instanceof Solution.Vehicle, "V");`),
      tc("Tất cả đều implements Entity", "Entity", "id() chung", `Solution.Entity e1 = Solution.User.of("u1", Solution.Role.BIDDER); Solution.Entity e2 = Solution.Item.create(Solution.Category.ART,"i1","Tranh"); Solution.Entity e3 = new Solution.Auction("a1","s", (Solution.Item)e2, 100, List.of()); assertEq("u1", e1.id()); assertEq("i1", e2.id()); assertEq("a1", e3.id());`),
      tc("applyBid hợp lệ tạo record mới không sửa record cũ", "100 -> 200", "a1=100, a2=200", `var it = Solution.Item.create(Solution.Category.ART,"i1","T"); var a1 = new Solution.Auction("a1","s",it,100,List.of()); var a2 = a1.applyBid(Solution.User.of("alice", Solution.Role.BIDDER), 200); assertEq(100L, a1.price()); assertEq(200L, a2.price()); assertEq("alice", a2.leader());`),
      tc("Seller / Admin không được đặt giá", "SELLER/ADMIN", "IAE", `var it = Solution.Item.create(Solution.Category.ART,"i1","T"); var a = new Solution.Auction("a1","s",it,100,List.of()); assertThrowsType(() -> a.applyBid(Solution.User.of("s", Solution.Role.SELLER), 200), IllegalArgumentException.class); assertThrowsType(() -> a.applyBid(Solution.User.of("ad", Solution.Role.ADMIN), 200), IllegalArgumentException.class);`, true, "exception"),
      tc("Giá <= price() bị từ chối", "100 <= 100", "IAE", `var it = Solution.Item.create(Solution.Category.ART,"i1","T"); var a = new Solution.Auction("a1","s",it,100,List.of()); assertThrowsType(() -> a.applyBid(Solution.User.of("alice", Solution.Role.BIDDER), 100), IllegalArgumentException.class);`, true, "exception"),
      tc("Người đang dẫn đầu không được tự đặt tiếp", "alice -> alice", "IAE", `var it = Solution.Item.create(Solution.Category.ART,"i1","T"); var u = Solution.User.of("alice", Solution.Role.BIDDER); var a = new Solution.Auction("a1","s",it,100,List.of()).applyBid(u, 200); assertThrowsType(() -> a.applyBid(u, 300), IllegalArgumentException.class);`, true, "exception"),
      tc("Người mua thứ hai đặt cao hơn thành công", "alice -> bob", "bob:300", `var it = Solution.Item.create(Solution.Category.ART,"i1","T"); var a = new Solution.Auction("a1","s",it,100,List.of()).applyBid(Solution.User.of("alice", Solution.Role.BIDDER), 200).applyBid(Solution.User.of("bob", Solution.Role.BIDDER), 300); assertEq(300L, a.price()); assertEq("bob", a.leader()); assertEq(2, a.bids().size());`, true),
      tc("Defensive copy chặn sửa list gốc", "raw.add", "không đổi", `var it = Solution.Item.create(Solution.Category.ART,"i1","T"); var raw = new ArrayList<Solution.Bid>(); var a = new Solution.Auction("a1","s",it,100,raw); raw.add(new Solution.Bid("x",999)); assertEq(0, a.bids().size());`, true, "edge"),
      tc("User và Item phải là abstract class", "reflection check", "abstract", `assertTrue(java.lang.reflect.Modifier.isAbstract(Solution.User.class.getModifiers()), "User must be abstract"); assertTrue(java.lang.reflect.Modifier.isAbstract(Solution.Item.class.getModifiers()), "Item must be abstract");`, true, "trap")
    ],
    stepExplanation: ["Đáp ứng đầy đủ 4 trụ cột OOP + Factory + bất biến + kiểm tra quyền."],
    commonMistakes: ["Quên khai báo `abstract` trên `User` hoặc `Item`."],
    followUp: ["Nếu cần chuyển `Auction` qua JSON bằng Gson, tại sao không cần khai báo `implements Serializable`?"]
  }),

  makeProblem({
    id: "P2-18", title: "[Đề thi P2 · #2] Xây dựng MiniUserService hoàn chỉnh với PBKDF2, Register, Login, Lock & ChangePassword",
    member: "long", part: "p2", mandatory: true, priority: "S", category: "exam", difficulty: "Khó", targetMinutes: 25,
    topics: ["UserService", "PBKDF2", "Authentication", "Security"],
    btlLink: "Tái hiện hoàn chỉnh `src/Server/service/UserService.java` dùng bộ nhớ Map thay cho SQLite.",
    relatedClass: "UserService", relatedMethod: "register / login / lock / changePassword", sourcePath: "src/Server/service/UserService.java", slide: 9,
    description: "Viết lớp `Solution` (dùng PBKDF2WithHmacSHA256 10.000 vòng + 16-byte salt + `MessageDigest.isEqual` để test chạy nhanh, không bao giờ lưu mật khẩu gốc!):\n- `void register(String name, String password, String role)`: chặn role khác `BIDDER`/`SELLER`, chặn tên chuẩn hóa `\"admin\"`, chuẩn hóa + kiểm regex `[a-z0-9_.-]{3,32}`, chặn trùng tên, kiểm mật khẩu `8..128` (lỗi ném `IllegalArgumentException`).\n- `String login(String name, String password)`: trả về `role` nếu thành công; kiểm mật khẩu sai/không tồn tại/`>128` TRƯỚC khi kiểm `locked` (sai thông tin ném IAE chứa `\"chưa đúng\"`, bị khóa ném IAE chứa `\"bị khóa\"`).\n- `void setLocked(String name, boolean locked)`: khóa/mở khóa tài khoản.\n- `void changePassword(String name, String current, String next)`: xác minh `current`, chặn trùng mật khẩu cũ, kiểm độ dài `8..128`, sinh salt mới + hash mới.",
    contract: "register, login, setLocked, changePassword",
    constraints: ["Tất cả các trường hợp lỗi ném IllegalArgumentException"],
    examples: [{ input: "register(\"Alice\",\"Pass1234\",\"BIDDER\"); login(\"alice\",\"Pass1234\")", output: "\"BIDDER\"" }],
    starterCode: `import java.security.*;
import java.util.*;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

public class Solution {
    // TODO: Xây dựng MiniUserService đầy đủ
    public void register(String name, String password, String role) { throw new UnsupportedOperationException(); }
    public String login(String name, String password) { throw new UnsupportedOperationException(); }
    public void setLocked(String name, boolean locked) { throw new UnsupportedOperationException(); }
    public void changePassword(String name, String current, String next) { throw new UnsupportedOperationException(); }
}`,
    referenceCode: `import java.security.*;
import java.util.*;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

public class Solution {
    private static final class Acc {
        final String role; byte[] salt, hash; boolean locked;
        Acc(String r, byte[] s, byte[] h) { role = r; salt = s; hash = h; }
    }
    private final Map<String, Acc> accounts = new HashMap<>();
    private final SecureRandom random = new SecureRandom();

    private static String norm(String s) { return s == null ? "" : s.strip().toLowerCase(Locale.ROOT); }
    private static byte[] pbkdf2(String pass, byte[] salt) {
        var spec = new PBEKeySpec(pass.toCharArray(), salt, 10_000, 256);
        try { return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded(); }
        catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
        finally { spec.clearPassword(); }
    }
    private static void checkPass(String p) {
        if (p == null || p.length() < 8 || p.length() > 128) throw new IllegalArgumentException("Mật khẩu cần 8-128 ký tự.");
    }

    public synchronized void register(String name, String password, String role) {
        if (!"BIDDER".equals(role) && !"SELLER".equals(role)) throw new IllegalArgumentException("Vai trò không hợp lệ.");
        String n = norm(name);
        if ("admin".equals(n)) throw new IllegalArgumentException("Tên dành cho quản trị.");
        if (!n.matches("[a-z0-9_.-]{3,32}")) throw new IllegalArgumentException("Tên tài khoản không hợp lệ.");
        if (accounts.containsKey(n)) throw new IllegalArgumentException("Tên tài khoản đã tồn tại.");
        checkPass(password);
        byte[] salt = new byte[16]; random.nextBytes(salt);
        accounts.put(n, new Acc(role, salt, pbkdf2(password, salt)));
    }
    public synchronized String login(String name, String password) {
        Acc a = accounts.get(norm(name));
        if (password == null || password.length() > 128 || a == null || !MessageDigest.isEqual(a.hash, pbkdf2(password, a.salt)))
            throw new IllegalArgumentException("Tên đăng nhập hoặc mật khẩu chưa đúng.");
        if (a.locked) throw new IllegalArgumentException("Tài khoản đã bị khóa.");
        return a.role;
    }
    public synchronized void setLocked(String name, boolean locked) {
        Acc a = accounts.get(norm(name));
        if (a == null) throw new IllegalArgumentException("Không tìm thấy.");
        a.locked = locked;
    }
    public synchronized void changePassword(String name, String current, String next) {
        login(name, current);
        if (current.equals(next)) throw new IllegalArgumentException("Mật khẩu mới phải khác cũ.");
        checkPass(next);
        Acc a = accounts.get(norm(name));
        byte[] salt = new byte[16]; random.nextBytes(salt);
        a.salt = salt;
        a.hash = pbkdf2(next, salt);
    }
}`,
    wrongCode: `import java.util.*;
public class Solution {
    Map<String, String> m = new HashMap<>();
    public void register(String n, String p, String r) { m.put(n, p); }
    public String login(String n, String p) { return m.get(n).equals(p) ? "BIDDER" : ""; }
    public void setLocked(String n, boolean l) {}
    public void changePassword(String n, String c, String nx) { m.put(n, nx); }
}`,
    hints: ["Dùng `synchronized` để bảo vệ map `accounts` khi đăng ký/đổi mật khẩu.", "Trong `login`, kiểm tra mật khẩu xong mới kiểm `a.locked`.", "Trong `changePassword`, nhớ tạo salt mới 16 byte chứ không dùng lại salt cũ!"],
    guided: { prereq: "Tổng hợp toàn bộ vòng đời tài khoản của `UserService.java`.", pseudocode: "register -> check role/admin/regex/dup/pass -> salt+pbkdf2\nlogin -> check pass with MessageDigest.isEqual -> check locked\nchangePassword -> login -> != same -> new salt+pbkdf2", lineNotes: ["Trong đề thi dùng 10.000 vòng để 10 test chạy dưới 0.3s; trong 8SYSTEM thực tế là 210.000 vòng!"] },
    tests: [
      tc("Đăng ký + đăng nhập không phân biệt hoa thường tên", "Alice -> alice", "\"BIDDER\"", `var u = new Solution(); u.register(" Alice ", "Pass1234", "BIDDER"); assertEq("BIDDER", u.login("alice", "Pass1234"));`),
      tc("Chặn trùng tên tài khoản", "dup", "IAE", `var u = new Solution(); u.register("alice", "Pass1234", "BIDDER"); assertThrowsType(() -> u.register("ALICE", "Pass5678", "SELLER"), IllegalArgumentException.class);`),
      tc("Chặn tạo ADMIN và tên admin", "ADMIN / admin", "IAE", `var u = new Solution(); assertThrowsType(() -> u.register("a123", "Pass1234", "ADMIN"), IllegalArgumentException.class); assertThrowsType(() -> u.register("Admin", "Pass1234", "BIDDER"), IllegalArgumentException.class);`),
      tc("Sai mật khẩu báo chứa 'chưa đúng'", "wrong pass", "chưa đúng", `var u = new Solution(); u.register("alice", "Pass1234", "BIDDER"); assertThrowsMsg(() -> u.login("alice", "Wrong123"), "chưa đúng");`),
      tc("Tài khoản bị khóa + đúng pass -> 'bị khóa'", "locked + right pass", "bị khóa", `var u = new Solution(); u.register("alice", "Pass1234", "BIDDER"); u.setLocked("alice", true); assertThrowsMsg(() -> u.login("alice", "Pass1234"), "bị khóa");`, true),
      tc("Tài khoản bị khóa + SAI pass -> 'chưa đúng' (không lộ locked)", "locked + wrong pass", "chưa đúng", `var u = new Solution(); u.register("alice", "Pass1234", "BIDDER"); u.setLocked("alice", true); assertThrowsMsg(() -> u.login("alice", "Wrong123"), "chưa đúng");`, true, "trap"),
      tc("Đổi mật khẩu thành công + pass cũ mất hiệu lực", "changePassword", "mật khẩu mới hoạt động", `var u = new Solution(); u.register("alice", "Pass1234", "SELLER"); u.changePassword("alice", "Pass1234", "NewPass99"); assertEq("SELLER", u.login("alice", "NewPass99")); assertThrowsMsg(() -> u.login("alice", "Pass1234"), "chưa đúng");`, true),
      tc("Đổi mật khẩu trùng cũ bị chặn", "same pass", "IAE", `var u = new Solution(); u.register("alice", "Pass1234", "BIDDER"); assertThrowsType(() -> u.changePassword("alice", "Pass1234", "Pass1234"), IllegalArgumentException.class);`, true),
      tc("Mật khẩu ngắn 7 ký tự bị chặn", "7 chars", "IAE", `var u = new Solution(); assertThrowsType(() -> u.register("alice", "1234567", "BIDDER"), IllegalArgumentException.class);`, true, "edge"),
      tc("Mật khẩu dài > 128 ký tự lúc login không bị chậm/lỗi", "200 chars", "chưa đúng", `var u = new Solution(); u.register("alice", "Pass1234", "BIDDER"); assertThrowsMsg(() -> u.login("alice", "x".repeat(200)), "chưa đúng");`, true, "edge")
    ],
    stepExplanation: ["Kết hợp đầy đủ chuẩn hóa, băm PBKDF2 + salt mới, kiểm khóa sau mật khẩu."],
    commonMistakes: ["Báo `bị khóa` trước khi xác minh mật khẩu."],
    followUp: ["Làm sao kiểm chứng được hai người dùng cùng đặt mật khẩu `Phien08demo` có hash khác nhau trong SQLite?"]
  }),

  // ==================== 5 BACKUP ====================
  makeProblem({
    id: "P2-B1", title: "[Dự phòng] Tính bước subsampling trước khi decode ảnh trong ProductPhoto",
    member: "long", part: "p2", mandatory: false, priority: "B", category: "fill", difficulty: "Cơ bản", targetMinutes: 6,
    topics: ["Image Processing", "Memory Guard"],
    btlLink: "ProductPhoto.prepare() tính `sample = Math.max(1, Math.max(width, height) / SIDE)` tránh OutOfMemoryError khi mở ảnh 40MP.",
    relatedClass: "ProductPhoto", relatedMethod: "prepare()", sourcePath: "src/Shared/model/ProductPhoto.java", slide: 9,
    description: "Viết `computeSubsampling(int w, int h, int side)`: trả `Math.max(1, Math.max(w, h) / side)` (ném IAE nếu `w <= 0 || h <= 0 || side <= 0`).",
    contract: "public static int computeSubsampling(int w, int h, int side)",
    constraints: ["Kết quả luôn >= 1"],
    examples: [{ input: "4000, 3000, 1000", output: "4" }, { input: "800, 600, 1000", output: "1" }],
    starterCode: `public class Solution { public static int computeSubsampling(int w, int h, int side) { return 0; } }`,
    referenceCode: `public class Solution { public static int computeSubsampling(int w, int h, int side) { if (w <= 0 || h <= 0 || side <= 0) throw new IllegalArgumentException(); return Math.max(1, Math.max(w, h) / side); } }`,
    wrongCode: `public class Solution { public static int computeSubsampling(int w, int h, int side) { return Math.max(w, h) / side; } }`,
    hints: ["Kiểm tra <= 0 ném IAE.", "Khi ảnh nhỏ hơn side, phép chia nguyên ra 0 nên cần `Math.max(1, ...)`.", "Khớp dòng 32 ProductPhoto.java."],
    guided: { prereq: "Tránh OOM bằng đọc subsampling thay vì decode nguyên ảnh 6000x4000 vào RAM.", pseudocode: "Math.max(1, Math.max(w, h) / side)", lineNotes: ["Nếu không có Math.max(1, ...), sample = 0 sẽ gây lỗi ImageReadParam."] },
    tests: [
      tc("4000x3000 -> 4", "4000,3000,1000", "4", `assertEq(4, Solution.computeSubsampling(4000, 3000, 1000));`),
      tc("800x600 -> 1", "800,600,1000", "1", `assertEq(1, Solution.computeSubsampling(800, 600, 1000));`),
      tc("1000x1000 -> 1", "1000,1000,1000", "1", `assertEq(1, Solution.computeSubsampling(1000, 1000, 1000));`),
      tc("1999x500 -> 1", "1999,500,1000", "1", `assertEq(1, Solution.computeSubsampling(1999, 500, 1000));`, true),
      tc("256px avatar", "1024,768,256", "4", `assertEq(4, Solution.computeSubsampling(1024, 768, 256));`, true),
      tc("Đầu vào <= 0 ném IAE", "0", "IAE", `assertThrowsType(() -> Solution.computeSubsampling(0, 10, 100), IllegalArgumentException.class);`, true)
    ],
    stepExplanation: ["Dùng `Math.max(1, Math.max(w, h) / side)`."],
    commonMistakes: ["Quên `Math.max(1, ...)` trả về 0."],
    followUp: ["Giới hạn kích thước ảnh sản phẩm và ảnh đại diện (avatar) trong `ProductPhoto.java` khác nhau thế nào?"]
  }),

  makeProblem({
    id: "P2-B2", title: "[Dự phòng] Fallback tên hiển thị AccountProfile khi display trống",
    member: "long", part: "p2", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 6,
    topics: ["AccountProfile", "Null Handling"],
    btlLink: "Khi người dùng chưa đặt tên hiển thị (display rỗng), UI rơi về hiển thị `@username`.",
    relatedClass: "AccountProfile", relatedMethod: "displayLabel()", sourcePath: "src/Shared/model/AccountProfile.java", slide: 9,
    description: "Viết `formatIdentity(String username, String displayName, boolean locked)`: nếu `displayName` không null và không blank thì lấy `displayName.strip()`, ngược lại lấy `\"@\" + username`; nếu `locked` thì thêm hậu tố `\" [Bị khóa]\"`.",
    contract: "public static String formatIdentity(String username, String displayName, boolean locked)",
    constraints: ["username luôn khác null"],
    examples: [{ input: "\"alice\", \"\", false", output: "\"@alice\"" }],
    starterCode: `public class Solution { public static String formatIdentity(String username, String displayName, boolean locked) { return ""; } }`,
    referenceCode: `public class Solution { public static String formatIdentity(String username, String displayName, boolean locked) { String base = (displayName != null && !displayName.isBlank()) ? displayName.strip() : "@" + username; return locked ? base + " [Bị khóa]" : base; } }`,
    wrongCode: `public class Solution { public static String formatIdentity(String u, String d, boolean l) { return d == null ? u : d; } }`,
    hints: ["Kiểm `displayName != null && !displayName.isBlank()`.", "Nhớ `.strip()` tên hiển thị.", "Thêm `\" [Bị khóa]\"` khi `locked == true`."],
    guided: { prereq: "Xử lý fallback chuỗi an toàn.", pseudocode: "base = non-blank(display) ? strip : '@' + user; locked ? base + ' [Bị khóa]' : base", lineNotes: ["Khớp cách hiển thị danh sách tài khoản trong AdminWorkspaceView."] },
    tests: [
      tc("Có tên hiển thị", "alice, Nguyễn An, false", "\"Nguyễn An\"", `assertEq("Nguyễn An", Solution.formatIdentity("alice", "  Nguyễn An  ", false));`),
      tc("Tên hiển thị rỗng -> @username", "alice, \"\", false", "\"@alice\"", `assertEq("@alice", Solution.formatIdentity("alice", "", false));`),
      tc("Tên hiển thị null + bị khóa", "bob, null, true", "\"@bob [Bị khóa]\"", `assertEq("@bob [Bị khóa]", Solution.formatIdentity("bob", null, true));`),
      tc("Toàn dấu cách -> @username", "\"   \"", "\"@tan\"", `assertEq("@tan", Solution.formatIdentity("tan", "   ", false));`, true),
      tc("Có tên + bị khóa", "tan, Tân, true", "\"Tân [Bị khóa]\"", `assertEq("Tân [Bị khóa]", Solution.formatIdentity("tan", "Tân", true));`, true),
      tc("displayName 1 ký tự", "\"A\"", "\"A\"", `assertEq("A", Solution.formatIdentity("a", "A", false));`, true)
    ],
    stepExplanation: ["Kiểm blank trước khi fallback về `@username`."],
    commonMistakes: ["Chỉ kiểm `displayName == null` mà bỏ sót `\"   \"`."],
    followUp: ["Bảng `profile` trong SQLite liên kết với bảng `account` qua khóa ngoại nào?"]
  }),

  makeProblem({
    id: "P2-B3", title: "[Dự phòng] Phân tích vai trò an toàn parseRole() báo lỗi tiếng Việt",
    member: "long", part: "p2", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 6,
    topics: ["Enum Parsing", "Exception Wrapping"],
    btlLink: "AuctionServer.parseRole() chuyển chuỗi JSON sang `User.Role`, bắt IllegalArgumentException và trả thông báo tiếng Việt rõ ràng.",
    relatedClass: "User", relatedMethod: "User.Role", sourcePath: "src/Shared/model/User.java", slide: 8,
    description: "Viết `parseRole(String raw)` trả về `\"BIDDER\"`/`\"SELLER\"`/`\"ADMIN\"` (chấp nhận chính xác chữ hoa theo `User.Role.valueOf`, KHÔNG chấp nhận chữ thường hoặc khoảng trắng thừa); nếu null hoặc không hợp lệ ném `IllegalArgumentException(\"Vai trò tài khoản không hợp lệ.\")`.",
    contract: "public static String parseRole(String raw)",
    constraints: ["Khớp chính xác User.Role.valueOf"],
    examples: [{ input: "\"SELLER\"", output: "\"SELLER\"" }, { input: "\"seller\"", output: "throws IAE" }],
    starterCode: `public class Solution { enum Role { BIDDER, SELLER, ADMIN } public static String parseRole(String raw) { return ""; } }`,
    referenceCode: `public class Solution { enum Role { BIDDER, SELLER, ADMIN } public static String parseRole(String raw) { if (raw == null) throw new IllegalArgumentException("Vai trò tài khoản không hợp lệ."); try { return Role.valueOf(raw).name(); } catch (IllegalArgumentException e) { throw new IllegalArgumentException("Vai trò tài khoản không hợp lệ."); } } }`,
    wrongCode: `public class Solution { enum Role { BIDDER, SELLER, ADMIN } public static String parseRole(String raw) { return raw.toUpperCase(); } }`,
    hints: ["Gọi `Role.valueOf(raw)` trong try-catch.", "Kiểm tra `raw == null` trước vì `Enum.valueOf(null)` ném `NullPointerException` chứ không phải `IllegalArgumentException`!", "Thông điệp lỗi phải chứa `Vai trò tài khoản không hợp lệ.`."],
    guided: { prereq: "Ngoại lệ của `Enum.valueOf` với `null` vs chuỗi lạ.", pseudocode: "if raw == null -> throw IAE; try Role.valueOf(raw).name() catch -> throw IAE", lineNotes: ["Khớp dòng 291 AuctionServer.java."] },
    tests: [
      tc("BIDDER", "\"BIDDER\"", "\"BIDDER\"", `assertEq("BIDDER", Solution.parseRole("BIDDER"));`),
      tc("SELLER & ADMIN", "SELLER/ADMIN", "OK", `assertEq("SELLER", Solution.parseRole("SELLER")); assertEq("ADMIN", Solution.parseRole("ADMIN"));`),
      tc("Chữ thường bị từ chối", "\"bidder\"", "IAE", `assertThrowsMsg(() -> Solution.parseRole("bidder"), "Vai trò tài khoản không hợp lệ.");`),
      tc("null không ném NPE mà ném IAE", "null", "IAE", `assertThrowsMsg(() -> Solution.parseRole(null), "Vai trò tài khoản không hợp lệ.");`, true, "trap"),
      tc("Chuỗi rỗng", "\"\"", "IAE", `assertThrowsMsg(() -> Solution.parseRole(""), "Vai trò tài khoản không hợp lệ.");`, true),
      tc("Vai trò lạ", "\"MODERATOR\"", "IAE", `assertThrowsMsg(() -> Solution.parseRole("MODERATOR"), "Vai trò tài khoản không hợp lệ.");`, true)
    ],
    stepExplanation: ["Kiểm null trước `Enum.valueOf` để luôn ném đúng kiểu ngoại lệ và thông điệp tiếng Việt."],
    commonMistakes: ["Để `Enum.valueOf(null)` ném `NullPointerException`."],
    followUp: ["Tại sao trong giao thức mạng JSON nên bắt lỗi chặt `valueOf` thay vì âm thầm ép mặc định?"]
  }),

  makeProblem({
    id: "P2-B4", title: "[Dự phòng] Liên kết danh tính OAuth & chọn vai trò an toàn trong UserService",
    member: "long", part: "p2", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 8,
    topics: ["OAuth Linking", "Safe Role Default"],
    btlLink: "UserService.registerOrLoginOAuth() chuẩn hóa provider viết hoa và ép vai trò mới chỉ được là BIDDER hoặc SELLER (không bao giờ ADMIN).",
    relatedClass: "UserService", relatedMethod: "registerOrLoginOAuth()", sourcePath: "src/Server/service/UserService.java", slide: 9,
    description: "Viết `resolveOAuthKeyAndRole(String provider, String providerUid, String preferredRole)`:\n- Nếu `provider` hoặc `providerUid` null/blank → ném `IllegalArgumentException(\"Thiếu thông tin định danh OAuth.\")`.\n- Chuẩn hóa `normProvider = provider.trim().toUpperCase(Locale.ROOT)`, `uid = providerUid.trim()`.\n- Vai trò an toàn: chỉ `\"SELLER\"` nếu `\"SELLER\".equals(preferredRole)`, mọi giá trị khác (kể cả `\"ADMIN\"` hay `null`) ép về `\"BIDDER\"`.\n- Trả về `normProvider + \":\" + uid + \"|\" + safeRole`.",
    contract: "public static String resolveOAuthKeyAndRole(String provider, String providerUid, String preferredRole)",
    constraints: ["Không bao giờ trả về vai trò ADMIN"],
    examples: [{ input: "\"google\", \"12345\", \"ADMIN\"", output: "\"GOOGLE:12345|BIDDER\"" }],
    starterCode: `public class Solution { public static String resolveOAuthKeyAndRole(String provider, String providerUid, String preferredRole) { return ""; } }`,
    referenceCode: `import java.util.Locale;
public class Solution {
    public static String resolveOAuthKeyAndRole(String provider, String providerUid, String preferredRole) {
        if (provider == null || provider.isBlank() || providerUid == null || providerUid.isBlank())
            throw new IllegalArgumentException("Thiếu thông tin định danh OAuth.");
        String p = provider.trim().toUpperCase(Locale.ROOT);
        String u = providerUid.trim();
        String r = "SELLER".equals(preferredRole) ? "SELLER" : "BIDDER";
        return p + ":" + u + "|" + r;
    }
}`,
    wrongCode: `public class Solution { public static String resolveOAuthKeyAndRole(String p, String u, String r) { return p + ":" + u + "|" + r; } }`,
    hints: [
      "Kiểm null/blank cả `provider` lẫn `providerUid` và ném `IllegalArgumentException` nếu thiếu.",
      "Chuẩn hóa `provider` thành chữ hoa (`toUpperCase(Locale.ROOT)`) và `trim()` `providerUid`.",
      "Chặn `ADMIN` bằng đúng whitelist `\"SELLER\".equals(preferredRole) ? \"SELLER\" : \"BIDDER\"`."
    ],
    guided: { prereq: "Fail-safe defaults trong phân quyền OAuth.", pseudocode: "validate -> upper(provider) + trim(uid) + (SELLER ? SELLER : BIDDER)", lineNotes: ["Khớp dòng 63–74 UserService.java."] },
    tests: [
      tc("Ép ADMIN về BIDDER", "google, 123, ADMIN", "\"GOOGLE:123|BIDDER\"", `assertEq("GOOGLE:123|BIDDER", Solution.resolveOAuthKeyAndRole("google", "123", "ADMIN"));`),
      tc("Giữ SELLER hợp lệ", "Google, 99, SELLER", "\"GOOGLE:99|SELLER\"", `assertEq("GOOGLE:99|SELLER", Solution.resolveOAuthKeyAndRole(" Google ", " 99 ", "SELLER"));`),
      tc("preferredRole null về BIDDER", "google, 1, null", "\"GOOGLE:1|BIDDER\"", `assertEq("GOOGLE:1|BIDDER", Solution.resolveOAuthKeyAndRole("google", "1", null));`),
      tc("provider rỗng ném IAE", "\"\", 1, BIDDER", "IAE", `assertThrowsMsg(() -> Solution.resolveOAuthKeyAndRole("", "1", "BIDDER"), "OAuth");`, true),
      tc("uid rỗng ném IAE", "google, \"  \"", "IAE", `assertThrowsMsg(() -> Solution.resolveOAuthKeyAndRole("google", "  ", "BIDDER"), "OAuth");`, true),
      tc("Provider khác chữ thường", "github, abc, BIDDER", "\"GITHUB:abc|BIDDER\"", `assertEq("GITHUB:abc|BIDDER", Solution.resolveOAuthKeyAndRole("github", "abc", "BIDDER"));`, true)
    ],
    stepExplanation: ["Dùng whitelist `SELLER` và mặc định an toàn về `BIDDER`."],
    commonMistakes: ["Cho phép truyền thẳng `preferredRole` dẫn đến tạo tài khoản `ADMIN` qua OAuth."],
    followUp: ["Bảng `oauth_identity` dùng khóa chính kép `(provider, provider_uid)` nhằm mục đích gì?"]
  }),

  makeProblem({
    id: "P2-B5", title: "[Dự phòng · Full Program] Bộ kiểm định danh sách đăng ký tài khoản từ stdin",
    member: "long", part: "p2", mandatory: false, priority: "B", category: "implement", difficulty: "Cơ bản", targetMinutes: 12,
    judgeType: "java-program", className: "Main",
    topics: ["Stdin/Stdout", "UserService Rules"],
    btlLink: "Luyện chế độ Java Full Program áp dụng toàn bộ luật kiểm định `UserService.register()`.",
    relatedClass: "UserService", relatedMethod: "register()", sourcePath: "src/Server/service/UserService.java", slide: 9,
    description: "Đọc từ `System.in`: dòng 1 là `n`, `n` dòng tiếp theo mỗi dòng `username password role` (không chứa dấu cách bên trong mỗi token).\nDuy trì tập các tài khoản đã đăng ký thành công; với mỗi dòng in `OK <normName>` nếu hợp lệ (role là `BIDDER`/`SELLER`, normName != `admin`, khớp `[a-z0-9_.-]{3,32}`, chưa trùng, password dài `8..128`), ngược lại in `REJECT`.",
    contract: "public class Main { public static void main(String[] args) }",
    constraints: ["1 <= n <= 100"],
    examples: [{ input: "2\nAlice Pass1234 BIDDER\nalice Pass5678 SELLER", output: "OK alice\nREJECT" }],
    starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // TODO
    }
}`,
    referenceCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        Set<String> seen = new HashSet<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            String u = sc.next().toLowerCase(Locale.ROOT);
            String p = sc.next();
            String r = sc.next();
            boolean ok = ("BIDDER".equals(r) || "SELLER".equals(r))
                && !"admin".equals(u)
                && u.matches("[a-z0-9_.-]{3,32}")
                && p.length() >= 8 && p.length() <= 128
                && seen.add(u);
            sb.append(ok ? "OK " + u : "REJECT").append("\\n");
        }
        System.out.print(sb);
    }
}`,
    wrongCode: `import java.util.*;
public class Main { public static void main(String[] a){ Scanner s=new Scanner(System.in); int n=s.nextInt(); for(int i=0;i<n;i++) System.out.println("OK " + s.next()); } }`,
    hints: ["Nhớ dùng `Set<String> seen` để kiểm tra trùng tên sau khi đổi chữ thường.", "Đừng thêm vào `seen` nếu các điều kiện khác chưa thỏa (`&& seen.add(u)` đặt cuối cùng!).", "Chặn `admin` và vai trò `ADMIN`."],
    guided: { prereq: "Short-circuit evaluation trong Java (`&&`) kết hợp `Set.add()`.", pseudocode: "đọc n -> kiểm role, !admin, regex, len pass, && seen.add(u) -> in OK u / REJECT", lineNotes: ["Đặt `seen.add(u)` ở cuối chuỗi `&&` đảm bảo tài khoản bị lỗi mật khẩu sẽ không làm chiếm mất tên tài khoản!"] },
    tests: [
      ioTc("Trùng tên khác hoa thường", "2\nAlice Pass1234 BIDDER\nalice Pass5678 SELLER\n", "OK alice\nREJECT"),
      ioTc("Chặn admin và ADMIN", "2\nAdmin Pass1234 BIDDER\nbob1 Pass1234 ADMIN\n", "REJECT\nREJECT"),
      ioTc("Lỗi mật khẩu không chiếm tên", "2\ntan1 short BIDDER\ntan1 ValidPass1 BIDDER\n", "REJECT\nOK tan1", true, "trap"),
      ioTc("Biên 3 ký tự & 8 ký tự pass", "1\na_1 12345678 SELLER\n", "OK a_1", true, "edge"),
      ioTc("Tên có ký tự lạ", "1\ntan@uet Pass1234 BIDDER\n", "REJECT", true),
      ioTc("Nhiều tài khoản hỗn hợp", "3\nsel1 Pass1234 SELLER\nbid1 Pass1234 BIDDER\nsel1 Pass1234 BIDDER\n", "OK sel1\nOK bid1\nREJECT", true)
    ],
    stepExplanation: ["Áp dụng short-circuit `&&` để chỉ đăng ký vào `Set` khi mọi quy tắc đã qua."],
    commonMistakes: ["Gọi `seen.add(u)` trước khi kiểm độ dài mật khẩu nên lần thử sau với cùng tên bị từ chối oan."],
    followUp: ["Trong `UserService.create()`, vì sao phương thức được gắn từ khóa `synchronized`?"]
  })
];
