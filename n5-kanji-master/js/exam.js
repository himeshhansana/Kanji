/**
 * Mock Examination Module - Full 110-Kanji Timed Exam (60 Minutes)
 */

const EXAM_DURATION_SECONDS = 60 * 60; // 60 minutes

const ExamModule = {
  isActive: false,
  isFinished: false,
  questions: [],
  userAnswers: [],
  currentIndex: 0,
  remainingSeconds: EXAM_DURATION_SECONDS,
  timerInterval: null,
  resultSummary: null,
  reviewFilter: "incorrect", // 'all' | 'incorrect' | 'unanswered' | 'correct'

  init() {
    this.render();
  },

  startExam() {
    this.stopTimer();
    this.questions = generateQuestionsForItems(KANJI_DATA);
    this.userAnswers = new Array(this.questions.length).fill(null);
    this.currentIndex = 0;
    this.remainingSeconds = EXAM_DURATION_SECONDS;
    this.isActive = true;
    this.isFinished = false;
    this.resultSummary = null;
    this.reviewFilter = "incorrect";

    this.startTimer();
    this.render();
  },

  startTimer() {
    this.stopTimer();
    this.timerInterval = setInterval(() => {
      if (!this.isActive || this.isFinished) {
        this.stopTimer();
        return;
      }
      this.remainingSeconds -= 1;
      this._updateTimerDisplay();

      if (this.remainingSeconds <= 0) {
        this.remainingSeconds = 0;
        this.stopTimer();
        this.submitExam(true);
      }
    }, 1000);
  },

  stopTimer() {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  _formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  },

  _updateTimerDisplay() {
    const timerEl = document.getElementById("exam-timer-display");
    if (!timerEl) return;
    timerEl.textContent = this._formatTime(this.remainingSeconds);
    timerEl.classList.toggle("is-warning", this.remainingSeconds <= 300);
  },

  selectOption(optionIndex) {
    if (!this.isActive || this.isFinished) return;
    const q = this.questions[this.currentIndex];
    this.userAnswers[this.currentIndex] = q.options[optionIndex];
    this.render();
  },

  clearAnswer() {
    if (!this.isActive || this.isFinished) return;
    this.userAnswers[this.currentIndex] = null;
    this.render();
  },

  jumpToQuestion(index) {
    if (index >= 0 && index < this.questions.length) {
      this.currentIndex = index;
      this.render();
    }
  },

  nextQuestion() {
    if (this.currentIndex < this.questions.length - 1) {
      this.currentIndex += 1;
      this.render();
    }
  },

  prevQuestion() {
    if (this.currentIndex > 0) {
      this.currentIndex -= 1;
      this.render();
    }
  },

  requestSubmitConfirmation() {
    const answeredCount = this.userAnswers.filter((a) => a !== null).length;
    const unansweredCount = this.questions.length - answeredCount;

    App.openConfirmModal({
      title: "Submit Mock Examination?",
      message: `You have answered ${answeredCount} out of ${this.questions.length} questions (${unansweredCount} unanswered). Are you sure you want to submit now?`,
      confirmLabel: "Submit Exam",
      confirmClass: "btn-primary",
      onConfirm: () => {
        this.submitExam(false);
      }
    });
  },

  submitExam(autoSubmitted = false) {
    if (this.isFinished) return;
    this.stopTimer();

    const state = StorageManager.loadState();
    const passMark = state.settings.passMark || 80;

    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const wrongIds = [];

    this.questions.forEach((q, idx) => {
      const ans = this.userAnswers[idx];
      if (ans === null) {
        unanswered += 1;
      } else if (ans === q.correctAnswer) {
        correct += 1;
      } else {
        incorrect += 1;
        wrongIds.push(q.kanjiId);
      }
    });

    const total = this.questions.length;
    const percentage = Math.round((correct / total) * 100);
    const passed = percentage >= passMark;
    const durationSeconds = EXAM_DURATION_SECONDS - this.remainingSeconds;

    this.resultSummary = {
      total,
      correct,
      incorrect,
      unanswered,
      percentage,
      passed,
      passMark,
      durationSeconds,
      autoSubmitted
    };

    StorageManager.recordExamResult({
      ...this.resultSummary,
      wrongIds
    });

    this.isActive = false;
    this.isFinished = true;
    App.refreshHeaderAndDashboardStats();
    this.render();

    if (autoSubmitted) {
      App.showToast("Time is up! Mock examination was automatically submitted.");
    }
  },

  setReviewFilter(filter) {
    this.reviewFilter = filter;
    this.render();
  },

  resetToIntro() {
    this.stopTimer();
    this.isActive = false;
    this.isFinished = false;
    this.questions = [];
    this.userAnswers = [];
    this.resultSummary = null;
    this.render();
  },

  render() {
    const container = document.getElementById("exam-section");
    if (!container) return;

    if (this.isFinished && this.resultSummary) {
      this._renderExamResults(container);
    } else if (this.isActive) {
      this._renderExamSession(container);
    } else {
      this._renderExamIntro(container);
    }
  },

  _renderExamIntro(container) {
    const state = StorageManager.loadState();
    const passMark = state.settings.passMark || 80;
    const latestExam = state.examHistory[0];

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Mock Examination</h2>
          <p class="section-subtitle">Simulate the full JLPT N5 Kanji exam covering all 110 Kanji under timed conditions.</p>
        </div>
      </div>

      <div class="card exam-intro-card">
        <div class="exam-intro-badge">Full JLPT N5 Simulation</div>
        <h3>Ready to test all 110 Kanji?</h3>
        <p class="exam-intro-desc">
          This examination generates 110 randomized multiple-choice questions across all 11 sets.
          You can skip questions, jump using the question navigator, and review before submitting.
        </p>

        <div class="exam-specs-grid">
          <div class="exam-spec-item">
            <span class="spec-label">Total Questions</span>
            <strong class="spec-value">110 Questions</strong>
          </div>
          <div class="exam-spec-item">
            <span class="spec-label">Time Limit</span>
            <strong class="spec-value">60 Minutes</strong>
          </div>
          <div class="exam-spec-item">
            <span class="spec-label">Pass Mark</span>
            <strong class="spec-value">${passMark}% (${Math.ceil((110 * passMark) / 100)}/110)</strong>
          </div>
          <div class="exam-spec-item">
            <span class="spec-label">Auto-Submit</span>
            <strong class="spec-value">At 00:00</strong>
          </div>
        </div>

        ${
          latestExam
            ? `
          <div class="exam-last-attempt">
            Last Attempt: <strong>${latestExam.correct}/${latestExam.total} (${latestExam.percentage}%)</strong> —
            <span class="${latestExam.passed ? "text-success" : "text-danger"}">
              ${latestExam.passed ? "Passed" : "Needs More Practice"}
            </span>
          </div>
        `
            : ""
        }

        <div class="exam-intro-actions">
          <button type="button" class="btn btn-primary btn-lg" onclick="ExamModule.startExam()">
            Start 110-Question Mock Exam
          </button>
          <button type="button" class="btn btn-soft" onclick="App.navigateTo('settings')">
            Configure Pass Mark (${passMark}%)
          </button>
        </div>
      </div>
    `;
  },

  _renderExamSession(container) {
    const q = this.questions[this.currentIndex];
    const selected = this.userAnswers[this.currentIndex];
    const answeredCount = this.userAnswers.filter((a) => a !== null).length;
    const optionLetters = ["A", "B", "C", "D"];

    const optionsHtml = q.options
      .map((opt, idx) => {
        const isSelected = selected === opt;
        return `
          <button
            type="button"
            class="quiz-option-btn ${isSelected ? "is-selected" : ""}"
            onclick="ExamModule.selectOption(${idx})"
          >
            <span class="option-letter">${optionLetters[idx]}</span>
            <span class="option-text ${q.isKanjiOptions ? "option-kanji" : ""}" ${
          q.isJapaneseOptions ? 'lang="ja"' : ""
        }>${opt}</span>
          </button>
        `;
      })
      .join("");

    const navButtonsHtml = this.questions
      .map((_, idx) => {
        const isCurrent = idx === this.currentIndex;
        const isAnswered = this.userAnswers[idx] !== null;
        return `
          <button
            type="button"
            class="exam-nav-num ${isCurrent ? "is-current" : ""} ${isAnswered ? "is-answered" : ""}"
            onclick="ExamModule.jumpToQuestion(${idx})"
            title="Question ${idx + 1}"
          >
            ${idx + 1}
          </button>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="exam-topbar card">
        <div class="exam-topbar-left">
          <span class="set-badge">Mock Exam</span>
          <span>Answered: <strong>${answeredCount} / ${this.questions.length}</strong></span>
        </div>
        <div class="exam-timer-wrap">
          <span class="timer-label">Time Left</span>
          <span id="exam-timer-display" class="exam-timer ${
            this.remainingSeconds <= 300 ? "is-warning" : ""
          }">${this._formatTime(this.remainingSeconds)}</span>
        </div>
        <button type="button" class="btn btn-primary" onclick="ExamModule.requestSubmitConfirmation()">
          Submit Exam
        </button>
      </div>

      <div class="exam-layout">
        <div class="exam-main-col">
          <div class="card quiz-question-card">
            <div class="exam-question-meta">
              <span class="question-type-badge">${q.typeLabel}</span>
              <span class="exam-q-num">Question ${this.currentIndex + 1} of ${this.questions.length}</span>
            </div>

            <h3 class="quiz-prompt" lang="ja">${q.prompt}</h3>

            <div class="quiz-options-grid">
              ${optionsHtml}
            </div>

            <div class="quiz-nav-footer">
              <div class="exam-footer-left">
                <button
                  type="button"
                  class="btn btn-secondary"
                  onclick="ExamModule.prevQuestion()"
                  ${this.currentIndex === 0 ? "disabled" : ""}
                >
                  ← Previous
                </button>
                ${
                  selected !== null
                    ? `<button type="button" class="btn btn-soft" onclick="ExamModule.clearAnswer()">Clear Answer</button>`
                    : ""
                }
              </div>
              <div class="quiz-nav-right">
                ${
                  this.currentIndex === this.questions.length - 1
                    ? `<button type="button" class="btn btn-primary" onclick="ExamModule.requestSubmitConfirmation()">Submit Exam</button>`
                    : `<button type="button" class="btn btn-primary" onclick="ExamModule.nextQuestion()">Next →</button>`
                }
              </div>
            </div>
          </div>
        </div>

        <aside class="exam-nav-panel card" aria-label="Question navigation panel">
          <div class="exam-nav-header">
            <h4>Question Navigator</h4>
            <div class="exam-nav-legend">
              <span><i class="legend-dot dot-answered"></i> Answered</span>
              <span><i class="legend-dot dot-unanswered"></i> Unanswered</span>
            </div>
          </div>
          <div class="exam-nav-grid">
            ${navButtonsHtml}
          </div>
        </aside>
      </div>
    `;
  },

  _renderExamResults(container) {
    const r = this.resultSummary;
    const minsUsed = Math.floor(r.durationSeconds / 60);
    const secsUsed = r.durationSeconds % 60;

    const categorized = this.questions.map((q, idx) => {
      const selected = this.userAnswers[idx];
      let status = "unanswered";
      if (selected === q.correctAnswer) status = "correct";
      else if (selected !== null) status = "incorrect";
      return { idx, q, selected, status };
    });

    const filtered = categorized.filter((item) => {
      if (this.reviewFilter === "all") return true;
      return item.status === this.reviewFilter;
    });

    const reviewListHtml =
      filtered.length === 0
        ? `<p class="empty-filter-msg">No questions in this category.</p>`
        : filtered
            .map(
              ({ idx, q, selected, status }) => `
            <div class="review-item ${
              status === "correct"
                ? "review-item-correct"
                : status === "incorrect"
                ? "review-item-incorrect"
                : "review-item-unanswered"
            }">
              <div class="review-kanji" lang="ja">${q.kanjiObj.kanji}</div>
              <div class="review-info">
                <div class="review-prompt">Q${idx + 1}. ${q.prompt}</div>
                <div class="review-meta">
                  Reading: <strong lang="ja">${q.kanjiObj.hiragana}</strong> (${q.kanjiObj.romaji}) •
                  Meaning: <strong>${q.kanjiObj.meaning}</strong>
                </div>
                <div class="review-answers">
                  ${
                    status === "correct"
                      ? `<span class="ans-right">✓ Answered: ${selected}</span>`
                      : status === "incorrect"
                      ? `<span class="ans-wrong">✕ Your answer: ${selected}</span> <span class="ans-right">Correct: ${q.correctAnswer}</span>`
                      : `<span class="ans-unanswered">• Unanswered</span> <span class="ans-right">Correct: ${q.correctAnswer}</span>`
                  }
                </div>
              </div>
            </div>
          `
            )
            .join("");

    container.innerHTML = `
      <div class="card results-summary-card">
        <div class="results-badge ${r.passed ? "badge-pass" : "badge-practice"}">
          ${r.passed ? "PASS — JLPT N5 Ready!" : "Needs More Practice"}
        </div>
        <h2 class="results-title">Mock Examination Results</h2>
        <p class="exam-pass-threshold">Pass Mark: ${r.passMark}% • Time Taken: ${minsUsed}m ${secsUsed}s</p>

        <div class="results-score-ring">
          <div class="results-score-main">${r.correct} <span>/ ${r.total}</span></div>
          <div class="results-percentage">${r.percentage}%</div>
        </div>

        <div class="results-stats-row exam-results-stats">
          <div class="stat-mini">
            <span>Total</span>
            <strong>${r.total}</strong>
          </div>
          <div class="stat-mini stat-correct">
            <span>Correct</span>
            <strong>${r.correct}</strong>
          </div>
          <div class="stat-mini stat-incorrect">
            <span>Incorrect</span>
            <strong>${r.incorrect}</strong>
          </div>
          <div class="stat-mini stat-unanswered">
            <span>Unanswered</span>
            <strong>${r.unanswered}</strong>
          </div>
        </div>

        <div class="results-actions">
          <button type="button" class="btn btn-primary" onclick="ExamModule.startExam()">
            ↻ Retake Mock Exam
          </button>
          <button type="button" class="btn btn-outline" onclick="App.navigateTo('revision')">
            Review Wrong Answers
          </button>
          <button type="button" class="btn btn-secondary" onclick="ExamModule.resetToIntro()">
            Back to Exam Home
          </button>
        </div>
      </div>

      <div class="card results-breakdown-card">
        <div class="exam-filter-header">
          <h3>Question Breakdown</h3>
          <div class="filter-pills">
            <button type="button" class="filter-pill ${this.reviewFilter === "incorrect" ? "is-active" : ""}" onclick="ExamModule.setReviewFilter('incorrect')">
              Incorrect (${r.incorrect})
            </button>
            <button type="button" class="filter-pill ${this.reviewFilter === "unanswered" ? "is-active" : ""}" onclick="ExamModule.setReviewFilter('unanswered')">
              Unanswered (${r.unanswered})
            </button>
            <button type="button" class="filter-pill ${this.reviewFilter === "correct" ? "is-active" : ""}" onclick="ExamModule.setReviewFilter('correct')">
              Correct (${r.correct})
            </button>
            <button type="button" class="filter-pill ${this.reviewFilter === "all" ? "is-active" : ""}" onclick="ExamModule.setReviewFilter('all')">
              All (${r.total})
            </button>
          </div>
        </div>
        <div class="review-list">
          ${reviewListHtml}
        </div>
      </div>
    `;
  }
};
