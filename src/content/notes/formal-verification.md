---
title: "形式驗證"
summary: "用數學規格描述程式的預期行為（前置／後置條件、不變式），再由證明助理（Lean、Coq、AnTT 等）機械式檢查「所有輸入都滿足規格」。"
date: 2026-12-21
tags: [security]
publish: true
---

用數學規格描述程式的預期行為（前置／後置條件、不變式），再由證明助理（Lean、Coq、AnTT 等）機械式檢查「所有輸入都滿足規格」。它證明的是「程式符合規格」，不是「規格符合需求」；規格、證明檢查器、編譯器與硬體模型構成沒被證明的信任基礎。AI 大量寫碼後，審查重心開始從讀程式移到讀規格。

- 相關：[Harness Engineering](../harness-engineering/)、[Agent Skills](../agent-skills/)、[Claude Code](../claude-code/)

## 動態

- 2026-12-21：OpenAI 在 openai/math 放出約 900 頁手稿與 23,600 個 Lean 檔，宣稱證明 BSD 猜想的「秩」部分（非完整猜想），外部只驗了部分形式化結果，PR 作者未在本機跑 Lean
- 2026-12-20：Anthropic 12/17 開源研究預覽語言 Rattle（合約＋AnTT 證明一路到 x86），兩天破萬星後被找出三個「parser 符合規格、規格寫錯」的 bug；Meta 的 code-proof skill 用 Lean 4 證明 C 沒有未定義行為
