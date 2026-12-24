# Ren 的個人網站

用 [Astro](https://astro.build) 做的個人網站，push 到 `main` 後由 GitHub Actions 部署到 GitHub Pages。

```bash
npm install
npm run dev     # http://localhost:4321
npm run build   # 輸出到 dist/
```

## 新增遊戲

1. 把遊戲檔案放到 `public/play/<名稱>/index.html`
2. 新增 `src/content/games/<名稱>.md`：

```yaml
---
title: 遊戲名稱
summary: 一句話介紹
date: 2026-12-24
url: /play/<名稱>/   # 或完整網址
---
```

## 新增筆記

在 `src/content/notes/` 新增 `.md`。只有寫了 `publish: true` 的才會出現在網站上：

```yaml
---
title: 筆記標題
date: 2026-12-24
tags: [linux]
publish: true
---
```

這個 repo 是公開的。沒寫 `publish: true` 的筆記不會出現在網站上，但 push 之後別人仍能在 repo 裡看到，不想公開的內容不要放進來。

## 首頁的貓

`src/wall.ts` 是 LED 點燈牆（WebGL），`src/components/Shell.astro` 是終端機。

新增一隻貓：把照片和遮罩（貓是白色、背景是黑色）放進 `src/assets/cats/`，再到 `src/cats.ts` 加一筆，填頭、眼睛、耳朵、尾巴和前腳在照片上的座標。
目前首頁顯示清單裡的第一隻，多隻切換還沒做。
