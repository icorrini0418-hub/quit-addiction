/* 癮退散：所有資料皆儲存在使用者瀏覽器的 LocalStorage。 */
(() => {
  "use strict";

  const STORE_KEY = "quitAddictionApp.v1";
  const navItems = [
    ["dashboard", "首頁", "⌂"],
    ["smoking", "戒菸模組", "🚭"],
    ["alcohol", "戒酒模組", "🍷"],
    ["drugs", "戒毒模組", "🌱"],
    ["goal", "戒除目標", "◎"],
    ["checkin", "每日任務", "✓"],
    ["progress", "進度追蹤", "↗"],
    ["rewards", "獎勵商城", "✧"],
    ["dream", "夢想基金", "♡"],
    ["knowledge", "健康知識", "▤"],
    ["support", "專業協助與支持", "＋"],
    ["settings", "個人設定", "⚙"]
  ];
  const addictionTypes = {
    smoking: { label: "戒菸", icon: "🚭", short: "香菸" },
    alcohol: { label: "戒酒", icon: "🍷", short: "酒精" },
    drugs: { label: "戒毒", icon: "🌱", short: "毒品" }
  };
  const alcoholPresets = [
    { name: "330 ml 啤酒（4.5%）", volume: 330, abv: 4.5 },
    { name: "500 ml 啤酒（5%）", volume: 500, abv: 5 },
    { name: "葡萄酒 150 ml（12%）", volume: 150, abv: 12 },
    { name: "烈酒 30 ml（40%）", volume: 30, abv: 40 },
    { name: "低酒精飲品 330 ml（3%）", volume: 330, abv: 3 }
  ];
  const alcoholDensity = 0.789;
  const gramsPerAlcoholUnit = 10;
  const defaultAlcoholLimits = {
    male: { daily: 2, weekly: 14 },
    female: { daily: 1, weekly: 7 }
  };
  const taskDefinitions = [
    ["avoid", "今天成功避免使用", 0],
    ["activity", "完成一項健康活動", 5],
    ["water", "今天喝足夠的水", 5],
    ["exercise", "完成運動或散步", 5]
  ];
  const rewards = [
    { id: "badge", name: "勇氣徽章", cost: 100, icon: "🏅", description: "為每一個堅持的日子留下紀念。" },
    { id: "gift", name: "健康小禮物", cost: 300, icon: "🎁", description: "送自己一份照顧身心的小驚喜。" },
    { id: "voucher", name: "超商商品禮券", cost: 500, icon: "🎟️", description: "模擬兌換，為生活補充一點甜。" },
    { id: "movie", name: "電影票折抵", cost: 800, icon: "🎬", description: "安排一場放鬆的電影時光。" }
  ];
  const articles = [
    { category: "戒菸", type: "smoking", title: "香菸對肺部的影響", summary: "認識菸霧如何影響呼吸道與肺部健康。", content: "菸霧含有多種有害物質，會刺激呼吸道、增加痰液並損害肺部防禦功能。長期吸菸可能造成慢性阻塞性肺病，也會提高肺癌風險。戒菸能逐步減少持續暴露，並為呼吸健康帶來正向改變。\n\n若有咳嗽、喘、胸悶等症狀，請向醫療人員諮詢；戒菸過程也可透過專業諮詢與合適的輔助方法增加成功機會。" },
    { category: "戒菸", type: "smoking", title: "香菸對心血管的影響", summary: "吸菸會增加心臟與血管承受的負擔。", content: "菸品中的有害物質會影響血管內皮、使心跳加快並增加血壓負擔，也會促進動脈硬化。吸菸與心臟病、中風等心血管疾病風險增加有關。\n\n戒菸是照顧心血管的重要一步。若正在使用戒菸藥物或有慢性病，請先諮詢醫師或藥師。" },
    { category: "戒菸", type: "smoking", title: "戒菸後身體可能產生的變化", summary: "身體會逐步適應沒有菸品的生活。", content: "戒菸後，身體會開始適應不再吸入菸霧。嗅覺、味覺與呼吸狀態可能逐漸改善，長期而言也有助於降低多種疾病風險。每個人的感受和速度不同，戒斷期間可能出現煩躁、注意力不集中或渴求等狀況。\n\n若不適明顯或難以應對，可聯繫戒菸專線 0800-636363 或洽詢醫療院所，尋找適合自己的支持。" },
    { category: "戒酒", type: "alcohol", title: "酒精對肝臟的影響", summary: "長期飲酒可能讓肝臟持續承受代謝壓力。", content: "酒精主要由肝臟代謝，長期或大量飲酒可能造成脂肪肝、酒精性肝炎與肝硬化等問題。初期肝臟損害不一定有明顯症狀，定期健康檢查及及早求助很重要。\n\n若已有長期或大量飲酒情形，突然停止可能出現危險戒斷症狀，請先由醫療人員評估並安排安全的減量或治療計畫。" },
    { category: "戒酒", type: "alcohol", title: "酒精對神經系統的影響", summary: "酒精會影響大腦訊息傳遞與判斷能力。", content: "酒精會影響中樞神經系統，短期可能降低反應、協調與判斷能力；長期大量飲酒則可能影響記憶、情緒與周邊神經。酒精也可能干擾睡眠與心理健康。\n\n如果飲酒已影響生活、人際或工作，尋求醫師、心理師或成癮治療團隊協助是勇敢且有效的選擇。" },
    { category: "戒酒", type: "alcohol", title: "長期飲酒的健康風險", summary: "飲酒可能影響多個器官與生活面向。", content: "長期飲酒與肝臟疾病、部分癌症、心血管問題、睡眠困擾及情緒變化等健康風險有關。實際風險會受到飲酒量、時間與個人健康狀況影響。\n\n如果有酒精依賴，不建議自行突然停酒。戒斷可能危及生命，請先聯繫醫療人員評估，必要時由專業團隊協助戒斷與後續支持。" },
    { category: "戒毒", type: "drugs", title: "毒品對身體的危害", summary: "不同物質可能對身體造成多元且嚴重的影響。", content: "不同成癮物質對心臟、呼吸、肝腎、神經及其他器官的影響不一，也可能因劑量、混用或來源不明而加劇風險。過量可能導致失去意識、呼吸抑制或其他緊急狀況。\n\n若身邊的人出現昏迷、呼吸困難等急症，請立即撥打 119。停止或調整物質使用請先由醫療人員評估，不要獨自處理戒斷。" },
    { category: "戒毒", type: "drugs", title: "毒品對心理的影響", summary: "成癮可能與情緒、認知和心理健康互相影響。", content: "成癮物質可能影響情緒、睡眠、專注與判斷，也可能加重焦慮、憂鬱或精神症狀。心理困擾與物質使用常彼此影響，並非單靠意志力就能解決。\n\n由身心科、成癮治療團隊或心理專業人員提供整合支持，有助於同時照顧身心狀況，並共同規劃安全、可持續的復原路徑。" },
    { category: "戒毒", type: "drugs", title: "專業戒癮治療的重要性", summary: "專業支持能讓復原更安全，也更貼近個人需要。", content: "戒癮治療會依物質種類、使用狀況、身體健康與生活需求，評估醫療照護、心理治療、社會支持或其他資源。部分戒斷症狀需要醫療監測，貿然自行停用可能造成危險。\n\n向醫療院所、地方毒品危害防制中心或衛生福利部相關資源求助，可一起擬定安全計畫。復原可能有起伏，持續回到支持系統很重要。" }
  ];
  const quotes = [
    "不用一次走完全程，今天的這一步就很了不起。",
    "改變不是直線前進，願意再試一次就是力量。",
    "你正在練習一種更照顧自己的生活方式。",
    "每一次選擇健康，都是送給未來自己的禮物。",
    "慢慢來也沒關係，你值得被耐心地支持。"
  ];
  const defaultState = () => ({
    user: { name: "安安" },
    goal: null,
    daily: {},
    smoking: { daily: {}, baselineDaily: 10, packPrice: 130 },
    alcohol: { daily: {}, gender: "male", dailyLimit: 2, weeklyLimit: 14, noAlcoholDays: [], alcoholFreeDates: {} },
    drugs: { daily: {} },
    points: 0,
    pointEvents: {},
    redemptions: [],
    dream: { name: "", target: 0, image: "" },
    supporters: [],
    shares: [],
    relapses: [],
    professional: [],
    created: Date.now()
  });

  let state = loadState();
  let currentPage = "dashboard";
  let activeCharts = [];

  function loadState() {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (!saved) return defaultState();
      const parsed = JSON.parse(saved);
      const merged = {
        ...defaultState(),
        ...parsed,
        user: { ...defaultState().user, ...(parsed.user || {}) },
        smoking: { ...defaultState().smoking, ...(parsed.smoking || {}), daily: parsed.smoking?.daily || {} },
        alcohol: { ...defaultState().alcohol, ...(parsed.alcohol || {}), daily: parsed.alcohol?.daily || {}, noAlcoholDays: parsed.alcohol?.noAlcoholDays || [], alcoholFreeDates: parsed.alcohol?.alcoholFreeDates || {} },
        drugs: { ...defaultState().drugs, ...(parsed.drugs || {}), daily: parsed.drugs?.daily || {} }
      };
      if (merged.goal && !addictionTypes[merged.goal.type]) merged.goal = null;
      return merged;
    } catch (error) {
      console.error("無法讀取 LocalStorage 資料：", error);
      return defaultState();
    }
  }
  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("無法儲存資料：", error);
      toast("資料儲存失敗，請檢查瀏覽器儲存空間或圖片大小。");
    }
  }
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const localISO = (date = new Date()) => {
    const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return adjusted.toISOString().slice(0, 10);
  };
  const parseDate = (value) => {
    if (!value) return null;
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  };
  const dateDiff = (from, to = localISO()) => {
    const a = parseDate(from);
    const b = parseDate(to);
    return a && b ? Math.max(0, Math.floor((b - a) / 86400000)) : 0;
  };
  const fmtDate = (value, options = { month: "long", day: "numeric", weekday: "long" }) => {
    const date = parseDate(value);
    return date ? new Intl.DateTimeFormat("zh-TW", options).format(date) : "";
  };
  const money = (amount) => `$${Math.round(Number(amount) || 0).toLocaleString("zh-TW")}`;
  const todayKey = () => localISO();
  const todayRecord = () => state.daily[todayKey()] || {};
  const goalType = () => state.goal && addictionTypes[state.goal.type];
  const currentDays = () => state.goal ? dateDiff(state.goal.startDate) : 0;
  const smokingSaved = () => Object.entries(state.smoking.daily).reduce((sum, [date, count]) => {
    const savedCigarettes = Math.max(0, (Number(state.smoking.baselineDaily) || 0) - (Number(count) || 0));
    return sum + savedCigarettes * (Number(state.smoking.packPrice) || 0) / 20;
  }, 0);
  const totalSaved = () => Object.values(state.daily).reduce((sum, record) => sum + (record.avoid ? Number(record.savedAmount) || 0 : 0), 0) + smokingSaved();
  const recordCompletion = (record) => taskDefinitions.filter(([key]) => record[key]).length;
  const completionRate = () => {
    const entries = Object.values(state.daily);
    if (!entries.length) return 0;
    return Math.round(entries.reduce((sum, entry) => sum + recordCompletion(entry), 0) / (entries.length * taskDefinitions.length) * 100);
  };
  const checkinCount = (since) => Object.keys(state.daily).filter((date) => date >= since && state.daily[date].checkedIn).length;
  function daysAgoISO(offset) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    return localISO(date);
  }
  function weekStartDate(date = new Date()) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return start;
  }
  function currentWeekDates() {
    const monday = weekStartDate();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return localISO(date);
    });
  }
  function currentWeekSmokingCount() {
    const dates = currentWeekDates();
    return dates.reduce((sum, date) => sum + Math.max(0, Number(state.smoking.daily[date]) || 0), 0);
  }
  function alcoholEntryTotals(entries = []) {
    return entries.reduce((totals, entry) => ({
      grams: totals.grams + (Number(entry.grams) || 0),
      units: totals.units + (Number(entry.units) || 0)
    }), { grams: 0, units: 0 });
  }
  function alcoholDayUnits(date = todayKey()) {
    return alcoholEntryTotals(state.alcohol.daily[date] || []).units;
  }
  function alcoholWeekUnits() {
    return currentWeekDates().reduce((sum, date) => sum + alcoholDayUnits(date), 0);
  }
  function getAlcoholWarnings() {
    const warnings = [];
    const cigarettes = currentWeekSmokingCount();
    if (cigarettes > 20) warnings.push({ title: "本週吸菸量已超過 1 包上限", message: `你本週已記錄 ${cigarettes} 支（${(cigarettes / 20).toFixed(1)} 包）。請注意身體負荷，也可以到戒菸專線尋求支持。` });
    const dailyUnits = alcoholDayUnits();
    const weeklyUnits = alcoholWeekUnits();
    if (dailyUnits > Number(state.alcohol.dailyLimit)) warnings.push({ title: "今日飲酒量超過你的追蹤上限", message: `今天已記錄 ${dailyUnits.toFixed(1)} 單位（約 ${(dailyUnits * gramsPerAlcoholUnit).toFixed(1)} 克純酒精），設定上限為 ${Number(state.alcohol.dailyLimit).toFixed(1)} 單位。` });
    if (weeklyUnits > Number(state.alcohol.weeklyLimit)) warnings.push({ title: "本週飲酒量超過你的追蹤上限", message: `本週已記錄 ${weeklyUnits.toFixed(1)} 單位（約 ${(weeklyUnits * gramsPerAlcoholUnit).toFixed(1)} 克純酒精），設定上限為 ${Number(state.alcohol.weeklyLimit).toFixed(1)} 單位。` });
    const symptoms = state.drugs.daily[todayKey()]?.symptoms || [];
    if (symptoms.includes("抽搐") || symptoms.includes("幻覺或意識混亂")) warnings.push({ title: "戒斷症狀可能需要緊急醫療評估", message: "你今天記錄了抽搐、幻覺或意識混亂。請立即聯絡醫療人員或撥打 119，不要獨自等待。" });
    return warnings;
  }
  function renderWarnings() {
    return getAlcoholWarnings().map((warning) => `<div class="alert alert-danger" role="alert"><span class="warning-icon">⚠️</span><div><strong>${escapeHtml(warning.title)}</strong>${escapeHtml(warning.message)}</div></div>`).join("");
  }
  function toast(message) {
    const region = $("#toastRegion");
    const element = document.createElement("div");
    element.className = "toast";
    element.textContent = message;
    region.append(element);
    window.setTimeout(() => element.remove(), 3600);
  }
  function award(key, amount, description) {
    if (state.pointEvents[key]) return false;
    state.pointEvents[key] = { amount, description, date: todayKey() };
    state.points += amount;
    return true;
  }
  function maybeAwardStreak() {
    let streak = 0;
    let cursor = parseDate(todayKey());
    while (cursor) {
      const key = localISO(cursor);
      if (!state.daily[key]?.avoid) break;
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    if (streak >= 7) {
      const milestone = Math.floor(streak / 7);
      award(`streak:${state.goal?.id || "none"}:${milestone}`, 50, `連續完成 ${milestone * 7} 天`);
    }
    if (state.goal && currentDays() >= 30 && streak >= 30) {
      award(`goal30:${state.goal.id}`, 100, "達成 30 天目標");
    }
  }
  function pageTitle(id) {
    return navItems.find(([key]) => key === id)?.[1] || "首頁";
  }
  function pageHeading(eyebrow, title, subtitle, action = "") {
    return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${subtitle ? `<p class="page-subtitle">${subtitle}</p>` : ""}</div>${action}</div>`;
  }
  function cardHeading(title, subtitle = "", action = "") {
    return `<div class="card-heading"><div><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ""}</div>${action}</div>`;
  }
  function emptyState(icon, title, description, action = "") {
    return `<div class="empty-state"><div class="empty-icon">${icon}</div><h3>${title}</h3><p>${description}</p>${action}</div>`;
  }
  function updateHeader() {
    const name = state.user.name || "我的旅程";
    $("#topDate").textContent = fmtDate(todayKey(), { month: "long", day: "numeric", weekday: "short" });
    $("#sideName").textContent = name;
    $("#sideAvatar").textContent = name.slice(0, 1);
    $("#topAvatar").textContent = name.slice(0, 1);
    $("#pageCrumb").textContent = pageTitle(currentPage);
    $("#sideNav").innerHTML = navItems.map(([id, label, icon]) =>
      `<button class="nav-item ${id === currentPage ? "active" : ""}" data-page="${id}"><span class="nav-icon">${icon}</span><span>${label}</span></button>`
    ).join("");
  }
  function render() {
    updateHeader();
    activeCharts.forEach((chart) => chart.destroy());
    activeCharts = [];
    const content = $("#pageContent");
    const views = {
      dashboard: renderDashboard,
      smoking: renderSmoking,
      alcohol: renderAlcohol,
      drugs: renderDrugs,
      goal: renderGoal,
      checkin: renderCheckin,
      progress: renderProgress,
      rewards: renderRewards,
      dream: renderDream,
      knowledge: renderKnowledge,
      support: renderSupport,
      settings: renderSettings
    };
    content.innerHTML = `${renderWarnings()}${(views[currentPage] || renderDashboard)()}`;
    content.focus({ preventScroll: true });
    if (currentPage === "progress") renderCharts();
  }
  function renderDashboard() {
    const name = escapeHtml(state.user.name || "朋友");
    const record = todayRecord();
    const done = recordCompletion(record);
    const days = currentDays();
    const saved = totalSaved();
    const type = goalType();
    const todayText = fmtDate(todayKey(), { month: "long", day: "numeric", weekday: "long" });
    const quote = quotes[Math.floor(dateDiff("2024-01-01") % quotes.length)];
    const goalHero = type
      ? `<div class="hero-card"><div class="hero-copy"><div class="eyebrow">${todayText} ・ 你的新旅程</div><h1>早安，${name} <span aria-hidden="true">☀</span></h1><p>你正朝著更自在的生活前進，每一步都算數。</p><div class="hero-stat"><strong>${days}</strong><span>天沒有${type.short}的日子</span></div></div><div class="hero-right"><div class="journey-ring" style="--progress:${Math.min(100, days / 30 * 100)}%"><div class="ring-content"><strong>${Math.min(100, Math.round(days / 30 * 100))}%</strong><small>30 天旅程</small></div></div></div></div>`
      : `<div class="hero-card"><div class="hero-copy"><div class="eyebrow">${todayText} ・ 從今天開始</div><h1>嗨，${name}，歡迎回來 <span aria-hidden="true">☀</span></h1><p>設定一個適合自己的戒除目標，讓每個小改變都被看見。</p><button class="btn" data-page="goal">設定我的戒除計畫　→</button></div><div class="hero-right"><div class="journey-ring"><div class="ring-content"><strong>✳</strong><small>從此刻開始</small></div></div></div></div>`;
    const taskRows = taskDefinitions.map(([key, title, points]) =>
      `<div class="task-row ${record[key] ? "done" : ""}"><span class="task-check">${record[key] ? "✓" : ""}</span><span>${title}</span><small>${key === "avoid" ? "記錄" : `+${points} 點`}</small></div>`
    ).join("");
    const goalSummary = type ? `<span class="tag">${type.icon} ${type.label}</span>` : `<span class="tag blue">尚未設定</span>`;
    return `${goalHero}
      <div class="stats-grid">
        <div class="card stat-card"><div class="stat-top"><span>今日任務進度</span><span class="stat-icon">✓</span></div><strong>${done}<small> / 4 項</small></strong><div class="progress-track"><span style="width:${done * 25}%"></span></div></div>
        <div class="card stat-card blue"><div class="stat-top"><span>累積積分</span><span class="stat-icon">✧</span></div><strong>${state.points.toLocaleString()}</strong><small>點，繼續累積好習慣</small></div>
        <div class="card stat-card gold"><div class="stat-top"><span>已節省金額</span><span class="stat-icon">$</span></div><strong>${money(saved)}</strong><small>依成功避免使用的打卡估算</small></div>
        <div class="card stat-card"><div class="stat-top"><span>夢想基金</span><span class="stat-icon">♡</span></div><strong>${money(saved)}</strong><small>${escapeHtml(state.dream.name || "累積每一天的選擇")}</small></div>
      </div>
      <div class="dashboard-grid">
        <section class="card card-pad">${cardHeading("今天的小任務", "完成任務，為自己累積一點點成就。", '<button class="text-button" data-page="checkin">前往打卡　→</button>')}${taskRows}<div class="flex-between spaced"><span class="muted" style="font-size:11px">目前目標 ${goalSummary}</span><button class="text-button" data-page="goal">編輯目標</button></div></section>
        <section class="card quote-card"><div><div class="quote-mark">“</div><blockquote>${quote}</blockquote></div><small>給今天的你 ・ 一點溫柔的提醒</small></section>
      </div>
      <div class="quick-actions section-spacer">
        <button class="quick-action" data-page="smoking"><span class="stat-icon">🚭</span><span><strong>戒菸紀錄</strong><small>本週 ${currentWeekSmokingCount()} 支 ・ 記錄今日數量</small></span></button>
        <button class="quick-action" data-page="alcohol"><span class="stat-icon">🍷</span><span><strong>戒酒紀錄</strong><small>本週 ${alcoholWeekUnits().toFixed(1)} 單位 ・ 安排無酒日</small></span></button>
        <button class="quick-action" data-page="drugs"><span class="stat-icon">🌱</span><span><strong>戒毒復原紀錄</strong><small>累積 ${Object.values(state.drugs.daily).filter((entry) => entry.success).length} 個無毒日</small></span></button>
        <button class="quick-action" data-page="checkin"><span class="stat-icon">✓</span><span><strong>完成今日打卡</strong><small>記下今天的狀態</small></span></button>
        <button class="quick-action" data-page="progress"><span class="stat-icon">↗</span><span><strong>看看我的進步</strong><small>每一點改變都有意義</small></span></button>
        <button class="quick-action" data-page="support"><span class="stat-icon">♡</span><span><strong>找人聊聊</strong><small>支持一直都在</small></span></button>
      </div>`;
  }
  function renderSmoking() {
    const todayCount = Number(state.smoking.daily[todayKey()]) || 0;
    const weekCount = currentWeekSmokingCount();
    const weekPackages = weekCount / 20;
    const cigarettePrice = (Number(state.smoking.packPrice) || 0) / 20;
    const weeklySaved = currentWeekDates().reduce((sum, date) => {
      if (!Object.hasOwn(state.smoking.daily, date)) return sum;
      return sum + Math.max(0, (Number(state.smoking.baselineDaily) || 0) - Number(state.smoking.daily[date])) * cigarettePrice;
    }, 0);
    const weeklyCards = currentWeekDates().map((date) => {
      const recorded = Object.hasOwn(state.smoking.daily, date);
      const count = Number(state.smoking.daily[date]) || 0;
      return `<div class="week-day-card ${date === todayKey() ? "today" : ""}"><span>${fmtDate(date, { weekday: "short" })}</span><strong>${date.slice(-2)}</strong><small>${recorded ? `${count} 支` : "未記錄"}</small></div>`;
    }).join("");
    return `${pageHeading("QUIT SMOKING", "戒菸紀錄", "每日記錄抽菸支數，慢慢看見自己的改變。設定每包價格與過去用量，估算省下的菸錢。")}
      <div class="module-stats">
        <div class="card module-stat"><small>今天抽菸</small><strong>${todayCount} <span>支</span></strong><small>約 ${(todayCount / 20).toFixed(2)} 包</small></div>
        <div class="card module-stat"><small>本週累計</small><strong>${weekCount} <span>支</span></strong><small>約 ${weekPackages.toFixed(2)} 包（20 支／包）</small></div>
        <div class="card module-stat"><small>本週省下的菸錢</small><strong>${money(weeklySaved)}</strong><small>僅估算有記錄的日期</small></div>
      </div>
      <section class="card card-pad module-section">
        ${cardHeading("今日抽菸量", "按下 +／− 快速記錄，或輸入今日支數後儲存。")}
        <div class="cigarette-counter">
          <button type="button" class="counter-button" data-cigarette-step="-1" aria-label="減少一支">−</button>
          <div class="counter-number"><strong id="cigaretteCount">${todayCount}</strong><span>支</span></div>
          <button type="button" class="counter-button primary" data-cigarette-step="1" aria-label="增加一支">＋</button>
        </div>
        <form id="smokingLogForm" class="smoking-log-form">
          <div class="field"><label for="cigaretteInput">今日抽菸支數</label><input id="cigaretteInput" type="number" name="count" min="0" max="500" step="1" value="${todayCount}" required></div>
          <button class="btn" type="submit">儲存今日記錄</button>
        </form>
        <div class="week-summary"><div class="flex-between"><strong>本週吸菸量</strong><span>${weekCount} / 20 支（${weekPackages.toFixed(2)} 包）</span></div><div class="progress-track"><span class="${weekCount > 20 ? "fill-danger" : ""}" style="width:${Math.min(100, weekCount / 20 * 100)}%"></span></div><small>${weekCount > 20 ? "已超過 1 包追蹤提醒門檻。" : `距離 1 包追蹤提醒門檻還有 ${20 - weekCount} 支。`}</small></div>
        <div class="week-calendar">${weeklyCards}</div>
      </section>
      <form class="card form-card module-section" id="smokingSettingsForm">
        ${cardHeading("菸錢節省估算", "只根據已記錄日期估算，不會把未記錄的日子算進節省金額。")}
        <div class="form-grid">
          <div class="field"><label for="baselineCigarettes">戒菸前平均每日支數</label><input id="baselineCigarettes" name="baselineDaily" type="number" min="0" max="500" step="1" value="${Number(state.smoking.baselineDaily) || 0}" required></div>
          <div class="field"><label for="packPrice">每包價格（20 支）</label><input id="packPrice" name="packPrice" type="number" min="0" max="10000" step="1" value="${Number(state.smoking.packPrice) || 0}" required></div>
        </div>
        <div class="form-actions"><button class="btn secondary" type="submit">更新估算設定</button></div>
      </form>
      <section class="card card-pad guide-card module-section">
        ${cardHeading("菸癮來襲，試試 4D 抗癮法", "渴求通常會慢慢退去，先幫自己爭取幾分鐘。")}
        <div class="four-d-grid">
          <article><span>01</span><strong>Delay 延遲</strong><p>先延遲 5 分鐘，再決定下一步。</p></article>
          <article><span>02</span><strong>Deep breathing 深呼吸</strong><p>緩慢吸氣、吐氣，專注感受呼吸。</p></article>
          <article><span>03</span><strong>Drink water 喝水</strong><p>小口喝一杯水，讓自己停下來。</p></article>
          <article><span>04</span><strong>Do something else 轉移</strong><p>起身走動、刷牙或聯絡支持你的人。</p></article>
        </div>
        <div class="tips-columns">
          <div><h3>戒斷不適時</h3><p>煩躁、注意力不集中或渴求可能暫時出現。安排休息、規律飲水、散步，並向醫療人員或戒菸專線詢問合適的支持；若症狀嚴重或持續，請就醫。</p></div>
          <div><h3>把省下的錢記下來</h3><p>設定每日原本用量與每包價格後，本頁會依已記錄日期及減少的支數估算省下的金額，讓改變看得見。</p><a class="btn small soft" href="#" data-page="dream">看看夢想基金 →</a></div>
        </div>
        <div class="note spaced">戒菸技巧是一般自我照護資訊，不取代醫療建議。免費戒菸專線：<a class="text-button" href="tel:0800636363">0800-636363</a></div>
      </section>`;
  }
  function renderAlcohol() {
    const today = alcoholEntryTotals(state.alcohol.daily[todayKey()] || []);
    const weekUnits = alcoholWeekUnits();
    const weekDates = currentWeekDates();
    const weekdays = ["一", "二", "三", "四", "五", "六", "日"];
    const planner = weekDates.map((date, index) => {
      const planned = state.alcohol.noAlcoholDays.includes(index);
      const checked = Boolean(state.alcohol.alcoholFreeDates[date]);
      const future = date > todayKey();
      return `<article class="alcohol-day-card ${checked ? "checked" : ""} ${date === todayKey() ? "today" : ""}"><div class="alcohol-day-heading"><strong>週${weekdays[index]}</strong><small>${date.slice(5).replace("-", "/")}</small></div><span class="day-status">${checked ? "已完成無酒日" : planned ? "計畫無酒日" : "彈性日"}</span><button class="btn small ${checked ? "soft" : "secondary"}" type="button" data-alcohol-free="${date}" ${future && !checked ? "disabled" : ""}>${checked ? "取消打卡" : future ? "當日再打卡" : "無酒日打卡"}</button></article>`;
    }).join("");
    const loggedDrinks = (state.alcohol.daily[todayKey()] || []).length
      ? `<div class="alcohol-log-list">${state.alcohol.daily[todayKey()].map((entry, index) => `<div class="alcohol-log-row"><span>🍺</span><div><strong>${escapeHtml(entry.name)}</strong><small>${Number(entry.grams).toFixed(1)} 克純酒精</small></div><b>${Number(entry.units).toFixed(2)} 單位</b><button type="button" class="text-button" data-remove-drink="${index}" aria-label="移除飲品紀錄">移除</button></div>`).join("")}</div>`
      : emptyState("🍵", "今天還沒有飲品紀錄", "可使用快速按鈕或選擇常見飲品估算。", "");
    const presets = alcoholPresets.map((preset, index) => {
      const grams = preset.volume * preset.abv / 100 * alcoholDensity;
      const units = grams / gramsPerAlcoholUnit;
      return `<button type="button" class="drink-preset" data-drink-preset="${index}"><span>${index === 0 ? "🍺" : index === 3 ? "🥃" : "🍷"}</span><strong>${preset.name}</strong><small>${grams.toFixed(1)} 克・${units.toFixed(2)} 單位</small><b>＋記錄</b></button>`;
    }).join("");
    const plannedDays = new Set(state.alcohol.noAlcoholDays);
    return `${pageHeading("QUIT DRINKING", "戒酒與減量紀錄", "了解飲酒量、安排無酒日並記錄每一個更照顧自己的選擇。")}
      <div class="unit-note"><strong>純酒精單位</strong><span>1 單位 = 10 克純酒精。計算估算值：飲品 ml × 酒精濃度 × 0.789（酒精密度），再除以 10。</span></div>
      <div class="module-stats">
        <div class="card module-stat"><small>今日純酒精</small><strong>${today.grams.toFixed(1)} <span>克</span></strong><small>${today.units.toFixed(2)} 單位</small></div>
        <div class="card module-stat"><small>本週累計</small><strong>${weekUnits.toFixed(2)} <span>單位</span></strong><small>約 ${(weekUnits * gramsPerAlcoholUnit).toFixed(1)} 克純酒精</small></div>
        <div class="card module-stat"><small>個人追蹤上限</small><strong>${Number(state.alcohol.dailyLimit).toFixed(1)} <span>/ 日</span></strong><small>${Number(state.alcohol.weeklyLimit).toFixed(1)} 單位 / 週</small></div>
      </div>
      <section class="card card-pad module-section">
        ${cardHeading("記錄今日飲酒量", "快速記錄以 1 單位（10 克）作便捷估算；也可按實際容量與濃度換算。")}
        <div class="drink-quick-actions">
          <button class="drink-quick-button" type="button" data-quick-beer><span>🍺</span><strong>＋1 罐 330 ml 啤酒</strong><small>約 1 單位（10 克）便捷記錄</small></button>
          <button class="drink-quick-button alt" type="button" data-quick-unit><span>＋</span><strong>＋1 單位</strong><small>新增 10 克純酒精紀錄</small></button>
        </div>
        <h3 class="subsection-title">常見飲品估算</h3><div class="drink-presets">${presets}</div>
        <form id="customDrinkForm" class="custom-drink-form">
          <div class="field"><label for="drinkName">飲品名稱</label><input id="drinkName" name="name" maxlength="60" placeholder="例如：調酒、小杯啤酒"></div>
          <div class="field"><label for="drinkVolume">容量（ml）</label><input id="drinkVolume" name="volume" type="number" min="1" max="5000" step="1" value="330" required></div>
          <div class="field"><label for="drinkAbv">酒精濃度（%）</label><input id="drinkAbv" name="abv" type="number" min="0.1" max="100" step="0.1" value="5" required></div>
          <button class="btn" type="submit">換算並記錄</button>
        </form>
        <div class="drink-totals">今日小計：<strong>${today.grams.toFixed(1)} 克純酒精</strong> ・ <strong>${today.units.toFixed(2)} 單位</strong></div>
        ${loggedDrinks}
      </section>
      <form class="card form-card module-section" id="alcoholSettingsForm">
        ${cardHeading("性別與個人追蹤上限", "預設值為你指定的參考標準；可自行調整，這些數值不是安全飲酒保證。")}
        <div class="form-grid">
          <div class="field"><label for="alcoholGender">性別參考設定</label><select name="gender" id="alcoholGender"><option value="male" ${state.alcohol.gender === "male" ? "selected" : ""}>男性參考值</option><option value="female" ${state.alcohol.gender === "female" ? "selected" : ""}>女性參考值</option><option value="custom" ${state.alcohol.gender === "custom" ? "selected" : ""}>自訂／不指定</option></select><span class="field-hint">切換男性或女性參考值會帶入相應預設上限。</span></div>
          <div class="field"><label for="dailyAlcoholLimit">每日純酒精上限（單位）</label><input id="dailyAlcoholLimit" name="dailyLimit" type="number" min="0" max="50" step="0.1" value="${Number(state.alcohol.dailyLimit)}" required></div>
          <div class="field"><label for="weeklyAlcoholLimit">每週純酒精上限（單位）</label><input id="weeklyAlcoholLimit" name="weeklyLimit" type="number" min="0" max="200" step="0.1" value="${Number(state.alcohol.weeklyLimit)}" required></div>
        </div>
        <div class="note spaced">內建參考：男性每日 2、每週 14 單位；女性每日 1、每週 7 單位。個人健康狀況、藥物、懷孕或既有疾病可能改變風險；不飲酒的健康風險最低。</div>
        <div class="form-actions"><button class="btn secondary" type="submit">儲存追蹤上限</button></div>
      </form>
      <section class="card card-pad module-section">
        ${cardHeading("安排本週無酒日", "勾選希望安排的星期，再在實際無酒日完成打卡。")}
        <form id="alcoholPlanForm"><div class="planner-schedule">${weekdays.map((day, index) => `<label class="schedule-day"><input type="checkbox" name="noAlcoholDays" value="${index}" ${plannedDays.has(index) ? "checked" : ""}><span>週${day}</span><small>${plannedDays.has(index) ? "已安排" : "安排無酒日"}</small></label>`).join("")}</div><div class="form-actions"><button class="btn secondary" type="submit">儲存每週安排</button></div></form>
        <div class="alcohol-week-grid">${planner}</div>
      </section>
      <section class="card card-pad guide-card module-section">
        ${cardHeading("減量行動小清單", "選一個今天做得到的小改變。")}
        <div class="tip-list"><div><span>01</span><p><strong>改點小杯或低酒精／無酒精飲品</strong><small>先決定份量，讓選擇更容易掌握。</small></p></div><div><span>02</span><p><strong>每杯飲品搭配一杯白開水</strong><small>喝水不能加速酒精代謝，但能幫助放慢節奏與補充水分。</small></p></div><div><span>03</span><p><strong>刻意放慢飲酒速度</strong><small>拉長每杯時間，並避免續杯或被勸酒時勉強接受。</small></p></div></div>
        <div class="alert alcohol-safety"><span>⚠️</span><div><strong>重要安全提醒</strong>若你有酒精依賴、曾出現戒斷症狀，請勿自行突然停酒或只靠減量計畫處理。先請醫療人員評估；出現抽搐、意識混亂等急症請立即求助。</div></div>
      </section>`;
  }
  function renderDrugs() {
    const records = state.drugs.daily;
    const todayRecord = records[todayKey()] || {};
    const cumulativeDays = Object.values(records).filter((record) => record.success).length;
    let consecutiveDays = 0;
    const cursor = parseDate(todayKey());
    while (records[localISO(cursor)]?.success) {
      consecutiveDays += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    const weekDates = currentWeekDates();
    const weekCards = weekDates.map((date) => {
      const record = records[date];
      return `<div class="week-day-card ${date === todayKey() ? "today" : ""} ${record?.success ? "drug-day-success" : ""}"><span>${fmtDate(date, { weekday: "short" })}</span><strong>${date.slice(-2)}</strong><small>${record ? record.success ? "無毒" : "有使用" : "未記錄"}</small></div>`;
    }).join("");
    const moodOptions = ["平靜", "有希望", "焦慮", "低落", "疲累", "渴求"];
    const symptoms = ["沒有明顯症狀", "睡眠困難", "焦慮或煩躁", "冒汗或顫抖", "噁心或不適", "幻覺或意識混亂", "抽搐"];
    const checkedSymptoms = todayRecord.symptoms || [];
    const symptomChoices = symptoms.map((symptom) => `<label class="symptom-option ${["幻覺或意識混亂", "抽搐"].includes(symptom) ? "symptom-urgent" : ""}"><input type="checkbox" name="symptoms" value="${symptom}" ${checkedSymptoms.includes(symptom) ? "checked" : ""}><span>${symptom}</span></label>`).join("");
    const moodChoices = moodOptions.map((mood) => `<label class="pill-option"><input type="radio" name="mood" value="${mood}" ${todayRecord.mood === mood ? "checked" : ""}>${mood}</label>`).join("");
    return `${pageHeading("QUIT DRUGS", "戒毒與復原紀錄", "一天一天記錄自己的選擇。若今天不如預期，也可以回到支持系統，重新整理下一步。")}
      <div class="alert withdrawal-alert"><span>⚠️</span><div><strong>戒斷症狀安全提醒</strong>不同物質的戒斷風險各異；酒精、鎮靜安眠藥等突然停用可能造成嚴重危險。請勿自行突然停用或調整處方藥，先由醫療人員評估並安排安全計畫。若出現抽搐、幻覺、意識混亂、呼吸困難等急症，請立即撥打 119。</div></div>
      <div class="module-stats drug-stats">
        <div class="card module-stat"><small>累積無毒日</small><strong>${cumulativeDays} <span>天</span></strong><small>以成功戒除打卡日累計</small></div>
        <div class="card module-stat"><small>連續無毒天數</small><strong>${consecutiveDays} <span>天</span></strong><small>依連續每日成功紀錄計算</small></div>
        <div class="card module-stat"><small>今日紀錄</small><strong>${todayRecord.success ? "已完成" : "待記錄"}</strong><small>${todayRecord.mood ? `心情：${escapeHtml(todayRecord.mood)}` : "完成今日復原打卡"}</small></div>
      </div>
      <section class="card card-pad module-section">
        ${cardHeading("今日復原打卡", "記錄是否成功避免使用、誘惑情境與心情；資料只儲存在這個瀏覽器。")}
        <div class="week-calendar">${weekCards}</div>
        <form id="drugCheckinForm" class="drug-checkin-form">
          <label class="drug-success-check ${todayRecord.success ? "checked" : ""}"><input type="checkbox" name="success" ${todayRecord.success ? "checked" : ""}><span><strong>今天成功避免使用</strong><small>每一個無毒的今天都值得肯定。完成打卡可獲得每日一次 10 點。</small></span><b>＋10 點</b></label>
          <div class="form-grid">
            <div class="field full"><span class="field-label">今天的心情</span><div class="inline-choice">${moodChoices}</div></div>
            <div class="field full"><label for="drugTrigger">誘惑或使用情境</label><textarea id="drugTrigger" name="trigger" maxlength="500" placeholder="記錄引發渴求的情境、人物或感受，幫助自己提早準備。">${escapeHtml(todayRecord.trigger || "")}</textarea></div>
            <div class="field full"><span class="field-label">身體狀況／戒斷症狀（可複選）</span><div class="symptom-grid">${symptomChoices}</div><span class="field-hint">此紀錄不能判斷症狀嚴重度或取代醫療評估。</span></div>
            <div class="field full"><label for="drugCoping">我採取的應對方式或需要的支持</label><textarea id="drugCoping" name="coping" maxlength="700" placeholder="例如：離開高風險情境、聯絡支持者、預約醫療諮詢">${escapeHtml(todayRecord.coping || "")}</textarea></div>
          </div>
          <div class="form-actions"><button class="btn" type="submit">${todayRecord.date === todayKey() ? "更新今日紀錄" : "儲存今日打卡"}</button></div>
        </form>
      </section>
      <section class="card card-pad module-section drug-help">
        ${cardHeading("專業戒癮求助", "專業治療與陪伴能提升安全與支持，不必獨自面對。")}
        <div class="drug-help-grid">
          <article class="drug-helpline"><span class="tag">24 小時求助專線</span><h3>毒品危害防制諮詢</h3><p>可洽詢地方毒品危害防制中心，取得戒癮諮詢與轉介資訊。</p><a class="phone-link" href="tel:0800770885">0800-770-885</a><small>免付費專線</small></article>
          <article class="resource-card"><span class="tag blue">醫療院所</span><h3 style="margin-top:9px">尋找成癮治療團隊</h3><p>可向身心科、精神科、成癮治療門診或所在地衛生局詢問評估與治療資源。處方藥請勿自行停藥或改變劑量。</p><a class="btn secondary small spaced" href="https://www.mohw.gov.tw/" target="_blank" rel="noopener noreferrer">衛生福利部網站 ↗</a></article>
        </div>
        <div class="note spaced">若你不確定該去哪裡求助，可先撥 0800-770-885 詢問。若人身安全或身體狀況正處於急迫危險，請撥 119。</div>
      </section>`;
  }
  function renderGoal() {
    const goal = state.goal || {};
    const selected = goal.type || "smoking";
    const options = Object.entries(addictionTypes).map(([key, item]) =>
      `<label class="choice-card"><input type="radio" name="type" value="${key}" ${selected === key ? "checked" : ""}><span class="choice-emoji">${item.icon}</span><strong>${item.label}</strong><small>建立專屬計畫</small></label>`
    ).join("");
    const startDate = goal.startDate || todayKey();
    return `${pageHeading("YOUR GOAL", "我的戒除計畫", "設定符合自己步調的目標；計畫可以隨時調整，重新開始也很好。")}
      <form class="card form-card" id="goalForm">
        <div class="field"><span class="field-label">選擇想改變的習慣</span><div class="choice-grid">${options}</div></div>
        <div class="form-grid spaced">
          <div class="field"><label for="startDate">開始戒除日期</label><input id="startDate" name="startDate" type="date" max="${todayKey()}" value="${escapeHtml(startDate)}" required><span class="field-hint">依照這個日期計算戒除天數。</span></div>
          <div class="field"><label for="dailyUsage">過去平均每日使用量</label><input id="dailyUsage" name="dailyUsage" type="number" min="0" step="0.1" value="${escapeHtml(goal.dailyUsage ?? "")}" placeholder="例如：10"><span class="field-hint">作為個人追蹤參考，不作醫療判斷。</span></div>
          <div class="field"><label for="unitCost">每次使用平均花費（元）</label><input id="unitCost" name="unitCost" type="number" min="0" step="1" value="${escapeHtml(goal.unitCost ?? "")}" placeholder="例如：5"><span class="field-hint">每日估算花費 = 每日使用量 × 每次花費。</span></div>
          <div class="field"><label for="personalGoal">我的個人目標</label><input id="personalGoal" name="personalGoal" maxlength="100" value="${escapeHtml(goal.personalGoal || "")}" placeholder="例如：先完成 30 天，找回自在呼吸"></div>
        </div>
        ${state.relapses.length ? `<div class="note spaced">你已記錄 ${state.relapses.length} 次重新挑戰。過程有起伏很正常，計畫可以依現在的需要調整。</div>` : ""}
        <div class="form-actions"><button class="btn secondary" type="reset">清除未儲存內容</button><button class="btn" type="submit">儲存戒除計畫</button></div>
      </form>
      ${state.goal ? `<section class="card card-pad section-spacer">${cardHeading("目前計畫", "這些設定可隨時更新。")}<div class="flex-between"><div><span class="tag">${goalType().icon} ${goalType().label}</span><p class="muted" style="font-size:12px;margin:9px 0 0">${escapeHtml(goal.personalGoal || "以自己的步調，持續照顧自己。")}</p></div><strong>${currentDays()} 天</strong></div></section>` : ""}`;
  }
  function renderCheckin() {
    const record = todayRecord();
    const moodOptions = ["平靜", "有精神", "焦慮", "低落", "疲累"];
    const bodyOptions = ["很好", "普通", "不太舒服", "有明顯不適"];
    const temptationOptions = ["沒有", "輕微", "明顯", "很強烈"];
    const checkOptions = (name, values, current) => `<div class="inline-choice">${values.map((value) => `<label class="pill-option"><input type="radio" name="${name}" value="${value}" ${current === value ? "checked" : ""}>${value}</label>`).join("")}</div>`;
    const taskItems = taskDefinitions.map(([key, title, points]) => `<label class="task-option ${record[key] ? "completed" : ""}"><input type="checkbox" name="${key}" ${record[key] ? "checked" : ""}><span>${title}</span><small>${key === "avoid" ? "每日記錄" : `完成 +${points} 點`}</small></label>`).join("");
    return `${pageHeading("DAILY CHECK-IN", "今天的你，感覺如何？", "不需要完美，只要誠實地記錄當下。你的每一份努力都值得被看見。")}
      ${!state.goal ? `<div class="alert" style="margin-bottom:15px"><span>🌿</span><div><strong>先為自己設定一個方向</strong>設定戒除計畫後，就能一起記錄每日的改變。 <button class="text-button" data-page="goal">設定目標 →</button></div></div>` : ""}
      <form class="card form-card" id="checkinForm">
        ${cardHeading("今日任務", "打卡獎勵每日一次；健康任務完成後可領取積分。")}
        <div class="task-form-list">${taskItems}</div>
        <div class="form-grid spaced">
          <div class="field"><span class="field-label">今天的心情</span>${checkOptions("mood", moodOptions, record.mood)}</div>
          <div class="field"><span class="field-label">今天的身體狀況</span>${checkOptions("body", bodyOptions, record.body)}</div>
          <div class="field"><span class="field-label">今天有出現使用慾望嗎？</span>${checkOptions("craving", temptationOptions, record.craving)}</div>
          <div class="field"><label for="trigger">誘惑情境紀錄</label><input id="trigger" name="trigger" maxlength="250" value="${escapeHtml(record.trigger || "")}" placeholder="例如：下班後、感到壓力時"></div>
          <div class="field full"><label for="coping">我採取的應對方式</label><textarea id="coping" name="coping" maxlength="1000" placeholder="例如：打給朋友、喝水、離開現場、深呼吸...">${escapeHtml(record.coping || "")}</textarea></div>
        </div>
        <div class="note spaced">完成每日打卡可獲得 10 點；完成健康活動、喝足水分或運動，各可獲得 5 點，每項每日最多一次。</div>
        <div class="form-actions"><button class="btn" type="submit">${record.checkedIn ? "更新今日紀錄" : "儲存今日打卡　＋10 點"}</button></div>
      </form>`;
  }
  function renderProgress() {
    const now = new Date();
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    const weekStart = daysAgoISO(6);
    const saved = totalSaved();
    const entries = Object.values(state.daily);
    const loggedCount = entries.length;
    const streak = (() => {
      let n = 0;
      const cursor = parseDate(todayKey());
      while (state.daily[localISO(cursor)]?.avoid) { n += 1; cursor.setDate(cursor.getDate() - 1); }
      return n;
    })();
    return `${pageHeading("YOUR PROGRESS", "看見一路走來的改變", "數字不是評分，而是提醒你已經付出的努力。")}
      ${!state.goal ? emptyState("↗", "先設定你的戒除目標", "有了開始日期，就能計算旅程天數並建立專屬統計。", '<button class="btn" data-page="goal">設定戒除目標</button>') : ""}
      <div class="metric-grid">
        <div class="card metric-card"><small>戒除旅程天數</small><strong>${currentDays()} 天</strong><span>${goalType()?.label || "尚未設定目標"}</span></div>
        <div class="card metric-card"><small>本週打卡次數</small><strong>${checkinCount(weekStart)} 次</strong><span>最近 7 天</span></div>
        <div class="card metric-card"><small>本月打卡次數</small><strong>${checkinCount(monthStart)} 次</strong><span>${now.getMonth() + 1} 月</span></div>
        <div class="card metric-card"><small>任務完成率</small><strong>${completionRate()}%</strong><span>${loggedCount} 天有紀錄</span></div>
      </div>
      <div class="metric-grid">
        <div class="card metric-card"><small>累積節省金額</small><strong>${money(saved)}</strong><span>只計成功避免使用的日子</span></div>
        <div class="card metric-card"><small>連續成功避免使用</small><strong>${streak} 天</strong><span>依每日打卡紀錄計算</span></div>
      </div>
      <div class="chart-grid">
        <section class="card chart-card"><h3>近七日任務完成率</h3><p>每一天完成任務的比例</p><div class="chart-container"><canvas id="weeklyChart" aria-label="近七日任務完成率圖表"></canvas></div></section>
        <section class="card chart-card"><h3>本月每週打卡</h3><p>每週完成打卡的天數</p><div class="chart-container"><canvas id="monthlyChart" aria-label="本月每週打卡圖表"></canvas></div></section>
      </div>
      ${!window.Chart ? `<p class="note spaced">目前無法連線載入 Chart.js，圖表已改用內建離線視覺化呈現；網路可用時會自動使用 Chart.js。</p>` : ""}
      <div class="note spaced">節省金額僅估算已打卡且成功避免使用的日期：每日原使用量 × 每次平均花費。未記錄或未成功避免使用的日期不會計入。</div>`;
  }
  function renderCharts() {
    const dailyLabels = Array.from({ length: 7 }, (_, index) => {
      const date = daysAgoISO(6 - index);
      return fmtDate(date, { month: "numeric", day: "numeric" });
    });
    const dailyValues = Array.from({ length: 7 }, (_, index) => {
      const entry = state.daily[daysAgoISO(6 - index)] || {};
      return Math.round(recordCompletion(entry) / taskDefinitions.length * 100);
    });
    const thisMonthDates = Object.keys(state.daily).filter((date) => date.startsWith(todayKey().slice(0, 7)) && state.daily[date].checkedIn);
    const currentDay = new Date().getDate();
    const weekCount = Math.ceil(currentDay / 7);
    const weeks = Array.from({ length: weekCount }, (_, index) => {
      const start = index * 7 + 1;
      const end = Math.min((index + 1) * 7, currentDay);
      return thisMonthDates.filter((date) => {
        const day = Number(date.slice(-2));
        return day >= start && day <= end;
      }).length;
    });
    if (!window.Chart) {
      const weekly = $("#weeklyChart");
      const monthly = $("#monthlyChart");
      if (weekly) {
        const points = dailyValues.map((value, index) => `${42 + index * 52},${160 - value * 1.25}`).join(" ");
        weekly.outerHTML = `<svg class="chart-fallback" viewBox="0 0 400 205" role="img" aria-label="近七日任務完成率：${dailyValues.map((value, index) => `${dailyLabels[index]} ${value}%`).join("、")}">
          <g stroke="#edf2ef" stroke-width="1"><path d="M38 35H390M38 97.5H390M38 160H390"/></g>
          <g fill="#87968e" font-size="10" font-family="sans-serif"><text x="5" y="39">100%</text><text x="13" y="101">50%</text><text x="25" y="164">0%</text>${dailyLabels.map((label, index) => `<text x="${42 + index * 52}" y="187" text-anchor="middle">${escapeHtml(label)}</text>`).join("")}</g>
          <polyline points="${points}" fill="none" stroke="#55b991" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          ${dailyValues.map((value, index) => `<circle cx="${42 + index * 52}" cy="${160 - value * 1.25}" r="4" fill="#55b991"/>`).join("")}
        </svg>`;
      }
      if (monthly) {
        const slot = 352 / Math.max(weekCount, 1);
        monthly.outerHTML = `<svg class="chart-fallback" viewBox="0 0 400 205" role="img" aria-label="本月每週打卡：${weeks.map((value, index) => `第${index + 1}週 ${value}次`).join("、")}">
          <g stroke="#edf2ef" stroke-width="1"><path d="M38 40H390M38 100H390M38 160H390"/></g>
          <g fill="#87968e" font-size="10" font-family="sans-serif"><text x="20" y="44">7</text><text x="20" y="104">3</text><text x="25" y="164">0</text>${weeks.map((_, index) => `<text x="${38 + slot * index + slot / 2}" y="187" text-anchor="middle">第${index + 1}週</text>`).join("")}</g>
          ${weeks.map((value, index) => { const height = Math.max(2, value / 7 * 120); const x = 38 + slot * index + slot * .24; return `<rect x="${x}" y="${160 - height}" width="${slot * .52}" height="${height}" rx="6" fill="#8bbbd3"/>`; }).join("")}
        </svg>`;
      }
      return;
    }
    const chartDefaults = {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: "#244b3b", padding: 10, displayColors: false } },
      scales: { x: { grid: { display: false }, ticks: { color: "#87968e", font: { family: "DM Sans, Noto Sans TC", size: 10 } } }, y: { beginAtZero: true, grid: { color: "#edf2ef" }, ticks: { color: "#87968e", font: { size: 10 } } } }
    };
    const weeklyCanvas = $("#weeklyChart");
    const monthlyCanvas = $("#monthlyChart");
    if (weeklyCanvas) {
      activeCharts.push(new Chart(weeklyCanvas, {
        type: "line",
        data: { labels: dailyLabels, datasets: [{ data: dailyValues, borderColor: "#55b991", backgroundColor: "rgba(85,185,145,.13)", fill: true, tension: .35, pointRadius: 3, pointBackgroundColor: "#55b991" }] },
        options: { ...chartDefaults, scales: { ...chartDefaults.scales, y: { ...chartDefaults.scales.y, max: 100, ticks: { ...chartDefaults.scales.y.ticks, callback: (value) => `${value}%` } } } }
      }));
    }
    if (monthlyCanvas) {
      activeCharts.push(new Chart(monthlyCanvas, {
        type: "bar",
        data: { labels: weeks.map((_, index) => `第 ${index + 1} 週`), datasets: [{ data: weeks, backgroundColor: "#8bbbd3", borderRadius: 7, maxBarThickness: 38 }] },
        options: { ...chartDefaults, scales: { ...chartDefaults.scales, y: { ...chartDefaults.scales.y, suggestedMax: 7, ticks: { ...chartDefaults.scales.y.ticks, stepSize: 1 } } } }
      }));
    }
  }
  function renderRewards() {
    const rewardCards = rewards.map((item) => {
      const canRedeem = state.points >= item.cost;
      return `<article class="card reward-card"><div class="reward-symbol">${item.icon}</div><div class="reward-info"><h3>${item.name}</h3><p>${item.description}</p><span class="reward-cost">✧ ${item.cost} 點</span></div><div class="reward-actions"><button class="btn small ${canRedeem ? "" : "secondary"}" data-redeem="${item.id}" ${canRedeem ? "" : "disabled"}>${canRedeem ? "兌換" : "積分不足"}</button></div></article>`;
    }).join("");
    const history = state.redemptions.length
      ? `<div class="history-list">${[...state.redemptions].reverse().map((entry) => `<div class="history-row"><div><strong>${escapeHtml(entry.name)}</strong><small>${fmtDate(entry.date, { year: "numeric", month: "long", day: "numeric" })} ・ 模擬兌換</small></div><span class="points">-${entry.cost} 點</span></div>`).join("")}</div>`
      : emptyState("✧", "還沒有兌換紀錄", "累積積分後，挑一份喜歡的獎勵送給自己。");
    return `${pageHeading("REWARDS", "把努力，兌換成小小的獎勵", "每一點積分都是你照顧自己的證明。")}
      <section class="card card-pad" style="margin-bottom:16px;background:linear-gradient(110deg,#f0f8f4,#f2f7fb)"><div class="flex-between"><div><div class="eyebrow">MY POINTS</div><h2 style="font-size:25px">${state.points.toLocaleString()} <span class="muted" style="font-size:12px">點</span></h2><p class="page-subtitle">每日打卡 +10 點 ・ 健康任務每項 +5 點 ・ 連續 7 天 +50 點</p></div><span class="stat-icon" style="width:48px;height:48px;font-size:23px">✧</span></div></section>
      <div class="reward-grid">${rewardCards}</div>
      <section class="card card-pad section-spacer">${cardHeading("兌換紀錄", "兌換內容僅供模擬，不涉及實際付款或寄送。")}${history}</section>`;
  }
  function renderDream() {
    const saved = totalSaved();
    const target = Math.max(0, Number(state.dream.target) || 0);
    const percent = target ? Math.min(100, Math.round(saved / target * 100)) : 0;
    const preview = state.dream.image
      ? `<img src="${escapeHtml(state.dream.image)}" alt="夢想圖片">`
      : `<span class="dream-emoji">🌄</span>`;
    return `${pageHeading("DREAM FUND", "為未來的自己存一個夢想", "基金依據已打卡且成功避免使用的日子估算，不會計入未完成戒除的日期。")}
      <div class="card dream-hero">
        <div><div class="eyebrow">MY DREAM FUND</div><h2>${escapeHtml(state.dream.name || "每一個健康選擇，都在靠近夢想")}</h2>
          <div class="dream-total">${money(saved)}</div><span class="muted" style="font-size:11px">目前累積（已成功避免使用的估算節省）</span>
          <div class="dream-target"><div class="progress-track"><span style="width:${percent}%"></span></div><div class="dream-meta"><span>完成 ${percent}%</span><span>距離目標還差 ${money(Math.max(0, target - saved))}</span></div><small class="muted">${target ? `目標金額 ${money(target)}` : "設定夢想目標金額，讓旅程更有方向。"}</small></div>
        </div><div class="dream-preview">${preview}</div>
      </div>
      <form class="card form-card section-spacer" id="dreamForm">
        ${cardHeading("設定你的夢想")}
        <div class="form-grid">
          <div class="field"><label for="dreamName">夢想名稱</label><input id="dreamName" name="name" maxlength="70" value="${escapeHtml(state.dream.name)}" placeholder="例如：去山海旅行"></div>
          <div class="field"><label for="dreamTarget">夢想目標金額（元）</label><input id="dreamTarget" name="target" type="number" min="0" step="100" value="${escapeHtml(state.dream.target || "")}" placeholder="例如：20000"></div>
          <div class="field full"><label for="dreamImage">夢想圖片（選填）</label><input id="dreamImage" name="image" type="file" accept="image/*"><span class="field-hint">圖片只存在此瀏覽器，建議使用 1 MB 以下的圖片。</span></div>
        </div>
        <div class="form-actions"><button class="btn" type="submit">儲存夢想設定</button></div>
      </form>`;
  }
  function renderKnowledge() {
    const categories = ["戒菸", "戒酒", "戒毒"];
    const colorClass = { 戒酒: "blue", 戒毒: "gold" };
    return `${pageHeading("HEALTH LIBRARY", "多懂一點，讓選擇更有力量", "內容提供一般健康資訊，不能取代醫療診斷或個人化治療建議。")}
      ${categories.map((category) => `<section class="section-spacer"><div class="card-heading"><div><h2>${category}</h2><p>了解影響、認識風險，找到適合自己的支持。</p></div><span class="tag ${colorClass[category] || ""}">${articles.filter((item) => item.category === category).length} 篇內容</span></div><div class="knowledge-grid">${articles.filter((item) => item.category === category).map((article) => `<article class="card knowledge-card" role="button" tabindex="0" data-article="${articles.indexOf(article)}"><div class="knowledge-card-top"><span class="tag ${colorClass[category] || ""}">${article.category}</span><span class="muted">↗</span></div><h3>${article.title}</h3><p>${article.summary}</p></article>`).join("")}</div></section>`).join("")}`;
  }
  function renderSupport() {
    const supporters = state.supporters.length
      ? `<div class="supporter-grid">${state.supporters.map((person, index) => `<article class="card supporter-card"><div class="flex-between"><h3>${escapeHtml(person.name)}</h3><button class="text-button" data-remove-supporter="${index}">移除</button></div><div class="support-message">${escapeHtml(person.message || "你一直都有人支持，慢慢來就好。")}</div><div class="supporter-actions"><button class="btn small soft" data-share="${index}">模擬分享進度</button></div></article>`).join("")}</div>`
      : emptyState("♡", "建立你的支持小隊", "新增一位支持者，或是先把鼓勵留給自己。");
    const professionalHistory = state.professional.length
      ? `<div class="history-list">${[...state.professional].reverse().map((item) => `<div class="history-row"><div><strong>${escapeHtml(item.title)}</strong><small>${fmtDate(item.date, { year: "numeric", month: "long", day: "numeric" })} ・ ${escapeHtml(item.type)}</small>${item.note ? `<small>${escapeHtml(item.note)}</small>` : ""}</div><span class="tag blue">已記錄</span></div>`).join("")}</div>`
      : emptyState("＋", "還沒有專業協助紀錄", "可以記下諮詢、就醫或治療進度，方便回顧自己的照顧歷程。");
    const relapseHistory = state.relapses.length
      ? `<div class="history-list">${[...state.relapses].reverse().map((item) => `<div class="record-card"><div class="flex-between"><strong>${fmtDate(item.date, { year: "numeric", month: "long", day: "numeric" })}</strong><span class="tag gold">重新挑戰</span></div>${item.reason ? `<p><b>原因：</b>${escapeHtml(item.reason)}</p>` : ""}${item.context ? `<p><b>情境：</b>${escapeHtml(item.context)}</p>` : ""}${item.mood ? `<p><b>心情：</b>${escapeHtml(item.mood)}</p>` : ""}</div>`).join("")}</div>`
      : emptyState("🌱", "每段旅程都可能有起伏", "如果曾經復發，可以在這裡記錄並重新設定計畫。這不是失敗，而是了解自己的機會。");
    return `${pageHeading("SUPPORT & CARE", "專業協助與支持", "你不必獨自面對改變。找到可信任的人與專業團隊，一起走得更安心。")}
      <div class="alert"><span>⚠</span><div><strong>酒精與藥物戒斷風險提醒</strong>若你有酒精或藥物依賴，請勿自行突然停用或調整處方藥。戒斷可能造成嚴重甚至危及生命的症狀，請先尋求醫療人員評估及協助。若有緊急危險，請撥打 119。</div></div>
      <section class="section-spacer"><div class="card-heading"><div><h2>尋求專業協助</h2><p>聯繫前可先準備目前狀況、使用情形與想詢問的問題。</p></div></div><div class="resource-grid">
        <article class="card resource-card"><span class="tag">戒菸服務</span><h3 style="margin-top:9px">免費戒菸專線</h3><p>由專業人員提供戒菸諮詢與支持。</p><a class="phone-link" href="tel:0800636363">0800-636363</a></article>
        <article class="card resource-card"><span class="tag blue">衛生福利部</span><h3 style="margin-top:9px">成癮治療與相關資源</h3><p>可向衛生福利部、地方衛生局或毒品危害防制中心洽詢所在地服務。</p><a class="btn secondary small spaced" href="https://www.mohw.gov.tw/" target="_blank" rel="noopener noreferrer">前往衛福部網站 ↗</a></article>
        <article class="card resource-card"><span class="tag gold">戒毒諮詢</span><h3 style="margin-top:9px">毒品危害防制諮詢專線</h3><p>可聯繫地方毒品危害防制中心，詢問戒癮支持與治療轉介。</p><a class="phone-link" href="tel:0800770885">0800-770-885</a><p>免付費專線</p></article>
        <article class="card resource-card"><span class="tag gold">醫療院所</span><h3 style="margin-top:9px">尋找醫療協助</h3><p>可至身心科、精神科、家醫科或成癮治療相關門診，請醫療人員評估。</p><p>急症或立即危險請撥 <a class="text-button" href="tel:119">119</a>。</p></article>
        <article class="card resource-card"><span class="tag blue">陪伴支持</span><h3 style="margin-top:9px">找一位可信任的人</h3><p>告訴對方你希望怎麼被支持，例如陪診、定期關心，或在渴求時陪你轉換情境。</p></article>
      </div></section>
      <section class="section-spacer"><div class="card-heading"><div><h2>家人與朋友支持</h2><p>鼓勵訊息會在此 App 模擬呈現，不會實際傳送訊息。</p></div><button class="btn small" data-modal="supporter">＋ 新增支持者</button></div>${supporters}</section>
      ${state.shares.length ? `<section class="card card-pad section-spacer">${cardHeading("模擬分享紀錄", "訊息未傳送至外部平台。")}${state.shares.slice(-4).reverse().map((share) => `<div class="history-row"><div><strong>分享給 ${escapeHtml(share.name)}</strong><small>${fmtDate(share.date, { year: "numeric", month: "long", day: "numeric" })} ・ ${escapeHtml(share.message)}</small></div><span class="tag">模擬</span></div>`).join("")}</section>` : ""}
      <section class="section-spacer"><div class="card-heading"><div><h2>專業諮詢與治療進度</h2><p>僅儲存在你的瀏覽器，作為個人備忘。</p></div><button class="btn small secondary" data-modal="professional">＋ 新增紀錄</button></div><div class="card card-pad">${professionalHistory}</div></section>
      <section class="section-spacer"><div class="card-heading"><div><h2>重新挑戰紀錄</h2><p>復發不抹去你的努力。每一次都能讓你更了解需要哪些支持。</p></div><button class="btn small soft" data-modal="relapse">記錄一次重新挑戰</button></div><div class="card card-pad">${relapseHistory}</div></section>`;
  }
  function renderSettings() {
    return `${pageHeading("PERSONAL SETTINGS", "個人設定", "你的資料只儲存在目前使用的瀏覽器中。")}
      <form class="card form-card" id="settingsForm">${cardHeading("基本資料")}
        <div class="field"><label for="userName">稱呼</label><input id="userName" name="name" maxlength="24" required value="${escapeHtml(state.user.name)}" placeholder="你希望我們怎麼稱呼你？"></div>
        <div class="form-actions"><button class="btn" type="submit">儲存設定</button></div>
      </form>
      <section class="card form-card settings-danger section-spacer">${cardHeading("重設測試資料", "會清除目前瀏覽器中的目標、打卡、積分、夢想與紀錄。此操作無法復原。")}<button class="btn danger" data-reset>清除所有資料</button></section>
      <div class="note spaced">資料保存：本 App 使用 LocalStorage，不會將個人資料上傳至伺服器。請勿在共用裝置儲存敏感醫療資訊；清除瀏覽器資料也會刪除本 App 資料。</div>`;
  }
  function openModal(title, body, onSubmit) {
    const root = $("#modalRoot");
    root.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-header"><h2 id="modalTitle">${title}</h2><button class="icon-button" type="button" data-close-modal aria-label="關閉">×</button></div>${body}</section>`;
    root.hidden = false;
    root.onclick = (event) => {
      if (event.target === root || event.target.closest("[data-close-modal]")) {
        root.hidden = true;
        root.innerHTML = "";
      }
    };
    const form = $("form", root);
    if (form && onSubmit) form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (onSubmit(new FormData(form), form) !== false) {
        root.hidden = true;
        root.innerHTML = "";
      }
    });
    $("input, textarea, button", root)?.focus();
  }
  function openArticle(index) {
    const article = articles[index];
    if (!article) return;
    openModal(escapeHtml(article.title), `<span class="tag">${article.category}</span><p class="article-content">${escapeHtml(article.content)}</p><div class="note">本內容為一般健康資訊，無法取代醫療人員的個人化評估。若有疑慮，請向專業醫療人員諮詢。</div>`);
  }
  function openSupporterModal() {
    const preset = ["你的努力我都有看見，今天也一起慢慢來。", "需要我的時候，我都在。", "謝謝你願意照顧自己，我為你感到驕傲。"];
    openModal("新增支持者", `<form id="supporterForm"><div class="form-grid"><div class="field full"><label for="supporterName">支持者稱呼</label><input id="supporterName" name="name" maxlength="40" required placeholder="例如：小美、哥哥"></div><div class="field full"><label for="supporterMessage">給你的鼓勵</label><select id="supporterMessage" name="message">${preset.map((message) => `<option>${message}</option>`).join("")}</select></div></div><div class="form-actions"><button class="btn" type="submit">加入支持小隊</button></div></form>`, (data) => {
      state.supporters.push({ name: data.get("name").trim(), message: data.get("message") });
      saveState(); render(); toast("已新增支持者。");
    });
  }
  function openProfessionalModal() {
    openModal("新增專業協助紀錄", `<form id="professionalForm"><div class="form-grid"><div class="field"><label for="proTitle">紀錄標題</label><input id="proTitle" name="title" maxlength="80" required placeholder="例如：初次諮詢"></div><div class="field"><label for="proType">紀錄類型</label><select id="proType" name="type"><option>專業諮詢</option><option>醫療就診</option><option>治療進度</option><option>其他支持</option></select></div><div class="field"><label for="proDate">日期</label><input id="proDate" name="date" type="date" max="${todayKey()}" value="${todayKey()}" required></div><div class="field full"><label for="proNote">備註</label><textarea id="proNote" name="note" maxlength="500" placeholder="記下想回顧的重點（請避免輸入不必要的敏感資訊）"></textarea></div></div><div class="form-actions"><button class="btn" type="submit">儲存紀錄</button></div></form>`, (data) => {
      state.professional.push({ title: data.get("title").trim(), type: data.get("type"), date: data.get("date"), note: data.get("note").trim() });
      saveState(); render(); toast("專業協助紀錄已儲存。");
    });
  }
  function openRelapseModal() {
    openModal("記錄一次重新挑戰", `<div class="note" style="margin-bottom:14px">復發不是全部歸零。記錄下來，是為了更了解自己、讓下一步更有支持。</div><form id="relapseForm"><div class="form-grid"><div class="field"><label for="relapseDate">發生日期</label><input id="relapseDate" name="date" type="date" max="${todayKey()}" value="${todayKey()}" required></div><div class="field"><label for="relapseMood">當時心情</label><input id="relapseMood" name="mood" maxlength="60" placeholder="例如：壓力、孤單、疲憊"></div><div class="field full"><label for="relapseReason">發生原因（選填）</label><input id="relapseReason" name="reason" maxlength="250" placeholder="例如：面對壓力，當下不知道怎麼應對"></div><div class="field full"><label for="relapseContext">當時情境（選填）</label><textarea id="relapseContext" name="context" maxlength="500" placeholder="記下當時的環境或觸發因素"></textarea></div></div><div class="form-actions"><button class="btn soft" type="submit">保存紀錄，重新出發</button></div></form>`, (data) => {
      const date = data.get("date");
      state.relapses.push({ date, reason: data.get("reason").trim(), context: data.get("context").trim(), mood: data.get("mood").trim() });
      if (state.goal && date <= todayKey()) {
        state.goal.startDate = todayKey();
        state.goal.id = `goal-${Date.now()}`;
        toast("已記錄。新的開始日期設為今天，你的過往努力仍然被保留。");
      } else {
        toast("重新挑戰紀錄已保存。");
      }
      saveState(); render();
    });
  }
  function handleGoalSubmit(form) {
    const data = new FormData(form);
    const startDate = data.get("startDate");
    if (startDate > todayKey()) { toast("開始日期不能晚於今天。"); return; }
    const old = state.goal || {};
    state.goal = {
      id: old.id || `goal-${Date.now()}`,
      type: data.get("type"),
      startDate,
      dailyUsage: Math.max(0, Number(data.get("dailyUsage")) || 0),
      unitCost: Math.max(0, Number(data.get("unitCost")) || 0),
      personalGoal: data.get("personalGoal").trim()
    };
    saveState(); render(); toast("戒除計畫已儲存，從今天開始好好照顧自己。");
  }
  function handleSmokingCount(count) {
    const safeCount = Math.max(0, Math.min(500, Math.round(Number(count) || 0)));
    state.smoking.daily[todayKey()] = safeCount;
    saveState();
    render();
    toast(`已記錄今天抽菸 ${safeCount} 支。`);
  }
  function handleAlcoholEntry(entry) {
    if (!Number.isFinite(entry.grams) || entry.grams <= 0 || !Number.isFinite(entry.units) || entry.units <= 0) {
      toast("飲品換算數值無效，請檢查容量與酒精濃度。");
      return;
    }
    if (!state.alcohol.daily[todayKey()]) state.alcohol.daily[todayKey()] = [];
    state.alcohol.daily[todayKey()].push({
      name: String(entry.name).slice(0, 60),
      grams: Math.round(entry.grams * 100) / 100,
      units: Math.round(entry.units * 1000) / 1000
    });
    state.alcohol.alcoholFreeDates[todayKey()] = false;
    saveState();
    render();
    toast(`已記錄 ${entry.name}：${entry.grams.toFixed(1)} 克純酒精，約 ${entry.units.toFixed(2)} 單位。`);
  }
  function handleAlcoholPreset(index) {
    const preset = alcoholPresets[index];
    if (!preset) return;
    const grams = preset.volume * (preset.abv / 100) * alcoholDensity;
    handleAlcoholEntry({ name: preset.name, grams, units: grams / gramsPerAlcoholUnit });
  }
  function handleAlcoholSettingsSubmit(form) {
    const data = new FormData(form);
    state.alcohol.gender = data.get("gender");
    state.alcohol.dailyLimit = Math.max(0, Number(data.get("dailyLimit")) || 0);
    state.alcohol.weeklyLimit = Math.max(0, Number(data.get("weeklyLimit")) || 0);
    saveState(); render(); toast("個人追蹤上限已儲存。請記得這不是安全飲酒保證。");
  }
  function handleAlcoholPlanSubmit(form) {
    state.alcohol.noAlcoholDays = new FormData(form).getAll("noAlcoholDays").map(Number).filter((day) => Number.isInteger(day) && day >= 0 && day <= 6);
    saveState(); render(); toast("本週無酒日安排已儲存。");
  }
  function handleDrugCheckinSubmit(form) {
    const data = new FormData(form);
    state.drugs.daily[todayKey()] = {
      date: todayKey(),
      success: data.get("success") === "on",
      mood: data.get("mood") || "",
      trigger: String(data.get("trigger") || "").trim(),
      symptoms: data.getAll("symptoms"),
      coping: String(data.get("coping") || "").trim()
    };
    const earned = state.drugs.daily[todayKey()].success && award(`drug-checkin:${todayKey()}`, 10, "完成戒毒每日成功打卡");
    saveState(); render();
    toast(earned ? "今日紀錄已保存，獲得每日打卡 10 點。每一步都值得肯定。" : "今日紀錄已保存；已領取的打卡積分不會重複發放。");
  }
  function handleCheckinSubmit(form) {
    const data = new FormData(form);
    const previous = todayRecord();
    const record = { ...previous, date: todayKey() };
    taskDefinitions.forEach(([key]) => { record[key] = data.get(key) === "on"; });
    record.mood = data.get("mood") || "";
    record.body = data.get("body") || "";
    record.craving = data.get("craving") || "";
    record.trigger = data.get("trigger").trim();
    record.coping = data.get("coping").trim();
    record.savedAmount = record.avoid && state.goal ? (Number(state.goal.dailyUsage) || 0) * (Number(state.goal.unitCost) || 0) : 0;
    record.checkedIn = true;
    state.daily[todayKey()] = record;
    const newlyEarned = [];
    if (award(`checkin:${todayKey()}`, 10, "完成每日打卡")) newlyEarned.push("打卡 +10");
    taskDefinitions.filter(([, , points]) => points > 0).forEach(([key, title, points]) => {
      if (record[key] && award(`task:${todayKey()}:${key}`, points, title)) newlyEarned.push(`${title} +${points}`);
    });
    maybeAwardStreak();
    saveState(); render();
    toast(newlyEarned.length ? `紀錄已保存！獲得 ${newlyEarned.join("、")} 點。` : "今日紀錄已更新，已領取的積分不會重複發放。");
  }
  function redeem(id) {
    const item = rewards.find((reward) => reward.id === id);
    if (!item || state.points < item.cost) return;
    if (!window.confirm(`確認使用 ${item.cost} 點兌換「${item.name}」？此為模擬兌換，不會實際付款或寄送。`)) return;
    state.points -= item.cost;
    state.redemptions.push({ ...item, date: todayKey() });
    saveState(); render(); toast(`已模擬兌換「${item.name}」，祝賀你的努力！`);
  }
  function handleDreamSubmit(form) {
    const data = new FormData(form);
    const file = data.get("image");
    const save = (image) => {
      state.dream = { name: data.get("name").trim(), target: Math.max(0, Number(data.get("target")) || 0), image: image || state.dream.image || "" };
      saveState(); render(); toast("夢想基金設定已儲存。");
    };
    if (file && file.size) {
      if (!file.type.startsWith("image/")) { toast("請選擇圖片檔案。"); return; }
      if (file.size > 1024 * 1024) { toast("圖片大小請控制在 1 MB 以內，避免超出瀏覽器儲存空間。"); return; }
      const reader = new FileReader();
      reader.onload = () => save(String(reader.result));
      reader.onerror = () => toast("圖片讀取失敗，請重新選擇。");
      reader.readAsDataURL(file);
    } else save(state.dream.image);
  }
  function navigate(page) {
    if (!navItems.some(([id]) => id === page)) return;
    currentPage = page;
    $("#sidebar").classList.remove("open");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document.addEventListener("click", (event) => {
    const pageLink = event.target.closest("[data-page]");
    if (pageLink) { event.preventDefault(); navigate(pageLink.dataset.page); return; }
    const cigaretteStep = event.target.closest("[data-cigarette-step]");
    if (cigaretteStep) {
      handleSmokingCount((Number(state.smoking.daily[todayKey()]) || 0) + Number(cigaretteStep.dataset.cigaretteStep));
      return;
    }
    if (event.target.closest("[data-quick-beer]")) {
      handleAlcoholEntry({ name: "330 ml 啤酒（便捷估算）", grams: 10, units: 1 });
      return;
    }
    if (event.target.closest("[data-quick-unit]")) {
      handleAlcoholEntry({ name: "純酒精 1 單位（便捷記錄）", grams: gramsPerAlcoholUnit, units: 1 });
      return;
    }
    const drinkPreset = event.target.closest("[data-drink-preset]");
    if (drinkPreset) { handleAlcoholPreset(Number(drinkPreset.dataset.drinkPreset)); return; }
    const freeDayButton = event.target.closest("[data-alcohol-free]");
    if (freeDayButton) {
      const date = freeDayButton.dataset.alcoholFree;
      if (state.alcohol.alcoholFreeDates[date]) {
        state.alcohol.alcoholFreeDates[date] = false;
        saveState(); render(); toast("已取消這一天的無酒日打卡。");
      } else if (alcoholDayUnits(date) > 0) {
        toast("這天已有飲酒紀錄，請先調整紀錄後再標記無酒日。");
      } else {
        state.alcohol.alcoholFreeDates[date] = true;
        saveState(); render(); toast("無酒日打卡完成，替自己好好肯定這一步。");
      }
      return;
    }
    const removeDrink = event.target.closest("[data-remove-drink]");
    if (removeDrink) {
      const entries = state.alcohol.daily[todayKey()] || [];
      entries.splice(Number(removeDrink.dataset.removeDrink), 1);
      if (!entries.length) delete state.alcohol.daily[todayKey()];
      saveState(); render(); toast("已移除這筆飲品紀錄。");
      return;
    }
    if (event.target.closest("[data-modal='supporter']")) { openSupporterModal(); return; }
    if (event.target.closest("[data-modal='professional']")) { openProfessionalModal(); return; }
    if (event.target.closest("[data-modal='relapse']")) { openRelapseModal(); return; }
    const article = event.target.closest("[data-article]");
    if (article) { openArticle(Number(article.dataset.article)); return; }
    const redeemButton = event.target.closest("[data-redeem]");
    if (redeemButton) { redeem(redeemButton.dataset.redeem); return; }
    const removeButton = event.target.closest("[data-remove-supporter]");
    if (removeButton) {
      const index = Number(removeButton.dataset.removeSupporter);
      if (Number.isInteger(index) && state.supporters[index]) {
        state.supporters.splice(index, 1); saveState(); render(); toast("支持者已移除。");
      }
      return;
    }
    const shareButton = event.target.closest("[data-share]");
    if (shareButton) {
      const supporter = state.supporters[Number(shareButton.dataset.share)];
      if (!supporter) return;
      const message = `我正在${goalType()?.label || "建立健康習慣"}，已累積 ${currentDays()} 天旅程、完成 ${checkinCount(daysAgoISO(6))} 次近七日打卡。謝謝你的支持！`;
      state.shares.push({ name: supporter.name, message, date: todayKey() });
      saveState(); render(); toast("已建立模擬分享紀錄，訊息沒有傳送至外部平台。");
      return;
    }
    if (event.target.closest("[data-reset]")) {
      if (!window.confirm("確定要清除所有 App 資料嗎？此操作無法復原。")) return;
      state = defaultState();
      saveState(); navigate("dashboard"); toast("資料已重設，可以重新開始。");
    }
  });
  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (form.id === "goalForm") { event.preventDefault(); handleGoalSubmit(form); }
    if (form.id === "checkinForm") { event.preventDefault(); handleCheckinSubmit(form); }
    if (form.id === "drugCheckinForm") { event.preventDefault(); handleDrugCheckinSubmit(form); }
    if (form.id === "smokingLogForm") { event.preventDefault(); handleSmokingCount(new FormData(form).get("count")); }
    if (form.id === "smokingSettingsForm") {
      event.preventDefault();
      const data = new FormData(form);
      state.smoking.baselineDaily = Math.max(0, Number(data.get("baselineDaily")) || 0);
      state.smoking.packPrice = Math.max(0, Number(data.get("packPrice")) || 0);
      saveState(); render(); toast("戒菸前用量與菸價設定已更新。");
    }
    if (form.id === "customDrinkForm") {
      event.preventDefault();
      const data = new FormData(form);
      const volume = Number(data.get("volume"));
      const abv = Number(data.get("abv"));
      const grams = volume * (abv / 100) * alcoholDensity;
      handleAlcoholEntry({ name: data.get("name").trim() || `${volume} ml 飲品（${abv}%）`, grams, units: grams / gramsPerAlcoholUnit });
    }
    if (form.id === "alcoholSettingsForm") { event.preventDefault(); handleAlcoholSettingsSubmit(form); }
    if (form.id === "alcoholPlanForm") { event.preventDefault(); handleAlcoholPlanSubmit(form); }
    if (form.id === "dreamForm") { event.preventDefault(); handleDreamSubmit(form); }
    if (form.id === "settingsForm") {
      event.preventDefault();
      state.user.name = new FormData(form).get("name").trim() || "安安";
      saveState(); render(); toast("個人設定已更新。");
    }
  });
  document.addEventListener("change", (event) => {
    if (event.target.id === "alcoholGender") {
      const defaults = defaultAlcoholLimits[event.target.value];
      if (defaults) {
        $("#dailyAlcoholLimit").value = defaults.daily;
        $("#weeklyAlcoholLimit").value = defaults.weekly;
      }
    }
    if (event.target.id === "cigaretteInput") {
      $("#cigaretteCount").textContent = Math.max(0, Math.round(Number(event.target.value) || 0));
    }
  });
  $("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  document.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-article]")) {
      event.preventDefault(); openArticle(Number(event.target.dataset.article));
    }
    if (event.key === "Escape") { $("#modalRoot").hidden = true; $("#modalRoot").innerHTML = ""; $("#sidebar").classList.remove("open"); }
  });
  render();
})();
