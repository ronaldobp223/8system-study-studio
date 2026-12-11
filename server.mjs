import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { evaluateSprintProblem, SANDBOX_PATH } from "./server-data/judge-engine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_DIR = path.join(__dirname, "data", "users");
const BANK_FILE = path.join(__dirname, "server-data", "sprint-bank.json");
const SLIDES_DIR = path.resolve(process.env.SLIDES_DIR || "d:\\01.CN2-UET-K70\\01.UET\\Kỳ 3\\Lập trình nâng cao");
const SOURCE_REPO_DIR = path.resolve(process.env.SOURCE_REPO_DIR || "D:\\01.LTNC\\HeThongDauGia-group-8-dev3");

// Load .env if present (never exposed to client)
async function loadEnv() {
  const envPath = path.join(__dirname, ".env");
  try {
    const raw = await fsp.readFile(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      const key = m[1];
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  } catch { /* optional .env */ }
}

await loadEnv();
await fsp.mkdir(DATA_DIR, { recursive: true });

// Load private server-side Defense Sprint bank (contains hidden tests & reference solutions, NEVER served statically)
let SPRINT_BANK = null;
let SPRINT_BY_ID = new Map();
function loadSprintBank() {
  try {
    if (!fs.existsSync(BANK_FILE)) return;
    SPRINT_BANK = JSON.parse(fs.readFileSync(BANK_FILE, "utf8"));
    SPRINT_BY_ID = new Map((SPRINT_BANK.problems || []).map(p => [p.id, p]));
  } catch (e) {
    console.error("Failed to load sprint-bank.json:", e.message);
  }
}
loadSprintBank();

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";
const EXEC_TIMEOUT_MS = 5000;
const COMPILE_TIMEOUT_MS = 12000;
const MAX_OUTPUT = 64 * 1024;
const MAX_BODY = 320 * 1024;

// Detect available runtimes once at startup
function checkCmd(cmd, args = ["--version"]) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { windowsHide: true, env: { ...process.env, PATH: SANDBOX_PATH } });
    let out = "";
    child.stdout.on("data", d => (out += d.toString()));
    child.stderr.on("data", d => (out += d.toString()));
    child.on("error", () => resolve({ available: false, version: null }));
    child.on("close", (code) => resolve({ available: code === 0, version: out.trim().split(/\r?\n/)[0] || "ready" }));
  });
}

const RUNTIMES = {
  javascript: await checkCmd("node", ["-v"]),
  python: await checkCmd("python", ["--version"]),
  java: await checkCmd("javac", ["-version"]),
  cpp: await checkCmd("g++", ["--version"]),
  sql: { available: false, version: null }
};
if (RUNTIMES.python.available) {
  RUNTIMES.sql = { available: true, version: "SQLite3 (Python stdlib)" };
}

function aiStatus() {
  if (process.env.GEMINI_API_KEY) {
    return { configured: true, provider: "Google Gemini", model: process.env.GEMINI_MODEL || "gemini-2.5-flash" };
  }
  if (process.env.OPENAI_API_KEY) {
    return { configured: true, provider: "OpenAI", model: process.env.OPENAI_MODEL || "gpt-4o-mini" };
  }
  return { configured: false, provider: null, model: null };
}

function killTree(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === "win32") spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true });
    else child.kill("SIGKILL");
  } catch {}
}

function runProc(cmd, args, { cwd, stdin = "", timeoutMs = EXEC_TIMEOUT_MS } = {}) {
  return new Promise((resolve) => {
    const start = performance.now();
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let truncated = false;
    let settled = false;

    const child = spawn(cmd, args, {
      cwd,
      windowsHide: true,
      env: { PATH: SANDBOX_PATH, SYSTEMROOT: process.env.SYSTEMROOT, TEMP: cwd, TMP: cwd, PYTHONIOENCODING: "utf-8" }
    });

    const finish = (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const durationMs = Math.round(performance.now() - start);
      if (timedOut) stderr = (stderr ? stderr + "\n" : "") + `Time Limit Exceeded (${timeoutMs} ms).`;
      if (truncated) stdout += "\n...[output truncated at 64 KB]";
      resolve({ ok: code === 0 && !timedOut && !truncated, exitCode: code ?? -1, stdout, stderr, durationMs, timedOut, outputExceeded: truncated });
    };

    const timer = setTimeout(() => { timedOut = true; killTree(child); }, timeoutMs);

    const append = (which, chunk) => {
      const s = chunk.toString("utf8");
      if (which === "out") {
        if (stdout.length + s.length > MAX_OUTPUT) { stdout += s.slice(0, Math.max(0, MAX_OUTPUT - stdout.length)); truncated = true; killTree(child); }
        else stdout += s;
      } else {
        if (stderr.length + s.length > MAX_OUTPUT) { stderr += s.slice(0, Math.max(0, MAX_OUTPUT - stderr.length)); truncated = true; killTree(child); }
        else stderr += s;
      }
    };

    child.stdout.on("data", d => append("out", d));
    child.stderr.on("data", d => append("err", d));
    child.on("error", (err) => { stderr = err.message; finish(-1); });
    child.on("close", (code) => finish(code));

    try {
      if (stdin) child.stdin.write(stdin);
      child.stdin.end();
    } catch {}
  });
}

