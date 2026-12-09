# Entry Card Guide 反诈骗免费核查专页与牙买加 C5 机会页深化实施文档

- **日期**：2026-12-09
- **作者**：Gemini 4 Neon（实施方案）→ Codex（执行）→ Gemini 4 Neon（审核与发布）
- **目标站点**：`https://entrycardguide.com/`（仓库 `/Users/lzc/Projects/web/entrycardguide`，分支 `main`，推送 `origin/main` 触发 `.github/workflows/cloudflare-pages.yml` 全量门禁与生产部署）
- **核心业务目标**：
  - 站点已于 2026-12-06 完成核心更新 D1–D4 恢复基线，并于 2026-12-09 上线 R4 四国照片工具专页与 5 项顶栏菜单。
  - 围绕本站最核心、商业竞品（iVisa / Atlys）不敢做的差异化护城河——**“政府官方免费入境卡 vs 收费仿冒/中介网站”**，本批次新增 **1 个三语反诈骗总核查页（`/scam-check/`）+ 4 个高被骗国家的三语免费/防骗核查专页（泰国 TDAC、马来西亚 MDAC、新加坡 SGAC、牙买加 C5）**，并在**严守 Bing 155 条保护页零改动红线**的前提下，深化 W50 机会页 `/jamaica/` 与 `/jamaica/c5/`。

---

## 一、必须严守的红线与校验规则（最高优先级）

开工前务必通读 `AGENTS.md`、`data/seo/bing-protected-urls.json`、`scripts/check-bing-protection.mjs`、`scripts/check-seo-output.mjs`、`scripts/check-release.mjs` 与 `package.json`：

1. **Bing 155 条保护页铁律（绝不触碰！）**：
   - `/jamaica/`、`/jamaica/c5/` 等 155 条受保护 URL 的 **`<title>`、`data/seo/titles.toml` 条目、canonical 与索引状态绝不能修改**！
   - 任何改动后必须运行 `npm run check:bing` 与 `npm run test:ui`（含 `tests/bing-protection.test.mjs`），确认 155/155 保护页全绿通过。
2. **零虚构政府信息与零无据指控**：
   - 严禁虚构不存在的政府公告或点名指责未经官方确认的第三方具体域名为“诈骗”；
   - 所有官方网址、免费声明、政府原话警告必须引用仓库内已核验的 `data/official_urls/<country>.toml`（使用 `{{< official-link >}}` / `{{< source-link >}}` 短代码），对未核实的细节诚实表述；
   - 不得改动 `data/official_urls/*.toml` 之外未经核验的官方 URL；如确需读取现有官方条目，先检查各 `data/official_urls/{thailand,malaysia,singapore,jamaica,indonesia,japan,korea,taiwan,dominican,philippines}.toml` 中已有键名，只引用真实存在的键。
3. **三语同步与构建门禁**：
   - 每个新增或修改的英文页（`.md`）必须同时编写高质量简体中文版（`.zh.md`），并运行 `npm run sync:zh-hant` 生成/同步繁体中文版（`.zh-hant.md`）；
   - 遵循刚上线的 5 项顶栏导航设计（不增加第 6 个一级菜单项！可将 `/scam-check/` 放在现有 `Tools ▾` 下拉菜单及页脚/各国枢纽页内链中，保持 375px 移动端零溢出）；
   - 严禁修改 `tailwind.config.js`、严禁违反严格 CSP/Trusted Types、严禁把未跟踪临时目录（`.playwright-mcp/`、`.seo-cache`、`money-keywords-*`）加入 Git 提交！

---

## 二、任务 1：新增三语反诈骗免费核查总枢纽页（`/scam-check/`）

- **文件**：
  - `content/scam-check.md`（英文）
  - `content/scam-check.zh.md`（简体中文）
  - `content/scam-check.zh-hant.md`（由 `npm run sync:zh-hant` 自动生成并核验）
- **目标搜索词**：`is arrival card free`、`digital arrival card scam`、`official entry card website check`
- **核心内容结构**：
  1. **首屏结论**：说明多数国家的电子入境卡/海关申报卡由政府免费提供，但搜索结果顶部广告常出现收费代填或仿冒中介站；
  2. **Top 10 高频免费数字入境卡官方域名速查表**：汇总泰国 TDAC、马来西亚 MDAC、新加坡 SGAC、牙买加 C5、印尼 All Indonesia、日本 Visit Japan Web、韩国 e-Arrival Card、台湾入境卡、多米尼加 e-Ticket、菲律宾 eTravel 的**官方域名后缀**、**官方收费口径（Free / 免费）**、**填报窗口**与站内详情页链接（逐项核对仓库 `data/official_urls/*.toml` 与各国家页面，确保数字与域名 100% 一致！）；
  3. **识别收费中介/仿冒站的 5 个核查信号**（非政府后缀、要求输入信用卡号、冒称“加急通道/官方审核费”、页面底部小字写明“private agency not affiliated with government”、缺少政府机构落款）；
  4. **已误向收费第三方付款后的实操步骤**：保留收据与邮件截图、核实自己是否真的在官方 `.gov` 网站生成了确认回执（未提交则立刻到官方免费站重填）、按信用卡发卡行正常争议/退款流程申诉并取消任何隐藏续费；
  5. **4 国深度防骗核查直达卡**：链向下方新建的 `/thailand/scam-check/`、`/malaysia/scam-check/`、`/singapore/scam-check/`、`/jamaica/scam-check/`，以及 `/official-links/` 与 `/trust/`。
