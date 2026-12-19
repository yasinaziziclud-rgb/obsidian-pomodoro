"use strict";

const {
  Plugin,
  ItemView,
  PluginSettingTab,
  Setting,
  Notice,
  Modal,
  TFile,
  setIcon,
  normalizePath,
} = require("obsidian");

const VIEW_TYPE = "pomodoro-dial-view";
const MODES = ["focus", "short", "long"];
const TICKS = 60;

const DEFAULT_SETTINGS = {
  focusMin: 25,
  shortMin: 5,
  longMin: 15,
  longEvery: 4,
  dailyGoal: 8,
  autoStartBreaks: true,
  autoStartFocus: false,
  sound: true,
  volume: 60,
  desktopNotify: false,
  statusBar: true,
  logToNote: false,
  logPath: "Pomodoro Log.md",
  language: "fa",
  persianDigits: true,
};

/* ------------------------------------------------------------------ */
/*  Translations                                                       */
/* ------------------------------------------------------------------ */

const I18N = {
  fa: {
    title: "پومودورو",
    focus: "تمرکز",
    short: "استراحت کوتاه",
    long: "استراحت بلند",
    ready: "آماده شروع",
    runningFocus: "در حال تمرکز",
    runningBreak: "وقت استراحت",
    paused: "متوقف شد",
    start: "شروع",
    pause: "توقف",
    resume: "ادامه",
    reset: "بازنشانی",
    skip: "رد کردن",
    labelPlaceholder: "الان روی چه کاری تمرکز می‌کنی؟",
    sessionOf: (n, total) => `جلسهٔ ${n} از ${total}`,
    nextUp: (x) => `بعدی: ${x}`,
    todaySessions: "جلسه‌های امروز",
    focusMinutes: "دقیقه تمرکز",
    focusHours: "ساعت تمرکز",
    streak: "روز پیاپی",
    last7: "هفت روز اخیر",
    doneFocus: "جلسهٔ تمرکز تمام شد. یک استراحت حقته!",
    doneShort: "استراحت تمام شد. وقت برگشتنه!",
    doneLong: "استراحت بلند تمام شد. دوباره شروع کنیم؟",
    goalReached: "به هدف امروزت رسیدی!",
    insertStats: (n, min) => `🍅 امروز ${n} جلسه، ${min} دقیقه تمرکز`,
    logFailed: "ثبت جلسه در یادداشت انجام نشد.",
    notifyDenied: "مرورگر اجازهٔ اعلان نداد. از تنظیمات سیستم فعالش کن.",
    cmdToggle: "شروع / توقف تایمر",
    cmdReset: "بازنشانی تایمر",
    cmdSkip: "رد کردن مرحله",
    cmdOpen: "باز کردن پنل پومودورو",
    cmdFocus: "شروع جلسهٔ تمرکز",
    cmdShort: "شروع استراحت کوتاه",
    cmdLong: "شروع استراحت بلند",
    cmdInsert: "درج آمار امروز در یادداشت",
    // settings
    s_timer: "تایمر",
    s_focus: "مدت تمرکز",
    s_focus_d: "به دقیقه",
    s_short: "استراحت کوتاه",
    s_short_d: "به دقیقه",
    s_long: "استراحت بلند",
    s_long_d: "به دقیقه",
    s_every: "استراحت بلند بعد از چند جلسه",
    s_goal: "هدف روزانه",
    s_goal_d: "تعداد جلسه‌هایی که می‌خوای امروز انجام بدی",
    s_auto: "خودکار",
    s_autobreak: "شروع خودکار استراحت",
    s_autobreak_d: "بعد از هر جلسهٔ تمرکز، استراحت خودش شروع می‌شه",
    s_autofocus: "شروع خودکار جلسهٔ بعدی",
    s_autofocus_d: "بعد از هر استراحت، جلسهٔ تمرکز خودش شروع می‌شه",
    s_alerts: "هشدارها",
    s_sound: "صدای پایان مرحله",
    s_volume: "بلندی صدا",
    s_test: "پخش نمونه",
    s_desktop: "اعلان سیستم",
    s_desktop_d: "وقتی مرحله تمام شد، یک اعلان سیستم‌عامل نشان بده",
    s_status: "نمایش در نوار وضعیت",
    s_status_d: "زمان باقی‌مانده را پایین پنجره نشان بده",
    s_log: "ثبت در یادداشت",
    s_logon: "ثبت جلسه‌ها در یک یادداشت",
    s_logon_d: "بعد از هر جلسهٔ تمرکز یک خط به فایل اضافه می‌شه",
    s_logpath: "مسیر فایل",
    s_look: "زبان و ظاهر",
    s_lang: "زبان",
    s_lang_d: "نام دستورها بعد از راه‌اندازی مجدد افزونه عوض می‌شه",
    s_digits: "ارقام فارسی",
    s_digits_d: "اعداد را با ارقام فارسی نشان بده",
    s_data: "داده‌ها",
    s_reset: "پاک کردن آمار",
    s_reset_d: "همهٔ آمار و تاریخچهٔ جلسه‌ها حذف می‌شه",
    s_reset_btn: "پاک کردن",
    s_confirm: "آمار و تاریخچهٔ جلسه‌ها برای همیشه پاک می‌شه. ادامه بدیم؟",
    s_cancel: "انصراف",
    s_cleared: "آمار پاک شد.",
  },
  en: {
    title: "Pomodoro",
    focus: "Focus",
    short: "Short break",
    long: "Long break",
    ready: "Ready to start",
    runningFocus: "Focusing",
    runningBreak: "Break time",
    paused: "Paused",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    reset: "Reset",
    skip: "Skip",
    labelPlaceholder: "What are you focusing on?",
    sessionOf: (n, total) => `Session ${n} of ${total}`,
    nextUp: (x) => `Next: ${x}`,
    todaySessions: "Sessions today",
    focusMinutes: "focus minutes",
    focusHours: "focus hours",
    streak: "day streak",
    last7: "Last 7 days",
    doneFocus: "Focus session finished. Take a break!",
    doneShort: "Break is over. Time to get back to it.",
    doneLong: "Long break is over. Ready for another round?",
    goalReached: "You reached today's goal!",
    insertStats: (n, min) => `🍅 Today: ${n} sessions, ${min} min focused`,
    logFailed: "Couldn't write the session to your log note.",
    notifyDenied: "Notification permission was denied. Enable it in your system settings.",
    cmdToggle: "Start / pause timer",
    cmdReset: "Reset timer",
    cmdSkip: "Skip to next phase",
    cmdOpen: "Open Pomodoro panel",
    cmdFocus: "Start focus session",
    cmdShort: "Start short break",
    cmdLong: "Start long break",
    cmdInsert: "Insert today's stats",
    s_timer: "Timer",
    s_focus: "Focus length",
    s_focus_d: "Minutes",
    s_short: "Short break",
    s_short_d: "Minutes",
    s_long: "Long break",
    s_long_d: "Minutes",
    s_every: "Long break after",
    s_goal: "Daily goal",
    s_goal_d: "Focus sessions you want to finish each day",
    s_auto: "Automation",
    s_autobreak: "Start breaks automatically",
    s_autobreak_d: "A break begins as soon as a focus session ends",
    s_autofocus: "Start focus automatically",
    s_autofocus_d: "A focus session begins as soon as a break ends",
    s_alerts: "Alerts",
    s_sound: "End-of-phase sound",
    s_volume: "Volume",
    s_test: "Play sample",
    s_desktop: "System notifications",
    s_desktop_d: "Show an operating system notification when a phase ends",
    s_status: "Show in status bar",
    s_status_d: "Display the remaining time at the bottom of the window",
    s_log: "Session log",
    s_logon: "Log sessions to a note",
    s_logon_d: "Adds one line to the file after every focus session",
    s_logpath: "Log file path",
    s_look: "Language and appearance",
    s_lang: "Language",
    s_lang_d: "Command names change after you restart the plugin",
    s_digits: "Persian digits",
    s_digits_d: "Show numbers with Persian digits (Persian only)",
    s_data: "Data",
    s_reset: "Clear stats",
    s_reset_d: "Removes all stats and session history",
    s_reset_btn: "Clear",
    s_confirm: "This permanently deletes your stats and session history. Continue?",
    s_cancel: "Cancel",
    s_cleared: "Stats cleared.",
  },
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const pad = (n) => String(n).padStart(2, "0");

function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/* ------------------------------------------------------------------ */
/*  Plugin                                                             */
/* ------------------------------------------------------------------ */

class PomodoroPlugin extends Plugin {
  async onload() {
    this.listeners = new Set();
    await this.loadAll();

    this.registerView(VIEW_TYPE, (leaf) => new PomodoroView(leaf, this));

    this.addRibbonIcon("timer", this.t("title"), () => this.activateView());

    this.statusEl = this.addStatusBarItem();
    this.statusEl.addClass("pomo-status");
    this.registerDomEvent(this.statusEl, "click", () => this.activateView());

    this.addCommand({
      id: "toggle",
      name: this.t("cmdToggle"),
      icon: "timer",
      callback: () => this.toggle(),
    });
    this.addCommand({
      id: "reset",
      name: this.t("cmdReset"),
      icon: "rotate-ccw",
      callback: () => this.reset(),
    });
    this.addCommand({
      id: "skip",
      name: this.t("cmdSkip"),
      icon: "skip-forward",
      callback: () => this.skip(),
    });
    this.addCommand({
      id: "open",
      name: this.t("cmdOpen"),
      callback: () => this.activateView(),
    });
    this.addCommand({
      id: "start-focus",
      name: this.t("cmdFocus"),
      callback: () => this.startMode("focus"),
    });
    this.addCommand({
      id: "start-short",
      name: this.t("cmdShort"),
      callback: () => this.startMode("short"),
    });
    this.addCommand({
      id: "start-long",
      name: this.t("cmdLong"),
      callback: () => this.startMode("long"),
    });
    this.addCommand({
      id: "insert-stats",
      name: this.t("cmdInsert"),
      editorCallback: (editor) => {
        const today = this.todayStats();
        editor.replaceSelection(this.t("insertStats", this.n(today.sessions), this.n(today.minutes)));
      },
    });

    this.addSettingTab(new PomodoroSettingTab(this.app, this));

    this.app.workspace.onLayoutReady(() => {
      // A timer that ended while Obsidian was closed finishes quietly.
      if (this.state.status === "running" && Date.now() >= this.state.endsAt) {
        this.complete(false);
      }
      this.registerInterval(window.setInterval(() => this.tick(), 250));
      this.refreshStatusBar();
    });

    this.refreshStatusBar();
  }

  onunload() {
    window.clearTimeout(this._saveTimer);
    this.saveAll();
    if (this.audio) {
      try {
        this.audio.close();
      } catch (e) {
        /* ignore */
      }
    }
  }

  /* ---------- persistence ---------- */

  async loadAll() {
    const saved = (await this.loadData()) || {};
    this.settings = Object.assign({}, DEFAULT_SETTINGS, saved.settings);
    this.stats = Object.assign({ days: {}, recent: [] }, saved.stats);
    this.state = Object.assign(
      { mode: "focus", status: "idle", endsAt: 0, remainingMs: null, cycle: 0, label: "" },
      saved.state
    );
    if (this.state.remainingMs == null) {
      this.state.remainingMs = this.durationMs(this.state.mode);
    }
  }

  saveAll() {
    return this.saveData({ settings: this.settings, stats: this.stats, state: this.state });
  }

  queueSave() {
    window.clearTimeout(this._saveTimer);
    this._saveTimer = window.setTimeout(() => this.saveAll(), 400);
  }

  /* ---------- i18n ---------- */

  t(key, ...args) {
    const dict = I18N[this.settings.language] || I18N.en;
    const value = dict[key] !== undefined ? dict[key] : I18N.en[key];
    if (value === undefined) return key;
    return typeof value === "function" ? value(...args) : value;
  }

  get isRtl() {
    return this.settings.language === "fa";
  }

  digits(str) {
    if (this.settings.language === "fa" && this.settings.persianDigits) {
      return String(str).replace(/\d/g, (d) => FA_DIGITS[d]).replace(/\./g, "٫");
    }
    return String(str);
  }

  n(value) {
    return this.digits(String(value));
  }

  /* ---------- timer engine ---------- */

  durationMs(mode) {
    const s = this.settings;
    const min = mode === "focus" ? s.focusMin : mode === "short" ? s.shortMin : s.longMin;
    return min * 60 * 1000;
  }

  remainingMs() {
    const s = this.state;
    return s.status === "running" ? Math.max(0, s.endsAt - Date.now()) : s.remainingMs;
  }

  tick() {
    if (this.state.status !== "running") return;
    if (Date.now() >= this.state.endsAt) {
      this.complete(true);
      return;
    }
    this.emit("tick");
    this.refreshStatusBar();
  }

  start() {
    const s = this.state;
    if (s.status === "running") return;
    if (s.remainingMs <= 0) s.remainingMs = this.durationMs(s.mode);
    s.endsAt = Date.now() + s.remainingMs;
    s.status = "running";
    this.changed();
  }

  pause() {
    const s = this.state;
    if (s.status !== "running") return;
    s.remainingMs = Math.max(0, s.endsAt - Date.now());
    s.status = "paused";
    this.changed();
  }

  toggle() {
    if (this.state.status === "running") this.pause();
    else this.start();
  }

  reset() {
    const s = this.state;
    s.status = "idle";
    s.endsAt = 0;
    s.remainingMs = this.durationMs(s.mode);
    this.changed();
  }

  setMode(mode) {
    const s = this.state;
    if (s.mode === mode && s.status === "idle") return;
    s.mode = mode;
    s.status = "idle";
    s.endsAt = 0;
    s.remainingMs = this.durationMs(mode);
    this.changed();
  }

  startMode(mode) {
    this.setMode(mode);
    this.start();
  }

  nextModeAfter(finished) {
    if (finished === "focus") {
      return this.state.cycle >= this.settings.longEvery ? "long" : "short";
    }
    return "focus";
  }

  skip() {
    const s = this.state;
    const finished = s.mode;
    if (finished === "long") s.cycle = 0;
    const next = this.nextModeAfter(finished);
    this.setMode(next);
  }

  complete(notify) {
    const s = this.state;
    const finished = s.mode;

    if (finished === "focus") {
      this.recordSession();
      s.cycle += 1;
    } else if (finished === "long") {
      s.cycle = 0;
    }

    const next = this.nextModeAfter(finished);
    s.mode = next;
    s.remainingMs = this.durationMs(next);
    s.status = "idle";
    s.endsAt = 0;

    if (notify) this.alert(finished);

    const auto = next === "focus" ? this.settings.autoStartFocus : this.settings.autoStartBreaks;
    if (auto) this.start();
    else this.changed();
  }

  setLabel(value) {
    this.state.label = value;
    this.queueSave();
  }

  onDurationsChanged() {
    if (this.state.status === "idle") {
      this.state.remainingMs = this.durationMs(this.state.mode);
    }
    this.changed();
  }

  /* ---------- stats ---------- */

  recordSession() {
    const minutes = this.settings.focusMin;
    const key = dateKey();
    const day = this.stats.days[key] || (this.stats.days[key] = { sessions: 0, minutes: 0 });
    day.sessions += 1;
    day.minutes += minutes;

    const entry = { ts: Date.now(), minutes, label: this.state.label || "" };
    this.stats.recent.unshift(entry);
    if (this.stats.recent.length > 100) this.stats.recent.length = 100;

    this.logSession(entry);
  }

  todayStats() {
    return this.stats.days[dateKey()] || { sessions: 0, minutes: 0 };
  }

  streak() {
    const d = new Date();
    const has = (date) => {
      const day = this.stats.days[dateKey(date)];
      return day && day.sessions > 0;
    };
    if (!has(d)) d.setDate(d.getDate() - 1);
    let count = 0;
    while (has(d)) {
      count += 1;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }

  lastDays(count) {
    const out = [];
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const day = this.stats.days[dateKey(d)];
      out.push({ date: d, sessions: day ? day.sessions : 0, isToday: i === 0 });
    }
    return out;
  }

  async logSession(entry) {
    if (!this.settings.logToNote) return;
    try {
      const path = normalizePath(this.settings.logPath || "Pomodoro Log.md");
      const d = new Date(entry.ts);
      const label = entry.label ? ` — ${entry.label}` : "";
      const line = `- 🍅 ${dateKey(d)} ${pad(d.getHours())}:${pad(d.getMinutes())} — ${entry.minutes}m${label}\n`;
      const file = this.app.vault.getAbstractFileByPath(path);
      if (file instanceof TFile) {
        await this.app.vault.append(file, line);
      } else {
        const dir = path.split("/").slice(0, -1).join("/");
        if (dir && !this.app.vault.getAbstractFileByPath(dir)) {
          await this.app.vault.createFolder(dir);
        }
        await this.app.vault.create(path, line);
      }
    } catch (e) {
      console.error("[pomodoro-dial] log failed", e);
      new Notice(this.t("logFailed"));
    }
  }

  /* ---------- alerts ---------- */

  alert(finished) {
    const message =
      finished === "focus" ? this.t("doneFocus") : finished === "short" ? this.t("doneShort") : this.t("doneLong");
    const goalHit =
      finished === "focus" &&
      this.settings.dailyGoal > 0 &&
      this.todayStats().sessions === this.settings.dailyGoal;

    new Notice(goalHit ? `${message}\n${this.t("goalReached")}` : message, 6000);
    this.playChime(finished === "focus" ? "up" : "down");

    if (
      this.settings.desktopNotify &&
      typeof Notification !== "undefined" &&
      Notification.permission === "granted"
    ) {
      try {
        new Notification(this.t("title"), { body: message, silent: true });
      } catch (e) {
        /* ignore */
      }
    }
  }

  playChime(direction) {
    if (!this.settings.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this.audio) this.audio = new Ctx();
      const ctx = this.audio;
      if (ctx.state === "suspended") ctx.resume();

      const notes = direction === "up" ? [659.25, 783.99, 987.77] : [783.99, 659.25, 523.25];
      const peak = Math.max(0.0002, (this.settings.volume / 100) * 0.3);

      notes.forEach((freq, i) => {
        const t0 = ctx.currentTime + i * 0.2;
        [
          { f: freq, g: 1 },
          { f: freq * 2.01, g: 0.25 },
        ].forEach(({ f, g }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = f;
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * g), t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 1.3);
        });
      });
    } catch (e) {
      console.error("[pomodoro-dial] sound failed", e);
    }
  }

  /* ---------- events & UI plumbing ---------- */

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(kind) {
    this.listeners.forEach((fn) => fn(kind));
  }

  changed() {
    this.queueSave();
    this.emit("state");
    this.refreshStatusBar();
  }

  fmtTime(ms) {
    const total = Math.ceil(ms / 1000);
    return this.digits(`${pad(Math.floor(total / 60))}:${pad(total % 60)}`);
  }

  refreshStatusBar() {
    const el = this.statusEl;
    if (!el) return;
    if (!this.settings.statusBar) {
      el.style.display = "none";
      return;
    }
    el.style.display = "";
    const s = this.state;
    const icon = s.mode === "focus" ? "🍅" : s.mode === "short" ? "☕" : "🌿";
    const suffix = s.status === "paused" ? " ⏸" : "";
    const text = `${icon} ${this.fmtTime(this.remainingMs())}${suffix}`;
    if (el.textContent !== text) el.setText(text);
    el.setAttr("aria-label", `${this.t("title")} — ${this.t(s.mode)}`);
  }

  rebuildViews() {
    this.app.workspace.getLeavesOfType(VIEW_TYPE).forEach((leaf) => {
      if (leaf.view && typeof leaf.view.build === "function") leaf.view.build();
    });
    this.refreshStatusBar();
  }

  async activateView() {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      if (!leaf) return;
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    workspace.revealLeaf(leaf);
  }
}

