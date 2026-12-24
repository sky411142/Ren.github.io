---
title: "Harness Engineering"
summary: "包住模型的那一層環境：規則檔、工具、記憶與 context 管理、評估迴圈。"
date: 2026-12-23
tags: [ai]
publish: true
---

包住模型的那一層環境：規則檔、工具、記憶與 context 管理、評估迴圈。重點是讓 agent 跨很多 session 仍然穩定，而不是單次 prompt 寫得好。

- 最小組合：規則檔＋進度檔＋檢查機制
- 相關：[Agent Skills](../agent-skills/)、[MCP](../mcp/)、[Subagent](../subagent/)、[Git Worktree](../git-worktree/)

## 動態

- 2026-12-23：Google harness2 上 GitHub 日榜，用 Propose–Probe–Compose 依當次任務的執行證據自動改良 harness、不改模型權重
- 2026-12-11：microsoft/FreeHand 只給模型一個 bash 工具，作者宣稱比各家自己的 harness 高 5.1 分、便宜 49%，但較弱的模型反而輸，而且沒有沙箱
- 2026-11-19：學習點整理 agent 工作流的確定性節點、獨立審查與人工關卡（LoopForge SOP、Claude Code stateful workflow）
- 2026-11-13：DeepSeek 開源自家 harness（deepseek-harness，全 plugin 架構），為當週 GitHub 星數最高的 AI repo
