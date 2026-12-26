# 入境卡填写指南编辑与核验方案（2026-12-26 公开版）

商业授权与纠错统一联系 corrections@entrycardguide.com。内部邮件配置和收发测试记录不公开。下文为采集目标，实际核验范围以各页署名栏、图注及来源为准。遇人机验证、登录或证件要求即停止，仅引用免验证官方材料。

## 第二部分：Top 8 英文 `how-to-fill` 页第一手实测截图、官方报错原句与具名署名 E-E-A-T 升级清单

### 2.1 战略定位与 Bing 保护池总表（8/8 全部受保护）

2026-12-06 核心更新排查证实：Google 英文头部 `Official Website` 词已被 `.gov` + AI Overview + 航司/OTA 占据，但**跌前贡献全站 64.6% Google 点击的 `how-to-fill` 英文实操页**瞄准的是目前由 Reddit/Quora 占据的字段报错词与填表细节词。本次锁定跌前 Google 流量最高的 8 张核心英文填写页进行第一手 E-E-A-T 深化。

> **数据结构勘误注记**：本仓库中，校验器规则存放在 `data/rules/<country>.json`（而非 `.toml`），字段展示卡与错误解码器 `[[errors]]` 存放在 `data/fields/<country>.toml`，官方网址与 `[meta]` 存放在 `data/official_urls/<country>.toml`。下文清单均按仓库真实路径精确标注。

| # | 目标英文页 URL | `bing-protected-urls.json` 状态 | 锁定不可改动的精确 `<title>`（门禁强制比对） | `<title>` 真实来源 | 同国 `/zh/` & `/zh-hant/` 保护状态 | 当前规则/内容核对日期与关键缺口 |
|---|---|---|---|---|---|---|
| 1 | `/uk/how-to-fill/` | **PROTECTED** (`bing_baseline_2026-11-23`) | `UK ETA Home Address: Address Line 1 Examples and Errors` | `data/seo/titles.toml` (`["uk/how-to-fill"]`) | `zh` 未保护 / `zh-hant` 未保护 | `rules` 2026-10-15；`fields/uk.toml` **缺 `[[errors]]` 解码器**；正文明确注明未实访在线地址页 |
| 2 | `/singapore/how-to-fill/` | **PROTECTED** (`bing_baseline_2026-11-23`) | `How to Fill the Singapore Arrival Card (SGAC): Name, Dates, Last Port` | `data/seo/titles.toml` (`["singapore/how-to-fill"]`) | `zh` **PROTECTED** / `zh-hant` **PROTECTED（唯一 Google 幸存页）** | `rules` 2026-10-15；`fields/singapore.toml` **0 条 `[[errors]]`**（曾因未核实全部删空）；页内无嵌入式校验器 |
| 3 | `/india/how-to-fill/` | **PROTECTED** (`bing_baseline_2026-11-23`) | `India e-Arrival Card: All 15 Fields, Phone Code, India Address` | `data/seo/titles.toml` (`["india/how-to-fill"]`) | `zh` **PROTECTED** / `zh-hant` 未保护 | `rules` 2026-10-15；`fields/india.toml` **缺 `[[errors]]` 解码器**；`how-to-fill.md` **缺 `faq` 前置字段**；官方原句 `"Please provide ISD Code"` 仅记在 `official_urls` 注释里未上页面 |
| 4 | `/china/how-to-fill/` | **PROTECTED** (`bing_baseline_2026-11-23`) | `How to Fill the China Arrival Card (2026): Upload, Dates and Entity Contact` | **`content/china/how-to-fill.md` front matter `title`**（`titles.toml` 无英文覆写，**改正文严禁碰 front matter `title`!**） | `zh` **PROTECTED** / `zh-hant` 未保护 | `rules` 2026-09-05（8 国中最旧）；已有 6 条 `[[errors]]`；缺 5 步界面实图与“不勾选邀请方”折叠状态图示 |
| 5 | `/thailand/how-to-fill/` | **PROTECTED** (`bing_baseline_2026-11-23`) | `How to Fill the Thailand Arrival Card (TDAC): Every Field (2026)` | `data/seo/titles.toml` (`["thailand/how-to-fill"]`) | `zh` **PROTECTED** / `zh-hant` 未保护 | `rules` 2026-10-15（v2026.09.00）；已有 5 条 `[[errors]]`；表单受 Cloudflare 人机验证保护，缺官方手册/公开界面标注图与 FAQ front matter |
| 6 | `/indonesia/how-to-fill/` | **PROTECTED** (`bing_baseline_2026-11-23`) | `Indonesia e-CD Customs Declaration: How to Fill Every Field` | `data/seo/titles.toml` (`["indonesia/how-to-fill"]`) | `zh` **PROTECTED** / `zh-hant` 未保护 | `rules` 2026-10-15；已有 5 条 `[[errors]]`（含未核对原句），官方原句 `"Name of Hotel is required"` 未进 `[[errors]]`；正文仍写“最多 8 名家庭成员 / 邮箱上限 80”（与 10-22 核查记录存疑，须实测核定）；无 `faq` front matter |
| 7 | `/malaysia/how-to-fill/` | **PROTECTED** (`bing_baseline_2026-11-23`) | `How to Fill the Malaysia Arrival Card (MDAC): Field Guide (2026)` | `data/seo/titles.toml` (`["malaysia/how-to-fill"]`) | `zh` **PROTECTED** / `zh-hant` **PROTECTED** | `rules` 2026-10-15；已有 9 条 `[[errors]]`；官方高搜原句 `"Please key-in alphanumeric only"`、地址栏禁用粘贴、`NA/N/A/NULL/NIL` 拦截弹窗未全部单独成条 |
| 8 | `/vietnam/how-to-fill/` | **PROTECTED** (`bing_baseline_2026-11-23`) | `How to Fill the Vietnam E-Visa Application Form (2026)` | **`content/vietnam/how-to-fill.md` front matter `title`**（`titles.toml` 无英文覆写，**改正文严禁碰 front matter `title`!**） | `zh` **PROTECTED** / `zh-hant` 未保护 | `rules` 2026-10-15；`fields/vietnam.toml` 7 条 `[[errors]]` 多为意译摘要而非官方原句，而 `official_urls/vietnam.toml` 已摘出 `"Only Latin characters allowed, no special characters"` 与 `"Email wrong format"`；且正文仍保留已存疑的“锁定口岸/只写 Hotel 被退”旧说法待实测清理 |

**全 8 页共同硬约束**：
- **绝不改动**：`<title>`、`url`/文件路径、`<link rel="canonical">`、`noindex` 标记（保持 `index,follow`）、三语 `sitemap.xml` 纳入状态。
- **可以强化**：正文段落、脱敏界面标注截图、快速答复表、字段卡与 `[[errors]]` 错误解码器、`faq` 前置元数据（自动生成 `FAQPage` JSON-LD，且 `layouts/_default/how-to-fill.html` 已自动渲染正文中未包含的 FAQ）、具名作者/核验卡片、`Article` JSON-LD `author`/`reviewedBy`。