// Execute code in an isolated temporary directory, always cleaned up
async function executeCode(language, code, stdin = "") {
  const lang = String(language || "").toLowerCase();
  if (!RUNTIMES[lang]?.available) {
    return { ok: false, exitCode: -1, stdout: "", stderr: `Runtime '${lang}' không sẵn sàng trên máy chủ.`, durationMs: 0 };
  }
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "8sys-run-"));
  try {
    if (lang === "javascript") {
      const file = path.join(tmpDir, "main.mjs");
      await fsp.writeFile(file, code, "utf8");
      return await runProc("node", ["--max-old-space-size=128", file], { cwd: tmpDir, stdin });
    }
    if (lang === "python") {
      const file = path.join(tmpDir, "main.py");
      await fsp.writeFile(file, code, "utf8");
      return await runProc("python", ["-I", "-u", file], { cwd: tmpDir, stdin });
    }
    if (lang === "java") {
      const m = code.match(/public\s+(?:final\s+)?class\s+([A-Za-z_][A-Za-z0-9_]*)/);
      const className = m ? m[1] : "Main";
      const file = path.join(tmpDir, `${className}.java`);
      await fsp.writeFile(file, code, "utf8");
      const comp = await runProc("javac", ["-encoding", "UTF-8", file], { cwd: tmpDir, timeoutMs: COMPILE_TIMEOUT_MS });
      if (!comp.ok) return { ...comp, phase: "compile" };
      const run = await runProc("java", ["-Xmx128m", "-Dfile.encoding=UTF-8", "-cp", tmpDir, className], { cwd: tmpDir, stdin });
      return { ...run, compileMs: comp.durationMs };
    }
    if (lang === "cpp") {
      const src = path.join(tmpDir, "main.cpp");
      const exe = path.join(tmpDir, process.platform === "win32" ? "main.exe" : "main");
      await fsp.writeFile(src, code, "utf8");
      const comp = await runProc("g++", ["-std=c++17", "-O2", src, "-o", exe], { cwd: tmpDir, timeoutMs: COMPILE_TIMEOUT_MS });
      if (!comp.ok) return { ...comp, phase: "compile" };
      const run = await runProc(exe, [], { cwd: tmpDir, stdin });
      return { ...run, compileMs: comp.durationMs };
    }
    if (lang === "sql") {
      const sqlFile = path.join(tmpDir, "query.sql");
      const runnerPy = path.join(tmpDir, "run_sql.py");
      await fsp.writeFile(sqlFile, code, "utf8");
      const pyScript = `
import sqlite3, json
conn = sqlite3.connect(":memory:")
conn.execute("PRAGMA foreign_keys = ON")
cur = conn.cursor()
with open("query.sql", "r", encoding="utf-8") as f:
    sql_text = f.read()

stmts, buf, in_s, in_d, in_c, i, n = [], [], False, False, False, 0, len(sql_text)
while i < n:
    ch = sql_text[i]
    nxt = sql_text[i + 1] if i + 1 < n else ""
    if in_c:
        buf.append(ch)
        if ch == "\\n": in_c = False
    elif in_s:
        buf.append(ch)
        if ch == "'" and nxt == "'":
            buf.append(nxt); i += 1
        elif ch == "'":
            in_s = False
    elif in_d:
        buf.append(ch)
        if ch == '"': in_d = False
    else:
        if ch == "-" and nxt == "-":
            buf.append("--"); in_c = True; i += 1
        elif ch == "'":
            buf.append(ch); in_s = True
        elif ch == '"':
            buf.append(ch); in_d = True
        elif ch == ";":
            stmt = "".join(buf).strip()
            if stmt: stmts.append(stmt)
            buf = []
        else:
            buf.append(ch)
    i += 1
rem = "".join(buf).strip()
if rem: stmts.append(rem)

tables = []
for s in stmts:
    cur.execute(s)
    if cur.description:
        cols = [d[0] for d in cur.description]
        rows = [list(r) for r in cur.fetchall()]
        tables.append({"columns": cols, "rows": rows})
conn.commit()
print(json.dumps({"tables": tables}, ensure_ascii=False))
`;
      await fsp.writeFile(runnerPy, pyScript, "utf8");
      const res = await runProc("python", ["-I", "-u", runnerPy], { cwd: tmpDir });
      if (res.ok) {
        try {
          const parsed = JSON.parse(res.stdout);
          const formatted = parsed.tables.map((t, idx) => {
            const head = t.columns.join(" | ");
            const sep = t.columns.map(c => "-".repeat(Math.max(3, c.length))).join("-+-");
            const body = t.rows.map(r => r.map(v => v === null ? "NULL" : String(v)).join(" | ")).join("\n");
            return (parsed.tables.length > 1 ? `-- Result #${idx + 1}\n` : "") + head + "\n" + sep + (body ? "\n" + body : "\n(0 rows)");
          }).join("\n\n");
          return { ...res, stdout: formatted || "Query executed successfully (no result rows).", tables: parsed.tables };
        } catch { return res; }
      }
      return res;
    }
    return { ok: false, exitCode: -1, stdout: "", stderr: `Ngôn ngữ không hỗ trợ: ${lang}`, durationMs: 0 };
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

// Real Python execution tracer capturing Stack frames, Heap objects, and References
async function tracePython(code) {
  if (!RUNTIMES.python.available) return { ok: false, error: "Python runtime không sẵn sàng." };
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "8sys-trace-"));
  try {
    await fsp.writeFile(path.join(tmpDir, "user_code.py"), code, "utf8");
    const tracerScript = `
import sys, io, json, types
MAX_STEPS = 120
steps = []
stdout_buf = io.StringIO()
orig_stdout = sys.stdout
PRIMITIVES = (int, float, bool, str, type(None))

def serialize_val(val, heap, seen):
    if isinstance(val, PRIMITIVES):
        return {"kind": "prim", "type": type(val).__name__, "repr": repr(val)}
    oid = id(val)
    ref = f"obj_{oid}"
    if oid not in seen:
        seen.add(oid)
        tname = type(val).__name__
        if isinstance(val, (list, tuple)):
            items = [serialize_val(x, heap, seen) for x in val[:24]]
            heap[ref] = {"id": ref, "type": tname, "kind": "seq", "items": items}
        elif isinstance(val, dict):
            entries = [{"k": repr(k), "v": serialize_val(v, heap, seen)} for k, v in list(val.items())[:24]]
            heap[ref] = {"id": ref, "type": "dict", "kind": "map", "entries": entries}
        elif isinstance(val, set):
            items = [serialize_val(x, heap, seen) for x in list(val)[:24]]
            heap[ref] = {"id": ref, "type": "set", "kind": "seq", "items": items}
        elif hasattr(val, "__dict__"):
            entries = [{"k": k, "v": serialize_val(v, heap, seen)} for k, v in list(val.__dict__.items())[:24] if not k.startswith("__")]
            heap[ref] = {"id": ref, "type": tname, "kind": "instance", "entries": entries}
        else:
            heap[ref] = {"id": ref, "type": tname, "kind": "opaque", "repr": repr(val)[:100]}
    return {"kind": "ref", "ref": ref, "type": type(val).__name__}

def snap(frame, event):
    if len(steps) >= MAX_STEPS or frame.f_code.co_filename != "user_code.py" or event not in ("line", "return", "call"):
        return
    heap, seen, frames = {}, set(), []
    cur = frame
    while cur is not None:
        if cur.f_code.co_filename == "user_code.py":
            loc = []
            for k, v in cur.f_locals.items():
                if k.startswith("__") or isinstance(v, (types.ModuleType, types.FunctionType, type)):
                    continue
                loc.append({"name": k, "val": serialize_val(v, heap, seen)})
            fname = "<module>" if cur.f_code.co_name == "<module>" else cur.f_code.co_name + "()"
            frames.append({"name": fname, "line": cur.f_lineno, "locals": loc})
        cur = cur.f_back
    frames.reverse()
    steps.append({"line": frame.f_lineno, "event": event, "stack": frames, "heap": list(heap.values()), "stdout": stdout_buf.getvalue()})

def tracer(frame, event, arg):
    if frame.f_code.co_filename == "user_code.py":
        snap(frame, event)
        return tracer
    return None

with open("user_code.py", "r", encoding="utf-8") as f:
    src = f.read()
err = None
sys.stdout = stdout_buf
try:
    compiled = compile(src, "user_code.py", "exec")
    sys.settrace(tracer)
    exec(compiled, {"__name__": "__main__"})
except Exception as ex:
    err = f"{type(ex).__name__}: {ex}"
finally:
    sys.settrace(None)
    sys.stdout = orig_stdout
print(json.dumps({"ok": err is None, "error": err, "steps": steps, "stdout": stdout_buf.getvalue()}, ensure_ascii=False))
`;
    await fsp.writeFile(path.join(tmpDir, "tracer.py"), tracerScript, "utf8");
    const res = await runProc("python", ["-I", "-u", "tracer.py"], { cwd: tmpDir, timeoutMs: EXEC_TIMEOUT_MS });
    if (!res.stdout) return { ok: false, error: res.stderr || "Không thu được dấu vết thực thi." };
    try { return JSON.parse(res.stdout); }
    catch { return { ok: false, error: res.stderr || "Lỗi phân tích kết quả trace." }; }
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

// Legacy multi-language challenge judge (kept 100% compatible for the original 6 general DSA challenges)
async function judgeCode(language, code, tests) {
  const lang = String(language || "").toLowerCase();
  if (!Array.isArray(tests) || tests.length === 0) return { ok: false, error: "Không có test case để chấm." };
  if (!RUNTIMES[lang]?.available) return { ok: false, error: `Runtime '${lang}' không sẵn sàng trên máy chủ.` };
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "8sys-judge-"));
  try {
    let runCmd = null, runArgs = [], compileMs = 0;
    if (lang === "javascript") {
      const f = path.join(tmpDir, "main.mjs"); await fsp.writeFile(f, code, "utf8");
      runCmd = "node"; runArgs = ["--max-old-space-size=128", f];
    } else if (lang === "python") {
      const f = path.join(tmpDir, "main.py"); await fsp.writeFile(f, code, "utf8");
      runCmd = "python"; runArgs = ["-I", "-u", f];
    } else if (lang === "java") {
      const m = code.match(/public\s+(?:final\s+)?class\s+([A-Za-z_][A-Za-z0-9_]*)/);
      const cls = m ? m[1] : "Main";
      const f = path.join(tmpDir, `${cls}.java`); await fsp.writeFile(f, code, "utf8");
      const comp = await runProc("javac", ["-encoding", "UTF-8", f], { cwd: tmpDir, timeoutMs: COMPILE_TIMEOUT_MS });
      compileMs = comp.durationMs;
      if (!comp.ok) return { ok: false, phase: "compile", compileError: comp.stderr, results: [] };
      runCmd = "java"; runArgs = ["-Xmx128m", "-Dfile.encoding=UTF-8", "-cp", tmpDir, cls];
    } else if (lang === "cpp") {
      const src = path.join(tmpDir, "main.cpp");
      const exe = path.join(tmpDir, process.platform === "win32" ? "main.exe" : "main");
      await fsp.writeFile(src, code, "utf8");
      const comp = await runProc("g++", ["-std=c++17", "-O2", src, "-o", exe], { cwd: tmpDir, timeoutMs: COMPILE_TIMEOUT_MS });
      compileMs = comp.durationMs;
      if (!comp.ok) return { ok: false, phase: "compile", compileError: comp.stderr, results: [] };
      runCmd = exe; runArgs = [];
    } else if (lang === "sql") {
      const results = [];
      for (let i = 0; i < tests.length; i++) {
        const tc = tests[i];
        const r = await executeCode("sql", `${tc.setup || ""}\n${code}`);
        const norm = s => String(s || "").trim().replace(/\r\n/g, "\n");
        const actual = r.tables?.length ? r.tables[r.tables.length - 1].rows.map(row => row.join("|")).join("\n") : norm(r.stdout);
        const passed = r.ok && norm(actual) === norm(tc.expected);
        results.push({ index: i + 1, hidden: Boolean(tc.hidden), passed, input: tc.hidden ? "(Test ẩn)" : (tc.label || "SQL Dataset"), expected: tc.hidden ? "(Ẩn)" : norm(tc.expected), actual: tc.hidden ? (passed ? "Khớp" : "Không khớp test ẩn") : (r.ok ? actual : `ERR: ${r.stderr}`), durationMs: r.durationMs });
      }
      const passedCount = results.filter(x => x.passed).length;
      return { ok: passedCount === results.length, passedCount, total: results.length, compileMs, results };
    }

    const norm = s => String(s || "").trim().replace(/\r\n/g, "\n").split("\n").map(l => l.trimEnd()).join("\n");
    const results = [];
    for (let i = 0; i < tests.length; i++) {
      const tc = tests[i];
      const r = await runProc(runCmd, runArgs, { cwd: tmpDir, stdin: tc.input || "", timeoutMs: EXEC_TIMEOUT_MS });
      const actual = norm(r.stdout), expected = norm(tc.expected);
      const passed = r.ok && actual === expected;
      results.push({
        index: i + 1, hidden: Boolean(tc.hidden), passed,
        input: tc.hidden ? "(Test ẩn)" : (tc.input || ""),
        expected: tc.hidden ? "(Ẩn)" : expected,
        actual: tc.hidden ? (passed ? "Khớp" : (r.timedOut ? "Time Limit Exceeded" : r.outputExceeded ? "Output Limit Exceeded" : "Sai kết quả ẩn")) : (r.ok ? actual : (r.stderr || "Runtime Error")),
        durationMs: r.durationMs, timedOut: r.timedOut
      });
    }
    const passedCount = results.filter(x => x.passed).length;
    return { ok: passedCount === results.length, passedCount, total: results.length, compileMs, results };
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

// Per-user server-side submission history storage (atomic write, completely isolated per userId)
const subLock = new Map();
async function withUserLock(userId, fn) {
  const prev = subLock.get(userId) || Promise.resolve();
  let release;
  const next = new Promise(r => (release = r));
  subLock.set(userId, prev.then(() => next));
  await prev;
  try { return await fn(); } finally { release(); }
}

function cleanUserId(raw) {
  return String(raw || "guest").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || "guest";
}

async function readSubmissions(userId) {
  const f = path.join(DATA_DIR, `${cleanUserId(userId)}.submissions.json`);
  try {
    if (!fs.existsSync(f)) return [];
    const arr = JSON.parse(await fsp.readFile(f, "utf8"));
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

async function appendSubmission(userId, entry) {
  const uid = cleanUserId(userId);
  return withUserLock(uid, async () => {
    const f = path.join(DATA_DIR, `${uid}.submissions.json`);
    const list = await readSubmissions(uid);
    list.unshift(entry);
    if (list.length > 400) list.length = 400;
    const tmp = f + "." + crypto.randomBytes(4).toString("hex") + ".tmp";
    await fsp.writeFile(tmp, JSON.stringify(list, null, 2), "utf8");
    await fsp.rename(tmp, f);
    return entry;
  });
}

// Read-only 8SYSTEM Source Code Explorer (NEVER modifies source repo)
const ALLOWED_SOURCE_EXTS = new Set([".java", ".fxml", ".css", ".xml", ".yml"]);
function classifySourceMember(relPosix) {
  if (relPosix.startsWith("src/Client/config/") || relPosix.includes("EmailOtpService") || relPosix.includes("GoogleAuthService")
      || relPosix.includes("GoogleOAuthClientHelper") || relPosix.includes("UpdateChecker") || relPosix.includes("AdminWorkspaceView")
      || relPosix.includes("AuctionManager.java") || relPosix.includes("AuctionManagerTest") || relPosix.includes("AuctionException")) {
    return { member: "tan", part: relPosix.includes("AuctionManager") || relPosix.includes("AuctionException") ? "P3" : "Mở rộng" };
  }
  if (relPosix.startsWith("src/Client/network/AuctionClient")) return { member: "tu", part: "P4" };
  if (relPosix.startsWith("src/Client/")) return { member: "tuan", part: "P1" };
  if (relPosix.startsWith("src/Shared/model/") || relPosix.includes("UserService")) return { member: "long", part: "P2" };
  return { member: "tu", part: "P4" };
}

async function list8SystemSources() {
  if (!fs.existsSync(SOURCE_REPO_DIR)) return [];
  const results = [];
  async function walk(dir) {
    let entries;
    try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch { return; }
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === "target" || ent.name === ".git" || ent.name === "node_modules") continue;
        await walk(full);
      } else {
        const ext = path.extname(ent.name).toLowerCase();
        if (!ALLOWED_SOURCE_EXTS.has(ext)) continue;
        const rel = path.relative(SOURCE_REPO_DIR, full).replace(/\\/g, "/");
        if (!rel.startsWith("src/") && rel !== "pom.xml" && rel !== ".github/workflows/ci.yml") continue;
        const st = await fsp.stat(full);
        const owner = classifySourceMember(rel);
        results.push({ path: rel, name: ent.name, ext, size: st.size, member: owner.member, part: owner.part });
      }
    }
  }
  await walk(path.join(SOURCE_REPO_DIR, "src"));
  for (const extra of ["pom.xml", ".github/workflows/ci.yml"]) {
    const p = path.join(SOURCE_REPO_DIR, extra);
    if (fs.existsSync(p)) {
      const st = await fsp.stat(p);
      results.push({ path: extra, name: path.basename(extra), ext: path.extname(extra), size: st.size, member: "tu", part: "P4" });
    }
  }
  results.sort((a, b) => a.path.localeCompare(b.path));
  return results;
}

