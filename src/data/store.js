/**
 * 存储层：localStorage 持久化 + JSON 导入导出。
 * 数据结构：decks: [{ id, name, createdAt, cards: [card] }]
 */

const KEY = "flashdeck.v2";

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seedDecks();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : seedDecks();
  } catch (e) {
    console.warn("[flashdeck] 读取存储失败，使用种子数据", e);
    return seedDecks();
  }
}

export function save(decks) {
  localStorage.setItem(KEY, JSON.stringify(decks));
}

export function exportJSON(decks) {
  const blob = new Blob([JSON.stringify(decks, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `flashdeck-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function importJSON(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const arr = JSON.parse(r.result);
        if (!Array.isArray(arr)) throw new Error("顶层不是数组");
        resolve(arr);
      } catch (e) { reject(e); }
    };
    r.onerror = () => reject(new Error("读取文件失败"));
    r.readAsText(file);
  });
}

function seedDecks() {
  const decks = [seedFrontend(), seedEnglish()];
  save(decks);
  return decks;
}

function seedFrontend() {
  return {
    id: uid(), name: "示例 · 前端面试", createdAt: Date.now(),
    cards: [
      mk("HTTP 301 与 302 的区别？", "301 永久重定向（搜索引擎更新索引）；302 临时重定向。"),
      mk("const 声明的对象能修改属性吗？", "能。const 约束的是绑定不变，对象内容仍可变；要冻结需 Object.freeze。"),
      mk("事件委托是什么？", "利用事件冒泡，把子元素监听挂到父级，通过 e.target 判断来源，减少监听器数量。"),
      mk("flex: 1 展开是哪三个属性？", "flex-grow: 1; flex-shrink: 1; flex-basis: 0%。"),
      mk("Promise.all 与 Promise.allSettled 的区别？", "all 任一 reject 立即失败；allSettled 等全部结束，返回 {status, value/reason} 数组。"),
    ],
  };
}

function seedEnglish() {
  return {
    id: uid(), name: "示例 · 英语高频词", createdAt: Date.now(),
    cards: [
      mk("ubiquitous", "adj. 无处不在的（= omnipresent）"),
      mk("meticulous", "adj. 一丝不苟的，极细致的"),
      mk("leverage", "v. 利用（资源/优势）；n. 杠杆"),
      mk("trade-off", "n. 权衡，取舍（在两个优点之间让步）"),
    ],
  };
}

export function mk(front, back) {
  return { id: uid(), front, back, ease: 2.5, interval: 0, due: 0, reps: 0, lapses: 0 };
}

export function uid() { return Math.random().toString(36).slice(2, 10); }
