---
title: "Claude Code"
summary: "Anthropic 的 coding agent（終端機、IDE、桌面、雲端）。"
date: 2026-12-23
tags: [ai]
publish: true
---

Anthropic 的 coding agent（終端機、IDE、桌面、雲端）。這頁追蹤版本更新與行為變更。

- 官方 changelog：https://code.claude.com/docs/en/changelog
- 相關：[Agent Skills](../agent-skills/)、[MCP](../mcp/)、[Subagent](../subagent/)、[Codex CLI](../codex-cli/)

## 動態

- 2026-12-23：2.1.354（12/21）預設換成 Opus 5.6／Sonnet 5.6（1M context），effort 從 medium 起跳、新預設 Opus 需要 data retention；新增送檔給 connector、`sandbox.filesystem.ask`，`mcp_tool` hooks 斷線改為重試；2.1.355（12/22）只有修正
- 2026-12-20：2.1.353（12/18）：MCP server 提供的 skills 正式 GA、`claude -p` JSON 新增 `earlier_results`、使用者層級 `disableAllHooks` 優先於專案設定、`mcp_tool` hooks 斷線時改為封鎖；同日 Anthropic 宣布下一代 Opus 起不協助 LLM 預訓練研究
- 2026-12-19：2.1.352 新增 MCP 工具單一參數的 deny／ask 規則與 `/code-review --stack`；2027-01-05 起代理後的付費訂閱改打 `/v1/messages/` 子路徑
- 2026-12-18：2.1.349 到 2.1.351（12/16）：MCP 事件訂閱 beta、內建 Claude API 文件 plugin，subagent 並行上限 20→64，沙箱不再載入專案 shell alias
- 2026-12-17：2.1.348：`MEMORY.md` 不再被當成必須照做的指示、`/code-review` 預設隱藏小問題、容器內登出會連動主機，修 2.1.347 的 HTTP MCP 掉工具
- 2026-12-16：2.1.347 四項破壞性變更（設 `CLAUDE_CONFIG_DIR` 時不載入 `~/.claude` 指示、`Bash(rm *)` 等不再涵蓋 `xargs`、Agent SDK／GitHub Actions 的唯讀 Bash 含 shell 語法也要權限、TLS 拒絕非 CA 憑證），新增 `/eval-builder` 與 `rm` 防呆；同日 AI-Hulud 蠕蟲被揭露會改寫 `.claude/settings.json` 的 `SessionStart` hook
- 2026-12-13：2.1.346 沙箱裡 Claude Code 自己的程式改唯讀、Linux 一律用系統 `bwrap`／`socat`（破壞性變更），auto mode 檢查 agent 對 hook 腳本的修改，修掉超過 10 分鐘的 `timeout` 被提早中止
- 2026-12-11：2.1.345 可在 `/workflows` 接續中斷的 workflow，auto mode 不再採用 skill 自帶 hooks 的核准、沙箱 Bash 照一般規則檢查；2.1.341（沙箱預設擋憑證）官方確認
- 2026-12-09：2.1.340 加 `lockedEffortLevel`；accept edits 模式每個 `mv` 都先詢問，排程執行要加 `Bash(mv *)` allow rule；雲端排程遇網頁權限沒人回應改用搜尋
- 2026-12-08：2.1.339 加 Haiku 5.5 於 Bedrock／Vertex／Foundry、換帳號繼續對話前先詢問，修 CRLF／LF 混用的 Edit 錯誤
- 2026-12-07：官方 changelog 確認 2.1.337（12/4）：`/plugin install` 支援 git 位址；`claude -p`／SDK 在 auto mode 無法檢查動作時改為 exit 1（fail-closed）
- 2026-12-05：2.1.336 讓組織在 Enterprise Admin Console 設定的 hooks 與 status line 套用到成員，另有 Stop 修正、session、release channel 相關變更（彙整站標題，官方 changelog 未讀到）

### 先前摘要（2026-11-10 到 12-04）

- **版本 2.1.319 → 2.1.335**：Code Mode 實驗（11/12–11/14）、stateful workflow（2.1.327）、排程任務與 `/tasks`（2.1.329–2.1.330，`/loop` 最長 30 天）、Skills over MCP 進入 beta（2.1.332）、auto-compact 門檻提高到約 400K token（2.1.334）、`claude mcp add --web` 與組織層級 MCP 政策（2.1.335）。
- **權限與沙箱逐步收緊**：sandbox 內 Bash 改走一般權限流程（2.1.325）、無人值守時部分指令直接拒絕（2.1.326）、危險 `rm` 需核准（2.1.330）、`mcp_tool` hook 支援 `onFailure: block`（2.1.328）。
- **`/code-review` 與 Claude Ship**：`/code-review` 只報 bug、不帶參數改審整個分支、照預設分支的 `REVIEW.md`（2.1.333）；11/25 發表 Claude Ship（Code Review、PR Steward、Claude Approvals）。
- **資安事件**：11/16 Cursor 確認兩個帶後門的 Claude Code 擴充套件版本來自流出的憑證，最多約 5,000 人可能下載。