// Static offline/no-key mentor helper (Section 16: never reveals hidden tests or full solution immediately)
function buildStaticMentorFallback({ mode, problemId, hintLevel, error, message }) {
  const prob = problemId ? SPRINT_BY_ID.get(problemId) : null;
  if (prob) {
    const lvl = Math.max(1, Math.min(3, Number(hintLevel) || 1));
    if (mode === "hint" || mode === "guide") {
      return `💡 **Gợi ý tĩnh (chưa cấu hình AI API key) — Cấp ${lvl}/3 cho ${prob.id}:**\n\n`
        + prob.hints.slice(0, lvl).map((h, i) => `**Cấp ${i + 1}:** ${h}`).join("\n\n")
        + `\n\n📌 **Kiến thức gốc:** ${prob.guided?.prereq || ""}\n🧭 **Pseudocode:**\n${prob.guided?.pseudocode || ""}`;
    }
    if (error) {
      return `🔎 **Chẩn đoán lỗi tĩnh cho ${prob.id}:**\n`
        + `- Lỗi biên dịch/chạy: kiểm tra lại chữ ký phương thức \`${prob.contract}\` và tên lớp \`public class ${prob.className}\`.\n`
        + `- Các lỗi thường gặp của bài này:\n` + (prob.commonMistakes || []).map(x => `  • ${x}`).join("\n")
        + `\n\n_(Để AI giải thích chi tiết từng dòng theo mã của bạn, thêm GEMINI_API_KEY hoặc OPENAI_API_KEY vào tệp .env rồi khởi động lại server.mjs)_`;
    }
    return `📘 **Tóm tắt tĩnh cho ${prob.id} (${prob.relatedClass} · ${prob.relatedMethod}):**\n`
      + `• Liên hệ 8SYSTEM: ${prob.btlLink}\n`
      + `• Gợi ý cấp 1: ${prob.hints[0]}\n`
      + `• Câu hỏi giảng viên hay hỏi tiếp: ${prob.followUp?.[0] || ""}\n\n`
      + `_(Chưa cấu hình GEMINI_API_KEY/OPENAI_API_KEY trong .env nên đang dùng kho giải thích tĩnh)_`;
  }
  return `Chưa cấu hình GEMINI_API_KEY hoặc OPENAI_API_KEY trong tệp .env.\n`
    + `Bạn vẫn có thể dùng đầy đủ gợi ý 3 cấp tĩnh, Guided Mode, Source Code Explorer và đáp án đối chiếu 100 câu vấn đáp mà không cần API key!`;
}

