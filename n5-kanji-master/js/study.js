/**
 * Study Mode Module - 11 Sets & Interactive Flashcards
 */

const StudyModule = {
  activeSet: null,
  currentIndex: 0,
  isFlipped: false,
  showMeaning: true,
  setJustCompleted: false,

  init() {
    this.render();
  },

  openSet(setNumber) {
    this.activeSet = Number(setNumber);
    this.currentIndex = 0;
    this.isFlipped = false;
    this.showMeaning = true;
    this.setJustCompleted = false;
    this.render();
  },

  backToSets() {
    this.activeSet = null;
    this.setJustCompleted = false;
    this.render();
  },

  nextCard() {
    if (this.currentIndex < 9) {
      this.currentIndex += 1;
      this.isFlipped = false;
      this.render();
    }
  },

  prevCard() {
    if (this.currentIndex > 0) {
      this.currentIndex -= 1;
      this.isFlipped = false;
      this.render();
    }
  },

  jumpToCard(index) {
    if (index >= 0 && index < 10) {
      this.currentIndex = index;
      this.isFlipped = false;
      this.render();
    }
  },

  toggleFlip() {
    this.isFlipped = !this.isFlipped;
    const cardEl = document.getElementById("study-flashcard");
    if (cardEl) {
      cardEl.classList.toggle("is-flipped", this.isFlipped);
    }
  },

  toggleMeaning() {
    this.showMeaning = !this.showMeaning;
    this.render();
  },

  toggleLearnedCurrent() {
    const items = getKanjiBySet(this.activeSet);
    const current = items[this.currentIndex];
    if (!current) return;
    StorageManager.toggleLearned(current.id);
    App.refreshHeaderAndDashboardStats();
    this.render();
  },

  toggleDifficultCurrent() {
    const items = getKanjiBySet(this.activeSet);
    const current = items[this.currentIndex];
    if (!current) return;
    StorageManager.toggleDifficult(current.id);
    this.render();
  },

  replaySet() {
    this.currentIndex = 0;
    this.isFlipped = false;
    this.showMeaning = true;
    this.setJustCompleted = false;
    this.render();
    App.showToast("Set replayed from Kanji 1/10");
  },

  completeStudySet() {
    if (!this.activeSet) return;
    StorageManager.markSetCompleted(this.activeSet);
    this.setJustCompleted = true;
    App.refreshHeaderAndDashboardStats();
    this.render();
    App.showToast(`Set ${String(this.activeSet).padStart(2, "0")} marked as completed!`);
  },

  render() {
    const container = document.getElementById("study-section");
    if (!container) return;

    if (this.activeSet === null) {
      this._renderSetGrid(container);
    } else {
      this._renderFlashcardView(container);
    }
  },

  _renderSetGrid(container) {
    const state = StorageManager.loadState();

    const cardsHtml = KANJI_SETS_META.map((meta) => {
      const setKanji = getKanjiBySet(meta.set);
      const learnedInSet = setKanji.filter((k) => state.learnedKanji.includes(k.id)).length;
      const isCompleted = state.completedSets.includes(meta.set);
      const progressPct = Math.round((learnedInSet / setKanji.length) * 100);
      const previewChars = setKanji.slice(0, 5).map((k) => k.kanji).join(" ");

      return `
        <article class="set-card ${isCompleted ? "is-completed" : ""}" onclick="StudyModule.openSet(${meta.set})">
          <div class="set-card-header">
            <span class="set-badge">${meta.title}</span>
            ${
              isCompleted
                ? `<span class="status-pill status-success">Completed</span>`
                : `<span class="status-pill status-neutral">${learnedInSet}/10 Learned</span>`
            }
          </div>
          <h3 class="set-card-title">${meta.title} – ${meta.range}</h3>
          <p class="set-card-subtitle">${meta.subtitle}</p>
          <div class="set-preview-kanji" aria-hidden="true">${previewChars} …</div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${progressPct}%"></div>
          </div>
          <div class="set-card-footer">
            <span>${progressPct}% learned</span>
            <span class="set-action-link">Study Set →</span>
          </div>
        </article>
      `;
    }).join("");

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Study Mode</h2>
          <p class="section-subtitle">Select any of the 11 Kanji sets to study interactively with flashcards.</p>
        </div>
        <div class="section-meta-badge">
          <span>${state.completedSets.length} / 11 Sets Completed</span>
        </div>
      </div>
      <div class="sets-grid">
        ${cardsHtml}
      </div>
    `;
  },

  _renderFlashcardView(container) {
    const state = StorageManager.loadState();
    const meta = KANJI_SETS_META.find((m) => m.set === this.activeSet);
    const items = getKanjiBySet(this.activeSet);
    const current = items[this.currentIndex];
    const isLearned = state.learnedKanji.includes(current.id);
    const isDifficult = state.difficultKanji.includes(current.id);
    const isSetCompleted = state.completedSets.includes(this.activeSet);
    const learnedInSet = items.filter((k) => state.learnedKanji.includes(k.id)).length;
    const cardProgressPct = Math.round(((this.currentIndex + 1) / items.length) * 100);

    const pillsHtml = items
      .map((item, idx) => {
        const itemLearned = state.learnedKanji.includes(item.id);
        const isCurrent = idx === this.currentIndex;
        return `
          <button
            type="button"
            class="kanji-mini-pill ${isCurrent ? "is-current" : ""} ${itemLearned ? "is-learned" : ""}"
            onclick="StudyModule.jumpToCard(${idx})"
            title="${item.kanji} (${item.meaning})"
          >
            ${item.kanji}
          </button>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="study-topbar">
        <button type="button" class="btn btn-secondary" onclick="StudyModule.backToSets()">
          ← All Study Sets
        </button>
        <div class="study-topbar-info">
          <span class="set-badge">${meta.title}</span>
          <span class="study-set-name">${meta.subtitle} (${meta.range})</span>
        </div>
        <div class="study-progress-chip">
          Study Progress: <strong>${this.currentIndex + 1}/${items.length}</strong>
        </div>
      </div>

      <div class="study-progress-panel card">
        <div class="study-progress-row">
          <span>Card <strong>${this.currentIndex + 1}</strong> of ${items.length}</span>
          <span>Learned in Set: <strong>${learnedInSet} / 10</strong></span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${cardProgressPct}%"></div>
        </div>
        <div class="kanji-pill-strip" aria-label="Jump to Kanji in set">
          ${pillsHtml}
        </div>
      </div>

      ${
        this.setJustCompleted
          ? `
        <div class="completion-banner">
          <div>
            <strong>🎉 ${meta.title} Study Complete!</strong>
            <p>Great job studying ${meta.range}. Ready to test your memory?</p>
          </div>
          <div class="completion-actions">
            <button type="button" class="btn btn-primary" onclick="App.startQuizForSet(${this.activeSet})">
              Start Quiz ${String(this.activeSet).padStart(2, "0")}
            </button>
            <button type="button" class="btn btn-secondary" onclick="StudyModule.backToSets()">
              All Sets
            </button>
          </div>
        </div>
      `
          : ""
      }

      <div class="flashcard-stage">
        <div
          id="study-flashcard"
          class="flashcard ${this.isFlipped ? "is-flipped" : ""}"
          onclick="StudyModule.toggleFlip()"
          onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();StudyModule.toggleFlip();}"
          role="button"
          tabindex="0"
          aria-label="Kanji flashcard. Click to flip."
        >
          <!-- Front Face -->
          <div class="flashcard-face flashcard-front">
            <div class="flashcard-top-badges">
              <span class="kanji-id-badge">#${String(current.id).padStart(3, "0")}</span>
              <div class="flashcard-status-tags">
                ${isLearned ? `<span class="status-pill status-success">Learned</span>` : ""}
                ${isDifficult ? `<span class="status-pill status-warning">Difficult</span>` : ""}
              </div>
            </div>

            <div class="flashcard-kanji-display" lang="ja">${current.kanji}</div>

            <div class="flashcard-details ${this.showMeaning ? "is-visible" : "is-hidden"}">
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

            ${
              !this.showMeaning
                ? `<p class="flashcard-hidden-hint">Meaning & reading hidden — click "Show Meaning" or flip card to reveal</p>`
                : `<p class="flashcard-tap-hint">Click card or press "Flip Card" to view study summary</p>`
            }
          </div>

          <!-- Back Face -->
          <div class="flashcard-face flashcard-back">
            <div class="flashcard-top-badges">
              <span class="kanji-id-badge">${meta.title} • #${String(current.id).padStart(3, "0")}</span>
              <span class="status-pill status-info">Back View</span>
            </div>
            <div class="flashcard-back-kanji" lang="ja">${current.kanji}</div>
            <div class="flashcard-back-box">
              <div class="back-row">
                <span>Hiragana Pronunciation</span>
                <strong lang="ja">${current.hiragana}</strong>
              </div>
              <div class="back-row">
                <span>Romaji Pronunciation</span>
                <strong>${current.romaji}</strong>
              </div>
              <div class="back-row">
                <span>English Meaning</span>
                <strong>${current.meaning}</strong>
              </div>
            </div>
            <p class="flashcard-tap-hint">Click card to flip back</p>
          </div>
        </div>
      </div>

      <div class="flashcard-controls card">
        <div class="controls-primary-row">
          <button
            type="button"
            class="btn btn-secondary"
            onclick="StudyModule.prevCard()"
            ${this.currentIndex === 0 ? "disabled" : ""}
          >
            ← Previous Kanji
          </button>

          <button type="button" class="btn btn-outline" onclick="StudyModule.toggleMeaning()">
            ${this.showMeaning ? "Hide Meaning" : "Show Meaning"}
          </button>

          <button type="button" class="btn btn-outline" onclick="StudyModule.toggleFlip()">
            Flip Card
          </button>

          <button
            type="button"
            class="btn btn-secondary"
            onclick="StudyModule.nextCard()"
            ${this.currentIndex === items.length - 1 ? "disabled" : ""}
          >
            Next Kanji →
          </button>
        </div>

        <div class="controls-secondary-row">
          <button
            type="button"
            class="btn ${isLearned ? "btn-success" : "btn-soft"}"
            onclick="StudyModule.toggleLearnedCurrent()"
          >
            ${isLearned ? "✓ Marked as Learned" : "Mark as Learned"}
          </button>

          <button
            type="button"
            class="btn ${isDifficult ? "btn-warning" : "btn-soft"}"
            onclick="StudyModule.toggleDifficultCurrent()"
          >
            ${isDifficult ? "★ Marked Difficult" : "☆ Mark as Difficult"}
          </button>

          <button type="button" class="btn btn-soft" onclick="StudyModule.replaySet()">
            ↻ Replay Set
          </button>

          <button
            type="button"
            class="btn btn-primary"
            onclick="StudyModule.completeStudySet()"
          >
            ${isSetCompleted ? "✓ Study Set Completed" : "Complete Study Set"}
          </button>
        </div>
      </div>
    `;
  }
};
