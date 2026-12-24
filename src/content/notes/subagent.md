---
title: "Subagent"
summary: "主 agent 把子任務派給另一個獨立 context 的 agent 執行，只收回結論。"
date: 2026-12-18
tags: [ai]
publish: true
---

主 agent 把子任務派給另一個獨立 context 的 agent 執行，只收回結論。用途是平行處理與保護主 context 不被細節塞滿；代價是 token 成本與協調複雜度。

- 相關：[Git Worktree](../git-worktree/)、[Harness Engineering](../harness-engineering/)

## 動態

- 2026-12-18：Claude Code 2.1.349 把同時執行的 subagent 上限從 20 提高到 64（4 GB 以下記憶體為 32），可用 `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` 覆寫
- 2026-11-15：Anthropic「Worse Together」研究：多使用者各配一個 agent 的團隊，在四個共享資源情境都輸給單一協調者；程式面的防護比提示詞有效
- 2026-11-11：新模型發布以上千個 subagent 的長任務作為展示重點
- 2026-11-10：Claude Code 新增 `CLAUDE_CODE_SUBAGENT_EFFORT`；Codex CLI 推出 agent command center
