import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { P1_PROBLEMS } from "./builders/p1-tuan.mjs";
import { P2_PROBLEMS } from "./builders/p2-long.mjs";
import { P3_PROBLEMS } from "./builders/p3-tan.mjs";
import { P4_PROBLEMS } from "./builders/p4-tu.mjs";
import { evaluateSprintProblem } from "./judge-engine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, "..");

const ALL_PROBLEMS = [...P1_PROBLEMS, ...P2_PROBLEMS, ...P3_PROBLEMS, ...P4_PROBLEMS];

// Verify structural quotas strictly against Master Prompt sections 4 & 5
const EXPECTED_QUOTAS = {
  tuan: { mandatory: 18, backup: 5, cats: { reading: 3, fill: 3, debug: 3, implement: 4, edge: 1, change: 2, exam: 2 } },
  long: { mandatory: 18, backup: 5, cats: { reading: 3, fill: 3, debug: 3, implement: 4, edge: 1, change: 2, exam: 2 } },
  tan:  { mandatory: 26, backup: 5, cats: { reading: 4, fill: 4, debug: 4, implement: 6, edge: 3, change: 3, exam: 2 } },
  tu:   { mandatory: 18, backup: 5, cats: { reading: 3, fill: 3, debug: 3, implement: 4, edge: 1, change: 2, exam: 2 } }
};

function validateBank() {
  const seenIds = new Set();
  let totalTests = 0;
  let publicTests = 0;
  let hiddenTests = 0;
  const stats = {};

  for (const m of Object.keys(EXPECTED_QUOTAS)) {
    stats[m] = { mandatory: 0, backup: 0, cats: {}, S: 0, A: 0, B: 0, tests: 0 };
  }

  for (const p of ALL_PROBLEMS) {
    if (seenIds.has(p.id)) throw new Error(`Duplicate problem ID: ${p.id}`);
    seenIds.add(p.id);
    const st = stats[p.member];
    if (!st) throw new Error(`Unknown member ${p.member} on ${p.id}`);
    if (p.mandatory) {
      st.mandatory++;
      st.cats[p.category] = (st.cats[p.category] || 0) + 1;
    } else {
      st.backup++;
    }
    st[p.priority] = (st[p.priority] || 0) + 1;
    st.tests += p.tests.length;
    totalTests += p.tests.length;
    for (const t of p.tests) {
      if (t.hidden) hiddenTests++; else publicTests++;
    }
  }

  const issues = [];
  if (ALL_PROBLEMS.length !== 100) issues.push(`Expected 100 problems, got ${ALL_PROBLEMS.length}`);
  for (const [m, exp] of Object.entries(EXPECTED_QUOTAS)) {
    const st = stats[m];
    if (st.mandatory !== exp.mandatory) issues.push(`${m}: expected ${exp.mandatory} mandatory, got ${st.mandatory}`);
    if (st.backup !== exp.backup) issues.push(`${m}: expected ${exp.backup} backup, got ${st.backup}`);
    for (const [cat, cnt] of Object.entries(exp.cats)) {
      if ((st.cats[cat] || 0) !== cnt) {
        issues.push(`${m} mandatory ${cat}: expected ${cnt}, got ${st.cats[cat] || 0}`);
      }
    }
  }
  if (issues.length) {
    console.error("BANK QUOTA ERRORS:\n - " + issues.join("\n - "));
    process.exit(1);
  }
  console.log(`Bank validated: ${ALL_PROBLEMS.length} problems (80 mandatory, 20 backup)`);
  console.log(`Total test cases: ${totalTests} (public: ${publicTests}, hidden: ${hiddenTests})`);
  for (const [m, st] of Object.entries(stats)) {
    console.log(`  - ${m}: mandatory=${st.mandatory}, backup=${st.backup}, S=${st.S}, A=${st.A}, B=${st.B}, tests=${st.tests}, cats=${JSON.stringify(st.cats)}`);
  }
  return { totalTests, publicTests, hiddenTests, stats };
}

