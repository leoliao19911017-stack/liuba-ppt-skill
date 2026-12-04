---
name: liuba-ppt-skill
description: 从原始材料策划逐页文案和叙事顺序，制作或修改可翻页的 HTML 演示稿，按主题、受众和品牌选配色，支持交互式放映和生图配图，并导出同版 16:9 PDF 和 PowerPoint（PPTX）。适用于新建演示稿、浏览器放映及现有 HTML 转 PPT/PDF。
---

# liuba ppt skill

用 HTML 作为源稿。按用户要求交付 HTML、PDF 或 PPTX。默认导出的 PPTX 每页嵌入一张 2× 整页图，保持 HTML 的打印版式，改内容时回到 HTML。PDF 由 Chromium 打印，文字可选，链接可点击。若用户要求在 PowerPoint 中编辑文字、表格或图形，由同一份逐页稿生成 PowerPoint 原生对象。

## 制作或修改

1. 制作新稿或重编文案时，先读 [逐页文案与版式](references/editorial-layout.md)。从听众要做的判断出发，为每页写标题、证据和版式，再连读标题检查顺序。写或改中文 PPT 文案时，默认使用当前环境可用的 $chinese-editorial-copy。单纯转换格式时沿用原稿。局部修改保留用户已确认的内容与结构。
2. 新稿从 [两页 HTML 模板](assets/starter.html) 开始，删去示例文案，按需使用其中的封面、流程框和并列卡片。按逐页稿选择表、图、对照或单一结论。用留白、版式和字重把阅读顺序讲清楚。
3. 新稿默认使用原版黑白配色（monochrome）。用户明确指定的配色和品牌色优先。演示主题明确需要特定色调时，按 [主题配色](references/themes.md) 选用替代主题，并写入 HTML 根元素的 data-theme 属性。调整现有稿的文案或只转换格式时沿用已有配色。
4. 每页用一个 data-slide 元素。打印时每页固定 1280×720 CSS px，用以下规则设纸张和分页。屏幕可有翻页、缩放和导航，打印状态显示所有页、移除缩放与导航。字体和图像使用本地文件或嵌入数据。中文字体须覆盖正文全部字形。链接可以指向网页，演示内容本身应能离线渲染。

~~~css
@page { size: 1280px 720px; margin: 0; }
@media print {
  [data-slide] { width: 1280px; height: 720px; break-after: page; }
  [data-slide]:last-child { break-after: auto; }
}
~~~

## 放映动效

模板已有定向转场、内容分层入场、进度条和可跳页的目录。按 [放映动效](references/motion.md) 选择力度，把动效留在 HTML 放映状态。打印时显示完整静态页面。

## 配图

需要生图、处理图像素材或统一配图风格时，读 [演示稿配图](references/images.md)。让图片的色调服务于已选主题。先决定图片要帮助读者看懂什么，再用该 agent 已有的生图工具或 CLI 生成，并把图像保存为本地素材。纯格式转换沿用原图。

## 导出与检查

首次运行需要 Node.js 20+。在本技能的 scripts 目录运行 npm ci，然后用 npx playwright install chromium 安装 Chromium。已有 Chrome 或 Chromium 时，导出可用 --browser 指定浏览器可执行文件，也可设置 LIUBA_CHROMIUM_EXECUTABLE。

~~~sh
node "<技能目录>/scripts/export.mjs" --input "演示稿.html" --out-dir "交付目录"
~~~

命令默认用输入文件名生成 PDF 和 PPTX。用 --format pdf 或 --format pptx 只导出一种。已有演示稿采用 .slide 等类名时用 --selector ".slide"。用 --preview-dir 指定临时目录可得到逐页 PNG。输出 PDF 与 PPTX 的页数会分别与 HTML 核对，尺寸统一为 16:9。导出错误应在 HTML 源文件中修正后重试。

逐页查看配色、图像裁切、中文换行、标识、表格和页脚。交付 HTML 时检查离线放映和导航，并随附本地素材或将其嵌入单文件。交付 PDF 时抽取文字并确认链接。交付 PPTX 时检查页序和整页图，有 PowerPoint 或兼容查看器时直接打开复核。按用户要求交付相应格式。