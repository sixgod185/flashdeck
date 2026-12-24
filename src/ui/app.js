/**
 * 主控制器：状态、事件绑定、键盘快捷键。
 */

import { load, save, exportJSON, importJSON, mk, uid } from "../data/store.js";
import { reviewCard, buildQueue } from "../core/sm2.js";
import { templateHome, templateManage, templateStudy, esc } from "./templates.js";

const view = document.getElementById("view");
const dlgDeck = document.getElementById("dlgDeck");
const dlgCard = document.getElementById("dlgCard");

let decks = load();
let state = { view: "home", deckId: null, queue: [], idx: 0, revealed: false, stats: { again: 0, good: 0 } };

/* ---------- 首页 ---------- */
function renderHome() {
  state.view = "home";
  view.innerHTML = templateHome(decks);
  bindHome();
}

function bindHome() {
  view.querySelectorAll(".deck").forEach(el => {
    el.addEventListener("click", e => {
      if (e.target.dataset.del) { delDeck(e.target.dataset.del); return; }
      if (e.target.dataset.manage) { renderManage(e.target.dataset.manage); return; }
      startStudy(el.dataset.id);
    });
    el.addEventListener("dblclick", () => renderManage(el.dataset.id));
  });
}

/* ---------- 管理视图 ---------- */
function renderManage(deckId) {
  const d = deckById(deckId);
  state.view = "manage"; state.deckId = deckId;
  view.innerHTML = templateManage(d);
  view.querySelector('[data-act="home"]').onclick = renderHome;
  view.querySelector('[data-act="study"]').onclick = () => startStudy(deckId);
  view.querySelector('[data-act="add"]').onclick = () => openCardDialog(deckId, null);
  view.querySelector('[data-act="rename"]').onclick = () => openDeckDialog(deckId);
  view.querySelectorAll("[data-delc]").forEach(el => el.onclick = () => {
    if (!confirm("删除这张卡片？")) return;
    d.cards = d.cards.filter(c => c.id !== el.dataset.delc);
    save(decks); renderManage(deckId);
  });
  view.querySelectorAll("[data-edit]").forEach(el => el.onclick = () => openCardDialog(deckId, el.dataset.edit));
}

/* ---------- 学习视图 ---------- */
function startStudy(deckId) {
  const d = deckById(deckId);
  state = { view: "study", deckId, revealed: false, idx: 0, stats: { again: 0, good: 0 },
            queue: buildQueue(d.cards) };
  renderStudy();
}

function renderStudy() {
  const d = deckById(state.deckId);
  view.innerHTML = templateStudy(d, state.queue, state.idx, state.revealed, state.stats);
  bindStudy();
}

function bindStudy() {
  view.querySelectorAll("[data-act]").forEach(el => {
    const a = el.dataset.act;
    if (a === "home") el.onclick = renderHome;
    else if (a === "restart") el.onclick = () => startStudy(state.deckId);
    else if (a === "reveal") el.onclick = reveal;
    else if (a === "again") el.onclick = () => answer(false);
    else if (a === "good") el.onclick = () => answer(true);
  });
}

function reveal() { state.revealed = true; renderStudy(); }

function answer(good) {
  const c = state.queue[state.idx];
  reviewCard(c, good ? 5 : 2);
  good ? state.stats.good++ : state.stats.again++;
  if (!good) state.queue.push(c);   // 不会的排到本轮末尾
  state.idx++; state.revealed = false;
  save(decks); renderStudy();
}

/* ---------- 弹窗 ---------- */
let editDeckId = null, editCardDeckId = null, editCardId = null;

function openDeckDialog(deckId) {
  editDeckId = deckId || null;
  const d = deckId ? deckById(deckId) : null;
  document.getElementById("inDeckName").value = d ? d.name : "";
  document.getElementById("dlgDeckTitle").textContent = d ? "重命名卡组" : "新卡组";
  dlgDeck.showModal();
}
document.getElementById("btnDeckSave").onclick = () => {
  const name = document.getElementById("inDeckName").value.trim(); if (!name) return;
  if (editDeckId) deckById(editDeckId).name = name;
  else decks.push({ id: uid(), name, cards: [], createdAt: Date.now() });
  save(decks); dlgDeck.close(); renderHome();
};

function openCardDialog(deckId, cardId) {
  editCardDeckId = deckId; editCardId = cardId;
  const d = deckById(deckId);
  const c = cardId ? d.cards.find(x => x.id === cardId) : null;
  document.getElementById("inFront").value = c ? c.front : "";
  document.getElementById("inBack").value = c ? c.back : "";
  document.getElementById("dlgCardTitle").textContent = c ? "编辑卡片" : "新卡片";
  dlgCard.showModal();
}
document.getElementById("btnCardSave").onclick = () => {
  const f = document.getElementById("inFront").value.trim();
  const b = document.getElementById("inBack").value.trim();
  if (!f || !b) return;
  const d = deckById(editCardDeckId);
  if (editCardId) { const c = d.cards.find(x => x.id === editCardId); c.front = f; c.back = b; }
  else d.cards.push(mk(f, b));
  save(decks); dlgCard.close(); renderManage(editCardDeckId);
};

/* ---------- 工具栏 ---------- */
document.getElementById("btnNewDeck").onclick = () => openDeckDialog(null);
document.getElementById("btnExport").onclick = () => exportJSON(decks);
document.getElementById("btnImport").onclick = () => document.getElementById("fileImport").click();
document.getElementById("fileImport").onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { decks = await importJSON(f); save(decks); renderHome(); }
  catch (err) { alert("导入失败：" + err.message); }
  e.target.value = "";
};

function delDeck(id) {
  if (!confirm("删除该卡组及全部卡片？")) return;
  decks = decks.filter(d => d.id !== id);
  save(decks); renderHome();
}

/* ---------- 键盘 ---------- */
document.addEventListener("keydown", e => {
  if (state.view !== "study") return;
  if (e.code === "Space") { e.preventDefault(); if (!state.revealed) reveal(); }
  else if (e.key === "1" && state.revealed) answer(false);
  else if (e.key === "2" && state.revealed) answer(true);
});

function deckById(id) { return decks.find(d => d.id === id); }

window.App = { home: renderHome, start: startStudy, reveal, answer, esc };
renderHome();
