# coss-html-slides

把材料做成 coss UI 风格的 HTML 演示稿，再从同一份源稿导出 16:9 PDF 和 PPTX。仓库包含两页中文示例、导出脚本和 [Agent 技能说明](SKILL.md)。需要配图时，可使用 agent 已有的生图工具或 CLI。详见 [配图流程](references/images.md)。

## 安装到 Agent

Codex 可以用下面的命令把仓库克隆到技能目录。

~~~sh
git clone https://github.com/leoliao19911017-stack/coss-html-slides.git ~/.agents/skills/coss-html-slides
~~~

在对话中调用 `$coss-html-slides`，并说明要交付哪些格式。

## 直接导出

需要 Node.js 20 或更新版本。从仓库的 `scripts` 目录运行以下命令。

~~~sh
npm ci
npx playwright install chromium
node export.mjs --input ../assets/starter.html --out-dir ./output
~~~

已有 Chrome 或 Chromium 时，可用 `--browser` 指定可执行文件。用 `--format pdf` 或 `--format pptx` 只导出一种格式。PDF 保留文字和链接。PPTX 每页嵌入一张 2× 整页图，改稿在 HTML 中完成。