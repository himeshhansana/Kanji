/**
 * Shared Question Generator & Quiz Mode Module
 */

const QUESTION_TYPE_LABELS = {
  A: "Type A • Kanji → Hiragana",
  B: "Type B • Hiragana → Kanji",
  C: "Type C • English → Kanji",
  D: "Type D • Kanji → English",
  E: "Type E • Romaji → Hiragana"
};

/**
 * Fisher-Yates shuffle returning a new array.
 */
function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Split multi-reading or multi-meaning strings into normalized tokens
 * to prevent ambiguous distractors.
 */
function tokenizeField(value) {
  return String(value)
    .toLowerCase()
    .split(/[・/,]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function hasTokenOverlap(valA, valB) {
  const tokensA = tokenizeField(valA);
  const tokensB = tokenizeField(valB);
  return tokensA.some((t) => tokensB.includes(t));
}

/**
 * Build a single multiple-choice question for a Kanji item and question type.
 */
function buildQuestion(item, type) {
  let prompt = "";
  let correctValue = "";
  let optionField = "";

  switch (type) {
    case "A":
      prompt = `What is the correct Hiragana reading of ${item.kanji}?`;
      correctValue = item.hiragana;
      optionField = "hiragana";
      break;
    case "B":
      prompt = `Select the correct Kanji for ${item.hiragana}.`;
      correctValue = item.kanji;
      optionField = "kanji";
      break;
    case "C":
      prompt = `Select the Kanji meaning "${item.meaning}".`;
      correctValue = item.kanji;
      optionField = "kanji";
      break;
    case "D":
      prompt = `What is the meaning of ${item.kanji}?`;
      correctValue = item.meaning;
      optionField = "meaning";
      break;
    case "E":
    default:
      prompt = `Select the correct Hiragana for "${item.romaji}".`;
      correctValue = item.hiragana;
      optionField = "hiragana";
      break;
  }

  // Pick 3 unique, unambiguous distractors from the 110-Kanji database
  const candidates = shuffleArray(KANJI_DATA.filter((k) => k.id !== item.id));
  const distractors = [];
  const usedValues = new Set([correctValue]);

  for (const cand of candidates) {
    if (distractors.length >= 3) break;
    const candValue = cand[optionField];
    if (usedValues.has(candValue)) continue;

    // Avoid reading/meaning overlap that could make another option valid
    if (
      (type === "A" || type === "B" || type === "E") &&
      hasTokenOverlap(cand.hiragana, item.hiragana)
    ) {
      continue;
    }
    if ((type === "C" || type === "D") && hasTokenOverlap(cand.meaning, item.meaning)) {
      continue;
    }

    usedValues.add(candValue);
    distractors.push(candValue);
  }

  const options = shuffleArray([correctValue, ...distractors]);

  return {
    kanjiId: item.id,
    kanjiObj: item,
    type,
    typeLabel: QUESTION_TYPE_LABELS[type],
    prompt,
    options,
    correctAnswer: correctValue,
    isKanjiOptions: optionField === "kanji",
    isJapaneseOptions: optionField === "kanji" || optionField === "hiragana"
  };
}

/**
 * Generate a balanced array of questions for a list of Kanji items.
 * Mostly Type A & Type B (70%), balanced Type C, D, E (30%).
 */
function generateQuestionsForItems(items) {
  const basePattern = ["A", "A", "A", "A", "B", "B", "B", "C", "D", "E"];
  const types = [];
  while (types.length < items.length) {
    types.push(...shuffleArray(basePattern));
  }
  const shuffledItems = shuffleArray(items);
  return shuffledItems.map((item, idx) => buildQuestion(item, types[idx]));
}

const QuizModule = {
  activeSet: null,
  questions: [],
  userAnswers: [], // index: selected option string or null
  currentIndex: 0,
  isFinished: false,

  init() {
    this.render();
  },

  startQuiz(setNumber) {
    const setNum = Number(setNumber);
    const setItems = getKanjiBySet(setNum);
    this.activeSet = setNum;
    this.questions = generateQuestionsForItems(setItems);
    this.userAnswers = new Array(this.questions.length).fill(null);
    this.currentIndex = 0;
    this.isFinished = false;
    this.render();
  },

  backToQuizzes() {
    this.activeSet = null;
    this.questions = [];
    this.userAnswers = [];
    this.currentIndex = 0;
    this.isFinished = false;
    this.render();
  },

  selectOption(optionIndex) {
    // Prevent changing an answer after submission for this question
    if (this.userAnswers[this.currentIndex] !== null) {
      return;
    }
    const q = this.questions[this.currentIndex];
    const selected = q.options[optionIndex];
    this.userAnswers[this.currentIndex] = selected;
    this.render();
  },

  nextQuestion() {
    if (this.currentIndex < this.questions.length - 1) {
      this.currentIndex += 1;
      this.render();
    } else {
      this.finishQuiz();
    }
  },

  prevQuestion() {
    if (this.currentIndex > 0) {
      this.currentIndex -= 1;
      this.render();
    }
  },

  finishQuiz() {
    if (this.isFinished) return;
    let score = 0;
    const wrongIds = [];

    this.questions.forEach((q, idx) => {
      if (this.userAnswers[idx] === q.correctAnswer) {
        score += 1;
      } else {
        wrongIds.push(q.kanjiId);
      }
    });

    StorageManager.recordQuizResult(this.activeSet, score, this.questions.length, wrongIds);
    this.isFinished = true;
    App.refreshHeaderAndDashboardStats();
    this.render();
  },

  studyThisSetAgain() {
    const targetSet = this.activeSet;
    this.backToQuizzes();
    App.navigateTo("study");
    StudyModule.openSet(targetSet);
  },

  render() {
    const container = document.getElementById("quiz-section");
    if (!container) return;

    if (this.activeSet === null) {
      this._renderQuizGrid(container);
    } else if (this.isFinished) {
      this._renderQuizResults(container);
    } else {
      this._renderQuizQuestion(container);
    }
  },

  _renderQuizGrid(container) {
    const state = StorageManager.loadState();

    const cardsHtml = KANJI_SETS_META.map((meta) => {
      const bestScore = state.bestQuizScores[meta.set];
      const hasTaken = bestScore !== undefined;
      const attemptsForSet = state.quizHistory.filter((q) => q.set === meta.set).length;
      const bestPct = hasTaken ? Math.round((bestScore / 10) * 100) : 0;

      return `
        <article class="set-card ${hasTaken && bestScore >= 8 ? "is-completed" : ""}">
          <div class="set-card-header">
            <span class="set-badge">Quiz Set ${String(meta.set).padStart(2, "0")}</span>
            ${
              hasTaken
                ? `<span class="status-pill ${bestScore >= 8 ? "status-success" : "status-info"}">Best: ${bestScore}/10</span>`
                : `<span class="status-pill status-neutral">Not Attempted</span>`
            }
          </div>
          <h3 class="set-card-title">Quiz Set ${String(meta.set).padStart(2, "0")}</h3>
          <p class="set-card-subtitle">${meta.subtitle} • ${meta.range} (10 Questions)</p>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${bestPct}%"></div>
          </div>
          <div class="set-card-footer">
            <span>${attemptsForSet} attempt${attemptsForSet === 1 ? "" : "s"}</span>
            <button type="button" class="btn btn-primary btn-sm" onclick="QuizModule.startQuiz(${meta.set})">
              ${hasTaken ? "Retake Quiz" : "Start Quiz"}
            </button>
          </div>
        </article>
      `;
    }).join("");

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Quiz Mode</h2>
          <p class="section-subtitle">Test each set independently with 10 multiple-choice questions across 5 question styles.</p>
        </div>
        <div class="section-meta-badge">
          <span>${Object.keys(state.bestQuizScores).length} / 11 Quizzes Attempted</span>
        </div>
      </div>
      <div class="sets-grid">
        ${cardsHtml}
      </div>
    `;
  },

  _renderQuizQuestion(container) {
    const q = this.questions[this.currentIndex];
    const selected = this.userAnswers[this.currentIndex];
    const hasAnswered = selected !== null;
    const isCorrect = selected === q.correctAnswer;
    const answeredCount = this.userAnswers.filter((a) => a !== null).length;
    const progressPct = Math.round(((this.currentIndex + 1) / this.questions.length) * 100);
    const optionLetters = ["A", "B", "C", "D"];

    const optionsHtml = q.options
      .map((opt, idx) => {
        let stateClass = "";
        if (hasAnswered) {
          if (opt === q.correctAnswer) {
            stateClass = "is-correct";
          } else if (opt === selected) {
            stateClass = "is-incorrect";
          } else {
            stateClass = "is-dimmed";
          }
        }

        return `
          <button
            type="button"
            class="quiz-option-btn ${stateClass}"
            onclick="QuizModule.selectOption(${idx})"
            ${hasAnswered ? "disabled" : ""}
          >
            <span class="option-letter">${optionLetters[idx]}</span>
            <span class="option-text ${q.isKanjiOptions ? "option-kanji" : ""}" ${
          q.isJapaneseOptions ? 'lang="ja"' : ""
        }>${opt}</span>
            ${
              hasAnswered && opt === q.correctAnswer
                ? `<span class="option-badge">✓ Correct</span>`
                : ""
            }
            ${
              hasAnswered && opt === selected && opt !== q.correctAnswer
                ? `<span class="option-badge">✕ Your Answer</span>`
                : ""
            }
          </button>
        `;
      })
      .join("");

    const allAnswered = answeredCount === this.questions.length;

    container.innerHTML = `
      <div class="study-topbar">
        <button type="button" class="btn btn-secondary" onclick="QuizModule.backToQuizzes()">
          ← Exit Quiz
        </button>
        <div class="study-topbar-info">
          <span class="set-badge">Quiz Set ${String(this.activeSet).padStart(2, "0")}</span>
          <span class="study-set-name">${answeredCount} / ${this.questions.length} Answered</span>
        </div>
        <div class="study-progress-chip">
          Question <strong>${this.currentIndex + 1} / ${this.questions.length}</strong>
        </div>
      </div>

      <div class="card quiz-progress-card">
        <div class="study-progress-row">
          <span class="question-type-badge">${q.typeLabel}</span>
          <span>Progress: <strong>${progressPct}%</strong></span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${progressPct}%"></div>
        </div>
      </div>

      <div class="card quiz-question-card">
        <h3 class="quiz-prompt" lang="ja">${q.prompt}</h3>

        <div class="quiz-options-grid">
          ${optionsHtml}
        </div>

        ${
          hasAnswered
            ? `
          <div class="quiz-feedback ${isCorrect ? "feedback-correct" : "feedback-incorrect"}">
            <div class="feedback-title">
              ${isCorrect ? "✓ Correct!" : "✕ Incorrect"}
            </div>
            <div class="feedback-detail">
              <strong lang="ja">${q.kanjiObj.kanji}</strong> —
              Hiragana: <strong lang="ja">${q.kanjiObj.hiragana}</strong> •
              Romaji: <strong>${q.kanjiObj.romaji}</strong> •
              Meaning: <strong>${q.kanjiObj.meaning}</strong>
            </div>
          </div>
        `
            : `<p class="quiz-select-hint">Select one of the four options above. Answers lock immediately after selection.</p>`
        }

        <div class="quiz-nav-footer">
          <button
            type="button"
            class="btn btn-secondary"
            onclick="QuizModule.prevQuestion()"
            ${this.currentIndex === 0 ? "disabled" : ""}
          >
            ← Previous Question
          </button>

          <div class="quiz-nav-right">
            ${
              allAnswered && this.currentIndex < this.questions.length - 1
                ? `<button type="button" class="btn btn-soft" onclick="QuizModule.finishQuiz()">Finish Quiz</button>`
                : ""
            }
            <button
              type="button"
              class="btn btn-primary"
              onclick="QuizModule.nextQuestion()"
              ${!hasAnswered ? "disabled" : ""}
            >
              ${this.currentIndex === this.questions.length - 1 ? "View Results →" : "Next Question →"}
            </button>
          </div>
        </div>
      </div>
    `;
  },

  _renderQuizResults(container) {
    let score = 0;
    const correctList = [];
    const incorrectList = [];

    this.questions.forEach((q, idx) => {
      const selected = this.userAnswers[idx];
      const entry = { q, selected };
      if (selected === q.correctAnswer) {
        score += 1;
        correctList.push(entry);
      } else {
        incorrectList.push(entry);
      }
    });

    const percentage = Math.round((score / this.questions.length) * 100);
    const passed = percentage >= 80;

    const renderReviewItems = (list, isCorrectGroup) =>
      list
        .map(
          ({ q, selected }) => `
        <div class="review-item ${isCorrectGroup ? "review-item-correct" : "review-item-incorrect"}">
          <div class="review-kanji" lang="ja">${q.kanjiObj.kanji}</div>
          <div class="review-info">
            <div class="review-prompt">${q.prompt}</div>
            <div class="review-meta">
              Reading: <strong lang="ja">${q.kanjiObj.hiragana}</strong> (${q.kanjiObj.romaji}) •
              Meaning: <strong>${q.kanjiObj.meaning}</strong>
            </div>
            ${
              !isCorrectGroup
                ? `<div class="review-answers">
                    <span class="ans-wrong">Your answer: ${selected ?? "Unanswered"}</span>
                    <span class="ans-right">Correct: ${q.correctAnswer}</span>
                   </div>`
                : `<div class="review-answers"><span class="ans-right">Answered: ${selected}</span></div>`
            }
          </div>
        </div>
      `
        )
        .join("");

    container.innerHTML = `
      <div class="card results-summary-card">
        <div class="results-badge ${passed ? "badge-pass" : "badge-practice"}">
          ${passed ? "Great Mastery!" : "Keep Practicing!"}
        </div>
        <h2 class="results-title">Quiz Set ${String(this.activeSet).padStart(2, "0")} Complete</h2>
        <div class="results-score-ring">
          <div class="results-score-main">${score} <span>/ ${this.questions.length}</span></div>
          <div class="results-percentage">${percentage}%</div>
        </div>
        <div class="results-stats-row">
          <div class="stat-mini stat-correct">
            <span>Correct</span>
            <strong>${correctList.length}</strong>
          </div>
          <div class="stat-mini stat-incorrect">
            <span>Incorrect</span>
            <strong>${incorrectList.length}</strong>
          </div>
        </div>
        ${
          incorrectList.length > 0
            ? `<p class="results-note">Incorrectly answered Kanji have been automatically saved to <strong>Revision Mode</strong>.</p>`
            : `<p class="results-note">Perfect score! All 10 Kanji answered accurately.</p>`
        }
        <div class="results-actions">
          <button type="button" class="btn btn-primary" onclick="QuizModule.startQuiz(${this.activeSet})">
            ↻ Retry Quiz
          </button>
          <button type="button" class="btn btn-outline" onclick="QuizModule.studyThisSetAgain()">
            📖 Study Again
          </button>
          <button type="button" class="btn btn-secondary" onclick="QuizModule.backToQuizzes()">
            All Quizzes
          </button>
        </div>
      </div>

      ${
        incorrectList.length > 0
          ? `
        <div class="card results-breakdown-card">
          <h3 class="breakdown-heading text-danger">Incorrect Answers (${incorrectList.length})</h3>
          <div class="review-list">
            ${renderReviewItems(incorrectList, false)}
          </div>
        </div>
      `
          : ""
      }

      ${
        correctList.length > 0
          ? `
        <div class="card results-breakdown-card">
          <h3 class="breakdown-heading text-success">Correct Answers (${correctList.length})</h3>
          <div class="review-list">
            ${renderReviewItems(correctList, true)}
          </div>
        </div>
      `
          : ""
      }
    `;
  }
};
