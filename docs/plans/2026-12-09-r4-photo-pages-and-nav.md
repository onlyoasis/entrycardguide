# R4 电子签照片专项内页、工具增强与导航菜单栏重构实施文档

- **日期**：2026-12-09
- **依据**：R4 `money-keywords` 实测结论（`money-keywords-r4-evisa-photo-2026-12-08/09-报告.md`）与 2026-12-06 Google 核心更新恢复基线
- **性质**：一期纯免费高含金量内页 + 浏览器本地工具升级 + 站点主菜单栏重构（**零广告、零联盟条、零后端上传、零 npm 浏览器依赖**）
- **约束红线**：
  1. 绝不改动 `data/seo/bing-protected-urls.json` 中 155 条保护页的 `<title>`、canonical 或索引状态；
  2. 绝不修改 `tailwind.config.js` 增加新色板、阴影、渐变或大圆角；
  3. 绝不违反 `static/_headers` 严格 CSP 与 `require-trusted-types-for 'script'`（DOM 构建只用 `document.createElement` / `textContent`，禁止 `innerHTML`）；
  4. 绝不编写未经官方核实的规格数字，不对英国 ETA / 新西兰 NZeTA 等官方禁修图国家做修图或换背景；
  5. 绝不将工作区里未跟踪的临时调研目录（`money-keywords-*`、`.playwright-mcp/`）加入 Git 提交。

---

## 一、站点菜单栏规划（Header & Footer）

### 1.1 现状问题
当前 `layouts/partials/header.html` + `config.toml` 在主导航放置了 7 个一级项（`Countries [54]`、`Decide`、`Ask`、`Global library`、`Official Links`、`MCP`、`About`）外加 Brand 与语言切换器：
- 中小屏容易拥挤折行；
- 高价值工具页 `/photo-requirements/` 与 `/entry-requirements/` 完全不在顶部菜单，仅埋在页脚；
- 当前 static 模式尚未开放注册的 `/mcp/` 占据一级导航位。

### 1.2 新菜单栏结构（桌面端 & 移动端统一精简为 5 个一级导航项）

全部下拉菜单复用现有原生 `<details data-nav-dropdown>` 零 JS 渐进增强模式（`assets/js/nav.ts` 已自动处理全部 `[data-nav-dropdown]` 的点击外部关闭、Esc 关闭与互斥展开，**无需改 `nav.ts`**）：

| 位置 | 英文 | 简体中文 | 繁体中文（sync 自动生成） | 形态与内部结构 |
|---:|---|---|---|---|
| 1 | `Countries [54] ▾` | `国家 [54] ▾` | `國家 [54] ▾` | 保留现有国家下拉 |
| 2 | `Photo Tool ▾` | `照片工具 ▾` | `照片工具 ▾` | **新增下拉菜单**：<br>• 首项（加粗）：`All forms & photo tool` / `全部国家与照片工具` → `/photo-requirements/`<br>• 分割线 + 副标题 `Popular tools` / `热门专项`<br>• `India e-Visa Photo & PDF` / `印度电子签照片与 PDF` → `/india/photo/`<br>• `Vietnam e-Visa Photo (4×6 cm)` / `越南电子签照片` → `/vietnam/photo/`<br>• `US Visa DS-160 Photo Checker` / `美国签证 DS-160 照片检测` → `/usa/photo/`<br>• `China Arrival Card Passport (<100 KB)` / `中国入境卡护照页压缩` → `/china/photo/` |
| 3 | `Tools ▾` | `工具 ▾` | `工具 ▾` | **新增下拉菜单**（整合现有全部工具/资料入口，不丢任何链接）：<br>• `Decide` / `决策工具` → `/decide/`<br>• `Ask` / `快速问答` → `/ask/`<br>• `Entry Requirements` / `护照与入境材料` → `/entry-requirements/`<br>• `Global Library` / `全球资料库` → `/library/`<br>• 分割线<br>• `MCP` / `MCP 接口` → `/mcp/` |
| 4 | `Official Links` | `官方目录` | `官方目錄` | 保留一级直达 → `/official-links/` |
| 5 | `About` | `关于` | `關於` | 保留一级直达 → `/about/` |

