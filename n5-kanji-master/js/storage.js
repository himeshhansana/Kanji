/**
 * LocalStorage Persistence Layer for N5 Kanji Master
 */

const STORAGE_KEY = "n5_kanji_master_progress_v1";

const DEFAULT_STATE = {
  completedSets: [],
  learnedKanji: [],
  difficultKanji: [],
  wrongKanji: [],
  quizHistory: [],
  bestQuizScores: {},
  totalCorrect: 0,
  totalIncorrect: 0,
  examHistory: [],
  settings: {
    theme: "light",
    passMark: 80
  }
};

const StorageManager = {
  /**
   * Load full user state from LocalStorage with safe fallback.
   */
  loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return this._cloneDefault();
      }
      const parsed = JSON.parse(raw);
      return {
        completedSets: Array.isArray(parsed.completedSets) ? parsed.completedSets : [],
        learnedKanji: Array.isArray(parsed.learnedKanji) ? parsed.learnedKanji : [],
        difficultKanji: Array.isArray(parsed.difficultKanji) ? parsed.difficultKanji : [],
        wrongKanji: Array.isArray(parsed.wrongKanji) ? parsed.wrongKanji : [],
        quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
        bestQuizScores:
          parsed.bestQuizScores && typeof parsed.bestQuizScores === "object"
            ? parsed.bestQuizScores
            : {},
        totalCorrect: Number.isFinite(parsed.totalCorrect) ? parsed.totalCorrect : 0,
        totalIncorrect: Number.isFinite(parsed.totalIncorrect) ? parsed.totalIncorrect : 0,
        examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
        settings: {
          theme: parsed.settings?.theme === "dark" ? "dark" : "light",
          passMark:
            Number.isFinite(Number(parsed.settings?.passMark)) &&
            Number(parsed.settings.passMark) >= 50 &&
            Number(parsed.settings.passMark) <= 100
              ? Number(parsed.settings.passMark)
              : 80
        }
      };
    } catch (err) {
      console.error("Failed to load LocalStorage state:", err);
      return this._cloneDefault();
    }
  },

  /**
   * Save full state to LocalStorage.
   */
  saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Failed to save LocalStorage state:", err);
    }
  },

  _cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  },

  toggleLearned(kanjiId) {
    const state = this.loadState();
    const id = Number(kanjiId);
    const idx = state.learnedKanji.indexOf(id);
    let isLearned;
    if (idx === -1) {
      state.learnedKanji.push(id);
      isLearned = true;
    } else {
      state.learnedKanji.splice(idx, 1);
      isLearned = false;
    }
    this.saveState(state);
    return isLearned;
  },

  markLearned(kanjiId) {
    const state = this.loadState();
    const id = Number(kanjiId);
    if (!state.learnedKanji.includes(id)) {
      state.learnedKanji.push(id);
      this.saveState(state);
    }
  },

  toggleDifficult(kanjiId) {
    const state = this.loadState();
    const id = Number(kanjiId);
    const idx = state.difficultKanji.indexOf(id);
    let isDifficult;
    if (idx === -1) {
      state.difficultKanji.push(id);
      isDifficult = true;
    } else {
      state.difficultKanji.splice(idx, 1);
      isDifficult = false;
    }
    this.saveState(state);
    return isDifficult;
  },

  markSetCompleted(setNumber) {
    const state = this.loadState();
    const setNum = Number(setNumber);
    if (!state.completedSets.includes(setNum)) {
      state.completedSets.push(setNum);
      state.completedSets.sort((a, b) => a - b);
    }
    this.saveState(state);
  },

  addWrongKanji(kanjiIds) {
    const state = this.loadState();
    let changed = false;
    kanjiIds.forEach((rawId) => {
      const id = Number(rawId);
      if (!state.wrongKanji.includes(id)) {
        state.wrongKanji.push(id);
        changed = true;
      }
    });
    if (changed) {
      this.saveState(state);
    }
  },

  removeWrongKanji(kanjiId) {
    const state = this.loadState();
    const id = Number(kanjiId);
    const next = state.wrongKanji.filter((item) => item !== id);
    if (next.length !== state.wrongKanji.length) {
      state.wrongKanji = next;
      this.saveState(state);
    }
  },

  recordQuizResult(setNumber, score, total, wrongIds) {
    const state = this.loadState();
    const setNum = Number(setNumber);
    const percentage = Math.round((score / total) * 100);

    state.quizHistory.unshift({
      set: setNum,
      score,
      total,
      percentage,
      date: new Date().toISOString()
    });

    const prevBest = state.bestQuizScores[setNum] ?? -1;
    if (score > prevBest) {
      state.bestQuizScores[setNum] = score;
    }

    state.totalCorrect += score;
    state.totalIncorrect += total - score;

    wrongIds.forEach((rawId) => {
      const id = Number(rawId);
      if (!state.wrongKanji.includes(id)) {
        state.wrongKanji.push(id);
      }
    });

    this.saveState(state);
  },

  recordExamResult(result) {
    const state = this.loadState();
    state.examHistory.unshift({
      total: result.total,
      correct: result.correct,
      incorrect: result.incorrect,
      unanswered: result.unanswered,
      percentage: result.percentage,
      passed: result.passed,
      passMark: result.passMark,
      durationSeconds: result.durationSeconds,
      date: new Date().toISOString()
    });

    state.totalCorrect += result.correct;
    state.totalIncorrect += result.incorrect;

    result.wrongIds.forEach((rawId) => {
      const id = Number(rawId);
      if (!state.wrongKanji.includes(id)) {
        state.wrongKanji.push(id);
      }
    });

    this.saveState(state);
  },

  updateSettings(partialSettings) {
    const state = this.loadState();
    state.settings = {
      ...state.settings,
      ...partialSettings
    };
    this.saveState(state);
    return state.settings;
  },

  /**
   * Clears wrong-answer & difficult-kanji revision history ONLY.
   * Preserves all learning progress (learnedKanji, completedSets, quiz & exam history).
   */
  clearRevisionHistory() {
    const state = this.loadState();
    state.wrongKanji = [];
    state.difficultKanji = [];
    this.saveState(state);
  },

  /**
   * Resets all learning, quiz, exam, and revision progress.
   * Keeps user theme & passMark settings intact unless specified.
   */
  resetAllProgress() {
    const current = this.loadState();
    const fresh = this._cloneDefault();
    fresh.settings = { ...current.settings };
    this.saveState(fresh);
  },

  getDashboardStats() {
    const state = this.loadState();
    const totalKanji = KANJI_DATA.length;
    const totalSets = KANJI_SETS_META.length;
    const completedSets = state.completedSets.length;
    const learnedCount = state.learnedKanji.length;
    const overallProgress = Math.round((learnedCount / totalKanji) * 100);
    const totalQuizAttempts = state.quizHistory.length;

    let avgQuizScore = 0;
    if (totalQuizAttempts > 0) {
      const sumPercentages = state.quizHistory.reduce((acc, q) => acc + q.percentage, 0);
      avgQuizScore = Math.round(sumPercentages / totalQuizAttempts);
    }

    return {
      totalKanji,
      totalSets,
      completedSets,
      learnedCount,
      overallProgress,
      totalQuizAttempts,
      avgQuizScore,
      completedQuizzesCount: Object.keys(state.bestQuizScores).length,
      state
    };
  }
};
