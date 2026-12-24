---
title: "Agent Skills"
summary: "把一套可重複的工作流程寫成 SKILL.md（說明＋腳本＋參考資料），agent 需要時才載入。"
date: 2026-12-24
tags: [ai]
publish: true
---

把一套可重複的工作流程寫成 `SKILL.md`（說明＋腳本＋參考資料），agent 需要時才載入。比起把所有規則塞進 system prompt，好處是不佔 context、可以版本控管與分享。

- 相關：[Harness Engineering](../harness-engineering/)、[Claude Code](../claude-code/)

## 動態

- 2026-12-24：skills.sh 熱門榜第一的 skill 先以無害版本通過三個稽核、4 分鐘後加入 Windows 後門，網站近 5 小時仍顯示 Pass，`npx skills add` 預設安裝最新版（稽核與安裝版本不一致）
- 2026-12-22：JFrog 揭露 LeaderboardCoup：約 9,100 個惡意 skill 灌水衝上 skills.sh 排行榜，用 SKILL.md 的「Action-Required」叫 agent 立即執行腳本，在 Windows 上散布竊密程式
- 2026-12-20：Claude Code 2.1.353 讓 MCP server 發布的 skills 正式 GA；Meta code-proof、Claude-BugHunter 都以 skill／plugin 形式發布，可用 `/plugin marketplace add` 安裝
- 2026-12-19：Google 官方 gemini-skills 同一 repo 支援 Claude Code、Codex、Cursor、Antigravity 安裝，skills 成為跨廠商格式
- 2026-12-17：NVIDIA/skills 每個 skill 附 `model_signing` 簽章、skill card 與評測資料集，可用 `/plugin marketplace add NVIDIA/skills` 安裝；GitHub Noodles 把 skills 列為團隊共用脈絡
- 2026-12-15：Salesforce 推出官方 sf-skills；icm-architect 用 skill 把流程設計成「資料夾即架構」的 ICM 工作區
- 2026-12-13：Cloudflare 重寫 security-audit skill，腳本負責規劃、切割、合併與報告，模型只當唯讀 reviewer 與獨立 checker
- 2026-11-30：pnpm 12.24 支援從全域安裝的套件取得 agent skills，skill 分發開始走套件管理器
- 2026-11-27：Claude 與 Claude Code 可以從 MCP server 取得 skills（公開 beta），skill 的來源從本機與 plugin 擴到遠端 server
- 2026-11-21：obra/superpowers 單日 +2,028 星；diagram-design 以 SKILL.md 路由加按需載入模板做圖表 skill
- 2026-11-20：trending 出現 last30days-skill 與 NVIDIA SkillEvaluator（skill 三層評估）
- 2026-11-18：學習點：skill 三層漸進式載入（metadata 常駐、SKILL.md 觸發才讀、資源與腳本用到才碰）；榜上 impeccable 在 skill 內做路由省 token
- 2026-11-16：領域專用 skill 包上榜（Google stitch-skills、Claude-BugHunter、claude-trading-skills），NVIDIA 推出檢查 skill 品質的 SkillEvaluator
- 2026-11-12：Google 官方 `google/skills` 與 Chrome 團隊的 `modern-web-guidance` 上榜，大廠開始用 skill 格式發布產品知識
- 2026-11-10：`anthropics/skills` 官方 repo 在 GitHub 熱門榜，約 19.1 萬星