// Knowledge Coverage Matrix mapping real 8SYSTEM classes/methods to problems & oral questions
const COVERAGE_MATRIX = {
  tuan: [
    { area: "JavaFX Application Thread & Bootstrap", cls: "MainFx.java", methods: "start(), openLogin(), openRoom()", priority: "S", problems: ["P1-01", "P1-B1"], oralIds: ["O-TUAN-01", "O-TUAN-06", "O-TUAN-11"] },
    { area: "Đăng nhập, Đăng ký, OTP & Google OAuth UI", cls: "LoginController.java", methods: "submit(), requestOtp(), googleLogin(), validate()", priority: "S", problems: ["P1-02", "P1-04", "P1-10", "P1-14", "P1-17", "P1-B3"], oralIds: ["O-TUAN-02", "O-TUAN-07", "O-TUAN-15"] },
    { area: "Phòng đấu giá & Coalescing Refresh (dirty/loading)", cls: "RoomController.java", methods: "refresh(), applyState(), bid(), autoBid(), countdown()", priority: "S", problems: ["P1-03", "P1-05", "P1-07", "P1-08", "P1-11", "P1-13", "P1-15", "P1-17", "P1-18", "P1-B4"], oralIds: ["O-TUAN-03", "O-TUAN-04", "O-TUAN-08", "O-TUAN-12", "O-TUAN-16", "O-TUAN-18"] },
    { area: "Định dạng tiền VNĐ, đồng hồ đếm ngược & hiển thị", cls: "Display.java", methods: "money(), countdown(), statusLabel(), roleLabel()", priority: "S", problems: ["P1-06", "P1-09", "P1-12", "P1-B1", "P1-B5"], oralIds: ["O-TUAN-05", "O-TUAN-09", "O-TUAN-13", "O-TUAN-19"] },
    { area: "Hộp thoại Tài khoản/Ví & Đăng sản phẩm", cls: "AccountDialog.java & ListingDialog.java", methods: "deposit/withdraw UUID, Listing validation, photo base64", priority: "A", problems: ["P1-16", "P1-18", "P1-B2"], oralIds: ["O-TUAN-10", "O-TUAN-14", "O-TUAN-17", "O-TUAN-20"] }
  ],
  long: [
    { area: "Phân cấp OOP Entity / User / Item & Factory Pattern", cls: "Entity, User, Item, ItemFactory", methods: "User.of(), ItemFactory.create(), role(), category()", priority: "S", problems: ["P2-01", "P2-04", "P2-14", "P2-17", "P2-B3"], oralIds: ["O-LONG-01", "O-LONG-06", "O-LONG-07", "O-LONG-11", "O-LONG-18"] },
    { area: "Bất biến Record Auction, Defensive Copy & Helper", cls: "Auction, BidTransaction, Wallet", methods: "Auction(), price(), leader(), withState(), withSchedule(), available()", priority: "S", problems: ["P2-02", "P2-05", "P2-07", "P2-10", "P2-13", "P2-17"], oralIds: ["O-LONG-02", "O-LONG-08", "O-LONG-12", "O-LONG-15", "O-LONG-19"] },
    { area: "Xác thực mật khẩu PBKDF2WithHmacSHA256 & Salt", cls: "UserService.java", methods: "hash(), register(), login(), changePassword(), registerOrLoginOAuth()", priority: "S", problems: ["P2-03", "P2-06", "P2-08", "P2-11", "P2-12", "P2-15", "P2-16", "P2-18", "P2-B4", "P2-B5"], oralIds: ["O-LONG-03", "O-LONG-04", "O-LONG-09", "O-LONG-13", "O-LONG-16", "O-LONG-20"] },
    { area: "Kiểm định ảnh sản phẩm / Avatar & Hồ sơ tài khoản", cls: "ProductPhoto.java & AccountProfile.java", methods: "validate(), validateAvatar(), magic bytes PNG/JPEG/WEBP", priority: "A", problems: ["P2-09", "P2-18", "P2-B1", "P2-B2"], oralIds: ["O-LONG-05", "O-LONG-10", "O-LONG-14", "O-LONG-17"] }
  ],
  tan: [
    { area: "Proxy Bidding PriorityQueue O(R log R) & Anti-sniping", cls: "AuctionManager.java", methods: "resolve(), bid(), autoBid(), disableAuto(), ownRule()", priority: "S", problems: ["P3-01", "P3-03", "P3-05", "P3-10", "P3-13", "P3-19", "P3-22", "P3-23", "P3-25", "P3-28", "P3-31"], oralIds: ["O-TAN-01", "O-TAN-02", "O-TAN-06", "O-TAN-11", "O-TAN-12", "O-TAN-15", "O-TAN-18"] },
    { area: "Đồng bộ đa luồng & Vòng đời phiên (Admin Lifecycle)", cls: "AuctionManager.java", methods: "synchronized, tick(), approve(), pause(), resume(), reopen(), finish(), settle(), delete()", priority: "S", problems: ["P3-06", "P3-09", "P3-16", "P3-24", "P3-25", "P3-27"], oralIds: ["O-TAN-03", "O-TAN-07", "O-TAN-13", "O-TAN-16", "O-TAN-19"] },
    { area: "Ký quỹ Escrow & Sổ cái Ví Idempotent UUID", cls: "AuctionStore & AuctionManager", methods: "reservation(), held(), funded(), moveMoney()", priority: "S", problems: ["P3-02", "P3-07", "P3-11", "P3-14", "P3-15", "P3-20", "P3-25"], oralIds: ["O-TAN-04", "O-TAN-08", "O-TAN-14", "O-TAN-17", "O-TAN-20"] },
    { area: "Mở rộng: Email OTP, Google OAuth PKCE S256", cls: "EmailOtpService & GoogleOAuthClientHelper", methods: "requestOtp(), verifyOrThrow(), sha256Base64Url(), handleCallback()", priority: "A", problems: ["P3-04", "P3-17", "P3-18", "P3-26"], oralIds: ["O-TAN-05", "O-TAN-09"] },
    { area: "Mở rộng: Auto-Updater SHA-256, Pinggy Endpoint, Chat & SwitchRole", cls: "UpdateChecker, ClientConfig, AuctionServer", methods: "isNewer(), downloadAndVerify(), parseEndpoint(), sendChat, switchRole", priority: "A", problems: ["P3-08", "P3-12", "P3-21", "P3-26", "P3-29", "P3-30"], oralIds: ["O-TAN-10"] }
  ],
  tu: [
    { area: "Giao thức TCP Wire JSON-per-line UTF-8", cls: "Wire.java", methods: "send(), reader(), writer(), fields()", priority: "S", problems: ["P4-01", "P4-07", "P4-10", "P4-17", "P4-23"], oralIds: ["O-TU-01", "O-TU-06", "O-TU-11", "O-TU-15"] },
    { area: "Ghép kênh đa luồng Client (CompletableFuture)", cls: "AuctionClient.java", methods: "call(), reader virtual thread, pending, close()", priority: "S", problems: ["P4-01", "P4-08", "P4-11", "P4-17", "P4-23"], oralIds: ["O-TU-02", "O-TU-07", "O-TU-12", "O-TU-16", "O-TU-18"] },
    { area: "Server Virtual Threads, RWLock, Coalescing Push & Strict JSON", cls: "AuctionServer.java & MainServer.java", methods: "serve(), notifyPeers(), sessions RWLock, revokeOthers(), number(), list PENDING", priority: "S", problems: ["P4-02", "P4-03", "P4-04", "P4-05", "P4-13", "P4-14", "P4-15", "P4-17", "P4-18", "P4-19", "P4-20"], oralIds: ["O-TU-03", "O-TU-08", "O-TU-09", "O-TU-13", "O-TU-17", "O-TU-19"] },
    { area: "SQLite WAL, ACID Transactions, Audit Log & CASCADE", cls: "AuctionStore.java", methods: "pay(), removeWithAudit(), saveListing(), initializeLedger(), auditLogs(), chat()", priority: "S", problems: ["P4-03", "P4-06", "P4-09", "P4-12", "P4-16", "P4-18", "P4-21"], oralIds: ["O-TU-04", "O-TU-10", "O-TU-14", "O-TU-20"] },
    { area: "Kiểm thử tự động 28 JUnit Tests & GitHub Actions CI", cls: "NetworkTest, RealAuthTest, ViewTest, ci.yml", methods: "xvfb-run mvn test, pom.xml", priority: "A", problems: ["P4-22"], oralIds: ["O-TU-05"] }
  ]
};

