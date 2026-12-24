---
title: "Codex CLI"
summary: "OpenAI 的 coding agent CLI。"
date: 2026-12-24
tags: [ai]
publish: true
---

OpenAI 的 coding agent CLI。這頁追蹤版本更新。

- 官方 changelog：https://learn.chatgpt.com/docs/changelog
- 相關：[Claude Code](../claude-code/)、[MCP](../mcp/)

## 動態

- 2026-12-24：0.180.0：`codex exec`／`review` 支援 `--effort`、本機 exec 可控制網路搜尋與記憶讀取，修好 Linux 沙箱在 symlink 與 bind mount 下的限制
- 2026-12-19：0.179.0 沙箱外重試需另外核准、symlink 不再繞過唯讀；Xcode 27.3 同時內建 Codex、Claude Agent 與 Copilot
- 2026-12-17：0.178.0：未設定模型的帳號預設改用 GPT-6.3 Astra，新增 `/goal`、`/persistent` 與每月花費 70%／85% 警告
- 2026-12-13：0.177.3 把 GPT-6.3 Astra 設為預設模型，並可在 Amazon Bedrock 與 Google Vertex AI 使用
- 2026-12-12：0.177.0 新增 Cloud 的 `/plugins` 搜尋、切換對話不中斷輸出，修掉 hook 參數洩漏到模型 metadata、恢復 worker 時沙箱失效；GPT-6.3 Astra 帶 persistent mode 進 Codex
- 2026-12-10：0.175.0 發布，`codex exec --cloud` 可從腳本跑雲端任務並取得串流 JSON，`/diff` 涵蓋整個 worktree，plugin 可在 `plugin.json` 宣告 hooks
- 2026-12-05：0.174.0 發布（追版 issue 確認），可從終端機開始與接續 Cloud 對話；GPT-5.6 Sol／Terra 標題寫 12/23 在 Codex 退役
- 2026-12-03：0.173.0 發布（追版 issue 確認），同步 hook 可設 `onFailure: block`，PreToolUse 守門 hook 當掉時擋下工具；有使用者回報升級後 sandbox 自動提權退化
- 2026-11-29：無新版（仍為 0.172.0）；INSIDE 報導 12 月起 ChatGPT 與 Codex 共用額度並改用 token 計算
- 2026-11-26：0.172.0 正式版：有快取的選用 stdio MCP server 改為首次呼叫才啟動、逐工具核准者、`codex exec resume` 還原 sandbox 權限
- 2026-11-21：0.171.0（11/20）預設模型改為 GPT-6.2 Sol、TUI workspace 預設開啟，新增 `codex exec --remote` 與 `/remote` 遠端控制
- 2026-11-20：0.170.0（11/18）TUI 即時語音、同名 MCP server 跨環境、sandbox 修正；OpenAI 發文說明 sandbox 機制
- 2026-11-18：CLI 無新版（仍 0.169.0）；GPT-6.2 Astra 與 Sol 11/17 上架 Codex，Astra API 每百萬 token 輸入 8／輸出 40 美元
- 2026-11-14：11/13 連出 0.168.0 與 0.169.0；`codex exec` 在未信任目錄停用專案設定與 MCP server，需加 `--trust`
- 2026-11-13：CLI 0.167.2（11/12）Vertex AI 預設啟用 incremental tool updates；0.170 alpha 開始，0.168、0.169 仍無穩定版
- 2026-11-12：CLI 0.167.1（11/11）修補版；0.168 alpha 線未轉正，0.169 alpha 已開始
- 2026-11-10：CLI 0.167.0（11/6）新增 agent command center
