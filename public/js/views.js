// All 13+ Screen Renderers, Resizable Split Panes, Stack/Heap SVG Visualizer & BTL Project Workspace
window.StudioViews = (() => {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function highlight(code) {
    const KW = "public|private|protected|static|final|class|record|interface|enum|extends|implements|return|new|if|else|for|while|try|catch|finally|throw|throws|var|void|long|int|boolean|synchronized|volatile|switch|case|yield|abstract|this|null|true|false|continue|import|SELECT|FROM|LEFT|JOIN|ON|GROUP|BY|ORDER|DESC|ASC|CREATE|TABLE|INSERT|INTO|VALUES|WHERE|PRIMARY|KEY|NOT|NULL|AS|COALESCE|SUM|def|in|and|or|not|print|const|let|function|async|await";
    const re = new RegExp(`(\\/\\*[\\s\\S]*?\\*\\/|(?<!:)\\/\\/[^\\n]*|^\\s*#[^\\n]*|--[^\\n]*)|(&quot;.*?&quot;|'[^'\\n]*')|(@\\w+)|\\b(${KW})\\b|\\b(\\d[\\d_]*)\\b`, "gm");
    return esc(code).replace(re, (m, c, s, a, k, n) =>
      c ? `<span class="cm">${c}</span>` : s ? `<span class="st">${s}</span>` : a ? `<span class="an">${a}</span>`
        : k ? `<span class="kw">${k}</span>` : `<span class="nu">${n}</span>`);
  }

  // Real draggable horizontal split pane helper
  function wireSplit(container, storageKey, defaultLeftPct = 46) {
    const left = container.querySelector(".split-left");
    const gutter = container.querySelector(".split-gutter");
    if (!left || !gutter) return;
    const saved = Number(localStorage.getItem("studio:split:" + storageKey));
    const initPct = saved >= 24 && saved <= 76 ? saved : defaultLeftPct;
    left.style.width = initPct + "%";
    left.style.flex = "none";
    const right = container.querySelector(".split-right");
    if (right) right.style.flex = "1";

    let dragging = false;
    gutter.addEventListener("mousedown", (e) => {
      dragging = true;
      gutter.classList.add("dragging");
      document.body.style.userSelect = "none";
      e.preventDefault();
    });
    const onMove = (e) => {
      if (!dragging) return;
      const rect = container.getBoundingClientRect();
      const pct = Math.max(24, Math.min(76, ((e.clientX - rect.left) / rect.width) * 100));
      left.style.width = pct.toFixed(1) + "%";
      localStorage.setItem("studio:split:" + storageKey, pct.toFixed(1));
      window.StudioApp?.layoutEditor?.();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      gutter.classList.remove("dragging");
      document.body.style.userSelect = "";
      window.StudioApp?.layoutEditor?.();
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }

  function renderHeatmap(activity) {
    const cells = [];
    const d = new Date();
    d.setDate(d.getDate() - 27);
    for (let i = 0; i < 28; i++) {
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const c = activity[k] || 0;
      const lvl = c === 0 ? 0 : c <= 2 ? 1 : c <= 5 ? 2 : c <= 10 ? 3 : 4;
      cells.push(`<div class="hm-cell" data-l="${lvl}" title="${k}: ${c} hoạt động"></div>`);
      d.setDate(d.getDate() + 1);
    }
    return `<div class="heatmap">${cells.join("")}</div>`;
  }

  // ==================== 1. DASHBOARD ====================
  function dashboard(el) {
    const st = StudioState.get();
    const lv = StudioState.levelInfo();
    const streak = StudioState.calcStreak();
    const weak = StudioState.getWeakAnalysis();
    const focusPart = BTL_PARTS.find(p => p.id === st.profile.focusPart) || BTL_PARTS[2];
    const focusDone = (st.btlChecklist[focusPart.id] || []).length;
    const focusPct = Math.round((focusDone / focusPart.checklist.length) * 100);
    const totalLessons = STUDIO_DATA.LESSONS.length;
    const totalCh = STUDIO_DATA.CHALLENGES.length;
    const weakCount = weak.weakQuestions.length;

    el.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>Xin chào, ${esc(st.profile.name)}</h1>
          <p>Hồ sơ đang mở: <strong>${esc(st.profile.role)}</strong> · Tiến độ, sổ tay, kết quả trắc nghiệm và mã nguồn được lưu tách biệt theo từng thành viên.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn primary" href="#project/${focusPart.id}"><i data-lucide="shield"></i> Vào phần BTL của bạn (${focusPart.short})</a>
          <a class="btn" href="#slides/${BTL_SLIDE_MAP[focusPart.id].slide}"><i data-lucide="presentation"></i> Mở Slide ${BTL_SLIDE_MAP[focusPart.id].slide}</a>
        </div>
      </div>

      <div class="grid g4" style="margin-bottom:18px;">
        <div class="panel">
          <div style="font-size:12.5px;color:var(--text-3);display:flex;justify-content:space-between;"><span>Cấp độ &amp; Kinh nghiệm</span><span class="badge primary">Lv.${lv.level}</span></div>
          <div style="font-size:28px;font-weight:800;color:var(--text-1);margin:6px 0 4px;">${lv.xp} <span style="font-size:14px;font-weight:600;color:var(--text-3);">XP</span></div>
          <div class="xp-bar"><i style="width:${lv.pct}%"></i></div>
          <div style="font-size:12px;color:var(--text-3);margin-top:6px;">Còn ${200 - lv.inLevel} XP để lên cấp ${lv.level + 1}</div>
        </div>
        <div class="panel">
          <div style="font-size:12.5px;color:var(--text-3);">Chuỗi ngày học thật</div>
          <div style="font-size:28px;font-weight:800;color:var(--amber);margin:6px 0 4px;">${streak} <span style="font-size:14px;font-weight:600;color:var(--text-3);">ngày</span></div>
          <div style="font-size:12.5px;color:var(--text-3);">${st.runs || 0} lần chạy code · ${st.achievements.length}/${STUDIO_DATA.ACHIEVEMENTS.length} huy hiệu</div>
        </div>
        <div class="panel">
          <div style="font-size:12.5px;color:var(--text-3);">Bài học &amp; Thuật toán</div>
          <div style="font-size:28px;font-weight:800;color:var(--emerald);margin:6px 0 4px;">${st.completedLessons.length}/${totalLessons} <span style="font-size:14px;color:var(--text-3);">bài</span></div>
          <div style="font-size:12.5px;color:var(--text-3);">${st.solvedChallenges.length}/${totalCh} thử thách vượt 100% test</div>
        </div>
        <div class="panel">
          <div style="font-size:12.5px;color:var(--text-3);">Sẵn sàng bảo vệ (${focusPart.short})</div>
          <div style="font-size:28px;font-weight:800;color:var(--cyan);margin:6px 0 4px;">${focusPct}%</div>
          <div class="xp-bar"><i style="width:${focusPct}%"></i></div>
          <div style="font-size:12px;color:var(--text-3);margin-top:6px;">${focusDone}/${focusPart.checklist.length} mục checklist hoàn thành</div>
        </div>
      </div>

      <div class="grid g-aside" style="margin-bottom:18px;">
        <div class="panel">
          <div class="sec-title">
            <span>Lối tắt học nhanh theo mục tiêu</span>
            <a href="#roadmap" style="font-size:13px;">Xem lộ trình đầy đủ</a>
          </div>
          <div class="grid g2">
            <a href="#project/${focusPart.id}" class="panel interactive" style="text-decoration:none;background:var(--surface-2);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="color:var(--text-1);">${esc(focusPart.title)}</strong>
                <span class="badge cyan">${focusPart.slides}</span>
              </div>
              <div style="font-size:13px;color:var(--text-3);">Kịch bản nói, code thật giải thích từng dòng, ưu điểm kỹ thuật và Q&amp;A bảo vệ.</div>
            </a>
            <a href="#project/ext" class="panel interactive" style="text-decoration:none;background:var(--surface-2);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="color:var(--text-1);">Phần mở rộng nâng cao (Tân)</strong>
                <span class="badge err">Slide 16–17</span>
              </div>
              <div style="font-size:13px;color:var(--text-3);">Pinggy TCP, Email OTP, Google OAuth PKCE, quyền Admin và đóng gói SHA-256.</div>
            </a>
            <a href="#challenges/dashboard" class="panel interactive" style="text-decoration:none;background:var(--surface-2);border-color:rgba(99,102,241,0.4);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="color:var(--text-1);">8SYSTEM Defense Sprint (7 ngày)</strong>
                <span class="badge err">100 bài · 19/12</span>
              </div>
              <div style="font-size:13px;color:var(--text-3);">Luyện Java thật bằng javac/java theo phần phụ trách, 8 đề thi thử &amp; 100 câu vấn đáp.</div>
            </a>
            <a href="#visualizer" class="panel interactive" style="text-decoration:none;background:var(--surface-2);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="color:var(--text-1);">Mô phỏng Stack, Heap &amp; Reference</strong>
                <span class="badge primary">Live Tracer</span>
              </div>
              <div style="font-size:13px;color:var(--text-3);">Chạy từng dòng xem khung Stack, đối tượng Heap và mũi tên tham chiếu thật.</div>
            </a>
          </div>
        </div>

        <div class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <div class="sec-title"><span>Nhịp độ học 28 ngày qua</span><span style="font-size:12px;color:var(--text-3);">Dữ liệu thực</span></div>
            ${renderHeatmap(st.activity)}
            <div style="font-size:12px;color:var(--text-3);margin-top:8px;">Mỗi lần chạy code, làm bài học, làm quiz hoặc tích checklist đều được ghi nhận vào lịch sử thực tế của riêng bạn.</div>
          </div>
          <div class="callout ${weakCount > 0 ? "warn" : "info"}" style="margin:0;">
            ${weakCount > 0
              ? `<strong>Phát hiện ${weakCount} câu hỏi còn yếu.</strong> Hệ thống đã gom sẵn bộ luyện tập mục tiêu — <a href="#review">mở Ôn tập thông minh</a>.`
              : `<strong>Chưa có điểm yếu ghi nhận.</strong> Hãy thử làm <a href="#quiz">Trắc nghiệm cân độ dài</a> để hệ thống đo chính xác độ thành thạo từng chủ đề.`}
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="sec-title">
          <span>Bảng phân công 4 thành viên Nhóm 8 &amp; liên kết Slide</span>
          <a href="#slides/1" class="btn sm"><i data-lucide="presentation"></i> Trình chiếu kèm kịch bản</a>
        </div>
        <table class="tbl">
          <thead><tr><th>Phần</th><th>Thành viên</th><th>MSSV</th><th>Nội dung phụ trách</th><th>Slide</th><th></th></tr></thead>
          <tbody>
            ${BTL_PARTS.map(p => `<tr>
              <td><span class="badge" style="color:${p.color}">${p.short}</span></td>
              <td><strong style="color:var(--text-1);">${esc(p.member)}</strong></td>
              <td class="mono">${p.mssv}</td>
              <td>${esc(p.title.split("·")[1])}</td>
              <td><a href="#slides/${BTL_SLIDE_MAP[p.id].slide}">${p.slides}</a></td>
              <td style="text-align:right;"><a class="btn sm" href="#project/${p.id}">Ôn phần này</a></td>
            </tr>`).join("")}
            <tr>
              <td><span class="badge err">+</span></td>
              <td><strong style="color:var(--text-1);">Nguyễn Ngọc Tân</strong></td>
              <td class="mono">25020798</td>
              <td>Phần mở rộng nâng cao (TCP Tunnel, OTP, OAuth PKCE, Admin, Đóng gói)</td>
              <td><a href="#slides/16">Slide 16 – 17</a></td>
              <td style="text-align:right;"><a class="btn sm" href="#project/ext">Ôn phần này</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>`;
  }

  // ==================== 2. LANGUAGES & TRACKS ====================
  function languages(el) {
    const st = StudioState.get();
    const rt = StudioRunner.state.runtimes;
    el.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>Ngôn ngữ lập trình &amp; Chuyên đề cốt lõi</h1>
          <p>Trạng thái trình biên dịch hiển thị trực tiếp từ máy chủ sandbox địa phương — không giả lập giả.</p>
        </div>
        <a class="btn primary" href="#ide"><i data-lucide="code-2"></i> Mở Monaco IDE</a>
      </div>
      <div class="grid g3">
        ${STUDIO_DATA.LANGUAGES.map(l => {
          const done = l.lessonIds.filter(id => st.completedLessons.includes(id)).length;
          const total = l.lessonIds.length;
          const pct = total ? Math.round((done / total) * 100) : 0;
          const rInfo = rt[l.id];
          const rtBadge = rInfo
            ? (rInfo.available ? `<span class="badge ok">Runtime: ${esc(rInfo.version)}</span>` : `<span class="badge warn">Cần Local Server</span>`)
            : `<span class="badge primary">${esc(l.tag)}</span>`;
          return `<div class="panel" style="display:flex;flex-direction:column;gap:11px;border-top:3px solid ${l.color};">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <div>
                <h3 style="font-size:16px;color:var(--text-1);">${esc(l.name)}</h3>
                <div style="font-size:12px;color:var(--text-3);">${esc(l.level)}</div>
              </div>
              ${rtBadge}
            </div>
            <p style="font-size:13.4px;color:var(--text-2);flex:1;">${esc(l.desc)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">${l.topics.map(t => `<span class="badge">${esc(t)}</span>`).join("")}</div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-3);margin-bottom:4px;">
                <span>Tiến độ bài học</span><span>${done}/${total} (${pct}%)</span>
              </div>
              <div class="xp-bar"><i style="width:${pct}%"></i></div>
            </div>
            <div style="display:flex;gap:8px;margin-top:2px;">
              <a class="btn sm primary" href="#lesson/${l.lessonIds[0]}">Học bài đầu tiên</a>
              ${["java", "python", "cpp", "javascript", "sql"].includes(l.id) ? `<a class="btn sm" href="#ide/${l.id}">Mở trong IDE</a>` : `<a class="btn sm" href="#roadmap">Xem lộ trình</a>`}
            </div>
          </div>`;
        }).join("")}
      </div>
    </div>`;
  }

  // ==================== 3. INTERACTIVE ROADMAP ====================
  function roadmap(el, sub) {
    let trackKey = sub === "btl" ? "btl" : "cs";
    let selectedId = null;

    function draw() {
      const rm = STUDIO_DATA.ROADMAPS[trackKey];
      const statuses = StudioState.get().roadmapStatus || {};
      const byId = Object.fromEntries(rm.nodes.map(n => [n.id, n]));
      if (!selectedId || !byId[selectedId]) selectedId = rm.nodes[0].id;
      const sel = byId[selectedId];
      const selSt = statuses[sel.id] || "todo";

      const stColor = s => s === "done" ? "#10B981" : s === "learning" ? "#F59E0B" : "#6366F1";
      const stLabel = s => s === "done" ? "Thành thạo" : s === "learning" ? "Đang học" : "Chưa học";

      const edges = [];
      for (const n of rm.nodes) {
        for (const dep of n.deps) {
          const from = byId[dep];
          if (!from) continue;
          const x1 = from.x + 210, y1 = from.y + 38;
          const x2 = n.x, y2 = n.y + 38;
          const mx = (x1 + x2) / 2;
          const active = (statuses[dep] === "done");
          edges.push(`<path d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" fill="none" stroke="${active ? "#10B981" : "rgba(148,163,184,0.32)"}" stroke-width="${active ? 2.4 : 1.7}" />`);
        }
      }

      const nodesSvg = rm.nodes.map(n => {
        const s = statuses[n.id] || "todo";
        const col = stColor(s);
        const isSel = n.id === selectedId;
        return `<g class="rm-node" data-nid="${n.id}" transform="translate(${n.x}, ${n.y})">
          <rect width="210" height="76" rx="11" fill="${isSel ? "rgba(99,102,241,0.22)" : "#151C2B"}" stroke="${isSel ? "#22D3EE" : col}" stroke-width="${isSel ? 2.4 : 1.5}" />
          <circle cx="16" cy="20" r="5" fill="${col}" />
          <text x="28" y="24" fill="#94A3B8" font-size="10.5" font-weight="600" font-family="Inter,sans-serif">${esc(n.cat)}</text>
          <text x="14" y="47" fill="#F8FAFC" font-size="13" font-weight="700" font-family="Inter,sans-serif">${esc(n.title)}</text>
          <text x="14" y="64" fill="${col}" font-size="11" font-weight="600" font-family="Inter,sans-serif">${stLabel(s)}</text>
        </g>`;
      }).join("");

      const svgH = trackKey === "cs" ? 415 : 295;
      el.innerHTML = `<div class="page">
        <div class="page-head">
          <div>
            <h1>${esc(rm.title)}</h1>
            <p>${esc(rm.desc)}</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn ${trackKey === "cs" ? "primary" : ""}" id="rmCsBtn">CS Core &amp; LTNC</button>
            <button class="btn ${trackKey === "btl" ? "primary" : ""}" id="rmBtlBtn">Bảo vệ BTL 8SYSTEM</button>
          </div>
        </div>

        <div class="roadmap-canvas" style="margin-bottom:16px;">
          <svg viewBox="0 0 1130 ${svgH}" width="100%" style="min-width:860px;display:block;">
            ${edges.join("")}
            ${nodesSvg}
          </svg>
        </div>

        <div class="panel" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
          <div style="flex:1;min-width:260px;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
              <span class="badge primary">${esc(sel.cat)}</span>
              <span class="badge ${selSt === "done" ? "ok" : selSt === "learning" ? "warn" : ""}">${stLabel(selSt)}</span>
              ${sel.deps.length ? `<span style="font-size:12px;color:var(--text-3);">Tiên quyết: ${sel.deps.map(d => esc(byId[d]?.title)).join(", ")}</span>` : ""}
            </div>
            <h3 style="font-size:17px;color:var(--text-1);margin-bottom:4px;">${esc(sel.title)}</h3>
            <p style="font-size:13.8px;color:var(--text-2);">${esc(sel.desc)}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn" id="rmToggleBtn">Đổi trạng thái → ${stLabel(selSt === "todo" ? "learning" : selSt === "learning" ? "done" : "todo")}</button>
            <a class="btn primary" href="${sel.link}">Mở nội dung học →</a>
          </div>
        </div>
      </div>`;

      el.querySelector("#rmCsBtn").onclick = () => { trackKey = "cs"; selectedId = null; draw(); };
      el.querySelector("#rmBtlBtn").onclick = () => { trackKey = "btl"; selectedId = null; draw(); };
      el.querySelectorAll(".rm-node").forEach(g => g.onclick = () => { selectedId = g.dataset.nid; draw(); });
      el.querySelector("#rmToggleBtn").onclick = () => { StudioState.cycleRoadmap(sel.id); draw(); };
    }
    draw();
  }

  // ==================== 4. INTERACTIVE LESSON (SPLIT PANE + MONACO) ====================
  function lesson(el, lessonId) {
    const lessons = STUDIO_DATA.LESSONS;
    const cur = lessons.find(l => l.id === lessonId) || lessons[0];
    const st = StudioState.get();
    const completed = st.completedLessons.includes(cur.id);
    const codeKey = "lesson:" + cur.id;
    const initialCode = StudioState.getSavedCode(codeKey, cur.starter);
    const route = `#lesson/${cur.id}`;

    el.innerHTML = `<div class="split-h" id="lessonSplit">
      <div class="split-pane split-left" style="background:var(--surface);">
        <div class="pane-bar" style="justify-content:space-between;">
          <select class="select" id="lessonPicker" style="max-width:290px;padding:4px 8px;font-size:12.8px;">
            ${lessons.map(l => `<option value="${l.id}" ${l.id === cur.id ? "selected" : ""}>${st.completedLessons.includes(l.id) ? "✓ " : ""}${esc(l.title)}</option>`).join("")}
          </select>
          <div style="display:flex;gap:6px;">
            <button class="btn sm" id="bmLessonBtn">${StudioState.isBookmarked(route) ? "Đã lưu ★" : "Lưu bài ☆"}</button>
          </div>
        </div>
        <div style="padding:20px 22px;overflow-y:auto;flex:1;">
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            <span class="badge primary">${esc(cur.track)}</span>
            <span class="badge">${cur.lang.toUpperCase()}</span>
            <span class="badge ok">+${cur.xp} XP</span>
            ${completed ? `<span class="badge ok">Đã hoàn thành</span>` : ""}
            ${cur.btlRef ? `<a class="badge cyan" href="${cur.btlRef.route}">${esc(cur.btlRef.label)}</a>` : ""}
          </div>
          <h2 style="font-size:21px;color:var(--text-1);margin-bottom:12px;">${esc(cur.title)}</h2>
          <div class="lesson-prose" style="display:grid;gap:10px;font-size:14px;color:var(--text-2);line-height:1.68;">
            ${cur.theory}
          </div>
          <div class="callout info" style="margin-top:16px;">
            <strong>Đầu ra kỳ vọng để hoàn thành bài học:</strong>
            <pre class="code" style="margin-top:6px;">${esc(cur.expectedOutput)}</pre>
          </div>
          <details style="margin-top:10px;">
            <summary style="cursor:pointer;color:var(--amber);font-size:13px;font-weight:600;">Xem gợi ý hướng dẫn</summary>
            <div class="callout warn" style="margin-top:6px;">${esc(cur.hint)}</div>
          </details>
        </div>
      </div>

      <div class="split-gutter"></div>

      <div class="split-pane split-right" style="background:var(--code-bg);">
        <div class="pane-bar" style="justify-content:space-between;">
          <span class="pane-bar-title"><i data-lucide="terminal"></i> Thực hành (${cur.lang.toUpperCase()})</span>
          <div style="display:flex;gap:6px;">
            <button class="btn sm" id="lessonResetBtn">Khôi phục</button>
            <button class="btn sm" id="lessonMentorBtn"><i data-lucide="sparkles"></i> Hỏi Mentor</button>
            <button class="btn sm emerald" id="lessonRunBtn"><i data-lucide="play"></i> Chạy &amp; Kiểm tra</button>
          </div>
        </div>
        <div class="editor-wrap" id="lessonEditor"></div>
        <div class="terminal" id="lessonTerm" style="height:185px;"><span class="dim">Nhấn "Chạy &amp; Kiểm tra" để thực thi code trong sandbox thật…</span></div>
      </div>
    </div>`;

    const cleanupSplit = wireSplit(el.querySelector("#lessonSplit"), "lesson", 45);
    const editorApi = window.StudioApp.mountEditor(el.querySelector("#lessonEditor"), {
      language: cur.lang,
      value: initialCode,
      onChange: (val) => StudioState.setSavedCode(codeKey, val)
    });

    el.querySelector("#lessonPicker").onchange = (e) => { location.hash = `#lesson/${e.target.value}`; };
    el.querySelector("#bmLessonBtn").onclick = () => {
      StudioState.toggleBookmark({ title: cur.title, route, kind: "Bài học" });
      el.querySelector("#bmLessonBtn").textContent = StudioState.isBookmarked(route) ? "Đã lưu ★" : "Lưu bài ☆";
    };
    el.querySelector("#lessonResetBtn").onclick = () => { editorApi.setValue(cur.starter); StudioState.setSavedCode(codeKey, cur.starter); };
    el.querySelector("#lessonMentorBtn").onclick = () => {
      window.StudioApp.openMentorWith({ mode: "explain", language: cur.lang, code: editorApi.getValue(), context: cur.title });
    };
    el.querySelector("#lessonRunBtn").onclick = async () => {
      const btn = el.querySelector("#lessonRunBtn");
      const term = el.querySelector("#lessonTerm");
      btn.disabled = true;
      term.innerHTML = `<span class="dim">Đang biên dịch &amp; thực thi ${cur.lang.toUpperCase()}…</span>`;
      const code = editorApi.getValue();
      const res = await StudioRunner.runCode(cur.lang, code);
      btn.disabled = false;
      StudioState.recordRun();
      const norm = s => String(s || "").trim().replace(/\r\n/g, "\n");
      const matched = res.ok && norm(res.stdout) === norm(cur.expectedOutput);
      term.innerHTML = (res.ok
        ? `<span class="ok">✔ Exit 0 · ${res.durationMs} ms</span>\n${esc(res.stdout)}`
        : `<span class="err">✖ Exit ${res.exitCode} · ${res.durationMs} ms</span>\n<span class="err">${esc(res.stderr || res.stdout)}</span>`)
        + (matched ? `\n\n<span class="ok">★ KHỚP ĐẦU RA KỲ VỌNG — Đã ghi nhận hoàn thành bài học!</span>` : res.ok ? `\n\n<span class="dim">Gợi ý: đầu ra chưa khớp tuyệt đối với mục tiêu bên trái.</span>` : "");
      if (matched) StudioState.recordLessonComplete(cur.id, cur.xp);
    };

    return () => { cleanupSplit?.(); editorApi.dispose(); };
  }

  // ==================== 5. MONACO IDE ====================
  function ide(el, initLang) {
    const TEMPLATES = {
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> bids = List.of(650_000, 850_000, 1_200_000);\n        System.out.println("Gia cao nhat: " + Collections.max(bids) + " VND");\n    }\n}`,
      python: `bids = [("alice", 850000), ("bob", 920000), ("tan", 1100000)]\nwinner, price = max(bids, key=lambda x: x[1])\nprint(f"Nguoi thang: {winner} - {price:,} VND")`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> a = {650, 850, 1200, 950};\n    cout << "Max bid: " << *max_element(a.begin(), a.end()) << "k\\n";\n    return 0;\n}`,
      javascript: `const bids = [650000, 850000, 1200000];\nconsole.log("Tong luot:", bids.length, "| Cao nhat:", Math.max(...bids));`,
      sql: `CREATE TABLE lot(id TEXT, name TEXT, price INTEGER);\nINSERT INTO lot VALUES ('L1','Fujifilm X-T30',8500000),('L2','Pho co sau mua',950000);\nSELECT name, price FROM lot ORDER BY price DESC;`
    };
    let lang = TEMPLATES[initLang] ? initLang : (localStorage.getItem("studio:ide:lang") || "java");

    el.innerHTML = `<div class="split-h" id="ideSplit">
      <div class="split-pane split-left" style="background:var(--code-bg);">
        <div class="pane-bar" style="justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="pane-bar-title"><i data-lucide="code-2"></i> IDE</span>
            <select class="select" id="ideLang" style="width:150px;padding:4px 8px;font-size:12.6px;">
              <option value="java" ${lang === "java" ? "selected" : ""}>Java 21/25</option>
              <option value="python" ${lang === "python" ? "selected" : ""}>Python 3</option>
              <option value="cpp" ${lang === "cpp" ? "selected" : ""}>C++17</option>
              <option value="javascript" ${lang === "javascript" ? "selected" : ""}>JavaScript</option>
              <option value="sql" ${lang === "sql" ? "selected" : ""}>SQL (SQLite3)</option>
            </select>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn sm" id="ideSaveNoteBtn"><i data-lucide="bookmark-plus"></i> Lưu sổ tay</button>
            <button class="btn sm" id="ideMentorBtn"><i data-lucide="sparkles"></i> Mentor</button>
            <button class="btn sm emerald" id="ideRunBtn"><i data-lucide="play"></i> Chạy code</button>
          </div>
        </div>
        <div class="editor-wrap" id="ideEditor"></div>
      </div>

      <div class="split-gutter"></div>

      <div class="split-pane split-right" style="background:var(--surface);">
        <div class="pane-bar"><span class="pane-bar-title"><i data-lucide="terminal"></i> Standard Input &amp; Kết quả Sandbox</span></div>
        <div style="padding:12px 14px;border-bottom:1px solid var(--border);">
          <label style="display:block;font-size:12px;color:var(--text-3);margin-bottom:5px;">Đầu vào chuẩn (stdin — tùy chọn):</label>
          <textarea class="textarea mono" id="ideStdin" style="min-height:74px;font-size:12.6px;" placeholder="Nhập dữ liệu stdin nếu chương trình dùng Scanner / input() / cin…"></textarea>
        </div>
        <div class="terminal" id="ideOut" style="flex:1;border-top:none;"><span class="dim">Chọn ngôn ngữ và nhấn "Chạy code" (giới hạn 5 giây/lượt, cô lập thư mục tạm).</span></div>
      </div>
    </div>`;

    const cleanupSplit = wireSplit(el.querySelector("#ideSplit"), "ide", 62);
    const getCode = l => StudioState.getSavedCode("ide:" + l, TEMPLATES[l]);
    const editorApi = window.StudioApp.mountEditor(el.querySelector("#ideEditor"), {
      language: lang,
      value: getCode(lang),
      onChange: v => StudioState.setSavedCode("ide:" + lang, v)
    });

    el.querySelector("#ideLang").onchange = (e) => {
      lang = e.target.value;
      localStorage.setItem("studio:ide:lang", lang);
      editorApi.setLanguage(lang);
      editorApi.setValue(getCode(lang));
    };
    el.querySelector("#ideSaveNoteBtn").onclick = () => {
      StudioState.saveNote({ title: `Code ${lang.toUpperCase()} (${new Date().toLocaleTimeString("vi-VN")})`, tag: lang, content: editorApi.getValue() });
      window.StudioToast?.("Đã lưu đoạn code vào Sổ tay kiến thức");
    };
    let lastErr = "";
    el.querySelector("#ideMentorBtn").onclick = () => {
      window.StudioApp.openMentorWith({ mode: lastErr ? "review" : "explain", language: lang, code: editorApi.getValue(), error: lastErr, context: "Monaco IDE" });
    };
    el.querySelector("#ideRunBtn").onclick = async () => {
      const btn = el.querySelector("#ideRunBtn");
      const out = el.querySelector("#ideOut");
      btn.disabled = true;
      out.innerHTML = `<span class="dim">Đang thực thi ${lang.toUpperCase()}…</span>`;
      const res = await StudioRunner.runCode(lang, editorApi.getValue(), el.querySelector("#ideStdin").value);
      btn.disabled = false;
      StudioState.recordRun();
      lastErr = res.ok ? "" : (res.stderr || "");
      const meta = res.compileMs ? `Compile ${res.compileMs}ms · Run ${res.durationMs}ms` : `${res.durationMs}ms`;
      out.innerHTML = res.ok
        ? `<span class="ok">✔ Thành công (${meta})</span>\n\n${esc(res.stdout || "(Không có đầu ra)")}`
        : `<span class="err">✖ Lỗi (${meta})</span>\n\n<span class="err">${esc(res.stderr || res.stdout)}</span>`;
    };
    return () => { cleanupSplit?.(); editorApi.dispose(); };
  }

  // ==================== 6. ALGORITHM CHALLENGES -> 8SYSTEM DEFENSE SPRINT ====================
  function challenges(el, subPath) {
    if (window.SprintViews) {
      return window.SprintViews.render(el, subPath);
    }
    el.innerHTML = `<div class="page"><div class="callout warn">Module Defense Sprint chưa được nạp.</div></div>`;
  }

  // ==================== 7. CODE VISUALIZER (STACK, HEAP, OBJECT & REFERENCE ARROWS) ====================
  function visualizer(el) {
    const presets = STUDIO_DATA.VIZ_PRESETS;
    let preset = presets[1]; // Default to Java 8SYSTEM Immutable Record (works immediately even without server)
    let steps = preset.steps || [];
    let codeLines = Array.isArray(preset.code) ? preset.code : preset.code.split("\n");
    let stepIdx = 0;
    let playTimer = null;

    function drawArrows() {
      const stage = el.querySelector("#vizStage");
      const svg = el.querySelector("#vizSvg");
      if (!stage || !svg) return;
      const sRect = stage.getBoundingClientRect();
      const paths = [];
      stage.querySelectorAll("[data-ref-from]").forEach(fromEl => {
        const refId = fromEl.dataset.refFrom;
        const toEl = stage.querySelector(`[data-heap-id="${refId}"]`);
        if (!toEl) return;
        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        const x1 = r1.right - sRect.left;
        const y1 = r1.top + r1.height / 2 - sRect.top;
        const x2 = r2.left - sRect.left;
        const y2 = r2.top + 18 - sRect.top;
        const dx = Math.max(36, Math.abs(x2 - x1) * 0.45);
        paths.push(`<path d="M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}" fill="none" stroke="#6366F1" stroke-width="2" marker-end="url(#vizArr)" />`);
      });
      svg.innerHTML = `<defs><marker id="vizArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="#6366F1"/></marker></defs>${paths.join("")}`;
    }

    function renderVal(v) {
      if (v.kind === "ref") return `<span class="viz-ref-dot" data-ref-from="${esc(v.ref)}">● ${esc(v.type)}</span>`;
      return `<span class="viz-val-prim">${esc(v.repr)}</span>`;
    }

    function renderStage() {
      const cur = steps[stepIdx];
      const codeBox = el.querySelector("#vizCodeView");
      const stage = el.querySelector("#vizStage");
      const note = el.querySelector("#vizNote");
      const stdoutEl = el.querySelector("#vizStdout");
      const counter = el.querySelector("#vizStepLbl");
      if (!cur) {
        stage.innerHTML = `<div class="muted" style="grid-column:1/-1;padding:20px;">Nhấn "Chạy Trace Python thật" để phân tích từng bước Stack &amp; Heap.</div>`;
        return;
      }
      counter.textContent = `Bước ${stepIdx + 1} / ${steps.length}`;
      el.querySelector("#vizScrub").max = Math.max(0, steps.length - 1);
      el.querySelector("#vizScrub").value = stepIdx;
      codeBox.innerHTML = codeLines.map((l, i) => `<div class="viz-code-line ${cur.line === i + 1 ? "active" : ""}"><span class="ln">${i + 1}</span><span>${highlight(l)}</span></div>`).join("");
      note.innerHTML = cur.note ? `<strong>Diễn giải bước ${stepIdx + 1}:</strong> ${esc(cur.note)}` : `<strong>Dòng ${cur.line}</strong> · Sự kiện: <code>${esc(cur.event || "line")}</code>`;
      stdoutEl.textContent = cur.stdout || "(Chưa có đầu ra stdout)";

      const stackHtml = cur.stack.map(f => `<div class="viz-frame">
        <div class="viz-frame-head"><span>${esc(f.name)}</span><span style="color:var(--text-4);">dòng ${f.line}</span></div>
        ${f.locals.length ? f.locals.map(v => `<div class="viz-var"><span>${esc(v.name)}</span>${renderVal(v.val)}</div>`).join("") : `<div style="font-size:12px;color:var(--text-4);">(Chưa có biến cục bộ)</div>`}
      </div>`).join("");

      const heapHtml = cur.heap.length ? cur.heap.map(h => `<div class="viz-heap-obj" data-heap-id="${esc(h.id)}">
        <div class="viz-heap-head"><span>${esc(h.type)}</span><span style="color:var(--text-4);">${esc(h.id)}</span></div>
        ${h.kind === "seq"
          ? `<div style="display:flex;gap:6px;flex-wrap:wrap;">${h.items.map((it, idx) => `<div class="viz-var" style="margin:0;"><span style="color:var(--text-4);">[${idx}]</span>${renderVal(it)}</div>`).join("") || `<span style="font-size:12px;color:var(--text-4);">[] rỗng</span>`}</div>`
          : h.entries
            ? h.entries.map(en => `<div class="viz-var"><span>${esc(en.k)}</span>${renderVal(en.v)}</div>`).join("")
            : `<div class="viz-var">${esc(h.repr || "")}</div>`}
      </div>`).join("") : `<div class="muted" style="font-size:13px;">Heap đang trống ở bước này.</div>`;

      stage.innerHTML = `<svg class="viz-svg-layer" id="vizSvg"></svg>
        <div><div class="viz-col-title">Call Stack (Frames &amp; Biến cục bộ)</div>${stackHtml}</div>
        <div><div class="viz-col-title">Heap Memory (Objects &amp; References)</div>${heapHtml}</div>`;
      requestAnimationFrame(drawArrows);
    }

    function renderShell() {
      el.innerHTML = `<div class="page">
        <div class="page-head">
          <div>
            <h1>Mô phỏng thực thi: Stack, Heap, Object &amp; Reference</h1>
            <p>Quan sát trực quan từng bước gọi hàm, cấp phát đối tượng trên Heap và đường dẫn tham chiếu (tương tự Python Tutor).</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <select class="select" id="vizPreset" style="width:320px;">
              ${presets.map(p => `<option value="${p.id}" ${p.id === preset.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        ${preset.livePython ? `<div class="panel" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:var(--text-1);">Soạn mã Python bất kỳ để chạy Trace thật (<code>sys.settrace</code> trên sandbox):</strong>
            <button class="btn primary sm" id="vizRunPyBtn"><i data-lucide="play"></i> Chạy Trace Python thật</button>
          </div>
          <textarea class="textarea mono" id="vizPyInput" style="min-height:140px;font-size:12.8px;">${esc(preset.code)}</textarea>
          <div id="vizPyErr" style="color:var(--rose);font-size:12.8px;margin-top:6px;"></div>
        </div>` : ""}

        <div class="panel" style="margin-bottom:14px;display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
          <button class="btn sm" id="vizPrevBtn">◀ Bước trước</button>
          <button class="btn sm primary" id="vizNextBtn">Bước sau ▶</button>
          <button class="btn sm" id="vizPlayBtn">Tự động chạy</button>
          <input type="range" id="vizScrub" min="0" max="0" value="0" style="flex:1;min-width:140px;accent-color:var(--primary);" />
          <span class="mono" id="vizStepLbl" style="font-size:12.8px;color:var(--text-1);font-weight:700;">0 / 0</span>
        </div>

        <div class="grid g-aside" style="align-items:start;">
          <div class="panel flush">
            <div class="pane-bar"><span class="pane-bar-title">Trực quan hóa bộ nhớ (Stack → Heap)</span></div>
            <div class="viz-stage" id="vizStage"></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="panel flush">
              <div class="pane-bar"><span class="pane-bar-title">Dòng lệnh đang thực thi</span></div>
              <div id="vizCodeView" style="background:var(--code-bg);padding:8px 0;max-height:270px;overflow:auto;"></div>
            </div>
            <div class="callout info" id="vizNote" style="margin:0;"></div>
            <div class="panel flush">
              <div class="pane-bar"><span class="pane-bar-title">Console Output (stdout)</span></div>
              <pre id="vizStdout" class="terminal" style="border:none;min-height:64px;"></pre>
            </div>
          </div>
        </div>
      </div>`;

      el.querySelector("#vizPreset").onchange = async (e) => {
        clearInterval(playTimer); playTimer = null;
        preset = presets.find(x => x.id === e.target.value) || presets[0];
        stepIdx = 0;
        if (!preset.livePython) {
          steps = preset.steps;
          codeLines = preset.code;
          StudioState.recordViz();
          renderShell();
        } else {
          steps = [];
          codeLines = preset.code.split("\n");
          renderShell();
          if (StudioRunner.state.online) el.querySelector("#vizRunPyBtn").click();
        }
      };
      el.querySelector("#vizPrevBtn").onclick = () => { if (stepIdx > 0) { stepIdx--; renderStage(); } };
      el.querySelector("#vizNextBtn").onclick = () => { if (stepIdx < steps.length - 1) { stepIdx++; renderStage(); } };
      el.querySelector("#vizScrub").oninput = e => { stepIdx = Number(e.target.value); renderStage(); };
      el.querySelector("#vizPlayBtn").onclick = () => {
        if (playTimer) { clearInterval(playTimer); playTimer = null; el.querySelector("#vizPlayBtn").textContent = "Tự động chạy"; return; }
        el.querySelector("#vizPlayBtn").textContent = "Tạm dừng";
        playTimer = setInterval(() => {
          if (stepIdx >= steps.length - 1) { clearInterval(playTimer); playTimer = null; el.querySelector("#vizPlayBtn").textContent = "Tự động chạy"; return; }
          stepIdx++; renderStage();
        }, 900);
      };
      const pyBtn = el.querySelector("#vizRunPyBtn");
      if (pyBtn) {
        pyBtn.onclick = async () => {
          const src = el.querySelector("#vizPyInput").value;
          const errEl = el.querySelector("#vizPyErr");
          pyBtn.disabled = true; errEl.textContent = "";
          const res = await StudioRunner.tracePython(src);
          pyBtn.disabled = false;
          if (!res.ok && (!res.steps || !res.steps.length)) { errEl.textContent = res.error || "Không thể trace."; return; }
          codeLines = src.split("\n");
          steps = res.steps;
          stepIdx = 0;
          if (res.error) errEl.textContent = "Ngoại lệ khi chạy: " + res.error;
          StudioState.recordViz();
          renderStage();
        };
      }
      renderStage();
    }

    StudioState.recordViz();
    renderShell();
    window.addEventListener("resize", drawArrows);
    return () => { clearInterval(playTimer); window.removeEventListener("resize", drawArrows); };
  }

  // ==================== 8. HARD EQUAL-LENGTH QUIZ, MOCK EXAM & ORAL INTERVIEW ====================
  function quiz(el, modeArg) {
    let tab = modeArg === "weak" ? "practice" : (["practice", "exam", "oral"].includes(modeArg) ? modeArg : "practice");
    let topicFilter = "all";
    let session = null;
    let examTimer = null;
    let ivTimer = null;

    function shuffleQuestion(q) {
      const pairs = q.o.map((txt, idx) => ({ txt, isCorrect: idx === q.a }));
      for (let i = pairs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
      }
      return { ...q, shuffled: pairs, correctIdx: pairs.findIndex(x => x.isCorrect) };
    }

    function startPractice(questions, isWeakReview = false) {
      const pool = questions.slice().sort(() => Math.random() - 0.5).map(shuffleQuestion);
      session = { kind: "practice", pool, idx: 0, score: 0, answered: false, isWeakReview };
      render();
    }

    function startExam() {
      const pool = STUDIO_DATA.QUIZ_BANK.slice().sort(() => Math.random() - 0.5).slice(0, 12).map(shuffleQuestion);
      session = { kind: "exam", pool, picks: {}, submitted: false, secLeft: 600 };
      clearInterval(examTimer);
      examTimer = setInterval(() => {
        if (!session || session.submitted) return clearInterval(examTimer);
        session.secLeft--;
        const tEl = el.querySelector("#examClock");
        if (tEl) tEl.textContent = `${String(Math.floor(session.secLeft / 60)).padStart(2, "0")}:${String(session.secLeft % 60).padStart(2, "0")}`;
        if (session.secLeft <= 0) submitExam();
      }, 1000);
      render();
    }

    function submitExam() {
      if (!session || session.submitted) return;
      clearInterval(examTimer);
      session.submitted = true;
      let score = 0;
      for (const q of session.pool) {
        const pick = session.picks[q.id];
        const ok = pick === q.correctIdx;
        if (ok) score++;
        StudioState.recordQuizAnswer(q, ok);
      }
      session.score = score;
      StudioState.finishQuizSession({ mode: "exam", topic: "mixed", score, total: session.pool.length, isWeakReview: false });
      render();
    }

    function render() {
      const bank = STUDIO_DATA.QUIZ_BANK;
      const topics = [
        ["all", `Tất cả (${bank.length})`],
        ["p1", "P1 · Tuấn (JavaFX)"],
        ["p2", "P2 · Long (OOP & PBKDF2)"],
        ["p3", "P3 · Tân (Concurrency & Proxy)"],
        ["p4", "P4 · Tú (TCP, SQLite & CI)"],
        ["ext", "+ Mở rộng · Tân"],
        ["cs", "CS Core (Java/DSA/SQL)"]
      ];

      let bodyHtml = "";
      if (tab === "practice") {
        if (!session || session.kind !== "practice") {
          bodyHtml = `<div class="panel">
            <h3 style="color:var(--text-1);margin-bottom:6px;">Luyện trắc nghiệm phân hóa cao (4 đáp án dài ngang nhau)</h3>
            <p style="font-size:13.6px;color:var(--text-3);margin-bottom:14px;">Mọi câu hỏi đều có 4 phương án A/B/C/D xáo trộn ngẫu nhiên và cân bằng độ dài (tỉ lệ ≤ 1.16×), chỉ khác nhau ở đúng bản chất cơ chế hoặc chi tiết kỹ thuật.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
              ${topics.map(([k, lbl]) => `<button class="btn sm ${topicFilter === k ? "primary" : ""}" data-qtopic="${k}">${lbl}</button>`).join("")}
            </div>
            <button class="btn primary" id="startPracBtn"><i data-lucide="play"></i> Bắt đầu luyện (${topicFilter === "all" ? bank.length : bank.filter(q => q.topic === topicFilter).length} câu)</button>
          </div>`;
        } else if (session.idx >= session.pool.length) {
          const pct = Math.round((session.score / session.pool.length) * 100);
          bodyHtml = `<div class="panel" style="text-align:center;padding:34px;">
            <span class="badge ${pct >= 80 ? "ok" : "warn"}">${session.isWeakReview ? "Phiên Ôn tập điểm yếu" : "Hoàn thành phiên luyện tập"}</span>
            <h2 style="font-size:32px;color:var(--text-1);margin:12px 0 6px;">${session.score} / ${session.pool.length} (${pct}%)</h2>
            <p style="color:var(--text-3);margin-bottom:18px;">${pct >= 80 ? "Độ chắc kiến thức rất cao — sẵn sàng phản biện sâu!" : "Các câu trả lời sai đã tự động chuyển sang mục Ôn tập thông minh."}</p>
            <div style="display:flex;gap:10px;justify-content:center;">
              <button class="btn primary" id="restartPracBtn">Làm lại bộ này</button>
              <a class="btn" href="#review">Xem phân tích điểm yếu</a>
            </div>
          </div>`;
        } else {
          const q = session.pool[session.idx];
          bodyHtml = `<div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <div style="display:flex;gap:6px;align-items:center;">
                <span class="badge primary">${esc(q.tag)}</span>
                <span class="badge ${q.diff === "Khó" ? "err" : "warn"}">${q.diff}</span>
              </div>
              <span class="mono" style="font-size:12.8px;color:var(--text-3);">Câu ${session.idx + 1}/${session.pool.length} · Đúng ${session.score}</span>
            </div>
            <h3 style="font-size:17px;color:var(--text-1);line-height:1.5;margin-bottom:16px;">${esc(q.q)}</h3>
            <div id="pracOpts">
              ${q.shuffled.map((opt, idx) => `<button class="quiz-opt" data-oidx="${idx}">
                <span class="opt-key">${String.fromCharCode(65 + idx)}</span>
                <span>${esc(opt.txt)}</span>
              </button>`).join("")}
            </div>
            <div id="pracExplain" style="display:none;margin-top:12px;"></div>
            <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;">
              <button class="btn sm ghost" id="quitPracBtn">Đổi chủ đề</button>
              <button class="btn primary" id="nextPracBtn" style="display:none;">Câu tiếp theo →</button>
            </div>
          </div>`;
        }
      } else if (tab === "exam") {
        if (!session || session.kind !== "exam") {
          bodyHtml = `<div class="panel">
            <h3 style="color:var(--text-1);margin-bottom:6px;">Thi thử tính giờ (12 câu · 10 phút)</h3>
            <p style="font-size:13.8px;color:var(--text-3);margin-bottom:16px;">Bốc ngẫu nhiên 12 câu hỏi khó trên toàn bộ 4 phần BTL, Phần mở rộng và CS Core. Nộp bài 1 lần để nhận bảng điểm chi tiết và cập nhật hồ sơ điểm yếu.</p>
            <button class="btn primary" id="startExamBtn"><i data-lucide="timer"></i> Bắt đầu thi thử</button>
          </div>`;
        } else {
          const mm = String(Math.floor(session.secLeft / 60)).padStart(2, "0");
          const ss = String(session.secLeft % 60).padStart(2, "0");
          bodyHtml = `<div class="panel" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong style="color:var(--text-1);">${session.submitted ? `Kết quả thi thử: ${session.score}/${session.pool.length} (${Math.round(session.score / session.pool.length * 100)}%)` : `Đã chọn ${Object.keys(session.picks).length}/${session.pool.length} câu`}</strong>
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
              <span class="mono" id="examClock" style="font-size:18px;font-weight:800;color:var(--amber);">${mm}:${ss}</span>
              ${session.submitted
                ? `<button class="btn primary sm" id="startExamBtn">Thi đề mới</button>`
                : `<button class="btn emerald sm" id="submitExamBtn">Nộp bài chấm điểm</button>`}
            </div>
          </div>
          ${session.pool.map((q, qi) => {
            const pick = session.picks[q.id];
            return `<div class="panel" style="margin-bottom:12px;">
              <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                <span class="badge primary">Câu ${qi + 1} · ${esc(q.tag)}</span>
                ${session.submitted ? `<span class="badge ${pick === q.correctIdx ? "ok" : "err"}">${pick === q.correctIdx ? "Đúng" : "Sai"}</span>` : ""}
              </div>
              <div style="font-size:15px;font-weight:600;color:var(--text-1);margin-bottom:10px;">${esc(q.q)}</div>
              ${q.shuffled.map((opt, oi) => {
                let cls = "quiz-opt";
                if (session.submitted) {
                  if (oi === q.correctIdx) cls += " correct";
                  else if (oi === pick) cls += " wrong";
                } else if (oi === pick) cls += " selected";
                return `<button class="${cls}" data-eq="${q.id}" data-eo="${oi}" ${session.submitted ? "disabled" : ""}>
                  <span class="opt-key">${String.fromCharCode(65 + oi)}</span><span>${esc(opt.txt)}</span>
                </button>`;
              }).join("")}
              ${session.submitted ? `<div class="callout info" style="margin:6px 0 0;"><strong>Giải thích:</strong> ${esc(q.e)}</div>` : ""}
            </div>`;
          }).join("")}`;
        }
      } else {
        bodyHtml = `<div class="panel" style="margin-bottom:14px;">
          <h3 style="color:var(--text-1);margin-bottom:6px;">Giả lập giảng viên hỏi vấn đáp (60 giây)</h3>
          <p style="font-size:13.6px;color:var(--text-3);margin-bottom:12px;">Bốc ngẫu nhiên 1 câu hỏi bảo vệ thật, tự trả lời thành tiếng trong 60 giây rồi mới mở đáp án.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${BTL_PARTS.map(p => `<button class="btn sm" data-iv="${p.id}">Hỏi ${p.nick} (${p.short})</button>`).join("")}
            <button class="btn sm" data-iv="ext">Hỏi Tân (Mở rộng)</button>
            <button class="btn sm" data-iv="common">Câu chung</button>
            <button class="btn sm primary" data-iv="any">Ngẫu nhiên bất kỳ</button>
          </div>
        </div>
        <div class="panel" id="oralBox" style="text-align:center;padding:30px;">
          <span style="color:var(--text-3);">Chọn một thành viên ở trên để bắt đầu bốc câu hỏi vấn đáp.</span>
        </div>`;
      }

      el.innerHTML = `<div class="page">
        <div class="page-head">
          <div>
            <h1>Trắc nghiệm phân hóa, Thi thử &amp; Vấn đáp</h1>
            <p>Thiết kế chống đoán mẹo độ dài: 4 đáp án đồng đều về câu chữ, kiểm tra đúng kiến thức thực tế.</p>
          </div>
        </div>
        <div class="tabs">
          <button class="tab-btn ${tab === "practice" ? "active" : ""}" data-qtab="practice">Luyện tập (31 câu khó)</button>
          <button class="tab-btn ${tab === "exam" ? "active" : ""}" data-qtab="exam">Thi thử tính giờ</button>
          <button class="tab-btn ${tab === "oral" ? "active" : ""}" data-qtab="oral">Giả lập thầy hỏi (60s)</button>
        </div>
        ${bodyHtml}
      </div>`;

      el.querySelectorAll("[data-qtab]").forEach(b => b.onclick = () => { clearInterval(examTimer); clearInterval(ivTimer); tab = b.dataset.qtab; session = null; render(); });
      el.querySelectorAll("[data-qtopic]").forEach(b => b.onclick = () => { topicFilter = b.dataset.qtopic; render(); });
      const sp = el.querySelector("#startPracBtn");
      if (sp) sp.onclick = () => startPractice(topicFilter === "all" ? bank : bank.filter(q => q.topic === topicFilter));
      const rp = el.querySelector("#restartPracBtn");
      if (rp) rp.onclick = () => startPractice(session.pool, session.isWeakReview);
      const qp = el.querySelector("#quitPracBtn");
      if (qp) qp.onclick = () => { session = null; render(); };

      el.querySelectorAll("#pracOpts .quiz-opt").forEach(btn => btn.onclick = () => {
        if (session.answered) return;
        session.answered = true;
        const pick = Number(btn.dataset.oidx);
        const q = session.pool[session.idx];
        const ok = pick === q.correctIdx;
        if (ok) session.score++;
        StudioState.recordQuizAnswer(q, ok);
        el.querySelectorAll("#pracOpts .quiz-opt").forEach((b, i) => {
          b.disabled = true;
          if (i === q.correctIdx) b.classList.add("correct");
          else if (i === pick) b.classList.add("wrong");
        });
        const exp = el.querySelector("#pracExplain");
        exp.style.display = "block";
        exp.innerHTML = `<div class="callout ${ok ? "ok" : "warn"}" style="margin:0;"><strong>${ok ? "Chính xác!" : "Chưa chính xác."}</strong> ${esc(q.e)}</div>`;
        const nb = el.querySelector("#nextPracBtn");
        nb.style.display = "inline-flex";
        nb.onclick = () => {
          session.idx++;
          session.answered = false;
          if (session.idx >= session.pool.length) {
            StudioState.finishQuizSession({ mode: "practice", topic: topicFilter, score: session.score, total: session.pool.length, isWeakReview: session.isWeakReview });
          }
          render();
        };
      });

      const se = el.querySelector("#startExamBtn");
      if (se) se.onclick = startExam;
      const subBtn = el.querySelector("#submitExamBtn");
      if (subBtn) subBtn.onclick = submitExam;
      el.querySelectorAll("[data-eq]").forEach(btn => btn.onclick = () => {
        session.picks[btn.dataset.eq] = Number(btn.dataset.eo);
        render();
      });

      el.querySelectorAll("[data-iv]").forEach(btn => btn.onclick = () => {
        const who = btn.dataset.iv;
        const map = { common: BTL_COMMON_QA, ext: BTL_EXT.qa };
        BTL_PARTS.forEach(p => map[p.id] = p.qa);
        const pool = who === "any" ? Object.values(map).flat() : map[who];
        const item = pool[Math.floor(Math.random() * pool.length)];
        let sec = 60;
        clearInterval(ivTimer);
        const box = el.querySelector("#oralBox");
        box.innerHTML = `
          <span class="badge ${item.lv === "hard" ? "err" : item.lv === "mid" ? "warn" : "ok"}">${{ easy: "Dễ", mid: "Vừa", hard: "Khó" }[item.lv]}</span>
          <h3 style="font-size:19px;color:var(--text-1);max-width:720px;margin:14px auto;line-height:1.45;">${item.q}</h3>
          <div class="mono" id="oralSec" style="font-size:34px;font-weight:800;color:var(--amber);margin:10px 0;">60s</div>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:12px;">
            <button class="btn primary" id="oralShowBtn">Mở đáp án chuẩn</button>
          </div>
          <div id="oralAns" class="callout info" style="display:none;text-align:left;margin-top:16px;">${item.a}</div>`;
        ivTimer = setInterval(() => {
          sec--;
          const sEl = el.querySelector("#oralSec");
          if (!sEl) return clearInterval(ivTimer);
          sEl.textContent = sec > 0 ? sec + "s" : "Hết giờ!";
          if (sec <= 0) clearInterval(ivTimer);
        }, 1000);
        box.querySelector("#oralShowBtn").onclick = () => { clearInterval(ivTimer); box.querySelector("#oralAns").style.display = "block"; };
      });
    }

    if (modeArg === "weak") {
      const weakQs = StudioState.getWeakAnalysis().weakQuestions;
      if (weakQs.length) startPractice(weakQs, true);
      else render();
    } else {
      render();
    }
    return () => { clearInterval(examTimer); clearInterval(ivTimer); };
  }

  // ==================== 9. PROJECT-BASED LEARNING (8SYSTEM BTL NHÓM 8 — ALL OLD FEATURES PRESERVED) ====================
  function project(el, sub) {
    const active = ["overview", "plan", "p1", "p2", "p3", "p4", "ext"].includes(sub) ? sub : "overview";
    const st = StudioState.get();
    const slideInfo = BTL_SLIDE_MAP[active] || BTL_SLIDE_MAP.overview;

    const tabsHtml = `<div class="tabs">
      ${[
        ["overview", "Tổng quan 8SYSTEM"],
        ["plan", "Kế hoạch & Demo"],
        ["p1", "P1 · Tuấn (JavaFX)"],
        ["p2", "P2 · Long (OOP)"],
        ["p3", "P3 · Tân (Logic)"],
        ["p4", "P4 · Tú (Mạng/DB)"],
        ["ext", "+ Mở rộng · Tân"]
      ].map(([k, lbl]) => `<a class="tab-btn ${active === k ? "active" : ""}" href="#project/${k}" style="text-decoration:none;">${lbl}</a>`).join("")}
    </div>`;

    const qaSection = (list, qid) => `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        <input class="input" placeholder="Tìm nhanh câu hỏi hoặc từ khóa…" data-qsearch="${qid}" style="max-width:340px;" />
        <button class="btn sm" data-qall="${qid}:1">Mở hết</button>
        <button class="btn sm" data-qall="${qid}:0">Thu gọn</button>
      </div>
      <div id="${qid}">${list.map((item, i) => `<div class="qa-item" data-qtxt="${esc((item.q + " " + item.a).toLowerCase())}">
        <div class="qa-head">
          <span class="badge primary" style="flex-shrink:0;">${i + 1}</span>
          <strong style="flex:1;color:var(--text-1);font-size:14px;">${item.q}</strong>
          <span class="badge ${item.lv === "hard" ? "err" : item.lv === "mid" ? "warn" : "ok"}">${{ easy: "Dễ", mid: "Vừa", hard: "Khó" }[item.lv]}</span>
        </div>
        <div class="qa-body">${item.a}</div>
      </div>`).join("")}</div>`;

    let body = "";
    if (active === "overview") {
      const steps = [
        ["1 · UI", "RoomController", "Đọc giá, mở Virtual Thread", "Tuấn · P1"],
        ["2 · NETWORK", "AuctionClient", "JSON + id, CompletableFuture", "Tú · P4"],
        ["3 · SERVER", "AuctionServer", "Peer đọc dòng, kiểm phiên, dispatch", "Tú · P4"],
        ["4 · LOGIC", "AuctionManager", "synchronized, bid, resolve, anti-sniping", "Tân · P3"],
        ["5 · DB", "AuctionStore", "SQLite WAL, transaction", "Tú · P4"],
        ["6 · PUSH", "\"changed\" id=0", "Client list() → runLater → render", "Tú + Tuấn"]
      ];
      body = `
        <div class="grid g3" style="margin-bottom:16px;">
          <div class="panel" style="border-top:3px solid #22D3EE;"><h3>Client (JavaFX · MVC)</h3><p style="font-size:13.4px;color:var(--text-3);margin-top:6px;">Login.fxml, Room.fxml, auction.css, LoginController, RoomController, AuctionClient. <strong>Không chứa luật, không chạm DB.</strong></p></div>
          <div class="panel" style="border-top:3px solid #A78BFA;"><h3>Shared Module</h3><p style="font-size:13.4px;color:var(--text-3);margin-top:6px;">Entity, User, Item, Auction, BidTransaction, Wallet, Wire, AuctionException — dùng chung 2 phía.</p></div>
          <div class="panel" style="border-top:3px solid #10B981;"><h3>Server (Single Source of Truth)</h3><p style="font-size:13.4px;color:var(--text-3);margin-top:6px;">MainServer, AuctionServer (Virtual Threads + Push), AuctionManager (synchronized), UserService, AuctionStore (<strong>duy nhất chạm SQLite</strong>).</p></div>
        </div>
        <div class="panel" style="margin-bottom:16px;">
          <div class="sec-title"><span>Luồng 6 bước khi bấm "Đặt giá" — cả 4 thành viên đều phải kể được</span><a href="#slides/3" class="btn sm">Xem Slide 3</a></div>
          <div class="flow-6">${steps.map(s => `<div class="flow-card"><span style="font-size:10.5px;color:var(--cyan);font-weight:700;">${s[0]}</span><strong>${s[1]}</strong><div style="color:var(--text-3);">${s[2]}</div><div style="margin-top:5px;font-size:11px;color:var(--primary-hover);">${s[3]}</div></div>`).join("")}</div>
        </div>
        <div class="panel" style="margin-bottom:16px;">
          <div class="sec-title"><span>Sơ đồ cấu trúc hệ thống 8SYSTEM (bấm để phóng to)</span><a href="#slides/5" class="btn sm">Xem Slide 5</a></div>
          <img src="${STUDIO_ASSETS.mermaid}" id="btlDiagramImg" style="width:100%;border-radius:10px;border:1px solid var(--border);cursor:zoom-in;background:#0f1215;" alt="Sơ đồ hệ thống" />
        </div>
        <div class="grid g4" style="margin-bottom:16px;">
          ${[["5050", "Cổng TCP mặc định"], ["250 ms", "Chu kỳ tick()"], ["≤10s → +60s", "Anti-sniping"], ["10 s", "Timeout call() Client"], ["210.000", "Vòng PBKDF2 + salt 16B"], ["id = 0", "Push \"changed\""], ["28 test", "17 + 6 + 3 + 2 (JUnit 5)"], ["Phien08demo", "Mật khẩu demo 3 vai trò"]]
            .map(k => `<div class="panel"><div class="mono" style="font-size:19px;font-weight:800;color:var(--text-1);">${k[0]}</div><div style="font-size:12.5px;color:var(--text-3);margin-top:2px;">${k[1]}</div></div>`).join("")}
        </div>
        <div class="panel"><div class="sec-title"><span>Câu hỏi chung cả nhóm (7 câu)</span></div>${qaSection(BTL_COMMON_QA, "qa-btl-common")}</div>`;
    } else if (active === "plan") {
      body = `
        <div class="panel flush" style="margin-bottom:16px;">
          <table class="tbl">
            <thead><tr><th>Slide</th><th>Nội dung</th><th>Người trình bày</th><th>Thời lượng</th><th>Mở nhanh</th></tr></thead>
            <tbody>
              <tr><td class="mono">1 – 5</td><td>Trang bìa, bài toán, kiến trúc, công nghệ, sơ đồ hệ thống</td><td><strong>Tân</strong> (gợi ý)</td><td>~3 phút</td><td><a href="#slides/1">Slide 1</a></td></tr>
              <tr><td class="mono">6 – 7</td><td>Phần 1 · JavaFX Client (9 file)</td><td><strong>Tuấn</strong></td><td>~3 phút</td><td><a href="#slides/6">Slide 6</a></td></tr>
              <tr><td class="mono">8 – 9</td><td>Phần 2 · OOP, tài khoản &amp; sản phẩm (14 file)</td><td><strong>Long</strong></td><td>~3 phút</td><td><a href="#slides/8">Slide 8</a></td></tr>
              <tr><td class="mono">10 – 12</td><td>Phần 3 · Nghiệp vụ đấu giá &amp; đồng bộ (5 file)</td><td><strong>Tân</strong></td><td>~4 phút</td><td><a href="#slides/10">Slide 10</a></td></tr>
              <tr><td class="mono">13 – 15</td><td>Phần 4 · Server, mạng, SQLite, CI &amp; hướng dẫn chạy (10 file)</td><td><strong>Tú</strong></td><td>~4 phút</td><td><a href="#slides/13">Slide 13</a></td></tr>
              <tr><td class="mono">16 – 17</td><td>Phần mở rộng tích hợp thêm &amp; lời cảm ơn</td><td><strong>Tân</strong></td><td>~2 phút</td><td><a href="#slides/16">Slide 16</a></td></tr>
            </tbody>
          </table>
        </div>
        <div class="grid g2">
          <div class="panel">
            <div class="sec-title"><span>Lệnh khởi chạy chuẩn (Server trước → Client sau)</span></div>
            <pre class="code">${highlight(`# Terminal 1 — Chạy Server trước (giữ luôn mở)
mvn compile exec:java "-Dexec.args=--demo"
# Chờ dòng: 8SYSTEM | 127.0.0.1:5050 | ...\\data\\demo.sqlite

# Terminal 2, 3 — Mở song song 2 cửa sổ Client
mvn javafx:run

# Kiểm thử tự động
mvn test
mvn "-Dtest.fx=true" verify`)}</pre>
          </div>
          <div class="panel">
            <div class="sec-title"><span>Kịch bản Demo trực tiếp 3 phút</span></div>
            <ol style="padding-left:18px;display:grid;gap:6px;font-size:13.6px;">
              <li>Client 1 đăng nhập <code>nhaban</code> (Seller) → đăng sản phẩm kết thúc sau 2 phút.</li>
              <li>Client 2 đăng nhập <code>nguoimua</code> → nạp ví mô phỏng → đặt giá → Client 1 tự cập nhật ngay (Push <code>id=0</code>).</li>
              <li>Thử đặt giá thấp hơn → hiện lỗi tiếng Việt từ Server (<code>AuctionException</code>).</li>
              <li>Cài <code>autoBid</code> trần cao; tài khoản khác đặt tay → hệ thống tự nhảy giá O(1).</li>
              <li>Đặt giá lúc còn ≤ 10s → đồng hồ cộng thêm +60s (Anti-sniping).</li>
              <li>Hết giờ → người thắng bấm Thanh toán (ACID transaction <code>pay()</code>).</li>
              <li>Đăng nhập <code>admin</code> → đóng sớm / hủy phiên hoàn ký quỹ.</li>
            </ol>
          </div>
        </div>`;
    } else {
      const isExt = active === "ext";
      const data = isExt ? BTL_EXT : BTL_PARTS.find(p => p.id === active);
      const checked = new Set(st.btlChecklist[active] || []);
      const pct = Math.round((checked.size / data.checklist.length) * 100);
      const bmRoute = `#project/${active}`;

      body = `
        <div class="panel" style="margin-bottom:16px;border-left:4px solid ${data.color};">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;">
            <div>
              <span class="badge" style="color:${data.color};">${isExt ? "Slide 16 – 17" : data.slides} · ${esc(data.member)}</span>
              <h2 style="font-size:22px;color:var(--text-1);margin:8px 0 6px;">${esc(data.title)}</h2>
              <p style="font-size:13.8px;color:var(--text-2);max-width:780px;">${isExt ? "Tổng quan phần nâng cao tích hợp thêm ngoài đề bài kèm code thật và 10 câu hỏi chuyên sâu khi giảng viên đào sâu." : data.summary}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a class="btn sm primary" href="#slides/${slideInfo.slide}"><i data-lucide="presentation"></i> Mở Slide ${slideInfo.slide}</a>
              <button class="btn sm" id="bmPartBtn">${StudioState.isBookmarked(bmRoute) ? "Đã lưu ★" : "Lưu Sổ tay ☆"}</button>
            </div>
          </div>
          ${data.oneLine ? `<div class="callout ok" style="margin:12px 0 0;"><strong>Câu chốt 1 dòng:</strong> ${esc(data.oneLine)}</div>` : ""}
        </div>

        <div class="panel" style="margin-bottom:16px;">
          <div class="sec-title"><span>1. Kịch bản nói theo Slide</span><a href="#slides/${slideInfo.slide}" class="btn sm">Luyện đọc cạnh Slide</a></div>
          ${data.script.map(s => `<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:13px 16px;margin-bottom:10px;">
            <div style="font-weight:700;color:var(--primary-hover);margin-bottom:6px;">${esc(s.slide)}</div>
            <div style="font-size:14.2px;line-height:1.72;color:var(--text-1);">${s.text}</div>
          </div>`).join("")}
        </div>

        ${isExt ? `<div class="panel" style="margin-bottom:16px;">
          <div class="sec-title"><span>2. Tổng quan 6 nhóm tính năng nâng cao</span></div>
          <div class="grid g2">${data.items.map(it => `<div class="panel" style="background:var(--surface-2);">
            <h3 style="font-size:15px;color:var(--text-1);margin-bottom:4px;">${esc(it.t)}</h3>
            <div class="mono" style="font-size:11.5px;color:var(--text-4);margin-bottom:8px;">${esc(it.files)}</div>
            <ul style="padding-left:18px;display:grid;gap:5px;font-size:13.4px;">${it.d.map(d => `<li>${d}</li>`).join("")}</ul>
          </div>`).join("")}</div>
        </div>` : ""}

        <div class="panel" style="margin-bottom:16px;">
          <div class="sec-title"><span>${isExt ? "3" : "2"}. Mã nguồn thật &amp; giải thích từng dòng</span></div>
          ${data.files.map((f, idx) => `<details class="file-card" ${idx === 0 ? "open" : ""}>
            <summary>
              <strong class="mono" style="color:var(--cyan);font-size:13.5px;">${esc(f.name)}</strong>
              <span style="color:var(--text-2);font-size:13.2px;">— ${esc(f.what)}</span>
              <span class="mono" style="margin-left:auto;font-size:11.5px;color:var(--text-4);">${esc(f.path)}</span>
            </summary>
            <div class="file-body">
              ${f.code ? `<div class="codebox">
                <div style="position:absolute;top:8px;right:8px;display:flex;gap:6px;">
                  <button class="btn sm" data-askcode="${idx}">Hỏi Mentor</button>
                  <button class="btn sm" data-copycode="${idx}">Chép</button>
                </div>
                <pre class="code" id="fcode-${idx}">${highlight(f.code)}</pre>
              </div>` : ""}
              <ol style="padding-left:20px;display:grid;gap:6px;font-size:13.6px;">${f.explain.map(x => `<li>${x}</li>`).join("")}</ol>
            </div>
          </details>`).join("")}
        </div>

        ${data.concepts ? `<div class="panel" style="margin-bottom:16px;">
          <div class="sec-title"><span>3. Khái niệm trọng tâm cần nắm</span></div>
          <div class="grid g2">${data.concepts.map(c => `<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:12px 14px;">
            <strong style="color:var(--text-1);display:block;margin-bottom:4px;">${esc(c[0])}</strong>
            <div style="font-size:13.2px;color:var(--text-3);">${c[1]}</div>
          </div>`).join("")}</div>
        </div>` : ""}

        ${data.why ? `<div class="panel" style="margin-bottom:16px;">
          <div class="sec-title"><span>4. Vì sao chọn công nghệ này thay vì giải pháp khác?</span></div>
          ${data.why.map(w => `<div class="callout ok" style="margin-bottom:10px;">
            <strong style="display:block;margin-bottom:8px;">${esc(w.q)}</strong>
            <div class="grid g2" style="gap:10px;font-size:13.4px;">
              <div style="background:var(--surface);padding:10px;border-radius:8px;">${w.yes}</div>
              <div style="background:var(--surface);padding:10px;border-radius:8px;">${w.no}</div>
            </div>
          </div>`).join("")}
        </div>` : ""}

        ${data.simulator ? `<div class="panel" style="margin-bottom:16px;">
          <div class="sec-title"><span>5. Mô phỏng trực tiếp AuctionManager.bid() + resolve() + Anti-sniping</span></div>
          <div class="grid g2">
            <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:14px;">
              <div class="grid g2" style="margin-bottom:10px;">
                <div><label style="font-size:12px;color:var(--text-3);">Giá khởi điểm</label><input class="input" id="sOpen" type="number" value="100" /></div>
                <div><label style="font-size:12px;color:var(--text-3);">Thời gian còn lại (giây)</label><input class="input" id="sLeft" type="number" value="60" /></div>
              </div>
              <div class="grid g3" style="margin-bottom:12px;">
                <div><label style="font-size:12px;color:var(--text-3);">Người mua</label><input class="input" id="sWho" value="alice" /></div>
                <div><label style="font-size:12px;color:var(--text-3);">Giá / Trần</label><input class="input" id="sAmt" type="number" value="300" /></div>
                <div><label style="font-size:12px;color:var(--text-3);">Bước (auto)</label><input class="input" id="sInc" type="number" value="5" /></div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <button class="btn primary sm" id="simAutoBtn">autoBid(trần, bước)</button>
                <button class="btn sm" id="simBidBtn">bid(giá)</button>
                <button class="btn sm ghost" id="simResetBtn">Làm lại</button>
              </div>
              <div style="font-size:12.5px;color:var(--text-3);">Thử kịch bản test thật: <code>alice auto 300/5</code> → <code>bob auto 300/10</code> → đặt còn <code>5s</code> rồi <code>bob bid 301</code>.</div>
            </div>
            <div>
              <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-bottom:8px;font-size:12.6px;">
                <div><strong>Trạng thái:</strong> <span id="sState" class="mono"></span></div>
                <div style="margin-top:4px;"><strong>Quy tắc bí mật:</strong> <span id="sRules" class="mono" style="color:var(--text-3);"></span></div>
              </div>
              <pre class="terminal" id="sLog" style="min-height:130px;max-height:190px;border-radius:10px;border:1px solid var(--border);"></pre>
            </div>
          </div>
        </div>` : ""}

        <div class="panel" style="margin-bottom:16px;">
          <div class="sec-title"><span>Câu hỏi bảo vệ trọng tâm (${data.qa.length} câu)</span></div>
          ${qaSection(data.qa, "qa-part-" + active)}
        </div>

        <div class="panel">
          <div class="sec-title"><span>Checklist sẵn sàng bảo vệ (${checked.size}/${data.checklist.length} · ${pct}%)</span></div>
          <div class="xp-bar" style="margin-bottom:12px;"><i id="btlChkBar" style="width:${pct}%"></i></div>
          <div style="display:grid;gap:6px;">
            ${data.checklist.map((c, idx) => `<label style="display:flex;gap:10px;align-items:flex-start;padding:7px 10px;border-radius:8px;cursor:pointer;background:var(--surface-2);">
              <input type="checkbox" data-bchk="${idx}" ${checked.has(idx) ? "checked" : ""} style="margin-top:3px;accent-color:var(--emerald);width:16px;height:16px;" />
              <span style="font-size:13.8px;${checked.has(idx) ? "text-decoration:line-through;color:var(--text-4);" : "color:var(--text-1);"}">${esc(c)}</span>
            </label>`).join("")}
          </div>
        </div>`;
    }

    el.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>Dự án thực tế: 8SYSTEM Online Auction (Nhóm 8)</h1>
          <p>Học trực tiếp trên mã nguồn thật 51 tệp Java · 28 bài test JUnit 5 · tích hợp đồng bộ với bộ 17 Slide thuyết trình.</p>
        </div>
        <a class="btn primary" href="#slides/${slideInfo.slide}"><i data-lucide="presentation"></i> ${esc(slideInfo.label)}</a>
      </div>
      ${tabsHtml}
      ${body}
    </div>`;

    // Wire common interactions
    const diag = el.querySelector("#btlDiagramImg");
    if (diag) diag.onclick = () => window.StudioApp.openLightbox(diag.src);

    el.querySelectorAll(".qa-head").forEach(h => h.onclick = () => h.parentElement.classList.toggle("open"));
    el.querySelectorAll("[data-qsearch]").forEach(inp => inp.oninput = () => {
      const q = inp.value.toLowerCase();
      el.querySelectorAll(`#${inp.dataset.qsearch} .qa-item`).forEach(it => it.style.display = it.dataset.qtxt.includes(q) ? "" : "none");
    });
    el.querySelectorAll("[data-qall]").forEach(btn => btn.onclick = () => {
      const [id, open] = btn.dataset.qall.split(":");
      el.querySelectorAll(`#${id} .qa-item`).forEach(it => it.classList.toggle("open", open === "1"));
    });

    const bmBtn = el.querySelector("#bmPartBtn");
    if (bmBtn) bmBtn.onclick = () => {
      const d = active === "ext" ? BTL_EXT : BTL_PARTS.find(p => p.id === active);
      StudioState.toggleBookmark({ title: d.title, route: `#project/${active}`, kind: "Dự án BTL" });
      bmBtn.textContent = StudioState.isBookmarked(`#project/${active}`) ? "Đã lưu ★" : "Lưu Sổ tay ☆";
    };

    el.querySelectorAll("[data-copycode]").forEach(btn => btn.onclick = () => {
      const pre = el.querySelector(`#fcode-${btn.dataset.copycode}`);
      navigator.clipboard?.writeText(pre.textContent);
      btn.textContent = "Đã chép ✓";
      setTimeout(() => btn.textContent = "Chép", 1200);
    });
    el.querySelectorAll("[data-askcode]").forEach(btn => btn.onclick = () => {
      const d = active === "ext" ? BTL_EXT : BTL_PARTS.find(p => p.id === active);
      const f = d.files[Number(btn.dataset.askcode)];
      window.StudioApp.openMentorWith({ mode: "explain", language: "java", code: f.code, context: `8SYSTEM BTL · ${f.name}` });
    });

    el.querySelectorAll("[data-bchk]").forEach(cb => cb.onchange = () => {
      StudioState.toggleChecklist(active, Number(cb.dataset.bchk));
      project(el, active);
    });

    // Wire P3 AuctionManager.resolve() live simulator
    if (active === "p3" && el.querySelector("#simAutoBtn")) {
      let S;
      const price = () => S.bids.length ? S.bids[S.bids.length - 1].amount : S.opening;
      const leader = () => S.bids.length ? S.bids[S.bids.length - 1].bidder : null;
      const log = m => { const l = el.querySelector("#sLog"); l.textContent += m + "\n"; l.scrollTop = 1e9; };
      const show = () => {
        el.querySelector("#sState").textContent = `giá=${price()} · dẫn đầu=${leader() ?? "—"} · còn=${Math.round((S.end - S.now) / 1000)}s · [${S.bids.map(b => b.amount + (b.automatic ? "*" : "")).join(", ")}]`;
        el.querySelector("#sRules").textContent = S.rules.map(r => `${r.bidder}(trần ${r.maximum}, bước ${r.increment}, ưu tiên ${r.priority})`).join(" · ") || "—";
      };
      const reset = () => {
        S = { opening: Number(el.querySelector("#sOpen").value) || 100, end: (Number(el.querySelector("#sLeft").value) || 60) * 1000, now: 0, bids: [], rules: [] };
        el.querySelector("#sLog").textContent = `Khởi tạo phiên: opening=${S.opening}, còn ${S.end / 1000}s\n`;
        show();
      };
      const resolve = (history, rules) => {
        if (!(S.now < S.end)) throw "Phiên đã kết thúc.";
        const before = S.bids.length;
        const p = history.length ? history[history.length - 1].amount : S.opening;
        const lead = history.length ? history[history.length - 1].bidder : null;
        const q = [...rules].sort((a, b) => b.maximum - a.maximum || a.priority - b.priority);
        const first = q[0];
        if (first && first.maximum > p) {
          const rival = q.length > 1 ? q[1].maximum : 0;
          let target = p;
          if (first.bidder !== lead || rival >= target) {
            target = Math.min(first.maximum, Math.max(target, rival) + first.increment);
          }
          if (target > p) { history.push({ bidder: first.bidder, amount: target, automatic: true }); log(`  + Auto-bid: ${first.bidder} → ${target} (rival=${rival})`); }
        }
        if (history.length > before && S.end - S.now <= 10000) { S.end += 60000; log("  ⏱ Anti-sniping (≤10s) → end += 60s"); }
        S.bids = history; S.rules = rules;
        log(`  ✔ save(): giá=${price()}, dẫn=${leader()} → push "changed"`);
      };
      const act = kind => {
        S.now = S.end - Math.max(0, Number(el.querySelector("#sLeft").value) || 0) * 1000;
        const who = el.querySelector("#sWho").value.trim() || "user";
        const amt = Number(el.querySelector("#sAmt").value);
        const inc = Number(el.querySelector("#sInc").value);
        try {
          if (kind === "bid") {
            if (!(amt > price())) throw "Giá đặt phải lớn hơn giá hiện tại.";
            if (who === leader()) throw "Bạn đang dẫn đầu phiên.";
            log(`> bid(${who}, ${amt})`);
            resolve([...S.bids, { bidder: who, amount: amt, automatic: false }], S.rules);
          } else {
            if (!(amt > price() && inc > 0)) throw "Trần phải cao hơn giá hiện tại và bước giá dương.";
            const order = Math.max(0, ...S.rules.map(r => r.priority)) + 1;
            const rules = S.rules.filter(r => r.bidder !== who).concat({ bidder: who, maximum: amt, increment: inc, priority: order });
            log(`> autoBid(${who}, trần ${amt}, bước ${inc}, prio=${order})`);
            resolve([...S.bids], rules);
          }
        } catch (err) { log("✖ AuctionException: " + err); }
        el.querySelector("#sLeft").value = Math.round((S.end - S.now) / 1000);
        show();
      };
      el.querySelector("#simAutoBtn").onclick = () => act("auto");
      el.querySelector("#simBidBtn").onclick = () => act("bid");
      el.querySelector("#simResetBtn").onclick = reset;
      reset();
    }
  }

  // ==================== SLIDE DECK SYNC VIEWER ====================
  function slides(el, slideArg) {
    let slideNum = Math.max(1, Math.min(17, Number(slideArg) || 1));
    const scriptFor = n => {
      if (n >= 6 && n <= 7) return { part: BTL_PARTS[0], idx: n - 6 };
      if (n >= 8 && n <= 9) return { part: BTL_PARTS[1], idx: n - 8 };
      if (n >= 10 && n <= 12) return { part: BTL_PARTS[2], idx: n - 10 };
      if (n >= 13 && n <= 15) return { part: BTL_PARTS[3], idx: n - 13 };
      if (n >= 16 && n <= 17) return { part: BTL_EXT, idx: n - 16 };
      return null;
    };

    const draw = () => {
      const sc = scriptFor(slideNum);
      const url = StudioRunner.slideUrl(slideNum);
      const pdfUrl = StudioRunner.slidePdfUrl();
      el.innerHTML = `<div class="split-h" id="slideSplit">
        <div class="split-pane split-left" style="background:#030610;">
          <div class="pane-bar" style="justify-content:space-between;">
            <span class="pane-bar-title"><i data-lucide="presentation"></i> Slide Nhóm 8 (${slideNum}/17)</span>
            <div style="display:flex;gap:6px;">
              <a class="btn sm" href="${esc(url)}" target="_blank">Mở tab riêng ↗</a>
              <a class="btn sm" href="${esc(pdfUrl)}" target="_blank">PDF 16:9</a>
            </div>
          </div>
          <div style="flex:1;padding:10px;">
            <iframe class="slide-frame" id="slideIframe" src="${esc(url)}"></iframe>
          </div>
        </div>
        <div class="split-gutter"></div>
        <div class="split-pane split-right" style="background:var(--surface);">
          <div class="pane-bar"><span class="pane-bar-title">Điều hướng nhanh &amp; Lời dẫn đồng bộ</span></div>
          <div style="padding:16px;overflow-y:auto;flex:1;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
              ${[[1, "S1 · Bìa"], [3, "S3 · 6 bước"], [5, "S5 · Sơ đồ"], [6, "S6 · P1 Tuấn"], [8, "S8 · P2 Long"], [10, "S10 · P3 Tân"], [13, "S13 · P4 Tú"], [15, "S15 · Chạy/Test"], [16, "S16 · Mở rộng"]].map(([n, l]) =>
                `<button class="btn sm ${slideNum === n ? "primary" : ""}" data-sjump="${n}">${l}</button>`).join("")}
            </div>
            <div style="display:flex;gap:8px;margin-bottom:16px;">
              <button class="btn sm" id="sPrevBtn" ${slideNum <= 1 ? "disabled" : ""}>◀ Slide trước</button>
              <button class="btn sm primary" id="sNextBtn" ${slideNum >= 17 ? "disabled" : ""}>Slide tiếp ▶</button>
            </div>
            ${sc ? `<div class="panel" style="background:var(--surface-2);">
              <span class="badge primary" style="margin-bottom:8px;">${esc(sc.part.member)} · Slide ${slideNum}</span>
              <div style="font-size:14.2px;line-height:1.72;color:var(--text-1);">${sc.part.script[sc.idx]?.text || ""}</div>
            </div>` : `<div class="callout info"><strong>Slide ${slideNum} (Phần mở đầu chung):</strong> Nhấn phím mũi tên ← / → trong khung Slide bên trái hoặc dùng phím <code>N</code> ngay trên Slide để xem lời dẫn chi tiết.</div>`}
          </div>
        </div>
      </div>`;
      const cleanup = wireSplit(el.querySelector("#slideSplit"), "slides", 68);
      el.querySelectorAll("[data-sjump]").forEach(b => b.onclick = () => { slideNum = Number(b.dataset.sjump); draw(); });
      el.querySelector("#sPrevBtn").onclick = () => { if (slideNum > 1) { slideNum--; draw(); } };
      el.querySelector("#sNextBtn").onclick = () => { if (slideNum < 17) { slideNum++; draw(); } };
      return cleanup;
    };
    return draw();
  }

  // ==================== 10. AI MENTOR FULL SCREEN ====================
  function mentor(el) {
    const ai = StudioRunner.state.ai;
    el.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>AI Mentor · Giải thích code &amp; Gợi ý từng bước</h1>
          <p>Tích hợp trực tiếp phía máy chủ (<code>POST /api/mentor</code>) — tuyệt đối không để lộ API key ở trình duyệt.</p>
        </div>
        <span class="badge ${ai.configured ? "ok" : "warn"}">${ai.configured ? `Đã kết nối: ${esc(ai.provider)} (${esc(ai.model)})` : "Chưa cấu hình API key trên server"}</span>
      </div>
      ${!ai.configured ? `<div class="callout warn" style="margin-bottom:16px;">
        <strong>Hướng dẫn kích hoạt AI Mentor thật (1 phút):</strong>
        1) Mở thư mục <code>D:\\01.LTNC\\8System-Study-Studio\\</code>, sao chép <code>.env.example</code> thành <code>.env</code>.<br/>
        2) Điền <code>GEMINI_API_KEY=...</code> (hoặc <code>OPENAI_API_KEY=...</code>) vào tệp <code>.env</code>.<br/>
        3) Khởi động lại <code>start-studio.bat</code> (<code>node server.mjs</code>). API key chỉ được đọc ở Node backend, không bao giờ gửi xuống trình duyệt.
      </div>` : ""}
      <div class="grid g-aside">
        <div class="panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <select class="select" id="mMode" style="width:190px;">
              <option value="explain">Giải thích từng dòng</option>
              <option value="hint">Gợi ý Socratic (không lộ đáp án)</option>
              <option value="review">Soát lỗi biên &amp; Big-O</option>
              <option value="defense">Luyện hỏi bảo vệ BTL</option>
            </select>
            <select class="select" id="mLang" style="width:140px;">
              <option value="java">Java</option><option value="python">Python</option><option value="cpp">C++</option><option value="javascript">JavaScript</option><option value="sql">SQL</option>
            </select>
          </div>
          <textarea class="textarea mono" id="mCode" style="min-height:140px;" placeholder="Dán đoạn code bạn muốn AI Mentor phân tích (tùy chọn)…"></textarea>
          <input class="input" id="mQuestion" placeholder="Câu hỏi của bạn (VD: Tại sao resolve() dùng PriorityQueue thay vì vòng lặp?)" />
          <div style="display:flex;justify-content:flex-end;">
            <button class="btn primary" id="mSendBtn"><i data-lucide="sparkles"></i> Gửi AI Mentor</button>
          </div>
        </div>
        <div class="panel" style="display:flex;flex-direction:column;min-height:360px;">
          <div class="sec-title"><span>Phản hồi từ AI Mentor</span></div>
          <div id="mReply" style="flex:1;overflow-y:auto;font-size:14px;line-height:1.65;white-space:pre-wrap;color:var(--text-2);">Nhập câu hỏi hoặc dán code bên trái rồi nhấn "Gửi AI Mentor". Bạn cũng có thể mở ngăn kéo AI Mentor nhanh ở góc trên bên phải bất kỳ lúc nào.</div>
        </div>
      </div>
    </div>`;

    el.querySelector("#mSendBtn").onclick = async () => {
      const btn = el.querySelector("#mSendBtn");
      const out = el.querySelector("#mReply");
      const message = el.querySelector("#mQuestion").value.trim() || "Hãy giải thích đoạn code này và chỉ ra các điểm cần lưu ý.";
      btn.disabled = true;
      out.textContent = "Đang gọi AI Mentor qua backend proxy…";
      const res = await StudioRunner.askMentor({
        mode: el.querySelector("#mMode").value,
        language: el.querySelector("#mLang").value,
        code: el.querySelector("#mCode").value,
        message
      });
      btn.disabled = false;
      out.textContent = res.reply || ("⚠ " + (res.error || "Không nhận được phản hồi."));
    };
  }

  // ==================== 11. NOTES & BOOKMARKS ====================
  function notes(el) {
    let editId = null;
    function draw() {
      const st = StudioState.get();
      const sorted = [...st.notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updatedAt - a.updatedAt);
      const activeNote = sorted.find(n => n.id === editId) || sorted[0] || null;
      if (activeNote) editId = activeNote.id;

      el.innerHTML = `<div class="page">
        <div class="page-head">
          <div>
            <h1>Sổ tay kiến thức &amp; Bài học đã lưu</h1>
            <p>Lưu riêng theo hồ sơ <strong>${esc(st.profile.name)}</strong>. Xuất/nhập tệp JSON để sao lưu bất kỳ lúc nào.</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn sm" id="exportJsonBtn">Xuất JSON sao lưu</button>
            <button class="btn primary sm" id="newNoteBtn"><i data-lucide="plus"></i> Ghi chú mới</button>
          </div>
        </div>

        <div class="grid g-aside" style="margin-bottom:18px;">
          <div class="panel">
            <div class="sec-title"><span>Trình soạn ghi chú</span>
              ${activeNote ? `<div style="display:flex;gap:6px;"><button class="btn sm" id="pinNoteBtn">${activeNote.pinned ? "Bỏ ghim" : "Ghim lên đầu"}</button><button class="btn sm danger" id="delNoteBtn">Xóa</button></div>` : ""}
            </div>
            <div style="display:grid;gap:10px;">
              <div class="grid g2">
                <input class="input" id="nTitle" placeholder="Tiêu đề ghi chú…" value="${esc(activeNote?.title || "")}" />
                <input class="input" id="nTag" placeholder="Thẻ (VD: p3, oop, sql, slide)…" value="${esc(activeNote?.tag || "")}" />
              </div>
              <textarea class="textarea" id="nBody" style="min-height:220px;" placeholder="Ghi lại ý khó nhớ, câu trả lời phản biện hoặc đoạn code quan trọng…">${esc(activeNote?.content || "")}</textarea>
              <div style="display:flex;justify-content:flex-end;">
                <button class="btn primary" id="saveNoteBtn">Lưu ghi chú</button>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="sec-title"><span>Danh sách ghi chú (${sorted.length})</span></div>
            <div style="display:grid;gap:8px;max-height:330px;overflow-y:auto;">
              ${sorted.map(n => `<button class="panel interactive" data-nselect="${n.id}" style="text-align:left;padding:10px 12px;background:${n.id === editId ? "var(--primary-soft)" : "var(--surface-2)"};">
                <div style="display:flex;justify-content:space-between;gap:6px;">
                  <strong style="color:var(--text-1);font-size:13.5px;">${n.pinned ? "📌 " : ""}${esc(n.title)}</strong>
                  <span class="badge">${esc(n.tag || "chung")}</span>
                </div>
                <div style="font-size:12px;color:var(--text-3);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(n.content)}</div>
              </button>`).join("") || `<div class="muted">Chưa có ghi chú nào.</div>`}
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="sec-title"><span>Bài học &amp; Mục đã đánh dấu (${st.bookmarks.length})</span></div>
          ${st.bookmarks.length ? `<div class="grid g3">${st.bookmarks.map(b => `<div class="panel" style="background:var(--surface-2);display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <span class="badge primary" style="margin-bottom:4px;">${esc(b.kind)}</span>
              <div><a href="${esc(b.route)}" style="font-weight:600;color:var(--text-1);">${esc(b.title)}</a></div>
            </div>
            <button class="btn sm ghost" data-rmbm="${esc(b.route)}">✕</button>
          </div>`).join("")}</div>` : `<div style="font-size:13.5px;color:var(--text-3);">Chưa lưu bài nào. Bấm nút "Lưu bài ☆" ở bất kỳ bài học hoặc phần dự án BTL nào để ghim tại đây.</div>`}
        </div>
      </div>`;

      el.querySelector("#newNoteBtn").onclick = () => {
        StudioState.saveNote({ title: "Ghi chú mới", tag: st.profile.focusPart || "chung", content: "" });
        editId = StudioState.get().notes[0].id;
        draw();
      };
      el.querySelector("#saveNoteBtn").onclick = () => {
        StudioState.saveNote({
          id: activeNote?.id,
          title: el.querySelector("#nTitle").value.trim() || "Không tiêu đề",
          tag: el.querySelector("#nTag").value.trim() || "chung",
          content: el.querySelector("#nBody").value
        });
        window.StudioToast?.("Đã lưu ghi chú");
        draw();
      };
      const pinBtn = el.querySelector("#pinNoteBtn");
      if (pinBtn) pinBtn.onclick = () => { StudioState.saveNote({ id: activeNote.id, pinned: !activeNote.pinned }); draw(); };
      const delBtn = el.querySelector("#delNoteBtn");
      if (delBtn) delBtn.onclick = () => { StudioState.deleteNote(activeNote.id); editId = null; draw(); };
      el.querySelectorAll("[data-nselect]").forEach(b => b.onclick = () => { editId = b.dataset.nselect; draw(); });
      el.querySelectorAll("[data-rmbm]").forEach(b => b.onclick = () => { StudioState.toggleBookmark({ route: b.dataset.rmbm }); draw(); });
      el.querySelector("#exportJsonBtn").onclick = () => {
        const blob = new Blob([JSON.stringify(StudioState.get(), null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `8system-progress-${st.profile.id}.json`;
        a.click();
      };
    }
    draw();
  }

  // ==================== 12. STATS, XP, LEVEL, STREAK & ACHIEVEMENTS ====================
  function stats(el) {
    const st = StudioState.get();
    const lv = StudioState.levelInfo();
    const streak = StudioState.calcStreak();
    const weak = StudioState.getWeakAnalysis();

    el.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>Thống kê học tập, XP &amp; Huy hiệu</h1>
          <p>Toàn bộ số liệu được tổng hợp trực tiếp từ hoạt động thật của <strong>${esc(st.profile.name)}</strong>.</p>
        </div>
      </div>

      <div class="grid g4" style="margin-bottom:16px;">
        <div class="panel"><div style="font-size:12px;color:var(--text-3);">Cấp độ</div><div style="font-size:28px;font-weight:800;color:var(--primary-hover);">Level ${lv.level}</div><div style="font-size:12.5px;color:var(--text-3);">${lv.xp} tổng XP</div></div>
        <div class="panel"><div style="font-size:12px;color:var(--text-3);">Chuỗi học tập</div><div style="font-size:28px;font-weight:800;color:var(--amber);">${streak} ngày</div><div style="font-size:12.5px;color:var(--text-3);">${Object.keys(st.activity).length} ngày có hoạt động</div></div>
        <div class="panel"><div style="font-size:12px;color:var(--text-3);">Lượt chạy Sandbox</div><div style="font-size:28px;font-weight:800;color:var(--cyan);">${st.runs || 0}</div><div style="font-size:12.5px;color:var(--text-3);">${st.solvedChallenges.length}/${STUDIO_DATA.CHALLENGES.length} bài thuật toán PASS</div></div>
        <div class="panel"><div style="font-size:12px;color:var(--text-3);">Lượt thi/luyện Quiz</div><div style="font-size:28px;font-weight:800;color:var(--emerald);">${st.quizHistory.length}</div><div style="font-size:12.5px;color:var(--text-3);">${st.achievements.length}/${STUDIO_DATA.ACHIEVEMENTS.length} huy hiệu đã mở</div></div>
      </div>

      <div class="grid g2" style="margin-bottom:16px;">
        <div class="panel">
          <div class="sec-title"><span>Độ thành thạo theo chủ đề (từ Quiz cân độ dài)</span></div>
          <div style="display:grid;gap:10px;">
            ${weak.topics.map(t => `<div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
                <span style="color:var(--text-1);font-weight:500;">${esc(t.label)}</span>
                <span class="mono" style="color:${t.mastery === null ? "var(--text-4)" : t.mastery >= 80 ? "var(--emerald)" : t.mastery >= 60 ? "var(--amber)" : "var(--rose)"};">${t.mastery === null ? "Chưa thử" : `${t.mastery}% (${t.correct}/${t.attempts})`}</span>
              </div>
              <div class="xp-bar"><i style="width:${t.mastery ?? 0}%;background:${t.mastery !== null && t.mastery < 60 ? "var(--rose)" : "var(--primary)"};"></i></div>
            </div>`).join("")}
          </div>
        </div>
        <div class="panel">
          <div class="sec-title"><span>Lịch sử hoạt động 28 ngày</span></div>
          ${renderHeatmap(st.activity)}
          <div style="margin-top:14px;">
            <div style="font-size:13px;font-weight:600;color:var(--text-1);margin-bottom:6px;">Lượt Quiz gần đây</div>
            ${st.quizHistory.slice(0, 4).map(h => `<div style="display:flex;justify-content:space-between;font-size:12.8px;padding:5px 0;border-bottom:1px solid var(--border);">
              <span>${h.mode === "exam" ? "Thi thử" : "Luyện tập"} · ${esc(h.topic)}</span>
              <strong class="mono">${h.score}/${h.total}</strong>
            </div>`).join("") || `<div style="font-size:12.8px;color:var(--text-3);">Chưa có lượt làm bài nào.</div>`}
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="sec-title"><span>Huy hiệu thành tích (Achievements)</span></div>
        <div class="grid g4">
          ${STUDIO_DATA.ACHIEVEMENTS.map(a => {
            const got = st.achievements.includes(a.id);
            return `<div class="panel" style="background:var(--surface-2);opacity:${got ? 1 : 0.55};border-color:${got ? "rgba(16,185,129,0.45)" : "var(--border)"};">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span class="badge ${got ? "ok" : ""}">${got ? "Đã mở khóa" : "Chưa mở"}</span>
                <span class="mono" style="font-size:12px;color:var(--amber);">+${a.xp} XP</span>
              </div>
              <strong style="color:var(--text-1);display:block;margin-bottom:4px;">${esc(a.title)}</strong>
              <div style="font-size:12.5px;color:var(--text-3);">${esc(a.desc)}</div>
            </div>`;
          }).join("")}
        </div>
      </div>
    </div>`;
  }

  // ==================== 13. SMART WEAK-TOPIC REVIEW ====================
  function review(el) {
    const st = StudioState.get();
    const { topics, weakQuestions } = StudioState.getWeakAnalysis();
    const focus = st.profile.focusPart || "p3";
    const part = BTL_PARTS.find(p => p.id === focus) || BTL_PARTS[2];
    const doneSet = new Set(st.btlChecklist[focus] || []);
    const unchecked = part.checklist.map((c, i) => ({ c, i })).filter(x => !doneSet.has(x.i));

    el.innerHTML = `<div class="page">
      <div class="page-head">
        <div>
          <h1>Ôn tập thông minh dựa trên kiến thức còn yếu</h1>
          <p>Phân tích tự động các câu trả lời sai gần đây, tỉ lệ đúng thấp (&lt; 75%) và các mục checklist bảo vệ chưa hoàn thành.</p>
        </div>
        ${weakQuestions.length
          ? `<a class="btn primary" href="#quiz/weak"><i data-lucide="zap"></i> Luyện ngay ${weakQuestions.length} câu yếu</a>`
          : `<a class="btn primary" href="#quiz"><i data-lucide="target"></i> Làm Quiz đánh giá năng lực</a>`}
      </div>

      <div class="grid g2" style="margin-bottom:16px;">
        <div class="panel">
          <div class="sec-title"><span>Xếp hạng chủ đề cần ưu tiên ôn</span></div>
          <div style="display:grid;gap:10px;">
            ${topics.map(t => {
              const badge = t.mastery === null ? `<span class="badge">Chưa kiểm tra</span>`
                : t.mastery < 60 ? `<span class="badge err">Ưu tiên cao (${t.mastery}%)</span>`
                : t.mastery < 80 ? `<span class="badge warn">Cần củng cố (${t.mastery}%)</span>`
                : `<span class="badge ok">Vững (${t.mastery}%)</span>`;
              return `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border);">
                <div>
                  <strong style="color:var(--text-1);font-size:13.8px;">${esc(t.label)}</strong>
                  <div style="font-size:12px;color:var(--text-3);">${t.attempts ? `${t.correct} đúng / ${t.wrong} sai` : "Chưa làm câu nào ở chủ đề này"}</div>
                </div>
                ${badge}
              </div>`;
            }).join("")}
          </div>
        </div>

        <div class="panel">
          <div class="sec-title"><span>Mục bảo vệ chưa đánh dấu (${part.short} · ${part.nick})</span><a href="#project/${focus}" style="font-size:13px;">Mở phần ${part.short}</a></div>
          ${unchecked.length
            ? `<div style="display:grid;gap:8px;">${unchecked.map(u => `<div class="callout warn" style="margin:0;padding:9px 12px;font-size:13.4px;">• ${esc(u.c)}</div>`).join("")}</div>`
            : `<div class="callout ok">Bạn đã hoàn thành 100% checklist phần ${part.short}!</div>`}
        </div>
      </div>

      <div class="panel">
        <div class="sec-title"><span>Danh sách câu hỏi yếu cần ôn lại (${weakQuestions.length})</span></div>
        ${weakQuestions.length
          ? `<div style="display:grid;gap:10px;">${weakQuestions.map(q => `<div class="panel" style="background:var(--surface-2);">
              <span class="badge err" style="margin-bottom:6px;">${esc(q.tag)}</span>
              <div style="font-weight:600;color:var(--text-1);margin-bottom:6px;">${esc(q.q)}</div>
              <div style="font-size:13.2px;color:var(--text-3);"><strong>Ghi nhớ cốt lõi:</strong> ${esc(q.e)}</div>
            </div>`).join("")}</div>`
          : `<div style="font-size:13.8px;color:var(--text-3);">Tuyệt vời — hiện chưa có câu hỏi yếu nào trong hồ sơ của bạn. Hãy làm thêm bài <a href="#quiz">Thi thử tính giờ</a> để hệ thống tiếp tục theo dõi.</div>`}
      </div>
    </div>`;
  }

  return {
    dashboard, languages, roadmap, lesson, ide, challenges, visualizer, quiz, project, slides, mentor, notes, stats, review
  };
})();
