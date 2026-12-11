// Unified Code Runner, Defense Sprint Java Judge Client, Python Tracer, Source Explorer & AI Mentor Client
window.StudioRunner = (() => {
  const state = {
    online: false,
    apiBase: null,
    runtimes: {
      javascript: { available: true, version: "Browser Web Worker (JS)" },
      python: { available: false, version: null },
      java: { available: false, version: null },
      cpp: { available: false, version: null },
      sql: { available: false, version: null }
    },
    ai: { configured: false, provider: null, model: null },
    slidesAvailable: true,
    sourceExplorerAvailable: Boolean(window.SOURCE_SNAPSHOT?.files?.length),
    staticHost: location.protocol === "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1",
    cloudJudge: false,
    sprintBank: { loaded: false, problems: 0, tests: 0 }
  };

  if (state.staticHost && window.CloudJavaJudge) {
    state.cloudJudge = true;
    state.runtimes.java = { available: true, version: "Cloud OpenJDK 22 (Wandbox)" };
    state.runtimes.python = { available: true, version: "Cloud Python 3.13 (Wandbox)" };
    state.runtimes.cpp = { available: true, version: "Cloud GCC 13.2 (Wandbox)" };
  }

  async function probe() {
    const isRemoteHttps = location.protocol === "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1";
    state.staticHost = isRemoteHttps;
    if (isRemoteHttps) {
      state.online = false;
      state.apiBase = null;
      state.slidesAvailable = true;
      state.sourceExplorerAvailable = Boolean(window.SOURCE_SNAPSHOT?.files?.length);
      state.cloudJudge = Boolean(window.CloudJavaJudge);
      if (state.cloudJudge) {
        state.runtimes.java = { available: true, version: "Cloud OpenJDK 22 (Wandbox)" };
        state.runtimes.python = { available: true, version: "Cloud Python 3.13 (Wandbox)" };
        state.runtimes.cpp = { available: true, version: "Cloud GCC 13.2 (Wandbox)" };
      }
      return state;
    }

    const candidates = [];
    if (location.protocol.startsWith("http")) candidates.push(location.origin);
    if (!candidates.includes("http://127.0.0.1:4173")) candidates.push("http://127.0.0.1:4173");

    for (const base of candidates) {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 1400);
        const resp = await fetch(`${base}/api/health`, { signal: ctrl.signal });
        clearTimeout(t);
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok) {
            state.online = true;
            state.apiBase = base;
            state.runtimes = data.runtimes || state.runtimes;
            state.ai = data.ai || state.ai;
            state.slidesAvailable = Boolean(data.slidesAvailable);
            state.sourceExplorerAvailable = Boolean(data.sourceExplorerAvailable || window.SOURCE_SNAPSHOT?.files?.length);
            state.sprintBank = data.sprintBank || state.sprintBank;
            return state;
          }
        }
      } catch {}
    }
    state.online = false;
    state.apiBase = null;
    state.sourceExplorerAvailable = Boolean(window.SOURCE_SNAPSHOT?.files?.length);
    return state;
  }

  // Real sandboxed JS execution inside an isolated Web Worker with 3s timeout
  function runJsInWorker(code, stdin = "") {
    return new Promise((resolve) => {
      const start = performance.now();
      const workerCode = `
        const __stdin = ${JSON.stringify(String(stdin || ""))};
        const __out = [];
        const __fmt = a => typeof a === "object" && a !== null ? JSON.stringify(a) : String(a);
        console.log = (...args) => __out.push(args.map(__fmt).join(" "));
        console.error = (...args) => __out.push("[err] " + args.map(__fmt).join(" "));
        function require(name) {
          if (name === "fs") return { readFileSync: () => __stdin };
          throw new Error("Module '" + name + "' không khả dụng trong Browser Sandbox. Chạy server.mjs để dùng Node đầy đủ.");
        }
        (async () => {
          try {
            const fn = new Function("require", "console", ${JSON.stringify(code)});
            const res = fn(require, console);
            if (res && typeof res.then === "function") await res;
            await new Promise(r => setTimeout(r, 25));
            postMessage({ ok: true, stdout: __out.join("\\n"), stderr: "" });
          } catch (err) {
            postMessage({ ok: false, stdout: __out.join("\\n"), stderr: String(err && err.stack || err) });
          }
        })();
      `;
      const blob = new Blob([workerCode], { type: "application/javascript" });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      const timer = setTimeout(() => {
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve({ ok: false, exitCode: -1, stdout: "", stderr: "Time Limit Exceeded (3000 ms) trong Browser Worker.", durationMs: 3000, timedOut: true });
      }, 3000);
      worker.onmessage = (e) => {
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve({ ...e.data, exitCode: e.data.ok ? 0 : 1, durationMs: Math.round(performance.now() - start) });
      };
      worker.onerror = (e) => {
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve({ ok: false, exitCode: 1, stdout: "", stderr: e.message || "Worker Error", durationMs: Math.round(performance.now() - start) });
      };
    });
  }

  async function runCode(language, code, stdin = "") {
    if (state.online && state.apiBase) {
      const resp = await fetch(`${state.apiBase}/api/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code, stdin })
      });
      return await resp.json();
    }
    if (language === "javascript") return await runJsInWorker(code, stdin);
    if (state.cloudJudge && window.CloudJavaJudge && ["java", "python", "cpp"].includes(String(language).toLowerCase())) {
      return await window.CloudJavaJudge.runCodeCloud(language, code, stdin);
    }
    return {
      ok: false, exitCode: -1, stdout: "", durationMs: 0,
      stderr: `Ngôn ngữ ${language.toUpperCase()} cần Local Sandbox Server.\nChạy start-studio.bat (node server.mjs) rồi tải lại trang.`
    };
  }

  async function judgeCode(language, code, tests) {
    if (state.online && state.apiBase) {
      const resp = await fetch(`${state.apiBase}/api/judge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code, tests })
      });
      return await resp.json();
    }
    if (language === "javascript") {
      const norm = s => String(s || "").trim().replace(/\r\n/g, "\n");
      const results = [];
      for (let i = 0; i < tests.length; i++) {
        const tc = tests[i];
        const r = await runJsInWorker(code, tc.input || "");
        const actual = norm(r.stdout), expected = norm(tc.expected);
        results.push({
          index: i + 1, hidden: Boolean(tc.hidden), passed: r.ok && actual === expected,
          input: tc.hidden ? "(Test ẩn)" : (tc.input || ""),
          expected: tc.hidden ? "(Ẩn)" : expected,
          actual: tc.hidden ? (r.ok && actual === expected ? "Khớp" : "Không khớp test ẩn") : (r.ok ? actual : r.stderr),
          durationMs: r.durationMs
        });
      }
      const passedCount = results.filter(x => x.passed).length;
      return { ok: passedCount === results.length, passedCount, total: results.length, results };
    }
    if (state.cloudJudge && window.CloudJavaJudge && ["java", "python", "cpp"].includes(String(language).toLowerCase())) {
      const norm = s => String(s || "").trim().replace(/\r\n/g, "\n");
      const results = [];
      for (let i = 0; i < tests.length; i++) {
        const tc = tests[i];
        const r = await window.CloudJavaJudge.runCodeCloud(language, code, tc.input || "");
        const actual = norm(r.stdout), expected = norm(tc.expected);
        results.push({
          index: i + 1, hidden: Boolean(tc.hidden), passed: r.ok && actual === expected,
          input: tc.hidden ? "(Test ẩn)" : (tc.input || ""),
          expected: tc.hidden ? "(Ẩn)" : expected,
          actual: tc.hidden ? (r.ok && actual === expected ? "Khớp" : "Không khớp test ẩn") : (r.ok ? actual : r.stderr),
          durationMs: r.durationMs
        });
      }
      const passedCount = results.filter(x => x.passed).length;
      return { ok: passedCount === results.length, passedCount, total: results.length, results };
    }
    return {
      ok: false,
      error: `Chấm test case ${language.toUpperCase()} cần khởi động Local Sandbox Server (start-studio.bat).`
    };
  }

  // ==================== DEFENSE SPRINT REAL JAVA JUDGE CLIENT ====================
  async function sprintRun(problemId, code, customInput = null) {
    if (!state.online || !state.apiBase) {
      await probe();
    }
    if ((!state.online || !state.apiBase) && state.cloudJudge && window.CloudJavaJudge) {
      const res = await window.CloudJavaJudge.evaluateSprintProblemCloud(problemId, code, { mode: "run", customInput });
      return { ...res, problemId, isRunOnly: true };
    }
    if (!state.online || !state.apiBase) {
      return {
        ok: false,
        verdict: "Server Offline",
        error: "Không kết nối được máy chủ chấm Java cục bộ (start-studio.bat / node server.mjs). Ở chế độ offline bạn vẫn đọc được đề, bài giảng, mô phỏng và lưu bản nháp, nhưng không thể biên dịch & chạy Java thật.",
        results: []
      };
    }
    try {
      const resp = await fetch(`${state.apiBase}/api/sprint/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId, code, customInput })
      });
      return await resp.json();
    } catch {
      state.online = false;
      return { ok: false, verdict: "Server Offline", error: "Mất kết nối tới máy chủ chấm Java (server.mjs).", results: [] };
    }
  }

  async function sprintSubmit(problemId, code, { userId, mode = "practice", hintsUsed = 0, durationSec = 0 } = {}) {
    if (!state.online || !state.apiBase) {
      await probe();
    }
    if ((!state.online || !state.apiBase) && state.cloudJudge && window.CloudJavaJudge) {
      const res = await window.CloudJavaJudge.evaluateSprintProblemCloud(problemId, code, { mode: "submit" });
      return { ...res, problemId };
    }
    if (!state.online || !state.apiBase) {
      return {
        ok: false,
        verdict: "Server Offline",
        error: "Không thể nộp bài & chấm test ẩn khi máy chủ Java đang tắt (Server Offline). Hệ thống tuyệt đối không giả lập Accepted — hãy chạy start-studio.bat để chấm thật bằng javac/java.",
        results: []
      };
    }
    try {
      const resp = await fetch(`${state.apiBase}/api/sprint/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId, code, userId, mode, hintsUsed, durationSec })
      });
      return await resp.json();
    } catch {
      state.online = false;
      return { ok: false, verdict: "Server Offline", error: "Mất kết nối tới máy chủ chấm Java (server.mjs).", results: [] };
    }
  }

  async function sprintGetSolution(problemId, mode = "guided") {
    if ((!state.online || !state.apiBase) && state.cloudJudge && window.CloudJavaJudge) {
      return await window.CloudJavaJudge.getGuidedSolutionCloud(problemId, mode);
    }
    if (!state.online || !state.apiBase) {
      return { ok: false, error: "Cần bật Local Server (start-studio.bat) để tải lời giải tham khảo từ máy chủ." };
    }
    try {
      const resp = await fetch(`${state.apiBase}/api/sprint/solution/${encodeURIComponent(problemId)}?mode=${encodeURIComponent(mode)}`);
      return await resp.json();
    } catch {
      return { ok: false, error: "Không thể tải lời giải tham khảo." };
    }
  }

  async function sprintGetSubmissions(userId, problemId = "") {
    if (!state.online || !state.apiBase) return { ok: false, submissions: [] };
    try {
      const q = problemId ? `?problemId=${encodeURIComponent(problemId)}` : "";
      const resp = await fetch(`${state.apiBase}/api/sprint/submissions/${encodeURIComponent(userId)}${q}`);
      return await resp.json();
    } catch {
      return { ok: false, submissions: [] };
    }
  }

  async function sourceList() {
    if (state.online && state.apiBase) {
      try {
        const resp = await fetch(`${state.apiBase}/api/source/list`);
        const data = await resp.json();
        if (data?.ok && data.files?.length) return data;
      } catch {}
    }
    if (window.SOURCE_SNAPSHOT?.files?.length) {
      return { ok: true, repoAvailable: true, snapshot: true, files: window.SOURCE_SNAPSHOT.files };
    }
    return { ok: false, repoAvailable: false, files: [] };
  }

  async function sourceFile(filePath) {
    if (state.online && state.apiBase) {
      try {
        const resp = await fetch(`${state.apiBase}/api/source/file?path=${encodeURIComponent(filePath)}`);
        const data = await resp.json();
        if (data?.ok) return data;
      } catch {}
    }
    const snap = window.SOURCE_SNAPSHOT;
    if (snap && Object.prototype.hasOwnProperty.call(snap.contents || {}, filePath)) {
      const meta = (snap.files || []).find(f => f.path === filePath) || { path: filePath, name: filePath.split("/").pop(), ext: ".java", member: "tan", part: "8SYSTEM" };
      const content = snap.contents[filePath];
      return {
        ok: true, path: meta.path, name: meta.name, ext: meta.ext,
        member: meta.member, part: meta.part, snapshot: true,
        lines: content.split(/\r?\n/).length,
        content
      };
    }
    return { ok: false, error: "Cần chạy Local Server (start-studio.bat) để đọc tệp mã nguồn gốc 8SYSTEM trực tiếp từ ổ đĩa." };
  }

  async function tracePython(code) {
    if (!state.online || !state.apiBase) {
      return { ok: false, error: "Chế độ Trace Python trực tiếp cần chạy Local Sandbox Server (start-studio.bat)." };
    }
    const resp = await fetch(`${state.apiBase}/api/trace`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code })
    });
    return await resp.json();
  }

  async function askMentor(payload) {
    if (payload?.defenseMode) {
      return { blocked: true, error: "Chế độ Defense Mode khóa hoàn toàn AI Mentor để đảm bảo mô phỏng bảo vệ thực tế." };
    }
    if (!state.online || !state.apiBase) {
      const prob = payload?.problemId ? (window.SPRINT_DATA?.problems || []).find(p => p.id === payload.problemId) : null;
      if (prob) {
        const lvl = Math.max(1, Math.min(3, Number(payload.hintLevel) || 1));
        const hintsText = (prob.hints || []).slice(0, lvl).map((h, i) => `• Gợi ý cấp ${i + 1}: ${h}`).join("\n");
        const mistakes = (prob.commonMistakes || []).map(x => `• ${x}`).join("\n");
        const reply = `💡 Static Mentor (bản Web tĩnh — không dùng API key) cho ${prob.id} (${prob.relatedClass} · ${prob.relatedMethod}):\n\n`
          + `${hintsText}\n\n`
          + (prob.guided?.prereq ? `📌 Kiến thức nền: ${prob.guided.prereq}\n\n` : "")
          + (mistakes ? `⚠ Lỗi thường gặp:\n${mistakes}\n\n` : "")
          + (prob.followUp?.[0] ? `🎤 Câu hỏi giảng viên hay xoáy tiếp: ${prob.followUp[0]}` : "");
        return { configured: false, staticFallback: true, reply };
      }
      return {
        configured: false,
        staticFallback: true,
        reply: "Đang chạy trên bản Web công khai tĩnh (không để lộ API key ở frontend).\n\nBạn vẫn có đầy đủ:\n• Gợi ý 3 cấp + Guided Mode cho 100 bài tập\n• Đáp án 30s & 60s cho 100 câu vấn đáp\n• Source Code Explorer (60 tệp gốc 8SYSTEM)\n• 17 Slide thuyết trình & PDF lộ trình 4 người\n\nĐể bật AI Mentor trực tuyến và chấm Java thật (654 test cases), hãy clone repo và chạy start-studio.bat trên máy cá nhân."
      };
    }
    const resp = await fetch(`${state.apiBase}/api/mentor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return await resp.json();
  }

  function slideUrl(slideNum) {
    const hash = slideNum ? `#slide-${slideNum}` : "";
    if (state.online && state.apiBase && state.slidesAvailable) {
      return `${state.apiBase}/slides/slide-thuyet-trinh-nhom-8.html${hash}`;
    }
    return `slides/slide-thuyet-trinh-nhom-8.html${hash}`;
  }

  function slidePdfUrl() {
    if (state.online && state.apiBase && state.slidesAvailable) {
      return `${state.apiBase}/slides/slide-thuyet-trinh-nhom-8.pdf`;
    }
    return `slides/slide-thuyet-trinh-nhom-8.pdf`;
  }

  function roadmapPdfUrl() {
    return `docs/Lo-Trinh-On-Bao-Ve-7-Ngay-Nhom-8.pdf`;
  }

  function tuanTestPdfUrl() {
    return `docs/Tai-Lieu-Hoc-Phan-Test-Cho-Tuan.pdf`;
  }

  return {
    state,
    get apiBase() { return state.apiBase; },
    probe,
    runCode,
    judgeCode,
    sprintRun,
    sprintSubmit,
    sprintGetSolution,
    sprintGetSubmissions,
    sourceList,
    sourceFile,
    tracePython,
    askMentor,
    slideUrl,
    slidePdfUrl,
    roadmapPdfUrl,
    tuanTestPdfUrl
  };
})();
