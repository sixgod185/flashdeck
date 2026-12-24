## 常见问题

### 双击 index.html 打不开 / 卡片不显示？

ES Module 在 `file://` 协议下会被浏览器 CORS 拦截，必须走 http：

```bash
cd flashdeck
python3 -m http.server 8080
# 或
npx http-server -p 8080
```

然后访问 http://localhost:8080

### 数据存在哪里？

浏览器 `localStorage`，key 为 `flashdeck.v2`。清浏览器数据会一起清掉，请定期「导出」JSON 备份。

### 换浏览器 / 换电脑怎么迁移？

导出 JSON → 新环境点「导入」。

### SM-2 简化了哪些？

原版 Anki 每 0-5 分六个档位都参与 ease 计算；这里 UI 只保留「会 / 不会」两档，`grade=5` 时 ease +0.1，`grade=2` 时 ease -0.2 且 interval 清零。其余逻辑（1 → 6 → interval × ease）与原版一致。

### 如何重置某张卡的进度？

在管理视图删除这张卡再重新添加；或导出 JSON、手改 `interval/due/ease` 后再导入。

### 可以多人共用吗？

数据在各自浏览器本地，无服务端。要共享卡组内容可交换导出的 JSON。