### 1.3 菜单栏实现细节
- **`config.toml`**：`languages.en.menu.main`、`languages.zh.menu.main`、`languages.zh-hant.menu.main` 仅保留 `official-links`（weight 75）与 `about`（weight 80），注释清楚其余入口由 `header.html` 的 `Photo Tool` / `Tools` 下拉呈现。
- **`layouts/partials/header.html`**：
  - 在 `Countries` 下拉后依次渲染 `Photo Tool` 下拉和 `Tools` 下拉，再渲染 `.Site.Menus.main`。
  - 下拉面板样式严格对齐设计系统：`bg-paper border border-rule py-1 min-w-[240px] max-w-[calc(100vw-2rem)] z-20 shadow-none`（注意移动端 375px 防横向溢出：在移动端给第二个/第三个下拉增加合适的左右对齐或 `max-w-[calc(100vw-2rem)]`，并在 375px 实测展开无溢出）。
  - 所有文案 key 同步写入 `i18n/en.yaml` 与 `i18n/zh.yaml`（`zh-hant.yaml` 由 `npm run sync:zh-hant` 生成）。
- **`layouts/partials/footer-commit.html`**：保持现有三栏紧凑布局，补充 `/mcp/` 链接不变或维持现有 9 项，确保不膨胀。

---

## 二、官方数据补齐（仅写入已核实官方规则）

### 2.1 `data/official_urls/usa.toml`
新增两个官方条目（不改 `[esta]` 与 `[meta]`）：
- `[ds160]`：
  - `url = "https://ceac.state.gov/genniv/"`
  - `name = "Official DS-160 Online Nonimmigrant Visa Application"`
  - `agency = "U.S. Department of State"`
  - `last_verified = "2026-12-09"`
  - `notes = "Official U.S. Department of State CEAC portal for DS-160 nonimmigrant visa applications. Digital photo rules are published separately on travel.state.gov."`
- `[visa_photo_specs]`：
  - `url = "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html"`
  - `name = "U.S. Visa Digital Image Requirements"`
  - `agency = "U.S. Department of State"`
  - `last_verified = "2026-12-09"`
  - `notes = "Official State Department digital photo requirements for DS-160 and DV Lottery: square 1:1 ratio, 600x600 minimum to 1200x1200 maximum pixels, JPEG, 240 KB or less, 2x2 inches (51x51 mm), head 50% to 69% of image height, plain white or off-white background."`

### 2.2 `data/photo_specs/usa.toml`
在现有 `esta` 表单后追加 `ds160` 表单（对应已核实的 `travel.state.gov` 官方数字）：
```toml
[[forms]]
form = "ds160"
label_en = "Visa (DS-160 / DV)"
label_zh = "美国签证（DS-160 / DV 抽签）"
source = "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html"
checked = "2026-12-09"

[[forms.items]]
kind = "face"
capture = "upload"
ratio_w = 1
ratio_h = 1
mm_w = 51
mm_h = 51
px_min_w = 600
px_min_h = 600
px_max_w = 1200
px_max_h = 1200
kb_max = 240
face_min = 50
face_max = 69
formats = ["jpg"]
out_w = 600
out_h = 600
note_en = "Square 2 × 2 in (51 × 51 mm) colour JPEG, 600 × 600 to 1200 × 1200 px, 240 KB or less, head 50–69% of height. Plain white or off-white background, no glasses, no shadows."
note_zh = "正方形 2 × 2 英寸（51 × 51 mm）彩色 JPEG，600 × 600 至 1200 × 1200 像素，240 KB 以内，头部占画面高度 50–69%。纯白或浅白背景，不戴眼镜，无阴影。"
```
（`_zh_hant` 由 `npm run sync:zh-hant` 自动生成；改完 `data/official_urls/usa.toml` 后必跑 `npm run gen:mcp`。）

---

## 三、浏览器照片工具核心增强（纯前端、零上传、零 npm 依赖）

