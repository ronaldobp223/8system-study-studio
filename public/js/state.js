// Per-user progress persistence, XP/Level/Streak/Achievements, Weak-Topic Engine & 8SYSTEM Defense Sprint State
window.StudioState = (() => {
  const DEFAULT_PROFILES = [
    { id: "tan", name: "Nguyễn Ngọc Tân", short: "Tân", role: "P3 + Mở rộng", mssv: "25020798", focusPart: "p3" },
    { id: "tu", name: "Nguyễn Tuấn Tú", short: "Tú", role: "P4 · Mạng & DB", mssv: "25020803", focusPart: "p4" },
    { id: "tuan", name: "Nguyễn Khắc Anh Tuấn", short: "Tuấn", role: "P1 · JavaFX", mssv: "25020810", focusPart: "p1" },
    { id: "long", name: "Nguyễn Đình Hải Long", short: "Long", role: "P2 · OOP & Auth", mssv: "25020678", focusPart: "p2" }
  ];

  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  function emptyState(profile) {
    return {
      profile,
      xp: 0,
      runs: 0,
      vizUsed: 0,
      weakReviewsDone: 0,
      activity: {},
      completedLessons: [],
      solvedChallenges: [],
      roadmapStatus: {},
      btlChecklist: {},
      quizStats: {},
      quizHistory: [],
      notes: [
        {
          id: "welcome-note",
          title: `Ghi chú trọng tâm bảo vệ — ${profile.short} (${profile.role})`,
          tag: profile.focusPart || "chung",
          pinned: true,
          updatedAt: Date.now(),
          content: `• Luồng 6 bước: RoomController → AuctionClient → AuctionServer → AuctionManager → AuctionStore → Push "changed".\n• Mật khẩu demo: nhaban / nguoimua / admin — Phien08demo.\n• Ngày bảo vệ dự kiến: 19/12/2026 — tập trung nhóm S và A trước trong Defense Sprint.`
        }
      ],
      bookmarks: [],
      savedCode: {},
      achievements: [],
      // === 8SYSTEM Defense Sprint Per-User Independent State ===
      sprintDrafts: {},          // { [problemId]: javaCode }
      sprintProgress: {},        // { [problemId]: { completed, accepted, independent, mastered, explainDone, attempts, wrongCount, hintsMaxUsed, lastVerdict, lastMode, lastAt, bestMs } }
      sprintSubmissions: [],     // [{ submissionId, submittedAt, problemId, verdict, ok, passedCount, total, compileMs, runMs, mode, hintsUsed, durationSec }]
      sprintSettings: { dailyHours: 2.5, missedDays: [] },
      oralProgress: {},          // { [qId]: { status: 'unseen'|'weak'|'confident', attempts, lastAt } }
      defenseExams: {},          // { [examProblemId]: { passed, verdict, passedCount, total, durationSec, submittedAt } }
      sprintStudySeconds: 0,
      updatedAt: Date.now()
    };
  }

  let profiles = loadProfiles();
  let activeId = localStorage.getItem("studio:v2:activeUser") || "tan";
  if (!profiles.find(p => p.id === activeId)) activeId = profiles[0].id;
  let state = loadLocal(activeId);
  let listeners = new Set();
  let syncTimer = null;

  function loadProfiles() {
    try {
      const saved = JSON.parse(localStorage.getItem("studio:v2:profiles"));
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {}
    return [...DEFAULT_PROFILES];
  }

  function loadLocal(uid) {
    const prof = profiles.find(p => p.id === uid) || profiles[0];
    try {
      const raw = JSON.parse(localStorage.getItem("studio:v2:user:" + uid));
      if (raw && typeof raw === "object") {
        const base = emptyState(prof);
        return {
          ...base,
          ...raw,
          profile: prof,
          sprintSettings: { ...base.sprintSettings, ...(raw.sprintSettings || {}) }
        };
      }
    } catch {}
    return emptyState(prof);
  }

  function save() {
    state.updatedAt = Date.now();
    try { localStorage.setItem("studio:v2:user:" + activeId, JSON.stringify(state)); } catch {}
    listeners.forEach(fn => fn(state));
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      if (window.StudioRunner?.apiBase) {
        fetch(`${window.StudioRunner.apiBase}/api/progress/${encodeURIComponent(activeId)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(state)
        }).catch(() => {});
      }
    }, 500);
  }

  async function syncFromServer(uid = activeId) {
    if (!window.StudioRunner?.apiBase) return;
    try {
      const resp = await fetch(`${window.StudioRunner.apiBase}/api/progress/${encodeURIComponent(uid)}`);
      if (!resp.ok) return;
      const json = await resp.json();
      if (json.exists && json.data && (json.data.updatedAt || 0) > (state.updatedAt || 0)) {
        const prof = profiles.find(p => p.id === uid) || profiles[0];
        const base = emptyState(prof);
        state = {
          ...base,
          ...json.data,
          profile: prof,
          sprintSettings: { ...base.sprintSettings, ...(json.data.sprintSettings || {}) }
        };
        localStorage.setItem("studio:v2:user:" + uid, JSON.stringify(state));
        listeners.forEach(fn => fn(state));
      }
    } catch {}
  }

  function touchActivity(weight = 1) {
    const k = todayKey();
    state.activity[k] = (state.activity[k] || 0) + weight;
  }

  function calcStreak() {
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if ((state.activity[k] || 0) > 0) streak++;
      else if (i > 0) break;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function levelInfo() {
    const xp = state.xp || 0;
    const level = Math.floor(xp / 200) + 1;
    const inLevel = xp % 200;
    return { level, xp, inLevel, nextLevelXp: 200, pct: Math.round((inLevel / 200) * 100) };
  }

  function unlock(id) {
    if (state.achievements.includes(id)) return;
    const def = (window.STUDIO_DATA?.ACHIEVEMENTS || []).find(a => a.id === id);
    if (!def) return;
    state.achievements.push(id);
    state.xp += def.xp;
    window.StudioToast?.(`Mở khóa huy hiệu: ${def.title} (+${def.xp} XP)`);
  }

  function checkAchievements() {
    if (state.runs >= 1) unlock("first-run");
    if (state.completedLessons.length >= 1) unlock("first-lesson");
    if (state.solvedChallenges.length >= 1 || Object.values(state.sprintProgress || {}).some(p => p.accepted)) unlock("algo-solver");
    if (state.vizUsed >= 1) unlock("visualizer-pro");
    if ((state.notes.length + state.bookmarks.length) >= 2) unlock("note-keeper");
    if (state.weakReviewsDone >= 1) unlock("weak-conqueror");
    const focus = state.profile.focusPart;
    const part = (window.BTL_PARTS || []).find(p => p.id === focus);
    if (part && (state.btlChecklist[focus]?.length || 0) >= part.checklist.length) unlock("defense-ready");
  }

  function awardXp(amount, label) {
    touchActivity(1);
    if (amount > 0) {
      state.xp += amount;
      if (label) window.StudioToast?.(`+${amount} XP · ${label}`);
    }
    checkAchievements();
    save();
  }

  function recordRun() {
    state.runs = (state.runs || 0) + 1;
    touchActivity(1);
    checkAchievements();
    save();
  }

  function recordLessonComplete(lessonId, xp) {
    if (!state.completedLessons.includes(lessonId)) {
      state.completedLessons.push(lessonId);
      awardXp(xp || 50, "Hoàn thành bài học");
    } else {
      touchActivity(1);
      save();
    }
  }

  function recordChallengeSolved(chId, xp) {
    if (!state.solvedChallenges.includes(chId)) {
      state.solvedChallenges.push(chId);
      awardXp(xp || 60, "Vượt qua 100% test case");
    } else {
      touchActivity(1);
      save();
    }
  }

  // ==================== DEFENSE SPRINT MASTERY & TRACKING ====================
  function evaluateMastery(prob, entry) {
    if (!entry || !entry.accepted) return false;
    if (prob && prob.priority === "S") {
      // Section 14: S-priority requires Accepted + Independent (0 hints) + Follow-up explanation check
      return Boolean(entry.accepted && entry.independent && entry.explainDone);
    }
    return Boolean(entry.accepted && (entry.independent || entry.explainDone));
  }

  function recordSprintSubmission(problem, result, { mode = "practice", hintsUsed = 0, durationSec = 0 } = {}) {
    if (!problem || !result) return;
    const pid = problem.id;
    const prev = state.sprintProgress[pid] || {
      completed: false, accepted: false, independent: false, mastered: false,
      explainDone: false, attempts: 0, wrongCount: 0, hintsMaxUsed: 0,
      lastVerdict: "", lastMode: mode, lastAt: 0, bestMs: null
    };
    const isAccepted = result.verdict === "Accepted" && Boolean(result.ok);
    const wasAccepted = prev.accepted;
    const wasMastered = prev.mastered;

    prev.attempts += 1;
    if (!isAccepted && result.verdict !== "Server Offline") prev.wrongCount += 1;
    prev.hintsMaxUsed = Math.max(prev.hintsMaxUsed || 0, Number(hintsUsed || 0));
    prev.lastVerdict = result.verdict || "Unknown";
    prev.lastMode = mode;
    prev.lastAt = Date.now();
    if (isAccepted) {
      prev.accepted = true;
      prev.completed = true;
      const runMs = result.runMs || 0;
      if (prev.bestMs === null || runMs < prev.bestMs) prev.bestMs = runMs;
      if (hintsUsed === 0 && (mode === "mastery" || mode === "defense" || mode === "practice")) {
        prev.independent = true;
      }
    }
    prev.mastered = evaluateMastery(problem, prev);
    state.sprintProgress[pid] = prev;

    const sub = result.submission || {
      submissionId: "loc_" + Date.now().toString(36),
      submittedAt: Date.now(),
      problemId: pid,
      verdict: result.verdict,
      ok: isAccepted,
      passedCount: result.passedCount || 0,
      total: result.total || problem.totalTests || 0,
      compileMs: result.compileMs || 0,
      runMs: result.runMs || 0,
      mode,
      hintsUsed,
      durationSec
    };
    state.sprintSubmissions = [sub, ...(state.sprintSubmissions || [])].slice(0, 300);
    state.sprintStudySeconds = (state.sprintStudySeconds || 0) + Math.max(0, Math.min(3600, Number(durationSec || 0)));

    if (problem.category === "exam") {
      state.defenseExams[pid] = {
        passed: isAccepted,
        verdict: result.verdict,
        passedCount: result.passedCount || 0,
        total: result.total || problem.totalTests || 0,
        durationSec,
        submittedAt: Date.now()
      };
    }

    touchActivity(2);
    if (isAccepted && !wasAccepted) {
      const xpGain = problem.priority === "S" ? 80 : problem.priority === "A" ? 60 : 40;
      state.xp += xpGain;
      window.StudioToast?.(`Accepted ${pid}! +${xpGain} XP`);
    }
    if (prev.mastered && !wasMastered) {
      state.xp += 40;
      window.StudioToast?.(`Thành thạo (Mastered) ${pid}! +40 XP`);
    }
    checkAchievements();
    save();
    return prev;
  }

  function markSprintExplained(problemId) {
    const prob = (window.SPRINT_DATA?.problems || []).find(p => p.id === problemId);
    const prev = state.sprintProgress[problemId] || {
      completed: false, accepted: false, independent: false, mastered: false,
      explainDone: false, attempts: 0, wrongCount: 0, hintsMaxUsed: 0,
      lastVerdict: "", lastMode: "guided", lastAt: Date.now(), bestMs: null
    };
    const wasMastered = prev.mastered;
    prev.explainDone = true;
    prev.mastered = evaluateMastery(prob, prev);
    state.sprintProgress[problemId] = prev;
    if (prev.mastered && !wasMastered) {
      state.xp += 40;
      window.StudioToast?.(`Đã đạt Mastered cho ${problemId}! +40 XP`);
    }
    touchActivity(1);
    save();
    return prev;
  }

  function setOralStatus(qId, status) {
    const cur = state.oralProgress[qId] || { status: "unseen", attempts: 0, lastAt: 0 };
    cur.status = status;
    cur.attempts += 1;
    cur.lastAt = Date.now();
    state.oralProgress[qId] = cur;
    touchActivity(1);
    if (status === "confident" && cur.attempts === 1) state.xp += 10;
    save();
  }

  function setDailyHours(hours) {
    const h = Math.max(0.5, Math.min(10, Number(hours) || 2.5));
    state.sprintSettings = { ...(state.sprintSettings || {}), dailyHours: h };
    save();
  }

  function toggleMissedDay(dayNum) {
    const cur = new Set(state.sprintSettings?.missedDays || []);
    if (cur.has(dayNum)) cur.delete(dayNum); else cur.add(dayNum);
    state.sprintSettings = { ...(state.sprintSettings || {}), missedDays: [...cur].sort((a, b) => a - b) };
    save();
  }

  function getMemberSprintMetrics(memberId, stateObj = null) {
    const st = stateObj || (memberId === activeId ? state : loadLocal(memberId));
    const allProbs = window.SPRINT_DATA?.problems || [];
    const mine = allProbs.filter(p => p.member === memberId);
    const mandatory = mine.filter(p => p.mandatory);
    const backup = mine.filter(p => !p.mandatory);
    const sProbs = mandatory.filter(p => p.priority === "S");
    const exams = mandatory.filter(p => p.category === "exam");
    const prog = st.sprintProgress || {};

    const acceptedMandatory = mandatory.filter(p => prog[p.id]?.accepted).length;
    const independentMandatory = mandatory.filter(p => prog[p.id]?.independent).length;
    const masteredMandatory = mandatory.filter(p => prog[p.id]?.mastered).length;
    const sAccepted = sProbs.filter(p => prog[p.id]?.accepted).length;
    const sMastered = sProbs.filter(p => prog[p.id]?.mastered).length;
    const backupAccepted = backup.filter(p => prog[p.id]?.accepted).length;
    const examsPassed = exams.filter(p => prog[p.id]?.accepted).length;

    const myOrals = (window.SPRINT_ORAL_QUESTIONS || []).filter(q => q.member === memberId);
    const sharedOrals = (window.SPRINT_ORAL_QUESTIONS || []).filter(q => q.member === "shared");
    const oralProg = st.oralProgress || {};
    const oralConfident = myOrals.filter(q => oralProg[q.id]?.status === "confident").length;
    const sharedConfident = sharedOrals.filter(q => oralProg[q.id]?.status === "confident").length;
    const oralWeak = [...myOrals, ...sharedOrals].filter(q => oralProg[q.id]?.status === "weak");

    // Practice readiness score (0..100) from real tracked data (NOT an exam grade guarantee!)
    const mandRatio = mandatory.length ? acceptedMandatory / mandatory.length : 0;
    const sMastRatio = sProbs.length ? sMastered / sProbs.length : 0;
    const indepRatio = mandatory.length ? independentMandatory / mandatory.length : 0;
    const examRatio = exams.length ? examsPassed / exams.length : 0;
    const oralRatio = myOrals.length ? oralConfident / myOrals.length : 0;
    const readiness = Math.round(mandRatio * 30 + sMastRatio * 25 + indepRatio * 15 + examRatio * 15 + oralRatio * 15);

    const weakProblems = mandatory.filter(p => {
      const e = prog[p.id];
      if (!e) return false;
      return (!e.accepted && e.wrongCount >= 1) || (e.accepted && e.hintsMaxUsed >= 2 && !e.independent) || (p.priority === "S" && e.accepted && !e.mastered);
    });

    return {
      memberId,
      totalMine: mine.length,
      mandatoryTotal: mandatory.length,
      backupTotal: backup.length,
      acceptedMandatory,
      independentMandatory,
      masteredMandatory,
      sTotal: sProbs.length,
      sAccepted,
      sMastered,
      backupAccepted,
      examsTotal: exams.length,
      examsPassed,
      oralTotal: myOrals.length,
      oralConfident,
      sharedTotal: sharedOrals.length,
      sharedConfident,
      oralWeak,
      weakProblems,
      missingMandatory: mandatory.filter(p => !prog[p.id]?.accepted),
      unmasteredS: sProbs.filter(p => !prog[p.id]?.mastered),
      readiness,
      studyMinutes: Math.round((st.sprintStudySeconds || 0) / 60)
    };
  }

  // Dynamic 7-day scheduler: respects adjustable dailyHours and auto-rebalances missedDays prioritizing S -> A
  function computeDynamicSchedule(memberId) {
    const plan = window.SPRINT_DATA?.sevenDayPlan || [];
    const allMine = (window.SPRINT_DATA?.problems || []).filter(p => p.member === memberId && p.mandatory);
    const prog = state.sprintProgress || {};
    const dailyMin = Math.round((state.sprintSettings?.dailyHours || 2.5) * 60);
    const missed = new Set(state.sprintSettings?.missedDays || []);

    const prioRank = { S: 0, A: 1, B: 2 };
    const sortByPrio = arr => [...arr].sort((a, b) => (prioRank[a.priority] - prioRank[b.priority]) || a.id.localeCompare(b.id));

    // Initial bucket per day based on category mapping
    const dayBuckets = plan.map(d => ({
      ...d,
      missed: missed.has(d.day),
      problems: sortByPrio(allMine.filter(p => d.categories.includes(p.category))),
      rebalancedIn: []
    }));

    // Collect uncompleted mandatory tasks from missed days, prioritized S -> A
    const overflow = [];
    for (const d of dayBuckets) {
      if (d.missed) {
        const carry = d.problems.filter(p => !prog[p.id]?.accepted);
        overflow.push(...carry);
        d.problems = [];
      }
    }
    const activeDays = dayBuckets.filter(d => !d.missed);
    if (overflow.length && activeDays.length) {
      const sortedCarry = sortByPrio(overflow);
      for (const prob of sortedCarry) {
        // Place in active day with lowest current total minutes (preferring days 1..6 over rehearsal day 7 when possible)
        const candidates = activeDays.filter(d => d.day <= 6);
        const pool = candidates.length ? candidates : activeDays;
        pool.sort((a, b) => {
          const ma = a.problems.reduce((s, x) => s + x.targetMinutes, 0);
          const mb = b.problems.reduce((s, x) => s + x.targetMinutes, 0);
          return ma - mb;
        });
        pool[0].problems.push(prob);
        pool[0].rebalancedIn.push(prob.id);
      }
    }

    return dayBuckets.map(d => {
      const sorted = sortByPrio(d.problems);
      const estMin = sorted.reduce((s, p) => s + p.targetMinutes, 0);
      const doneCnt = sorted.filter(p => prog[p.id]?.accepted).length;
      return { ...d, problems: sorted, estMinutes: estMin, dailyBudgetMin: dailyMin, overBudget: !d.missed && estMin > dailyMin, doneCount: doneCnt };
    });
  }

  function recordQuizAnswer(q, isCorrect) {
    const cur = state.quizStats[q.id] || { topic: q.topic, attempts: 0, correct: 0, wrong: 0, lastAt: 0, lastWrongAt: 0 };
    cur.attempts += 1;
    if (isCorrect) cur.correct += 1;
    else { cur.wrong += 1; cur.lastWrongAt = Date.now(); }
    cur.lastAt = Date.now();
    state.quizStats[q.id] = cur;
    touchActivity(1);
    save();
  }

  function finishQuizSession({ mode, topic, score, total, isWeakReview }) {
    state.quizHistory.unshift({ at: Date.now(), mode, topic, score, total });
    if (state.quizHistory.length > 40) state.quizHistory.length = 40;
    const pct = total ? Math.round((score / total) * 100) : 0;
    if (pct >= 80 && total >= 4) unlock("quiz-sharpshooter");
    if (isWeakReview && score > 0) state.weakReviewsDone = (state.weakReviewsDone || 0) + 1;
    awardXp(score * 15, `Trắc nghiệm ${score}/${total}`);
  }

  function getWeakAnalysis() {
    const bank = window.STUDIO_DATA?.QUIZ_BANK || [];
    const topicLabels = {
      p1: "P1 · JavaFX Client", p2: "P2 · OOP & Bảo mật", p3: "P3 · Nghiệp vụ & Concurrency",
      p4: "P4 · TCP Socket, SQLite & CI", ext: "Mở rộng · OTP, PKCE, Admin", cs: "CS Core · Java, DSA & SQL"
    };
    const byTopic = {};
    for (const [k, label] of Object.entries(topicLabels)) {
      byTopic[k] = { topic: k, label, attempts: 0, correct: 0, wrong: 0, mastery: null, weakQuestions: [] };
    }
    for (const q of bank) {
      const st = state.quizStats[q.id];
      const bucket = byTopic[q.topic];
      if (!bucket) continue;
      if (st && st.attempts > 0) {
        bucket.attempts += st.attempts;
        bucket.correct += st.correct;
        bucket.wrong += st.wrong;
        const rate = st.correct / st.attempts;
        if (rate < 0.75 || (st.wrong > 0 && st.lastWrongAt >= st.lastAt)) {
          bucket.weakQuestions.push({ q, stat: st, rate });
        }
      }
    }
    const list = Object.values(byTopic).map(b => ({
      ...b,
      mastery: b.attempts ? Math.round((b.correct / b.attempts) * 100) : null
    }));
    list.sort((a, b) => {
      if (a.mastery === null && b.mastery === null) return 0;
      if (a.mastery === null) return 1;
      if (b.mastery === null) return -1;
      return a.mastery - b.mastery;
    });
    const weakQuestions = list.flatMap(b => b.weakQuestions).sort((a, b) => a.rate - b.rate).map(x => x.q);
    return { topics: list, weakQuestions };
  }

  function switchUser(uid) {
    if (!profiles.find(p => p.id === uid)) return;
    activeId = uid;
    localStorage.setItem("studio:v2:activeUser", uid);
    state = loadLocal(uid);
    listeners.forEach(fn => fn(state));
    syncFromServer(uid);
  }

  function addProfile(name) {
    const clean = name.trim();
    if (!clean) return null;
    const id = "u_" + clean.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 18) + "_" + Math.floor(100 + Math.random() * 900);
    const prof = { id, name: clean, short: clean.split(/\s+/).at(-1), role: "Tự học cá nhân", mssv: "Cá nhân", focusPart: "p3" };
    profiles.push(prof);
    localStorage.setItem("studio:v2:profiles", JSON.stringify(profiles));
    switchUser(id);
    return prof;
  }

  return {
    get: () => state,
    profiles: () => profiles,
    activeId: () => activeId,
    activeMemberKey: () => (["tuan", "long", "tan", "tu"].includes(activeId) ? activeId : "tan"),
    subscribe: fn => { listeners.add(fn); return () => listeners.delete(fn); },
    switchUser,
    addProfile,
    syncFromServer,
    save,
    levelInfo,
    calcStreak,
    awardXp,
    recordRun,
    recordLessonComplete,
    recordChallengeSolved,
    recordQuizAnswer,
    finishQuizSession,
    getWeakAnalysis,
    // Defense Sprint API
    getSprintDraft: (pid, fallback) => (state.sprintDrafts && state.sprintDrafts[pid] !== undefined ? state.sprintDrafts[pid] : fallback),
    setSprintDraft: (pid, code) => { state.sprintDrafts = state.sprintDrafts || {}; state.sprintDrafts[pid] = code; save(); },
    recordSprintSubmission,
    markSprintExplained,
    setOralStatus,
    setDailyHours,
    toggleMissedDay,
    getMemberSprintMetrics,
    computeDynamicSchedule,
    toggleChecklist(partId, idx) {
      const arr = new Set(state.btlChecklist[partId] || []);
      if (arr.has(idx)) arr.delete(idx); else { arr.add(idx); touchActivity(1); }
      state.btlChecklist[partId] = [...arr];
      checkAchievements();
      save();
    },
    cycleRoadmap(nodeId) {
      const order = ["todo", "learning", "done"];
      const cur = state.roadmapStatus[nodeId] || "todo";
      const next = order[(order.indexOf(cur) + 1) % order.length];
      state.roadmapStatus[nodeId] = next;
      if (next === "done") awardXp(20, "Hoàn thành nút lộ trình");
      else { touchActivity(1); save(); }
      return next;
    },
    recordViz() {
      state.vizUsed = (state.vizUsed || 0) + 1;
      touchActivity(1);
      checkAchievements();
      save();
    },
    toggleBookmark(item) {
      const idx = state.bookmarks.findIndex(b => b.route === item.route);
      if (idx >= 0) {
        state.bookmarks.splice(idx, 1);
        window.StudioToast?.("Đã bỏ lưu khỏi Sổ tay");
      } else {
        state.bookmarks.unshift({ ...item, id: "bm_" + Date.now(), savedAt: Date.now() });
        window.StudioToast?.("Đã lưu vào Sổ tay kiến thức");
      }
      checkAchievements();
      save();
    },
    isBookmarked(route) { return state.bookmarks.some(b => b.route === route); },
    saveNote(note) {
      if (note.id) {
        const i = state.notes.findIndex(n => n.id === note.id);
        if (i >= 0) state.notes[i] = { ...state.notes[i], ...note, updatedAt: Date.now() };
      } else {
        state.notes.unshift({ id: "note_" + Date.now(), pinned: false, ...note, updatedAt: Date.now() });
      }
      touchActivity(1);
      checkAchievements();
      save();
    },
    deleteNote(id) { state.notes = state.notes.filter(n => n.id !== id); save(); },
    setSavedCode(key, code) { state.savedCode[key] = code; save(); },
    getSavedCode(key, fallback) { return state.savedCode[key] !== undefined ? state.savedCode[key] : fallback; }
  };
})();