---

### 2.2 统一截图采集、脱敏、合规与性能规范

1. **零真实 PII 合成示例表（8 国统一使用，严禁出现任何真人的护照、电话、住址或邮箱）**：
   - 合成姓名：`ALEX MORGAN` / `WEI MING TAN` / `JANE SMITH JONES`（测试连字符/单名场景）
   - 合成护照号：`EX0000001`（或 `A12345678`，并在图中标注 `SAMPLE ONLY`）
   - 合成邮箱：`traveler@example.com`（RFC 2606 保留域）
   - 合成电话：区号 `1` / 号码 `4155550100`（RFC / NANP 影视保留号段 `555-01xx`）
   - 合成住址：`12 Example Road, Flat 4, Ottawa, Ontario, Canada` 或当地虚构酒店名 `Sample Harbour Hotel, 10 Example Street`
   - **绝不点击最终提交（Submit / Pay）按钮**：所有截图在填表页前端校验触发后即止，保留政府站点域名地址栏或明确注明官方页面标题，绝不向任何政府系统写入假数据。
2. **反爬/人机验证红线**：
   - 遇到 Cloudflare Turnstile / CAPTCHA 拦截的官方表单（如泰国 TDAC 表单主屏、越南 Pre-Arrival），**严禁任何脚本绕过或自动过码**；由运营者本人在常规浏览器正常访问公开表单页截图，或引用官方公开用户手册截图并标注出处；未亲自看到的字段状态如实标明边界。
3. **视觉设计系统与图片体积预算**：
   - **存放路径**：`static/images/how-to-fill/<country>/<step-slug>.webp`（同源路径满足 `static/_headers` 的 `img-src 'self'` CSP，无需新增第三方图床；如需 AVIF 双源，配套 `.avif` 并以 `<picture>` 降级至 `.webp`）。
   - **尺寸与体积预算**：
     - 桌面端表单局部裁切图：宽度 `960–1200 px`，WebP（q=80–82）目标 **25–50 KB/张**（单张硬上限 **75 KB**）；
     - 移动端 App/表单裁切图：宽度 `600–750 px`，WebP 目标 **20–40 KB/张**；
     - **单页总新增图片预算 ≤ 160 KB**（每页 2–3 张高信息密度局部标注图，不贴整屏空白长图）；
     - 必须写齐显式 `width`、`height`、`alt`、`loading="lazy"`、`decoding="async"` 与 `<figcaption>`（含官方页面来源与采集日期），确保 **CLS = 0**。
   - **标注视觉规范（严格遵守 `tailwind.config.js` 反诈设计系统）**：
     - 仅使用站内调色板：`#0F7356`（`verified` 绿色框/编号标注正确区域）、`#B33A1E`（`scam` 红色框标注触发报错位置）、`#111111`（`ink` 标注文字）、`#FAF8F4`（`paper` 标签底色）、`#D9D4C9`（`rule` 1px 细边框）；
     - **禁用**阴影（`box-shadow`）、渐变、蓝色/紫色高亮、大圆角（`rounded-xl`/`rounded-full`）。
   - **推荐封装 Shortcode**：新增 `layouts/shortcodes/annotated-figure.html`，统一输出 `<figure class="my-6 border border-rule bg-paper">` + `<picture>`（AVIF/WebP）+ `<figcaption>`（说明 + 官方域名 + `Captured YYYY-MM-DD, synthetic sample`），保证三语一致与 `check:seo` 本地路径全校验。

---

### 2.3 Top 8 英文 `how-to-fill` 页逐页升级清单

#### 1. United Kingdom — `/uk/how-to-fill/`（跌前 Google #1：`77 点 / 3,823 展 @4.5`）

- **Bing 保护边界**：**PROTECTED**，锁死 `<title>`: `UK ETA Home Address: Address Line 1 Examples and Errors`（`titles.toml`）。
- **① 第一手脱敏界面截图采集清单（3 张，总预算 ≤ 135 KB）**：
  1. `uk-eta-route-choice.webp`（≤ 40 KB）：官方网页入口 `apply-for-an-eta.homeoffice.gov.uk` 起始页与 GOV.UK `gov.uk/eta/apply` 对比裁切，标出官方 `.gov.uk` 域与“App 故障时可改用网页申请”入口。
  2. `uk-eta-dob-boxes.webp`（≤ 40 KB）：在线表单出生日期页，标注 GOV.UK 三格顺序 **Day / Month / Year**（非美式 Month-Day-Year）及红框示例 `Date of birth must be in the past` 触发位置。
  3. `uk-eta-home-address-screen.webp`（≤ 55 KB，**最高优先级，人工在浏览器实访地址步采集**）：真实呈现 `"Provide the address where you live most of the time"` 页面上的 Address line 1 / Address line 2 / Town or city / Country / Postcode 控件与必填红字状态，填入合成加拿大地址 `12 Example Road` / `Flat 4` / `Ottawa` / `Canada`（零真实 PII）。
- **② 高频报错原句与字段排障直答补强清单（补齐 `data/fields/uk.toml` 空白的 `[[errors]]` + 新增页面 `faq`）**：

| 目标搜索痛点（Reddit/Quora 高频词） | 报错原句 / 症状 | 出处状态 | 落位位置与补强内容 |
|---|---|---|---|
| `uk eta enter address line 1 error` | `"Enter address line 1"` | **待实测核对**（在网页/App 地址步空提交与纯空格提交实测截录准确原句与前端规则） | `data/fields/uk.toml` `[[errors]]` + 正文 `#address-errors`（区分空值、自动填充错位到 Line 2、无门牌农村地址怎么填） |
| `uk eta date of birth error` | `"Date of birth must be in the past"` | **已有官方出处**（`official_urls/uk.toml` `[form_checks]` 2026-10-15 从 `apply-for-an-eta.homeoffice.gov.uk/form` 读取） | `data/fields/uk.toml` `[[errors]]` + 提醒 Day/Month 互换报错 |
| `uk eta enter a real email address` | `"Enter a real email address"` | **已有官方出处**（`official_urls/uk.toml` `[form_checks]` 2026-10-15 实读） | `data/fields/uk.toml` `[[errors]]`（指出尾随空格、缺域后缀、被自动填充塞入逗号） |
| `uk eta no postal code` / `uk eta address line 1 punctuation` | 无邮编国家/地址标点字符限制 | **待实测核对**（实测网页版 postcode 是否可留空及是否拒收 `#`/`/`/重音符） | `content/uk/how-to-fill.md` `faq` 前置字段（当前 `uk/how-to-fill.md` **无 `faq` 数组**，补 5–6 条高意图问答，自动出 `FAQPage` JSON-LD） |
| `uk eta app chip scan failed` / `uk eta stuck on address` | App 扫描芯片/地址页卡死无法继续 | **已有官方出处**（`gov.uk/guidance/using-the-uk-eta-app` 明确允许改走网页 `apply-for-an-eta.homeoffice.gov.uk` 或联系 `ukvi-eta-support-webchat.homeoffice.gov.uk`） | 正文 `#official-options` + FAQ 直答（强调未付 £20 前切换网页不产生双扣费，但草稿不互通） |