// 7-day official plan (12/12/2026 -> 18/12/2026; defense 19/12/2026)
const SEVEN_DAY_PLAN = [
  { day: 1, date: "2026-12-12", title: "Ngày 1 — Source Code Understanding", focus: "Hiểu phần phụ trách, sơ đồ class, luồng nghiệp vụ, đọc các phương thức trọng tâm & luyện dự đoán đầu ra.", categories: ["reading"], targetOral: 4, defaultMinutes: 90 },
  { day: 2, date: "2026-12-13", title: "Ngày 2 — Guided Coding", focus: "Điền code còn thiếu ở chế độ Guided/Practice, hiểu điều kiện rẽ nhánh, trace biến và chạy sample test.", categories: ["fill"], targetOral: 4, defaultMinutes: 100 },
  { day: 3, date: "2026-12-14", title: "Ngày 3 — Independent Coding", focus: "Tự viết lại các phương thức trọng tâm mức S ở chế độ Mastery (không gợi ý, không nhìn đáp án) và chấm toàn bộ test ẩn.", categories: ["implement"], targetOral: 4, defaultMinutes: 120 },
  { day: 4, date: "2026-12-15", title: "Ngày 4 — Debugging & Edge Cases", focus: "Tìm và sửa lỗi logic/đồng bộ/bảo mật, xử lý exception, trường hợp biên và ôn lại bài từng nộp sai.", categories: ["debug", "edge"], targetOral: 4, defaultMinutes: 110 },
  { day: 5, date: "2026-12-16", title: "Ngày 5 — Requirement Changes", focus: "Thay đổi nghiệp vụ theo kịch bản giảng viên hay yêu cầu, phân tích ảnh hưởng kiến trúc khi sửa code.", categories: ["change"], targetOral: 4, defaultMinutes: 100 },
  { day: 6, date: "2026-12-17", title: "Ngày 6 — Mock Defense", focus: "Làm 2 đề thi thử thực hành ở Defense Mode (đếm ngược, không AI, không lời giải) + vấn đáp 60 giây + tổng hợp điểm yếu.", categories: ["exam"], targetOral: 10, defaultMinutes: 120 },
  { day: 7, date: "2026-12-18", title: "Ngày 7 — Final Rehearsal", focus: "Tổng duyệt cả 4 người theo 17 slide, hỏi chéo kiến trúc chung 8SYSTEM, ôn lại Weakness Review (không ép học nội dung mới).", categories: ["rehearsal"], targetOral: 10, defaultMinutes: 90 }
];

