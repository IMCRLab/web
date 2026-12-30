# IMCRL V14 维护说明

本分支沿用原有 Jekyll 路径和发布流程。页面头部的 `layout: motion` 选择 `_layouts/motion.html`，`motion` 对应页面标识。原 Markdown 正文与 `images/` 下的原始素材都保留。首页、四个研究方向、团队、新闻、两篇新闻详情和联系页使用新版。原 `/research/` 入口跳转到首页研究区。

直接访问默认浅色。页尾切换通过 `?theme=dark` 传递深色选择，英文链接带 `lang=en`。以不含主题参数的地址重新打开时回到浅色。

## 修改和构建

在仓库根目录执行以下命令。第一次安装或依赖变动时需要安装依赖。

```sh
cd _motion
pnpm install --frozen-lockfile
pnpm run build
cd ..
bundle install
bundle exec jekyll serve
```

- `src/` 存放 React 组件、交互和样式。路由见 `src/site.js`，首页新闻精选见 `src/HomeUpdates.jsx`。
- `content.cjs` 从 `_members/`、已配置的两篇 `_posts/` 和部分研究方向的 Markdown 读取内容。保留双语 capture 分块和素材路径。新增新闻须同步更新文章映射、路由、列表和需要展示的首页精选。
- `build.cjs` 复用原站 EmoManifold 的渲染模块。若更新原站引擎，需检查文件名、导出适配与表情演示。
- 更新照片后，在 `_motion/` 目录执行 `pnpm run images` 和 `pnpm run build`，一并保存原图、`images.json`、`assets/motion/webp/` 和打包脚本。图表使用无损压缩，手部动画素材保持原始像素坐标，点击研究图或新闻图仍加载原图。
- 修改前端或用于生成页面的数据后，执行 `node _motion/build.cjs`，同时提交源码和 `assets/motion/` 下的生成文件。现有 Pages 工作流只运行 Jekyll。
- 检查默认语言与英文、页面底部深浅切换、`/research/` 定位、滚动动效、新闻搜索和成员弹窗。预览子路径可用 `bundle exec jekyll serve --baseurl /preview/test` 检查。

## 备份

迁移前源码保存在 `codex/backup-before-v14`（`1d93922`）。可单独检出该提交比较。仓库现有的拉取请求预览工作流会写入 `gh-pages`，本地核对时无需触发。
