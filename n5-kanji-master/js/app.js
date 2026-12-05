/**
 * Main Application Controller - Navigation, Dashboard, Progress, Settings & Modals
 */

const App = {
  currentSection: "dashboard",
  modalCallback: null,

  init() {
    this.applySavedTheme();
    this.bindNavigation();
    this.bindModalEvents();

    StudyModule.init();
    QuizModule.init();
    ExamModule.init();
    RevisionModule.init();

    this.renderDashboard();
    this.renderProgressDashboard();
    this.renderSettings();
    this.navigateTo("dashboard");
  },

  applySavedTheme() {
    const state = StorageManager.loadState();
    const theme = state.settings.theme || "light";
    document.documentElement.setAttribute("data-theme", theme);
    this._syncThemeButtons(theme);
  },

  toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    StorageManager.updateSettings({ theme: next });
    this._syncThemeButtons(next);
    this.renderSettings();
  },

  _syncThemeButtons(theme) {
    const label = theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
    const shortIcon = theme === "dark" ? "☀️" : "🌙";
    const desktopBtn = document.getElementById("sidebar-theme-toggle");
    const mobileBtn = document.getElementById("mobile-theme-toggle");
    if (desktopBtn) desktopBtn.textContent = label;
    if (mobileBtn) mobileBtn.textContent = shortIcon;
  },

  bindNavigation() {
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-nav");
        this.navigateTo(target);
      });
    });
  },

  navigateTo(sectionName) {
    this.currentSection = sectionName;

    // Show target section, hide others
    document.querySelectorAll(".app-section").forEach((sec) => {
      sec.classList.toggle("is-active", sec.id === `${sectionName}-section`);
    });

    // Update active state on all navigation buttons
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-nav") === sectionName);
    });

    // Re-render dynamic views on entry so data is always fresh
    if (sectionName === "dashboard") this.renderDashboard();
    if (sectionName === "study") StudyModule.render();
    if (sectionName === "quiz") QuizModule.render();
    if (sectionName === "revision") RevisionModule.render();
    if (sectionName === "exam") ExamModule.render();
    if (sectionName === "progress") this.renderProgressDashboard();
    if (sectionName === "settings") this.renderSettings();

    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  startQuizForSet(setNumber) {
    this.navigateTo("quiz");
    QuizModule.startQuiz(setNumber);
  },

  refreshHeaderAndDashboardStats() {
    if (this.currentSection === "dashboard") {
      this.renderDashboard();
    }
    if (this.currentSection === "progress") {
      this.renderProgressDashboard();
    }
  },

  renderDashboard() {
    const container = document.getElementById("dashboard-section");
    if (!container) return;

    const stats = StorageManager.getDashboardStats();
    const { state } = stats;
    const revisionCount = new Set([
      ...state.wrongKanji,
      ...state.difficultKanji,
      ...KANJI_DATA.filter((k) => !state.learnedKanji.includes(k.id)).map((k) => k.id)
    ]).size;

    container.innerHTML = `
      <header class="hero-banner card">
        <div class="hero-text">
          <div class="hero-jp-tag" lang="ja">日本語能力試験 N5 • 漢字マスター</div>
          <h1 class="hero-title">N5 KANJI MASTER</h1>
          <p class="hero-subtitle">Learn. Practice. Remember. Pass.</p>
          <div class="hero-progress-wrap">
            <div class="hero-progress-label">
              <span>Overall Learning Progress</span>
              <strong>${stats.overallProgress}% (${stats.learnedCount} / ${stats.totalKanji} Kanji)</strong>
            </div>
            <div class="progress-track progress-track-lg">
              <div class="progress-fill" style="width: ${stats.overallProgress}%"></div>
            </div>
          </div>
        </div>
        <div class="hero-emblem" aria-hidden="true">
          <span class="emblem-kanji" lang="ja">花</span>
          <span class="emblem-caption">110 Kanji</span>
        </div>
      </header>

      <section class="stats-grid" aria-label="Learning statistics">
        <div class="stat-card card">
          <span class="stat-label">Total Kanji</span>
          <strong class="stat-value">${stats.totalKanji}</strong>
          <span class="stat-meta">Complete N5 database</span>
        </div>
        <div class="stat-card card">
          <span class="stat-label">Total Sets</span>
          <strong class="stat-value">${stats.totalSets}</strong>
          <span class="stat-meta">10 Kanji per set</span>
        </div>
        <div class="stat-card card">
          <span class="stat-label">Completed Sets</span>
          <strong class="stat-value">${stats.completedSets} / ${stats.totalSets}</strong>
          <span class="stat-meta">Study sets finished</span>
        </div>
        <div class="stat-card card">
          <span class="stat-label">Overall Learning Progress</span>
          <strong class="stat-value">${stats.overallProgress}%</strong>
          <span class="stat-meta">${stats.learnedCount} Kanji learned</span>
        </div>
        <div class="stat-card card">
          <span class="stat-label">Total Quiz Attempts</span>
          <strong class="stat-value">${stats.totalQuizAttempts}</strong>
          <span class="stat-meta">${stats.completedQuizzesCount} / 11 sets quizzed</span>
        </div>
        <div class="stat-card card">
          <span class="stat-label">Average Quiz Score</span>
          <strong class="stat-value">${stats.avgQuizScore}%</strong>
          <span class="stat-meta">Across all attempts</span>
        </div>
      </section>

      <section class="main-modes-section">
        <h2 class="block-heading">Core Learning Modes</h2>
        <div class="modes-grid">
          <article class="mode-card card mode-study" onclick="App.navigateTo('study')">
            <div class="mode-icon">📖</div>
            <div class="mode-number">01 • STUDY</div>
            <h3>Flashcard Study</h3>
            <p>Learn all 11 sets of 10 Kanji with Hiragana, Romaji, English meanings, flip cards, and progress tracking.</p>
            <span class="mode-cta">Open Study Mode →</span>
          </article>

          <article class="mode-card card mode-quiz" onclick="App.navigateTo('quiz')">
            <div class="mode-icon">✍️</div>
            <div class="mode-number">02 • QUIZ</div>
            <h3>Set Quizzes</h3>
            <p>Test each set with 10 focused multiple-choice questions, instant feedback, and automatic mark calculation.</p>
            <span class="mode-cta">Open Quiz Mode →</span>
          </article>

          <article class="mode-card card mode-revision" onclick="App.navigateTo('revision')">
            <div class="mode-icon">🔁</div>
            <div class="mode-number">03 • REVISION</div>
            <h3>Smart Revision</h3>
            <p>Review missed quiz/exam Kanji, difficult markers, and unlearned Kanji (${revisionCount} pending).</p>
            <span class="mode-cta">Open Revision Mode →</span>
          </article>
        </div>
      </section>

      <section class="secondary-modes-section">
        <div class="secondary-grid">
          <article class="card secondary-card" onclick="App.navigateTo('exam')">
            <div>
              <span class="set-badge">Full Assessment</span>
              <h3>Mock Examination</h3>
              <p>110 randomized questions • 60-minute countdown timer • ${state.settings.passMark}% pass mark</p>
            </div>
            <span class="btn btn-primary btn-sm">Start Exam</span>
          </article>

          <article class="card secondary-card" onclick="App.navigateTo('progress')">
            <div>
              <span class="set-badge">Analytics</span>
              <h3>Progress Dashboard</h3>
              <p>Inspect set-by-set mastery, quiz scores, accuracy rates, and mock exam history.</p>
            </div>
            <span class="btn btn-outline btn-sm">View Progress</span>
          </article>

          <article class="card secondary-card" onclick="App.navigateTo('settings')">
            <div>
              <span class="set-badge">Preferences</span>
              <h3>Settings</h3>
              <p>Switch Light/Dark mode, configure Mock Exam pass mark, or reset saved progress.</p>
            </div>
            <span class="btn btn-soft btn-sm">Open Settings</span>
          </article>
        </div>
      </section>
    `;
  },

  renderProgressDashboard() {
    const container = document.getElementById("progress-section");
    if (!container) return;

    const stats = StorageManager.getDashboardStats();
    const { state } = stats;
    const totalAnswered = state.totalCorrect + state.totalIncorrect;
    const accuracy =
      totalAnswered > 0 ? Math.round((state.totalCorrect / totalAnswered) * 100) : 0;

    const setRowsHtml = KANJI_SETS_META.map((meta) => {
      const items = getKanjiBySet(meta.set);
      const learned = items.filter((k) => state.learnedKanji.includes(k.id)).length;
      const isStudyDone = state.completedSets.includes(meta.set);
      const bestQuiz = state.bestQuizScores[meta.set];

      return `
        <tr>
          <td><strong>${meta.title}</strong> <span class="table-sub">(${meta.range})</span></td>
          <td>${meta.subtitle}</td>
          <td>
            <div class="table-progress-cell">
              <span>${learned}/10</span>
              <div class="progress-track progress-track-sm">
                <div class="progress-fill" style="width: ${learned * 10}%"></div>
              </div>
            </div>
          </td>
          <td>
            ${
              isStudyDone
                ? `<span class="status-pill status-success">Completed</span>`
                : `<span class="status-pill status-neutral">In Progress</span>`
            }
          </td>
          <td>
            ${
              bestQuiz !== undefined
                ? `<span class="status-pill ${bestQuiz >= 8 ? "status-success" : "status-info"}">${bestQuiz}/10 (${bestQuiz * 10}%)</span>`
                : `<span class="status-pill status-neutral">—</span>`
            }
          </td>
        </tr>
      `;
    }).join("");

    const recentQuizzesHtml =
      state.quizHistory.length === 0
        ? `<p class="empty-history-msg">No quiz attempts recorded yet.</p>`
        : state.quizHistory
            .slice(0, 8)
            .map((q) => {
              const dateStr = new Date(q.date).toLocaleDateString();
              return `
                <div class="history-item">
                  <div>
                    <strong>Quiz Set ${String(q.set).padStart(2, "0")}</strong>
                    <span class="history-date">${dateStr}</span>
                  </div>
                  <span class="status-pill ${q.percentage >= 80 ? "status-success" : "status-info"}">
                    ${q.score}/${q.total} (${q.percentage}%)
                  </span>
                </div>
              `;
            })
            .join("");

    const examHistoryHtml =
      state.examHistory.length === 0
        ? `<p class="empty-history-msg">No mock examinations completed yet.</p>`
        : state.examHistory
            .slice(0, 6)
            .map((ex) => {
              const dateStr = new Date(ex.date).toLocaleDateString();
              return `
                <div class="history-item">
                  <div>
                    <strong>Mock Exam (${ex.correct}/${ex.total})</strong>
                    <span class="history-date">${dateStr} • Pass mark ${ex.passMark}%</span>
                  </div>
                  <span class="status-pill ${ex.passed ? "status-success" : "status-danger"}">
                    ${ex.percentage}% • ${ex.passed ? "Pass" : "Needs Practice"}
                  </span>
                </div>
              `;
            })
            .join("");

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Progress Dashboard</h2>
          <p class="section-subtitle">Detailed overview of your Kanji mastery, quiz scores, and examination readiness.</p>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card card">
          <span class="stat-label">Kanji Learned</span>
          <strong class="stat-value">${stats.learnedCount} / 110</strong>
          <span class="stat-meta">${stats.overallProgress}% complete</span>
        </div>
        <div class="stat-card card">
          <span class="stat-label">Study Sets Done</span>
          <strong class="stat-value">${stats.completedSets} / 11</strong>
          <span class="stat-meta">Independent sets</span>
        </div>
        <div class="stat-card card">
          <span class="stat-label">Quiz Accuracy</span>
          <strong class="stat-value">${accuracy}%</strong>
          <span class="stat-meta">${state.totalCorrect} correct / ${state.totalIncorrect} wrong</span>
        </div>
        <div class="stat-card card">
          <span class="stat-label">Mock Exams Taken</span>
          <strong class="stat-value">${state.examHistory.length}</strong>
          <span class="stat-meta">110-question tests</span>
        </div>
      </div>

      <div class="card progress-table-card">
        <h3>Set-by-Set Mastery</h3>
        <div class="table-responsive">
          <table class="progress-table">
            <thead>
              <tr>
                <th>Set</th>
                <th>Topic</th>
                <th>Learned</th>
                <th>Study Status</th>
                <th>Best Quiz</th>
              </tr>
            </thead>
            <tbody>
              ${setRowsHtml}
            </tbody>
          </table>
        </div>
      </div>

      <div class="history-two-col">
        <div class="card history-card">
          <h3>Recent Quiz Attempts</h3>
          <div class="history-list">${recentQuizzesHtml}</div>
        </div>
        <div class="card history-card">
          <h3>Mock Examination History</h3>
          <div class="history-list">${examHistoryHtml}</div>
        </div>
      </div>
    `;
  },

  renderSettings() {
    const container = document.getElementById("settings-section");
    if (!container) return;

    const state = StorageManager.loadState();
    const isDark = state.settings.theme === "dark";
    const passMark = state.settings.passMark || 80;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Settings</h2>
          <p class="section-subtitle">Customize appearance, mock examination pass threshold, and saved data.</p>
        </div>
      </div>

      <div class="settings-stack">
        <div class="card setting-row-card">
          <div class="setting-info">
            <h3>Theme Mode</h3>
            <p>Switch between clean Light Mode and comfortable Dark Mode.</p>
          </div>
          <button type="button" class="btn btn-outline" onclick="App.toggleTheme()">
            ${isDark ? "☀️ Switch to Light Mode" : "🌙 Switch to Dark Mode"}
          </button>
        </div>

        <div class="card setting-row-card">
          <div class="setting-info">
            <h3>Mock Examination Pass Mark</h3>
            <p>Configure the minimum percentage required to pass the 110-question Mock Exam (default: 80%).</p>
          </div>
          <div class="pass-mark-control">
            <input
              type="range"
              id="pass-mark-slider"
              min="50"
              max="100"
              step="5"
              value="${passMark}"
              oninput="App.previewPassMark(this.value)"
              onchange="App.savePassMark(this.value)"
            />
            <strong id="pass-mark-value" class="pass-mark-badge">${passMark}%</strong>
          </div>
        </div>

        <div class="card setting-row-card setting-danger-card">
          <div class="setting-info">
            <h3>Reset All Progress</h3>
            <p>Erase all learned Kanji, completed study sets, quiz history, revision queue, and mock exam results.</p>
          </div>
          <button type="button" class="btn btn-danger" onclick="App.requestResetProgress()">
            Reset Progress
          </button>
        </div>

        <div class="card setting-row-card setting-dev-card">
          <div class="setting-info">
            <h3>About &amp; Developer</h3>
            <p>Developed by <strong>Himesh Hansana Gunarathna</strong>. If there is any mistake or issue, please inform me.</p>
          </div>
          <a href="tel:074025908" class="btn btn-soft">
            📞 074025908
          </a>
        </div>
      </div>
    `;
  },

  previewPassMark(val) {
    const badge = document.getElementById("pass-mark-value");
    if (badge) badge.textContent = `${val}%`;
  },

  savePassMark(val) {
    const num = Math.min(100, Math.max(50, Number(val)));
    StorageManager.updateSettings({ passMark: num });
    this.showToast(`Mock Exam pass mark updated to ${num}%`);
  },

  requestResetProgress() {
    this.openConfirmModal({
      title: "Reset All Progress?",
      message:
        "This will permanently delete all your learned Kanji, completed sets, quiz scores, revision history, and mock exam records from this browser.",
      confirmLabel: "Yes, Reset Everything",
      confirmClass: "btn-danger",
      onConfirm: () => {
        StorageManager.resetAllProgress();
        StudyModule.activeSet = null;
        QuizModule.activeSet = null;
        ExamModule.resetToIntro();
        RevisionModule.practiceIndex = 0;
        this.renderDashboard();
        this.renderProgressDashboard();
        this.renderSettings();
        this.showToast("All progress has been reset.");
      }
    });
  },

  bindModalEvents() {
    const backdrop = document.getElementById("confirm-modal");
    const cancelBtn = document.getElementById("modal-cancel-btn");
    const confirmBtn = document.getElementById("modal-confirm-btn");

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => this.closeConfirmModal());
    }
    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => {
        const cb = this.modalCallback;
        this.closeConfirmModal();
        if (typeof cb === "function") cb();
      });
    }
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) this.closeConfirmModal();
      });
    }
  },

  openConfirmModal({ title, message, confirmLabel, confirmClass, onConfirm }) {
    const modal = document.getElementById("confirm-modal");
    const titleEl = document.getElementById("modal-title");
    const msgEl = document.getElementById("modal-message");
    const confirmBtn = document.getElementById("modal-confirm-btn");
    if (!modal || !titleEl || !msgEl || !confirmBtn) return;

    titleEl.textContent = title;
    msgEl.textContent = message;
    confirmBtn.textContent = confirmLabel || "Confirm";
    confirmBtn.className = `btn ${confirmClass || "btn-primary"}`;
    this.modalCallback = onConfirm;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  },

  closeConfirmModal() {
    const modal = document.getElementById("confirm-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    this.modalCallback = null;
  },

  showToast(message) {
    const toast = document.getElementById("toast-notification");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 3000);
  }
};

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
