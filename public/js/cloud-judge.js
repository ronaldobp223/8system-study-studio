// Real Cloud OpenJDK 22 / Python 3 / GCC C++ Judge via Wandbox Official Sandbox (CORS-enabled)
// Used automatically on static public hosts (GitHub Pages) when Local Sandbox Server is not running.
// Never fabricates Accepted verdicts — compiles & executes real code via javac/java on Wandbox.
window.CloudJavaJudge = (() => {
  const WANDBOX_URL = "https://wandbox.org/api/compile.json";
  const JAVA_COMPILERS = ["openjdk-jdk-22+36", "openjdk-jdk-21+35"];
  const PY_COMPILER = "cpython-3.13.18";
  const CPP_COMPILER = "gcc-13.2.0";

  let cloudBankPromise = null;
  let cloudBankCache = null;

  async function loadCloudBank() {
    if (cloudBankCache) return cloudBankCache;
    if (!cloudBankPromise) {
      cloudBankPromise = fetch("data/sprint-cloud-judge.json")
        .then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then(data => {
          cloudBankCache = data;
          return data;
        })
        .catch(err => {
          cloudBankPromise = null;
          throw err;
        });
    }
    return cloudBankPromise;
  }

  function detectJavaClassName(code, fallback = "Solution") {
    const m = String(code || "").match(/public\s+(?:final\s+|abstract\s+)?(?:class|record|interface|enum)\s+([A-Za-z_][A-Za-z0-9_]*)/);
    return m ? m[1] : fallback;
  }

  function stripPublicClass(code, cls) {
    return String(code || "").replace(new RegExp(`\\bpublic\\s+(?=(?:final\\s+|abstract\\s+)?(?:class|record|interface|enum)\\s+${cls}\\b)`), "");
  }

  // Wandbox OpenJDK runner auto-picks the first class containing `main(String[])`.
  // Strip `public` from user's top-level class and rename any `main(` inside user file to `__userMain8Sys(`
  // so `prog.main(String[])` is ALWAYS the sole JVM entrypoint!
  function prepareWandboxUserFile(code, cls, isProgram = false) {
    let cleaned = stripPublicClass(code, cls);
    if (isProgram) {
      cleaned = cleaned.replace(/\bstatic\s+void\s+main\s*\(/g, "static void __userMain8Sys(");
    } else {
      // Neutralize stray debug main() methods in java-method submissions
      cleaned = cleaned.replace(/\bpublic\s+static\s+void\s+main\s*\(/g, "static void __ignoredMain8Sys(");
    }
    return { cls, file: `${cls}.java`, code: cleaned };
  }

  function randomToken() {
    const arr = new Uint8Array(6);
    if (window.crypto?.getRandomValues) window.crypto.getRandomValues(arr);
    else for (let i = 0; i < 6; i++) arr[i] = Math.floor(Math.random() * 256);
    return "8SYS_C_" + Array.from(arr, b => b.toString(16).padStart(2, "0")).join("");
  }

  function normOut(s) {
    return String(s ?? "").replace(/\r\n/g, "\n").trim().split("\n").map(l => l.trimEnd()).join("\n");
  }

  async function postWandbox(compiler, code, { codes = [], stdin = "", timeoutMs = 28000 } = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const t0 = performance.now();
    try {
      const payload = { compiler, code };
      if (codes.length) payload.codes = codes;
      if (stdin) payload.stdin = stdin;
      const resp = await fetch(WANDBOX_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const elapsed = Math.round(performance.now() - t0);
      if (!resp.ok) {
        return { networkError: true, error: `Wandbox HTTP ${resp.status}`, elapsed };
      }
      const data = await resp.json();
      return { networkError: false, data, elapsed };
    } catch (err) {
      clearTimeout(timer);
      const elapsed = Math.round(performance.now() - t0);
      const isAbort = err && err.name === "AbortError";
      return { networkError: true, timedOut: isAbort, error: isAbort ? "Cloud Sandbox Timeout" : (err?.message || "Lỗi kết nối Cloud Sandbox"), elapsed };
    }
  }

  async function postWandboxJava(code, opts = {}) {
    let last = null;
    for (const comp of JAVA_COMPILERS) {
      last = await postWandbox(comp, code, opts);
      if (!last.networkError) return { ...last, compiler: comp };
    }
    return { ...last, compiler: JAVA_COMPILERS[0] };
  }

  // Java Method Harness (identical assertion semantics to server-data/judge-engine.mjs + 3.5s per-case TLE guard)
  function buildMethodProg(cases, token) {
    const caseMethods = cases.map((tc, idx) => `
    private static void __case_${idx}() throws Exception {
        ${tc.javaCheck}
    }`).join("\n");
    const caseSwitch = cases.map((tc, idx) => `
        case ${idx}: __case_${idx}(); break;`).join("\n");

    return `
import java.io.*;
import java.math.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;
import java.security.*;
import javax.crypto.*;
import javax.crypto.spec.*;

public class prog {
    private static final String TOK = "${token}";
    private static final PrintStream ORIG_OUT = System.out;
    private static final int MAX_USER_OUT = 48 * 1024;

    static void assertEq(Object expected, Object actual) {
        if (!Objects.equals(expected, actual)) {
            throw new __Fail("Expected <" + expected + "> but got <" + actual + ">", String.valueOf(expected), String.valueOf(actual));
        }
    }
    static void assertTrue(boolean cond, String msg) {
        if (!cond) throw new __Fail(msg, "true", "false");
    }
    static void assertFalse(boolean cond, String msg) {
        if (cond) throw new __Fail(msg, "false", "true");
    }
    static void assertThrowsMsg(Runnable r, String expectedSubstr) {
        try {
            r.run();
        } catch (Throwable ex) {
            String m = ex.getMessage() == null ? "" : ex.getMessage();
            if (expectedSubstr != null && !expectedSubstr.isEmpty() && !m.contains(expectedSubstr)) {
                throw new __Fail("Exception message mismatch: got <" + m + ">", "contains(" + expectedSubstr + ")", m);
            }
            return;
        }
        throw new __Fail("Expected exception to be thrown but none was thrown", "Exception(" + expectedSubstr + ")", "no exception");
    }
    static void assertThrowsType(Runnable r, Class<?> cls) {
        try {
            r.run();
        } catch (Throwable ex) {
            if (cls.isInstance(ex)) return;
            throw new __Fail("Wrong exception type: " + ex.getClass().getSimpleName(), cls.getSimpleName(), ex.getClass().getSimpleName());
        }
        throw new __Fail("Expected " + cls.getSimpleName() + " but nothing was thrown", cls.getSimpleName(), "none");
    }
    static final class __Fail extends RuntimeException {
        final String exp, act;
        __Fail(String m, String exp, String act) { super(m); this.exp = exp; this.act = act; }
    }
    static String esc(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\\\') sb.append("\\\\\\\\");
            else if (c == '"') sb.append("\\\\\\\"");
            else if (c == '\\n') sb.append("\\\\n");
            else if (c == '\\r') sb.append("\\\\r");
            else if (c == '\\t') sb.append("\\\\t");
            else if (c >= 32) sb.append(c);
        }
        return sb.toString();
    }

    ${caseMethods}

    private static void __runIdx(int idx) throws Exception {
        switch (idx) {
            ${caseSwitch}
        }
    }

    public static void main(String[] args) {
        int __total = ${cases.length};
        ExecutorService exec = Executors.newCachedThreadPool(r -> {
            Thread t = new Thread(r);
            t.setDaemon(true);
            return t;
        });
        for (int __i = 0; __i < __total; __i++) {
            final int idx = __i;
            ByteArrayOutputStream cap = new ByteArrayOutputStream();
            PrintStream capPs = new PrintStream(cap, true, StandardCharsets.UTF_8);
            System.setOut(capPs);
            long __t0 = System.nanoTime();
            boolean __passed = false;
            String __status = "PASS";
            String __detail = "";
            String __exp = "";
            String __act = "";
            boolean __tle = false;
            Future<?> fut = exec.submit(() -> {
                try {
                    __runIdx(idx);
                } catch (__Fail f) {
                    throw f;
                } catch (Throwable ex) {
                    throw new RuntimeException(ex);
                }
            });
            try {
                fut.get(3500, TimeUnit.MILLISECONDS);
                __passed = true;
            } catch (TimeoutException te) {
                fut.cancel(true);
                __tle = true;
                __status = "TLE";
                __detail = "Time Limit Exceeded (>3500ms)";
            } catch (ExecutionException ee) {
                Throwable cause = ee.getCause();
                if (cause instanceof __Fail f) {
                    __status = "WA";
                    __detail = f.getMessage();
                    __exp = f.exp;
                    __act = f.act;
                } else {
                    Throwable real = (cause instanceof RuntimeException && cause.getCause() != null) ? cause.getCause() : cause;
                    __status = "RE";
                    __detail = real.getClass().getSimpleName() + (real.getMessage() != null ? ": " + real.getMessage() : "");
                    __act = __detail;
                }
            } catch (Throwable ex) {
                __status = "RE";
                __detail = ex.getClass().getSimpleName() + (ex.getMessage() != null ? ": " + ex.getMessage() : "");
                __act = __detail;
            } finally {
                capPs.flush();
                System.setOut(ORIG_OUT);
            }
            long __ms = Math.max(0, (System.nanoTime() - __t0) / 1_000_000L);
            String uOut = cap.toString(StandardCharsets.UTF_8);
            if (uOut.length() > MAX_USER_OUT) {
                ORIG_OUT.println(TOK + "|OLE|" + __i);
                ORIG_OUT.flush();
                System.exit(0);
            }
            if (__tle) {
                ORIG_OUT.println(TOK + "|TLE|" + __i);
                ORIG_OUT.flush();
                System.exit(0);
            }
            if (uOut.length() > 1200) uOut = uOut.substring(0, 1200) + "...";
            ORIG_OUT.println(TOK + "|{\\"i\\":" + __i
                + ",\\"passed\\":" + __passed
                + ",\\"status\\":\\"" + __status + "\\""
                + ",\\"ms\\":" + __ms
                + ",\\"detail\\":\\"" + esc(__detail) + "\\""
                + ",\\"expected\\":\\"" + esc(__exp) + "\\""
                + ",\\"actual\\":\\"" + esc(__act) + "\\""
                + ",\\"stdout\\":\\"" + esc(uOut) + "\\"}");
            ORIG_OUT.flush();
        }
        System.exit(0);
    }
}
`;
  }

  // Batch Java Full Program (stdin/stdout) runner in 1 Wandbox call
  function buildProgramBatchProg(mainCls, cases, token) {
    const inputsJava = cases.map(tc => JSON.stringify(String(tc.input || ""))).join(", ");
    return `
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;

public class prog {
    private static final String TOK = "${token}";
    private static final PrintStream ORIG_OUT = System.out;
    private static final InputStream ORIG_IN = System.in;
    private static final int MAX_USER_OUT = 48 * 1024;
    private static final String[] INPUTS = new String[] { ${inputsJava} };

    static String esc(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\\\') sb.append("\\\\\\\\");
            else if (c == '"') sb.append("\\\\\\\"");
            else if (c == '\\n') sb.append("\\\\n");
            else if (c == '\\r') sb.append("\\\\r");
            else if (c == '\\t') sb.append("\\\\t");
            else if (c >= 32) sb.append(c);
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        ExecutorService exec = Executors.newCachedThreadPool(r -> {
            Thread t = new Thread(r);
            t.setDaemon(true);
            return t;
        });
        for (int i = 0; i < INPUTS.length; i++) {
            final int idx = i;
            ByteArrayOutputStream cap = new ByteArrayOutputStream();
            PrintStream capPs = new PrintStream(cap, true, StandardCharsets.UTF_8);
            System.setIn(new ByteArrayInputStream(INPUTS[idx].getBytes(StandardCharsets.UTF_8)));
            System.setOut(capPs);
            long t0 = System.nanoTime();
            String err = "";
            boolean tle = false;
            Future<?> fut = exec.submit(() -> {
                try { ${mainCls}.__userMain8Sys(new String[0]); }
                catch (Throwable ex) { throw new RuntimeException(ex); }
            });
            try {
                fut.get(3500, TimeUnit.MILLISECONDS);
            } catch (TimeoutException te) {
                fut.cancel(true);
                tle = true;
            } catch (ExecutionException ee) {
                Throwable c = ee.getCause();
                Throwable real = (c instanceof RuntimeException && c.getCause() != null) ? c.getCause() : c;
                err = real.getClass().getSimpleName() + (real.getMessage() != null ? ": " + real.getMessage() : "");
            } catch (Throwable ex) {
                err = ex.getClass().getSimpleName() + (ex.getMessage() != null ? ": " + ex.getMessage() : "");
            } finally {
                capPs.flush();
                System.setOut(ORIG_OUT);
                System.setIn(ORIG_IN);
            }
            long ms = Math.max(0, (System.nanoTime() - t0) / 1_000_000L);
            String uOut = cap.toString(StandardCharsets.UTF_8);
            if (uOut.length() > MAX_USER_OUT) {
                ORIG_OUT.println(TOK + "|OLE|" + idx);
                ORIG_OUT.flush();
                System.exit(0);
            }
            if (tle) {
                ORIG_OUT.println(TOK + "|TLE|" + idx);
                ORIG_OUT.flush();
                System.exit(0);
            }
            ORIG_OUT.println(TOK + "|{\\"i\\":" + idx + ",\\"ms\\":" + ms + ",\\"err\\":\\"" + esc(err) + "\\",\\"out\\":\\"" + esc(uOut) + "\\"}");
            ORIG_OUT.flush();
        }
        System.exit(0);
    }
}
`;
  }

  async function evaluateSprintProblemCloud(problemId, code, { mode = "submit", customInput = null } = {}) {
    if (typeof code !== "string" || !code.trim()) {
      return { ok: false, verdict: "Compilation Error", compileError: "Mã nguồn đang trống.", results: [] };
    }
    let bank;
    try {
      bank = await loadCloudBank();
    } catch {
      return {
        ok: false,
        verdict: "Server Offline",
        error: "Không tải được bộ kiểm thử Cloud Judge. Hãy kiểm tra kết nối mạng hoặc chạy start-studio.bat trên máy cá nhân.",
        results: []
      };
    }
    const prob = bank[problemId];
    if (!prob) {
      return { ok: false, verdict: "Internal Error", error: `Không tìm thấy bài tập ${problemId}.`, results: [] };
    }

    const isRun = mode === "run";
    const isProg = prob.judgeType === "java-program";
    const origCls = detectJavaClassName(code, prob.className || (isProg ? "Main" : "Solution"));
    const userFile = prepareWandboxUserFile(code, origCls, isProg);
    const mainCls = userFile.cls;
    const codes = [{ file: userFile.file, code: userFile.code }];
    if (prob.supportCode && prob.supportCode.trim()) {
      const supCls = detectJavaClassName(prob.supportCode, "__Support8Sys");
      codes.push({ file: `${supCls}.java`, code: stripPublicClass(prob.supportCode, supCls) });
    }

    // Case 1: Custom Input Run on java-program
    if (isRun && isProg && customInput !== null && customInput !== undefined) {
      const wrapper = `public class prog { public static void main(String[] a) throws Exception { ${mainCls}.__userMain8Sys(a); } }`;
      const res = await postWandboxJava(wrapper, { codes, stdin: String(customInput) });
      if (res.networkError) {
        return {
          ok: false,
          verdict: res.timedOut ? "Time Limit Exceeded" : "Server Offline",
          error: res.timedOut ? "Quá thời gian chạy trên Cloud Sandbox." : `Không kết nối được Cloud Sandbox (Wandbox): ${res.error}. Bạn có thể chạy start-studio.bat cục bộ.`,
          results: []
        };
      }
      const d = res.data || {};
      if (d.compiler_error && d.compiler_error.trim()) {
        return { ok: false, verdict: "Compilation Error", compileError: d.compiler_error, runMs: res.elapsed, results: [], isRunOnly: true, engine: res.compiler };
      }
      const killed = d.signal === "SIGKILL" || d.signal === "SIGXCPU";
      const ok = !killed && String(d.status) === "0";
      return {
        ok,
        verdict: killed ? "Time Limit Exceeded" : (ok ? "Custom Run OK" : "Runtime Error"),
        runMs: res.elapsed,
        isRunOnly: true,
        engine: res.compiler,
        customResult: { stdout: d.program_output || "", stderr: d.program_error || "", durationMs: res.elapsed }
      };
    }

    const cases = isRun ? prob.tests.filter(t => !t.hidden) : prob.tests;
    const token = randomToken();

    // Case 2: Java Method Harness
    if (prob.judgeType !== "java-program") {
      const progSrc = buildMethodProg(cases, token);
      const res = await postWandboxJava(progSrc, { codes });
      if (res.networkError) {
        return {
          ok: false,
          verdict: res.timedOut ? "Time Limit Exceeded" : "Server Offline",
          error: res.timedOut ? "Quá thời gian thực thi (Time Limit Exceeded)." : `Không kết nối được Cloud Sandbox (Wandbox): ${res.error}. Hãy thử lại hoặc chạy start-studio.bat trên máy cá nhân.`,
          results: []
        };
      }
      const d = res.data || {};
      if (d.compiler_error && d.compiler_error.trim()) {
        return { ok: false, verdict: "Compilation Error", compileError: d.compiler_error, runMs: res.elapsed, results: [], isRunOnly: isRun, engine: res.compiler };
      }
      if (d.signal === "SIGKILL" || d.signal === "SIGXCPU") {
        return { ok: false, verdict: "Time Limit Exceeded", error: "Chương trình vượt giới hạn thời gian trên Cloud Sandbox (vòng lặp vô hạn hoặc chạy quá chậm).", runMs: res.elapsed, results: [], isRunOnly: isRun, engine: res.compiler };
      }

      const rawLines = String(d.program_output || "").split(/\r?\n/);
      const parsed = new Map();
      let oleIdx = -1;
      let tleIdx = -1;
      for (const ln of rawLines) {
        if (!ln.startsWith(token + "|")) continue;
        const rest = ln.slice(token.length + 1);
        if (rest.startsWith("OLE|")) { oleIdx = Number(rest.slice(4)); break; }
        if (rest.startsWith("TLE|")) { tleIdx = Number(rest.slice(4)); break; }
        try {
          const obj = JSON.parse(rest);
          parsed.set(obj.i, obj);
        } catch {}
      }

      if (oleIdx >= 0) {
        return { ok: false, verdict: "Output Limit Exceeded", error: `Test #${oleIdx + 1} in vượt quá 48 KB ra stdout.`, runMs: res.elapsed, results: [], isRunOnly: isRun, engine: res.compiler };
      }
      if (tleIdx >= 0) {
        return { ok: false, verdict: "Time Limit Exceeded", error: `Test #${tleIdx + 1} vượt quá 3.500 ms (kiểm tra vòng lặp vô hạn hoặc deadlock).`, runMs: res.elapsed, results: [], isRunOnly: isRun, engine: res.compiler };
      }
      if (parsed.size === 0) {
        return {
          ok: false,
          verdict: "Runtime Error",
          error: (d.program_error || "JVM thoát bất thường (ví dụ gọi System.exit hoặc StackOverflowError).").slice(0, 1500),
          runMs: res.elapsed,
          results: [],
          isRunOnly: isRun,
          engine: res.compiler
        };
      }

      const results = [];
      let passedCount = 0;
      let hasRE = false;
      for (let i = 0; i < cases.length; i++) {
        const tc = cases[i];
        const row = parsed.get(i);
        const passed = Boolean(row?.passed);
        if (passed) passedCount++;
        if (row?.status === "RE") hasRE = true;
        results.push({
          index: i + 1,
          label: tc.hidden ? `Test ẩn #${i + 1}` : tc.label,
          category: tc.category,
          hidden: tc.hidden,
          passed,
          status: row ? row.status : "RE",
          durationMs: row?.ms ?? 0,
          input: tc.hidden ? null : tc.input,
          expected: tc.hidden ? null : (row?.expected || tc.expectedDesc || ""),
          actual: tc.hidden ? (passed ? "Đạt" : (row?.status === "RE" ? "Runtime Error (test ẩn)" : "Sai kết quả test ẩn")) : (row?.actual || (passed ? "Khớp" : row?.detail || "Lỗi thực thi")),
          detail: tc.hidden ? (passed ? "" : (row?.status === "RE" ? "Ngoại lệ khi chạy test ẩn" : "Không khớp test ẩn")) : (row?.detail || ""),
          stdout: tc.hidden ? "" : (row?.stdout || "")
        });
      }
      const allPassed = passedCount === cases.length;
      const verdict = allPassed ? (isRun ? "Sample Passed" : "Accepted") : (hasRE ? "Runtime Error" : "Wrong Answer");
      return {
        ok: allPassed,
        verdict,
        passedCount,
        total: cases.length,
        runMs: res.elapsed,
        isRunOnly: isRun,
        engine: `Cloud OpenJDK 22 (${res.compiler})`,
        results
      };
    }

    // Case 3: Java Full Program batch stdin/stdout
    const progSrc = buildProgramBatchProg(mainCls, cases, token);
    const res = await postWandboxJava(progSrc, { codes });
    if (res.networkError) {
      return {
        ok: false,
        verdict: res.timedOut ? "Time Limit Exceeded" : "Server Offline",
        error: res.timedOut ? "Quá thời gian thực thi." : `Không kết nối được Cloud Sandbox (Wandbox): ${res.error}.`,
        results: []
      };
    }
    const d = res.data || {};
    if (d.compiler_error && d.compiler_error.trim()) {
      return { ok: false, verdict: "Compilation Error", compileError: d.compiler_error, runMs: res.elapsed, results: [], isRunOnly: isRun, engine: res.compiler };
    }
    if (d.signal === "SIGKILL" || d.signal === "SIGXCPU") {
      return { ok: false, verdict: "Time Limit Exceeded", error: "Chương trình vượt giới hạn thời gian trên Cloud Sandbox.", runMs: res.elapsed, results: [], isRunOnly: isRun, engine: res.compiler };
    }

    const rawLines = String(d.program_output || "").split(/\r?\n/);
    const parsed = new Map();
    let oleIdx = -1;
    let tleIdx = -1;
    for (const ln of rawLines) {
      if (!ln.startsWith(token + "|")) continue;
      const rest = ln.slice(token.length + 1);
      if (rest.startsWith("OLE|")) { oleIdx = Number(rest.slice(4)); break; }
      if (rest.startsWith("TLE|")) { tleIdx = Number(rest.slice(4)); break; }
      try {
        const obj = JSON.parse(rest);
        parsed.set(obj.i, obj);
      } catch {}
    }
    if (oleIdx >= 0) return { ok: false, verdict: "Output Limit Exceeded", error: `Test #${oleIdx + 1} in vượt quá 48 KB ra stdout.`, runMs: res.elapsed, results: [], isRunOnly: isRun };
    if (tleIdx >= 0) return { ok: false, verdict: "Time Limit Exceeded", error: `Test #${tleIdx + 1} vượt quá 3.500 ms.`, runMs: res.elapsed, results: [], isRunOnly: isRun };

    const results = [];
    let passedCount = 0;
    let hasRE = false;
    for (let i = 0; i < cases.length; i++) {
      const tc = cases[i];
      const row = parsed.get(i);
      const err = row?.err || "";
      const actual = normOut(row?.out || "");
      const expected = normOut(tc.expected || "");
      const passed = Boolean(row) && !err && actual === expected;
      if (passed) passedCount++;
      if (!row || err) hasRE = true;
      results.push({
        index: i + 1,
        label: tc.hidden ? `Test ẩn #${i + 1}` : tc.label,
        category: tc.category,
        hidden: tc.hidden,
        passed,
        status: passed ? "PASS" : (err ? "RE" : "WA"),
        durationMs: row?.ms ?? 0,
        input: tc.hidden ? null : tc.input,
        expected: tc.hidden ? null : expected,
        actual: tc.hidden ? (passed ? "Đạt" : (err ? "Runtime Error (test ẩn)" : "Sai kết quả test ẩn")) : (err ? `RE: ${err}` : actual),
        detail: tc.hidden ? "" : err
      });
    }
    const allPassed = passedCount === cases.length;
    const verdict = allPassed ? (isRun ? "Sample Passed" : "Accepted") : (hasRE ? "Runtime Error" : "Wrong Answer");
    return {
      ok: allPassed,
      verdict,
      passedCount,
      total: cases.length,
      runMs: res.elapsed,
      isRunOnly: isRun,
      engine: `Cloud OpenJDK 22 (${res.compiler})`,
      results
    };
  }

  async function getGuidedSolutionCloud(problemId, mode = "guided") {
    const m = String(mode || "guided").toLowerCase();
    if (m === "mastery" || m === "defense") {
      return { ok: false, error: "Chế độ Mastery và Defense không cho phép xem lời giải mẫu." };
    }
    try {
      const bank = await loadCloudBank();
      const p = bank[problemId];
      if (!p) return { ok: false, error: "Không tìm thấy bài tập." };
      return { ok: true, id: p.id, referenceCode: p.referenceCode, stepExplanation: p.stepExplanation || [] };
    } catch {
      return { ok: false, error: "Không tải được lời giải tham khảo." };
    }
  }

  // General Cloud IDE runner for Java / Python / C++ (used in Monaco IDE & 6 legacy DSA challenges on GitHub Pages)
  async function runCodeCloud(language, code, stdin = "") {
    const lang = String(language || "").toLowerCase();
    if (lang === "java") {
      const origCls = detectJavaClassName(code, "Main");
      const uf = prepareWandboxUserFile(code, origCls, true);
      const wrapper = `public class prog { public static void main(String[] a) throws Exception { ${uf.cls}.__userMain8Sys(a); } }`;
      const res = await postWandboxJava(wrapper, { codes: [{ file: uf.file, code: uf.code }], stdin });
      if (res.networkError) return { ok: false, exitCode: -1, stdout: "", stderr: res.error, durationMs: res.elapsed };
      const d = res.data || {};
      const stderr = [d.compiler_error, d.program_error].filter(Boolean).join("\n");
      return { ok: !d.compiler_error && String(d.status) === "0", exitCode: Number(d.status ?? 1), stdout: d.program_output || "", stderr, durationMs: res.elapsed };
    }
    if (lang === "python") {
      const res = await postWandbox(PY_COMPILER, code, { stdin });
      if (res.networkError) return { ok: false, exitCode: -1, stdout: "", stderr: res.error, durationMs: res.elapsed };
      const d = res.data || {};
      return { ok: String(d.status) === "0", exitCode: Number(d.status ?? 1), stdout: d.program_output || "", stderr: d.program_error || d.compiler_error || "", durationMs: res.elapsed };
    }
    if (lang === "cpp") {
      const res = await postWandbox(CPP_COMPILER, code, { stdin });
      if (res.networkError) return { ok: false, exitCode: -1, stdout: "", stderr: res.error, durationMs: res.elapsed };
      const d = res.data || {};
      const stderr = [d.compiler_error, d.program_error].filter(Boolean).join("\n");
      return { ok: !d.compiler_error && String(d.status) === "0", exitCode: Number(d.status ?? 1), stdout: d.program_output || "", stderr, durationMs: res.elapsed };
    }
    return { ok: false, exitCode: -1, stdout: "", stderr: `Ngôn ngữ ${lang.toUpperCase()} cần chạy Local Sandbox Server (start-studio.bat).`, durationMs: 0 };
  }

  return {
    evaluateSprintProblemCloud,
    getGuidedSolutionCloud,
    runCodeCloud
  };
})();
