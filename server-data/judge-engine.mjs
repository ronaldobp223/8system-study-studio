import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { spawn } from "node:child_process";

const EXEC_TIMEOUT_MS = 5000;
const COMPILE_TIMEOUT_MS = 12000;
const MAX_OUTPUT_BYTES = 64 * 1024;
const MAX_CONCURRENT = 4;

// Locate compilers safely without leaking secrets into sandboxed child env
function buildSandboxPath() {
  const cur = process.env.PATH || "";
  if (process.platform === "win32" && fs.existsSync("C:\\msys64\\ucrt64\\bin") && !cur.startsWith("C:\\msys64\\ucrt64\\bin")) {
    return `C:\\msys64\\ucrt64\\bin;${cur}`;
  }
  return cur;
}
export const SANDBOX_PATH = buildSandboxPath();

// Concurrency semaphore to prevent resource exhaustion under simultaneous submissions
class Semaphore {
  constructor(max) { this.max = max; this.active = 0; this.queue = []; }
  async acquire() {
    if (this.active < this.max) { this.active++; return; }
    await new Promise(resolve => this.queue.push(resolve));
    this.active++;
  }
  release() {
    this.active = Math.max(0, this.active - 1);
    const next = this.queue.shift();
    if (next) next();
  }
}
const execSem = new Semaphore(MAX_CONCURRENT);

function killTree(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === "win32") {
      spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true });
    } else {
      child.kill("SIGKILL");
    }
  } catch {}
}

export function runProc(cmd, args, { cwd, stdin = "", timeoutMs = EXEC_TIMEOUT_MS, maxOutput = MAX_OUTPUT_BYTES } = {}) {
  return new Promise((resolve) => {
    const start = performance.now();
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let outputExceeded = false;
    let settled = false;

    const child = spawn(cmd, args, {
      cwd,
      windowsHide: true,
      env: {
        PATH: SANDBOX_PATH,
        SYSTEMROOT: process.env.SYSTEMROOT || "",
        TEMP: cwd,
        TMP: cwd,
        PYTHONIOENCODING: "utf-8"
      }
    });

    const finish = (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const durationMs = Math.round(performance.now() - start);
      resolve({
        ok: code === 0 && !timedOut && !outputExceeded,
        exitCode: code ?? -1,
        stdout,
        stderr,
        durationMs,
        timedOut,
        outputExceeded
      });
    };

    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child);
    }, timeoutMs);

    const onChunk = (which, buf) => {
      const s = buf.toString("utf8");
      if (which === "out") {
        if (Buffer.byteLength(stdout, "utf8") + Buffer.byteLength(s, "utf8") > maxOutput) {
          outputExceeded = true;
          stdout += s.slice(0, Math.max(0, maxOutput - stdout.length));
          killTree(child);
          return;
        }
        stdout += s;
      } else {
        if (Buffer.byteLength(stderr, "utf8") + Buffer.byteLength(s, "utf8") > maxOutput) {
          outputExceeded = true;
          stderr += s.slice(0, Math.max(0, maxOutput - stderr.length));
          killTree(child);
          return;
        }
        stderr += s;
      }
    };

    child.stdout.on("data", d => onChunk("out", d));
    child.stderr.on("data", d => onChunk("err", d));
    child.on("error", err => { stderr = err.message; finish(-1); });
    child.on("close", code => finish(code));

    try {
      if (stdin) child.stdin.write(stdin);
      child.stdin.end();
    } catch {}
  });
}

function normOut(s) {
  return String(s ?? "").replace(/\r\n/g, "\n").trim().split("\n").map(l => l.trimEnd()).join("\n");
}

function detectJavaClassName(code, fallback = "Solution") {
  const m = String(code || "").match(/public\s+(?:final\s+|abstract\s+)?(?:class|record|interface|enum)\s+([A-Za-z_][A-Za-z0-9_]*)/);
  return m ? m[1] : fallback;
}