// Real AI Mentor Proxy (API key strictly server-side; NEVER injects hidden tests or reference solutions!)
async function callAiMentor({ message, mode, language, code, error, context, problemId, hintLevel, defenseMode }) {
  if (defenseMode) {
    return { configured: false, blocked: true, error: "AI Mentor bị khóa trong Chế độ Defense / Đề thi thực hành." };
  }
  const status = aiStatus();
  if (!status.configured) {
    return {
      configured: false,
      staticFallback: true,
      reply: buildStaticMentorFallback({ mode, problemId, hintLevel, error, message }),
      error: "Chưa cấu hình GEMINI_API_KEY hoặc OPENAI_API_KEY trong .env (đang dùng hướng dẫn tĩnh)."
    };
  }
  const prob = problemId ? SPRINT_BY_ID.get(problemId) : null;
  const probPublicSummary = prob
    ? `Bài ${prob.id} — ${prob.title} (${prob.relatedClass}.${prob.relatedMethod}). Hợp đồng: ${prob.contract}. Ràng buộc: ${(prob.constraints || []).join("; ")}. (LƯU Ý BẢO MẬT: Không cung cấp test ẩn và không đưa ngay toàn bộ lời giải hoàn chỉnh.)`
    : "";

  const systemPrompt = [
    "Bạn là AI Mentor giảng viên Lập trình nâng cao bằng tiếng Việt hỗ trợ nhóm 8 bảo vệ đồ án 8SYSTEM ngày 19/12/2026.",
    "QUY TẮC BẮT BUỘC:",
    "1. KHÔNG bao giờ viết ngay lời giải hoàn chỉnh trừ khi người dùng đã giải thích rõ họ muốn xem phân tích từng bước sau khi hoàn thành.",
    "2. Khi ở chế độ gợi ý (hint), chỉ gợi ý đúng cấp độ được yêu cầu (cấp 1: hướng tư duy; cấp 2: cấu trúc dữ liệu/điều kiện biên; cấp 3: khung pseudocode) và chỉ ra lỗi sai trong code hiện tại.",
    "3. Khi ở chế độ đánh giá câu trả lời vấn đáp (oralReview), nhận xét rõ ưu điểm, thiếu sót kỹ thuật, câu hỏi truy vấn sâu hơn và nhấn mạnh đây là nhận xét hỗ trợ học tập, cần đối chiếu thêm đáp án chuẩn & mã nguồn gốc.",
    "4. Luôn súc tích, chính xác thuật ngữ Java và bám sát mã nguồn 8SYSTEM."
  ].join("\n");

  const userParts = [
    `Chế độ: ${mode || "explain"}${hintLevel ? ` (Gợi ý cấp ${hintLevel}/3)` : ""}`,
    context ? `Ngữ cảnh: ${context}` : "",
    probPublicSummary ? `Thông tin bài tập công khai: ${probPublicSummary}` : "",
    language ? `Ngôn ngữ: ${language}` : "",
    code ? `Mã nguồn hiện tại của học viên:\n\`\`\`${language || ""}\n${String(code).slice(0, 6000)}\n\`\`\`` : "",
    error ? `Thông báo lỗi/output công khai:\n${String(error).slice(0, 1500)}` : "",
    `Yêu cầu của học viên: ${message}`
  ].filter(Boolean).join("\n\n");

  if (process.env.GEMINI_API_KEY) {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userParts }] }],
        generationConfig: { temperature: 0.35, maxOutputTokens: 1200 }
      })
    });
    const data = await resp.json();
    if (!resp.ok) return { configured: true, error: data?.error?.message || `Gemini HTTP ${resp.status}` };
    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join("") || "";
    return { configured: true, provider: "Google Gemini", model, reply: text };
  }

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const resp = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model, temperature: 0.35, max_tokens: 1200,
      messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userParts }]
    })
  });
  const data = await resp.json();
  if (!resp.ok) return { configured: true, error: data?.error?.message || `OpenAI HTTP ${resp.status}` };
  return { configured: true, provider: "OpenAI", model, reply: data?.choices?.[0]?.message?.content || "" };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk.toString("utf8");
      if (raw.length > MAX_BODY) { req.destroy(); reject(new Error("Payload too large")); }
    });
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Private-Network": "true",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".pdf": "application/pdf"
};

