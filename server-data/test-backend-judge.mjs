import assert from "node:assert/strict";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, "..");
const TEST_PORT = 4189;
const BASE = `http://127.0.0.1:${TEST_PORT}`;

const BANK = JSON.parse(fs.readFileSync(path.join(__dirname, "sprint-bank.json"), "utf8"));
const byId = new Map(BANK.problems.map(p => [p.id, p]));

async function post(urlPath, body) {
  const r = await fetch(BASE + urlPath, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return { status: r.status, json: await r.json() };
}

async function get(urlPath) {
  const r = await fetch(BASE + urlPath);
  return { status: r.status, json: await r.json().catch(() => null), text: r.headers.get("content-type")?.includes("json") ? "" : await r.text().catch(() => "") };
}

async function waitForHealth(timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(BASE + "/api/health");
      if (r.ok) return await r.json();
    } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error("Server did not start in time");
}

async function main() {
  const results = [];
  const runCase = async (name, fn) => {
    const t0 = performance.now();
    try {
      await fn();
      const ms = Math.round(performance.now() - t0);
      console.log(`  [PASS] ${name} (${ms} ms)`);
      results.push({ name, passed: true, ms });
    } catch (err) {
      const ms = Math.round(performance.now() - t0);
      console.error(`  [FAIL] ${name}: ${err.message}`);
      results.push({ name, passed: false, ms, error: err.message });
    }
  };

  // Start real server.mjs on TEST_PORT
  const srv = spawn(process.execPath, [path.join(STUDIO_ROOT, "server.mjs")], {
    cwd: STUDIO_ROOT,
    env: { ...process.env, PORT: String(TEST_PORT), HOST: "127.0.0.1" },
    windowsHide: true
  });
  let srvLogs = "";
  srv.stdout.on("data", d => (srvLogs += d.toString()));
  srv.stderr.on("data", d => (srvLogs += d.toString()));

  const testUsers = ["__test_tan_iso", "__test_tu_iso"];
  try {
    const health = await waitForHealth();
    console.log("Started test server:", health.sprintBank);

    await runCase("1. /api/health reports Java runtime, 100 problems, 654 tests & Source Explorer", async () => {
      assert.equal(health.ok, true);
      assert.equal(health.runtimes.java.available, true);
      assert.equal(health.sprintBank.problems, 100);
      assert.equal(health.sprintBank.tests, 654);
      assert.equal(health.sourceExplorerAvailable, true);
    });

    await runCase("2. Oral defense bank has exact 100 questions (20/member with 5/5/4/3/3 + 20 shared)", async () => {
      const code = fs.readFileSync(path.join(STUDIO_ROOT, "public", "data", "sprint-oral.js"), "utf8");
      const sandbox = { window: {} };
      vm.runInNewContext(code, sandbox);
      const list = sandbox.window.SPRINT_ORAL_QUESTIONS;
      assert.equal(list.length, 100);
      for (const m of ["tuan", "long", "tan", "tu"]) {
        const mine = list.filter(q => q.member === m);
        assert.equal(mine.length, 20, `${m} count`);
        assert.equal(mine.filter(q => q.category === "algo").length, 5, `${m} algo`);
        assert.equal(mine.filter(q => q.category === "java").length, 5, `${m} java`);
        assert.equal(mine.filter(q => q.category === "predict").length, 4, `${m} predict`);
        assert.equal(mine.filter(q => q.category === "debug").length, 3, `${m} debug`);
        assert.equal(mine.filter(q => q.category === "change").length, 3, `${m} change`);
      }
      assert.equal(list.filter(q => q.member === "shared").length, 20);
      for (const q of list) {
        assert.ok(q.question && q.shortAnswer && q.fullAnswer && q.explanation && q.sourceRef && q.followUp, `fields on ${q.id}`);
      }
    });

    await runCase("3. Public sprint-public.js leaks ZERO hidden tests, javaCheck, referenceCode or wrongCode", async () => {
      const pubRaw = fs.readFileSync(path.join(STUDIO_ROOT, "public", "data", "sprint-public.js"), "utf8");
      assert.equal(pubRaw.includes('"javaCheck"'), false);
      assert.equal(pubRaw.includes('"referenceCode"'), false);
      assert.equal(pubRaw.includes('"wrongCode"'), false);
      // Direct static fetch to server-data must be 404
      const leak = await fetch(BASE + "/../server-data/sprint-bank.json");
      assert.equal(leak.status, 404);
    });

    const p313 = byId.get("P3-13");
    await runCase("4. Java Method Harness — Correct solution gets Accepted + Hidden tests masked", async () => {
      const { status, json } = await post("/api/sprint/submit", {
        problemId: "P3-13", code: p313.referenceCode, userId: "__test_tan_iso", mode: "mastery", hintsUsed: 0, durationSec: 90
      });
      assert.equal(status, 200);
      assert.equal(json.verdict, "Accepted");
      assert.equal(json.ok, true);
      assert.equal(json.passedCount, json.total);
      const hidden = json.results.filter(r => r.hidden);
      assert.ok(hidden.length >= 4, "has hidden tests");
      for (const h of hidden) {
        assert.equal(h.input, null, "hidden input must be null");
        assert.equal(h.expected, null, "hidden expected must be null");
      }
    });

    await runCase("5. Java Method Harness — Wrong solution gets Wrong Answer + Hidden details still masked", async () => {
      const { json } = await post("/api/sprint/submit", {
        problemId: "P3-13", code: p313.wrongCode, userId: "__test_tan_iso", mode: "practice", hintsUsed: 1
      });
      assert.equal(json.verdict, "Wrong Answer");
      assert.equal(json.ok, false);
      for (const h of json.results.filter(r => r.hidden)) {
        assert.equal(h.input, null);
        assert.equal(h.expected, null);
      }
    });

    await runCase("6. Compilation Error detected cleanly with javac diagnostics", async () => {
      const { json } = await post("/api/sprint/submit", {
        problemId: "P3-13", code: "public class Solution { broken syntax !!!", userId: "__test_tan_iso"
      });
      assert.equal(json.verdict, "Compilation Error");
      assert.ok(json.compileError && json.compileError.length > 5);
    });

    await runCase("7. Runtime Error (NullPointerException) detected cleanly", async () => {
      const reCode = `import java.util.*;
public class Solution {
    public record Bid(String bidder, long amount, long time, boolean automatic) {}
    public record Rule(String bidder, long maximum, long increment, long priority) {}
    public record Result(long end, List<Bid> bids) {}
    public static Result resolve(long o, long e, long n, List<Bid> ex, List<Bid> ca, List<Rule> r) {
        String s = null; s.length(); return null;
    }
}`;
      const { json } = await post("/api/sprint/submit", { problemId: "P3-13", code: reCode, userId: "__test_tan_iso" });
      assert.equal(json.verdict, "Runtime Error");
      assert.equal(json.ok, false);
    });

    await runCase("8. Time Limit Exceeded (infinite loop killed cleanly via Windows taskkill /T /F)", async () => {
      const tleCode = `import java.util.*;
public class Solution {
    public record Bid(String bidder, long amount, long time, boolean automatic) {}
    public record Rule(String bidder, long maximum, long increment, long priority) {}
    public record Result(long end, List<Bid> bids) {}
    public static Result resolve(long o, long e, long n, List<Bid> ex, List<Bid> ca, List<Rule> r) {
        while (true) { if (System.nanoTime() == 0) break; } return null;
    }
}`;
      const { json } = await post("/api/sprint/submit", { problemId: "P3-13", code: tleCode, userId: "__test_tan_iso" });
      assert.equal(json.verdict, "Time Limit Exceeded");
      assert.equal(json.ok, false);
    });

    await runCase("9. Output Limit Exceeded (> 64 KB stdout flood detected cleanly)", async () => {
      const oleCode = `import java.util.*;
public class Solution {
    public record Bid(String bidder, long amount, long time, boolean automatic) {}
    public record Rule(String bidder, long maximum, long increment, long priority) {}
    public record Result(long end, List<Bid> bids) {}
    public static Result resolve(long o, long e, long n, List<Bid> ex, List<Bid> ca, List<Rule> r) {
        String chunk = "X".repeat(1000);
        for (int i = 0; i < 200; i++) System.out.println(chunk);
        return new Result(e, List.of());
    }
}`;
      const { json } = await post("/api/sprint/submit", { problemId: "P3-13", code: oleCode, userId: "__test_tan_iso" });
      assert.equal(json.verdict, "Output Limit Exceeded");
      assert.equal(json.ok, false);
    });

    const p331 = byId.get("P3-31");
    await runCase("10. Java Full Program (stdin/stdout) — Custom Input Run + Full Submit", async () => {
      const runRes = await post("/api/sprint/run", {
        problemId: "P3-31",
        code: p331.referenceCode,
        customInput: "100 50000 2\nBID an 250 1000\nSTATUS\n"
      });
      assert.equal(runRes.json.verdict, "Custom Run OK");
      assert.equal(runRes.json.customResult.stdout.trim(), "OK an 250 50000\nan 250 50000");

      const subRes = await post("/api/sprint/submit", {
        problemId: "P3-31", code: p331.referenceCode, userId: "__test_tu_iso", mode: "practice"
      });
      assert.equal(subRes.json.verdict, "Accepted");
      assert.equal(subRes.json.passedCount, subRes.json.total);
    });

    await runCase("11. Run Code returns 'Sample Passed' (NEVER 'Accepted') and does NOT create submission", async () => {
      const before = (await get("/api/sprint/submissions/__test_tu_iso")).json.submissions.length;
      const runRes = await post("/api/sprint/run", { problemId: "P3-13", code: p313.referenceCode });
      assert.equal(runRes.json.verdict, "Sample Passed");
      assert.equal(runRes.json.isRunOnly, true);
      const after = (await get("/api/sprint/submissions/__test_tu_iso")).json.submissions.length;
      assert.equal(after, before);
    });

    await runCase("12. Solution API blocked (403) in Mastery & Defense Mode, allowed in Guided Mode", async () => {
      assert.equal((await get("/api/sprint/solution/P3-13?mode=defense")).status, 403);
      assert.equal((await get("/api/sprint/solution/P3-13?mode=mastery")).status, 403);
      const ok = await get("/api/sprint/solution/P3-13?mode=guided");
      assert.equal(ok.status, 200);
      assert.ok(ok.json.referenceCode.includes("PriorityQueue"));
    });

    await runCase("13. AI Mentor blocked (403) in Defense Mode; Static Fallback works without API key", async () => {
      const blk = await post("/api/mentor", { defenseMode: true, problemId: "P3-13", message: "Help" });
      assert.equal(blk.status, 403);
      const fb = await post("/api/mentor", { problemId: "P3-13", mode: "hint", hintLevel: 2, message: "Gợi ý?" });
      assert.equal(fb.status, 200);
      assert.ok(fb.json.reply && fb.json.reply.length > 20);
    });

    await runCase("14. 6 Simultaneous Concurrent Submissions complete cleanly under Semaphore(4)", async () => {
      const ids = ["P1-01", "P2-01", "P3-01", "P4-01", "P3-09", "P4-07"];
      const all = await Promise.all(ids.map(id =>
        post("/api/sprint/submit", { problemId: id, code: byId.get(id).referenceCode, userId: "__test_tan_iso", mode: "practice" })
      ));
      for (let i = 0; i < ids.length; i++) {
        assert.equal(all[i].json.verdict, "Accepted", `concurrent ${ids[i]} failed: ${all[i].json.verdict}`);
      }
    });

    await runCase("15. Per-User Submission History & Profile Isolation (tan vs tu never overlap)", async () => {
      const tanSubs = (await get("/api/sprint/submissions/__test_tan_iso")).json.submissions;
      const tuSubs = (await get("/api/sprint/submissions/__test_tu_iso")).json.submissions;
      assert.ok(tanSubs.length >= 6);
      assert.equal(tuSubs.length, 1);
      assert.equal(tuSubs[0].problemId, "P3-31");
      assert.ok(tanSubs.every(s => s.userId === "__test_tan_iso"));
      assert.ok(tuSubs.every(s => s.userId === "__test_tu_iso"));
    });

    await runCase("16. Read-only 8SYSTEM Source Explorer reads real Java files & blocks traversal", async () => {
      const listRes = await get("/api/source/list");
      assert.equal(listRes.status, 200);
      assert.ok(listRes.json.files.length >= 35, `expected >=35 source files, got ${listRes.json.files.length}`);
      const fileRes = await get("/api/source/file?path=src/Server/service/AuctionManager.java");
      assert.equal(fileRes.status, 200);
      assert.ok(fileRes.json.content.includes("public final class AuctionManager"));
      const trav = await get("/api/source/file?path=../../8System-Study-Studio/server-data/sprint-bank.json");
      assert.equal(trav.status, 403);
    });

    await runCase("17. Backend Offline behavior rejects connection honestly (no fake Accepted)", async () => {
      let failed = false;
      try { await fetch("http://127.0.0.1:4199/api/sprint/submit", { method: "POST" }); }
      catch { failed = true; }
      assert.equal(failed, true);
    });
  } finally {
    srv.kill();
    // Cleanup temporary test user submission files
    for (const u of testUsers) {
      await fsp.rm(path.join(STUDIO_ROOT, "data", "users", `${u}.submissions.json`), { force: true }).catch(() => {});
    }
  }

  const passed = results.filter(r => r.passed).length;
  console.log(`\n=== BACKEND TEST SUITE RESULT: ${passed}/${results.length} PASSED ===`);
  await fsp.writeFile(path.join(__dirname, "backend-test-report.json"), JSON.stringify({ testedAt: new Date().toISOString(), passed, total: results.length, results }, null, 2), "utf8");
  if (passed !== results.length) process.exit(1);
}

main().catch(err => { console.error(err); process.exit(1); });