### 3.1 Shortcode 作用域与多模式支持（`layouts/shortcodes/photo-tool.html`）
支持以下可选参数，**完全向后兼容** `/photo-requirements/` 的无参 `{{< photo-tool >}}`：
- `preset`：例如 `preset="vietnam-evisa-face-upload"` 或 `preset="usa-ds160-face-upload"`，默认预选该预设并只打包该预设（不展示 40+ 国下拉框，底部给一条指向 `/photo-requirements/` 的切换链接）。
- `country`：例如 `country="india"`，自动筛选该国所有 `preset=true` 的条目（如印度包含 `india-evisa-face-upload` 人像方图 + `india-evisa-passport-upload` 护照页 PDF），在工具顶部渲染**双步骤/多文件切换按钮组**（单行 tab 样式，1 点击切换，不用翻全局下拉框）。
- `mode`：`maker`（默认，裁切与压缩）或 `checker`（检测已有照片，用于 `/usa/photo/` 首屏直接承接 `us visa photo checker` 意图）。
- 工具内提供统一的 **双模式切换条**：`Check existing photo`（检测已有照片） / `Crop & resize`（裁切与压缩）。

### 3.2 纯函数算法升级（`assets/js/lib/photo-fit.ts` + 单测 `tests/photo-fit.test.mjs`）
新增 4 组纯函数（无 DOM 依赖，可直接在 Node 跑 `npm run test:ui`）：
1. **`inspectImageBytes(bytes: Uint8Array, fileName?: string)`**：
   - 通过文件头魔数识别真实格式：`jpg`（`FF D8 FF`）、`png`（`89 50 4E 47`）、`webp`（`RIFF....WEBP`）、`pdf`（`%PDF-`）、`heic`（`ftypheic`/`ftypheix`/`ftypmif1`）、`unknown`；
   - 检测后缀与真实格式不符（如 PNG 改名 `.jpg`）；
   - 检测 JPEG 是否包含 EXIF（`APP1`）、XMP/ICC 元数据段，或原始字节内是否存在 `<script` / `<?php` 等可疑文本标记（帮助排查越南 e-Visa `photo has script tag` 拒收）。
2. **`analyzePixels(rgba: Uint8ClampedArray, w: number, h: number)`**：
   - **清晰度指标**：对灰度图计算拉普拉斯方差（Laplacian variance），返回 `{ sharpness, blurry }`（当低于保守阈值时标记提示“画面偏糊，可能触发画质过低拒收”，不误杀正常照片）；
   - **背景亮度与边缘均匀度指标**（仅用于 `kind === 'face'` 的只读诊断，绝不篡改像素）：采样顶部 10% 与左右上边缘 10% 区域，计算平均亮度（0–255）和标准差，返回 `{ bgLightness, bgStd, bgOk }`，提示“背景偏暗或不够纯白/有明显阴影”。
3. **`checkExistingPhoto(preset: PhotoPreset, input)`**：
   - 直接拿用户原图的真实格式、宽高像素、宽高比、字节数对照 `preset` 规则输出逐项 `Check[]`，加上清晰的元数据和视觉风险提示（`ok` / `warn` / `fail`）。
4. **`planPrintSheet(mmW: number, mmH: number, sheetWIn = 6, sheetHIn = 4, dpi = 300)`**：
   - 计算 4×6 英寸（1800×1200 px @ 300 DPI）冲印排版网格（行数、列数、每张像素宽高与居中偏移、裁剪细线坐标），供有物理毫米尺寸（`mmW` 与 `mmH`）的人像预设导出单张 4×6 寸冲印拼图 JPG。

