---
title: "AG-UI"
summary: "Agent-User Interaction Protocol：agent 後端與前端介面之間的事件協定。"
date: 2026-11-17
tags: [ai]
publish: true
---

Agent-User Interaction Protocol：agent 後端與前端介面之間的事件協定。agent 執行時把過程拆成有型別的串流事件（執行生命週期、文字、工具呼叫、狀態同步），前端依序處理並即時更新畫面。狀態同步採「完整快照＋JSON Patch 增量」。

- 相關：[MCP](../mcp/)（agent 對工具）、[Subagent](../subagent/)、[Harness Engineering](../harness-engineering/)

## 動態

- 2026-11-17：`ag-ui-protocol/ag-ui` 連續在 GitHub 熱門榜（18,893 星）；學習點整理事件模型、Start／Content／End 三段式與狀態同步
