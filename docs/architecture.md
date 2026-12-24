# 架构说明

单页应用，ES Module 直连（无打包器）。所有模块经 `<script type="module">` 从 `src/ui/app.js` 入口加载，浏览器原生解析依赖图。

```
index.html
  └─ src/ui/app.js            主控制器（状态 + 事件 + 键盘）
       ├─ src/data/store.js   localStorage 持久化 / 导入导出 / 种子数据
       │    └─ (独立，无依赖)
       ├─ src/core/sm2.js     SM-2 算法（纯函数，可单测）
       │    └─ (独立，无依赖)
       └─ src/ui/templates.js 视图模板（innerHTML 字符串）
             └─ src/core/sm2.js（deckStats）

src/styles/theme.css           CSS 变量与布局（index.html <link> 引入）
tests/sm2.test.mjs             node --test 单元测试（只测 core）
docs/architecture.md           本文件
data/                          （预留：预置卡组 JSON）
samples/                       （预留：示例截图）
```

## 依赖方向

```
app.js ──▶ store.js        （读写数据）
app.js ──▶ sm2.js          （复习 / 队列）
app.js ──▶ templates.js    （渲染模板）
templates.js ──▶ sm2.js    （deckStats）
sm2.js / store.js 互不依赖，均无 DOM 访问
```

`core/sm2.js` 是纯函数模块，不触碰 DOM 与 localStorage，因此可以直接在 Node 下用 `node --test` 跑单元测试。

## 状态流

```
renderHome ──点击卡组──▶ startStudy ──▶ buildQueue(cards)
                                            │
                ┌───────────────────────────┘
                ▼
          renderStudy ──翻卡──▶ reveal ──评分──▶ answer
                                                  │
                                    reviewCard(card, grade)  // 原地修改
                                    save(decks)              // 持久化
                                                  │
                                    「不会」→ 卡片 push 回队尾，本轮内重做
                                    「会」  → idx++，进入下一张
```

## 数据模型

```js
deck: { id, name, createdAt, cards: [card] }
card: {
  id, front, back,
  ease: number,       // 难度系数，1.3~3.2
  interval: number,   // 当前间隔（天），0 = 新卡
  due: number,        // 下次到期时间戳（今日 0 点对齐）
  reps: number,       // 已复习次数
  lapses: number      // 遗忘次数
}
```

状态划分：`interval === 0` → new；`< 21` → learning；`≥ 21` → mastered。

## 为什么不用框架

- 规模小（3 个视图），模板字符串足够
- 无打包器，`python3 -m http.server` 即可运行，也可直接双击 HTML（但 ES Module 需 http，见 FAQ）
- 算法与 UI 解耦后，核心逻辑可在 Node 下测试，这正是本次引入模块化结构的主要动机
