---
name: coss-html-slides
description: 用 coss UI 风格制作或修改可翻页的 HTML 演示稿，按需用可用的生图工具或 CLI 配图，并导出同版 16:9 PDF 和 PowerPoint（PPTX）。适用于用户指定 coss UI、HTML 源稿、浏览器放映或 HTML 转 PPT/PDF 的演示任务。
---

# coss UI HTML 演示稿

用 HTML 作为源稿。按用户要求交付 HTML、PDF 或 PPTX。默认导出的 PPTX 每页铺一张 2× 幻灯片图，保持 HTML 的打印版式，改内容时回到 HTML。PDF 由 Chromium 打印，HTML 文字可选，链接可点击。若用户要求在 PowerPoint 中编辑文字、表格或图形，由同一份逐页稿生成 PowerPoint 原生对象，配合可编辑演示文稿的工作流。

## 制作或修改

1. 先确定谁看、看完要决定什么，再排页面。写或改中文 PPT 文案时，默认使用当前环境可用的 $chinese-editorial-copy。单纯转换格式时沿用原稿。修改现有稿时保留用户已确认的内容与结构。
2. 新稿从 [两页 HTML 模板](assets/starter.html) 开始，删去示例文案，按需使用其中的封面、流程框和并列卡片。模板采用 [coss UI 的设计语言](https://coss.com/ui/docs/styling)，用中性色、细边框、克制圆角和清晰的字重区分信息。外框只用来归组，内卡片承载实际内容。品牌色、标识和示意图听从用户给的素材及风格。模板是静态 HTML/CSS。项目明确需要 React 组件时，在现有项目接入 [coss UI 官方组件](https://coss.com/ui/docs/get-started)，导出前准备可离线打开的 HTML。
3. 每页用一个 data-slide 元素。打印时每页固定 1280×720 CSS px，用以下规则设纸张和分页。屏幕可有翻页、缩放和导航，打印状态显示所有页、移除缩放与导航。字体和图像使用本地文件或嵌入数据。中文字体须覆盖正文全部字形。链接可以指向网页，演示内容本身应能离线渲染。

~~~css
@page { size: 1280px 720px; margin: 0; }
@media print {
  [data-slide] { width: 1280px; height: 720px; break-after: page; }
  [data-slide]:last-child { break-after: auto; }
}
~~~

## 配图

需要生图、处理图像素材或统一配图风格时，读 [演示稿配图](references/images.md)。先决定图片要帮助读者看懂什么，再用该 agent 已有的生图工具或 CLI 生成，并把图像保存为本地素材。纯格式转换沿用原图。

## 导出与检查

首次运行需要 Node.js 20+。在本技能的 scripts 目录运行 npm ci，然后用 npx playwright install chromium 安装 Chromium。已有 Chrome 或 Chromium 时，导出可用 --browser 指定浏览器可执行文件，也可设置 COSS_CHROMIUM_EXECUTABLE。

~~~sh
node "<技能目录>/scripts/export.mjs" --input "演示稿.html" --out-dir "交付目录"
~~~

命令默认用输入文件名生成 PDF 和 PPTX。用 --format pdf 或 --format pptx 只导出一种。已有演示稿采用 .slide 等类名时用 --selector ".slide"。用 --preview-dir 指定临时目录可得到逐页 PNG。输出 PDF 与 PPTX 的页数会分别与 HTML 核对，尺寸统一为 16:9。导出错误应在 HTML 源文件中修正后重试。

逐页查看图像裁切、中文换行、标识、表格和页脚。交付 HTML 时检查离线放映和导航，并随附本地素材或将其嵌入单文件。交付 PDF 时抽取文字并确认链接。交付 PPTX 时检查页序和整页图，有 PowerPoint 或兼容查看器时直接打开复核。按用户要求交付相应格式。