---

#### 2. Singapore — `/singapore/how-to-fill/`（跌前 Google 主力 + `/zh-hant/` 为全站唯一 Google 幸存页）

- **Bing 保护边界**：**PROTECTED**（EN + ZH + ZH-HANT 三语全保护！），锁死 EN `<title>`: `How to Fill the Singapore Arrival Card (SGAC): Name, Dates, Last Port`。
- **① 第一手脱敏界面截图采集清单（3 张，总预算 ≤ 135 KB）**：
  1. `sg-sgac-foreign-visitor-entry.webp`（≤ 40 KB）：`eservices.ica.gov.sg/sgarrivalcard/` 入口页，绿框标出 `Foreign Visitor / In-Principle Approval Holder` 与语言切换下拉（说明选简体中文后资料仍须填英文），并标出旧版/Enhanced 版只填一次提示。
  2. `sg-sgac-fullname-phone.webp`（≤ 50 KB）：Foreign Visitor 表单个人页，红绿对比标注 `Full Name (In Passport)` 下方的 **Given Name followed by Surname** 提示（填入合成值 `WEI MING TAN`），以及 `Country Code` 可搜索下拉（`+86`）与 `Mobile Number` 纯数字框。
  3. `sg-sgac-place-of-residence-and-flight.webp`（≤ 45 KB）：行程与居住地页，标注 `Place of Residence`（常住国/州/市搜索下拉，**非新加坡酒店**）、`Last City/Port of Embarkation`（直飞新加坡前最后登机点）与航班号拆分（下拉选航司 `SQ` + 纯数字框 `32`）。
- **② 高频报错原句与字段排障直答补强清单（补齐 `data/fields/singapore.toml` 空白的 `[[errors]]`）**：

| 目标搜索痛点（Reddit/Quora 高频词） | 报错原句 / 症状 | 出处状态 | 落位位置与补强内容 |
|---|---|---|---|
| `sg arrival card full name invalid characters` / `surname first or given name first` | 姓名框正则 `^[A-Za-z][A-Za-z' /.()\-@,]*$`（66 字符，必须字母开头）触发的官方报错提示 | **正则已有官方出处**（`official_urls/singapore.toml` `[sgac_enhanced]` 2026-10-15 实读）；**确切报错原句待实测核对**（在 `eservices.ica.gov.sg/arrivalcard/sgac` `assets/i18n/en.json` 核实原句） | `data/fields/singapore.toml` `[[errors]]` + 正文 `#passport-name` |
| `sgac flight number invalid` | 航班号框误填 `SQ32`（含字母）而非下拉选 `SQ` + 数字框填 `32` | **规则已有官方出处**（`rules/singapore.json` `^[0-9]+$`）；**确切报错原句待实测核对** | `data/fields/singapore.toml` `[[errors]]` + 新增 FAQ |
| `sgac arrival date greyed out` / `3 days including arrival day` | 抵达日期不在新加坡时间 `今天..今天+2`（如 6 月 30 日抵达最早 6 月 28 日填） | **窗口规则已有官方出处**（`ica.gov.sg` 与 `ask.gov.sg/ica`）；**日期越界提示原句待实测核对** | `data/fields/singapore.toml` `[[errors]]` + `#submission-window` |
| `sgac update cannot edit name passport date` | Update SGAC 锁定 6 个字段（Date of Arrival、Full Name、Passport Number、Date of Passport Expiry、Date of Birth、Nationality/Citizenship） | **已有官方出处**（`official_urls/singapore.toml` 2026-11-06 从 `assets/i18n/en.json` 实读原句） | `data/fields/singapore.toml` `[[errors]]` + 保留既有 FAQ 并加粗 6 个锁定字段列表 |
| `sg arrival card confirmation email not received` / `DE number missing` | `"Please check your junk or spam folder if you cannot find the email."` + DE number 找回 | **已有官方出处**（`official_urls/singapore.toml` 2026-11-06 实读） | `data/fields/singapore.toml` `[[errors]]` + `#confirmation` |

---

#### 3. India — `/india/how-to-fill/`（跌前 Google #2 英文页：`28 点`；国家目录 `33 点 / 1,346 展`）

- **Bing 保护边界**：**PROTECTED**（EN + ZH 均保护），锁死 EN `<title>`: `India e-Arrival Card: All 15 Fields, Phone Code, India Address`。
- **① 第一手脱敏界面截图采集清单（3 张，总预算 ≤ 140 KB）**：
  1. `india-earrival-isd-phone.webp`（≤ 45 KB，**核心高搜截图**）：`indianvisaonline.gov.in/earrival/` 联系方式区，红绿框突出单独的 **ISD Code** 输入框（`placeholder="Enter ISD Code"`，纯数字最多 4 位，如 `1`/`44`/`86`，**不要填 `+`**）与右侧 `Mobile Number`（5–15 位纯数字）+ 独立紧急联系人 ISD 框。
  2. `india-earrival-address-state-district.webp`（≤ 50 KB）：印度地址区，标注 `Address in India`（最多 500 字符，允许符号 `- # @ : ( ) / . , & _`）、`State/UT` 下拉与联动 `District` 下拉（标注“District 名称常与城市名不同”，如 New Delhi / Mumbai Suburban）。
  3. `india-earrival-date-and-fields-overview.webp`（≤ 45 KB）：表单上半屏，展示现行网页表单实际字段列表（用绿框直观证明 2026 年现行网页确实**没有单独的 Flight No. 或 Visa/OCI No. 输入框**，消除旅客把使馆通知和网页界面对不上的困惑）与 `DD/MM/YYYY` 日历窗口（`today..+4` 天）。
- **② 高频报错原句与字段排障直答补强清单（补齐 `data/fields/india.toml` 空白的 `[[errors]]` + 补齐 `content/india/how-to-fill.md` 空白的 `faq`）**：

