---
title: "後量子密碼"
summary: "能抵抗量子電腦（以及未來新數學攻擊）的公鑰密碼演算法。"
date: 2026-12-13
tags: [security]
publish: true
---

能抵抗量子電腦（以及未來新數學攻擊）的公鑰密碼演算法。NIST 2024 年定稿 ML-KEM（FIPS 203，金鑰封裝）與 ML-DSA（FIPS 204，數位簽章）等標準。實務上先以「古典＋後量子」的混合金鑰交換部署，例如 TLS 1.3 的 X25519MLKEM768、OpenSSH 的 mlkem768x25519-sha256。

## 動態

- 2026-12-13：Hugging Face 12/9 輪換 SSH host key，加入 `ssh-mldsa44-ed25519` 混合金鑰並移除 SHA-1 RSA 與 DSA，釘選 known_hosts 的 CI 要更新
- 2026-12-09：Anthropic 禁止用 Claude 研究破解常用密碼學（含後量子替代方案與協定設計），連資安驗證計畫使用者也適用
- 2026-12-06：OpenAI 與 Anthropic 發聯合聲明，測試未發布模型時各自發現部分網路密碼學有弱點、「不是立即威脅」，支持加速採用不受影響的 NIST 後量子標準
