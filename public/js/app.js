// Main Application Shell, Router, Monaco Loader, Theme/Sidebar Controls & AI Mentor Drawer
window.StudioApp = (() => {
  const $ = s => document.querySelector(s);
  const workspace = $("#workspace");
  const shell = $("#shell");
  const sidebar = $("#sidebar");
  const mentorDrawer = $("#mentorDrawer");
  const cmdBackdrop = $("#cmdBackdrop");

  let activeCleanup = null;
  let activeMonaco = null;
  let monacoReadyPromise = null;
  let mentorContext = { mode: "explain", language: "java", code: "", error: "", context: "" };
  let mentorHistory = [];

  // Toast helper
  window.StudioToast = (msg) => {
    const stack = $("#toastStack");
    if (!stack) return;
    while (stack.children.length >= 2) stack.firstElementChild.remove();
    const div = document.createElement("div");
    div.className = "toast";
    div.textContent = msg;
    stack.appendChild(div);
    setTimeout(() => div.remove(), 2800);
  };

  // Refresh Lucide icons cleanly
  function refreshIcons() {
    try { window.lucide?.createIcons(); } catch {}
  }

  // Lazy-load Monaco Editor once (graceful fallback if offline)
  function ensureMonaco() {
    if (window.monaco) return Promise.resolve(window.monaco);
    if (monacoReadyPromise) return monacoReadyPromise;
    monacoReadyPromise = new Promise((resolve) => {
      if (!navigator.onLine) return resolve(null);
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs/loader.js";
      s.async = true;
      const timeout = setTimeout(() => resolve(null), 5000);
      s.onload = () => {
        try {
          window.require.config({ paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs" } });
          window.require(["vs/editor/editor.main"], () => {
            clearTimeout(timeout);
            resolve(window.monaco || null);
          }, () => { clearTimeout(timeout); resolve(null); });
        } catch { clearTimeout(timeout); resolve(null); }
      };
      s.onerror = () => { clearTimeout(timeout); resolve(null); };
      document.head.appendChild(s);
    });
    return monacoReadyPromise;
  }

  const monacoLang = l => ({ java: "java", python: "python", cpp: "cpp", javascript: "javascript", sql: "sql" }[l] || "plaintext");

  // Mount Monaco Editor (starts immediately with crisp fallback textarea, seamlessly upgrades to Monaco when ready)
  function mountEditor(container, { language, value, onChange }) {
    let curVal = value || "";
    let curLang = language || "java";
    let disposed = false;
    let instance = null;

    const ta = document.createElement("textarea");
    ta.className = "fallback-editor";
    ta.spellcheck = false;
    ta.value = curVal;
    ta.addEventListener("input", () => { curVal = ta.value; onChange?.(curVal); });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const s = ta.selectionStart, end = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + "    " + ta.value.slice(end);
        ta.selectionStart = ta.selectionEnd = s + 4;
        curVal = ta.value;
        onChange?.(curVal);
      }
    });
    container.innerHTML = "";
    container.appendChild(ta);

    ensureMonaco().then((monaco) => {
      if (!monaco || disposed || !container.isConnected) return;
      const theme = document.documentElement.dataset.theme === "light" ? "vs" : "vs-dark";
      container.innerHTML = "";
      instance = monaco.editor.create(container, {
        value: curVal,
        language: monacoLang(curLang),
        theme,
        fontFamily: "'JetBrains Mono', Consolas, monospace",
        fontSize: 13.5,
        minimap: { enabled: false },
        automaticLayout: true,
        scrollBeyondLastLine: false,
        padding: { top: 12, bottom: 12 },
        tabSize: 4
      });
      activeMonaco = instance;
      instance.onDidChangeModelContent(() => {
        curVal = instance.getValue();
        onChange?.(curVal);
      });
    });

    return {
      getValue: () => (instance ? instance.getValue() : curVal),
      setValue: (v) => {
        curVal = v;
        if (instance) instance.setValue(v);
        else ta.value = v;
      },
      setLanguage: (l) => {
        curLang = l;
        if (instance && window.monaco) {
          window.monaco.editor.setModelLanguage(instance.getModel(), monacoLang(l));
        }
      },
      dispose: () => {
        disposed = true;
        if (instance) {
          if (activeMonaco === instance) activeMonaco = null;
          instance.dispose();
          instance = null;
        }
      }
    };
  }

  function layoutEditor() {
    try { activeMonaco?.layout(); } catch {}
  }

  // Navigation Definition (covers all 13 screens + Slides)
  function buildSidebar() {
    const st = StudioState.get();
    const lv = StudioState.levelInfo();
    const weakCount = StudioState.getWeakAnalysis().weakQuestions.length;
    const focus = st.profile.focusPart || "p3";
    const curHash = (location.hash.slice(1) || "dashboard").split("/")[0];

    const sections = [
      {
        title: "Không gian học tập",
        items: [
          { id: "dashboard", icon: "layout-dashboard", label: "Dashboard" },
          { id: "languages", icon: "layers", label: "Ngôn ngữ & Chuyên đề" },
          { id: "roadmap", icon: "git-fork", label: "Lộ trình tương tác" },
          { id: "lesson", icon: "book-open", label: "Bài học thực hành" }
        ]
      },
      {
        title: "Thực hành & Công cụ",
        items: [
          { id: "ide", icon: "code-2", label: "Monaco IDE" },
          { id: "challenges", icon: "flame", label: "Defense Sprint · 100", pill: (() => { const m = StudioState.getMemberSprintMetrics(StudioState.activeMemberKey()); return `${m.acceptedMandatory}/${m.mandatoryTotal}`; })(), pillCls: "ok" },
          { id: "visualizer", icon: "cpu", label: "Mô phỏng Stack/Heap" },
          { id: "quiz", icon: "check-square", label: "Trắc nghiệm & Thi thử" }
        ]
      },
      {
        title: "Dự án BTL 8SYSTEM · Nhóm 8",
        items: [
          { id: "project", sub: focus, icon: "shield", label: `BTL của bạn (${focus.toUpperCase()})` },
          { id: "project", sub: "overview", icon: "folder-git-2", label: "Dự án 8SYSTEM (P1–P4)" },
          { id: "project", sub: "ext", icon: "rocket", label: "Phần mở rộng (Tân)" },
          { id: "slides", icon: "presentation", label: "Slide thuyết trình (17)" }
        ]
      },
      {
        title: "Cá nhân hóa",
        items: [
          { id: "mentor", icon: "sparkles", label: "AI Mentor" },
          { id: "notes", icon: "notebook-pen", label: "Sổ tay & Lưu bài", pill: st.notes.length ? String(st.notes.length) : "" },
          { id: "stats", icon: "bar-chart-3", label: "Thống kê & Huy hiệu" },
          { id: "review", icon: "zap", label: "Ôn tập kiến thức yếu", pill: weakCount ? String(weakCount) : "", pillCls: weakCount ? "warn" : "" }
        ]
      }
    ];

    const fullHash = location.hash.slice(1) || "dashboard";
    $("#sidebarNav").innerHTML = sections.map(sec => `
      <div class="nav-section">
        <div class="nav-section-title">${sec.title}</div>
        ${sec.items.map(it => {
          const target = it.sub ? `${it.id}/${it.sub}` : it.id;
          const isActive = it.sub ? fullHash === target : curHash === it.id;
          return `<button class="nav-item ${isActive ? "active" : ""}" data-go="#${target}" title="${it.label}">
            <i data-lucide="${it.icon}"></i>
            <span class="nav-label">${it.label}</span>
            ${it.pill ? `<span class="nav-pill ${it.pillCls || ""}">${it.pill}</span>` : ""}
          </button>`;
        }).join("")}
      </div>`).join("");

    $("#sidebarXp").innerHTML = `
      <div class="xp-row"><strong>Lv.${lv.level} · ${st.profile.short}</strong><span>${lv.xp} XP</span></div>
      <div class="xp-bar"><i style="width:${lv.pct}%"></i></div>`;

    document.querySelectorAll("[data-go]").forEach(btn => btn.onclick = () => {
      location.hash = btn.dataset.go;
      sidebar.classList.remove("mobile-open");
    });
    refreshIcons();
  }

  function buildUserSelect() {
    const sel = $("#userSelect");
    const profiles = StudioState.profiles();
    const cur = StudioState.activeId();
    sel.innerHTML = profiles.map(p => `<option value="${p.id}" ${p.id === cur ? "selected" : ""}>${p.short} (${p.role})</option>`).join("")
      + `<option value="__new__">+ Tạo hồ sơ mới…</option>`;
  }

  function updateRuntimeUi() {
    const r = StudioRunner.state;
    const dot = $("#runtimeDot");
    const txt = $("#runtimeTxt");
    const aiBadge = $("#mentorStatusBadge");
    if (r.online) {
      const cnt = Object.values(r.runtimes).filter(v => v.available).length;
      dot.classList.add("live");
      txt.textContent = `Sandbox: ${cnt} runtimes`;
      $("#runtimePill").title = Object.entries(r.runtimes).filter(([, v]) => v.available).map(([k, v]) => `${k}: ${v.version}`).join(" · ");
    } else if (r.cloudJudge) {
      dot.classList.add("live");
      txt.textContent = "Cloud Judge (JDK 22)";
      $("#runtimePill").title = "Chấm Java/Python/C++ thật qua Cloud OpenJDK 22 Sandbox (Wandbox) + JS Web Worker — chạy ngay trên trình duyệt không cần cài đặt!";
    } else if (r.staticHost) {
      dot.classList.add("live");
      txt.textContent = "Web Ôn Tập (Tĩnh)";
      $("#runtimePill").title = "Bản Web công khai (GitHub Pages): xem 100 đề, 100 vấn đáp, 60 tệp Source, 17 Slide & lưu trình duyệt. Chạy start-studio.bat trên máy cá nhân để chấm Java thật.";
    } else {
      dot.classList.remove("live");
      txt.textContent = "JS Sandbox (Offline)";
    }
    if (aiBadge) {
      aiBadge.className = "badge " + (r.ai.configured ? "ok" : "warn");
      aiBadge.textContent = r.ai.configured ? r.ai.provider : "Chưa cấu hình key";
    }
  }

  // Router
  const TITLES = {
    dashboard: "Dashboard học tập",
    languages: "Ngôn ngữ & Chuyên đề",
    roadmap: "Lộ trình kiến thức tương tác",
    lesson: "Bài học lý thuyết & thực hành",
    ide: "Monaco IDE",
    challenges: "8SYSTEM Defense Sprint · 100 bài & Chấm Java thật",
    visualizer: "Mô phỏng Stack, Heap & Reference",
    quiz: "Trắc nghiệm cân độ dài & Thi thử",
    project: "Dự án thực tế 8SYSTEM · Nhóm 8",
    slides: "Slide thuyết trình Nhóm 8 (17 trang)",
    mentor: "AI Mentor",
    notes: "Sổ tay kiến thức & Bài đã lưu",
    stats: "Thống kê, XP & Huy hiệu",
    review: "Ôn tập thông minh kiến thức yếu"
  };
  const FULL_BLEED = new Set(["lesson", "ide", "challenges", "slides"]);

  function route() {
    if (activeCleanup) { try { activeCleanup(); } catch {} activeCleanup = null; }
    const raw = location.hash.slice(1) || "dashboard";
    const slashIdx = raw.indexOf("/");
    const page = slashIdx >= 0 ? raw.slice(0, slashIdx) : raw;
    const arg = slashIdx >= 0 ? raw.slice(slashIdx + 1) : "";
    const fn = StudioViews[page] || StudioViews.dashboard;
    const key = StudioViews[page] ? page : "dashboard";

    workspace.classList.toggle("no-pad", FULL_BLEED.has(key));
    $("#topbarTitle").textContent = TITLES[key] || "8SYSTEM Studio";
    workspace.innerHTML = "";
    const maybeCleanup = fn(workspace, arg);
    if (typeof maybeCleanup === "function") activeCleanup = maybeCleanup;
    workspace.scrollTop = 0;
    buildSidebar();
    refreshIcons();
  }

  // AI Mentor Drawer
  function renderMentorMsgs() {
    const box = $("#mentorMsgs");
    if (!mentorHistory.length) {
      const cfg = StudioRunner.state.ai.configured;
      box.innerHTML = `<div class="msg ai">${cfg
        ? `AI Mentor đã kết nối (${StudioRunner.state.ai.provider}). Chọn chế độ ở trên hoặc nhập câu hỏi về code bạn đang viết.`
        : `AI Mentor chưa cấu hình API key trên máy chủ.\n\nĐể kích hoạt thật (không lộ key ra frontend):\n1. Tạo tệp .env từ .env.example trong D:\\01.LTNC\\8System-Study-Studio\\\n2. Thêm GEMINI_API_KEY=... hoặc OPENAI_API_KEY=...\n3. Chạy start-studio.bat (node server.mjs).`}</div>`;
      return;
    }
    box.innerHTML = mentorHistory.map(m => `<div class="msg ${m.role}">${m.text.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))}</div>`).join("");
    box.scrollTop = box.scrollHeight;
  }

  function openMentorWith(ctx = {}) {
    mentorContext = { ...mentorContext, ...ctx };
    mentorDrawer.classList.add("open");
    renderMentorMsgs();
    $("#mentorInput").focus();
  }

  async function sendMentor(text) {
    mentorHistory.push({ role: "user", text });
    renderMentorMsgs();
    const res = await StudioRunner.askMentor({ ...mentorContext, message: text });
    mentorHistory.push({ role: "ai", text: res.reply || ("⚠ " + (res.error || "Không có phản hồi.")) });
    renderMentorMsgs();
  }

  // Command Palette
  function buildCmdItems() {
    const items = [
      { label: "Dashboard tiến độ", cat: "Màn hình", go: "#dashboard" },
      { label: "Danh sách ngôn ngữ lập trình", cat: "Màn hình", go: "#languages" },
      { label: "Lộ trình tương tác CS Core", cat: "Lộ trình", go: "#roadmap/cs" },
      { label: "Lộ trình bảo vệ BTL 8SYSTEM", cat: "Lộ trình", go: "#roadmap/btl" },
      { label: "Monaco IDE đa ngôn ngữ", cat: "Công cụ", go: "#ide" },
      { label: "Mô phỏng Stack, Heap & Reference", cat: "Công cụ", go: "#visualizer" },
      { label: "Trắc nghiệm khó (4 đáp án cân độ dài)", cat: "Kiểm tra", go: "#quiz/practice" },
      { label: "Thi thử tính giờ (12 câu · 10 phút)", cat: "Kiểm tra", go: "#quiz/exam" },
      { label: "Giả lập thầy hỏi vấn đáp 60s", cat: "Bảo vệ", go: "#quiz/oral" },
      { label: "Slide thuyết trình Nhóm 8 (17 trang)", cat: "Slide", go: "#slides/1" },
      { label: "Ôn tập thông minh kiến thức yếu", cat: "Ôn tập", go: "#review" },
      { label: "Sổ tay kiến thức & Bài đã lưu", cat: "Cá nhân", go: "#notes" },
      { label: "Thống kê XP, Streak & Huy hiệu", cat: "Cá nhân", go: "#stats" },
      { label: "8SYSTEM Defense Sprint — Dashboard 7 ngày", cat: "Defense Sprint", go: "#challenges/dashboard" },
      { label: "Thư viện 100 bài tập & Coverage Matrix", cat: "Defense Sprint", go: "#challenges/library" },
      { label: "Source Code Explorer (8SYSTEM thật)", cat: "Defense Sprint", go: "#challenges/source" },
      { label: "Algorithm Visualizer 8SYSTEM (Flowchart + State)", cat: "Defense Sprint", go: "#challenges/viz" },
      { label: "8 Đề thi thực hành Defense Exam", cat: "Defense Sprint", go: "#challenges/exam" },
      { label: "Weakness Review & 100 câu Vấn đáp", cat: "Defense Sprint", go: "#challenges/weakness" },
      { label: "6 bài DSA đa ngôn ngữ gốc", cat: "Thuật toán", go: "#challenges/legacy/proxy-auction" },
      { label: "P1 · Tuấn (JavaFX Client · Slide 6–7)", cat: "BTL Nhóm 8", go: "#project/p1" },
      { label: "P2 · Long (OOP & PBKDF2 · Slide 8–9)", cat: "BTL Nhóm 8", go: "#project/p2" },
      { label: "P3 · Tân (AuctionManager & Proxy · Slide 10–12)", cat: "BTL Nhóm 8", go: "#project/p3" },
      { label: "P4 · Tú (TCP Socket, SQLite & CI · Slide 13–15)", cat: "BTL Nhóm 8", go: "#project/p4" },
      { label: "+ Mở rộng · Tân (Pinggy, OTP, PKCE, Admin · Slide 16–17)", cat: "BTL Nhóm 8", go: "#project/ext" }
    ];
    STUDIO_DATA.LESSONS.forEach(l => items.push({ label: l.title, cat: "Bài học", go: `#lesson/${l.id}` }));
    (window.SPRINT_DATA?.problems || []).forEach(p => items.push({ label: `${p.id} · ${p.title}`, cat: `Sprint ${p.priority} · ${p.relatedClass}`, go: `#challenges/code/${p.id}` }));
    STUDIO_DATA.CHALLENGES.forEach(c => items.push({ label: c.title, cat: `DSA gốc · ${c.difficulty}`, go: `#challenges/legacy/${c.id}` }));
    return items;
  }

  function openCmd() {
    cmdBackdrop.classList.add("open");
    const inp = $("#cmdInput");
    inp.value = "";
    const all = buildCmdItems();
    const renderList = () => {
      const q = inp.value.toLowerCase();
      const hits = all.filter(x => (x.label + " " + x.cat).toLowerCase().includes(q)).slice(0, 14);
      $("#cmdList").innerHTML = hits.map(x => `<button class="cmd-row" data-cmdgo="${x.go}"><span>${x.label}</span><span class="badge">${x.cat}</span></button>`).join("");
      $("#cmdList").querySelectorAll("[data-cmdgo]").forEach(b => b.onclick = () => { cmdBackdrop.classList.remove("open"); location.hash = b.dataset.cmdgo; });
    };
    inp.oninput = renderList;
    renderList();
    inp.focus();
  }

  // Theme Control
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    localStorage.setItem("studio:theme", t);
    $("#themeBtn").innerHTML = `<i data-lucide="${t === "light" ? "moon" : "sun"}"></i>`;
    if (window.monaco) window.monaco.editor.setTheme(t === "light" ? "vs" : "vs-dark");
    refreshIcons();
  }

  // Init
  async function init() {
    $("#brandLogo").src = STUDIO_ASSETS.logo;
    applyTheme(localStorage.getItem("studio:theme") || "dark");
    if (localStorage.getItem("studio:sidebarCollapsed") === "1") shell.classList.add("collapsed");

    buildUserSelect();
    $("#userSelect").onchange = (e) => {
      if (e.target.value === "__new__") {
        const name = prompt("Nhập tên hồ sơ người học mới:");
        if (name && name.trim()) StudioState.addProfile(name);
        buildUserSelect();
      } else {
        StudioState.switchUser(e.target.value);
      }
      route();
    };

    $("#collapseBtn").onclick = () => {
      shell.classList.toggle("collapsed");
      localStorage.setItem("studio:sidebarCollapsed", shell.classList.contains("collapsed") ? "1" : "0");
      setTimeout(layoutEditor, 230);
    };
    $("#mobileMenuBtn").onclick = () => sidebar.classList.toggle("mobile-open");
    $("#themeBtn").onclick = () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
    $("#openSlidesBtn").onclick = () => {
      const focus = StudioState.get().profile.focusPart || "overview";
      location.hash = `#slides/${BTL_SLIDE_MAP[focus]?.slide || 1}`;
    };
    $("#cmdBtn").onclick = openCmd;
    cmdBackdrop.onclick = (e) => { if (e.target === cmdBackdrop) cmdBackdrop.classList.remove("open"); };
    $("#lightbox").onclick = () => $("#lightbox").classList.remove("open");

    $("#mentorToggleBtn").onclick = () => {
      if (document.querySelector(".mode-pill[data-wmode='defense'].active")) {
        window.StudioToast?.("AI Mentor bị khóa trong Chế độ Defense Mode!");
        return;
      }
      mentorDrawer.classList.toggle("open");
      renderMentorMsgs();
    };
    $("#mentorCloseBtn").onclick = () => mentorDrawer.classList.remove("open");
    document.querySelectorAll("[data-mentor-mode]").forEach(b => b.onclick = () => {
      mentorContext.mode = b.dataset.mentorMode;
      const prompts = {
        explain: "Hãy giải thích rõ cơ chế hoạt động của đoạn code hiện tại.",
        hint: "Cho tôi gợi ý tư duy từng bước (chưa cần viết ngay lời giải đầy đủ).",
        review: "Soát các lỗi biên tiềm ẩn và phân tích độ phức tạp Big-O của code này.",
        defense: "Đóng vai giảng viên LTNC hỏi tôi 1 câu phản biện khó về phần này."
      };
      sendMentor(prompts[mentorContext.mode]);
    });
    $("#mentorForm").onsubmit = (e) => {
      e.preventDefault();
      const inp = $("#mentorInput");
      const v = inp.value.trim();
      if (!v) return;
      inp.value = "";
      sendMentor(v);
    };

    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmd(); }
      else if (e.key === "Escape") { cmdBackdrop.classList.remove("open"); $("#lightbox").classList.remove("open"); sidebar.classList.remove("mobile-open"); }
    });

    StudioState.subscribe(() => { buildSidebar(); });
    window.addEventListener("hashchange", route);

    route();
    await StudioRunner.probe();
    updateRuntimeUi();
    await StudioState.syncFromServer();
    if (["languages", "mentor", "dashboard"].includes((location.hash.slice(1) || "dashboard").split("/")[0])) route();
  }

  document.addEventListener("DOMContentLoaded", init);
  return {
    mountEditor,
    layoutEditor,
    openMentorWith,
    openLightbox: (src) => { $("#lightboxImg").src = src; $("#lightbox").classList.add("open"); }
  };
})();
