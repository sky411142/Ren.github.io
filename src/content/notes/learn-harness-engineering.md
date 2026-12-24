---
title: "learn-harness-engineering：Harness Engineering 開源課程"
summary: "把「怎麼設計 AI coding agent 外圍的環境」做成 14 堂講義加 8 個 TypeScript 實作專案的免費課程，並用同一個框架拆解 Claude Code、Codex 等產品的實際設計。"
date: 2026-11-26
tags: [clip]
publish: true
---

原文：[learn-harness-engineering 課程導覽](https://www.aiposthub.com/learn-harness-engineering-26k-stars-ai-agent-course-guide-20261126/)（Philo，AI郵報）
課程：[walkinglabs/learn-harness-engineering](https://github.com/walkinglabs/learn-harness-engineering)｜[線上版](https://walkinglabs.github.io/learn-harness-engineering/)

相關主題：[Harness Engineering](../harness-engineering/)、[Claude Code](../claude-code/)、[Codex CLI](../codex-cli/)、[Subagent](../subagent/)

## 一句話

把「怎麼設計 AI coding agent 外圍的環境」做成 14 堂講義加 8 個 TypeScript 實作專案的免費課程，並用同一個框架拆解 Claude Code、Codex 等產品的實際設計。
它是 [Harness Engineering 入門筆記](../harness-engineering-guide/) 的動手進階版。

## 核心觀念

| 項目 | 內容 |
| --- | --- |
| 形式 | 14 堂講義＋8 個實作專案，16 種語言（含繁體中文 `docs-readme/zh-TW/README.md`） |
| 授權／語言 | MIT／TypeScript |
| 實作需求 | 一個能改檔、能跑指令的 coding agent（Claude Code、Codex 等）＋ LLM API key 或本機模型 |
| 硬體 | 8 到 16GB 記憶體的一般筆電，不需要 GPU |
| 2026-08 新增 | Frontier Harness Design Breakdowns：用五子系統拆解 Pi、Claude Code、Codex 等產品 |

**五大子系統**

| 子系統 | 負責 | 做得不好的症狀 |
| --- | --- | --- |
| 指令層 | 結構化注入規則、專案規範、任務脈絡 | prompt 越寫越長，規則互相衝突 |
| 工具層 | 工具介面、參數防呆、輸出格式 | agent 反覆用錯參數、無效重試 |
| 環境層 | 可重現、隔離的執行環境與沙盒 | 結果無法重現，動到主機 |
| 狀態層 | 記憶、任務進度、上下文壓縮、子代理隔離 | 長任務做到一半失憶或偏題 |
| 回饋層 | 編譯錯誤、測試、靜態檢查變成回饋迴路 | agent 自稱完成但其實沒驗證 |

**Claude Code 的拆解重點**（依文章描述）：四層記憶、五級上下文壓縮、hooks、子代理隔離。

## 值得記住的實務建議

- **兩條學習路線**：有經驗者先讀 Frontier 拆解（`docs/en/harness-designs/index.md`），再回頭補弱項；
  初學者從 Lecture 1 開始，每 1 到 2 堂做一個對應專案。
- **作品集練習**：自己做一個附沙盒限制、上下文壓縮或自動回歸評測的輕量 coding agent，
  在 GitHub 上附架構圖與失敗案例分析。
- 不適合的人：只想用 AI 做辦公自動化的人，或想學模型訓練、CUDA、Transformer 數學的研究者。

```bash
git clone https://github.com/walkinglabs/learn-harness-engineering.git
cd learn-harness-engineering
cat docs-readme/zh-TW/README.md
```

## 延伸問題

- Claude Code 的「五級上下文壓縮」各自在什麼時候觸發？對寫長任務的 `CLAUDE.md` 有什麼影響？
- 文章沒有列出 14 堂講義與 8 個專案的標題，實際內容要看 repo 本身確認。
