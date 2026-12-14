/* 雙軌 FSRS（簡化版 FSRS-4.5）：分別追蹤每個單字與文法點的穩定度 (S)、難度 (D) 與到期日 */
window.AkamiFSRS = (() => {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const MIN_MS = 60 * 1000;

  function createCard(id, track, meta = {}) {
    return {
      id,
      track, // 'vocab' | 'grammar'
      level: meta.level || 'N3',
      isKeigo: Boolean(meta.isKeigo),
      label: meta.label || id,
      meaning: meta.meaning || '',
      stability: 0,     // 天數
      difficulty: 5.0,  // 1..10
      reps: 0,
      lapses: 0,
      correct: 0,
      wrong: 0,
      lastReview: 0,
      due: 0
    };
  }

  /**
   * rating: 1 (忘記/答錯), 2 (吃力/開提示答對), 3 (記得/正常答對), 4 (秒殺)
   */
  function review(card, rating, now = Date.now()) {
    const c = { ...card };
    c.reps += 1;
    c.lastReview = now;

    if (rating === 1) {
      c.lapses += 1;
      c.wrong += 1;
      c.difficulty = Math.min(10, +(c.difficulty + 0.9).toFixed(2));
      c.stability = Math.max(0.15, +(c.stability * 0.35 || 0.15).toFixed(2));
      c.due = now + 5 * MIN_MS; // 5 分鐘內可再次排入複習
      return c;
    }

    c.correct += 1;
    const dDelta = rating === 2 ? 0.25 : rating === 3 ? -0.18 : -0.45;
    c.difficulty = Math.max(1, Math.min(10, +(c.difficulty + dDelta).toFixed(2)));

    if (c.stability <= 0.2) {
      c.stability = rating === 2 ? 0.5 : rating === 3 ? 1.5 : 3.5;
    } else {
      const elapsedDays = c.lastReview ? Math.max(0.05, (now - (card.lastReview || now)) / DAY_MS) : 1;
      const retrievability = Math.exp(Math.log(0.9) * elapsedDays / Math.max(0.2, c.stability));
      const factor = rating === 2 ? 1.35 : rating === 3 ? 2.15 : 2.95;
      const diffMod = (11 - c.difficulty) / 6;
      const gain = 1 + (factor - 1) * diffMod * (1.25 - 0.25 * retrievability);
      c.stability = Math.min(180, +(c.stability * Math.max(1.15, gain)).toFixed(2));
    }

    c.due = now + Math.round(c.stability * DAY_MS);
    return c;
  }

  function retrievability(card, now = Date.now()) {
    if (!card || !card.lastReview || card.stability <= 0) return 0;
    const elapsedDays = Math.max(0, (now - card.lastReview) / DAY_MS);
    return Math.exp(Math.log(0.9) * elapsedDays / Math.max(0.15, card.stability));
  }

  function stageOf(card) {
    if (!card || card.reps === 0) return 'new';
    if (card.stability >= 5 && card.correct >= 3) return 'mastered';
    if (card.lapses > card.correct || card.difficulty >= 7.2) return 'weak';
    return 'learning';
  }

  function formatDue(due, now = Date.now()) {
    if (!due) return '尚未學習';
    const diff = due - now;
    if (diff <= 0) return '已到期';
    const mins = Math.round(diff / MIN_MS);
    if (mins < 60) return `${mins} 分後`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return `${hours} 小時後`;
    const days = Math.round(hours / 24);
    return `${days} 天後`;
  }

  return { createCard, review, retrievability, stageOf, formatDue };
})();
