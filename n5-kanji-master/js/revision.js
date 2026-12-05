/**
 * Revision Mode Module - Wrong Answers, Difficult Kanji, and Unlearned Kanji
 */

const RevisionModule = {
  activeTab: "wrong", // 'wrong' | 'difficult' | 'unlearned' | 'all'
  practiceIndex: 0,
  showDetails: true,

  init() {
    this.render();
  },

  setTab(tab) {
    this.activeTab = tab;
    this.practiceIndex = 0;
    this.showDetails = true;
    this.render();
  },

  _getLists() {
    const state = StorageManager.loadState();
    const wrongItems = state.wrongKanji.map(getKanjiById).filter(Boolean);
    const difficultItems = state.difficultKanji.map(getKanjiById).filter(Boolean);
    const unlearnedItems = KANJI_DATA.filter((k) => !state.learnedKanji.includes(k.id));

    const allIds = new Set([
      ...wrongItems.map((k) => k.id),
      ...difficultItems.map((k) => k.id),
      ...unlearnedItems.map((k) => k.id)
    ]);
    const allItems = KANJI_DATA.filter((k) => allIds.has(k.id));

    return {
      state,
      wrongItems,
      difficultItems,
      unlearnedItems,
      allItems
    };
  },

  _getActiveItems() {
    const lists = this._getLists();
    switch (this.activeTab) {
      case "wrong":
        return lists.wrongItems;
      case "difficult":
        return lists.difficultItems;
      case "unlearned":
        return lists.unlearnedItems;
      case "all":
      default:
        return lists.allItems;
    }
  },

  prevCard() {
    if (this.practiceIndex > 0) {
      this.practiceIndex -= 1;
      this.render();
    }
  },

  nextCard() {
    const items = this._getActiveItems();
    if (this.practiceIndex < items.length - 1) {
      this.practiceIndex += 1;
      this.render();
    }
  },

  jumpToCard(idx) {
    const items = this._getActiveItems();
    if (idx >= 0 && idx < items.length) {
      this.practiceIndex = idx;
      this.render();
    }
  },

  toggleDetails() {
    this.showDetails = !this.showDetails;
    this.render();
  },

  markCurrentLearned() {
    const items = this._getActiveItems();
    const current = items[this.practiceIndex];
    if (!current) return;
    StorageManager.toggleLearned(current.id);
    this._clampIndex();
    App.refreshHeaderAndDashboardStats();
    this.render();
  },

  toggleCurrentDifficult() {
    const items = this._getActiveItems();
    const current = items[this.practiceIndex];
    if (!current) return;
    StorageManager.toggleDifficult(current.id);
    this._clampIndex();
    this.render();
  },

  markWrongMastered(kanjiId) {
    StorageManager.removeWrongKanji(kanjiId);
    StorageManager.markLearned(kanjiId);
    this._clampIndex();
    App.refreshHeaderAndDashboardStats();
    this.render();
    App.showToast("Kanji removed from wrong answers & marked learned!");
  },

  _clampIndex() {
    const items = this._getActiveItems();
    if (this.practiceIndex >= items.length) {
      this.practiceIndex = Math.max(0, items.length - 1);
    }
  },

  requestClearRevisionHistory() {
    App.openConfirmModal({
      title: "Clear Revision History?",
      message:
        "This will clear your saved wrong answers and difficult Kanji markers. Your learned Kanji, completed sets, and quiz/exam scores will NOT be deleted.",
      confirmLabel: "Clear Revision History",
      confirmClass: "btn-warning",
      onConfirm: () => {
        StorageManager.clearRevisionHistory();
        this.practiceIndex = 0;
        this.render();
        App.showToast("Revision history cleared (learning progress preserved).");
      }
    });
  },

  render() {
    const container = document.getElementById("revision-section");
    if (!container) return;

    const { state, wrongItems, difficultItems, unlearnedItems, allItems } = this._getLists();
    const activeItems = this._getActiveItems();

    if (this.practiceIndex >= activeItems.length) {
      this.practiceIndex = Math.max(0, activeItems.length - 1);
    }

    const current = activeItems[this.practiceIndex] || null;

    let practiceHtml = "";
    if (!current) {
      const emptyMessages = {
        wrong: "No wrong answers recorded right now! Take a Quiz or Mock Exam to track mistakes.",
        difficult: "No Kanji marked as difficult. Mark challenging Kanji in Study Mode to practice them here.",
        unlearned: "Congratulations! You have marked all 110 Kanji as learned!",
        all: "All 110 Kanji are learned with zero pending revision items!"
      };
      practiceHtml = `
        <div class="card empty-revision-card">
          <div class="empty-revision-icon">✨</div>
          <h3>Nothing to Revise Here</h3>
          <p>${emptyMessages[this.activeTab]}</p>
        </div>
      `;
    } else {
      const isLearned = state.learnedKanji.includes(current.id);
      const isDifficult = state.difficultKanji.includes(current.id);
      const isWrong = state.wrongKanji.includes(current.id);

      const gridHtml = activeItems
        .map(
          (item, idx) => `
          <button
            type="button"
            class="revision-grid-chip ${idx === this.practiceIndex ? "is-current" : ""}"
            onclick="RevisionModule.jumpToCard(${idx})"
            title="${item.kanji} — ${item.meaning}"
          >
            <span class="chip-kanji" lang="ja">${item.kanji}</span>
            <span class="chip-meaning">${item.meaning}</span>
          </button>
        `
        )
        .join("");

      practiceHtml = `
        <div class="card revision-practice-card">
          <div class="revision-practice-header">
            <span class="set-badge">Set ${String(current.set).padStart(2, "0")} • #${String(current.id).padStart(3, "0")}</span>
            <div class="flashcard-status-tags">
              ${isWrong ? `<span class="status-pill status-danger">Wrong Answer</span>` : ""}
              ${isDifficult ? `<span class="status-pill status-warning">Difficult</span>` : ""}
              ${isLearned ? `<span class="status-pill status-success">Learned</span>` : `<span class="status-pill status-neutral">Unlearned</span>`}
            </div>
            <span class="revision-counter">${this.practiceIndex + 1} / ${activeItems.length}</span>
          </div>

          <div class="revision-kanji-hero" lang="ja">${current.kanji}</div>

          <div class="flashcard-details ${this.showDetails ? "is-visible" : "is-hidden"}">
            <div class="flashcard-detail-row">
              <span class="detail-label">Hiragana</span>
              <span class="detail-value detail-hiragana" lang="ja">${current.hiragana}</span>
            </div>
            <div class="flashcard-detail-row">
              <span class="detail-label">Romaji</span>
              <span class="detail-value detail-romaji">${current.romaji}</span>
            </div>
            <div class="flashcard-detail-row">
              <span class="detail-label">Meaning</span>
              <span class="detail-value detail-meaning">${current.meaning}</span>
            </div>
          </div>

          <div class="revision-controls">
            <button
              type="button"
              class="btn btn-secondary"
              onclick="RevisionModule.prevCard()"
              ${this.practiceIndex === 0 ? "disabled" : ""}
            >
              ← Previous
            </button>
            <button type="button" class="btn btn-outline" onclick="RevisionModule.toggleDetails()">
              ${this.showDetails ? "Hide Reading & Meaning" : "Reveal Reading & Meaning"}
            </button>
            <button
              type="button"
              class="btn btn-secondary"
              onclick="RevisionModule.nextCard()"
              ${this.practiceIndex === activeItems.length - 1 ? "disabled" : ""}
            >
              Next →
            </button>
          </div>

          <div class="revision-action-row">
            <button
              type="button"
              class="btn ${isLearned ? "btn-success" : "btn-soft"}"
              onclick="RevisionModule.markCurrentLearned()"
            >
              ${isLearned ? "✓ Learned" : "Mark as Learned"}
            </button>
            <button
              type="button"
              class="btn ${isDifficult ? "btn-warning" : "btn-soft"}"
              onclick="RevisionModule.toggleCurrentDifficult()"
            >
              ${isDifficult ? "★ Difficult" : "☆ Mark Difficult"}
            </button>
            ${
              isWrong
                ? `<button type="button" class="btn btn-primary" onclick="RevisionModule.markWrongMastered(${current.id})">
                    ✓ Mastered (Clear Wrong)
                   </button>`
                : ""
            }
          </div>
        </div>

        <div class="card revision-list-card">
          <h4>Kanji in This Revision Queue (${activeItems.length})</h4>
          <div class="revision-chips-grid">
            ${gridHtml}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Revision Mode</h2>
          <p class="section-subtitle">Focus on missed quiz/exam Kanji, difficult Kanji, and unlearned Kanji.</p>
        </div>
        <button
          type="button"
          class="btn btn-soft"
          onclick="RevisionModule.requestClearRevisionHistory()"
          ${wrongItems.length === 0 && difficultItems.length === 0 ? "disabled" : ""}
        >
          Clear Revision History
        </button>
      </div>

      <div class="revision-tabs">
        <button
          type="button"
          class="revision-tab ${this.activeTab === "wrong" ? "is-active" : ""}"
          onclick="RevisionModule.setTab('wrong')"
        >
          Review Wrong Answers <span class="tab-count">${wrongItems.length}</span>
        </button>
        <button
          type="button"
          class="revision-tab ${this.activeTab === "difficult" ? "is-active" : ""}"
          onclick="RevisionModule.setTab('difficult')"
        >
          Difficult Kanji <span class="tab-count">${difficultItems.length}</span>
        </button>
        <button
          type="button"
          class="revision-tab ${this.activeTab === "unlearned" ? "is-active" : ""}"
          onclick="RevisionModule.setTab('unlearned')"
        >
          Not Yet Learned <span class="tab-count">${unlearnedItems.length}</span>
        </button>
        <button
          type="button"
          class="revision-tab ${this.activeTab === "all" ? "is-active" : ""}"
          onclick="RevisionModule.setTab('all')"
        >
          Review All <span class="tab-count">${allItems.length}</span>
        </button>
      </div>

      ${practiceHtml}
    `;
  }
};
