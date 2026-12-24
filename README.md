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
tags: [ai]
publish: true
---
```

這個 repo 是公開的。沒寫 `publish: true` 的筆記不會出現在網站上，但 push 之後別人仍能在 repo 裡看到，不想公開的內容不要放進來。

## Woomi 的家（首頁）

- `src/game/cat.ts`：Woomi 的外觀與動作
- `src/game/scene.ts`：四個房間的家具，以及可以站上去的平台 `plats`
- `src/game/main.ts`：操作、追逐、玩具、鏡頭
- `src/pages/index.astro`：每個區域的選單與範圍
- `src/photos.ts`：照片牆，加照片就加一行（會公開）

筆記的 `tags` 決定放在 GKB 的哪一櫃：`ai`、`clip`、`security`。

## 從 personal-gkb 更新筆記

```bash
python3 scripts/sync-gkb.py ../personal-gkb
git diff src/content/notes   # 公開前先看一遍
```

只會公開腳本裡 `PUBLIC` 列出的檔案。