function safeJoin(base, rel) {
  const clean = decodeURIComponent(String(rel || "").split("?")[0]).replace(/^\/+/, "");
  const full = path.resolve(base, clean);
  const baseRes = path.resolve(base);
  if (full !== baseRes && !full.startsWith(baseRes + path.sep)) return null;
  return full;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Private-Network": "true"
    });
    return res.end();
  }

  try {
    if (url.pathname === "/api/health" && req.method === "GET") {
      return sendJson(res, 200, {
        ok: true,
        runtimes: RUNTIMES,
        ai: aiStatus(),
        slidesAvailable: fs.existsSync(path.join(SLIDES_DIR, "slide-thuyet-trinh-nhom-8.html")) || fs.existsSync(path.join(PUBLIC_DIR, "slides", "slide-thuyet-trinh-nhom-8.html")),
        sourceExplorerAvailable: fs.existsSync(path.join(SOURCE_REPO_DIR, "src")) || fs.existsSync(path.join(PUBLIC_DIR, "data", "source-snapshot.js")),
        sprintBank: {
          loaded: SPRINT_BY_ID.size > 0,
          problems: SPRINT_BY_ID.size,
          tests: SPRINT_BANK?.stats?.totalTests || 0
        },
        securityNotice: "Local trusted execution only (127.0.0.1). Do not expose execution APIs to untrusted networks."
      });
    }

    // ==================== DEFENSE SPRINT JUDGE APIs ====================
    if (url.pathname === "/api/sprint/run" && req.method === "POST") {
      if (!RUNTIMES.java?.available) {
        return sendJson(res, 503, { ok: false, verdict: "Internal Error", error: "Java runtime (javac/java) chưa được cài đặt hoặc không sẵn sàng trên máy chủ." });
      }
      const body = await readJsonBody(req);
      const prob = SPRINT_BY_ID.get(body.problemId);
      if (!prob) return sendJson(res, 404, { ok: false, verdict: "Internal Error", error: `Không tìm thấy bài tập ${body.problemId}.` });
      const customInput = (body.customInput !== undefined && body.customInput !== null) ? String(body.customInput) : null;
      const result = await evaluateSprintProblem(prob, String(body.code || ""), { mode: "run", customInput });
      return sendJson(res, 200, { ...result, problemId: prob.id, isRunOnly: true });
    }

    if (url.pathname === "/api/sprint/submit" && req.method === "POST") {
      if (!RUNTIMES.java?.available) {
        return sendJson(res, 503, { ok: false, verdict: "Internal Error", error: "Java runtime (javac/java) chưa được cài đặt hoặc không sẵn sàng trên máy chủ." });
      }
      const body = await readJsonBody(req);
      const prob = SPRINT_BY_ID.get(body.problemId);
      if (!prob) return sendJson(res, 404, { ok: false, verdict: "Internal Error", error: `Không tìm thấy bài tập ${body.problemId}.` });
      const code = String(body.code || "");
      const userId = cleanUserId(body.userId);
      const result = await evaluateSprintProblem(prob, code, { mode: "submit" });

      const subRecord = {
        submissionId: "sub_" + crypto.randomBytes(5).toString("hex"),
        submittedAt: Date.now(),
        userId,
        problemId: prob.id,
        verdict: result.verdict,
        ok: Boolean(result.ok),
        passedCount: result.passedCount || 0,
        total: result.total || prob.tests.length,
        compileMs: result.compileMs || 0,
        runMs: result.runMs || 0,
        mode: String(body.mode || "practice"),
        hintsUsed: Number(body.hintsUsed || 0),
        durationSec: Number(body.durationSec || 0),
        codeLength: code.length
      };
      await appendSubmission(userId, subRecord);
      return sendJson(res, 200, { ...result, problemId: prob.id, submission: subRecord });
    }

    if (url.pathname.startsWith("/api/sprint/submissions/") && req.method === "GET") {
      const userId = cleanUserId(url.pathname.slice("/api/sprint/submissions/".length));
      const filterProb = url.searchParams.get("problemId");
      let list = await readSubmissions(userId);
      if (filterProb) list = list.filter(s => s.problemId === filterProb);
      return sendJson(res, 200, { ok: true, userId, submissions: list });
    }

    if (url.pathname.startsWith("/api/sprint/solution/") && req.method === "GET") {
      const mode = String(url.searchParams.get("mode") || "guided").toLowerCase();
      if (mode === "mastery" || mode === "defense") {
        return sendJson(res, 403, { ok: false, error: "Chế độ Mastery và Defense không cho phép xem lời giải mẫu." });
      }
      const id = decodeURIComponent(url.pathname.slice("/api/sprint/solution/".length));
      const prob = SPRINT_BY_ID.get(id);
      if (!prob) return sendJson(res, 404, { ok: false, error: "Không tìm thấy bài tập." });
      return sendJson(res, 200, {
        ok: true,
        id: prob.id,
        referenceCode: prob.referenceCode,
        stepExplanation: prob.stepExplanation || []
      });
    }

    // ==================== READ-ONLY 8SYSTEM SOURCE EXPLORER ====================
    if (url.pathname === "/api/source/list" && req.method === "GET") {
      const files = await list8SystemSources();
      return sendJson(res, 200, { ok: true, repoAvailable: files.length > 0, files });
    }

    if (url.pathname === "/api/source/file" && req.method === "GET") {
      const rel = url.searchParams.get("path") || "";
      const norm = rel.replace(/\\/g, "/");
      if (!norm.startsWith("src/") && norm !== "pom.xml" && norm !== ".github/workflows/ci.yml") {
        return sendJson(res, 403, { ok: false, error: "Chỉ cho phép đọc tệp mã nguồn trong src/, pom.xml và ci.yml." });
      }
      const ext = path.extname(norm).toLowerCase();
      if (!ALLOWED_SOURCE_EXTS.has(ext)) {
        return sendJson(res, 403, { ok: false, error: "Định dạng tệp không thuộc danh sách đọc mã nguồn." });
      }
      const full = safeJoin(SOURCE_REPO_DIR, norm);
      if (!full || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        return sendJson(res, 404, { ok: false, error: "Không tìm thấy tệp nguồn." });
      }
      const content = await fsp.readFile(full, "utf8");
      const owner = classifySourceMember(norm);
      return sendJson(res, 200, {
        ok: true, path: norm, name: path.basename(norm), ext,
        member: owner.member, part: owner.part,
        lines: content.split(/\r?\n/).length,
        content
      });
    }

    // ==================== EXISTING SANDBOX, TRACE, MENTOR & PROGRESS APIs ====================
    if (url.pathname === "/api/run" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = await executeCode(body.language, String(body.code || ""), String(body.stdin || ""));
      return sendJson(res, 200, result);
    }

    if (url.pathname === "/api/judge" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = await judgeCode(body.language, String(body.code || ""), body.tests || []);
      return sendJson(res, 200, result);
    }

    if (url.pathname === "/api/trace" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = await tracePython(String(body.code || ""));
      return sendJson(res, 200, result);
    }

    if (url.pathname === "/api/mentor" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = await callAiMentor(body);
      return sendJson(res, result.blocked ? 403 : 200, result);
    }

    if (url.pathname.startsWith("/api/progress/")) {
      const userId = cleanUserId(url.pathname.slice("/api/progress/".length));
      if (!userId) return sendJson(res, 400, { error: "Invalid userId" });
      const file = path.join(DATA_DIR, `${userId}.json`);
      if (req.method === "GET") {
        if (!fs.existsSync(file)) return sendJson(res, 200, { exists: false, data: null });
        const data = JSON.parse(await fsp.readFile(file, "utf8"));
        return sendJson(res, 200, { exists: true, data });
      }
      if (req.method === "POST") {
        const body = await readJsonBody(req);
        const tmp = file + "." + crypto.randomBytes(4).toString("hex") + ".tmp";
        await fsp.writeFile(tmp, JSON.stringify(body, null, 2), "utf8");
        await fsp.rename(tmp, file);
        return sendJson(res, 200, { ok: true });
      }
    }

    // Serve slides from course directory
    if (url.pathname.startsWith("/slides/")) {
      const rel = url.pathname.slice("/slides/".length);
      const allowed = new Set([
        "slide-thuyet-trinh-nhom-8.html",
        "slide-thuyet-trinh-nhom-8.pdf",
        "slide-trinh-bay-giang-vien-nhom-8.html",
        "slide-trinh-bay-giang-vien-nhom-8.pdf"
      ]);
      if (!allowed.has(rel)) { res.writeHead(404); return res.end("Not found"); }
      let full = path.join(SLIDES_DIR, rel);
      if (!fs.existsSync(full)) full = path.join(PUBLIC_DIR, "slides", rel);
      if (!fs.existsSync(full)) { res.writeHead(404); return res.end("Slide not found"); }
      res.writeHead(200, { "Content-Type": MIME[path.extname(full)] || "application/octet-stream" });
      return fs.createReadStream(full).pipe(res);
    }

    // Static assets in public/ ONLY (server-data/ is completely outside PUBLIC_DIR!)
    // On local server mode, block cloud harness file so hidden tests remain strictly server-side
    const rel = url.pathname === "/" ? "index.html" : url.pathname;
    if (rel === "/data/sprint-cloud-judge.json" || rel === "data/sprint-cloud-judge.json") {
      res.writeHead(404); return res.end("Not found");
    }
    const full = safeJoin(PUBLIC_DIR, rel);
    if (!full || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404); return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(full)] || "application/octet-stream" });
    fs.createReadStream(full).pipe(res);
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err.message });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`8SYSTEM Study Studio (Defense Sprint) running at http://${HOST}:${PORT}`);
  console.log("Runtimes:", Object.entries(RUNTIMES).map(([k, v]) => `${k}=${v.available ? "OK" : "OFF"}`).join(", "));
  console.log(`Sprint Bank: ${SPRINT_BY_ID.size} problems (${SPRINT_BANK?.stats?.totalTests || 0} test cases)`);
  const ai = aiStatus();
  console.log("AI Mentor:", ai.configured ? `${ai.provider} (${ai.model})` : "Static fallback (add GEMINI_API_KEY or OPENAI_API_KEY in .env)");
});