- **导航与内链接入**：
  - 在 `layouts/partials/header.html` 的 `Tools ▾` 下拉菜单中增加 `Scam Check` / `防骗核查` → `/scam-check/`（同时补齐 `i18n/en.yaml`、`i18n/zh.yaml` 并跑 `npm run sync:zh-hant`），不增加新的一级导航项；
  - 在 `/official-links/` 与 `/trust/` 正文适当位置加入指向 `/scam-check/` 的内链。

---

## 三、任务 2：新增 4 个高被骗国家的三语免费/防骗核查专页（+12 文件）

全部为新 URL，不在 `bing-protected-urls.json` 中，各自包含：精确的 `title`（≤60 字符）、`description`（120–155 字符）、`country`、`lastmod: 2026-12-09`、结构化 `faq`（3–4 条直击 “Is X free?” / “What is the official URL?” / “What if I already paid?”）、官方短代码 `{{< official-link >}}` 与返回国家主枢纽及填表指南的内链：

1. **`content/thailand/scam-check.{md,zh.md,zh-hant.md}`**（`/thailand/scam-check/`）
   - 目标词：`is thailand tdac free`、`thailand digital arrival card scam`
   - 核对 `data/official_urls/thailand.toml` 真实键名，明确写出官方域名 `tdac.immigration.go.th`、完全免费、72 小时窗口，并链回 `/thailand/`、`/thailand/tdac/`、`/thailand/how-to-fill/`。
2. **`content/malaysia/scam-check.{md,zh.md,zh-hant.md}`**（`/malaysia/scam-check/`）
   - 目标词：`is mdac free`、`malaysia digital arrival card scam`
   - 核对 `data/official_urls/malaysia.toml` 真实键名，明确写出马来西亚移民局官方免费域名、提前 3 天窗口，并链回 `/malaysia/`、`/malaysia/mdac/`（按仓库实际 slug 核对！）、`/malaysia/how-to-fill/`。
3. **`content/singapore/scam-check.{md,zh.md,zh-hant.md}`**（`/singapore/scam-check/`）
   - 目标词：`is sg arrival card free`、`singapore arrival card scam`
   - 核对 `data/official_urls/singapore.toml` 真实键名，引用 ICA 官方免费声明（SGAC 免费且无授权代填收费站），并链回 `/singapore/` 与新加坡填表页。
4. **`content/jamaica/scam-check.{md,zh.md,zh-hant.md}`**（`/jamaica/scam-check/`）
   - 目标词：`is jamaica c5 form free`、`jamaica c5 scam`
   - 核对 `data/official_urls/jamaica.toml`（复用 `jamaica.c5`、`jamaica.government_warning`、`jamaica.government_facts`），清晰解释官方现行域名 `enterjamaica.gov.jm`、PICA 未授权任何第三方代理的正式警告、以及 C5 不是付费签证/旅游卡。

同时在这 4 个国家的 `_index.{md,zh.md,zh-hant.md}`（**严禁改动这些受保护页面的 `<title>` 或 `data/seo/titles.toml`！**）正文里补充一条指向本国 `scam-check/` 的清晰入口链接。

---

## 四、任务 3：深化 W50 机会页 `/jamaica/c5/`（不改受保护标题！）

针对 W50 机会词 `jamaica c5`（排名 19.3、31 展示、0 点击），在 `content/jamaica/c5.md` 与 `content/jamaica/c5.zh.md`（再 `sync:zh-hant`）：
1. **保持 `title`、`data/seo/titles.toml` 与 canonical 100% 不变**（保护 Bing 排名）；
2. 在正文补充实用高频信息块（均基于已核验的 PICA / JCA / JIS 官方口径，绝不编造规则）：
   - **Quick facts table（速查表）**：官方域名、主管机构、费用（Free）、提交窗口（提前 30 天内）、是否需要纸质打印、确认邮件核对；
   - **Common filing questions**：提交后填错怎么办（以官方可核验口径说明重新提交或入境口头核对，不瞎编功能）、同行家人/未成年人如何申报、确认邮件没收到时的检查清单（垃圾箱、邮箱拼写验证）；
   - 补充指向 `/jamaica/scam-check/`、`/jamaica/how-to-fill/` 与 `/scam-check/` 的自然上下文内链；
3. 检查 `/library/dm/`（多米尼克）是否仍受 `scripts/library-index-policy.mjs` 保护并正常进入 sitemap，**不破坏 D1 索引策略**；如有需要，在 `/scam-check/` 中不强行改动 library 数据，只做只读核验并在回报中确认 `/library/dm/` 的当前索引状态。

---

## 五、验证与交付要求（Codex 必须全部跑通）

在 `/Users/lzc/Projects/web/entrycardguide` 内按顺序运行全部门禁命令（与 `.github/workflows/cloudflare-pages.yml` 一致）并贴出完整结果：

```bash
npm run sync:zh-hant
npm run check:data-boundary
npm run build:prod
npm run check:seo
npm run check:release
npm run check:bing
npm run check:mcp
npm run test:mcp
npm run test:mcp-auth
npm run test:data-boundary
npm run test:ui
git status --short
```

验收通过标准：
1. 上述全部 11 项构建、SEO、Bing 155 保护、发布结构、MCP 与 UI 校验均退出码 0；
2. 如果改了 `data/official_urls/` 则同步运行 `npm run gen:mcp`（本批次原则上只复用现有已核验键，不改 official_urls）；
3. 绝不提交 `.playwright-mcp/`、`.seo-cache`、`money-keywords-*` 等未跟踪临时目录；
4. **仅在本地 `main` 分支提交本次改动与实施文档，不要自行 `git push` 或部署**（由 Neon 独立审核通过后统一推送发布）。
