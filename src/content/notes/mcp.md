---
title: "MCP"
summary: "Model Context Protocol：讓 AI 應用用統一介面連接外部工具與資料來源的開放協定。"
date: 2026-12-20
tags: [ai]
publish: true
---

Model Context Protocol：讓 AI 應用用統一介面連接外部工具與資料來源的開放協定。MCP server 提供 tools／resources，client（Claude Code、Codex 等）負責呼叫。

- 相關：[Harness Engineering](../harness-engineering/)、[Claude Code](../claude-code/)、[Codex CLI](../codex-cli/)

## 動態

- 2026-12-20：MCP 提供 skills 在 Claude Code GA；morluto/rea 用 MCP 讓 agent 做逆向工程，sverklo 以本機 MCP 提供程式碼影響範圍與綁 git SHA 的決策記憶
- 2026-12-19：Claude Code 權限規則可只針對 MCP 工具單一參數；Databricks Unity Ontology 以 MCP 工具提供治理過的業務定義
- 2026-12-13：MCP 閘道成形，mcpproxy-go 用 BM25 找工具、新 server 先隔離、讀寫刪分開呼叫
- 2026-12-11：OpenAI mcpfs 用 FUSE／virtio-fs 把 MCP server 掛成唯讀檔案系統，tools 變成可執行腳本，自稱 developer demo
- 2026-12-08：官方參考 server 2.7.0 修 32 個漏洞，5 個重大漏洞全在 Git server，惡意 repo 組態可讓 agent 執行未授權程式
- 2026-12-06：官方參考伺服器 mcp-server-git 修補「唯讀操作也可能依 repo 的 Git 設定執行程式」等漏洞；OpenAI 開源 mcpfs，把 MCP server 掛成檔案系統
- 2026-12-04：Claude Code 2.1.335 加入組織層級 MCP 政策與 `claude mcp add --web`；mcp-bench 把工具投毒、token 膨脹列為 MCP server 測試項目
- 2026-12-01：Google 的 Gemini Notebook（原 NotebookLM）開放 API 與官方 MCP server，個人帳號預覽期間免費
- 2026-11-27：Skills over MCP 進入公開 beta，MCP server 除了 tools 也能提供 skills；核准 server 的範圍變大
- 2026-11-26：Codex 0.172.0 讓選用 stdio server 依快取 tool list 延遲啟動；Claude Code 2.1.331 修正 server 回應格式錯誤時卡 30 分鐘，2.1.332 server 提供 skills 進入 beta
- 2026-11-10：`homeassistant-ai/ha-mcp` 上熱門榜，用 MCP 讓 AI 設定 Home Assistant
