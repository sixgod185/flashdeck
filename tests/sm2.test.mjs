import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewCard, isDue, statusOf, deckStats, buildQueue } from "../src/core/sm2.js";

const DAY = 86400000;
const T0 = new Date("2026-01-01T00:00:00Z").getTime();

function freshCard(){ return { id:"c1", front:"q", back:"a", ease:2.5, interval:0, due:0, reps:0, lapses:0 }; }

test("首次「会」→ 间隔 1 天，due = 今天", () => {
  const c = freshCard();
  reviewCard(c, 5, T0);
  assert.equal(c.interval, 1);
  assert.equal(c.due, T0 + DAY);
  assert.equal(c.reps, 1);
});

test("第二次「会」→ 间隔 6 天", () => {
  const c = freshCard();
  reviewCard(c, 5, T0);
  reviewCard(c, 5, T0 + 86400000);
  assert.equal(c.interval, 6);
});

test("第三次「会」→ 间隔 = round(6 × (2.5+0.1))，ease 先涨", () => {
  const c = freshCard();
  reviewCard(c, 5, T0);            // interval=1, ease=2.6
  reviewCard(c, 5, T0);            // interval=6, ease=2.7
  reviewCard(c, 5, T0);            // interval=round(6*2.7)=16
  assert.equal(c.interval, 16);
});

test("评分 5 每次加 ease 0.1，封顶 3.2", () => {
  const c = freshCard();
  for (let i = 0; i < 30; i++) reviewCard(c, 5, T0);
  assert.equal(c.ease, 3.2);
});

test("「不会」重置间隔为 0，ease 扣 0.2（下限 1.3），lapses 计数", () => {
  const c = freshCard();
  reviewCard(c, 5, T0);
  reviewCard(c, 5, T0);            // interval=6
  const beforeEase = c.ease;
  reviewCard(c, 2, T0);            // 不会
  assert.equal(c.interval, 0);
  assert.equal(c.lapses, 1);
  assert.equal(c.due, T0);         // 当天到期
  assert.equal(c.ease, Math.max(1.3, beforeEase - 0.2));
});

test("ease 下限 1.3，不会无限扣", () => {
  const c = freshCard();
  for (let i = 0; i < 10; i++) reviewCard(c, 2, T0);
  assert.equal(c.ease, 1.3);
});

test("statusOf：0 间隔=new，<21=learning，≥21=mastered", () => {
  const a = freshCard();
  assert.equal(statusOf(a), "new");
  a.interval = 6;  assert.equal(statusOf(a), "learning");
  a.interval = 21; assert.equal(statusOf(a), "mastered");
});

test("isDue / deckStats", () => {
  const cards = [freshCard(), freshCard(), freshCard()];
  cards[0].interval = 30; cards[0].due = T0 + 30 * DAY;   // 未来 → 未到期
  cards[1].interval = 6;  cards[1].due = T0;              // 已到期
  cards[2].interval = 0;  cards[2].due = 0;               // 新卡 → 视为到期
  const st = deckStats(cards);
  assert.equal(st.total, 3);
  assert.equal(st.mastered, 1);
  assert.equal(st.learning, 1);
  assert.equal(st.new, 1);
  assert.equal(st.due, 3);       // 新卡（due=0≤今天）+ 到期的 learning；mastered 未到期不计
});

test("buildQueue：有到期卡时按 due 升序", () => {
  const a = freshCard(), b = freshCard();
  a.interval = 6; a.due = T0 - DAY;
  b.interval = 6; b.due = T0;
  const q = buildQueue([b, a], T0);
  assert.equal(q[0].id, "c1");   // a 排前（due 更早）
  assert.equal(q.length, 2);
});

test("buildQueue：无到期卡时回退全量", () => {
  const a = freshCard();
  a.interval = 30; a.due = T0 + 30 * DAY;
  const q = buildQueue([a], T0);
  assert.equal(q.length, 1);
});