| 目标搜索痛点（Reddit/Quora 高频词） | 报错原句 / 症状 | 出处状态 | 落位位置与补强内容 |
|---|---|---|---|
| `what is isd code for india e arrival card` | `"Please provide ISD Code"` / `placeholder="Enter ISD Code"`（纯数字 ≤4 位，无 `+`） | **已有官方出处**（`official_urls/india.toml` `[earrival]` 2026-11-06 从 `assets/index-DBv8aLuY.js` 实读原句） | `data/fields/india.toml` `[[errors]]` + `content/india/how-to-fill.md` 新增顶部 **Quick Answers** 与 `faq`（附 ITU E.164 常见国码速查：US/CA `1`、UK `44`、SG `65`、CN `86`、IN `91`） |
| `india e arrival card mobile number invalid` | `"Mobile number must be 5 to 15 digits."` / `"Emergency contact number must be 5 to 15 digits."` | **已有官方出处**（`data/rules/india.json` 2026-10-15 从 `assets/index-DBv8aLuY.js` 实读） | `data/fields/india.toml` `[[errors]]`（指出误把区号或 `+`/空格打进号码框） |
| `india e arrival card passport number error` | `"Passport number must be alphanumeric with 6 to 15 characters"` | **已有官方出处**（`data/rules/india.json` 2026-10-15 实读） | `data/fields/india.toml` `[[errors]]` |
| `india e arrival card no flight number field` / `where to enter evisa oci number` | 网页上找不到航班号或 e-Visa/OCI 号输入框 | **已有官方出处**（`official_urls/india.toml` 2026-10-15 & 11-06 两次浏览器复核证实网页版无此两栏，而使馆公告仍提醒携带备查） | `content/india/how-to-fill.md` `faq` + 正文 Section 1/2 直观对照表 |
| `india e arrival card vs air suvidha 2.0` | 旅客混淆免费的 e-Arrival Card（移民局）与 Air Suvidha 2.0（卫生部/民航部健康申报） | **已有官方出处**（`official_urls/india.toml` `[air_suvidha_faq]` Q37 2026-11-18 实读） | `content/india/how-to-fill.md` `faq` + 互链 `/india/air-suvidha/` |
| `india e arrival card date of arrival disabled` | 日历仅开放服务器返回窗口（核对时今天至 +4 天） | **规则已有官方出处**（`/arrivalcard/dcard/arrival/dates`）；**越界提示原句待实测核对** | `data/fields/india.toml` `[[errors]]` + `faq` |

---

#### 4. China — `/china/how-to-fill/`（跌前 Google #3 国家目录：`23 点 / 3,103 展`，跌后仍有 1 点/43 展 @3.1）

- **Bing 保护边界**：**PROTECTED**（EN + ZH 均保护），锁死 EN `<title>`: `How to Fill the China Arrival Card (2026): Upload, Dates and Entity Contact`（**来自 front matter `title`，编辑 `content/china/how-to-fill.md` 绝不改动 `title` 行！**）。
- **① 第一手脱敏界面截图采集清单（3 张，总预算 ≤ 145 KB）**：
  1. `china-nia-step1-passport-upload.webp`（≤ 45 KB）：`s.nia.gov.cn/ArrivalCardFillingPC/` Step 1 证件上传页，标注仅支持 **JPG/PNG**（非 PDF）、前端先压缩再校验 **100 KB（102,400 字节）** 及示例示意图位置。
  2. `china-nia-step4-inviter-toggle.webp`（≤ 55 KB，**最高搜痛点截图**）：Step 4 行程页 `Do you have any inviting entities or inviters in China?` 开关展开前后对比图——标明选 **No**（普通自由行/自订酒店）时 `Entity Name` 与 `Entity Contact Information` 自动隐藏；选 **Yes** 时展开的两套字段与 `12 位纯数字` 电话限制。
  3. `china-nia-step3-phone-and-step4-address.webp`（≤ 45 KB）：Step 3 `Contact Number`（保留 `+` 和数字，≤30 字符，自动剔除空格/横杠）与 Step 4 行政区划联动下拉 + 100 字节详细地址框，直连说明“先选 `Date of Entry` 与 `City of Entry` 再填依赖项”。
- **② 高频报错原句与字段排障直答补强清单（刷新 2026-09-05 最旧核对基线 + 补强 Reddit 高频问答）**：

| 目标搜索痛点（Reddit/Quora 高频词） | 报错原句 / 症状 | 出处状态 | 落位位置与补强内容 |
|---|---|---|---|
| `china arrival card file size cannot exceed 100kb` | `"File size cannot exceed 100kb"` & `"Only JPG and PNG image formats are allowed"` | **已有官方出处**（`fields/china.toml` `[[errors]]` 2026-09-05 从 `js/app.bc4b0fcf.js` 实读；**2026-12 须复核线上 bundle 版本是否变更**） | 保留 `[[errors]]`，在正文 Step 1 补充“原图过大/分辨率太高导致前端压缩后仍超 102,400 字节”时的本地降分辨率操作建议（可联动站内零上传图片工具或手机截图） |
| `china arrival card entity contact information tourist` | 自由行游客误把酒店当 Inviting Entity 或在 `Entity Contact Information` 里输入地址/邮箱/`+86` | **已有官方出处**（`official_urls/china.toml` 2026-11-06 复读 bundle 原标签） | 现有 `#inviter-cases` 表格保留并配套截图 `china-nia-step4-inviter-toggle.webp` |
| `china arrival card please select date of entry first` | `"Please select 'Date of Entry' first"` / `"Please select 'City of Entry' first"` | **已有官方出处**（`fields/china.toml` `[[errors]]`） | 在 Step 4 加粗级联选择顺序说明 |
| `china arrival card email format invalid` / `receipt not received` | `"The email format is invalid"`；提交后回执页 `Download to Local` vs `Send to Email` | **报错与按钮原句已有官方出处**（2026-09-05 / 11-06 bundle 实读）；**邮件实际送达率待实测/标注未提交** | 在 `faq` 新增“如何保存回执二维码、漏存怎么在口岸自助机补打”直答 |
| `china arrival card passport ocr failed` | 护照拍照识别失败 / 识别出错误姓名或护照号 | **待实测核对**（核实最新前端 OCR 失败弹窗原句与是否允许手工覆写） | 复核新版 `app.*.js` 后写入 `data/fields/china.toml` `[[errors]]` |

---

#### 5. Thailand — `/thailand/how-to-fill/`（跌前 Google 主力国家之一，表单最成熟）

