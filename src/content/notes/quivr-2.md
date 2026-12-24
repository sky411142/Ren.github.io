---
title: "Quivr 2：持續收錄型的「第二大腦」引擎"
summary: "Quivr 2 用 Go 重寫，不再是「上傳 PDF 來聊天」的 app，而是一個沒有前端的後端引擎：持續收錄 RSS、新聞、郵件等來源，建立混合檢索索引，並依規則發出 webhook 警示。"
date: 2026-11-24
tags: [clip]
publish: true
---

原文：[QuivrHQ/Quivr 介紹](https://www.aiposthub.com/quivrhq-quivr-39k-stars-second-brain/)（Philo，AI郵報）

相關主題：[RAG](../rag/)、[MCP](../mcp/)

## 一句話

Quivr 2 用 Go 重寫，不再是「上傳 PDF 來聊天」的 app，而是一個沒有前端的後端引擎：持續收錄 RSS、新聞、郵件等來源，建立混合檢索索引，並依規則發出 webhook 警示。

## 核心觀念

| 面向 | 做法 |
| --- | --- |
| 形態 | 單一 `quivr` 執行檔，包含 API server（`/v0`）、背景 worker、migration、外掛、MCP 介面 |
| 儲存 | PostgreSQL＋物件儲存；先落地再回應，索引可以從原始資料重建 |
| 處理 | 背景 worker 負責 chunking、embedding、建索引 |
| 檢索 | 混合檢索（關鍵字＋語意），回答附段落層級的出處 |
| 外掛 | 小型 HTTP 服務：檔案解析、來源抓取、embedding 模型、rerank、警示邏輯；SDK 有 Go 與 Python |
| 警示 | 布林關鍵字規則或自然語言規則，觸發後送出簽章 webhook |
| 來源 | PDF、新聞、郵件、貼文、RSS、Microsoft 365 信箱、X 清單 |

**設計重點**：從「使用者上傳 → 問答」轉向「持續收錄 → 監控 → 主動通知」。

**安裝門檻**：x86_64 Linux 或 Apple Silicon、Docker Compose v2、Go、Python 3.12、`jq`，第一次執行約下載 1 GB。

```bash
make dev
eval "$(make -s env)"
make demo   # 開啟本機測試前端
```

## 值得記住的實務建議

- 「先寫入、再回應」加上「索引可從原始資料重建」：embedding 模型換了也不怕，重建就好。
- 檢索結果要能指到原文段落，否則 RAG 的回答無法查證。
- 收錄與警示分開設計：收錄是常態背景工作，警示是建立在索引上的規則。
- 只想跟 PDF 聊天的人，文章建議用 AnythingLLM 或 Open WebUI，比較輕量。

## 延伸問題

- 混合檢索中關鍵字與語意的權重怎麼調？對中文內容的效果如何？
- 用 MCP 把 Quivr 接給 Claude Code，和直接讓 Claude 讀 Markdown repo，差別在哪個規模才會顯現？
