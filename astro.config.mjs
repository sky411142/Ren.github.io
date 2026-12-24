import { defineConfig } from 'astro/config';

// 在 GitHub Actions 上依 repo 名稱決定網址：
// <帳號>.github.io 放在根目錄，其他名稱放在 /<repo>/ 底下。改名後不必改這裡。
const [owner = 'sky411142', repo = ''] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const isRoot = !repo || repo.toLowerCase() === `${owner}.github.io`.toLowerCase();

export default defineConfig({
  site: `https://${owner}.github.io`,
  base: isRoot ? '/' : `/${repo}/`,
  trailingSlash: 'always',
});