// Build isolated Java Method Harness source with cryptographic verdict sentinel + captured user stdout
function buildJavaHarnessSource(problem, token, onlyPublic) {
  const cases = onlyPublic ? problem.tests.filter(t => !t.hidden) : problem.tests;
  const caseMethods = cases.map((tc, idx) => `
    private static void __case_${idx}() throws Exception {
        ${tc.javaCheck}
    }`).join("\n");
  const caseSwitch = cases.map((tc, idx) => `
      case ${idx}: {
        __expectedDesc = ${JSON.stringify(tc.hidden ? "" : (tc.expectedDesc || ""))};
        __case_${idx}();
        break;
      }`).join("\n");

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

public class __Harness8Sys {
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

    public static void main(String[] args) throws Exception {
        int __total = ${cases.length};
        for (int __i = 0; __i < __total; __i++) {
            ByteArrayOutputStream cap = new ByteArrayOutputStream();
            PrintStream capPs = new PrintStream(cap, true, StandardCharsets.UTF_8);
            System.setOut(capPs);
            long __t0 = System.nanoTime();
            boolean __passed = false;
            String __status = "PASS";
            String __detail = "";
            String __exp = "";
            String __act = "";
            String __expectedDesc = "";
            try {
                switch (__i) {
                    ${caseSwitch}
                }
                __passed = true;
            } catch (__Fail f) {
                __status = "WA";
                __detail = f.getMessage();
                __exp = f.exp;
                __act = f.act;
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
                System.exit(2);
            }
            if (uOut.length() > 1200) uOut = uOut.substring(0, 1200) + "...";
            ORIG_OUT.println(TOK + "|{\\"i\\":" + __i
                + ",\\"passed\\":" + __passed
                + ",\\"status\\":\\"" + __status + "\\""
                + ",\\"ms\\":" + __ms
                + ",\\"detail\\":\\"" + esc(__detail) + "\\""
                + ",\\"expected\\":\\"" + esc(__exp.isEmpty() ? __expectedDesc : __exp) + "\\""
                + ",\\"actual\\":\\"" + esc(__act) + "\\""
                + ",\\"stdout\\":\\"" + esc(uOut) + "\\"}");
            ORIG_OUT.flush();
        }
    }
}
`;
}

// Run or Submit a Defense Sprint problem (supports BOTH java-method harness & java-program stdin/stdout)
export async function evaluateSprintProblem(problem, code, { mode = "submit", customInput = null } = {}) {
  if (!problem) return { ok: false, verdict: "Internal Error", error: "Không tìm thấy bài tập." };
  if (typeof code !== "string" || !code.trim()) {
    return { ok: false, verdict: "Compilation Error", compileError: "Mã nguồn đang trống.", results: [] };
  }
  if (Buffer.byteLength(code, "utf8") > 128 * 1024) {
    return { ok: false, verdict: "Compilation Error", compileError: "Mã nguồn vượt quá giới hạn 128 KB.", results: [] };
  }

  await execSem.acquire();
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "8sys-sprint-"));
  try {
    const onlyPublic = mode === "run";
    const kind = problem.judgeType || "java-method";

    // Write optional support classes (e.g. AuctionException / model records)
    if (problem.supportCode) {
      const supName = detectJavaClassName(problem.supportCode, "Support");
      await fsp.writeFile(path.join(tmpDir, `${supName}.java`), problem.supportCode, "utf8");
    }

    if (kind === "java-program") {
      const clsName = detectJavaClassName(code, "Main");
      const srcFile = path.join(tmpDir, `${clsName}.java`);
      await fsp.writeFile(srcFile, code, "utf8");
      const javaFiles = (await fsp.readdir(tmpDir)).filter(f => f.endsWith(".java"));
      const comp = await runProc("javac", ["-encoding", "UTF-8", ...javaFiles], { cwd: tmpDir, timeoutMs: COMPILE_TIMEOUT_MS });
      if (!comp.ok) {
        return {
          ok: false, verdict: comp.timedOut ? "Time Limit Exceeded" : "Compilation Error",
          compileMs: comp.durationMs, compileError: comp.stderr || comp.stdout, results: []
        };
      }

      // Custom input run mode
      if (onlyPublic && customInput !== null && customInput !== undefined) {
        const r = await runProc("java", ["-Xmx128m", "-XX:ActiveProcessorCount=1", "-Dfile.encoding=UTF-8", "-cp", tmpDir, clsName], {
          cwd: tmpDir, stdin: String(customInput), timeoutMs: EXEC_TIMEOUT_MS
        });
        const v = r.timedOut ? "Time Limit Exceeded" : r.outputExceeded ? "Output Limit Exceeded" : (r.ok ? "Custom Run OK" : "Runtime Error");
        return {
          ok: r.ok, verdict: v, compileMs: comp.durationMs, runMs: r.durationMs,
          customResult: { input: String(customInput), stdout: r.stdout, stderr: r.stderr, exitCode: r.exitCode, durationMs: r.durationMs },
          results: []
        };
      }

      const selectedTests = onlyPublic ? problem.tests.filter(t => !t.hidden) : problem.tests;
      const results = [];
      let totalRunMs = 0;
      let overallVerdict = "Accepted";

      for (let i = 0; i < selectedTests.length; i++) {
        const tc = selectedTests[i];
        const r = await runProc("java", ["-Xmx128m", "-XX:ActiveProcessorCount=1", "-Dfile.encoding=UTF-8", "-cp", tmpDir, clsName], {
          cwd: tmpDir, stdin: tc.input || "", timeoutMs: tc.timeoutMs || EXEC_TIMEOUT_MS
        });
        totalRunMs += r.durationMs;
        let tcStatus = "PASS";
        let passed = false;
        if (r.timedOut) { tcStatus = "TLE"; if (overallVerdict === "Accepted") overallVerdict = "Time Limit Exceeded"; }
        else if (r.outputExceeded) { tcStatus = "OLE"; if (overallVerdict === "Accepted") overallVerdict = "Output Limit Exceeded"; }
        else if (!r.ok) { tcStatus = "RE"; if (overallVerdict === "Accepted") overallVerdict = "Runtime Error"; }
        else {
          passed = normOut(r.stdout) === normOut(tc.expected);
          if (!passed) { tcStatus = "WA"; if (overallVerdict === "Accepted") overallVerdict = "Wrong Answer"; }
        }
        // Strictly mask hidden test details
        results.push({
          index: i + 1,
          label: tc.hidden ? `Test ẩn #${i + 1}` : (tc.label || `Sample #${i + 1}`),
          hidden: Boolean(tc.hidden),
          passed,
          status: tcStatus,
          durationMs: r.durationMs,
          input: tc.hidden ? null : (tc.input || ""),
          expected: tc.hidden ? null : normOut(tc.expected),
          actual: tc.hidden ? (passed ? "Khớp" : (tcStatus === "WA" ? "Không khớp kết quả ẩn" : tcStatus)) : (r.ok ? normOut(r.stdout) : (r.stderr || r.stdout || tcStatus)),
          stderr: tc.hidden ? "" : (r.stderr || "")
        });
      }
      const passedCount = results.filter(x => x.passed).length;
      if (onlyPublic && overallVerdict === "Accepted") overallVerdict = "Sample Passed";
      return {
        ok: passedCount === results.length,
        verdict: overallVerdict,
        compileMs: comp.durationMs,
        runMs: totalRunMs,
        passedCount,
        total: results.length,
        results
      };
    }

    // Java Method / Class Harness mode
    const expectedCls = problem.className || "Solution";
    const srcFile = path.join(tmpDir, `${expectedCls}.java`);
    await fsp.writeFile(srcFile, code, "utf8");

    const token = "__8SYS_" + crypto.randomBytes(6).toString("hex") + "__";
    const harnessSrc = buildJavaHarnessSource(problem, token, onlyPublic);
    await fsp.writeFile(path.join(tmpDir, "__Harness8Sys.java"), harnessSrc, "utf8");

    const javaFiles = (await fsp.readdir(tmpDir)).filter(f => f.endsWith(".java"));
    const comp = await runProc("javac", ["-encoding", "UTF-8", ...javaFiles], { cwd: tmpDir, timeoutMs: COMPILE_TIMEOUT_MS });
    if (!comp.ok) {
      return {
        ok: false,
        verdict: comp.timedOut ? "Time Limit Exceeded" : "Compilation Error",
        compileMs: comp.durationMs,
        compileError: comp.stderr || comp.stdout,
        results: []
      };
    }

    const run = await runProc("java", ["-Xmx128m", "-XX:ActiveProcessorCount=1", "-Dfile.encoding=UTF-8", "-cp", tmpDir, "__Harness8Sys"], {
      cwd: tmpDir,
      timeoutMs: problem.timeoutMs || EXEC_TIMEOUT_MS,
      maxOutput: 256 * 1024
    });

    if (run.timedOut) {
      return {
        ok: false, verdict: "Time Limit Exceeded", compileMs: comp.durationMs, runMs: run.durationMs,
        error: `Vượt quá giới hạn thời gian (${problem.timeoutMs || EXEC_TIMEOUT_MS} ms). Kiểm tra vòng lặp vô hạn hoặc deadlock.`,
        results: []
      };
    }
    if (run.outputExceeded || run.stdout.includes(`${token}|OLE|`)) {
      return {
        ok: false, verdict: "Output Limit Exceeded", compileMs: comp.durationMs, runMs: run.durationMs,
        error: "Chương trình in quá giới hạn đầu ra cho phép (Output Limit Exceeded).",
        results: []
      };
    }

    const selectedTests = onlyPublic ? problem.tests.filter(t => !t.hidden) : problem.tests;
    const parsedByIndex = new Map();
    for (const line of run.stdout.split(/\r?\n/)) {
      if (!line.startsWith(token + "|")) continue;
      const payload = line.slice(token.length + 1);
      try {
        const obj = JSON.parse(payload);
        parsedByIndex.set(obj.i, obj);
      } catch {}
    }

    if (parsedByIndex.size === 0) {
      return {
        ok: false,
        verdict: "Runtime Error",
        compileMs: comp.durationMs,
        runMs: run.durationMs,
        error: run.stderr || "JVM thoát bất thường trước khi hoàn tất kiểm thử (ví dụ System.exit).",
        results: []
      };
    }

    const results = [];
    let overallVerdict = "Accepted";
    for (let i = 0; i < selectedTests.length; i++) {
      const tc = selectedTests[i];
      const r = parsedByIndex.get(i);
      if (!r) {
        if (overallVerdict === "Accepted") overallVerdict = "Runtime Error";
        results.push({
          index: i + 1, label: tc.hidden ? `Test ẩn #${i + 1}` : (tc.label || `Sample #${i + 1}`),
          hidden: Boolean(tc.hidden), passed: false, status: "RE", durationMs: 0,
          expected: null, actual: "Không hoàn tất (tiến trình dừng sớm)", stdout: ""
        });
        continue;
      }
      if (!r.passed) {
        if (r.status === "RE" && overallVerdict === "Accepted") overallVerdict = "Runtime Error";
        else if (overallVerdict === "Accepted") overallVerdict = "Wrong Answer";
      }
      results.push({
        index: i + 1,
        label: tc.hidden ? `Test ẩn #${i + 1}` : (tc.label || `Sample #${i + 1}`),
        category: tc.category || "standard",
        hidden: Boolean(tc.hidden),
        passed: Boolean(r.passed),
        status: r.status,
        durationMs: r.ms || 0,
        input: tc.hidden ? null : (tc.inputDesc || ""),
        expected: tc.hidden ? null : (r.expected || tc.expectedDesc || ""),
        actual: tc.hidden ? (r.passed ? "Đạt" : (r.status === "RE" ? "Runtime Error trên test ẩn" : "Sai kết quả trên test ẩn")) : (r.actual || (r.passed ? "Đạt" : r.detail)),
        detail: tc.hidden ? "" : (r.detail || ""),
        stdout: tc.hidden ? "" : (r.stdout || "")
      });
    }

    const passedCount = results.filter(x => x.passed).length;
    if (onlyPublic && overallVerdict === "Accepted") overallVerdict = "Sample Passed";
    return {
      ok: passedCount === results.length,
      verdict: overallVerdict,
      compileMs: comp.durationMs,
      runMs: run.durationMs,
      passedCount,
      total: results.length,
      results
    };
  } catch (err) {
    return { ok: false, verdict: "Internal Error", error: err.message, results: [] };
  } finally {
    execSem.release();
    await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