/* ------------------------------------------------------------------ */
/*  View                                                               */
/* ------------------------------------------------------------------ */

const SVG_NS = "http://www.w3.org/2000/svg";

class PomodoroView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType() {
    return VIEW_TYPE;
  }

  getDisplayText() {
    return this.plugin.t("title");
  }

  getIcon() {
    return "timer";
  }

  async onOpen() {
    this.build();
    this.unsubscribe = this.plugin.subscribe((kind) => {
      if (kind === "tick") this.updateTime();
      else this.update();
    });
  }

  async onClose() {
    if (this.unsubscribe) this.unsubscribe();
  }

  build() {
    const p = this.plugin;
    const host = this.contentEl;
    host.empty();
    host.addClass("pomo-view");

    const root = host.createDiv({ cls: "pomo-root" });
    root.setAttr("dir", p.isRtl ? "rtl" : "ltr");
    this.root = root;

    // Mode tabs
    const tabs = root.createDiv({ cls: "pomo-tabs", attr: { role: "tablist" } });
    this.tabBtns = {};
    MODES.forEach((mode) => {
      const btn = tabs.createEl("button", {
        cls: "pomo-tab",
        text: p.t(mode),
        attr: { role: "tab" },
      });
      btn.addEventListener("click", () => p.setMode(mode));
      this.tabBtns[mode] = btn;
    });

    // Dial
    const dial = root.createDiv({ cls: "pomo-dial" });
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 300 300");
    svg.setAttribute("class", "pomo-svg");
    svg.setAttribute("aria-hidden", "true");

    const face = document.createElementNS(SVG_NS, "circle");
    face.setAttribute("cx", "150");
    face.setAttribute("cy", "150");
    face.setAttribute("r", "112");
    face.setAttribute("class", "pomo-face");
    svg.appendChild(face);

    this.ticks = [];
    for (let i = 0; i < TICKS; i++) {
      const angle = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      const rOuter = 144;
      const rInner = major ? 124 : 132;
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", (150 + Math.cos(angle) * rInner).toFixed(2));
      line.setAttribute("y1", (150 + Math.sin(angle) * rInner).toFixed(2));
      line.setAttribute("x2", (150 + Math.cos(angle) * rOuter).toFixed(2));
      line.setAttribute("y2", (150 + Math.sin(angle) * rOuter).toFixed(2));
      line.setAttribute("class", "pomo-tick" + (major ? " is-major" : ""));
      svg.appendChild(line);
      this.ticks.push(line);
    }
    dial.appendChild(svg);

    const center = dial.createDiv({ cls: "pomo-center" });
    this.timeEl = center.createDiv({ cls: "pomo-time", attr: { role: "timer" } });
    this.stateEl = center.createDiv({ cls: "pomo-state" });
    this.sessionEl = center.createDiv({ cls: "pomo-session" });

    // Task label
    this.labelEl = root.createEl("input", {
      cls: "pomo-label",
      type: "text",
      attr: { placeholder: p.t("labelPlaceholder"), maxlength: "80", "aria-label": p.t("labelPlaceholder") },
    });
    this.labelEl.value = p.state.label || "";
    this.labelEl.addEventListener("input", () => p.setLabel(this.labelEl.value));

    // Controls
    const controls = root.createDiv({ cls: "pomo-controls" });
    this.resetBtn = controls.createEl("button", {
      cls: "pomo-btn pomo-btn-secondary",
      attr: { "aria-label": p.t("reset"), title: p.t("reset") },
    });
    setIcon(this.resetBtn, "rotate-ccw");
    this.resetBtn.addEventListener("click", () => p.reset());

    this.mainBtn = controls.createEl("button", { cls: "pomo-btn pomo-btn-main" });
    this.mainBtn.addEventListener("click", () => p.toggle());

    this.skipBtn = controls.createEl("button", {
      cls: "pomo-btn pomo-btn-secondary",
      attr: { "aria-label": p.t("skip"), title: p.t("skip") },
    });
    setIcon(this.skipBtn, "skip-forward");
    this.skipBtn.addEventListener("click", () => p.skip());

    // Cycle dots
    this.dotsEl = root.createDiv({ cls: "pomo-dots" });
    this.dots = [];

    // Stats
    this.statsEl = root.createDiv({ cls: "pomo-card" });

    this._lit = -1;
    this._timeText = "";
    this._mainIcon = "";
    this.update();
  }

  update() {
    const p = this.plugin;
    const s = p.state;
    const { longEvery } = p.settings;

    this.root.setAttr("data-mode", s.mode);
    this.root.setAttr("data-status", s.status);

    MODES.forEach((mode) => {
      const active = mode === s.mode;
      this.tabBtns[mode].toggleClass("is-active", active);
      this.tabBtns[mode].setAttr("aria-selected", String(active));
    });

    // Status text
    let stateText;
    if (s.status === "paused") stateText = p.t("paused");
    else if (s.status === "running") stateText = s.mode === "focus" ? p.t("runningFocus") : p.t("runningBreak");
    else stateText = p.t("ready");
    this.stateEl.setText(stateText);

    if (s.mode === "focus") {
      this.sessionEl.setText(p.t("sessionOf", p.n(Math.min(s.cycle + 1, longEvery)), p.n(longEvery)));
    } else {
      this.sessionEl.setText(p.t("nextUp", p.t("focus")));
    }

    // Main button
    const mainIcon = s.status === "running" ? "pause" : "play";
    if (this._mainIcon !== mainIcon) {
      setIcon(this.mainBtn, mainIcon);
      this._mainIcon = mainIcon;
    }
    const mainLabel = s.status === "running" ? p.t("pause") : s.status === "paused" ? p.t("resume") : p.t("start");
    this.mainBtn.setAttr("aria-label", mainLabel);
    this.mainBtn.setAttr("title", mainLabel);

    // Label (don't fight the user's typing)
    if (document.activeElement !== this.labelEl && this.labelEl.value !== (s.label || "")) {
      this.labelEl.value = s.label || "";
    }

    this.renderDots();
    this.renderStats();
    this._lit = -1;
    this.updateTime();
  }

  updateTime() {
    const p = this.plugin;
    const s = p.state;
    const rem = p.remainingMs();

    const text = p.fmtTime(rem);
    if (text !== this._timeText) {
      this.timeEl.setText(text);
      this._timeText = text;
    }

    const total = p.durationMs(s.mode);
    const lit = total > 0 ? Math.ceil((rem / total) * TICKS - 0.0001) : 0;
    if (lit !== this._lit) {
      for (let i = 0; i < TICKS; i++) {
        this.ticks[i].classList.toggle("is-lit", i < lit);
      }
      this._lit = lit;
    }
  }

  renderDots() {
    const p = this.plugin;
    const s = p.state;
    const count = p.settings.longEvery;
    if (this.dots.length !== count) {
      this.dotsEl.empty();
      this.dots = [];
      for (let i = 0; i < count; i++) {
        this.dots.push(this.dotsEl.createDiv({ cls: "pomo-dot" }));
      }
    }
    const done = Math.min(s.cycle, count);
    this.dots.forEach((dot, i) => {
      dot.toggleClass("is-done", i < done);
      dot.toggleClass("is-current", s.mode === "focus" && i === done);
    });
  }

  renderStats() {
    const p = this.plugin;
    const el = this.statsEl;
    el.empty();

    const today = p.todayStats();
    const goal = p.settings.dailyGoal;

    const kpis = el.createDiv({ cls: "pomo-kpis" });
    const kpi = (value, label) => {
      const box = kpis.createDiv({ cls: "pomo-kpi" });
      box.createDiv({ cls: "pomo-kpi-value", text: value });
      box.createDiv({ cls: "pomo-kpi-label", text: label });
    };

    kpi(`${p.n(today.sessions)}/${p.n(goal)}`, p.t("todaySessions"));
    if (today.minutes >= 120) {
      kpi(p.n((today.minutes / 60).toFixed(1).replace(/\.0$/, "")), p.t("focusHours"));
    } else {
      kpi(p.n(today.minutes), p.t("focusMinutes"));
    }
    kpi(p.n(p.streak()), p.t("streak"));

    if (goal > 0) {
      const bar = el.createDiv({ cls: "pomo-goal" });
      const fill = bar.createDiv({ cls: "pomo-goal-fill" });
      fill.style.width = `${Math.min(100, (today.sessions / goal) * 100)}%`;
    }

    const chartWrap = el.createDiv({ cls: "pomo-chart-wrap" });
    chartWrap.createDiv({ cls: "pomo-chart-title", text: p.t("last7") });
    const chart = chartWrap.createDiv({ cls: "pomo-chart" });

    const days = p.lastDays(7);
    const max = Math.max(goal, 1, ...days.map((d) => d.sessions));
    const locale = p.settings.language === "fa" ? "fa" : "en";
    const weekday = p.settings.language === "fa" ? "narrow" : "short";

    days.forEach((day) => {
      const col = chart.createDiv({ cls: "pomo-bar" + (day.isToday ? " is-today" : "") });
      col.createDiv({ cls: "pomo-bar-count", text: day.sessions > 0 ? p.n(day.sessions) : "" });
      const track = col.createDiv({ cls: "pomo-bar-track" });
      const fill = track.createDiv({ cls: "pomo-bar-fill" + (day.sessions > 0 ? " has-value" : "") });
      fill.style.height = day.sessions > 0 ? `${Math.max(8, (day.sessions / max) * 100)}%` : "";
      col.createDiv({ cls: "pomo-bar-day", text: day.date.toLocaleDateString(locale, { weekday }) });
    });
  }
}