// Sanitize problem bank for frontend (ZERO hidden tests, ZERO javaCheck, ZERO referenceCode / wrongCode!)
function buildPublicBank(statsObj) {
  return {
    generatedAt: new Date().toISOString(),
    defenseDate: "2026-12-19",
    totalProblems: ALL_PROBLEMS.length,
    mandatoryCount: ALL_PROBLEMS.filter(p => p.mandatory).length,
    backupCount: ALL_PROBLEMS.filter(p => !p.mandatory).length,
    totalTestCases: statsObj.totalTests,
    publicTestCases: statsObj.publicTests,
    hiddenTestCases: statsObj.hiddenTests,
    coverageMatrix: COVERAGE_MATRIX,
    sevenDayPlan: SEVEN_DAY_PLAN,
    problems: ALL_PROBLEMS.map(p => ({
      id: p.id,
      title: p.title,
      member: p.member,
      part: p.part,
      mandatory: p.mandatory,
      priority: p.priority,
      category: p.category,
      difficulty: p.difficulty,
      targetMinutes: p.targetMinutes,
      judgeType: p.judgeType,
      className: p.className,
      topics: p.topics,
      btlLink: p.btlLink,
      relatedClass: p.relatedClass,
      relatedMethod: p.relatedMethod,
      sourcePath: p.sourcePath,
      slide: p.slide,
      description: p.description,
      contract: p.contract,
      constraints: p.constraints,
      examples: p.examples,
      starterCode: p.starterCode,
      hints: p.hints,
      guided: p.guided,
      stepExplanation: p.stepExplanation,
      commonMistakes: p.commonMistakes,
      followUp: p.followUp,
      totalTests: p.tests.length,
      hiddenCount: p.tests.filter(t => t.hidden).length,
      sampleTests: p.tests
        .filter(t => !t.hidden)
        .map((t, i) => ({
          index: i + 1,
          label: t.label,
          category: t.category || "standard",
          input: p.judgeType === "java-program" ? t.input : t.inputDesc,
          expected: p.judgeType === "java-program" ? t.expected : t.expectedDesc
        }))
    }))
  };
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}