### 3.3 交互与输出升级（`assets/js/photo.ts` + `assets/css/main.css`）
- **原图体检模式（Checker Mode）**：
  - 选完文件后立即在本地跑 `inspectImageBytes` + `createImageBitmap` + `analyzePixels` + `checkExistingPhoto`，展示清晰的结果清单：
    - 真实格式（如 `JPEG`；若后缀造假标红提示）；
    - 像素尺寸与宽高比；
    - 文件大小（对照官方上下限）；
    - 清晰度诊断（正常 / 偏糊预警）；
    - 背景亮度与均匀度诊断（人像照：浅色均匀 / 偏暗或有杂物阴影预警）；
    - 元数据 / 脚本标签诊断（原图含 EXIF/XMP 时说明“使用下方工具重编码可自动剥离”）。
  - 提供一键按钮 **`Fix & re-encode in browser →` / `用下方工具裁切并纯净重编码 →`**，无缝带着当前已选图片切换到 `Crop & resize` 模式，无需重新选文件。
- **裁切与制作模式（Crop & Resize Mode）**：
  - 保留全部现有拖动/缩放/90°旋转/键盘微调/印度单页 PDF 封装逻辑；
  - `drawGuides` 增强：当 `faceMin`/`faceMax` 存在时，在保留发顶与下巴带的同时增加一条柔和的眼部参考虚线；
  - 输出检查清单新增一条明确提示：**`Metadata: Clean sRGB JPEG (EXIF/XMP stripped)`**（JPEG 输出时）；
  - 当 `preset.kind === 'face'` 且同时具备 `mmW`、`mmH`（如 US DS-160 51×51 mm、Vietnam 40×60 mm 等）时，在主下载按钮旁提供次级按钮 **`Download 4×6 print sheet (JPG)` / `下载 4×6 寸冲印排版（JPG）`**，本地 Canvas 300 DPI 生成带裁剪细线的 4×6 拼图。
- **隐私与合规边界不变**：零网络请求、零统计埋点、绝不修改照片色彩/背景/人脸；在工具底部说明对英国 ETA / 新西兰等禁修图国家同样仅做只读检测与尺寸裁切。

---

## 四、4 个首批专项内页 + 总页 & 国家关联更新

### 4.1 新建 4 组专项照片内页（英 + 简，繁体由 `sync:zh-hant` 自动生成）
均使用 `layout: tool`，包含 front matter `title`、`description`、`kicker`、`eyebrow`、`date: 2026-12-09`、`lastmod: 2026-12-09`、`faq`（自动生成 FAQPage JSON-LD 并进入 `/ask/` 索引）：

1. **`content/india/photo.md` + `content/india/photo.zh.md`**（`/india/photo/`）
   - 标题聚焦：`India e-Visa Photo Size & Passport PDF Tool (10 KB–1 MB / 300 KB)` / `印度电子签照片尺寸与护照 PDF 压缩工具（浏览器本地免费）`
   - 嵌入 `{{< photo-tool country="india" >}}`（双步骤切换：人像方图 JPEG + 护照页单页 PDF ≤300KB）
   - 官方规格摘要（引用 `indianvisaonline.gov.in/evisa/tvoa.html`）+ 明确说明免费 e-Arrival Card 不需要照片
   - 常见上传拒收报错对照表（PDF 超过 300 KB、非 1:1 正方形、戴眼镜/阴影、文件低于 10 KB）
   - FAQ（4–5 条）+ 链回 `/india/`、`/india/how-to-fill/`、`/photo-requirements/`
2. **`content/vietnam/photo.md` + `content/vietnam/photo.zh.md`**（`/vietnam/photo/`）
   - 标题聚焦：`Vietnam e-Visa Photo Size (4×6 cm) & Upload Error Fix Tool` / `越南电子签照片尺寸（4×6 cm）与上传报错修复工具`
   - 嵌入 `{{< photo-tool preset="vietnam-evisa-face-upload" >}}`
   - 官方规格摘要（引用 `evisa.gov.vn`）
   - **越南官网常见报错排查表**：`photo has script tag`（元数据/异常标签 → 纯净重编码）、`Image quality is too low`（过糊/过小）、`low match rate` / `match percentage`（与护照照差异过大/遮挡/反光）、`captured from another source`（翻拍屏幕/截图）
   - FAQ（4–5 条）+ 链回 `/vietnam/`、`/vietnam/evisa/`、`/vietnam/how-to-fill/`
