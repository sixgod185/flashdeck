# FlashDeck

<div align="center">

**间隔重复记忆卡 · 纯前端 · 零依赖 · 可测试**

[在线使用](https://sixgod185.github.io/flashdeck/) · [架构说明](docs/architecture.md) · [常见问题](docs/faq.md)

`vanilla-js` `sm2` `spaced-repetition` `es-module` `no-build`

</div>

---

把要记的任何东西（单词、公式、面试题）做成卡片，按 SM-2 间隔算法自动安排复习。全数据存浏览器本地，无服务端、无追踪。

## 功能一览

| 模块 | 说明 |
|---|---|
| 卡组管理 | 新建 / 重命名 / 删除，每组独立统计 |
| 卡片编辑 | 正反双栏，支持换行；逐张编辑与删除 |
| 学习模式 | 翻卡 → 自评「会 / 不会」→ 不会的本轮末尾重做 |
| SM-2 算法 | ease 1.3~3.2；间隔 1 → 6 → interval × ease；遗忘清零 |
| 到期视图 | 首页按卡组显示「今日到期 n 张」 |
| 进度条形图 | 新卡 / 学习中 / 已掌握三段式 |
| 导入导出 | JSON 全量备份与迁移 |
| 键盘操作 | 空格翻卡，1 = 不会，2 = 会 |

## 快速开始

```bash
git clone https://github.com/sixgod185/flashdeck.git
cd flashdeck

# 运行（ES Module 需 http 协议）
python3 -m http.server 8080     # 或 npx http-server -p 8080
# 打开 http://localhost:8080

# 跑单元测试（核心算法 10 个用例）
node --test tests/
```

## 项目结构

```
flashdeck/
├── index.html                  入口（引用 src/styles/theme.css + src/ui/app.js）
├── package.json                npm scripts（test / start）
├── LICENSE                     MIT
├── .github/workflows/
│   └── deploy.yml              CI：先跑测试，通过后部署 GitHub Pages
├── src/
│   ├── core/
│   │   └── sm2.js              SM-2 纯函数（无 DOM，可在 Node 直接单测）
│   ├── data/
│   │   └── store.js            localStorage / 导入导出 / 种子数据
│   ├── ui/
│   │   ├── app.js              主控制器：状态、事件、键盘
│   │   └── templates.js        视图模板（首页 / 管理 / 学习）
│   └── styles/
│       └── theme.css           CSS 变量、布局、响应式
├── tests/
│   └── sm2.test.mjs            核心算法单元测试（node:test）
├── data/
│   └── starter-decks.json      预置卡组（云计算 / HarmonyOS / Git）
├── docs/
│   ├── architecture.md         架构与依赖方向说明
│   └── faq.md                  常见问题
└── README.md
```

## 算法速览

```
评分 < 3（不会）：interval → 0（本轮重学），ease -= 0.2（下限 1.3），lapses++
评分 = 5（会）  ：ease += 0.1（上限 3.2）
间隔递增        ：首次 1 天 → 第二次 6 天 → 之后 interval × ease
```

状态划分：`interval == 0` 新卡 · `< 21` 天学习中 · `≥ 21` 天已掌握。

核心逻辑在 `src/core/sm2.js`，不触碰 DOM 与存储，可独立测试：

```bash
node --test tests/     # 10 个用例
```

## 预置卡组

应用首次启动自带三组示例；也可导入 [`data/starter-decks.json`](data/starter-decks.json)（含「云计算基础」「HarmonyOS 开发」「Git 速记」共 15 张卡）。

## 在线部署

仓库已带 GitHub Actions（`.github/workflows/deploy.yml`）：push 到 main 会先跑单元测试，通过后自动部署到 GitHub Pages。

手动部署亦可：仓库 Settings → Pages → Source 选 `Deploy from a branch` + `main`。

## 许可

[MIT](LICENSE)
