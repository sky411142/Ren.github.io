---
title: "Harness Engineering 是什麼"
summary: "模型越強，瓶頸越不在模型本身，而在包住模型的那一層環境（規則檔、工具、記憶、評估），這層就叫 harness。"
date: 2026-11-11
tags: [clip]
publish: true
---

原文：[Harness Engineering 是什麼？AI 代寫程式時代你也該懂的工程觀念](https://rar.design/posts/harness-engineering-guide)（Riven，RAR 設計攻略）

相關主題：[Harness Engineering](../harness-engineering/)、[Agent Skills](../agent-skills/)、[MCP](../mcp/)、[Subagent](../subagent/)

## 一句話

模型越強，瓶頸越不在模型本身，而在包住模型的那一層環境（規則檔、工具、記憶、評估），這層就叫 harness。

## 核心觀念

**三階段演進**（後者包含前者，不是取代）

| 階段 | 關心的事 |
| --- | --- |
| Prompt engineering | 這一次怎麼問 |
| Context engineering | 要放哪些資訊進 context window |
| Harness engineering | 跨很多 session 還能穩定做對 |

**Harness 的五個組成**

1. **Repo 結構**：規則寫進 `CLAUDE.md`／`AGENTS.md`／`SKILL.md`。agent 在 repo 裡看不到的東西，等於不存在。
2. **架構約束**：把原則寫成機器可檢查的規則，用排程 agent 自動掃違規。
3. **工具與 MCP**：瀏覽器測試、UI 自動化、資料庫查詢等，讓 agent 能自己驗證。
4. **Context 管理**：compaction、context reset、handoff 檔案，處理跨 session 失憶。
5. **評估迴圈**：由另一個 agent 來挑毛病。自己評自己的成果容易放水。

**常見的 agent 分工**

- Initializer agent ＋ coding agent：前者一次性產出功能清單與啟動腳本，後者每個 session 只做一個功能，開工先讀進度檔。
- Planner／Generator／Evaluator：規劃、實作、驗收分開，開工前先約定「完成」的定義（sprint contract）。

## 值得記住的實務建議

- **最小可行 harness 只要三個檔**：規則檔、每次更新的進度檔、一個檢查機制。
- 大任務拆成小 session，一次做一件事。
- 創作與評判分開。
- 能用程式檢查的就不要靠人工 review。
- **Harness 會過期**：每個元件都是在賭「模型自己做不到這件事」。換新模型後要做 A/B（有、無該元件各跑一次），差異不大就拿掉。

文中引用的實驗：同一個 prompt 做 2D 遊戲編輯器，單一 agent 約 20 分鐘就交件但不能玩；完整 harness 花約 6 小時，成品可玩。代價是時間與費用高出一個量級。

## 延伸問題

- 文章的例子多是 Opus 4.5／4.6 時代的做法，哪些元件在現在的模型上已經不需要？
- Evaluator 的 prompt 要怎麼寫才不會流於形式？
