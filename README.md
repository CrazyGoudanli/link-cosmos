# Link Cosmos · 灵感星图

呆胶布的公开书签游乐场 —— **327** 枚真实精选，铺成九座行星星团。

不是又一张卡片网格，而是可漫游的 **星图**、可筛选的 **灵感画廊**，以及可扭的 **灵感盲盒**。访客还能把感兴趣的条目收进本地「我的精选清单」，一键复制 Markdown 带走。

## 功能

- **星图漫游**：Canvas 星座地图，九大分类行星团，平移 / 缩放 / 悬停预览 / 点击查阅
- **灵感画廊**：分类 / 平台 / 标签 / 中英模糊搜索与排序；默认隐藏 32 条「待补充」
- **灵感盲盒**：按品类或全宇宙随机，单抽 / 三连，胶囊动效 + 可选 Web Audio 音效
- **精选清单**：`localStorage` 持久化，复制 Markdown 或纯链接
- **详情抽屉**：摘要、标签联动、相关推荐、直达原链接
- **快捷键**：`/` 搜索 · `M` 切模式 · `1–9` 分类 · `Space`/`G` 盲盒 · `Esc` 关闭 · `?` 提示

## 本地开发

```bash
npm install
npm run dev
```

本地默认跑在 `/`。生产构建在 GitHub Actions 下会使用 `base: /link-cosmos/`，以便部署到 GitHub Pages。

```bash
npm run build
npm run preview
```

## 刷新书签数据

将最新导出的 Notion 公开书签 JSON 覆盖到：

```text
src/data/bookmarks.json
```

保持结构：`{ meta, items[] }`，每条含 `id / title / url / category / platform / tags / summary / status / createdAt`。不要改写既有条目的 `title` 与 `url`。

然后重新构建即可。

## 部署

推送到 `主要`（或 `main`）后，[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 会构建并发布到 **GitHub Pages**。

仓库需在 Settings → Pages 中启用 **GitHub Actions** 作为发布源。站点路径预期为：

`https://<user>.github.io/link-cosmos/`

## 技术栈

Vite · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Canvas 2D

## 设计灵感

Cosmos.so 的漂浮收藏、Neal.fun 的玩心、Poolsuite / Teenage Engineering 的器物感，以及 Brendan Dawes 式「用形态讲述档案」的实验界面 —— 收敛成一座青色–琥珀星图馆。
