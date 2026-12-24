/**
 * 视图路由与 DOM 渲染。不依赖框架，只做 innerHTML 模板 + 事件绑定。
 */

import { deckStats } from "../core/sm2.js";

export function esc(s) {
  return String(s).replace(/[&<>"]/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[m]));
}

/** 首页：卡组列表 */
export function templateHome(decks) {
  let html = `<div class="deck-list">`;
  if (!decks.length) html += `<div class="empty">还没有卡组，点右上角「＋ 新卡组」开始。</div>`;
  for (const d of decks) {
    const st = deckStats(d.cards);
    const total = st.total || 1;
    html += `<div class="deck" data-id="${d.id}">
      <div class="row">
        <div><h3>${esc(d.name)}</h3>
          <div class="meta">${st.total} 张 · 新 ${st.new} / 学习中 ${st.learning} / 已掌握 ${st.mastered}</div></div>
        <div class="due ${st.due ? "" : "zero"}">${st.due ? "今日到期 " + st.due : "今日无到期"}</div>
      </div>
      <div class="bar">
        <i class="new" style="width:${st.new / total * 100}%"></i>
        <i class="learning" style="width:${st.learning / total * 100}%"></i>
        <i class="mastered" style="width:${st.mastered / total * 100}%"></i>
      </div>
      <div class="legend"><b>■</b> 新卡 <b style="color:var(--warn)">■</b> 学习中
        <b style="color:var(--accent2)">■</b> 已掌握
        <span style="flex:1"></span>
        <span class="chip" data-manage="${d.id}" style="cursor:pointer">管理</span>
        <span class="chip" data-del="${d.id}" style="cursor:pointer">删除</span>
      </div>
    </div>`;
  }
  html += `</div><div class="hint">提示：双击卡组也可进入管理；导出可生成 JSON 备份。</div>`;
  return html;
}

/** 管理视图：某卡组的卡片清单 */
export function templateManage(deck) {
  const rows = deck.cards.map(c => `
    <div class="deck" style="cursor:default"><div class="row">
      <div style="flex:1"><h3 style="font-size:13.5px">${esc(c.front)}</h3>
      <div class="meta">间隔 ${c.interval} 天 · 复习 ${c.reps} 次 · 遗忘 ${c.lapses} 次</div></div>
      <span class="chip" data-edit="${c.id}" style="cursor:pointer">编辑</span>
      <span class="chip" data-delc="${c.id}" style="cursor:pointer">删除</span>
    </div></div>`).join("");

  return `<div class="study">
    <div class="progress"><span>${esc(deck.name)}</span><span>${deck.cards.length} 张</span></div>
    <div class="actions">
      <button data-act="home">返回</button>
      <button class="primary" data-act="add">＋ 加卡片</button>
      <button data-act="rename">重命名</button>
      <button data-act="study" ${deck.cards.length ? "" : "disabled"}>开始学习</button>
    </div>
    <div class="deck-list" style="margin-top:16px">
      ${rows || `<div class="empty">还没有卡片</div>`}
    </div></div>`;
}

/** 学习视图 */
export function templateStudy(deck, q, idx, revealed, stats) {
  if (idx >= q.length) {
    return `<div class="study">
      <div class="progress"><span>${esc(deck.name)}</span><span>本轮完成</span></div>
      <div class="empty">本轮 ${q.length} 张已过完 ✓<br>「不会」 ${stats.again} 张 / 「会」 ${stats.good} 张</div>
      <div class="actions">
        <button data-act="home">返回列表</button>
        <button class="primary" data-act="restart">再来一轮</button>
      </div></div>`;
  }
  const c = q[idx];
  return `<div class="study">
    <div class="progress"><span>${esc(deck.name)}</span><span>${idx + 1} / ${q.length}</span></div>
    <div class="card" id="card" title="空格翻卡">${revealed
      ? `<div>${esc(c.front)}<hr style="border-color:var(--line);margin:14px 0"><div class="back">${esc(c.back)}</div></div>`
      : `<div>${esc(c.front)}</div>`}</div>
    <div class="actions">${revealed
      ? `<button class="bad" data-act="again">1 · 不会</button>
         <button class="good" data-act="good">2 · 会</button>`
      : `<button class="primary" data-act="reveal">翻卡（空格）</button>`}</div>
    <div class="hint">键位：空格 翻卡 · 1 不会 · 2 会</div>
  </div>`;
}