async function main() {
  const statsObj = validateBank();

  // Save full server-side bank (NEVER under public/)
  const bankJsonPath = path.join(__dirname, "sprint-bank.json");
  await fsp.writeFile(bankJsonPath, JSON.stringify({
    generatedAt: new Date().toISOString(),
    stats: statsObj,
    coverageMatrix: COVERAGE_MATRIX,
    sevenDayPlan: SEVEN_DAY_PLAN,
    problems: ALL_PROBLEMS
  }, null, 2), "utf8");
  console.log("Wrote private server bank:", bankJsonPath);

  // Save strictly sanitized public catalog for frontend
  const publicBank = buildPublicBank(statsObj);
  const publicJsPath = path.join(STUDIO_ROOT, "public", "data", "sprint-public.js");
  await fsp.writeFile(publicJsPath, `// Auto-generated sanitized Defense Sprint catalog (NO hidden tests, NO reference solutions)\nwindow.SPRINT_DATA = ${JSON.stringify(publicBank)};\n`, "utf8");
  console.log("Wrote public catalog:", publicJsPath);

  if (process.argv.includes("--skip-verify")) {
    console.log("Skipping Java verification (--skip-verify).");
    return;
  }

  console.log("\n=== Running REAL javac + java verification on ALL 100 reference solutions ===");
  const t0 = performance.now();
  const refResults = await runPool(ALL_PROBLEMS, 4, async (p) => {
    const res = await evaluateSprintProblem(p, p.referenceCode, { mode: "submit" });
    return { id: p.id, member: p.member, verdict: res.verdict, ok: res.ok, passed: res.passedCount || 0, total: res.total || p.tests.length, compileError: res.compileError || "", failedDetail: res.results?.filter(r => !r.passed).map(r => `#${r.index} ${r.label}: ${r.detail || r.actual}`) || [] };
  });

  const refFailed = refResults.filter(r => r.verdict !== "Accepted");
  console.log(`Reference solutions: ${refResults.length - refFailed.length}/${refResults.length} Accepted (${Math.round(performance.now() - t0)} ms)`);
  for (const f of refFailed) {
    console.error(`  [REF FAIL] ${f.id}: ${f.verdict} (${f.passed}/${f.total})`, f.compileError || f.failedDetail);
  }

  console.log("\n=== Running REAL javac + java verification on ALL 100 common wrong solutions ===");
  const t1 = performance.now();
  const wrongResults = await runPool(ALL_PROBLEMS, 4, async (p) => {
    const res = await evaluateSprintProblem(p, p.wrongCode, { mode: "submit" });
    return { id: p.id, member: p.member, verdict: res.verdict, ok: res.ok, passed: res.passedCount || 0, total: res.total || p.tests.length };
  });

  const wrongPassedUnexpectedly = wrongResults.filter(r => r.verdict === "Accepted");
  console.log(`Wrong solutions rejected: ${wrongResults.length - wrongPassedUnexpectedly.length}/${wrongResults.length} NOT Accepted (${Math.round(performance.now() - t1)} ms)`);
  for (const w of wrongPassedUnexpectedly) {
    console.error(`  [WEAK TESTS!] ${w.id}: wrongCode unexpectedly got Accepted (${w.passed}/${w.total})!`);
  }

  const report = {
    verifiedAt: new Date().toISOString(),
    totalProblems: ALL_PROBLEMS.length,
    totalTestCases: statsObj.totalTests,
    publicTestCases: statsObj.publicTests,
    hiddenTestCases: statsObj.hiddenTests,
    referencePassed: refResults.length - refFailed.length,
    referenceFailed: refFailed,
    wrongRejected: wrongResults.length - wrongPassedUnexpectedly.length,
    wrongAcceptedBugs: wrongPassedUnexpectedly,
    refResults,
    wrongResults
  };
  await fsp.writeFile(path.join(__dirname, "verification-report.json"), JSON.stringify(report, null, 2), "utf8");

  if (refFailed.length > 0 || wrongPassedUnexpectedly.length > 0) {
    process.exit(1);
  }
  console.log("\nALL 100 REFERENCE SOLUTIONS PASSED & ALL 100 WRONG SOLUTIONS REJECTED!");
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