/* ------------------------------------------------------------------ */
/*  Settings                                                           */
/* ------------------------------------------------------------------ */

class ConfirmModal extends Modal {
  constructor(app, text, confirmLabel, cancelLabel, onConfirm) {
    super(app);
    this.text = text;
    this.confirmLabel = confirmLabel;
    this.cancelLabel = cancelLabel;
    this.onConfirm = onConfirm;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("p", { text: this.text });
    const row = contentEl.createDiv({ cls: "modal-button-container" });
    const ok = row.createEl("button", { text: this.confirmLabel, cls: "mod-warning" });
    ok.addEventListener("click", () => {
      this.onConfirm();
      this.close();
    });
    const cancel = row.createEl("button", { text: this.cancelLabel });
    cancel.addEventListener("click", () => this.close());
  }

  onClose() {
    this.contentEl.empty();
  }
}

class PomodoroSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const p = this.plugin;
    const el = this.containerEl;
    el.empty();
    el.setAttr("dir", p.isRtl ? "rtl" : "ltr");

    const save = async () => {
      await p.saveAll();
    };

    const heading = (key) => new Setting(el).setName(p.t(key)).setHeading();

    const slider = (name, desc, key, min, max, step, after) => {
      new Setting(el)
        .setName(p.t(name))
        .setDesc(desc ? p.t(desc) : "")
        .addSlider((sl) =>
          sl
            .setLimits(min, max, step)
            .setValue(p.settings[key])
            .setDynamicTooltip()
            .onChange(async (v) => {
              p.settings[key] = v;
              if (after) after();
              await save();
            })
        );
    };

    const toggle = (name, desc, key, after) => {
      new Setting(el)
        .setName(p.t(name))
        .setDesc(desc ? p.t(desc) : "")
        .addToggle((tg) =>
          tg.setValue(p.settings[key]).onChange(async (v) => {
            p.settings[key] = v;
            if (after) after(v);
            await save();
          })
        );
    };

    heading("s_timer");
    slider("s_focus", "s_focus_d", "focusMin", 1, 90, 1, () => p.onDurationsChanged());
    slider("s_short", "s_short_d", "shortMin", 1, 30, 1, () => p.onDurationsChanged());
    slider("s_long", "s_long_d", "longMin", 1, 60, 1, () => p.onDurationsChanged());
    slider("s_every", null, "longEvery", 2, 8, 1, () => p.changed());
    slider("s_goal", "s_goal_d", "dailyGoal", 1, 20, 1, () => p.changed());

    heading("s_auto");
    toggle("s_autobreak", "s_autobreak_d", "autoStartBreaks");
    toggle("s_autofocus", "s_autofocus_d", "autoStartFocus");

    heading("s_alerts");
    toggle("s_sound", null, "sound");
    new Setting(el)
      .setName(p.t("s_volume"))
      .addSlider((sl) =>
        sl
          .setLimits(0, 100, 5)
          .setValue(p.settings.volume)
          .setDynamicTooltip()
          .onChange(async (v) => {
            p.settings.volume = v;
            await save();
          })
      )
      .addButton((btn) =>
        btn.setButtonText(p.t("s_test")).onClick(() => p.playChime("up"))
      );
    toggle("s_desktop", "s_desktop_d", "desktopNotify", async (on) => {
      if (!on || typeof Notification === "undefined") return;
      if (Notification.permission === "default") {
        const result = await Notification.requestPermission();
        if (result !== "granted") {
          new Notice(p.t("notifyDenied"));
          p.settings.desktopNotify = false;
          await save();
          this.display();
        }
      } else if (Notification.permission === "denied") {
        new Notice(p.t("notifyDenied"));
        p.settings.desktopNotify = false;
        await save();
        this.display();
      }
    });
    toggle("s_status", "s_status_d", "statusBar", () => p.refreshStatusBar());

    heading("s_log");
    toggle("s_logon", "s_logon_d", "logToNote");
    new Setting(el)
      .setName(p.t("s_logpath"))
      .addText((tx) =>
        tx
          .setPlaceholder("Pomodoro Log.md")
          .setValue(p.settings.logPath)
          .onChange(async (v) => {
            p.settings.logPath = v.trim();
            await save();
          })
      );

    heading("s_look");
    new Setting(el)
      .setName(p.t("s_lang"))
      .setDesc(p.t("s_lang_d"))
      .addDropdown((dd) =>
        dd
          .addOption("fa", "فارسی")
          .addOption("en", "English")
          .setValue(p.settings.language)
          .onChange(async (v) => {
            p.settings.language = v;
            await save();
            p.rebuildViews();
            this.display();
          })
      );
    if (p.settings.language === "fa") {
      toggle("s_digits", "s_digits_d", "persianDigits", () => {
        p.rebuildViews();
      });
    }

    heading("s_data");
    new Setting(el)
      .setName(p.t("s_reset"))
      .setDesc(p.t("s_reset_d"))
      .addButton((btn) =>
        btn
          .setButtonText(p.t("s_reset_btn"))
          .setWarning()
          .onClick(() => {
            new ConfirmModal(this.app, p.t("s_confirm"), p.t("s_reset_btn"), p.t("s_cancel"), async () => {
              p.stats = { days: {}, recent: [] };
              p.state.cycle = 0;
              await save();
              p.changed();
              new Notice(p.t("s_cleared"));
            }).open();
          })
      );
  }
}

module.exports = PomodoroPlugin;