- **Bing 保护边界**：**PROTECTED**（EN + ZH 均保护），锁死 EN `<title>`: `How to Fill the Thailand Arrival Card (TDAC): Every Field (2026)`。
- **反爬红线提醒**：`tdac.immigration.go.th/arrival-card/` 入口受 Cloudflare 人机验证保护，采集截图须由人工在常规浏览器通过验证后截取空表/合成值界面，**绝不编写脚本绕过**，也绝不点击最终提交。
- **① 第一手脱敏界面截图采集清单（3 张，总预算 ≤ 140 KB）**：
  1. `th-tdac-step1-name-dob-phone.webp`（≤ 50 KB）：Personal Information 页，标注 `Family Name`（无姓氏填 `-`，连字符换空格）、`First Name`、`Middle Name`（选填）、三栏倒序 `Date of Birth (yyyy / mm / dd)` 以及 `Country/Territory of Residence` 自动带出电话 `Code` + `Phone No.`（纯数字无 `+`）。
  2. `th-tdac-step2-trip-window.webp`（≤ 45 KB）：Trip & Accommodation 页，标注 `Arrival Date (yyyy/mm/dd)` 仅开放今天至 +3 天、`Flight No./Vehicle No.`（≤20 字符，允许空格）与 `Mode of Travel` / `Purpose of Travel` 级联。
  3. `th-tdac-update-card-entry.webp`（≤ 45 KB）：`tdac.immigration.go.th` 首页 **Arrival Card** vs **Update Arrival Card** 入口及官方手册流程图，标明 4 个不可修改锁定字段（Full Name / Passport No. / Nationality / DOB）需重新提交以最新为准。
- **② 高频报错原句与字段排障直答补强清单（补齐 `content/thailand/how-to-fill.md` 空白的 `faq` 前置元数据）**：

| 目标搜索痛点（Reddit/Quora 高频词） | 报错原句 / 症状 | 出处状态 | 落位位置与补强内容 |
|---|---|---|---|
| `tdac invalid format error` | `"Invalid format."` & `"This field is required."` | **已有官方出处**（`official_urls/thailand.toml` v2026.09.00 实读） | 保留 `[[errors]]`；正文补一张“6 大高频触发 `Invalid format.` 的隐蔽字符对照表”（姓氏连字符 `-`、重音字母 `é`/`ü`、护照号空格、电话 `+` 号、邮箱空格、抵达日超 3 天） |
| `tdac http failure response 429 ok` / `0 unknown error` | `"Http failure response … 429 OK"` / `"Http failure response … 0 Unknown Error"` | **已有官方出处**（`tdac.immigration.go.th/manual/en/faq.html` 2026-10-15 实读） | 保留 `[[errors]]` 并提升为 `content/thailand/how-to-fill.md` `faq` 前置条目，抢占 Google 报错词直答 |
| `tdac no family name` / `hyphen in surname` | 护照单名无姓氏填 `-`；双姓 `SMITH-JONES` 改 `SMITH JONES` | **已有官方出处**（`en.json` `Enter '-' if none` & 正则 `^([A-Za-z ]+|-)$`） | 新增 `faq` 前置字段（当前 `thailand/how-to-fill.md` **缺失 `faq` 数组**，补 6 条高意图问答！） |
| `tdac country of residence resets phone` | 修改 `Country/Territory of Residence` 后自动清空 `City`、`Code` 与 `Phone No.` | **已有官方出处**（`official_urls/thailand.toml` 2026-10-15 从表单脚本实读） | 写入 Step 1 截图说明与 `faq` |
| `tdac dropdown not loading` / `3 characters to search` | 下拉框需键入至少 3 个字母才会触发搜索筛选（官方手册明确说明） | **已有官方出处**（`tdac.immigration.go.th/manual/en/index.html`） | 补入 `data/fields/thailand.toml` 故障排查条目与 `faq` |

---

#### 6. Indonesia — `/indonesia/how-to-fill/`（跌前 Google 主力国家之一，规则易变、切口好）

- **Bing 保护边界**：**PROTECTED**（EN + ZH 均保护），锁死 EN `<title>`: `Indonesia e-CD Customs Declaration: How to Fill Every Field`。
- **事实核验先行项（本轮读档发现的 2 处历史不一致，采集截图时一并实测钉死）**：
  1. `content/indonesia/how-to-fill.md:77` 仍写 `Max 8 family members per form`、`Email: Max 80 characters`，而项目变更日志 2026-10-22 曾提及未合并工作树核查为“团体上限 10 人、邮箱无 80 上限”；**必须本次在浏览器实访 `allindonesia.imigrasi.go.id` 实测确认现行上限**。
  2. `content/indonesia/how-to-fill.md:142-155` 的 5 条 `[[errors]]` 尚未全部标注是否为 All Indonesia 新版原句（其中 `"Name of Hotel is required"` 已在 `fields/indonesia.toml` 字段卡证实为原句，却没进 `[[errors]]`！）。
- **① 第一手脱敏界面截图采集清单（3 张，总预算 ≤ 140 KB）**：
  1. `id-allindonesia-transport-port.webp`（≤ 45 KB）：Step 3 `Mode of Transport`（仅 **Air / Udara** 与 **Sea / Laut**）与 `Port of Entry` 搜索下拉，红框标注“陆路口岸 PLBN 不在此表，走 `ecd.beacukai.go.id`”。
  2. `id-allindonesia-hotel-autocomplete.webp`（≤ 50 KB，**最高痛点截图**）：`Type of Accommodation` 选 **Hotel** 后，演示输入 ≥4 字符必须点选下拉结果（否则报 `"Name of Hotel is required"`），以及未收录酒店选项与 Residential 选 Province/City 后自动大写过滤逗号/斜杠（`JL. SUNSET ROAD NO. 89 KUTA`）。
  3. `id-allindonesia-arrival-date-window.webp`（≤ 45 KB）：Step 2 `Arrival Date` 日历（显示仅开放 `昨天 / 今天 / 明天 / 后天`，即最早抵达前 2 天，按口岸当地日历日 `WIB/WITA/WIT`，不强制换算雅加达时间）。
- **② 高频报错原句与字段排障直答补强清单（清洗伪原句 + 补齐 `content/indonesia/how-to-fill.md` 空白 `faq`）**：

| 目标搜索痛点（Reddit/Quora 高频词） | 报错原句 / 症状 | 出处状态 | 落位位置与补强内容 |
|---|---|---|---|
| `all indonesia name of hotel is required` | `"Name of Hotel is required"` | **已有官方出处**（`fields/indonesia.toml` 2026-10-15 实读） | **立即补入** `data/fields/indonesia.toml` `[[errors]]` + 新增 `faq` |
| `all indonesia address comma slash disappears` | 地址框自动删除 `,` `/` `#` 括号并转大写（`RT 02/RW 05` 会粘连成 `RT 02RW 05`） | **已有官方出处**（`fields/indonesia.toml` 2026-10-15 实读） | 写入 `faq` 与截图标注 |
| `all indonesia arrival date bali vs jakarta time` | 巴厘岛（WITA）午夜后抵达是否换算 WIB，及为何 3 天前日期灰掉（现行窗口为今天起 +2 天） | **已有官方出处**（`bengkalis.imigrasi.go.id` 教程 2026-11-21 实读） | 写入 `faq`（解释为何旧攻略写 3 天而新版日历只开 2 天） |
| `all indonesia land border plbn` | 陆路口岸（如东帝汶/砂拉越陆路）在 All Indonesia 下拉找不到口岸 | **已有官方出处**（`beacukai.go.id/selamat-datang` & `ecd.beacukai.go.id` 2026-11-21 实读） | 写入 `faq` 与 `[[errors]]` |
| 现有 5 条 `[[errors]]` 核真（`"Invalid passport number"` 等）+ 团体上限（8 vs 10）/ 邮箱上限 | 核对 All Indonesia 现行前端真实弹窗/红字原句与家庭人数上限 | **待实测核对**（在正常浏览器实测 `allindonesia.imigrasi.go.id`） | 用实测原句替换旧版 e-CD 意译错误码，确保 100% 与现行界面一致 |

