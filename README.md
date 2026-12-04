# liuba ppt skill

从一份 HTML 源稿导出 16:9 PDF 和 PPTX。默认采用原版黑白，还可按受众、主题和品牌选用 12 套备选配色。详见 [主题配色](references/themes.md)。需要配图时，可调用 agent 已有的 [生图工具或 CLI](references/images.md)。 HTML 可用定向转场、分层入场、进度条和跳页目录。详见 [放映动效](references/motion.md)。

制作新稿时，先排好整套叙事和逐页标题，再按证据选择版式。详见 [逐页文案与版式](references/editorial-layout.md)。

## 样式预览

### 默认黑白

![默认黑白样稿。白底、黑字和浅灰卡片。](previews/monochrome.png)

### 13 套主题配色

![主题配色总览。首张是默认黑白，其余为 12 套备选配色。](previews/palettes.png)

<details>
<summary>查看 HTML 放映动效</summary>

![黑白样稿正向翻页，标题和卡片分层入场，随后展开目录。](previews/slide-motion.gif)

</details>

## 安装到 Agent

Codex 可以用下面的命令把仓库克隆到技能目录。

~~~sh
git clone https://github.com/leoliao19911017-stack/liuba-ppt-skill.git ~/.agents/skills/liuba-ppt-skill
~~~

在对话中调用 $liuba-ppt-skill，并说明要交付哪些格式。完整流程见 [技能说明](SKILL.md)。

## 直接导出

需要 Node.js 20 或更新版本。从仓库的 scripts 目录运行以下命令。

~~~sh
npm ci
npx playwright install chromium
node export.mjs --input ../assets/starter.html --out-dir ./output
~~~

已有 Chrome 或 Chromium 时，可用 --browser 指定可执行文件。用 --format pdf 或 --format pptx 只导出一种格式。PDF 保留文字和链接。PPTX 每页嵌入一张 2× 整页图，改稿在 HTML 中完成。