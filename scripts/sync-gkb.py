"""把 personal-gkb 裡「允許公開」的筆記整理成網站內容。
用法：python3 scripts/sync-gkb.py ../personal-gkb
只有列在 PUBLIC 的檔案會被公開；提交前請先看 git diff。
"""
import re, sys, pathlib

PUBLIC = {
    'topics/AG-UI.md': ('ag-ui', 'ai'), 'topics/Agent Skills.md': ('agent-skills', 'ai'), 'topics/Claude Code.md': ('claude-code', 'ai'),
    'topics/Codex CLI.md': ('codex-cli', 'ai'), 'topics/Git Worktree.md': ('git-worktree', 'ai'), 'topics/Harness Engineering.md': ('harness-engineering', 'ai'),
    'topics/MCP.md': ('mcp', 'ai'), 'topics/RAG.md': ('rag', 'ai'), 'topics/Subagent.md': ('subagent', 'ai'),
    'topics/形式驗證.md': ('formal-verification', 'security'), 'topics/後量子密碼.md': ('post-quantum-crypto', 'security'),
    'notes/2026-11-11-harness-engineering.md': ('harness-engineering-guide', 'clip'), 'notes/2026-11-24-quivr-2.md': ('quivr-2', 'clip'),
    'notes/2026-11-26-learn-harness-engineering.md': ('learn-harness-engineering', 'clip'),
}
DROP = ('對照我的 gkb', '與 KB 其他內容的關聯')          # 整節不公開
PRIVATE = re.compile(r'工作上|客戶|Jira|jira|watchlist|gkb', re.I)   # 整行不公開

root, out = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'src/content/notes'
page = {pathlib.Path(k).stem: v[0] for k, v in PUBLIC.items()}

for src, (slug, tag) in PUBLIC.items():
    _, meta, body = (root / src).read_text().split('---\n', 2)
    title = re.search(r'^# (.+)$', body, re.M)[1]
    body = re.sub(r'^# .+\n+', '', body, count=1, flags=re.M)
    parts = re.split(r'(?m)^(?=## )', body)
    body = ''.join(p for p in parts if not p[3:].startswith(DROP))
    body = re.sub(r'\[\[([^\]|]+)(?:\|([^\]]+))?\]\]', lambda m: f'[{m[2] or m[1]}](../{page[m[1]]}/)' if m[1] in page else (m[2] or m[1]), body)
    # 內部連結：有公開的改連網站，其餘連同括號拿掉
    body = re.sub(r'(\]\()(?:\.\./notes/)?(20\d\d-[\w-]+)\.md\)', lambda m: f'](../{page[m[2]]}/)' if m[2] in page else m[0], body)
    body = re.sub(r'（\[(?:ai|reports?)\]\([^)]*\)(?:、\[(?:ai|reports?)\]\([^)]*\))*）', '', body)
    lines, code = [], False
    for l in body.strip().split('\n'):
        code ^= l.startswith('```')
        if code or not PRIVATE.search(l): lines.append(l)
        else: print('略過', slug, '|', l[:70])
    body = '\n'.join(lines)
    dates = re.findall(r'^- (20\d\d-\d\d-\d\d)', body, re.M)
    date = max(dates) if dates else re.search(r'created: (\S+)', meta)[1]
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', body)
    lead = re.search(r'## 一句話\n+(.+)', text) or re.search(r'^(?![-#`|])(.+)$', text, re.M)
    summary = re.split(r'(?<=。)', re.sub(r'[`*]', '', lead[1]))[0].replace('"', "'")
    (out / f'{slug}.md').write_text(f'---\ntitle: "{title}"\nsummary: "{summary}"\ndate: {date}\ntags: [{tag}]\npublish: true\n---\n\n{body}\n')
