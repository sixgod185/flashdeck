/**
 * SM-2 间隔重复算法（简化实现）
 *
 * 标准输入：卡片当前状态（ease / interval / reps / lapses）+ 本次评分（0-5）。
 * 简化：本应用只区分「会」（5）与「不会」（2），其余档位保留接口但不参与 UI。
 *
 * 规则：
 *  - 评分 < 3：重置 interval=0（当天内重学），ease -= 0.2（下限 1.3），lapses++
 *  - 评分 >= 3：按 reps 递增 interval（首次 1 天，第二次 6 天，之后 interval × ease），
 *               ease 微调：评分 5 → +0.1；评分 3~4 → 不变
 */

export const MIN_EASE = 1.3;
export const EASE_PENALTY = 0.2;
export const EASE_BONUS = 0.1;

const DAY = 86400000;

/**
 * 复习一张卡，原地修改并返回。
 * @param {object} card  卡片对象
 * @param {number} grade 0-5；本应用只用 2（不会）与 5（会）
 * @param {number} [now] 当前时间戳（默认今天 0 点，便于按天对齐）
 */
export function reviewCard(card, grade, now = startOfToday()) {
  card.reps = (card.reps || 0) + 1;

  if (grade < 3) {
    card.lapses = (card.lapses || 0) + 1;
    card.interval = 0;
    card.due = now;
    card.ease = Math.max(MIN_EASE, round2((card.ease || 2.5) - EASE_PENALTY));
    return card;
  }

  const prev = card.interval || 0;
  if (prev === 0) card.interval = 1;
  else if (prev === 1) card.interval = 6;
  else card.interval = Math.round(prev * (card.ease || 2.5));

  if (grade === 5) card.ease = round2(Math.min(3.2, (card.ease || 2.5) + EASE_BONUS));

  card.due = now + card.interval * DAY;
  return card;
}

/** 今日到期（due <= 今天 0 点）。 */
export function isDue(card, now = startOfToday()) {
  return (card.due || 0) <= now;
}

/** 卡片状态：new（从未复习）/ learning（间隔 < 21 天）/ mastered（≥ 21 天）。 */
export function statusOf(card) {
  if (!card.interval) return "new";
  return card.interval < 21 ? "learning" : "mastered";
}

/** 卡组统计：{ new, learning, mastered, due, total } */
export function deckStats(cards) {
  const s = { new: 0, learning: 0, mastered: 0, due: 0, total: cards.length };
  for (const c of cards) {
    s[statusOf(c)]++;
    if (isDue(c)) s.due++;
  }
  return s;
}

/** 生成一轮学习队列：到期卡优先，按 due 升序；全部到期则全量。 */
export function buildQueue(cards, now = startOfToday()) {
  const due = cards.filter(c => isDue(c, now)).sort((a, b) => (a.due || 0) - (b.due || 0));
  return due.length ? due : cards.slice();
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function round2(n) { return Math.round(n * 100) / 100; }