---

#### 7. Malaysia — `/malaysia/how-to-fill/`（规则最严密、官方弹窗原句最全）

- **Bing 保护边界**：**PROTECTED**（EN + ZH + ZH-HANT 三语全保护！），锁死 EN `<title>`: `How to Fill the Malaysia Arrival Card (MDAC): Field Guide (2026)`。
- **① 第一手脱敏界面截图采集清单（3 张，总预算 ≤ 140 KB）**：
  1. `my-mdac-address-alphanumeric.webp`（≤ 50 KB，**最高搜痛点截图**）：`imigresen-online.imi.gov.my/mdac/main?registerMain` 底部 `Address (In Malaysia)` 区块，红框突出页面原提示 **`Please key-in alphanumeric only`**、禁用粘贴（paste disabled）、第一行至少 3 个词规则，以及 16 个 State/WP 下拉与 5 位 Postcode。
  2. `my-mdac-email-phone-calendar.webp`（≤ 45 KB）：Personal Information 区块，标注 `Date of Birth` / `Date of Arrival` 只读日历（`DD/MM/YYYY`，抵达日仅 `今天..+2` 天）、`Email Address` 拒收 `+` 别名、以及 `Country / Region Code` 下拉 `( 86 ) CHINA` + `Mobile No.` 纯数字框。
  3. `my-mdac-check-registration-pin.webp`（≤ 45 KB）：`Check Registration` 与 `Forgot your PIN?` 页面截图，标明需要 `Passport No.` + `Nationality` + 邮件里的 8 位 `PIN` + 滑块拼图（及每日限重置一次 PIN、无在线修改入口、纠错联系 `eapp.imi.gov.my/spo`）。
- **② 高频报错原句与字段排障直答补强清单（补齐 `content/malaysia/how-to-fill.md` 空白 `faq` + 补漏 2 条官方原句）**：

| 目标搜索痛点（Reddit/Quora 高频词） | 报错原句 / 症状 | 出处状态 | 落位位置与补强内容 |
|---|---|---|---|
| `mdac please key-in alphanumeric only` | `"Please key-in alphanumeric only"`（地址框上方提示，且禁用粘贴，实际按键过滤器 `isNumberCharacterKeyAccom` 允许字母数字空格与 `@ / - ( ) , '`） | **已有官方出处**（`official_urls/malaysia.toml` `[registration_form]` 2026-11-06 实读） | **补入** `data/fields/malaysia.toml` `[[errors]]` + 新增 `faq`（解释为何无法 Ctrl+V 粘贴以及哪些标点能打进去） |
| `mdac na null not allowed address` | `"NA, N/A, NULL, NIL is not allowed for Address (In Malaysia)"` | **已有官方出处**（`content/malaysia/how-to-fill.md` 2026-10-15 实读，但漏在 `fields/malaysia.toml` `[[errors]]` 外） | **补入** `data/fields/malaysia.toml` `[[errors]]` |
| `mdac please enter address in malaysia properly` | `"Please enter Address (In Malaysia) properly."`（首行少于 3 个词） | **已有官方出处**（`fields/malaysia.toml` `[[errors]]`） | 保留并同步写入 `faq` 前置字段 |
| `mdac please enter a valid email address` | `"Please enter a valid email address."`（`@` 前带 `+` 被拒且清空输入框） | **已有官方出处**（`fields/malaysia.toml` `[[errors]]`） | 保留并写入 `faq`（提醒去掉 Gmail `+tag` 别名） |
| `mdac postcode cannot less than 5 digit` & `slider captcha` | `"Postcode cannot less than 5 digit!"` / `"Please verify the captcha before proceeding"` | **已有官方出处**（`fields/malaysia.toml` `[[errors]]`） | 保留并配图；补充滑块拼图卡死点 `RESET` 的操作说明 |
| `mdac last port of embarkation` | 误以为是入境口岸并想填 `KUL`（实为出发地国家列表 `CODE - NAME`） | **已有官方出处**（`fields/malaysia.toml` 2026-10-15 实读） | 写入 `faq`（当前 `malaysia/how-to-fill.md` **缺失 `faq` 数组**，补 6 条高意图问答） |

---

#### 8. Vietnam — `/vietnam/how-to-fill/`（25 字段最长付费表 + 高拒签率痛点）

- **Bing 保护边界**：**PROTECTED**（EN + ZH 均保护），锁死 EN `<title>`: `How to Fill the Vietnam E-Visa Application Form (2026)`（**来自 front matter `title`，编辑 `content/vietnam/how-to-fill.md` 绝不改动 `title` 行！**）。
- **事实核验先行项（本轮读档发现的 2 处历史存疑，须同步清理）**：
  1. `data/fields/vietnam.toml` 第 88 行与第 101 行仍保留 `"You can only enter through the port you picked"` 和 `"Hotel alone is rejected"`（2026-10-22 项目变更记录曾提示未合并工作树核查官网后建议删除无出处说法）；**本次须实测 `evisa.gov.vn/e-visa/foreigners` 核定**。
  2. `data/fields/vietnam.toml` 现有 7 条 `[[errors]]` 为归纳短语，而 `official_urls/vietnam.toml` `[form_checks]` 2026-10-15 已从前端脚本摘录出精确官方原句 `"Only Latin characters allowed, no special characters"` 与 `"Email wrong format"`，但尚未放进 `[[errors]]`！
