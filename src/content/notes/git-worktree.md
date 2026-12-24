---
title: "Git Worktree"
summary: "同一個 repo 在不同資料夾 checkout 不同 branch，共用一個 .git。"
date: 2026-11-10
tags: [ai]
publish: true
---

同一個 repo 在不同資料夾 checkout 不同 branch，共用一個 `.git`。讓多個 agent 平行開發而不互相覆蓋未提交的變更。

```bash
git worktree add ../feat-a -b feat-a
git worktree list
git worktree remove ../feat-a
```

- 相關：[Subagent](../subagent/)

## 動態

- 2026-11-10：`max-sixty/worktrunk`（worktree 管理 CLI）本週 +2,292 星；當日學習點
