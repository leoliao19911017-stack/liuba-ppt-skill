# liuba ppt skill

从一份 HTML 源稿导出 16:9 PDF 和 PPTX。默认采用原版黑白，还可按受众、主题和品牌选用 12 套备选配色。详见 [主题配色](references/themes.md)。需要配图时，可调用 agent 已有的 [生图工具或 CLI](references/images.md)。 HTML 可用定向转场、分层入场、进度条和跳页目录。详见 [放映动效](references/motion.md)。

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