- **① 第一手脱敏界面截图采集清单（3 张，总预算 ≤ 145 KB）**：
  1. `vn-evisa-step1-photo-passport-upload.webp`（≤ 50 KB）：`evisa.gov.vn/e-visa/foreigners` Step 1 上传区，标注两栏区别（4×6 寸白底无眼镜人像照 vs 护照资料页全四角清晰扫描，各 ≤2 MB JPG/PNG），并挂内链到本站零上传照片检查工具 `/vietnam/evisa-photo/`（或 `/photo-requirements/`）。
  2. `vn-evisa-name-mrz-and-dates.webp`（≤ 50 KB）：Personal Information 区块，标注 `Surname (Họ)` 与 `Middle and given name (Tên đệm và tên)` 分栏（各 ≤50 字符，纯 Latin 无越南语/欧洲重音符）、`DD/MM/YYYY` 日历控件（及仅知出生年份选项）、`Confirm Email` 禁粘贴框。
  3. `vn-evisa-border-gate-dropdown.webp`（≤ 45 KB）：`Intended border gate of entry` 与 `Intended border gate of exit` 双搜索下拉，红框标注“按口岸名称搜 `Tan Son` / `Noi Bai`，不要搜 `SGN` / `HAN` 或 `Saigon`”，以及护照有效期需超过电子签截止日 ≥30 天（建议入境后 ≥6 个月）与有效期 ≤90 天规则。
- **② 高频报错原句与字段排障直答补强清单（替换意译错误码 + 补齐 `content/vietnam/how-to-fill.md` 空白 `faq`）**：

| 目标搜索痛点（Reddit/Quora 高频词） | 报错原句 / 症状 | 出处状态 | 落位位置与补强内容 |
|---|---|---|---|
| `vietnam evisa only latin characters allowed` | `"Only Latin characters allowed, no special characters"` | **已有官方出处**（`official_urls/vietnam.toml` `[form_checks]` 2026-10-15 实读） | **补入** `data/fields/vietnam.toml` `[[errors]]` + 新增 `faq`（说明姓/名连字符与重音符改按 MRZ 拼写） |
| `vietnam evisa email wrong format` / `confirm email cannot paste` | `"Email wrong format"`；Confirm Email 框禁止粘贴（`paste` disabled） | **已有官方出处**（`data/rules/vietnam.json` & `official_urls/vietnam.toml` 2026-10-15 实读） | **补入** `data/fields/vietnam.toml` `[[errors]]` + `faq` |
| `vietnam evisa passport number not 8 or 9 characters warning` | 护照号非 8 或 9 位时的表单二次核对提醒 | **已有官方出处**（`data/rules/vietnam.json` 2026-10-15 实读）；**完整提醒原句待实测核对** | 实测截录原句后写入 `data/fields/vietnam.toml` `[[errors]]` |
| `vietnam evisa photo rejected` / `invalid passport scan` | 照片裁切/背景/反光拒签（审核退回补件）与护照扫描裁边 | **规则已有官方出处**（`data/photo_specs/vietnam.toml`）；**审核退回页面精确英文原句待实测/读者提交核对** | 保留 `[[errors]]` 并明确标注为“常见审核退回原因（非单一前端弹窗原句）”，内链至本站本地照片合规检查工具 |
| `vietnam evisa border gate sgn not found` | 下拉搜 `SGN` / `Saigon` 无结果 | **已有官方出处**（`data/fields/vietnam.toml` 2026-10-15 实读 79 个口岸名） | 升级现有 `"Port of entry not selected"` 条目并写入 `faq` |
| `vietnam evisa vs pre-arrival declaration` | 旅客混淆付费 E-Visa（`evisa.gov.vn`，3 工作日）与免费入境前申报 PAI（`prearrival.immigration.gov.vn`，抵达前 3 天内） | **已有官方出处**（`official_urls/vietnam.toml` `[prearrival]` 2026-11-18 实读） | `content/vietnam/how-to-fill.md` 新增 `faq` + 互链 `/vietnam/pre-arrival/` |

---

### 2.4 具名编辑/核验人署名、信任披露与读者纠错闭环设计

#### A. 诚实具名署名原则（绝不虚构资质）

- **原则**：Google QRG 的 E-E-A-T 看重“真实可追责的维护者 + 可核查的第一手证据”，**绝不编造“前移民官 / 持牌签证律师 / 10 年领事顾问”等虚假头衔**。
- **建议署名主体（待用户拍板采用真实化名或真名）**：
  - 维护者显示名：`Max Lee`（与 Git 公开提交作者 `Max`、GitHub 组织 `onlyoasis`、`project-registry` 一致，或由用户指定更偏好的公开署名）
  - 公开职衔（EN / ZH / ZH-HANT）：`Maintainer & Technical Editor, entrycardguide` / `entrycardguide 维护者与技术编辑` / `entrycardguide 維護者與技術編輯`
  - 如实履历（放在 `/about/#editorial-team`）：独立软件开发者与国际旅行者，负责直接阅读各国政府入境表单前端规则、对照官方公报/FAQ 维护开源规则库（`github.com/onlyoasis/entrycardguide`）；明确声明**非律师、非政府人员、不提供法律或签证代理意见**。

#### B. 统一组件：Editorial Byline & Verification Card（`layouts/partials/editorial-byline.html`）

插入位置：`layouts/_default/how-to-fill.html` Hero 区块下方（`share-buttons` 同级下方，不挤压首屏 `<h1>` 与官方链接框，视觉严格沿用 `border-y border-rule bg-paper font-mono text-xs`，无阴影、无蓝紫、无圆角卡片）。

- **数据驱动**：新建 `data/authors.toml`（维护作者 ID、姓名、三语职衔、`/about/#editorial-team` 锚点、GitHub 链接），每页可在 front matter 可选声明 `author`（默认 `max-lee`）、`verification_method`（枚举：`live_form_inspection` / `script_and_manual_review` / `official_guidance_only`）与 `form_version_checked`（如 `TDAC 2026.09.00`）。
- **卡片展示 4 项硬证据**：
  1. **维护与核验人**：`Maintained & verified by Max Lee`（链至 `/about/#editorial-team`）
  2. **核验日期与方式**：`Checked 2026-12-XX · Live form inspection (synthetic inputs only, no form submitted)`——严格按实情显示，未做实机截图的页面绝不冒充已截图
  3. **可审计源码直链**：直连本国 `data/rules/{country}.json` + `data/official_urls/{country}.toml`（GitHub 对应文件）与 `/trust/#path-5`
  4. **一键纠错入口**：`<a href="mailto:corrections@entrycardguide.com?subject=[Correction]%20{{ .Section }}%20how-to-fill">Report a changed field or error</a>`（同时保留 GitHub Issue 入口）

#### C. `/about/` 与 `/trust/` 实测流程披露升级

1. **`content/about.md`（同步 `.zh.md` 后跑 `npm run sync:zh-hant`）**：
   - 将第 86 行纯文本 `` `corrections@entrycardguide.com` `` 改为可点击 `[corrections@entrycardguide.com](mailto:corrections@entrycardguide.com)`；
   - 将 `## Who built this` 升级为 `## Who maintains this site {#editorial-team}`：具名介绍维护者与开源维护模式、明确声明“不提交虚假政府表单、所有截图使用合成样本（`EX0000001` / `traveler@example.com`）”、公布纠错响应与公开变更日志承诺。