3. **`content/usa/photo.md` + `content/usa/photo.zh.md`**（`/usa/photo/`）
   - 标题聚焦：`US Visa Photo Checker & DS-160 Tool (600×600 px, ≤240 KB)` / `美国签证 DS-160 照片检测与裁剪工具（600×600，≤240 KB）`
   - 嵌入 `{{< photo-tool preset="usa-ds160-face-upload" mode="checker" >}}`（默认进入检测模式，一键切裁剪 + 4×6 冲印拼图）
   - 官方规格摘要（引用 `travel.state.gov`）+ 明确区分 **DS-160 / DV 签证照** vs **ESTA（护照页+App 现场拍）**
   - 常见拒收排查表（>240 KB、非 1:1、低于 600×600、戴眼镜、背景阴影、头部占比不在 50–69%）
   - FAQ（4–5 条）+ 链回 `/usa/`、`/usa/esta/`、`/usa/how-to-fill/`
4. **`content/china/photo.md` + `content/china/photo.zh.md`**（`/china/photo/`）
   - 标题聚焦：`China Arrival Card Passport Photo Tool (Under 100 KB)` / `中国入境卡护照页图片压缩工具（100 KB 以内，不收 PDF）`
   - 嵌入 `{{< photo-tool preset="china-arrivalcard-passport-upload" >}}`
   - 说明中国在线入境卡（`s.nia.gov.cn`）不需要人像照、只传护照资料页 JPEG/PNG 且卡 102,400 字节上限、拒收 PDF
   - 常见问题排查表 + FAQ（4 条）+ 链回 `/china/`、`/china/arrival-card/`、`/china/how-to-fill/`

### 4.2 模板与关联页面升级
- **`layouts/_default/tool.html`**：面包屑支持二级父栏目——当 `.Parent` 存在且非首页（如 `/india/photo/`）时，输出 `Home › India › {Title}`；同步确认 `layouts/partials/head.html` 的 BreadcrumbList JSON-LD 正确。
- **`layouts/partials/photo-card.html`**：当国家存在专属照片页（`site.GetPage (printf "/%s/photo" $country)`）时，按钮链接优先指向该国专属页（例如 `/india/photo/`），否则保持原 `/photo-requirements/#photo-{id}`。
- **`content/photo-requirements.md` + `.zh.md`**：在工具上方增加紧凑的「热门国家专属照片工具」快捷入口条，直链 `/india/photo/`、`/vietnam/photo/`、`/usa/photo/`、`/china/photo/`。
- **4 个国家枢纽页（`india`/`vietnam`/`usa`/`china` 的 `_index.md` 与 `_index.zh.md`）**：在 `## Start here` / `## 从这里开始` 末尾追加一条指向 `/{country}/photo/` 的条目（**绝不修改它们的 front matter `title` 或 `data/seo/titles.toml`**，以免触发 Bing 155 保护门禁）。

---

## 五、交付与全量验收清单

Codex 执行完成后必须在仓库根目录跑通以下全部命令（全部退出码 0）：
1. `npm run sync:zh-hant`（生成全部繁体派生文件：`photo.zh-hant.md`、`i18n/zh-hant.yaml`、`data/photo_specs/usa.toml` 与 `data/official_urls/usa.toml` 的 `*_zh_hant` 字段）
2. `npm run gen:mcp`（刷新 `functions/_mcp/snapshot.js`）
3. `npm run check:zh-hant`
4. `npm run check:mcp`
5. `npm run test:ui`（含 `tests/photo-fit.test.mjs` 新增的全部纯函数单测）
6. `npm run build:prod`
7. `npm run check:seo`（含 `check-seo-output.mjs` 与 `check-bing-protection.mjs` 155/155 零退化）
8. `npm run check:release`
9. `npm run check:data-boundary`
10. `npm run test:mcp`

完成后交由主控独立复验（代码审查 + 本地构建 + 本地浏览器实测 375px/1280px 菜单栏展开与 4 个照片页 Checker/Maker/4×6 冲印/印度 PDF 功能）无误后提交、推送 `main` 并核对 Cloudflare Pages 生产上线回读。
