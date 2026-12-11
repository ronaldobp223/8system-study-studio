// 8SYSTEM Defense Sprint — 7-Tab Personalized Defense Preparation Module (19/12/2026)
// Tabs: dashboard | library | code/<id> | source | viz | exam | weakness | legacy/<id>
window.SprintViews = (() => {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mdInline = s => esc(s)
    .replace(/\$O\(([^$]+)\)\$/g, (_, m) => `<code>O(${m.replace(/\\log/g, "log")})</code>`)
    .replace(/\$([^$\n]+)\$/g, (_, m) => `<code>${m.replace(/\\times/g, "×").replace(/\\log/g, "log")}</code>`)
    .replace(/`([^`\n]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");

  const MEMBERS = [
    { id: "tuan", name: "Nguyễn Khắc Anh Tuấn", short: "Tuấn", part: "P1 · JavaFX Client", mssv: "25020810", color: "var(--cyan)" },
    { id: "long", name: "Nguyễn Đình Hải Long", short: "Long", part: "P2 · OOP & UserService", mssv: "25020678", color: "var(--amber)" },
    { id: "tan",  name: "Nguyễn Ngọc Tân", short: "Tân", part: "P3 + Mở rộng", mssv: "25020798", color: "var(--primary-hover)" },
    { id: "tu",   name: "Nguyễn Tuấn Tú", short: "Tú", part: "P4 · Mạng, SQLite & CI", mssv: "25020803", color: "var(--emerald)" }
  ];
  const CAT_LABELS = {
    reading: "Đọc hiểu", fill: "Điền code", debug: "Sửa lỗi",
    implement: "Viết lại", edge: "Trường hợp biên", change: "Đổi nghiệp vụ", exam: "Đề thi tổng hợp"
  };
  const ORAL_CAT_LABELS = {
    algo: "Thuật toán", java: "Code & Java", predict: "Dự đoán hành vi",
    debug: "Tìm & sửa lỗi", change: "Đổi nghiệp vụ", arch: "Kiến trúc chung"
  };

  function highlightJava(code) {
    const KW = "public|private|protected|static|final|class|record|interface|enum|extends|implements|return|new|if|else|for|while|try|catch|finally|throw|throws|var|void|long|int|boolean|synchronized|volatile|switch|case|yield|abstract|this|null|true|false|continue|import|package|default|byte|char";
    const re = new RegExp(`(\\/\\*[\\s\\S]*?\\*\\/|(?<!:)\\/\\/[^\\n]*)|(&quot;.*?&quot;|'[^'\\n]*')|(@\\w+)|\\b(${KW})\\b|\\b(\\d[\\d_]*)\\b`, "gm");
    return esc(code).replace(re, (m, c, s, a, k, n) =>
      c ? `<span class="cm">${c}</span>` : s ? `<span class="st">${s}</span>` : a ? `<span class="an">${a}</span>`
        : k ? `<span class="kw">${k}</span>` : `<span class="nu">${n}</span>`);
  }

  function formatSec(s) {
    const t = Math.max(0, Math.floor(s));
    const m = Math.floor(t / 60);
    const sec = t % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  function countdownToDefense() {
    const target = new Date("2026-12-19T08:00:00+07:00").getTime();
    const diff = target - Date.now();
    if (diff <= 0) return { passed: true, days: 0, hours: 0, mins: 0, label: "Đã đến ngày bảo vệ 19/12/2026!" };
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    return { passed: false, days, hours, mins, label: `Còn ${days} ngày ${hours} giờ ${mins} phút` };
  }

  function prioBadge(p) {
    if (p === "S") return `<span class="badge err" title="Must Master — Ưu tiên cao nhất theo vai trò mã nguồn">S · Cốt lõi</span>`;
    if (p === "A") return `<span class="badge warn" title="Should Know — Phương thức hỗ trợ & tình huống quan trọng">A · Quan trọng</span>`;
    return `<span class="badge" title="Optional — Dự phòng / mở rộng">B · Dự phòng</span>`;
  }

  function statusBadges(progEntry) {
    if (!progEntry || !progEntry.attempts) return `<span class="badge">Chưa làm</span>`;
    const parts = [];
    if (progEntry.mastered) parts.push(`<span class="badge ok">★ Mastered</span>`);
    else if (progEntry.independent) parts.push(`<span class="badge cyan">Independent</span>`);
    else if (progEntry.accepted) parts.push(`<span class="badge ok">Accepted</span>`);
    else parts.push(`<span class="badge err">${esc(progEntry.lastVerdict || "Chưa đạt")} (${progEntry.attempts})</span>`);
    return parts.join(" ");
  }

  function verdictBadge(verdict) {
    if (verdict === "Accepted" || verdict === "Sample Passed" || verdict === "Custom Run OK") return `<span class="badge ok">${esc(verdict)}</span>`;
    if (verdict === "Server Offline") return `<span class="badge warn">Server Offline</span>`;
    return `<span class="badge err">${esc(verdict || "Error")}</span>`;
  }

  function wireSplit(container, storageKey, defaultLeftPct = 45) {
    const left = container.querySelector(".split-left");
    const gutter = container.querySelector(".split-gutter");
    if (!left || !gutter) return () => {};
    const saved = Number(localStorage.getItem("studio:split:" + storageKey));
    const initPct = saved >= 24 && saved <= 74 ? saved : defaultLeftPct;
    left.style.width = initPct + "%";
    left.style.flex = "none";
    const right = container.querySelector(".split-right");
    if (right) right.style.flex = "1";
    let dragging = false;
    gutter.addEventListener("mousedown", (e) => { dragging = true; gutter.classList.add("dragging"); document.body.style.userSelect = "none"; e.preventDefault(); });
    const onMove = (e) => {
      if (!dragging) return;
      const rect = container.getBoundingClientRect();
      const pct = Math.max(24, Math.min(74, ((e.clientX - rect.left) / rect.width) * 100));
      left.style.width = pct.toFixed(1) + "%";
      localStorage.setItem("studio:split:" + storageKey, pct.toFixed(1));
      window.StudioApp?.layoutEditor?.();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false; gutter.classList.remove("dragging"); document.body.style.userSelect = "";
      window.StudioApp?.layoutEditor?.();
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }

  // ==================== 5 BUILT-IN 8SYSTEM ALGORITHM VISUALIZERS ====================
  const SPRINT_VIZ_PRESETS = [
    {
      id: "resolve",
      title: "AuctionManager.resolve() · PriorityQueue O(R log R) + Anti-sniping",
      member: "Tân (P3)",
      source: "src/Server/service/AuctionManager.java:221",
      slide: 10,
      flowchart: [
        { id: "n1", x: 10, y: 12, w: 155, h: 42, label: "1. Kiểm now < end" },
        { id: "n2", x: 190, y: 12, w: 175, h: 42, label: "2. PriorityQueue(max↓, prio↑)" },
        { id: "n3", x: 390, y: 12, w: 165, h: 42, label: "3. poll() first & peek() rival" },
        { id: "n4", x: 390, y: 84, w: 165, h: 42, label: "4. Tính target <= first.max" },
        { id: "n5", x: 190, y: 84, w: 175, h: 42, label: "5. Thêm 1 auto BidTransaction" },
        { id: "n6", x: 10, y: 84, w: 155, h: 42, label: "6. Anti-sniping <= 10s (+60s)" }
      ],
      edges: [["n1","n2"],["n2","n3"],["n3","n4"],["n4","n5"],["n5","n6"]],
      pseudocode: [
        "require(now < a.end(), \"Phiên đã kết thúc.\");",
        "queue = new PriorityQueue(max DESC, priority ASC); queue.addAll(rules);",
        "Rule first = queue.poll(); long rival = queue.isEmpty() ? 0 : queue.peek().maximum();",
        "if (first != null && first.maximum() > price && (!first.bidder.equals(leader) || rival >= price))",
        "    target = Math.min(first.maximum(), Math.max(price, rival) + first.increment());",
        "if (target > price) history.add(new BidTransaction(first.bidder, target, now, true));",
        "if (history.size() > oldSize && end - now <= 10_000) end += 60_000;"
      ],
      steps: [
        { node: "n1", line: 0, note: "An đặt autoBid(max=500k, inc=20k, prio=1) rồi Bình đặt autoBid(max=350k, inc=10k, prio=2) lúc còn 6 giây (now=94s, end=100s).", vars: { curPrice: "120.000₫", curLeader: "an", now: "94.000 ms", end: "100.000 ms" }, heap: ["Lot(L1, RUNNING, bids=[an:120k])", "Rules: [an(500k,20k,p1), binh(350k,10k,p2)]"] },
        { node: "n2", line: 1, note: "Nạp toàn bộ rules vào Max-Heap PriorityQueue theo maximum giảm dần, hòa thì priority tăng dần — độ phức tạp O(R log R).", vars: { heapSize: "2", comparator: "max DESC, prio ASC" }, heap: ["PQ[0] (top): Rule(an, 500k, +20k, p1)", "PQ[1]: Rule(binh, 350k, +10k, p2)"] },
        { node: "n3", line: 2, note: "poll() lấy người mạnh nhất (first = an, 500k); peek() lấy trần người nhì (rival = 350k) mà KHÔNG lặp từng đồng!", vars: { first: "an (500k, inc 20k)", rival: "350.000₫", curPrice: "120.000₫" }, heap: ["first = an(500k)", "PQ còn: [binh(350k)]"] },
        { node: "n4", line: 4, note: "Dù an đang dẫn đầu, điều kiện `rival (350k) >= curPrice (120k)` ĐÚNG -> target = min(500k, max(120k, 350k) + 20k) = 370.000₫.", vars: { "rival >= price": "true (350k >= 120k)", target: "370.000₫", cappedAt: "500.000₫" }, heap: ["Tính trực tiếp O(1), nhảy từ 120k -> 370k!"] },
        { node: "n5", line: 5, note: "Vì target (370k) > curPrice (120k), thêm đúng 1 BidTransaction tự động vào history. Lịch sử gọn sạch!", vars: { newLeader: "an", newPrice: "370.000₫", "history.size": "2 (tăng từ 1)" }, heap: ["BidTransaction(an, 370k, now=94s, auto=true)"] },
        { node: "n6", line: 6, note: "Có bid mới (2 > 1) VÀ còn lại `100s - 94s = 6s <= 10s` -> Anti-sniping gia hạn `end` từ 100s lên 160s!", vars: { "end - now": "6.000 ms <= 10.000", newEnd: "160.000 ms (+60s)" }, heap: ["Auction mới (record bất biến): end=160s, price=370k"] }
      ]
    },
    {
      id: "escrow",
      title: "AuctionStore.reservation() & held(user, exceptLot) · Ký quỹ Escrow",
      member: "Tân (P3) & Tú (P4)",
      source: "src/Server/repository/AuctionStore.java:59",
      slide: 11,
      flowchart: [
        { id: "n1", x: 10, y: 12, w: 165, h: 42, label: "1. Duyệt các lot != exceptLot" },
        { id: "n2", x: 200, y: 12, w: 165, h: 42, label: "2. Lọc RUNNING/PAUSED/FIN" },
        { id: "n3", x: 390, y: 12, w: 165, h: 42, label: "3. leading = leader?price:0" },
        { id: "n4", x: 390, y: 84, w: 165, h: 42, label: "4. maxRule (nếu > price)" },
        { id: "n5", x: 200, y: 84, w: 165, h: 42, label: "5. Math.addExact(held, max)" },
        { id: "n6", x: 10, y: 84, w: 165, h: 42, label: "6. usable = balance - held" }
      ],
      edges: [["n1","n2"],["n2","n3"],["n3","n4"],["n4","n5"],["n5","n6"]],
      pseudocode: [
        "for (Lot lot : store.list(null)) if (!lot.id().equals(exceptLot)) {",
        "    if (status not in {RUNNING, PAUSED, FINISHED}) continue;",
        "    long leading = name.equals(a.leader()) ? a.price() : 0;",
        "    long maxRule = (status == FINISHED) ? 0 : max(r.max where r.bidder==name && r.max > price);",
        "    total = Math.addExact(total, Math.max(leading, maxRule));",
        "}  return balance - total;"
      ],
      steps: [
        { node: "n1", line: 0, note: "An có số dư 1.000k, đang nâng trần L1 lên 700k. Gọi held('an', exceptLot='L1') nên BỎ QUA L1 để không đếm đúp chính L1!", vars: { balance: "1.000.000₫", exceptLot: "L1", totalHeld: "0₫" }, heap: ["L1(RUNNING, an leads 400k, rule 500k) -> SKIP", "L2(FINISHED, an leads 300k, rule 800k)", "L3(CANCELED, an leads 200k)"] },
        { node: "n2", line: 1, note: "Xét L2: trạng thái FINISHED thuộc tập giữ tiền {RUNNING, PAUSED, FINISHED}.", vars: { currentLot: "L2", status: "FINISHED" }, heap: ["L2: an là người thắng chờ thanh toán 300k"] },
        { node: "n3", line: 2, note: "Vì L2 đang ở FINISHED, chỉ giữ `leading = 300k`, bỏ qua rule cũ 800k!", vars: { leading: "300.000₫", maxRule: "0₫ (FINISHED)" }, heap: ["reservation(L2, an) = 300.000₫"] },
        { node: "n5", line: 4, note: "Cộng bằng `Math.addExact(0, 300k) = 300k`. Tiếp theo L3 là CANCELED -> reservation = 0₫.", vars: { totalHeld: "300.000₫", L3_res: "0₫ (CANCELED)" }, heap: ["Escrow an toàn không tràn long"] },
        { node: "n6", line: 5, note: "Số dư khả dụng cho L1 = `1.000k - 300k = 700k`. An nâng trần L1 lên 700k ĐƯỢC CHẤP NHẬN!", vars: { usableForL1: "700.000₫", request: "700.000₫", decision: "ALLOW ✔" }, heap: ["Cân bằng ví tuyệt đối không double-spending"] }
      ]
    },
    {
      id: "refresh",
      title: "RoomController.refresh() · Coalescing Push & Platform.runLater",
      member: "Tuấn (P1)",
      source: "src/Client/controller/RoomController.java",
      slide: 6,
      flowchart: [
        { id: "n1", x: 10, y: 12, w: 165, h: 42, label: "1. Nhận Push id=0" },
        { id: "n2", x: 200, y: 12, w: 165, h: 42, label: "2. Kiểm loading == true?" },
        { id: "n3", x: 390, y: 12, w: 165, h: 42, label: "3a. Có -> again=true, dừng" },
        { id: "n4", x: 200, y: 84, w: 165, h: 42, label: "3b. Không -> VirtualThread tải" },
        { id: "n5", x: 390, y: 84, w: 165, h: 42, label: "4. Platform.runLater cập UI" },
        { id: "n6", x: 10, y: 84, w: 165, h: 42, label: "5. Kiểm again -> tải thêm 1 lần" }
      ],
      edges: [["n1","n2"],["n2","n3"],["n2","n4"],["n4","n5"],["n5","n6"]],
      pseudocode: [
        "void refresh() { if (stopped) return;",
        "  if (loading) { again = true; return; }",
        "  loading = true; Thread.startVirtualThread(() -> {",
        "    var data = fetchListAndWallet();",
        "    Platform.runLater(() -> { applyState(data); loading = false;",
        "      if (again && !stopped) { again = false; refresh(); } }); }); }"
      ],
      steps: [
        { node: "n1", line: 0, note: "Push #1 từ Server tới -> `loading` đang `false`, mở đúng 1 Virtual Thread tải dữ liệu #1.", vars: { loading: "true", again: "false", inFlightReqs: "1" }, heap: ["VirtualThread#1 -> client.call('list')"] },
        { node: "n3", line: 1, note: "Push #2, #3, #4 đổ tới liên tiếp khi Request #1 chưa xong -> tất cả chỉ đặt `again = true`, KHÔNG mở thêm socket request!", vars: { loading: "true", again: "true", inFlightReqs: "1 (vẫn 1!)" }, heap: ["3 gói push được nén lại thành 1 cờ boolean"] },
        { node: "n5", line: 4, note: "Request #1 xong -> đẩy cập nhật TableView & Wallet về JavaFX Application Thread qua `Platform.runLater()` (giữ nguyên `selectedId`).", vars: { thread: "JavaFX App Thread", loading: "false", again: "true" }, heap: ["UI cập nhật an toàn không bị IllegalStateException"] },
        { node: "n6", line: 5, note: "Thấy `again == true`, đặt `again = false` và chạy thêm đúng 1 lần tải #2 lấy trạng thái mới nhất sau cả 4 push!", vars: { totalFetches: "2 (thay vì 4)", loading: "true", again: "false" }, heap: ["VirtualThread#2 -> đồng bộ hoàn hảo!"] }
      ]
    },
    {
      id: "pbkdf2",
      title: "UserService.login() · PBKDF2 210k + MessageDigest.isEqual",
      member: "Long (P2)",
      source: "src/Server/service/UserService.java",
      slide: 9,
      flowchart: [
        { id: "n1", x: 10, y: 12, w: 165, h: 42, label: "1. Chặn pass.length > 128" },
        { id: "n2", x: 200, y: 12, w: 165, h: 42, label: "2. Tìm account + salt 16B" },
        { id: "n3", x: 390, y: 12, w: 165, h: 42, label: "3. PBKDF2 210.000 vòng" },
        { id: "n4", x: 390, y: 84, w: 165, h: 42, label: "4. spec.clearPassword()" },
        { id: "n5", x: 200, y: 84, w: 165, h: 42, label: "5. MessageDigest.isEqual" },
        { id: "n6", x: 10, y: 84, w: 165, h: 42, label: "6. Sau cùng mới kiểm locked" }
      ],
      edges: [["n1","n2"],["n2","n3"],["n3","n4"],["n4","n5"],["n5","n6"]],
      pseudocode: [
        "if (password.length() > 128) throw BAD_CREDENTIALS;",
        "Account acc = store.account(norm(name)); if (acc == null) throw BAD_CREDENTIALS;",
        "byte[] got = pbkdf2(password, decode(acc.salt()), 210_000, 256);",
        "finally { spec.clearPassword(); }",
        "if (!MessageDigest.isEqual(got, decode(acc.hash()))) throw BAD_CREDENTIALS;",
        "if (profile.locked()) throw ACCOUNT_LOCKED; return User.of(acc.name(), acc.role());"
      ],
      steps: [
        { node: "n1", line: 0, note: "Chặn mật khẩu > 128 ký tự ngay lập tức để chống DoS CPU trước khi chạy 210.000 vòng PBKDF2.", vars: { rawName: "\" Alice \"", normName: "\"alice\"", passLen: "11 <= 128" }, heap: ["Chống DoS mật khẩu dài 10MB"] },
        { node: "n2", line: 1, note: "Truy vấn SQLite bằng `PreparedStatement` lấy cặp `salt` 16 byte riêng của `alice` và `hash` 256-bit.", vars: { saltBytes: "16B (Base64)", role: "BIDDER" }, heap: ["Account(alice, BIDDER, salt, hash)"] },
        { node: "n3", line: 2, note: "Băm lại mật khẩu nhập vào với đúng salt 16 byte qua `PBKDF2WithHmacSHA256` 210.000 vòng.", vars: { algorithm: "PBKDF2WithHmacSHA256", rounds: "210,000", keyBits: "256" }, heap: ["PBEKeySpec(char[], salt, 210000, 256)"] },
        { node: "n4", line: 3, note: "Khối `finally` luôn gọi `spec.clearPassword()` xóa mảng `char[]` giảm thời gian mật khẩu nằm trên Heap.", vars: { specCleared: "true" }, heap: ["char[] đã bị ghi đè 0"] },
        { node: "n5", line: 4, note: "So sánh constant-time bằng `MessageDigest.isEqual` chống Timing Side-Channel Attack.", vars: { constantTimeMatch: "true" }, heap: ["Không dừng sớm ở byte đầu tiên khác nhau"] },
        { node: "n6", line: 5, note: "Chỉ SAU KHI mật khẩu ĐÚNG mới kiểm `locked` — người lạ đoán sai mật khẩu sẽ KHÔNG biết tài khoản bị khóa hay không!", vars: { locked: "false", result: "new Bidder(\"alice\")" }, heap: ["Dynamic Dispatch: User -> Bidder"] }
      ]
    },
    {
      id: "mux",
      title: "AuctionClient & Wire · Ghép kênh TCP (AtomicLong + CompletableFuture)",
      member: "Tú (P4)",
      source: "src/Client/network/AuctionClient.java:10",
      slide: 12,
      flowchart: [
        { id: "n1", x: 10, y: 12, w: 165, h: 42, label: "1. id = AtomicLong++" },
        { id: "n2", x: 200, y: 12, w: 165, h: 42, label: "2. pending.put(id, Future)" },
        { id: "n3", x: 390, y: 12, w: 165, h: 42, label: "3. Wire.send synchronized" },
        { id: "n4", x: 390, y: 84, w: 165, h: 42, label: "4. Reader đọc JSON line" },
        { id: "n5", x: 200, y: 84, w: 165, h: 42, label: "5. id==0 Push | >0 Future" },
        { id: "n6", x: 10, y: 84, w: 165, h: 42, label: "6. finally remove / disconnect" }
      ],
      edges: [["n1","n2"],["n2","n3"],["n3","n4"],["n4","n5"],["n5","n6"]],
      pseudocode: [
        "long id = next.incrementAndGet(); var f = new CompletableFuture<>();",
        "pending.put(id, f);  // BẮT BUỘC đặt TRƯỚC Wire.send()!",
        "Wire.send(out, new Request(id, action, data));  // synchronized(writer)",
        "// Virtual Thread Reader: while ((line = in.readLine()) != null)",
        "if (reply.id() == 0) onChange.run(); else pending.remove(reply.id()).complete(...);",
        "// finally call(): pending.remove(id); | disconnect: fail all pending with IOException"
      ],
      steps: [
        { node: "n1", line: 0, note: "2 luồng đồng thời gọi `call('list')` và `call('bid')`: `AtomicLong` cấp `id=1` và `id=2` không bao giờ trùng và không chạm `0`.", vars: { threadA: "id = 1 (list)", threadB: "id = 2 (bid)" }, heap: ["Future#1 (incomplete)", "Future#2 (incomplete)"] },
        { node: "n2", line: 1, note: "Đưa vào `ConcurrentHashMap pending` TRƯỚC khi gửi qua socket để tránh mất phản hồi nếu Server trả lời quá nhanh!", vars: { "pending.keys": "[1, 2]" }, heap: ["ConcurrentHashMap {1->F1, 2->F2}"] },
        { node: "n3", line: 2, note: "`Wire.send()` đồng bộ `synchronized(out)` đảm bảo 2 dòng JSON không bao giờ ghi đan xen vào nhau.", vars: { wire: "2 dòng UTF-8 riêng biệt" }, heap: ["{\"id\":1,\"action\":\"list\"}\\n", "{\"id\":2,\"action\":\"bid\"}\\n"] },
        { node: "n5", line: 4, note: "Server đẩy gói `id=0` -> chạy `onChange`; sau đó trả lời `id=2` trước `id=1` -> `pending.remove(2)` đánh thức đúng Thread B!", vars: { outOfOrder: "id=2 xong trước id=1", pushCount: "1" }, heap: ["Thread B nhận kết quả bid ngay lập tức!"] },
        { node: "n6", line: 5, note: "`finally { pending.remove(id); }` chống memory leak khi timeout; nếu đứt mạng thì fail toàn bộ `pending` ngay lập tức!", vars: { pendingSize: "0 (0 leak)" }, heap: ["Kết nối sạch sẽ, không treo luồng"] }
      ]
    }
  ];

  // ==================== MAIN ENTRYPOINT (#challenges/...) ====================
  function render(el, rawSub) {
    const segs = String(rawSub || "dashboard").split("/").filter(Boolean);
    let tab = segs[0] || "dashboard";
    let param = segs.slice(1).join("/");

    // Backward compatibility: if old challenge ID (e.g. #challenges/proxy-auction) is opened directly -> route to legacy viewer!
    const legacyList = window.STUDIO_DATA?.CHALLENGES || [];
    if (legacyList.some(c => c.id === tab)) {
      param = tab;
      tab = "legacy";
    }
    // If direct problem ID (e.g. #challenges/P3-13) -> open Coding Workspace directly!
    if ((window.SPRINT_DATA?.problems || []).some(p => p.id === tab)) {
      param = tab;
      tab = "code";
    }

    const validTabs = ["dashboard", "library", "code", "source", "viz", "exam", "weakness", "legacy"];
    if (!validTabs.includes(tab)) tab = "dashboard";

    const st = StudioState.get();
    const myMember = StudioState.activeMemberKey();
    const m = StudioState.getMemberSprintMetrics(myMember);
    const cd = countdownToDefense();

    const NAV_TABS = [
      { id: "dashboard", icon: "flame", label: "Dashboard" },
      { id: "library",   icon: "library", label: "100 bài", pill: `${m.acceptedMandatory}/${m.mandatoryTotal}` },
      { id: "code",      icon: "code-2", label: "Workspace" },
      { id: "source",    icon: "file-code-2", label: "Source" },
      { id: "viz",       icon: "git-branch", label: "Visualizer" },
      { id: "exam",      icon: "timer", label: "8 Đề thi", pill: `${m.examsPassed}/${m.examsTotal}` },
      { id: "weakness",  icon: "target", label: "Điểm yếu & 100 Vấn đáp", pill: m.weakProblems.length ? String(m.weakProblems.length) : "" }
    ];

    const isWorkspaceMode = tab === "code" || tab === "legacy";

    el.innerHTML = `<div class="sprint-shell ${isWorkspaceMode ? "sprint-full" : ""}">
      <div class="sprint-subnav">
        <div class="sprint-brand-pill">
          <i data-lucide="shield-alert" style="width:15px;height:15px;color:var(--primary-hover);"></i>
          <strong>Defense Sprint</strong>
          <span class="badge ${cd.days <= 3 ? "err" : "primary"}" id="sprintCountdownPill">${cd.label}</span>
        </div>
        <div class="sprint-tabs">
          ${NAV_TABS.map(t => `<button class="sprint-tab ${tab === t.id ? "active" : ""}" data-stab="${t.id}">
            <i data-lucide="${t.icon}" style="width:14px;height:14px;"></i>
            <span>${t.label}</span>
            ${t.pill ? `<span class="sprint-tab-pill">${t.pill}</span>` : ""}
          </button>`).join("")}
        </div>
      </div>
      <div class="sprint-body ${isWorkspaceMode ? "no-scroll" : ""}" id="sprintBody"></div>
    </div>`;

    el.querySelectorAll("[data-stab]").forEach(btn => {
      btn.onclick = () => {
        const next = btn.dataset.stab;
        if (next === "code") {
          const lastPid = localStorage.getItem("studio:sprint:lastPid:" + StudioState.activeId());
          const fallback = (window.SPRINT_DATA?.problems || []).find(p => p.member === myMember && p.mandatory)?.id || "P3-01";
          location.hash = `#challenges/code/${lastPid || fallback}`;
        } else {
          location.hash = `#challenges/${next}`;
        }
      };
    });

    const body = el.querySelector("#sprintBody");
    let cleanup = null;
    if (tab === "dashboard") cleanup = renderDashboard(body);
    else if (tab === "library") cleanup = renderLibrary(body, param);
    else if (tab === "code") cleanup = renderWorkspace(body, param);
    else if (tab === "source") cleanup = renderSourceExplorer(body, param);
    else if (tab === "viz") cleanup = renderVisualizer(body, param);
    else if (tab === "exam") cleanup = renderExamHub(body);
    else if (tab === "weakness") cleanup = renderWeaknessAndOral(body, param);
    else if (tab === "legacy") cleanup = renderLegacyChallenge(body, param);

    try { window.lucide?.createIcons(); } catch {}
    return () => { if (typeof cleanup === "function") cleanup(); };
  }

  // ==================== TAB 1: DEFENSE DASHBOARD ====================
  function renderDashboard(body) {
    const st = StudioState.get();
    const myMember = StudioState.activeMemberKey();
    const me = MEMBERS.find(x => x.id === myMember) || MEMBERS[2];
    const m = StudioState.getMemberSprintMetrics(myMember);
    const cd = countdownToDefense();
    const schedule = StudioState.computeDynamicSchedule(myMember);
    const dailyHours = st.sprintSettings?.dailyHours || 2.5;
    const nextProb = m.missingMandatory.find(p => p.priority === "S") || m.missingMandatory[0] || (window.SPRINT_DATA?.problems || []).find(p => p.member === myMember);

    // Determine today's day index in 12/12..18/12/2026 (defaults to Day 1 if before 12/12 or Day 7 if after)
    const todayStr = new Date().toISOString().slice(0, 10);
    const activeDayObj = schedule.find(d => d.date === todayStr && !d.missed) || schedule.find(d => !d.missed && d.doneCount < d.problems.length) || schedule[0];

    body.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>8SYSTEM Defense Sprint · ${esc(me.name)} (${esc(me.part)})</h1>
          <p>Lộ trình cấp tốc 7 ngày (12/12 → 18/12/2026) hướng tới buổi bảo vệ chính thức <strong>19/12/2026</strong>. Ưu tiên tuyệt đối nhóm <strong>S (Cốt lõi)</strong> và <strong>A (Quan trọng)</strong>.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${nextProb ? `<a class="btn primary" href="#challenges/code/${nextProb.id}"><i data-lucide="play"></i> Tiếp tục luyện: ${nextProb.id}</a>` : ""}
          <a class="btn" href="#challenges/exam"><i data-lucide="timer"></i> Thi thử Defense Mode</a>
          <a class="btn" href="#challenges/weakness"><i data-lucide="mic"></i> 100 câu vấn đáp</a>
          <a class="btn" href="${StudioRunner.roadmapPdfUrl()}" target="_blank" rel="noopener"><i data-lucide="file-text"></i> PDF lộ trình 4 người</a>
          <a class="btn" href="${StudioRunner.tuanTestPdfUrl()}" target="_blank" rel="noopener"><i data-lucide="file-text"></i> PDF ôn Test (Tuấn)</a>
        </div>
      </div>

      ${!StudioRunner.state.online ? `<div class="callout ${StudioRunner.state.cloudJudge ? "info" : "warn"}" style="margin-bottom:16px;">
        ${StudioRunner.state.cloudJudge
          ? `<strong>Cloud Judge OpenJDK 22 đang bật:</strong> Bạn có thể bấm <strong>Run Code</strong> và <strong>Submit</strong> chấm thật toàn bộ <strong>654 test cases Java</strong> (qua sandbox chính thức Wandbox OpenJDK 22, ~5–12 giây/lần) ngay trên trình duyệt mà không cần cài đặt gì! <em>(Lưu ý: tiến độ lưu riêng theo từng trình duyệt; nếu muốn chấm siêu tốc ~1 giây và tách tuyệt đối test ẩn phía máy chủ cục bộ, chạy <code>start-studio.bat</code> trên máy cá nhân.)</em>`
          : `<strong>Chế độ Offline:</strong> Chưa kết nối Local Sandbox Server (<code>start-studio.bat</code> / <code>node server.mjs</code>). Bạn vẫn xem được toàn bộ 100 đề bài, hướng dẫn, mô phỏng, Source Explorer, 100 câu vấn đáp và lưu bản nháp; để biên dịch &amp; chấm test Java thật, hãy khởi chạy <code>start-studio.bat</code>.`}
      </div>` : ""}

      <div class="grid g4" style="margin-bottom:18px;">
        <div class="panel">
          <div style="font-size:12.5px;color:var(--text-3);display:flex;justify-content:space-between;"><span>Đếm ngược bảo vệ</span><span class="badge err">19/12/2026</span></div>
          <div style="font-size:26px;font-weight:800;color:var(--text-1);margin:6px 0 4px;">${cd.days}d ${cd.hours}h ${cd.mins}m</div>
          <div style="font-size:12px;color:var(--text-3);">Giai đoạn 7 ngày: 12/12 → 18/12/2026</div>
        </div>
        <div class="panel">
          <div style="font-size:12.5px;color:var(--text-3);display:flex;justify-content:space-between;"><span>Chỉ số sẵn sàng luyện tập</span><span class="badge ${m.readiness >= 75 ? "ok" : m.readiness >= 40 ? "warn" : "primary"}">${m.readiness}%</span></div>
          <div style="font-size:26px;font-weight:800;color:var(--emerald);margin:6px 0 4px;">${m.acceptedMandatory}/${m.mandatoryTotal} <span style="font-size:13px;color:var(--text-3);">bắt buộc</span></div>
          <div class="xp-bar"><i style="width:${m.readiness}%"></i></div>
          <div style="font-size:11.5px;color:var(--text-4);margin-top:5px;" title="Chỉ số chỉ phản ánh tiến độ luyện tập thực tế, không bảo đảm điểm số chấm thực tế">Phản ánh kết quả luyện thật · không bảo đảm điểm</div>
        </div>
        <div class="panel">
          <div style="font-size:12.5px;color:var(--text-3);">Phương thức S (Must Master)</div>
          <div style="font-size:26px;font-weight:800;color:var(--rose);margin:6px 0 4px;">${m.sMastered}/${m.sTotal} <span style="font-size:13px;color:var(--text-3);">Mastered</span></div>
          <div style="font-size:12px;color:var(--text-3);">${m.sAccepted}/${m.sTotal} Accepted · ${m.independentMandatory} tự làm không gợi ý</div>
        </div>
        <div class="panel">
          <div style="font-size:12.5px;color:var(--text-3);">Thi thực hành &amp; Vấn đáp</div>
          <div style="font-size:26px;font-weight:800;color:var(--cyan);margin:6px 0 4px;">${m.examsPassed}/${m.examsTotal} <span style="font-size:13px;color:var(--text-3);">đề thi</span></div>
          <div style="font-size:12px;color:var(--text-3);">${m.oralConfident}/${m.oralTotal} vấn đáp riêng · ${m.sharedConfident}/${m.sharedTotal} kiến trúc chung</div>
        </div>
      </div>

      <!-- 4-Member Real Team Progress -->
      <div class="panel" style="margin-bottom:18px;">
        <div class="sec-title">
          <span>Tiến độ thực tế 4 thành viên Nhóm 8 (dữ liệu lưu tách biệt từng hồ sơ)</span>
          <span class="badge">Ngân hàng: ${window.SPRINT_DATA?.totalProblems || 100} bài · ${window.SPRINT_DATA?.totalTestCases || 654} test cases</span>
        </div>
        <div class="grid g4">
          ${MEMBERS.map(mb => {
            const mm = StudioState.getMemberSprintMetrics(mb.id);
            const isCur = mb.id === myMember;
            const pct = mm.mandatoryTotal ? Math.round((mm.acceptedMandatory / mm.mandatoryTotal) * 100) : 0;
            return `<div class="panel" style="padding:14px;background:var(--surface-2);border-color:${isCur ? "var(--primary)" : "var(--border)"};">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="color:var(--text-1);">${esc(mb.short)} ${isCur ? "(Bạn)" : ""}</strong>
                <span class="badge ${isCur ? "primary" : ""}">${esc(mb.part.split("·")[0].trim())}</span>
              </div>
              <div style="font-size:12px;color:var(--text-3);margin-bottom:8px;">${esc(mb.part)} · MSSV ${mb.mssv}</div>
              <div class="xp-bar" style="margin-bottom:8px;"><i style="width:${pct}%"></i></div>
              <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-2);margin-bottom:8px;">
                <span>Bắt buộc: <strong>${mm.acceptedMandatory}/${mm.mandatoryTotal}</strong></span>
                <span>S-Mastered: <strong>${mm.sMastered}/${mm.sTotal}</strong></span>
              </div>
              <div style="display:flex;gap:6px;">
                <a class="btn sm" style="flex:1;" href="#challenges/library/${mb.id}">Xem bài (${mm.totalMine})</a>
                ${!isCur ? `<button class="btn sm ghost" data-switch-prof="${mb.id}" title="Chuyển sang hồ sơ ${mb.short}">Đổi hồ sơ</button>` : ""}
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>

      <!-- Today's tasks + Missing Mandatory S -->
      <div class="grid g-aside" style="margin-bottom:18px;">
        <div class="panel">
          <div class="sec-title">
            <span>Nhiệm vụ hôm nay · ${esc(activeDayObj?.title || "Ngày 1")}</span>
            <span class="badge cyan">${activeDayObj?.doneCount || 0}/${activeDayObj?.problems?.length || 0} bài · ~${activeDayObj?.estMinutes || 0} phút</span>
          </div>
          <p style="font-size:13.2px;color:var(--text-3);margin-bottom:12px;">${esc(activeDayObj?.focus || "")}</p>
          ${(activeDayObj?.problems || []).length ? `<div style="display:flex;flex-direction:column;gap:8px;">
            ${activeDayObj.problems.map(p => {
              const ep = st.sprintProgress?.[p.id];
              return `<div class="sprint-task-row">
                <div style="min-width:0;flex:1;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <code style="font-weight:700;">${p.id}</code>
                    ${prioBadge(p.priority)}
                    <span class="badge">${CAT_LABELS[p.category] || p.category}</span>
                    ${activeDayObj.rebalancedIn.includes(p.id) ? `<span class="badge warn">Dời từ ngày bỏ lỡ</span>` : ""}
                  </div>
                  <div style="font-weight:600;color:var(--text-1);margin-top:4px;font-size:13.6px;">${esc(p.title)}</div>
                  <div style="font-size:12px;color:var(--text-3);">${esc(p.relatedClass)} · ${esc(p.relatedMethod)} · ~${p.targetMinutes} phút</div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  ${statusBadges(ep)}
                  <a class="btn sm primary" href="#challenges/code/${p.id}">Luyện</a>
                </div>
              </div>`;
            }).join("")}
          </div>` : `<div class="callout ok">Hôm nay là ngày Tổng duyệt nhóm — hãy ôn <strong>Điểm yếu &amp; 100 Vấn đáp</strong> và ghép thử 17 slide cùng 4 thành viên!</div>`}
        </div>

        <div class="panel">
          <div class="sec-title"><span>Trọng tâm S chưa thành thạo</span><span class="badge err">${m.unmasteredS.length} mục</span></div>
          <p style="font-size:12.5px;color:var(--text-3);margin-bottom:10px;">Tiêu chí <strong>Mastered</strong> mức S: Accepted + Tự viết không gợi ý (Independent) + Hoàn tất kiểm tra giải thích.</p>
          <div style="display:flex;flex-direction:column;gap:7px;max-height:360px;overflow-y:auto;">
            ${m.unmasteredS.slice(0, 8).map(p => {
              const ep = st.sprintProgress?.[p.id];
              return `<a href="#challenges/code/${p.id}" class="sprint-mini-item">
                <div>
                  <div style="font-size:12.5px;font-weight:700;color:var(--text-1);"><code>${p.id}</code> ${esc(p.relatedMethod)}</div>
                  <div style="font-size:11.8px;color:var(--text-3);">${esc(p.title)}</div>
                </div>
                ${statusBadges(ep)}
              </a>`;
            }).join("") || `<div class="callout ok">Tuyệt vời! Bạn đã đạt Mastered toàn bộ bài mức S của phần mình!</div>`}
          </div>
        </div>
      </div>

      <!-- Dynamic 7-Day Schedule with Hours Slider & Missed-Day Auto-Rebalancer -->
      <div class="panel">
        <div class="sec-title" style="flex-wrap:wrap;">
          <span>Kế hoạch luyện tập 7 ngày (12/12 → 18/12/2026) · Tự động phân bổ lại khi bỏ lỡ</span>
          <div style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:500;">
            <label for="dailyHoursRange" style="color:var(--text-3);">Quỹ giờ rảnh/ngày:</label>
            <input type="range" id="dailyHoursRange" min="1" max="8" step="0.5" value="${dailyHours}" style="width:120px;accent-color:var(--primary);" />
            <strong id="dailyHoursVal" style="color:var(--primary-hover);min-width:52px;">${dailyHours} giờ</strong>
          </div>
        </div>
        <div class="grid g2" style="gap:12px;">
          ${schedule.map(d => `<div class="panel" style="padding:14px;background:var(--surface-2);opacity:${d.missed ? "0.58" : "1"};border-color:${d.overBudget ? "var(--amber)" : "var(--border)"};">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
              <div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong style="color:var(--text-1);font-size:13.8px;">${esc(d.title)}</strong>
                  <span class="badge">${d.date.slice(5).split("-").reverse().join("/")}</span>
                </div>
                <div style="font-size:12px;color:var(--text-3);margin-top:2px;">${esc(d.focus)}</div>
              </div>
              <button class="btn sm ${d.missed ? "primary" : "ghost"}" data-miss-day="${d.day}" title="Đánh dấu bỏ lỡ để tự dồn bài S/A sang các ngày còn lại">${d.missed ? "Khôi phục ngày" : "Đánh dấu bỏ lỡ"}</button>
            </div>
            ${d.missed
              ? `<div style="font-size:12px;color:var(--amber);">Đã đánh dấu bỏ lỡ — toàn bộ bài S &amp; A chưa xong của ngày này đã được tự động dồn sang các ngày còn lại.</div>`
              : `<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-3);margin:8px 0 6px;">
                  <span>${d.doneCount}/${d.problems.length} bài bắt buộc · Vấn đáp mục tiêu: ${d.targetOral} câu</span>
                  <span style="color:${d.overBudget ? "var(--amber)" : "var(--emerald)"};">~${d.estMinutes}p / ${d.dailyBudgetMin}p</span>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">
                  ${d.problems.map(p => {
                    const ep = st.sprintProgress?.[p.id];
                    const cls = ep?.mastered ? "ok" : ep?.accepted ? "cyan" : p.priority === "S" ? "err" : "warn";
                    return `<a class="badge ${cls}" href="#challenges/code/${p.id}" title="${esc(p.title)} (${p.targetMinutes}p)">${p.id}${ep?.accepted ? " ✓" : ""}</a>`;
                  }).join("") || `<span class="badge ok">Tổng duyệt 17 slide &amp; hỏi chéo</span>`}
                </div>`}
          </div>`).join("")}
        </div>
      </div>
    </div>`;

    body.querySelector("#dailyHoursRange").onchange = (e) => {
      StudioState.setDailyHours(Number(e.target.value));
      renderDashboard(body);
    };
    body.querySelector("#dailyHoursRange").oninput = (e) => {
      body.querySelector("#dailyHoursVal").textContent = `${e.target.value} giờ`;
    };
    body.querySelectorAll("[data-miss-day]").forEach(btn => {
      btn.onclick = () => {
        StudioState.toggleMissedDay(Number(btn.dataset.missDay));
        window.StudioToast?.("Đã cập nhật và tự động phân bổ lại lịch ưu tiên S & A");
        renderDashboard(body);
      };
    });
    body.querySelectorAll("[data-switch-prof]").forEach(btn => {
      btn.onclick = () => {
        StudioState.switchUser(btn.dataset.switchProf);
        const sel = document.querySelector("#userSelect");
        if (sel) sel.value = btn.dataset.switchProf;
        location.hash = "#challenges/dashboard";
      };
    });
    try { window.lucide?.createIcons(); } catch {}
  }

  // ==================== TAB 2: PERSONAL PROBLEM LIBRARY & COVERAGE MATRIX ====================
  function renderLibrary(body, memberParam) {
    const allProbs = window.SPRINT_DATA?.problems || [];
    const defaultMember = ["tuan", "long", "tan", "tu", "all"].includes(memberParam) ? memberParam : StudioState.activeMemberKey();
    const filter = {
      member: defaultMember,
      scope: "all",       // all | mandatory | backup
      priority: "all",    // all | S | A | B
      category: "all",
      difficulty: "all",
      status: "all",      // all | todo | accepted | independent | mastered | failed
      q: ""
    };

    body.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>Thư viện 100 bài tập 8SYSTEM Defense Sprint</h1>
          <p>80 bài bắt buộc (gồm 8 đề thi thực hành) + 20 bài dự phòng · ${window.SPRINT_DATA?.totalTestCases || 654} test cases thật (ẩn test trên máy chủ). Hỗ trợ học chéo giữa 4 thành viên.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn" href="#challenges/legacy/proxy-auction"><i data-lucide="code"></i> 6 bài DSA đa ngôn ngữ gốc</a>
        </div>
      </div>

      <div class="panel" style="margin-bottom:14px;padding:14px 16px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button class="btn sm ${filter.member === "all" ? "primary" : ""}" data-m="all">Tất cả (100)</button>
          ${MEMBERS.map(mb => `<button class="btn sm ${filter.member === mb.id ? "primary" : ""}" data-m="${mb.id}">${mb.short} · ${mb.part.split("·")[0].trim()} (${allProbs.filter(p => p.member === mb.id).length})</button>`).join("")}
        </div>
        <div class="sprint-filter-grid">
          <input class="input" id="libQ" placeholder="Tìm theo ID, tên bài, class, method, kiến thức Java…" />
          <select class="select" id="libScope">
            <option value="all">Bắt buộc + Dự phòng</option>
            <option value="mandatory">Chỉ Bắt buộc (80)</option>
            <option value="backup">Chỉ Dự phòng (20)</option>
          </select>
          <select class="select" id="libPrio">
            <option value="all">Mọi mức S/A/B</option>
            <option value="S">S — Must Master</option>
            <option value="A">A — Should Know</option>
            <option value="B">B — Optional</option>
          </select>
          <select class="select" id="libCat">
            <option value="all">Mọi dạng bài</option>
            ${Object.entries(CAT_LABELS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}
          </select>
          <select class="select" id="libDiff">
            <option value="all">Mọi độ khó</option>
            <option value="Cơ bản">Cơ bản</option>
            <option value="Trung bình">Trung bình</option>
            <option value="Khó">Khó</option>
          </select>
          <select class="select" id="libStatus">
            <option value="all">Mọi trạng thái</option>
            <option value="todo">Chưa hoàn thành</option>
            <option value="accepted">Đã Accepted</option>
            <option value="independent">Đã Independent</option>
            <option value="mastered">Đã Mastered</option>
            <option value="failed">Sai nhiều lần</option>
          </select>
        </div>
      </div>

      <!-- Knowledge Coverage Matrix -->
      <details class="file-card" style="margin-bottom:16px;" open>
        <summary>
          <i data-lucide="grid-3x3" style="width:16px;height:16px;color:var(--primary-hover);"></i>
          <strong style="color:var(--text-1);">Knowledge Coverage Matrix (Ma trận bao phủ Class &amp; Method thực tế)</strong>
          <span class="badge primary" id="covTitleBadge"></span>
        </summary>
        <div class="file-body table-scroll" id="covMatrixBox"></div>
      </details>

      <div class="panel flush">
        <div class="pane-bar" style="justify-content:space-between;">
          <span class="pane-bar-title" id="libCountTitle">Danh sách bài tập</span>
          <span style="font-size:12px;color:var(--text-3);">Bấm vào bất kỳ bài nào để mở Coding Workspace</span>
        </div>
        <div class="table-scroll">
          <table class="tbl" id="libTable">
            <thead>
              <tr>
                <th style="width:76px;">Mã</th>
                <th>Tên bài &amp; Liên hệ 8SYSTEM</th>
                <th style="width:98px;">Mức</th>
                <th style="width:118px;">Dạng bài</th>
                <th style="width:88px;">Độ khó</th>
                <th style="width:128px;">Trạng thái</th>
                <th style="width:86px;">Thao tác</th>
              </tr>
            </thead>
            <tbody id="libTbody"></tbody>
          </table>
        </div>
      </div>
    </div>`;

    function renderMatrix() {
      const st = StudioState.get();
      const prog = st.sprintProgress || {};
      const oralProg = st.oralProgress || {};
      const cov = window.SPRINT_DATA?.coverageMatrix || {};
      const targetMembers = filter.member === "all" ? ["tuan", "long", "tan", "tu"] : [filter.member];
      body.querySelector("#covTitleBadge").textContent = filter.member === "all" ? "Cả 4 thành viên" : (MEMBERS.find(x => x.id === filter.member)?.name || "");

      const rows = targetMembers.flatMap(mid => (cov[mid] || []).map(row => ({ ...row, mid })));
      body.querySelector("#covMatrixBox").innerHTML = `<table class="tbl">
        <thead><tr><th>Phụ trách</th><th>Cụm kiến thức &amp; Class</th><th>Phương thức trọng tâm</th><th>Mức</th><th>Bài lập trình liên kết</th><th>Vấn đáp</th></tr></thead>
        <tbody>
          ${rows.map(r => {
            const mb = MEMBERS.find(x => x.id === r.mid);
            return `<tr>
              <td><span class="badge">${mb?.short || r.mid}</span></td>
              <td><strong style="color:var(--text-1);">${esc(r.area)}</strong><div class="mono" style="font-size:11.5px;color:var(--text-3);">${esc(r.cls)}</div></td>
              <td class="mono" style="font-size:12px;color:var(--cyan);">${esc(r.methods)}</td>
              <td>${prioBadge(r.priority)}</td>
              <td><div style="display:flex;flex-wrap:wrap;gap:4px;">${(r.problems || []).map(pid => {
                const ep = prog[pid];
                const cls = ep?.mastered ? "ok" : ep?.accepted ? "cyan" : "";
                return `<a class="badge ${cls}" href="#challenges/code/${pid}">${pid}${ep?.accepted ? " ✓" : ""}</a>`;
              }).join("")}</div></td>
              <td><div style="display:flex;flex-wrap:wrap;gap:4px;">${(r.oralIds || []).slice(0, 4).map(oid => {
                const op = oralProg[oid]?.status;
                const cls = op === "confident" ? "ok" : op === "weak" ? "err" : "";
                return `<a class="badge ${cls}" href="#challenges/weakness/oral">${oid.replace("O-", "")}</a>`;
              }).join("")}</div></td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>`;
    }

    function renderRows() {
      const st = StudioState.get();
      const prog = st.sprintProgress || {};
      const q = filter.q.trim().toLowerCase();
      const hits = allProbs.filter(p => {
        if (filter.member !== "all" && p.member !== filter.member) return false;
        if (filter.scope === "mandatory" && !p.mandatory) return false;
        if (filter.scope === "backup" && p.mandatory) return false;
        if (filter.priority !== "all" && p.priority !== filter.priority) return false;
        if (filter.category !== "all" && p.category !== filter.category) return false;
        if (filter.difficulty !== "all" && p.difficulty !== filter.difficulty) return false;
        const ep = prog[p.id];
        if (filter.status === "todo" && ep?.accepted) return false;
        if (filter.status === "accepted" && !ep?.accepted) return false;
        if (filter.status === "independent" && !ep?.independent) return false;
        if (filter.status === "mastered" && !ep?.mastered) return false;
        if (filter.status === "failed" && !(ep && ep.wrongCount >= 2)) return false;
        if (q) {
          const hay = `${p.id} ${p.title} ${p.relatedClass} ${p.relatedMethod} ${(p.topics || []).join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      body.querySelector("#libCountTitle").textContent = `Hiển thị ${hits.length} / ${allProbs.length} bài tập`;
      body.querySelector("#libTbody").innerHTML = hits.map(p => {
        const ep = prog[p.id];
        const mb = MEMBERS.find(x => x.id === p.member);
        return `<tr>
          <td><code style="font-weight:700;">${p.id}</code><div style="font-size:11px;color:var(--text-4);margin-top:2px;">${mb?.short || ""}</div></td>
          <td>
            <div style="font-weight:600;color:var(--text-1);">${esc(p.title)}</div>
            <div style="font-size:12px;color:var(--text-3);margin-top:2px;">
              <span class="mono">${esc(p.relatedClass)} · ${esc(p.relatedMethod)}</span> · ${p.totalTests} tests (${p.hiddenCount} ẩn) · ~${p.targetMinutes}p
              ${!p.mandatory ? ` · <span style="color:var(--text-4);">[Dự phòng]</span>` : ""}
            </div>
          </td>
          <td>${prioBadge(p.priority)}</td>
          <td><span class="badge">${CAT_LABELS[p.category] || p.category}</span></td>
          <td><span class="badge ${p.difficulty === "Cơ bản" ? "ok" : p.difficulty === "Khó" ? "err" : "warn"}">${esc(p.difficulty)}</span></td>
          <td>${statusBadges(ep)}${ep?.wrongCount >= 2 ? `<div style="font-size:11px;color:var(--rose);margin-top:2px;">Sai ${ep.wrongCount} lần</div>` : ""}</td>
          <td><a class="btn sm primary" href="#challenges/code/${p.id}">Mở bài</a></td>
        </tr>`;
      }).join("") || `<tr><td colspan="7" style="text-align:center;color:var(--text-3);padding:24px;">Không có bài tập khớp bộ lọc hiện tại.</td></tr>`;
    }

    body.querySelectorAll("[data-m]").forEach(b => {
      b.onclick = () => {
        filter.member = b.dataset.m;
        body.querySelectorAll("[data-m]").forEach(x => x.classList.toggle("primary", x.dataset.m === filter.member));
        renderMatrix();
        renderRows();
      };
    });
    body.querySelector("#libQ").oninput = e => { filter.q = e.target.value; renderRows(); };
    body.querySelector("#libScope").onchange = e => { filter.scope = e.target.value; renderRows(); };
    body.querySelector("#libPrio").onchange = e => { filter.priority = e.target.value; renderRows(); };
    body.querySelector("#libCat").onchange = e => { filter.category = e.target.value; renderRows(); };
    body.querySelector("#libDiff").onchange = e => { filter.difficulty = e.target.value; renderRows(); };
    body.querySelector("#libStatus").onchange = e => { filter.status = e.target.value; renderRows(); };

    renderMatrix();
    renderRows();
  }

  // ==================== TAB 3: CODING WORKSPACE (LEETCODE SPLIT + 4 MODES + REAL JAVA JUDGE) ====================
  function renderWorkspace(body, param) {
    const allProbs = window.SPRINT_DATA?.problems || [];
    const [probIdRaw, modeParam] = String(param || "").split(":");
    const myMember = StudioState.activeMemberKey();
    const prob = allProbs.find(p => p.id === probIdRaw)
      || allProbs.find(p => p.member === myMember && p.mandatory)
      || allProbs[0];
    if (!prob) { body.innerHTML = `<div class="page"><div class="callout warn">Chưa nạp được dữ liệu bài tập.</div></div>`; return; }

    localStorage.setItem("studio:sprint:lastPid:" + StudioState.activeId(), prob.id);

    const siblingList = allProbs.filter(p => p.member === prob.member);
    const curIdx = siblingList.findIndex(p => p.id === prob.id);
    const prevProb = curIdx > 0 ? siblingList[curIdx - 1] : null;
    const nextProb = curIdx >= 0 && curIdx < siblingList.length - 1 ? siblingList[curIdx + 1] : null;

    let mode = ["guided", "practice", "mastery", "defense"].includes(modeParam)
      ? modeParam
      : (prob.category === "exam" ? "defense" : "practice");
    let revealedHints = 0;
    let bottomTab = "tests"; // tests | verdict | history
    let lastResult = null;
    let lastCompileOrRuntimeErr = "";
    let elapsedSec = 0;
    const defenseLimitSec = (prob.targetMinutes || 20) * 60;
    let defenseSubmitted = false;
    let cachedSolution = null;

    // Close AI Mentor drawer immediately if entering Defense Mode
    if (mode === "defense") {
      document.querySelector("#mentorDrawer")?.classList.remove("open");
    }

    const timerHandle = setInterval(() => {
      elapsedSec++;
      const elT = body.querySelector("#wsTimer");
      if (!elT) return;
      if (mode === "defense") {
        const rem = Math.max(0, defenseLimitSec - elapsedSec);
        elT.textContent = `⏱ ${formatSec(rem)}`;
        elT.className = "badge " + (rem <= 120 ? "err" : "warn");
      } else {
        elT.textContent = `⏱ ${formatSec(elapsedSec)}`;
        elT.className = "badge";
      }
    }, 1000);

    body.innerHTML = `<div class="ws-wrap">
      <!-- Top Action Bar -->
      <div class="ws-topbar">
        <div style="display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;">
          ${prevProb ? `<a class="btn sm ghost" href="#challenges/code/${prevProb.id}" title="Bài trước: ${prevProb.id}"><i data-lucide="chevron-left"></i></a>` : ""}
          <select class="select" id="wsProbPick" style="max-width:290px;padding:4px 8px;font-size:12.6px;">
            ${siblingList.map(p => {
              const ep = StudioState.get().sprintProgress?.[p.id];
              return `<option value="${p.id}" ${p.id === prob.id ? "selected" : ""}>${ep?.mastered ? "★ " : ep?.accepted ? "✓ " : ""}${p.id} · ${esc(p.title.slice(0, 44))}</option>`;
            }).join("")}
          </select>
          ${nextProb ? `<a class="btn sm ghost" href="#challenges/code/${nextProb.id}" title="Bài tiếp: ${nextProb.id}"><i data-lucide="chevron-right"></i></a>` : ""}
          <div class="mode-switch" id="wsModeSwitch">
            <button class="mode-pill ${mode === "guided" ? "active" : ""}" data-wmode="guided">Guided</button>
            <button class="mode-pill ${mode === "practice" ? "active" : ""}" data-wmode="practice">Practice</button>
            <button class="mode-pill ${mode === "mastery" ? "active" : ""}" data-wmode="mastery">Mastery</button>
            <button class="mode-pill ${mode === "defense" ? "active" : ""}" data-wmode="defense">Defense</button>
          </div>
          <span class="badge ${mode === "defense" ? "warn" : ""}" id="wsTimer">⏱ ${mode === "defense" ? formatSec(defenseLimitSec) : "00:00"}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button class="btn sm" id="wsResetBtn" title="Khôi phục starter code"><i data-lucide="rotate-ccw"></i> Reset</button>
          <button class="btn sm" id="wsMentorBtn"><i data-lucide="sparkles"></i> AI Mentor</button>
          <button class="btn sm" id="wsRunBtn"><i data-lucide="play"></i> Run Code</button>
          <button class="btn sm emerald" id="wsSubmitBtn"><i data-lucide="send"></i> Submit (${prob.totalTests} tests)</button>
        </div>
      </div>

      <!-- Resizable LeetCode Split -->
      <div class="split-h" id="wsSplit" style="flex:1;min-height:0;">
        <div class="split-pane split-left" id="wsLeft" style="background:var(--surface);padding:16px 18px;overflow-y:auto;"></div>
        <div class="split-gutter"></div>
        <div class="split-pane split-right" style="background:var(--code-bg);display:flex;flex-direction:column;min-height:0;">
          <div class="pane-bar" style="justify-content:space-between;height:36px;">
            <span class="pane-bar-title mono" style="font-size:12px;">
              <i data-lucide="file-code" style="width:14px;height:14px;color:var(--amber);"></i>
              ${esc(prob.className || "Solution")}.java · Java 25 (${prob.judgeType === "java-program" ? "Full Program stdin/stdout" : "Method Harness"})
            </span>
            <span style="font-size:11.5px;color:var(--text-4);" id="wsDraftSaved">Đã lưu nháp riêng cho ${esc(StudioState.get().profile.short)}</span>
          </div>
          <div class="editor-wrap" id="wsEditor" style="flex:1;min-height:200px;"></div>
          <!-- Bottom Judge Console -->
          <div class="ws-bottom">
            <div class="ws-bottom-tabs">
              <button class="ws-btab active" data-btab="tests">Test Cases (${prob.sampleTests.length} mẫu + ${prob.hiddenCount} ẩn)</button>
              <button class="ws-btab" data-btab="verdict" id="wsVerdictTabBtn">Kết quả chấm</button>
              <button class="ws-btab" data-btab="history">Lịch sử nộp bài</button>
            </div>
            <div class="ws-bottom-body" id="wsBottomBody"></div>
          </div>
        </div>
      </div>
    </div>`;

    const cleanupSplit = wireSplit(body.querySelector("#wsSplit"), "sprint-ws", 44);
    const editorApi = window.StudioApp.mountEditor(body.querySelector("#wsEditor"), {
      language: "java",
      value: StudioState.getSprintDraft(prob.id, prob.starterCode),
      onChange: (val) => {
        StudioState.setSprintDraft(prob.id, val);
        const lbl = body.querySelector("#wsDraftSaved");
        if (lbl) lbl.textContent = `Đã lưu nháp (${new Date().toLocaleTimeString("vi-VN")})`;
      }
    });

    function syncModeButtons() {
      body.querySelectorAll("[data-wmode]").forEach(b => b.classList.toggle("active", b.dataset.wmode === mode));
      const mBtn = body.querySelector("#wsMentorBtn");
      if (mBtn) {
        mBtn.disabled = mode === "defense";
        mBtn.title = mode === "defense" ? "AI Mentor bị khóa trong Defense Mode" : "Mở AI Mentor gợi ý từng bước";
      }
      if (mode === "defense") document.querySelector("#mentorDrawer")?.classList.remove("open");
    }

    function renderLeftPane() {
      const ep = StudioState.get().sprintProgress?.[prob.id];
      const left = body.querySelector("#wsLeft");
      const showGuided = mode === "guided";
      const allowHints = mode === "guided" || mode === "practice";
      const allowSolution = mode === "guided" || (mode === "practice" && (ep?.attempts > 0 || revealedHints >= 2));

      left.innerHTML = `
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
          <code style="font-weight:700;">${prob.id}</code>
          ${prioBadge(prob.priority)}
          <span class="badge">${CAT_LABELS[prob.category] || prob.category}</span>
          <span class="badge ${prob.difficulty === "Cơ bản" ? "ok" : prob.difficulty === "Khó" ? "err" : "warn"}">${esc(prob.difficulty)}</span>
          <span class="badge">~${prob.targetMinutes}p</span>
          ${statusBadges(ep)}
        </div>
        <h2 style="font-size:18.5px;color:var(--text-1);margin-bottom:8px;line-height:1.32;">${esc(prob.title)}</h2>
        <div class="panel" style="padding:10px 12px;background:var(--surface-2);margin-bottom:12px;font-size:12.6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
            <span><strong>8SYSTEM:</strong> <code>${esc(prob.relatedClass)}</code> · <code>${esc(prob.relatedMethod)}</code></span>
            <div style="display:flex;gap:5px;">
              <a class="badge primary" href="#challenges/source/${encodeURIComponent(prob.sourcePath)}">Xem source gốc</a>
              <a class="badge cyan" href="#slides/${prob.slide || 1}">Slide ${prob.slide || 1}</a>
            </div>
          </div>
          <div style="color:var(--text-3);">${esc(prob.btlLink)}</div>
        </div>

        ${mode === "defense" ? `<div class="callout warn" style="margin-bottom:12px;">
          <strong>Chế độ Defense Mode đang bật:</strong> Đồng hồ đếm ngược, khóa AI Mentor, ẩn gợi ý và ẩn lời giải mẫu. Sau khi nộp bài sẽ hiển thị câu hỏi vấn đáp truy vấn.
        </div>` : mode === "mastery" ? `<div class="callout info" style="margin-bottom:12px;">
          <strong>Chế độ Mastery Mode:</strong> Tự viết hoàn chỉnh không dùng gợi ý để nhận danh hiệu <strong>Independent</strong> (điều kiện bắt buộc cho <strong>Mastered</strong> mức S).
        </div>` : ""}

        <div style="font-size:13.8px;color:var(--text-2);line-height:1.68;white-space:pre-wrap;margin-bottom:12px;">${mdInline(prob.description)}</div>

        <div class="panel" style="padding:10px 12px;background:var(--surface-2);margin-bottom:12px;">
          <div style="font-size:11.5px;font-weight:700;color:var(--text-3);margin-bottom:4px;">Hợp đồng phương thức / Entrypoint</div>
          <code style="display:block;padding:6px 8px;font-size:12.2px;">${esc(prob.contract)}</code>
          <div style="font-size:11.5px;font-weight:700;color:var(--text-3);margin:8px 0 4px;">Ràng buộc &amp; Kiến thức</div>
          <ul style="padding-left:18px;font-size:12.6px;color:var(--text-2);margin-bottom:6px;">
            ${(prob.constraints || []).map(c => `<li>${esc(c)}</li>`).join("")}
          </ul>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">${(prob.topics || []).map(t => `<span class="badge">${esc(t)}</span>`).join("")}</div>
        </div>

        ${(prob.examples || []).map((ex, i) => `<div class="panel" style="padding:10px 12px;background:var(--surface-2);margin-bottom:10px;">
          <div style="font-size:11.8px;font-weight:700;color:var(--cyan);margin-bottom:5px;">Ví dụ ${i + 1}</div>
          <div style="font-size:12px;color:var(--text-3);">Input:</div>
          <pre class="code" style="margin:3px 0 6px;padding:7px 9px;">${esc(ex.input)}</pre>
          <div style="font-size:12px;color:var(--text-3);">Output:</div>
          <pre class="code" style="margin:3px 0 0;padding:7px 9px;">${esc(ex.output)}</pre>
        </div>`).join("")}

        ${showGuided && prob.guided ? `<div class="panel" style="padding:12px 14px;border-left:3px solid var(--primary);background:var(--surface-2);margin-bottom:12px;">
          <div style="font-size:13px;font-weight:700;color:var(--primary-hover);margin-bottom:6px;">📘 Guided Mode — Hướng dẫn từng bước</div>
          <div style="font-size:12.8px;margin-bottom:6px;"><strong>Kiến thức tiên quyết:</strong> ${esc(prob.guided.prereq)}</div>
          <div style="font-size:12px;color:var(--text-3);margin-bottom:3px;"><strong>Pseudocode:</strong></div>
          <pre class="code" style="margin:0 0 8px;padding:8px 10px;">${esc(prob.guided.pseudocode)}</pre>
          <ul style="padding-left:18px;font-size:12.5px;color:var(--text-2);">
            ${(prob.guided.lineNotes || []).map(n => `<li>${esc(n)}</li>`).join("")}
          </ul>
        </div>` : ""}

        ${allowHints ? `<div class="panel" style="padding:12px 14px;background:var(--surface-2);margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:13px;color:var(--text-1);">Gợi ý 3 cấp độ (${revealedHints}/3 đã mở)</strong>
            ${revealedHints < 3 ? `<button class="btn sm" id="wsRevealHintBtn">Mở gợi ý cấp ${revealedHints + 1}</button>` : `<span class="badge warn">Đã mở đủ 3 cấp</span>`}
          </div>
          ${revealedHints === 0 ? `<div style="font-size:12.4px;color:var(--text-3);">Thử tự viết trước — mở gợi ý sẽ được ghi nhận vào lịch sử nộp bài.</div>` : ""}
          ${prob.hints.slice(0, revealedHints).map((h, idx) => `<div class="callout info" style="margin:6px 0;padding:8px 10px;font-size:12.6px;"><strong>Cấp ${idx + 1}:</strong> ${mdInline(h)}</div>`).join("")}
        </div>` : ""}

        ${allowSolution ? `<div class="panel" style="padding:12px 14px;background:var(--surface-2);margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:13px;color:var(--text-1);">Lời giải tham khảo &amp; Lỗi thường gặp</strong>
            <button class="btn sm" id="wsLoadSolBtn">${cachedSolution ? "Ẩn lời giải" : "Tải lời giải từ máy chủ"}</button>
          </div>
          <ul style="padding-left:18px;font-size:12.4px;color:var(--text-3);margin-bottom:6px;">
            ${(prob.commonMistakes || []).map(m => `<li>⚠ ${esc(m)}</li>`).join("")}
          </ul>
          ${cachedSolution ? `<pre class="code" style="margin-top:8px;max-height:300px;overflow:auto;">${highlightJava(cachedSolution)}</pre>` : ""}
        </div>` : ""}

        <!-- Mastery Progression & Follow-up Oral Question -->
        <div class="panel" style="padding:12px 14px;background:var(--surface-2);margin-bottom:12px;border-color:${ep?.mastered ? "var(--emerald)" : "var(--border)"};">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:13px;color:var(--text-1);">Tiến trình thành thạo (Mastery Check)</strong>
            ${ep?.mastered ? `<span class="badge ok">★ Mastered</span>` : `<span class="badge">${prob.priority === "S" ? "Cần đủ 3 bước" : "Cần Accepted + 1 bước"}</span>`}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;margin-bottom:10px;">
            <span class="badge ${ep?.accepted ? "ok" : ""}">${ep?.accepted ? "✓" : "○"} 1. Accepted</span>
            <span class="badge ${ep?.independent ? "cyan" : ""}">${ep?.independent ? "✓" : "○"} 2. Independent (0 gợi ý)</span>
            <span class="badge ${ep?.explainDone ? "ok" : ""}">${ep?.explainDone ? "✓" : "○"} 3. Tự giải thích vấn đáp</span>
          </div>
          ${(mode !== "defense" || defenseSubmitted) ? `
            <div style="font-size:12.6px;color:var(--text-2);margin-bottom:8px;">
              <strong>Câu hỏi giảng viên hỏi tiếp:</strong>
              <ul style="padding-left:18px;margin-top:4px;">${(prob.followUp || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
            </div>
            <button class="btn sm ${ep?.explainDone ? "emerald" : "primary"}" id="wsMarkExplainBtn">
              <i data-lucide="check-circle"></i> ${ep?.explainDone ? "Đã xác nhận tự giải thích được ✓" : "Tôi đã tự giải thích được câu hỏi trên"}
            </button>
          ` : `<div style="font-size:12.2px;color:var(--text-3);">Câu hỏi vấn đáp truy vấn sẽ mở sau khi bạn bấm <strong>Submit</strong> ở Defense Mode.</div>`}
        </div>
      `;

      left.querySelector("#wsRevealHintBtn")?.addEventListener("click", () => {
        revealedHints = Math.min(3, revealedHints + 1);
        renderLeftPane();
      });
      left.querySelector("#wsLoadSolBtn")?.addEventListener("click", async () => {
        if (cachedSolution) { cachedSolution = null; renderLeftPane(); return; }
        const res = await StudioRunner.sprintGetSolution(prob.id, mode);
        if (!res.ok) { window.StudioToast?.(res.error || "Không tải được lời giải."); return; }
        cachedSolution = res.referenceCode;
        renderLeftPane();
      });
      left.querySelector("#wsMarkExplainBtn")?.addEventListener("click", () => {
        StudioState.markSprintExplained(prob.id);
        renderLeftPane();
      });
      try { window.lucide?.createIcons(); } catch {}
    }

    function renderBottomPane() {
      body.querySelectorAll("[data-btab]").forEach(b => b.classList.toggle("active", b.dataset.btab === bottomTab));
      const box = body.querySelector("#wsBottomBody");
      if (bottomTab === "tests") {
        box.innerHTML = `
          ${prob.judgeType === "java-program" ? `<div style="margin-bottom:10px;">
            <div style="font-size:12px;color:var(--text-3);margin-bottom:4px;">Custom Input (chỉ dùng khi bấm <strong>Run Code</strong> — để trống để chạy bộ Sample Test):</div>
            <textarea class="textarea mono" id="wsCustomInput" style="min-height:58px;font-size:12.2px;" placeholder="Nhập stdin tùy chọn để thử nhanh..."></textarea>
          </div>` : ""}
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${prob.sampleTests.map(t => `<div style="padding:8px 10px;border-radius:8px;background:var(--surface);border:1px solid var(--border);font-size:12.2px;">
              <div style="display:flex;justify-content:space-between;"><strong>#${t.index} · ${esc(t.label)}</strong><span class="badge">${esc(t.category)}</span></div>
              <div class="mono" style="color:var(--text-3);margin-top:3px;">In: ${esc(t.input)} → Exp: ${esc(t.expected)}</div>
            </div>`).join("")}
            <div style="padding:8px 10px;border-radius:8px;background:var(--surface-2);border:1px dashed var(--border-strong);font-size:12px;color:var(--text-3);">
              🔒 <strong>+${prob.hiddenCount} test ẩn</strong> được chấm độc quyền phía máy chủ (<code>server-data/sprint-bank.json</code>) khi bấm <strong>Submit</strong> — dữ liệu test ẩn không gửi xuống trình duyệt.
              <span style="opacity:0.78;">(Lưu ý local: nếu bạn đang chạy toàn bộ mã nguồn backend trên máy cá nhân, chủ máy vẫn có thể đọc tệp backend trên ổ đĩa.)</span>
            </div>
          </div>`;
        return;
      }

      if (bottomTab === "verdict") {
        if (!lastResult) {
          box.innerHTML = `<div style="color:var(--text-3);font-size:12.8px;">Bấm <strong>Run Code</strong> để kiểm thử mẫu (không ghi nhận hoàn thành) hoặc <strong>Submit</strong> để chấm toàn bộ ${prob.totalTests} test cases thật bằng <code>javac</code> + <code>java</code>.</div>`;
          return;
        }
        const r = lastResult;
        const timing = (r.compileMs !== undefined ? `Compile ${r.compileMs}ms` : "") + (r.runMs !== undefined ? ` · Run ${r.runMs}ms` : "");
        if (r.customResult) {
          box.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">${verdictBadge(r.verdict)} <span class="mono" style="font-size:12px;color:var(--text-3);">${timing}</span></div>
            <div style="font-size:12px;color:var(--text-3);">Stdout:</div>
            <pre class="code" style="margin:4px 0;">${esc(r.customResult.stdout || "(Trống)")}</pre>
            ${r.customResult.stderr ? `<div style="font-size:12px;color:var(--rose);">Stderr:</div><pre class="code" style="color:#FDA4AF;">${esc(r.customResult.stderr)}</pre>` : ""}`;
          return;
        }
        box.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <div style="display:flex;align-items:center;gap:8px;">
              ${verdictBadge(r.verdict)}
              ${r.total ? `<strong style="color:var(--text-1);font-size:13px;">Đạt ${r.passedCount}/${r.total} test</strong>` : ""}
              ${r.isRunOnly ? `<span class="badge warn">Run mẫu · Chưa tính Accepted</span>` : ""}
            </div>
            <span class="mono" style="font-size:12px;color:var(--text-3);">${timing}</span>
          </div>
          ${r.compileError ? `<pre class="code" style="color:#FDA4AF;margin:6px 0;white-space:pre-wrap;">${esc(r.compileError)}</pre>` : ""}
          ${r.error ? `<div class="callout warn" style="margin:6px 0;font-size:12.5px;">${esc(r.error)}</div>` : ""}
          ${(r.results || []).length ? `<div style="display:flex;flex-direction:column;gap:5px;margin-top:6px;">
            ${r.results.map(tc => `<div style="padding:7px 10px;border-radius:8px;background:var(--surface);border:1px solid ${tc.passed ? "rgba(16,185,129,0.32)" : "rgba(244,63,94,0.38)"};font-size:12.2px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span><strong style="color:${tc.passed ? "var(--emerald)" : "var(--rose)"};">[${tc.status}]</strong> #${tc.index} · ${esc(tc.label)} ${tc.hidden ? "<span class='badge'>Ẩn</span>" : ""}</span>
                <span class="mono" style="color:var(--text-4);">${tc.durationMs}ms</span>
              </div>
              ${!tc.passed && !tc.hidden ? `<div class="mono" style="margin-top:4px;font-size:11.8px;color:var(--text-2);">
                ${tc.expected ? `<div>Expected: <span style="color:var(--emerald);">${esc(tc.expected)}</span></div>` : ""}
                <div>Actual:   <span style="color:var(--rose);">${esc(tc.actual || tc.detail)}</span></div>
              </div>` : ""}
              ${!tc.passed && tc.hidden ? `<div style="margin-top:3px;font-size:11.8px;color:var(--rose);">${esc(tc.actual || "Không khớp test ẩn")}</div>` : ""}
              ${tc.stdout && !tc.hidden ? `<div class="mono" style="margin-top:3px;font-size:11.5px;color:var(--text-3);">stdout: ${esc(tc.stdout)}</div>` : ""}
            </div>`).join("")}
          </div>` : ""}`;
        return;
      }

      // Submission history tab
      const subs = (StudioState.get().sprintSubmissions || []).filter(s => s.problemId === prob.id);
      box.innerHTML = subs.length
        ? `<table class="tbl"><thead><tr><th>Thời gian</th><th>Kết quả</th><th>Tests</th><th>Chế độ</th><th>Gợi ý</th><th>Run</th></tr></thead><tbody>
            ${subs.slice(0, 20).map(s => `<tr>
              <td class="mono" style="font-size:11.8px;">${new Date(s.submittedAt).toLocaleString("vi-VN")}</td>
              <td>${verdictBadge(s.verdict)}</td>
              <td class="mono">${s.passedCount}/${s.total}</td>
              <td><span class="badge">${esc(s.mode)}</span></td>
              <td>${s.hintsUsed || 0}</td>
              <td class="mono">${s.runMs || 0}ms</td>
            </tr>`).join("")}
          </tbody></table>`
        : `<div style="color:var(--text-3);font-size:12.6px;">Chưa có lần nộp bài (Submit) nào cho ${prob.id} trên hồ sơ ${esc(StudioState.get().profile.short)}.</div>`;
    }

    // Wire events
    body.querySelector("#wsProbPick").onchange = e => { location.hash = `#challenges/code/${e.target.value}`; };
    body.querySelectorAll("[data-wmode]").forEach(btn => {
      btn.onclick = () => {
        mode = btn.dataset.wmode;
        elapsedSec = 0;
        if (mode === "mastery" || mode === "defense") { revealedHints = 0; cachedSolution = null; }
        syncModeButtons();
        renderLeftPane();
      };
    });
    body.querySelectorAll("[data-btab]").forEach(btn => {
      btn.onclick = () => { bottomTab = btn.dataset.btab; renderBottomPane(); };
    });
    body.querySelector("#wsResetBtn").onclick = () => {
      editorApi.setValue(prob.starterCode);
      StudioState.setSprintDraft(prob.id, prob.starterCode);
      window.StudioToast?.("Đã khôi phục starter code");
    };
    body.querySelector("#wsMentorBtn").onclick = () => {
      if (mode === "defense") { window.StudioToast?.("AI Mentor bị tắt trong Defense Mode!"); return; }
      window.StudioApp.openMentorWith({
        mode: lastCompileOrRuntimeErr ? "review" : "hint",
        language: "java",
        code: editorApi.getValue(),
        error: lastCompileOrRuntimeErr,
        problemId: prob.id,
        hintLevel: Math.min(3, Math.max(1, revealedHints + 1)),
        context: `${prob.id} — ${prob.title} (${prob.relatedClass}.${prob.relatedMethod})`
      });
    };

    body.querySelector("#wsRunBtn").onclick = async () => {
      const btn = body.querySelector("#wsRunBtn");
      const customEl = body.querySelector("#wsCustomInput");
      const customVal = customEl && customEl.value.trim() ? customEl.value : null;
      btn.disabled = true;
      bottomTab = "verdict";
      body.querySelector("#wsBottomBody").innerHTML = `<div style="color:var(--text-3);font-size:12.8px;">⏳ Đang biên dịch &amp; chạy mẫu bằng <code>javac</code> / <code>java</code>…</div>`;
      const res = await StudioRunner.sprintRun(prob.id, editorApi.getValue(), customVal);
      btn.disabled = false;
      StudioState.recordRun();
      lastResult = res;
      lastCompileOrRuntimeErr = res.compileError || res.error || "";
      renderBottomPane();
    };

    body.querySelector("#wsSubmitBtn").onclick = async () => {
      const btn = body.querySelector("#wsSubmitBtn");
      btn.disabled = true;
      bottomTab = "verdict";
      body.querySelector("#wsBottomBody").innerHTML = `<div style="color:var(--text-3);font-size:12.8px;">⏳ Đang biên dịch &amp; chấm toàn bộ ${prob.totalTests} test cases (gồm ${prob.hiddenCount} test ẩn)…</div>`;
      const res = await StudioRunner.sprintSubmit(prob.id, editorApi.getValue(), {
        userId: StudioState.activeId(),
        mode,
        hintsUsed: revealedHints,
        durationSec: elapsedSec
      });
      btn.disabled = false;
      StudioState.recordRun();
      lastResult = res;
      lastCompileOrRuntimeErr = res.compileError || res.error || "";
      if (res.verdict !== "Server Offline") {
        StudioState.recordSprintSubmission(prob, res, { mode, hintsUsed: revealedHints, durationSec: elapsedSec });
      }
      if (mode === "defense") defenseSubmitted = true;
      renderLeftPane();
      renderBottomPane();
    };

    syncModeButtons();
    renderLeftPane();
    renderBottomPane();

    return () => {
      clearInterval(timerHandle);
      cleanupSplit?.();
      editorApi.dispose();
    };
  }

  // ==================== TAB 4: SOURCE CODE EXPLORER (READ-ONLY 8SYSTEM REPO) ====================
  function renderSourceExplorer(body, preselectEncoded) {
    const preselect = preselectEncoded ? decodeURIComponent(preselectEncoded) : "";
    const allProbs = window.SPRINT_DATA?.problems || [];
    let files = [];
    let memberFilter = "all";
    let searchQ = "";
    let selectedPath = preselect || "src/Server/service/AuctionManager.java";

    body.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>Source Code Explorer · Mã nguồn thực tế 8SYSTEM (Read-Only)</h1>
          <p>Đọc trực tiếp mã nguồn thật từ kho dự án 8SYSTEM (không sửa đổi repo gốc), liên kết thẳng tới bài tập luyện tập và slide thuyết trình tương ứng.</p>
        </div>
      </div>
      <div class="grid g-aside" style="grid-template-columns:minmax(260px,330px) minmax(0,1fr);align-items:start;">
        <div class="panel" style="padding:14px;">
          <input class="input" id="srcSearch" placeholder="Tìm class hoặc tệp..." style="margin-bottom:8px;" />
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px;">
            <button class="btn sm primary" data-sm="all">Tất cả</button>
            ${MEMBERS.map(mb => `<button class="btn sm" data-sm="${mb.id}">${mb.short}</button>`).join("")}
          </div>
          <div id="srcList" style="max-height:560px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">
            <div style="font-size:12.5px;color:var(--text-3);">Đang tải danh sách mã nguồn 8SYSTEM…</div>
          </div>
        </div>
        <div class="panel flush" id="srcViewer">
          <div class="pane-bar"><span class="pane-bar-title">Chọn tệp mã nguồn bên trái để xem</span></div>
        </div>
      </div>
    </div>`;

    function renderFileList() {
      const box = body.querySelector("#srcList");
      if (!files.length) {
        box.innerHTML = `<div class="callout warn" style="font-size:12.4px;">Chưa kết nối Local Server (<code>start-studio.bat</code>) nên không thể đọc tệp trực tiếp từ ổ đĩa. Bạn vẫn có thể xem các trích đoạn cốt lõi trong mục <strong>Dự án 8SYSTEM (P1–P4)</strong>.</div>`;
        return;
      }
      const q = searchQ.toLowerCase();
      const hits = files.filter(f => (memberFilter === "all" || f.member === memberFilter) && (!q || f.path.toLowerCase().includes(q)));
      box.innerHTML = hits.map(f => {
        const mb = MEMBERS.find(x => x.id === f.member);
        return `<button class="src-file-btn ${f.path === selectedPath ? "active" : ""}" data-fpath="${esc(f.path)}">
          <div style="font-weight:600;color:var(--text-1);font-size:12.6px;">${esc(f.name)}</div>
          <div style="font-size:11px;color:var(--text-4);display:flex;justify-content:space-between;">
            <span>${esc(f.path.replace(/^src\//, ""))}</span>
            <span class="badge">${mb?.short || f.part}</span>
          </div>
        </button>`;
      }).join("") || `<div style="font-size:12.5px;color:var(--text-3);padding:10px;">Không tìm thấy tệp khớp.</div>`;

      box.querySelectorAll("[data-fpath]").forEach(btn => {
        btn.onclick = () => { selectedPath = btn.dataset.fpath; renderFileList(); loadSelectedFile(); };
      });
    }

    async function loadSelectedFile() {
      const viewer = body.querySelector("#srcViewer");
      const linkedProbs = allProbs.filter(p => p.sourcePath === selectedPath);
      const slideNum = linkedProbs[0]?.slide || 4;
      viewer.innerHTML = `<div class="pane-bar"><span class="pane-bar-title mono">${esc(selectedPath)} — đang đọc…</span></div>`;
      const res = await StudioRunner.sourceFile(selectedPath);
      if (!res.ok) {
        viewer.innerHTML = `<div class="pane-bar"><span class="pane-bar-title mono">${esc(selectedPath)}</span></div>
          <div style="padding:16px;"><div class="callout warn">${esc(res.error || "Không thể đọc tệp nguồn.")}</div></div>`;
        return;
      }
      const prog = StudioState.get().sprintProgress || {};
      const lines = res.content.split(/\r?\n/);
      // Detect public/protected/private method lines to highlight
      const methodRe = /^\s*(?:public|private|protected)\s+(?:static\s+)?(?:synchronized\s+)?[\w<>\[\], ?]+\s+(\w+)\s*\(/;
      const codeHtml = lines.map((ln, idx) => {
        const isMethod = methodRe.test(ln);
        return `<div class="src-line ${isMethod ? "method-hl" : ""}"><span class="ln">${idx + 1}</span><span>${highlightJava(ln)}</span></div>`;
      }).join("");

      viewer.innerHTML = `
        <div class="pane-bar" style="justify-content:space-between;flex-wrap:wrap;height:auto;padding:10px 14px;">
          <div>
            <div class="mono" style="font-weight:700;color:var(--text-1);font-size:13px;">${esc(res.path)}</div>
            <div style="font-size:11.8px;color:var(--text-3);">${res.lines} dòng · Phụ trách: ${esc(res.part)}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <a class="btn sm" href="#slides/${slideNum}"><i data-lucide="presentation"></i> Slide ${slideNum}</a>
          </div>
        </div>
        ${linkedProbs.length ? `<div style="padding:10px 14px;border-bottom:1px solid var(--border);background:var(--surface-2);display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <span style="font-size:12px;font-weight:600;color:var(--text-3);">Bài tập luyện cho tệp này:</span>
          ${linkedProbs.map(p => `<a class="badge ${prog[p.id]?.accepted ? "ok" : p.priority === "S" ? "err" : "primary"}" href="#challenges/code/${p.id}">${p.id}: ${esc(p.relatedMethod)}</a>`).join("")}
        </div>` : ""}
        <div class="src-code-scroll">${codeHtml}</div>`;
      try { window.lucide?.createIcons(); } catch {}
    }

    body.querySelector("#srcSearch").oninput = e => { searchQ = e.target.value; renderFileList(); };
    body.querySelectorAll("[data-sm]").forEach(btn => {
      btn.onclick = () => {
        memberFilter = btn.dataset.sm;
        body.querySelectorAll("[data-sm]").forEach(x => x.classList.toggle("primary", x.dataset.sm === memberFilter));
        renderFileList();
      };
    });

    StudioRunner.sourceList().then(res => {
      if (res.ok && res.files?.length) {
        files = res.files;
        if (!files.some(f => f.path === selectedPath)) selectedPath = files[0].path;
        renderFileList();
        loadSelectedFile();
      } else {
        renderFileList();
      }
    });
  }

  // ==================== TAB 5: 8SYSTEM ALGORITHM VISUALIZER ====================
  function renderVisualizer(body, presetId) {
    let cur = SPRINT_VIZ_PRESETS.find(p => p.id === presetId) || SPRINT_VIZ_PRESETS[0];
    let stepIdx = 0;
    let playTimer = null;

    function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; } }

    function draw() {
      const st = cur.steps[stepIdx];
      const byId = Object.fromEntries(cur.flowchart.map(n => [n.id, n]));
      const svgEdges = cur.edges.map(([a, b]) => {
        const na = byId[a], nb = byId[b];
        const x1 = na.x + na.w / 2, y1 = na.y + na.h / 2;
        const x2 = nb.x + nb.w / 2, y2 = nb.y + nb.h / 2;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(148,163,184,0.45)" stroke-width="2" />`;
      }).join("");
      const svgNodes = cur.flowchart.map(n => {
        const active = n.id === st.node;
        return `<g>
          <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8"
            fill="${active ? "rgba(99,102,241,0.28)" : "#151C2B"}"
            stroke="${active ? "#818CF8" : "rgba(148,163,184,0.3)"}" stroke-width="${active ? 2.4 : 1.2}" />
          <text x="${n.x + n.w / 2}" y="${n.y + 25}" text-anchor="middle" fill="${active ? "#FFFFFF" : "#CBD5E1"}" font-size="11.2" font-family="Inter,sans-serif" font-weight="${active ? 700 : 500}">${esc(n.label)}</text>
        </g>`;
      }).join("");

      body.innerHTML = `<div class="page">
        <div class="page-head">
          <div>
            <h1>Algorithm Visualizer · Mô phỏng thuật toán cốt lõi 8SYSTEM</h1>
            <p>Flowchart, Pseudocode chạy từng dòng, trạng thái biến và đối tượng Heap cho các thuật toán P1–P4.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn" href="#visualizer"><i data-lucide="cpu"></i> Mở Live Python Stack/Heap Tracer</a>
            <a class="btn" href="#slides/${cur.slide}"><i data-lucide="presentation"></i> Slide ${cur.slide}</a>
          </div>
        </div>

        <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:14px;">
          ${SPRINT_VIZ_PRESETS.map(p => `<button class="btn sm ${p.id === cur.id ? "primary" : ""}" data-vp="${p.id}">${esc(p.member)}: ${esc(p.title.split("·")[0].trim())}</button>`).join("")}
        </div>

        <div class="panel" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <strong style="color:var(--text-1);font-size:15px;">${esc(cur.title)}</strong>
              <div class="mono" style="font-size:11.8px;color:var(--text-3);">${esc(cur.source)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button class="btn sm" id="vzReset"><i data-lucide="rotate-ccw"></i> Reset</button>
              <button class="btn sm" id="vzPrev" ${stepIdx === 0 ? "disabled" : ""}><i data-lucide="skip-back"></i> Prev</button>
              <button class="btn sm primary" id="vzPlay"><i data-lucide="${playTimer ? "pause" : "play"}"></i> ${playTimer ? "Pause" : "Play"}</button>
              <button class="btn sm" id="vzNext" ${stepIdx >= cur.steps.length - 1 ? "disabled" : ""}><i data-lucide="skip-forward"></i> Next</button>
              <span class="badge primary">Bước ${stepIdx + 1}/${cur.steps.length}</span>
            </div>
          </div>

          <div style="overflow-x:auto;background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:12px;">
            <svg viewBox="0 0 570 140" style="width:100%;max-width:760px;height:auto;display:block;margin:0 auto;">
              ${svgEdges}${svgNodes}
            </svg>
          </div>

          <div class="callout info" style="margin:0;"><strong>Diễn giải bước ${stepIdx + 1}:</strong> ${mdInline(st.note)}</div>
        </div>

        <div class="grid g2">
          <div class="panel flush">
            <div class="pane-bar"><span class="pane-bar-title">Pseudocode (dòng đang thực thi)</span></div>
            <div style="background:var(--code-bg);padding:10px 0;">
              ${cur.pseudocode.map((ln, idx) => `<div class="viz-code-line ${idx === st.line ? "active" : ""}"><span class="ln">${idx + 1}</span><span>${esc(ln)}</span></div>`).join("")}
            </div>
          </div>
          <div class="panel">
            <div class="sec-title" style="font-size:14px;"><span>Biến Stack / Trạng thái</span></div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;">
              ${Object.entries(st.vars).map(([k, v]) => `<div class="viz-var"><span>${esc(k)}</span><span class="viz-val-prim">${esc(v)}</span></div>`).join("")}
            </div>
            <div class="sec-title" style="font-size:14px;"><span>Đối tượng Heap / Dữ liệu</span></div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${(st.heap || []).map(h => `<div class="viz-heap-obj" style="margin:0;padding:8px 10px;font:12.4px var(--font-mono);color:var(--cyan);">${esc(h)}</div>`).join("")}
            </div>
          </div>
        </div>
      </div>`;

      body.querySelectorAll("[data-vp]").forEach(btn => {
        btn.onclick = () => { stopPlay(); cur = SPRINT_VIZ_PRESETS.find(x => x.id === btn.dataset.vp); stepIdx = 0; StudioState.recordViz(); draw(); };
      });
      body.querySelector("#vzReset").onclick = () => { stopPlay(); stepIdx = 0; draw(); };
      body.querySelector("#vzPrev").onclick = () => { stopPlay(); stepIdx = Math.max(0, stepIdx - 1); draw(); };
      body.querySelector("#vzNext").onclick = () => { stopPlay(); stepIdx = Math.min(cur.steps.length - 1, stepIdx + 1); draw(); };
      body.querySelector("#vzPlay").onclick = () => {
        if (playTimer) { stopPlay(); draw(); return; }
        if (stepIdx >= cur.steps.length - 1) stepIdx = 0;
        playTimer = setInterval(() => {
          if (stepIdx < cur.steps.length - 1) { stepIdx++; draw(); }
          else { stopPlay(); draw(); }
        }, 1600);
        draw();
      };
      try { window.lucide?.createIcons(); } catch {}
    }

    draw();
    return () => stopPlay();
  }

  // ==================== TAB 6: DEFENSE EXAM (8 PRACTICAL EXAMS) ====================
  function renderExamHub(body) {
    const exams = (window.SPRINT_DATA?.problems || []).filter(p => p.category === "exam");
    const st = StudioState.get();
    const myMember = StudioState.activeMemberKey();

    body.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>Defense Exam · 8 Đề thi thực hành bảo vệ chuẩn</h1>
          <p>Mỗi thành viên có 2 đề thi tổng hợp nằm trong ngân hàng 80 bài bắt buộc. Chế độ thi thật bật đồng hồ đếm ngược, <strong>khóa hoàn toàn AI Mentor, gợi ý và lời giải</strong>.</p>
        </div>
      </div>
      <div class="grid g2">
        ${exams.map(ex => {
          const mb = MEMBERS.find(x => x.id === ex.member);
          const rec = st.defenseExams?.[ex.id];
          const ep = st.sprintProgress?.[ex.id];
          const isMine = ex.member === myMember;
          return `<div class="panel" style="border-color:${isMine ? "var(--primary)" : "var(--border)"};display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <code style="font-weight:700;">${ex.id}</code>
                  <span class="badge ${isMine ? "primary" : ""}">${esc(mb?.short || ex.member)} · ${esc(mb?.part || "")}</span>
                  ${prioBadge(ex.priority)}
                </div>
                <span class="badge warn">⏱ ${ex.targetMinutes} phút</span>
              </div>
              <h3 style="font-size:15.5px;color:var(--text-1);margin-bottom:6px;">${esc(ex.title)}</h3>
              <p style="font-size:12.8px;color:var(--text-3);margin-bottom:8px;">${esc(ex.btlLink)}</p>
              <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:12px;">
                <span class="badge">${ex.totalTests} test cases (${ex.hiddenCount} ẩn)</span>
                ${(ex.topics || []).slice(0, 4).map(t => `<span class="badge">${esc(t)}</span>`).join("")}
              </div>
            </div>
            <div style="border-top:1px solid var(--border);padding-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div style="font-size:12.2px;">
                ${rec ? `${verdictBadge(rec.verdict)} <span style="color:var(--text-3);margin-left:4px;">${rec.passedCount}/${rec.total} · ${formatSec(rec.durationSec || 0)}</span>`
                  : ep?.accepted ? statusBadges(ep) : `<span style="color:var(--text-4);">Chưa thi thử</span>`}
              </div>
              <a class="btn sm primary" href="#challenges/code/${ex.id}:defense"><i data-lucide="shield"></i> Vào phòng thi (Defense)</a>
            </div>
          </div>`;
        }).join("")}
      </div>
    </div>`;
  }

  // ==================== TAB 7: WEAKNESS REVIEW & 100 ORAL DEFENSE QUESTIONS ====================
  function renderWeaknessAndOral(body, subMode) {
    let panelTab = subMode === "oral" ? "oral" : "weak";
    const allOrals = window.SPRINT_ORAL_QUESTIONS || [];
    const myMember = StudioState.activeMemberKey();
    let oralMember = myMember;
    let oralCat = "all";
    let oralOnlyWeak = false;
    let drillQueue = null; // null = browse mode, Array = consecutive instructor drill mode
    let drillIdx = 0;
    let drillTimer = null;
    let drillSec = 60;
    let showShort = false;
    let showFull = false;
    let aiFeedback = "";

    function stopDrillTimer() { if (drillTimer) { clearInterval(drillTimer); drillTimer = null; } }

    function draw() {
      const st = StudioState.get();
      const m = StudioState.getMemberSprintMetrics(myMember);
      const oralProg = st.oralProgress || {};

      body.innerHTML = `<div class="page">
        <div class="page-head">
          <div>
            <h1>Weakness Review &amp; Ngân hàng 100 câu Vấn đáp bảo vệ</h1>
            <p>Ưu tiên xử lý các bài sai, bài phụ thuộc gợi ý và phương thức S chưa thành thạo TRƯỚC khi làm bài dự phòng.</p>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn sm ${panelTab === "weak" ? "primary" : ""}" id="tabWeakBtn"><i data-lucide="alert-triangle"></i> Tổng hợp điểm yếu (${m.weakProblems.length + m.oralWeak.length})</button>
            <button class="btn sm ${panelTab === "oral" ? "primary" : ""}" id="tabOralBtn"><i data-lucide="mic"></i> Ngân hàng 100 Vấn đáp (${m.oralConfident}/${m.oralTotal})</button>
          </div>
        </div>
        <div id="woContent"></div>
      </div>`;

      body.querySelector("#tabWeakBtn").onclick = () => { stopDrillTimer(); drillQueue = null; panelTab = "weak"; draw(); };
      body.querySelector("#tabOralBtn").onclick = () => { stopDrillTimer(); panelTab = "oral"; draw(); };

      const content = body.querySelector("#woContent");
      if (panelTab === "weak") {
        const prog = st.sprintProgress || {};
        const highHint = (window.SPRINT_DATA?.problems || []).filter(p => p.member === myMember && prog[p.id]?.accepted && prog[p.id]?.hintsMaxUsed >= 2 && !prog[p.id]?.independent);
        const failedList = (window.SPRINT_DATA?.problems || []).filter(p => p.member === myMember && prog[p.id]?.wrongCount >= 1 && !prog[p.id]?.accepted);
        const notIndependentS = (window.SPRINT_DATA?.problems || []).filter(p => p.member === myMember && p.priority === "S" && !prog[p.id]?.independent);

        content.innerHTML = `
          <div class="callout info" style="margin-bottom:16px;">
            <strong>Nguyên tắc 7 ngày:</strong> Tập trung khắc phục dứt điểm 4 nhóm điểm yếu bên dưới trước khi làm 5 bài dự phòng (mức B).
          </div>
          <div class="grid g2" style="margin-bottom:16px;">
            <div class="panel">
              <div class="sec-title"><span>1. Bài đang làm sai / chưa Accepted</span><span class="badge err">${failedList.length}</span></div>
              ${failedList.length ? failedList.map(p => `<div class="sprint-task-row" style="margin-bottom:7px;">
                <div><code>${p.id}</code> <strong style="color:var(--text-1);">${esc(p.title)}</strong>
                  <div style="font-size:12px;color:var(--rose);">Sai ${prog[p.id].wrongCount} lần · Gần nhất: ${esc(prog[p.id].lastVerdict)}</div>
                </div>
                <a class="btn sm primary" href="#challenges/code/${p.id}">Sửa ngay</a>
              </div>`).join("") : `<div style="font-size:13px;color:var(--text-3);">Chưa có bài nào đang kẹt sai.</div>`}
            </div>

            <div class="panel">
              <div class="sec-title"><span>2. Bài còn phụ thuộc nhiều gợi ý (&gt;= 2 gợi ý)</span><span class="badge warn">${highHint.length}</span></div>
              ${highHint.length ? highHint.map(p => `<div class="sprint-task-row" style="margin-bottom:7px;">
                <div><code>${p.id}</code> <strong style="color:var(--text-1);">${esc(p.title)}</strong>
                  <div style="font-size:12px;color:var(--amber);">Đã dùng ${prog[p.id].hintsMaxUsed}/3 gợi ý — hãy viết lại ở Mastery Mode!</div>
                </div>
                <a class="btn sm primary" href="#challenges/code/${p.id}:mastery">Mastery</a>
              </div>`).join("") : `<div style="font-size:13px;color:var(--text-3);">Không có bài nào phụ thuộc gợi ý quá mức.</div>`}
            </div>
          </div>

          <div class="grid g2">
            <div class="panel">
              <div class="sec-title"><span>3. Phương thức S chưa tự viết độc lập (Independent)</span><span class="badge err">${notIndependentS.length}</span></div>
              <div style="display:flex;flex-direction:column;gap:6px;max-height:320px;overflow-y:auto;">
                ${notIndependentS.map(p => `<a href="#challenges/code/${p.id}:mastery" class="sprint-mini-item">
                  <div><code>${p.id}</code> <strong style="color:var(--text-1);">${esc(p.relatedMethod)}</strong><div style="font-size:11.8px;color:var(--text-3);">${esc(p.title)}</div></div>
                  ${statusBadges(prog[p.id])}
                </a>`).join("") || `<div class="callout ok">Bạn đã tự viết độc lập 100% phương thức mức S!</div>`}
              </div>
            </div>

            <div class="panel">
              <div class="sec-title"><span>4. Câu hỏi vấn đáp còn yếu</span><span class="badge warn">${m.oralWeak.length}</span></div>
              ${m.oralWeak.length ? m.oralWeak.map(q => `<div class="sprint-task-row" style="margin-bottom:7px;">
                <div><code>${q.id}</code> <span style="font-size:13px;color:var(--text-1);">${esc(q.question)}</span></div>
                <button class="btn sm primary" data-drill-one="${q.id}">Ôn ngay</button>
              </div>`).join("") : `<div style="font-size:13px;color:var(--text-3);margin-bottom:10px;">Chưa có câu vấn đáp bị đánh dấu yếu. Hãy thử chế độ <strong>Giả lập giảng viên hỏi liên tiếp</strong> để rà soát!</div>
              <button class="btn sm primary" id="goStartDrillBtn"><i data-lucide="mic"></i> Vào giả lập vấn đáp ngay</button>`}
            </div>
          </div>`;

        content.querySelector("#goStartDrillBtn")?.addEventListener("click", () => { panelTab = "oral"; draw(); });
        content.querySelectorAll("[data-drill-one]").forEach(btn => {
          btn.onclick = () => {
            const q = allOrals.find(x => x.id === btn.dataset.drillOne);
            if (!q) return;
            panelTab = "oral"; drillQueue = [q]; drillIdx = 0; showShort = false; showFull = false; aiFeedback = ""; drillSec = 60;
            startDrillTimer(); draw();
          };
        });
        try { window.lucide?.createIcons(); } catch {}
        return;
      }

      // === ORAL DEFENSE DRILL / BANK ===
      if (drillQueue && drillQueue.length) {
        const q = drillQueue[drillIdx];
        const status = oralProg[q.id]?.status || "unseen";
        content.innerHTML = `<div class="panel" style="max-width:880px;margin:0 auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span class="badge primary">Giả lập Giảng viên hỏi liên tiếp · Câu ${drillIdx + 1}/${drillQueue.length}</span>
              <code>${q.id}</code>
              ${prioBadge(q.priority)}
              <span class="badge">${ORAL_CAT_LABELS[q.category] || q.category}</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <span class="badge ${drillSec <= 15 ? "err" : "warn"}" id="oralTimerBadge">⏱ ${drillSec}s</span>
              <button class="btn sm ghost" id="exitDrillBtn">Thoát chế độ hỏi</button>
            </div>
          </div>

          <h2 style="font-size:19px;color:var(--text-1);margin-bottom:10px;line-height:1.4;">“${mdInline(q.question)}”</h2>
          <div style="font-size:12.2px;color:var(--text-3);margin-bottom:12px;">
            Mã nguồn liên quan: <code>${esc(q.sourceRef)}</code> · <a href="#slides/${q.slide || 1}">Slide ${q.slide || 1}</a>
          </div>

          <textarea class="textarea" id="oralUserAns" style="min-height:92px;margin-bottom:10px;" placeholder="Nói to trong 30–60 giây hoặc gõ dàn ý trả lời của bạn tại đây trước khi đối chiếu đáp án chuẩn..."></textarea>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <button class="btn sm" id="toggleShortBtn">${showShort ? "Ẩn" : "Xem"} đáp án ngắn (15–30s)</button>
            <button class="btn sm" id="toggleFullBtn">${showFull ? "Ẩn" : "Xem"} đáp án đầy đủ (60s) &amp; truy vấn</button>
            <button class="btn sm" id="aiReviewOralBtn" title="Nhận xét định tính hỗ trợ học tập (không chấm điểm bằng khớp từ khóa)"><i data-lucide="sparkles"></i> AI Mentor nhận xét câu trả lời</button>
          </div>

          ${showShort ? `<div class="callout ok" style="margin-bottom:10px;"><strong>Trả lời nhanh (15–30 giây):</strong><br/>${mdInline(q.shortAnswer)}</div>` : ""}
          ${showFull ? `<div class="panel" style="background:var(--surface-2);padding:14px;margin-bottom:10px;">
            <div style="font-size:13px;font-weight:700;color:var(--text-1);margin-bottom:5px;">Trả lời đầy đủ (60 giây):</div>
            <p style="font-size:13.5px;color:var(--text-2);margin-bottom:10px;">${mdInline(q.fullAnswer)}</p>
            <div style="font-size:12.8px;color:var(--text-3);margin-bottom:8px;"><strong>Giải thích bản chất:</strong> ${mdInline(q.explanation)}</div>
            <div class="callout warn" style="margin:0;"><strong>Câu hỏi truy vấn sâu hơn giảng viên có thể hỏi tiếp:</strong> ${mdInline(q.followUp)}</div>
          </div>` : ""}

          ${aiFeedback ? `<div class="callout info" style="margin-bottom:10px;white-space:pre-wrap;"><strong>Nhận xét từ AI Mentor (tham khảo hỗ trợ học tập, đối chiếu thêm đáp án chuẩn):</strong>\n${esc(aiFeedback)}</div>` : ""}

          <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div style="display:flex;gap:8px;">
              <button class="btn sm danger" id="rateWeakBtn">Đánh dấu Còn yếu ${status === "weak" ? "✓" : ""}</button>
              <button class="btn sm emerald" id="rateConfBtn">Đánh dấu Tự tin ${status === "confident" ? "✓" : ""}</button>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn sm" id="prevDrillBtn" ${drillIdx === 0 ? "disabled" : ""}>Câu trước</button>
              <button class="btn sm primary" id="nextDrillBtn">${drillIdx < drillQueue.length - 1 ? "Câu tiếp theo →" : "Kết thúc lượt vấn đáp"}</button>
            </div>
          </div>
        </div>`;

        content.querySelector("#exitDrillBtn").onclick = () => { stopDrillTimer(); drillQueue = null; draw(); };
        content.querySelector("#toggleShortBtn").onclick = () => { showShort = !showShort; draw(); };
        content.querySelector("#toggleFullBtn").onclick = () => { showFull = !showFull; draw(); };
        content.querySelector("#rateWeakBtn").onclick = () => { StudioState.setOralStatus(q.id, "weak"); window.StudioToast?.("Đã đưa vào Weakness Review"); draw(); };
        content.querySelector("#rateConfBtn").onclick = () => { StudioState.setOralStatus(q.id, "confident"); window.StudioToast?.("Đã đánh dấu Tự tin!"); draw(); };
        content.querySelector("#prevDrillBtn").onclick = () => { drillIdx = Math.max(0, drillIdx - 1); showShort = false; showFull = false; aiFeedback = ""; drillSec = 60; draw(); };
        content.querySelector("#nextDrillBtn").onclick = () => {
          if (drillIdx < drillQueue.length - 1) { drillIdx++; showShort = false; showFull = false; aiFeedback = ""; drillSec = 60; draw(); }
          else { stopDrillTimer(); drillQueue = null; window.StudioToast?.("Hoàn thành lượt giả lập vấn đáp!"); draw(); }
        };
        content.querySelector("#aiReviewOralBtn").onclick = async () => {
          const ans = content.querySelector("#oralUserAns").value.trim();
          if (!ans) { window.StudioToast?.("Hãy nhập dàn ý câu trả lời của bạn trước."); return; }
          aiFeedback = "⏳ Đang gửi AI Mentor nhận xét câu giải thích…";
          draw();
          const res = await StudioRunner.askMentor({
            mode: "oralReview",
            context: `Câu hỏi vấn đáp ${q.id}: ${q.question} | Nguồn: ${q.sourceRef}`,
            message: `Đây là câu trả lời của tôi: "${ans}". Hãy nhận xét điểm đúng, điểm thiếu sót kỹ thuật và đặt 1 câu hỏi truy vấn sâu hơn.`
          });
          aiFeedback = res.reply || res.error || "Chưa cấu hình API key AI — vui lòng đối chiếu trực tiếp với Đáp án ngắn 15–30s và Đáp án đầy đủ 60s ở trên.";
          draw();
        };
        try { window.lucide?.createIcons(); } catch {}
        return;
      }

      // Browse 100 oral questions + launch consecutive instructor drill
      const hits = allOrals.filter(q => {
        if (oralMember !== "all" && q.member !== oralMember) return false;
        if (oralCat !== "all" && q.category !== oralCat) return false;
        if (oralOnlyWeak && oralProg[q.id]?.status !== "weak") return false;
        return true;
      });

      content.innerHTML = `
        <div class="panel" style="margin-bottom:14px;padding:14px 16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn sm ${oralMember === "all" ? "primary" : ""}" data-om="all">Tất cả (100)</button>
              ${MEMBERS.map(mb => `<button class="btn sm ${oralMember === mb.id ? "primary" : ""}" data-om="${mb.id}">${mb.short} (20)</button>`).join("")}
              <button class="btn sm ${oralMember === "shared" ? "primary" : ""}" data-om="shared">Kiến trúc chung (20)</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn sm emerald" id="startDrill5"><i data-lucide="mic"></i> Giả lập giảng viên hỏi 5 câu liên tiếp</button>
              <button class="btn sm primary" id="startDrillMix"><i data-lucide="shuffle"></i> Hỏi chéo 8 câu (Riêng + Chung)</button>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <select class="select" id="oralCatSel" style="max-width:210px;">
              <option value="all">Mọi nhóm câu hỏi</option>
              ${Object.entries(ORAL_CAT_LABELS).map(([k, v]) => `<option value="${k}" ${oralCat === k ? "selected" : ""}>${v}</option>`).join("")}
            </select>
            <label style="font-size:13px;display:flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="oralWeakOnly" ${oralOnlyWeak ? "checked" : ""} /> Chỉ xem câu đang đánh dấu yếu
            </label>
            <span class="badge" style="margin-left:auto;">Hiển thị ${hits.length} câu</span>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${hits.map(q => {
            const stO = oralProg[q.id]?.status || "unseen";
            return `<details class="file-card">
              <summary>
                <code>${q.id}</code>
                ${prioBadge(q.priority)}
                <span class="badge">${ORAL_CAT_LABELS[q.category] || q.category}</span>
                <span style="flex:1;min-width:220px;font-weight:600;color:var(--text-1);font-size:13.6px;">${mdInline(q.question)}</span>
                <span class="badge ${stO === "confident" ? "ok" : stO === "weak" ? "err" : ""}">${stO === "confident" ? "Tự tin ✓" : stO === "weak" ? "Còn yếu" : "Chưa luyện"}</span>
              </summary>
              <div class="file-body">
                <div class="callout ok" style="margin-top:0;"><strong>Trả lời 15–30s:</strong> ${mdInline(q.shortAnswer)}</div>
                <p style="font-size:13.4px;color:var(--text-2);margin:8px 0;"><strong>Trả lời đầy đủ 60s:</strong> ${mdInline(q.fullAnswer)}</p>
                <div style="font-size:12.6px;color:var(--text-3);margin-bottom:8px;"><strong>Giải thích:</strong> ${mdInline(q.explanation)} · <code>${esc(q.sourceRef)}</code> · <a href="#slides/${q.slide || 1}">Slide ${q.slide || 1}</a></div>
                <div class="callout warn" style="margin-bottom:10px;"><strong>Truy vấn sâu:</strong> ${mdInline(q.followUp)}</div>
                <div style="display:flex;gap:8px;">
                  <button class="btn sm danger" data-mark-oral="${q.id}:weak">Đánh dấu Còn yếu</button>
                  <button class="btn sm emerald" data-mark-oral="${q.id}:confident">Đánh dấu Tự tin</button>
                  <button class="btn sm" data-practice-one="${q.id}">Luyện đếm ngược 60s</button>
                </div>
              </div>
            </details>`;
          }).join("")}
        </div>`;

      content.querySelectorAll("[data-om]").forEach(b => { b.onclick = () => { oralMember = b.dataset.om; draw(); }; });
      content.querySelector("#oralCatSel").onchange = e => { oralCat = e.target.value; draw(); };
      content.querySelector("#oralWeakOnly").onchange = e => { oralOnlyWeak = e.target.checked; draw(); };
      content.querySelectorAll("[data-mark-oral]").forEach(b => {
        b.onclick = () => { const [id, stV] = b.dataset.markOral.split(":"); StudioState.setOralStatus(id, stV); draw(); };
      });
      content.querySelectorAll("[data-practice-one]").forEach(b => {
        b.onclick = () => {
          const q = allOrals.find(x => x.id === b.dataset.practiceOne);
          if (!q) return;
          drillQueue = [q]; drillIdx = 0; showShort = false; showFull = false; aiFeedback = ""; drillSec = 60;
          startDrillTimer(); draw();
        };
      });
      content.querySelector("#startDrill5").onclick = () => {
        const pool = hits.length ? [...hits] : [...allOrals];
        pool.sort(() => Math.random() - 0.5);
        drillQueue = pool.slice(0, 5); drillIdx = 0; showShort = false; showFull = false; aiFeedback = ""; drillSec = 60;
        startDrillTimer(); draw();
      };
      content.querySelector("#startDrillMix").onclick = () => {
        const mine = allOrals.filter(q => q.member === myMember).sort(() => Math.random() - 0.5).slice(0, 5);
        const shared = allOrals.filter(q => q.member === "shared").sort(() => Math.random() - 0.5).slice(0, 3);
        drillQueue = [...mine, ...shared]; drillIdx = 0; showShort = false; showFull = false; aiFeedback = ""; drillSec = 60;
        startDrillTimer(); draw();
      };
      try { window.lucide?.createIcons(); } catch {}
    }

    function startDrillTimer() {
      stopDrillTimer();
      drillTimer = setInterval(() => {
        if (drillSec > 0) drillSec--;
        const b = body.querySelector("#oralTimerBadge");
        if (b) { b.textContent = `⏱ ${drillSec}s`; b.className = "badge " + (drillSec <= 15 ? "err" : "warn"); }
      }, 1000);
    }

    draw();
    return () => stopDrillTimer();
  }

  // ==================== LEGACY 6 MULTI-LANGUAGE CHALLENGES (100% PRESERVED!) ====================
  function renderLegacyChallenge(body, chId) {
    const list = window.STUDIO_DATA?.CHALLENGES || [];
    const cur = list.find(c => c.id === chId) || list[0];
    const st = StudioState.get();
    let lang = cur.langs[0];
    const key = () => `ch:${cur.id}:${lang}`;

    body.innerHTML = `<div class="split-h" id="legSplit" style="height:100%;">
      <div class="split-pane split-left" style="background:var(--surface);">
        <div class="pane-bar" style="justify-content:space-between;">
          <select class="select" id="legPick" style="max-width:290px;padding:4px 8px;font-size:12.6px;">
            ${list.map(c => `<option value="${c.id}" ${c.id === cur.id ? "selected" : ""}>${st.solvedChallenges.includes(c.id) ? "✓ " : ""}${esc(c.title)} [${c.difficulty}]</option>`).join("")}
          </select>
          <span class="badge ${cur.difficulty === "Easy" ? "ok" : "warn"}">${cur.difficulty} · +${cur.xp} XP</span>
        </div>
        <div style="padding:18px 20px;overflow-y:auto;flex:1;">
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <span class="badge primary">${esc(cur.topic)}</span>
            <span class="badge">Bài DSA đa ngôn ngữ gốc</span>
          </div>
          <h2 style="font-size:20px;color:var(--text-1);margin-bottom:10px;">${esc(cur.title)}</h2>
          <p style="font-size:14px;color:var(--text-2);line-height:1.68;margin-bottom:14px;">${cur.desc}</p>
          <div class="panel" style="background:var(--surface-2);padding:12px 14px;margin-bottom:14px;">
            <div style="font-size:12px;font-weight:700;color:var(--text-3);margin-bottom:5px;">Định dạng Input / Output</div>
            <pre class="mono" style="font-size:12.5px;white-space:pre-wrap;color:var(--text-1);">${esc(cur.ioFormat)}</pre>
          </div>
          ${cur.examples.map((ex, i) => `<div class="panel" style="background:var(--surface-2);padding:11px 14px;margin-bottom:10px;">
            <div style="font-size:12px;font-weight:700;color:var(--cyan);margin-bottom:4px;">Ví dụ ${i + 1}</div>
            <div class="grid g2" style="gap:10px;">
              <div><div style="font-size:11px;color:var(--text-3);">Input</div><pre class="code" style="margin:4px 0 0;padding:8px;">${esc(ex.input)}</pre></div>
              <div><div style="font-size:11px;color:var(--text-3);">Output</div><pre class="code" style="margin:4px 0 0;padding:8px;">${esc(ex.output)}</pre></div>
            </div>
          </div>`).join("")}
        </div>
      </div>
      <div class="split-gutter"></div>
      <div class="split-pane split-right" style="background:var(--code-bg);">
        <div class="pane-bar" style="justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:8px;">
            <select class="select" id="legLang" style="width:140px;padding:4px 8px;font-size:12.6px;">
              ${cur.langs.map(l => `<option value="${l}">${l.toUpperCase()}</option>`).join("")}
            </select>
            <button class="btn sm" id="legResetBtn">Code mẫu</button>
          </div>
          <button class="btn sm emerald" id="legSubmitBtn"><i data-lucide="check-circle"></i> Chấm ${cur.tests.length} Test Cases</button>
        </div>
        <div class="editor-wrap" id="legEditor"></div>
        <div class="terminal" id="legResult" style="height:210px;"><span class="dim">Bấm "Chấm Test Cases" để chạy test công khai và ẩn trong sandbox thật.</span></div>
      </div>
    </div>`;

    const cleanupSplit = wireSplit(body.querySelector("#legSplit"), "legacy-ch", 44);
    const editorApi = window.StudioApp.mountEditor(body.querySelector("#legEditor"), {
      language: lang,
      value: StudioState.getSavedCode(key(), cur.starters[lang]),
      onChange: v => StudioState.setSavedCode(key(), v)
    });
    body.querySelector("#legPick").onchange = e => { location.hash = `#challenges/legacy/${e.target.value}`; };
    body.querySelector("#legLang").onchange = e => {
      lang = e.target.value; editorApi.setLanguage(lang); editorApi.setValue(StudioState.getSavedCode(key(), cur.starters[lang]));
    };
    body.querySelector("#legResetBtn").onclick = () => { editorApi.setValue(cur.starters[lang]); StudioState.setSavedCode(key(), cur.starters[lang]); };
    body.querySelector("#legSubmitBtn").onclick = async () => {
      const btn = body.querySelector("#legSubmitBtn"); const box = body.querySelector("#legResult");
      btn.disabled = true; box.innerHTML = `<span class="dim">Đang chấm (${lang.toUpperCase()})…</span>`;
      const res = await StudioRunner.judgeCode(lang, editorApi.getValue(), cur.tests);
      btn.disabled = false; StudioState.recordRun();
      if (res.error) { box.innerHTML = `<span class="err">${esc(res.error)}</span>`; return; }
      if (res.compileError) { box.innerHTML = `<span class="err">✖ Lỗi biên dịch:\n${esc(res.compileError)}</span>`; return; }
      const head = res.ok ? `<span class="ok">★ ACCEPTED · Đạt ${res.passedCount}/${res.total}</span>` : `<span class="err">✖ WRONG ANSWER · Đạt ${res.passedCount}/${res.total}</span>`;
      const rows = res.results.map(r => `\n[${r.passed ? "PASS" : "FAIL"}] Test #${r.index}${r.hidden ? " (Ẩn)" : ""} (${r.durationMs}ms)` + (!r.passed && !r.hidden ? `\n   Expected: ${esc(r.expected)}\n   Actual:   ${esc(r.actual)}` : "")).join("");
      box.innerHTML = head + rows;
      if (res.ok) StudioState.recordChallengeSolved(cur.id, cur.xp);
    };
    return () => { cleanupSplit?.(); editorApi.dispose(); };
  }

  return { render };
})();