2. **`content/trust.md`（同步 `.zh.md` 后跑 `npm run sync:zh-hant`）**：
   - **修复现存口径缺口**：当前 `trust.md` 的 `kicker` 写着 `"Five independent verification paths. None require trusting us."`，正文却只有 **Path 1–Path 4**！
   - 补齐 **`## Path 5: Verify our live-form screenshots and reader corrections {#path-5}`**：
     - 披露截图采集规范（零真实 PII、只读未提交、保留官方域与采集日期、不绕过政府反爬）；
     - 披露报错原句分层口径（前端脚本/实时界面实录原句 vs 官方手册引文，绝不把猜测写成引号原句）；
     - 说明读者通过 `corrections@entrycardguide.com` 或 GitHub Issues 提交的纠错如何经复核后进入 `data/changelog/{country}.toml` 与页面更新。

#### D. `Article` 与 `Organization` JSON-LD 结构化数据规范（`layouts/partials/head.html`）

1. **`Article` JSON-LD（`layouts/partials/head.html:147-178`）**：
   - 将 `author` 从笼统的 `Organization` 升级为指向真实维护者的 `Person`（读取 `data/authors.toml`）：
     ```json
     "author": {
       "@type": "Person",
       "name": "Max Lee",
       "jobTitle": "Maintainer & Technical Editor",
       "url": "https://entrycardguide.com/about/#editorial-team",
       "sameAs": ["https://github.com/onlyoasis"],
       "worksFor": {
         "@type": "Organization",
         "name": "entrycardguide",
         "url": "https://entrycardguide.com/"
       }
     }
     ```
   - `dateModified` 纪律：维持 `en`/`zh` 由真实核验提交驱动、`.zh-hant.md` 由 `npm run sync:zh-hant` 对齐源页日期；**禁止纯排版/无核验改动伪造批量刷新 `dateModified`**。
   - **重要校验**：`scripts/check-seo-output.mjs` 强制校验全站 JSON-LD 合法且无双重转义，修改模板时优先用 Hugo `dict | jsonify | safeJS` 拼装对象（参照 `head.html:231-232` 国家枢纽页写法），彻底杜绝引号转义错误。
2. **`Organization` JSON-LD（`layouts/partials/head.html:113-122`）**：
   - 在首页 `Organization` 中补充 `contactPoint`：
     ```json
     "contactPoint": {
       "@type": "ContactPoint",
       "contactType": "editorial corrections",
       "email": "corrections@entrycardguide.com",
       "url": "https://entrycardguide.com/trust/",
       "availableLanguage": ["en", "zh-Hans", "zh-Hant"]
     }
     ```

在 `how-to-fill.html` 页脚接入最近 2 条本国核验/纠错记录**：直接读取 `hugo.Data.changelog.<country>.entries` 最新 2 条（零数据重复），让用户和搜索引擎在同一页就能看到真实持续维护轨迹。

---

## 第三部分：分批实施节奏、验收门禁与风险控制

### 3.1 建议分批排期（严控单批变更半径）

| 批次 | 内容范围 | 涉及仓库 / 外部资源 | 门禁与验收要求 |
|---|---|---|---|
| **Batch 0（基础设施先行）** | `corrections@entrycardguide.com` 接入 `emailHub`（含 DNS/MX/SPF/DKIM/`_dmarc` `p=reject`、`entrycardguide-sending` 订阅、登记库同步） | `emailHub`、Cloudflare DNS/Routing/Sending、`project-registry` | DoH 双源回读、`read-inbox.mjs` 收信实测、SPF/DKIM/DMARC 全 PASS、主站 200 / `www` 301 |
| **Batch 1（核心模板 + 头部 3 国）** | ① 新增 `data/authors.toml`、`editorial-byline.html`、`annotated-figure.html`、`head.html` JSON-LD 升级、`/about/` 与 `/trust/` Path 5 补齐；<br>② 升级 **UK、India、Singapore** 3 张英文 `how-to-fill`（跌前 Google 流量前 3 且均缺 `[[errors]]` 解码器；同步中文/繁体派生） | `entrycardguide`（本地提交，经授权后再推） | `npm run sync:zh-hant`、`npm run gen:mcp`、`npm run build:prod`、`npm run check:seo`（含 `check:bing` 155 URL 标题零变化）、`npm run test:ui`、`npm run check:data-boundary`、移动端 375px 与桌面截图渲染检查 |
| **Batch 2（东南亚 + 中国 3 国）** | 升级 **China**（刷新 2026-09-05 最旧基线）、**Thailand**（仅截公开手册 + 补 FAQ）、**Malaysia**（补 `alphanumeric` / `NA/NULL` 报错条 + 补 FAQ） | `entrycardguide` | 同上全量门禁 + 确认 `china/how-to-fill.md` front matter `title` 逐字符未变 |
| **Batch 3（印尼 + 越南 2 国 + 纠错闭环复查）** | 升级 **Indonesia**（实测钉死家庭上限 8 vs 10、邮箱上限与新原句）与 **Vietnam**（实测替换意译报错码、清理口岸/Hotel 存疑旧句、互链 Pre-Arrival PAI） | `entrycardguide` | 同上全量门禁 + 确认 `vietnam/how-to-fill.md` front matter `title` 逐字符未变 + 实测 1 次从页面 `mailto:` 到 `emailHub` 的纠错闭环 |

### 3.2 每次代码实施必跑门禁命令（不可跳过）

```bash
# 1. 如修改了 data/ 或中文源页，先同步繁体与 MCP 快照
npm run sync:zh-hant
npm run gen:mcp

# 2. 生产构建与全量静态门禁
npm run build:prod
npm run check:seo            # 含 robots/sitemap/本地图片链接/hreflang/JSON-LD + check:bing 155 保护池全检
npm run check:bing           # 单独确认 155 条保护 URL 200/index/sitemap/exact <title>
npm run test:ui              # 单测（含 field-check、bing-protection、entry-quotes）
npm run check:data-boundary  # 确认未混入任何私有研究库文件
```

### 3.3 观测指标与止损线

- **Bing 保护池红线**：Batch 1 上线 7 天与 14 天后通过 `seo-ops` 只读核查 8 张保护页的 Bing 点击与展示，若出现异常跌幅（连续两个完整可比周相对对照组下滑 ≥15% 暂停扩批、≥20% 提请回滚），立即停止后续批次并定位原因。
- **Google 恢复观测**：不以单日 GSC 波动做决策；重点观察两类信号：① 8 张页在长尾报错词（`enter address line 1`、`isd code india e arrival`、`please key-in alphanumeric only`、`file size cannot exceed 100kb`）的展示与点击回暖；② 下一次 Google Core Update 重评后的整站展示基线回升。

---

