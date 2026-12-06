# Entry Card Guide（entrycardguide.com）2026-11-12 Google 核心更新断崖深度排查与恢复方案

- **日期**：2026-12-06
- **性质**：只读深度诊断与方案落盘（未改网站代码、未推送、未部署）
- **代码基线**：本地 `main` 位于 `ae426a2`（2026-11-23）；远端 `origin/main` 领先 1 个提交 `77280a9c`（2026-11-24 PR #16）；另有未合并远端分支 `origin/seo/entrycardguide-20261130-jamaica-c5-form-online-free`（`55d143fd`）
- **数据来源（只读）**：
  - `seo-ops-mcp`（`SEO_OPS_ENABLE_WRITES=0`）：GSC `sc-domain:entrycardguide.com`（`2026-10-01..2026-12-05` 日度，及 `2026-10-22..2026-11-11` vs `2026-11-12..2026-12-02` 等长 21 天全量切片）、Bing Webmaster API（`traffic`、`pages`、`queries`、`crawl_stats`、`crawl_issues`、`sitemaps`）、GA4 Property `536218791`
  - 仓库源码、Git 提交历史（`2026-10-12..2026-11-30`）、线上 `curl` 回读、Google 实时 SERP 检索
- **口径说明**：文中严格区分 **【已核事实】**（直接来自 API、源码、线上回读或检索结果）与 **【归因推断】**（基于数据形态与时间线的因果判断；Google 不公开核心更新评分细节）。

---

## 一、核心结论（Executive Summary）

1. **这是一次锁定生效的整站级 Google Core Update 质量/信任降权，且在推送结束（约 11-24）后 D+8 仍无任何反弹【已核事实】**。
   - 等长 21 天对比（`10-22..11-11` vs `11-12..12-02`）：GSC 页面口径展示 `31,679 → 1,704`（**-94.6%**），点击 `494 → 33`（**-93.3%**）；属性日均展示从 11-06..11-11 的 `1,526.3/天` 断崖至 11-12..11-24 的 `65.6/天`（**-95.7%**），11-25..12-02 为 `68.0/天`（12-03..12-05 未定稿 `33.0/天`），**没有出现推送结束后的回弹**。
   - GA4 `google / organic` 同步从 `486 → 46` 会话（**-90.5%**），互动率从 `62.8% → 37.0%`。同期 Bing 完全反向增长：近 28 天（`11-05..12-02`）达 **3,685 点击 / 163,592 展示**（较前 28 天 `1,825 / 98,495` 点击 **+101.9%**）；GA4 中 `cn.bing.com / referral` + `bing / organic` 21 天合计 `2,128 → 3,135` 会话（**+47.3%**），`tw/hk.search.yahoo.com` 亦翻倍。
2. **Google 并非只清掉了「政府官网导航词」，而是对整站施加了域名级压权系数【已核事实】**。
   - 跌前 Google 的核心主力并不是表单页（`country-form` 仅占 Google 点击的 **5.7%**，均排 24.4），而是高独特性的字段填写页（`how-to-fill` 占 **64.6%** 点击、**50.2%** 展示）。
   - 11-12 当天，所有页面类型、所有语言、所有意图同步暴跌 95%–100%；连原本高排名的 `/uk/how-to-fill/`（`77 → 0` 点击）、`/india/how-to-fill/`（`28 → 0`）、`/singapore/how-to-fill/`（`23 → 0`）一并消失。目前全站 21 天仅剩的 **33 次 Google 点击中，30 次（90.9%）来自单个零竞争繁体长尾页 `/zh-hant/singapore/how-to-fill/`**（词：`新加坡入境卡姓名順序` @1.5）。
3. **撞上 11-10 核心更新的「五重高危信号叠加」【归因推断，证据链完整】**：
   - **主因 1（整站质量分被稀释 + 规模化模板页风险）**：10-13 上线的 `/library/` 一夜将站点地图从 468 页扩至 1,245 页（**2.66 倍**），`/library/` 独占 **723 页（58.1%）**，其中 **636 页（全站 51.1%）页面显式标着 `partial`（部分核实）并带 552 个待核问题**，且 **162 页（54 国×三语）与现有详细指南直接重叠内耗**。但 `/library/` 仅贡献 Bing **0.21% 点击（10 点）**与跌后 Google 2 点。
   - **主因 2（YMYL 政府服务冒充/误导风险 + 更新前 4–6 天全站密集触发）**：11-06/08（PR #19/#23）将 **50/54 英文、53/54 简繁表单页标题**改为 `Official Website / 官网 + 政府主机名`（如 `Thailand Arrival Card (TDAC) Official Website: tdac.immigration.go.th, Free`）；同期直到 11-23 才补上移动端「不隶属任何政府」声明，且官网框徽章此前仅写 `Verified / 已核实`。这在 Bing（尤其 `cn.bing.com`）拉爆了 CTR，但对 Google YMYL 政府手续类目是极高危的「仿冒/伪官方入口」信号。
   - **主因 3（首屏商业化干扰在更新抓取窗口期线上生效）**：11-06（PR #18）在全站 **477 页首个官网链接框正下方**插入 Klook/SafetyWing 联盟条，直到 11-16 才移至校验器下方——恰覆盖 11-10~11-12 核心更新初始评估窗口。
   - **放大因子 4（1/3 页面为 OpenCC 自动繁转镜像）**：`/zh-hant/` 占 **415 页（33.3%）**，由简体自动转换，除极少数港台词外几乎无独立需求（Bing 仅占 4.3% 点击）。
   - **放大因子 5（站外权威与实体 E-E-A-T 极弱 + SERP 结构挤压）**：Google 品牌词检索几乎仅见自身与 GitHub 仓库，外部权威反链近零，站点无实名作者/编辑主体；与此同时，五大头词在 Google 已被政府官网 + 航司/机场大站 + **AI Overview（直接吐出官方 URL 与步骤）**吃掉，而字段排错词被 Reddit/Quora 占据。
4. **Bing 每日 1 次 5xx 已定位根因【已核事实】**：
   - 线上实测 `/api/mcp/account` 与 `/api/mcp/whoami` 在 `static` 模式下返回 **HTTP 503**，`/api/mcp` 返回 **HTTP 405**。
   - 虽然 11-09（`53356e8`）已在 `layouts/robots.txt` 禁止 `/api/`，但线上 `/mcp/`、`/zh/mcp/`、`/zh-hant/mcp/` 正文仍直接输出 `<a href="/api/mcp/account?lang=...">` 站内死链；且 `robots.txt` 封禁导致 Bing 无法重抓该历史 503 URL 来清除状态，在 Bing 索引状态快照里每日固定残留 `Code5xx = 1`（属于已知 URL 快照计数，非每日新增故障）。
5. **破局的关键结构红利：Bing 与 Google 的资产几乎不冲突【已核事实】**。
   - Bing **99.79% 的点击集中在 149 个非资料库页面**（60 个 `country-form` 占 67.4%、44 个 `how-to-fill` 占 23.5%、42 个 `country-hub` 占 8.8%），且 61.6% 来自 `/zh/`。
   - 只要严格锁定 **155 条 Bing 有点击 URL 保护清单**（11-23 基线 142 条 + 至 11-27 新增 13 条，含 `/library/` 中仅有的 6 条有点击页），即可安全收缩 **630–717 条低质/重叠 `/library/` 页面（全站索引减负 51%–58%）**、清理 `/mcp/` 503 内链、补强 E-E-A-T 与原创实测内容，再分批谨慎试水非保护页标题去「自称官网」化——**在零损伤 Bing 现金流的前提下，为下一次 Google Core Update 重评创造翻盘条件**。

---

## 二、GSC 11-12 前后全量切片对比（联合 Bing & GA4）

### 2.1 Google 日度趋势与阶段对比（`sc-domain:entrycardguide.com`，太平洋时间）

| 阶段 | 日期区间 | 天数 | 总点击 | 日均点击 | 总展示 | 日均展示 | 相对基线变化 |
|---|---|---:|---:|---:|---:|---:|---:|
| 资料库上线前 | `10-01..10-13` | 13 | 97 | 7.5 | 4,273 | 328.7 | — |
| 资料库+标题v1上线后 | `10-14..10-21` | 8 | 78 | 9.8 | 5,009 | 626.1 | +90.5% 展 |
| 11-06 改版前基线 | `10-22..11-05` | 15 | 327 | 21.8 | 21,315 | 1,421.0 | 基准 |
| 11-06~10 密集改版期 | `11-06..11-11` | 6 | 159 | 26.5 | 9,158 | 1,526.3 | +7.4% 展 |
| **核心更新推送期** | **`11-12..11-24`** | **13** | **22** | **1.7** | **853** | **65.6** | **-95.4% 展** |
| **推送结束后 D+1..D+8** | **`11-25..12-02`** | **8** | **11** | **1.4** | **544** | **68.0** | **-95.2% 展（无反弹）** |
| 最新未定稿 | `12-03..12-05` | 3 | 2 | 0.7 | 99 | 33.0 | 持续低位 |

> 11-13 曾出现单日 `189` 展示（按页面口径 `449`，主要为 `/library/` 246 展）的短暂抖动，次日即回落至 29 展，此后 22 天稳定在 18–96 展/天。

### 2.2 按页面类型拆分（21 天等长对比：`10-22..11-11` vs `11-12..12-02`）

| 页面类型 | 跌前展示 | 跌后展示 | 展示变化 | 跌前点击 | 跌后点击 | 点击变化 | 跌前均排 | 跌后均排 | 有效 URL 数 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **`how-to-fill`（填写页）** | **15,890** | **487** | **-96.9%** | **319** | **31** | **-90.3%** | **9.0** | **4.5** | **136 → 44** |
| `library-detail`（资料库） | 5,474 | 944 | -82.8% | 105 | 2 | -98.1% | 17.3 | 31.2 | 434 → 167 |
| `country-hub`（国家枢纽） | 4,113 | 130 | -96.8% | 38 | 0 | -100.0% | 28.2 | 10.7 | 143 → 60 |
| `country-form`（表单官网页） | 3,541 | 88 | -97.5% | 28 | 0 | -100.0% | 24.4 | 20.6 | 116 → 27 |
| `changelog`（11-06已noindex） | 1,938 | 27 | -98.6% | 0 | 0 | — | 8.0 | 9.0 | 3 → 2 |
| `tool-misc`（工具/关于页） | 528 | 18 | -96.6% | 3 | 0 | -100.0% | 17.4 | 12.4 | 16 → 7 |
| `landing`（落地页） | 123 | 1 | -99.2% | 0 | 0 | — | 13.8 | 10.0 | 5 → 1 |
| `home`（三语首页） | 70 | 9 | -87.1% | 1 | 0 | -100.0% | 8.2 | 4.2 | 3 → 2 |
| **合计（页面维度求和）** | **31,679** | **1,704** | **-94.6%** | **494** | **33** | **-93.3%** | — | — | **858 → 310** |

**核心发现**：
- **哪类页跌了 97%–100%**：`country-hub`、`country-form`、`tool-misc`、`landing` 点击全部 **-100%**；**英文 `how-to-fill`** 点击从 `215 → 1`（**-99.5%**）、展示 `14,336 → 251`（**-98.2%**）。
- **哪类页幸存**：唯一有持续真实点击的页面是 `/zh-hant/singapore/how-to-fill/`（`35点/165展 @4.7` → **`30点/101展 @1.7`**），一页占全站 Google 点击的 **90.9%**；其余仅有 `/china/how-to-fill/`（1 点/43 展 @3.1）、`/library/hn/`（1 点/1 展）、`/library/ni/`（1 点/1 展）。
- **表象误导纠正**：`library-detail` 展示看似“只跌了 82.8%”且占跌后全站展示的 **55.4%**（`944/1,704`），但其均排从 `17.3` 暴跌至 **`31.2`**（英文更是 `18.7 → 36.9`），几乎全是在第 4–8 页蹭 `customs declaration` / `australia arrival card` 等大泛词的无效展示，21 天仅产生 2 次点击。

### 2.3 按语言版本 × 页面类型拆分

| 语言 | 跌前展示 | 跌后展示 | 展示变化 | 跌前点击 | 跌后点击 | 点击变化 | 跌前均排 | 跌后均排 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **`en`（英文）** | **26,820** | **1,164** | **-95.7%** | **324** | **3** | **-99.1%** | 14.5 | 27.5 |
| `zh-hant`（繁体） | 2,975 | 213 | -92.8% | 141 | 30 | -78.7% | 19.7 | 8.0 |
| `zh`（简体） | 1,884 | 327 | -82.6% | 29 | 0 | -100.0% | 10.2 | 5.2 |

关键语言×页型交叉切片：
- `en | how-to-fill`：`14,336 → 251` 展（**-98.2%**），`215 → 1` 点（**-99.5%**）
- `en | library-detail`：`4,472 → 754` 展（-83.1%），`78 → 2` 点（**-97.4%**），均排 `18.7 → 36.9`
- `en | country-hub` / `en | country-form`：`3,075 → 59`（-98.1%）、`2,654 → 58`（-97.8%），点击均归零
- `zh-hant | how-to-fill`：`1,222 → 157` 展（-87.2%），`93 → 30` 点（-67.7%），均排 `9.3 → 2.9`（剔除 `/zh-hant/singapore/how-to-fill/` 后其余全部归零）
- `zh-hant | library-detail` & `country-form`：`590 → 27`（-95.4%）、`487 → 10`（-97.9%），点击 `38 → 0`
- `zh | 全部页型`：点击 `29 → 0`（**-100.0%**）

### 2.4 按国家与查询意图拆分

**重灾国家（按 URL 国家目录，不含 `/library/`）**：
- `uk`：`3,969 → 81` 展（-98.0%），`83 → 0` 点（头号受损页 `/uk/how-to-fill/` 从 `77点/3,823展 @4.5` 跌至 `0点/74展 @7.2`）
- `china`：`3,103 → 146` 展（-95.3%），`23 → 1` 点
- `india`：`1,346 → 22` 展（-98.4%），`33 → 0` 点
- `thailand` / `indonesia` / `malaysia` / `panama` / `vietnam` / `new-zealand`：展示全线暴跌 **-97.8% 至 -100%**，点击全部归零。
- 唯一相对保底：`singapore` `1,417 → 105` 展（-92.6%），`58 → 30` 点（全部靠繁体页）。

**按查询意图拆分（GSC 头部查询行聚合，`10-22..11-11` vs `11-12..12-02`）**：

| 查询意图 | 跌前展示 | 跌后展示 | 展示变化 | 跌前点击 | 跌后点击 | 跌前词数 → 跌后词数 | 典型词变化 |
|---|---:|---:|---:|---:|---:|---:|---|
| 国家/表单泛词 (`head_broad_form`) | 5,321 | 264 | -95.0% | 25 | 3 | 1,379 → 140 | `china arrival card` 149→0；`jamaica c5` 68→0；`新加坡入境卡姓名順序` 10→8（仍排 1.5） |
| **字段实操词 (`how_to_fill_field`)** | **1,173** | **42** | **-96.4%** | **14** | **0** | **192 → 15** | `home address eta uk` 93→3；`uk eta home address` 45→0；`provide the address...` 77→16（仍排 1.0） |
| 海关/资料库词 (`customs_library`) | 665 | 157 | -76.4% | 5 | 0 | 209 → 56 | `customs declaration` 49→36（均排 68.4）；`panama customs...` 39→0 |
| 免费/费用/防骗词 (`free_scam_fee`) | 244 | 5 | -98.0% | 3 | 0 | 61 → 2 | `panama customs declaration form online free` 68→0 |
| **官网导航词 (`official_nav`)** | **127** | **7** | **-94.5%** | **0** | **0** | **79 → 5** | 跌前在 Google 本就几乎没有拿量 |

**意图结论**：
- Google 并不是单独清掉了「官网导航代理词」——这类词在 Google 本来就由政府官网垄断，本站跌前几乎 0 点击。
- 真实发生的是：**全站级信任/质量乘数被大幅下调**，导致哪怕是最有价值的字段实操词（如 `home address eta uk`、`what is isd code for india e arrival card`、`please key-in alphanumeric only`）也同步丧失 96%+ 的展示资格，只剩下字面完全精确且几乎无竞争对手的极长尾词还能留在前排。

### 2.5 Google vs Bing / GA4 结构性反差（保护 Bing 的数据基石）

| 对比维度 | Google（跌前 21 天） | Google（跌后 21 天） | Bing（API 全周期页面回传） | GA4 同期变化（21 天前 → 后） |
|---|---|---|---|---|
| **第一点击页型** | `how-to-fill`（64.6%） | `how-to-fill`（93.9%） | **`country-form`（3,268 点，67.4%，60 URL）** | — |
| **第二点击页型** | `library-detail`（21.3%） | `library-detail`（6.1%） | **`how-to-fill`（1,141 点，23.5%，44 URL）** | — |
| **`library` 点击贡献** | 105 点（21.3%） | 2 点（6.1%） | **仅 10 点（0.21%，仅 6 URL）** | — |
| **语言点击占比** | `en` 65.6% / `zh-hant` 28.5% / `zh` 5.9% | `zh-hant` 90.9% / `en` 9.1% / `zh` 0% | **`zh` 61.6%（2,987） / `en` 34.2%（1,657） / `zh-hant` 4.3%（207）** | — |
| **自然搜索会话** | — | — | 近 28 天 3,685 点 / 163,592 展（+101.9%） | `google/organic`: `486 → 46`（-90.5%）<br>`cn.bing.com` + `bing/organic`: `2,128 → 3,135`（+47.3%） |
| **核心转化事件** | — | — | Top 词几乎全是**中文官网词 + 政府裸域名**（如 `www.e-arrivalcard.go.kr`、`泰国入境卡官网`、`tdac.immigration.go.th`） | Bing `official_link_click`: `154 → 331`（+114.9%）<br>Google `official_link_click`: `20 → 0` |

> **Bing 保护清单增量更新（重要）**：相对 `docs/reports/2026-11-23-bing-url-baseline.csv` 的 142 条有点击 URL，截至 `2026-11-27` 周度回传，Bing API 中有点击的 URL 已增至 **155 条（新增 13 条）**，包括新上线的 `/zh-hant/india/air-suvidha/`（5 点）、`/zh/india/air-suvidha/`（4 点），以及 `/zh/mexico/how-to-fill/`、`/zh/philippines/`、`/zh/indonesia/`、`/dominican/`、`/malaysia/`、`/zh/cambodia/how-to-fill/`、`/zh/japan/how-to-fill/` 等。**`/library/` 有点击 URL 仍严格停留在 6 条**（`/library/cm/`、`/zh/library/bn/`、`/library/sr/`、`/zh/library/sr/`、`/library/eg/`、`/zh/library/tw/`，合计 10 点）。

---

## 三、站内改动时间线复盘（10-12 至 11-24）与风险信号拆解

### 3.1 完整时间线对照

| 日期 | 关键提交 / 事件 | 改动规模 | 对 Bing 影响 | 对 Google Core Update 风险评估 |
|---|---|---|---|---|
| **10-12** | 全站 SEO 审计基线 | 468 个可索引 URL（50 国×3 页×3 语） | 稳步增长 | 基线健康分 75/100，日均 329 展 |
| **10-13** | 全球资料库 `/library/` 生产上线 | **+723 个可索引 URL**，sitemap 从 468 暴涨至 **1,245 页（+166%）** | 几乎无收益（仅 10 点/0.21%） | **极高风险**：58.1% 全站页面变为模板化资料库页，其中 636 页标 `partial`（含 552 待核问题），162 页与 54 国详细指南重叠 |
| **10-14** | 53 国长尾词标题重写 (`6f220d2` 等) | `titles.toml` 54→135 键，中文表单页普遍加「官网」 | 显著推升 Bing 中文点击 | **中风险**：开始将表单页定位向官网导航词偏移 |
| **10-15~23** | 预校验器对齐官方规则 + 照片工具 + 53 国护照入境材料 | 数据与工具补强 | 正向 | **正向**：真正具备差异化与信息增益的改动 |
| **11-06** | **PR #17** (`0a30c53`) 马/新/韩标题分工 | 写入官方主机名 | 强正向 | 局部 |
| **11-06** | **PR #18** (`00dc899` = `6279746` + `0bd07c1`) | ① `changelog` 加 `noindex`；② **477 页首个官网链接框正下方插入联盟条**（`slot="official"`） | 无负面 | **高风险**：在政府入境表单官方出口正下方全站 477 页铺设商业联盟卡（Above-the-fold 商业干扰 + 类似付费中介拦截页的视觉形态），持续至 11-16 才下移 |
| **11-06 & 11-08** | **PR #19 (`ad4fd76`) & PR #23 (`d463b1a`)** | **159 个表单页标题统一写入 `Official Website/官网` + 官方主机名**（核对源码：`50/54` 英文含 `Official Website/Site`，`53/54` 简繁含 `官网/官網`，`41/54` 含政府主机名） | **极大正向**（Bing 点击暴涨 +102%，cn.bing.com 吃透政府裸域名词） | **极高风险（距更新仅 2–4 天）**：在 YMYL 政府服务类目中，第三方站点用 `Thailand Arrival Card (TDAC) Official Website: tdac.immigration.go.th, Free` 作 `<title>`，叠加当时移动端顶栏未写「不隶属政府」、官网框徽章仅写 `Verified/已核实`，极易触发政府冒充/误导性官方标题降权 |
| **11-06** | **PR #21 (`59ea692`)** 53 国枢纽页批量补适用对象段 | 单提交改 132 文件 | 中性偏正 | **低-中风险**：内容本身有官方出处，但同日 6 个 PR 集中改写全站 500+ 文件 + IndexNow 推送，可能加速了更新前全站重抓与重评 |
| **11-09** | `53356e8` `robots.txt` 禁止 `/api/` | 止血 GSC 503/405 报错 | 误让 1 条历史 503 滞留 | 正向技术止血 |
| **11-10** | **Google 2026 年 11 月 Core Update 启动**（10:06 PT） | 预计 2 周（约 11-24 结束） | — | — |
| **11-12** | **Google 展示断崖 -95.7%** | 全站所有页型同日崩盘 | Bing 当日及此后连创新高 | 算法整站重评落地 |
| **11-16** | `3c7adfb` 联盟条移至校验器之后 | 仅余 42 页校验器下方显示，撤出首个官网框下方 | 正向 | 补救及时，但晚于 11-12 评分快照，需等下次 Core Update 才反映 |
| **11-23** | `ae426a2` 移动端补「不隶属任何政府」，徽章改「官方网址已核对」 | 消除移动端隶属歧义 | 无损 | 必要信任止血，同样需等后续更新重评 |

### 3.2 关键风险因子优先级排序【归因推断】

1. **P0（最核心结构拖累）：`/library/` 规模化薄页/半成品页占比过半（58.1%）+ 162 页站内自相残杀**
   - 核对 `data/travel_library_public.json` 证实：249 个目的地中，仅 **28 个（11.2%）为 `verified`**，**212 个（85.1%）为 `partial`**（9 个 `blocked` 已 `noindex`）。全库共 **552 个公开标注的待核问题（`open_questions`）**与 **6 个暂不公开程序**；英文程序正文 ≤250 词的有 45 个目的地（含 9 blocked），≤500 词的有 134 个。
   - 更严重的是：**54 个已有完整 3 页深度指南的国家，同时又各自生成了 3 语 `/library/{iso}/` 共 162 个高度重叠页**。GSC 数据实证：跌前 `/zh-hant/library/my/` 正在与 `/zh-hant/malaysia/` 争抢 `馬來西亞入境`（49 展 @35.2）和 `馬來西亞入境卡`（12 展 @28.3）！
   - Google Core Update（整合 Helpful Content System 与 Scaled Content Abuse 信号）是**主机级评估**：当一个低权重域名里超过 **58% 的索引页是模板批量生成且明确写着「部分核实/待核」的页面**，再叠加上 **33.3% 为 OpenCC 自动转换的繁体镜像页**，整站“高价值原创页占比”被严重稀释，直接连累原本优质的 `/how-to-fill/` 页面被整站压权。
2. **P0（最直接临门诱因）：159 个表单页 `<title>` 自称 `Official Website / 官网` + 此前移动端缺少非政府声明**
   - 50/54 英文表单页标题以 `<Country> ... Official Website: <gov-domain>` 开头，53/54 中文表单页以 `<国家>入境卡官网：` 开头。站在 Google 质量评估指南（QRG）YMYL 政府服务视角，一个与政府无关、站外几乎无权威引用的第三方站点，在 159 个页面标题里集体宣称自己是 `Official Website` 且在首屏官网链接下紧贴商业联盟链接，与付费签证中介的页面指纹高度重合。
3. **P1（窗口期加重项）：11-06 上线的 477 页首屏官网框下联盟条（PR #18）**
   - 虽已于 11-16 撤回并移至校验器之后，但在 11-10~11-12 更新抓取与打分窗口期正处于全站 477 页生效状态。且 GA4 实测全站联盟点击极少（21 天仅 1–2 次），风险收益比极差。
4. **P1（长期天花板）：站外权威（Backlinks / Brand Mentions）与实名 E-E-A-T 缺失**
   - 见第四节。
5. **已排除项【已核事实】**：人工处置（11-18 已查无）、安全问题（Safe Browsing 正常）、robots/noindex 误伤（GSC 抽查 200 且收录 ~1,230 平稳）、11-10 P1 局部改动（全站未改页同日同幅下跌）。

---

## 四、Google SERP 竞争格局、E-E-A-T 短板与 Bing 5xx 定位

### 4.1 代表大词 Google SERP 胜出者对比（2026-12-06 实时检索【已核事实】）

| 查询词 | 当前 Google 前排胜出者 | AI Overview 表现 | 对本站的意义与空间判断 |
|---|---|---|---|
| `tdac thailand official website` | `tdac.immigration.go.th`（官网）、`thaiembassy.org`、`wikipedia.org`、老牌旅游站（`greatvaluevacations`、`placesthailand`） | **直接置顶吐出**官方 URL、免费、提前 3 天与防骗提醒 | **结构性已被官网 + AIO 吃掉**。无权威度的第三方站极难在 Google 抢回该类词。 |
| `mdac malaysia arrival card` | `imigresen-online.imi.gov.my`、`airasia.com`、`traveloka.com`、`moneysmart.sg` | 直接列出豁免名单、72 小时、免费、4 步填写流程与官网链接 | **头部词被官网 + 航司/OTA 巨头垄断**，普通概览指南无生存空间。 |
| `uk eta official application` | `gov.uk`、`blog.gov.uk`、`youtube.com` | 直接给出官方 App、`gov.uk` 入口、£20 费用与防第三方加价警告 | **完全被 `gov.uk` + AIO 吃死**。 |
| `sgac singapore arrival card` | `ica.gov.sg`、`changiairport.com`、`singaporeair.com` | 完整给出官网链接、MyICA App、3 天窗口与豁免规则 | **被政府 + 樟宜机场 + 新航垄断**。 |
| `indonesia e-cd customs declaration all indonesia` | `allindonesia.imigrasi.go.id`、`airasia.com`、`bali.com`、`emerhub.com`、`youtube.com` | 完整总结 All Indonesia 合并流程、海关限额与二维码 | **头部词高竞争**；但实测规则易变（如落地前 2 天 vs 3 天、陆路口岸差异），**精准字段/报错/变化对比仍有长尾切口**。 |
| `provide the address where you live most of the time uk eta`（字段实操词） | **Reddit、Quora**（社区实测问答） | 直接给出结论（填常住地而非英国酒店） | **可抢空间所在！** 该类词是本站跌前真正拿流量的金矿（`/uk/how-to-fill/` 跌前单页 3,823 展 77 点），说明 Google 偏好**真实填表经验、截图/报错原文、交互式校验**，而非泛泛介绍官网。 |

**格局判断**：
- **Google 侧已不可逆失去的空间**：英文头部 `official website` 导航词（已被 `.gov` + AI Overview + 航司/机场彻底覆盖）。继续在 Google 上硬拼「Official Website」标题不但抢不到量，反而制造 YMYL 冒充风险。
- **Google 侧唯一值得抢的空间**：① **超细颗粒度字段排错与报错原文**（`how-to-fill` + 浏览器零上传校验器 + 真实表单截图/字段约束）；② **小众/新上线/规则刚变的表格**（官方教程不全、大站尚未覆盖，如 China Arrival Card 回执、India Air Suvidha / e-Arrival ISD code、Jamaica C5、Panama、繁体港台旅客字段词）；③ **交互工具页**（`/photo-requirements/` 合规照片裁切工具、`/decide/` 决策树）。
- **Bing 侧（尤其 `cn.bing.com`）的独特红利**：内地用户搜索海外政府入境卡时常直接搜中文「XX入境卡官网」或粘贴裸域名（`www.e-arrivalcard.go.kr`、`tdac.immigration.go.th`），Bing 对海外小语种政府官网索引/排序弱且无同等强度的 AIO 截流，使得本站中文表单页成为刚需入口（`official_link_click` 21 天达 331 次，平均停留 172–174 秒，互动率 65%+）。**这是必须死守的现金牛基本盘。**

### 4.2 站外权威与 E-E-A-T 短板【已核事实】

1. **站外品牌提及与权威反链极度匮乏**：Google 检索 `"entrycardguide.com" OR "entrycardguide"` 仅返回 GitHub 仓库（`onlyoasis/entrycardguide`）与本站自身，几乎没有独立媒体、旅游博主、社区 Wiki 或高校/机构页面的自然引用。
2. **匿名运营主体在 YMYL 边缘类目吃亏**：`content/about.md` 虽然技术透明度很高（开源 MIT / CC BY-SA 4.0、Git 核验记录），但**全站没有具名维护者/编辑、无真实人物履历与联系主体、无实拍/实测填表流程截图证据**（甚至多处注明“仅核对公开指引，未完成测试提交”）。在 Google 强化 Experience（第一手实测经验）与 Trust（可追责主体）的 Core Update 中处于明显劣势。

### 4.3 Bing 每日 1 次 5xx 与 4xx 精确根因定位【已核事实】

逐日回查 Bing `GetCrawlStats`（130 天 `2026-07-25..2026-12-05`）并配合线上实测与代码检索，真相如下：

1. **为什么每天固定显示 `5xx = 1`**：
   - 线上实时 HTTP 探测结果：
     - `GET https://entrycardguide.com/api/mcp/account` → **HTTP 503**（`static` 模式下无 D1 绑定）
     - `GET https://entrycardguide.com/api/mcp/whoami` → **HTTP 503**
     - `GET https://entrycardguide.com/api/mcp` → **HTTP 405**（POST-only 路由）
   - 线上回读 `https://entrycardguide.com/mcp/`（及 `/zh/mcp/`、`/zh-hant/mcp/`）发现：**页面正文第 11 行至今仍直接渲染可点击站内超链接 `<a href="/api/mcp/account?lang=en">`**！
   - Bing `CrawlStats` 时间线完全吻合：`10-01..10-09` 全程 `5xx = 0`；`10-10`（MCP 上线 static 模式）起立即跳升为 `5xx = 1 → 2`；`11-09` `layouts/robots.txt` 加入 `Disallow: /api/` 后，`BlockedByRobotsTxt` 从 `0 → 1 → 2`，`5xx` 从 `2 → 1` 并此后每日固定为 `1`（直至 `12-05`）。
   - **机制解释**：Bing `GetCrawlStats` 中的 `Code2xx`（1,270）、`Code301`（19）、`Code5xx`（1）、`BlockedByRobotsTxt`（2）是**站点已知 URL 状态快照计数**（不是每天新撞一次 500）。因为 `robots.txt` 拦截了 `/api/`，Bing 无法再次抓取那条曾返回 503 的 `/api/mcp/account?...` URL，所以其历史 5xx 状态一直挂在账上；同时 `/mcp/` 三语页仍在向爬虫输出该 503 链接。
2. **4xx（0–2/天）与 11-07~11-12 的 `CrawlErrors` 峰值（40–161）**：
   - `CrawlErrors` 在 `11-07`（40）、`11-08`（161）、`11-09`（118）、`11-10`（102）、`11-11`（80）、`11-12`（51）集中出现，随后 `11-13` 起骤降归零（`0–2/天`），且同期 `InIndex` 反而从 `1,171` 稳步涨至 `1,240`。时间点紧跟 11-06 集中上线 6 个 PR（含 `changelog` noindex + IndexNow 推送）与 `AllOtherCodes` 从 `53 → 24` 消化过程，属于历史波动已自愈。零星 `4xx = 0..1` 对应 `/api/mcp`（405）及少量旧废弃路径探测（`is-ivisa-official` 已 301）。
3. **顺带发现的仓库小隐患**：仓库里同时存在 `static/robots.txt`（旧版无 `Disallow: /api/`、缺 `zh-hant` sitemap）与 `layouts/robots.txt`（实际生效版）。虽 Hugo `enableRobotsTXT = true` 使线上生效的是正确版本，但应删除 `static/robots.txt` 避免后续误改。

---

## 五、分阶段处理与恢复方案（硬红线：零损伤 Bing 保护池）

### 5.0 绝对红线：Bing 保护清单升级（142 → 155 条）

任何涉及 `noindex`、删除、合并或修改 `<title>` 的动作，**必须先通过代码级白名单校验**，确保以下 **155 条已观测到 Bing 点击的 URL**（11-23 基线 142 条 + 截至 11-27 新增的 13 条，详见脚本导出清单）与 **Google 幸存页 `/zh-hant/singapore/how-to-fill/`** 默认不被 `noindex`、不被断链、不被贸然改掉高转化标题（尤其是头部 20 个占 Bing 65.9% 点击的页面，如 `/zh/thailand/tdac/`、`/zh/korea/e-arrival-card/`、`/zh/taiwan/twac/`、`/zh/indonesia/e-cd/`、`/india/how-to-fill/`、`/jamaica/c5/` 等）。

### 5.1 动作矩阵：明确「砍什么 / 改什么 / 保什么」

| 策略分类 | 具体对象 | 具体动作 | 预期效果与风险边界 |
|---|---|---|---|
| **坚决砍/收缩（`noindex,follow` + 移出 sitemap）** | 1. **与 54 国详细指南重叠的 `/library/{iso}/`**（162 页，扣除 Bing 有点击保护项：实测 6 条 Bing 资料库页中仅 `/library/eg/` 与 `/zh/library/tw/` 重叠，其余 4 条不重叠 → 可安全 `noindex` **160 页**）<br>2. **无 Bing 点击的 `partial` 状态 `/library/{iso}/`**（共 636 页，扣除 6 条 Bing 保护页 → 可安全 `noindex` **630 页**，含上面重叠的大部分；若连非保护 `verified` 重叠页一并收起，合计可收缩 **~640–717 页**） | **保留 HTML 正常访问（200，不 404，不破坏 MCP 与站内跳转）**，仅在 `content/library/_content.gotmpl` 与 sitemap 模板中为目标页加 `<meta name="robots" content="noindex,follow">` 并移出三语 sitemap；同时页面内仍保留指向对应深度指南的入口链接。 | **收益最大、风险近零**：全站可索引规模从 **1,245 页压缩至 ~528–605 页（减负 51%–58%）**，彻底移除“552 个待核问题半成品页”与 160 页国家自相残杀。Bing 损失理论上限 **0 点击**（全部 6 条有点击资料库页留在保护白名单）。 |
| **坚决修（技术止血）** | 1. `/mcp/`、`/zh/mcp/`、`/zh-hant/mcp/` 的 `/api/mcp/account` 死链<br>2. 孤儿文件 `static/robots.txt` | `static` 模式下 `/mcp/` 三语页移除 `<a href="/api/mcp/account?...">` 超链接（改为纯文本“注册暂未开放”）；删掉未使用的 `static/robots.txt`。如需彻底清掉 Bing 账面 `5xx=1`，可在移除内链并确认静态模式返回 `410`（而非 `503`）后，临时放开 `/api/mcp/account` 让 Bing 抓一次 410 再封回（或直接等待自然过期）。 | 消除 Bing 持续 5xx 告警源头，零影响任何内容页。 |
| **谨慎改（分批去除 Google 冒充风险）** | 1. **非 Bing 保护的英文表单页标题**（`en` 有 54 个表单页，其中 **不在 Bing 高点击池的约 35–40 页**，且这些页在 Google 跌前合计几乎 0 点击）<br>2. **全站所有表单页首屏明确独立定位 + 审视联盟位**<br>3. **E-E-A-T 与实测内容补强** | ① 优先将**非 Bing 保护英文表单页** `<title>` 中的 `Official Website:` / `Official Site:` 改为无歧义表达（例如 `Thailand TDAC Guide: Official Link (tdac.immigration.go.th), Free`），**保留官方主机名但绝不自称“官网”**；<br>② 评估彻底撤除或进一步弱化非刚需页面的 Klook 联盟条（21 天全站仅 2 次点击、0 订单，商业收益近零却增加 YMYL 商业化误判成本）；<br>③ `about.md` / `trust.md` 补具名编辑/维护者介绍与审核流程，头部 10 个 `how-to-fill` 页补**真实官方表单截图（脱敏标注）+ 字段报错原文实录**，强化第一手 Experience 信号；<br>④ 推进站外权威外链（如 GitHub awesome lists、Travel SE、FlyerTalk/AFF 实测答疑、旅游博客/维基参考引用），打破零反链困局。 | 直接命中 Google YMYL 冒充、低信任与 E-E-A-T 短板；由于跳过 Bing 保护池（尤其全量保护 `/zh/` 与 Top 英文表单页），**不损伤 Bing 主力流量**。 |
| **严格保（不动根基）** | 1. **155 条 Bing 有点击 URL**（尤其 60 个 `country-form` + 44 个 `how-to-fill` + `/zh/` 主力词页）<br>2. **Google 幸存页 `/zh-hant/singapore/how-to-fill/`** 与高价值 `how-to-fill` 校验器体系 | 保持 URL、canonical、hreflang、核心字段校验器、中文官网主机名标题不动；继续以 Bing Webmaster + GA4 监控周度点击与 `official_link_click`。 | 守住 3,685+ 点击/28 天的 Bing 增长引擎。 |

### 5.2 分阶段执行路线图

- **Phase 1（第 1 周，零 Bing 风险结构减负 + 技术清理）**：
  1. 导出并固化最新 **155 条 Bing 保护 URL 清单**（写入仓库自动化检查门禁，后续任何 PR 若将白名单 URL 设为 `noindex` 或删除即 CI 失败）。
  2. 将**非保护的 `/library/` `partial` 页与 54 国重叠页**（约 640–717 页）设为 `noindex,follow` 并移出 sitemap，全站索引体量从 1,245 压回 ~530–600 页。
  3. 修复 `/mcp/` 三语页在 `static` 模式下输出 503 `/api/mcp/account` 超链接的问题，删除 `static/robots.txt`。
  4. 按 5.3 节处置 `origin/seo/entrycardguide-20261130-jamaica-c5-form-online-free` PR，并同步本地与 `origin/main`（`77280a9c`）。
- **Phase 2（第 2–3 周，去冒充标题灰度 + 信任/实测内容升级）**：
  1. **非 Bing 保护的英文 `country-form` 页面**（约 35–40 页）去掉标题中自称 `Official Website` / `Official Site` 的措辞，改为 `Official Link & Free Guide (domain)` 口径，同时检查首屏 H1/正文首段是否清晰表明“独立免费指南，下方链接跳转至政府官网”。
  2. 决定是否暂停/撤掉 Klook 联盟条（当前 0 订单且增加 YMYL 噪音），或仅保留页面最底部的透明披露链接。
  3. 选取跌前 Google 流量最大的 Top 8 `how-to-fill` 英文页（`uk`、`china`、`singapore`、`india`、`indonesia`、`thailand`、`malaysia`、`vietnam`），补充真实第一手实测证据（脱敏表单界面关键字段图示、报错原句排查、更新核验记录）与具名维护者署名。
- **Phase 3（第 4 周起，长期权威建设 + 核心更新复查）**：
  1. 持续建设 10–20 条真实高质量站外引用/反链（开源项目列表、旅行论坛深度实操帖、Reddit/Travel SE 解决真实填表报错的引用），提升域级信任信号。
  2. 密切跟踪 **14 天后 Bing 保护池监控**（确认零掉量）与 **下一次 Google Core Update**（历史周期通常 3–4 个月，预计 2027 Q1）前后的 GSC 回升情况；期间不按 Google 日常低噪数据做盲目回滚。

### 5.3 对远端分支 `origin/seo/entrycardguide-20261130-jamaica-c5-form-online-free` 的处置建议

**结论：强烈建议【不要直接合并】，改为【拆分/退回重写】**。核对分支 diff 后发现 3 个硬伤：

1. **直接威胁 Bing Top 11 保护页**：`/jamaica/c5/` 在 Bing 基线中排名全站第 11（**74 点击 / 7,836 展示**）。该 PR 将 `data/seo/titles.toml` 中的标题从：
   - 原：`Jamaica C5 Form Online Official Site: enterjamaica.gov.jm, Free`
   - 改为：`Jamaica C5 Form Online Free: Official Website & Application`
   **删掉了 Bing 用户搜索的政府域名 `enterjamaica.gov.jm`**，直接破坏 Bing 匹配优势。
2. **反而加重 Google YMYL 冒充风险**：新标题写 **`Official Website & Application`**，正文首个 H2 改为 **`## Official Jamaica C5 website: apply online free`**——在一个不接受申请的第三方站点上同时出现 `Official Website`、`Application`、`apply online free`，比原版更容易被 Google 判为误导性政府申请代办站！
3. **误改 160+ 无关繁体页 `lastmod`**：提交 `55d143fd` 因基于不同步的基线重跑同步，把全站 160 多个无关国家的 `.zh-hant.md` 的 `lastmod` 全部从 `2026-10-26` 翻改回 `2026-11-23`，制造全站虚假更新日期噪音。

**正确处置方式**：只保留该分支中 `content/jamaica/c5.md` 的**优质事实正文增量**（独立的非政府说明 kicker、C5 旧版 PDF 不能替代网申的解释、提交后机场自助机扫码流程、11-30 官方来源核对与新 FAQ），**放弃 `titles.toml` 的标题改动、修改 `apply online free` H2 措辞，并重新基于最新 `main` 仅同步牙买加相关派生文件**。

---

## 六、待用户拍板的 4 个关键决策项

以下 4 项均涉及“Google 长期恢复”与“Bing 现有收益 / 短期商业化”之间的权衡，建议由用户确认后再进入下一轮代码实施：

| # | 决策项 | 选项 A（推荐） | 选项 B（保守） | 选项 C（激进） | 风险与复查节点 |
|---|---|---|---|---|---|
| **D1** | **`/library/` 收缩范围**（当前 723 页占全站 58.1%，Bing 仅 10 点） | **【推荐】保留 28 个 `verified` 且不与 54 国重叠的目的地 + 6 条 Bing 有点击保护页（其余 ~660 页全部 `noindex,follow` + 移出 sitemap）** | 仅 `noindex` 与 54 国重叠的 160 页（减负 13%，力度偏弱，仍留 470+ `partial` 页） | 整个 `/library/` 除 6 条 Bing 保护页外全部 717 页 `noindex`（全站最干净，缩至 ~528 页） | Bing 风险近零（6 条有点击全保）；上线 14 天后核对 Bing 收录与 6 页点击，下一次 Google Core Update 看整站回升。 |
| **D2** | **159 个表单页标题是否去掉 `Official Website / 官网`** | **【推荐】分语言+分保护池推进：所有 `/zh/` 与 Bing 保护池暂不动（死守 Bing 3,685 点）；先改 35–40 个非保护英文表单页，去掉 `Official Website` 改为 `Official Link & Free Guide (host)`** | 全部 159 页标题保持不变（Bing 绝对安全，但 Google 冒充嫌疑风险留在场上） | 全站 54 国英文表单页统一去 `Official Website`（保留官方域名），仅 `/zh/` 不动 | 选项 A 零影响 Bing 主力；若 4 周后测试组 Bing 无下滑，再决定是否向其余英文页推开。 |
| **D3** | **联盟卡（Klook / SafetyWing）去留**（当前 21 天仅 2 次点击、0 订单） | **【推荐】在 Google 恢复期彻底暂停全站正文与侧栏 Klook 联盟条（或仅留 `/about/` 与页面最底部纯文字链接），消除 YMYL 商业导流误判** | 维持 11-16 现状（仅在校验器下方、侧栏、页底保留） | 全站移除所有联盟链接直至 Google 恢复 | 当前 0 订单，暂停几乎无财务机会成本；可换取更干净的公益反诈站点信号。 |
| **D4** | **繁体中文 `/zh-hant/` 索引策略**（415 页占 33.3%，Bing 仅 4.3% 点击，但贡献了 Google 90.9% 残余点击） | **【推荐】Phase 1 暂不动核心 54 国繁体页（随 D1 自动收缩 ~220 个繁体 `/library/` 页即可），等下一次 Core Update 后再评估是否收窄低需求繁体国别页** | 立即将除 Bing 19 页 + Google 幸存新加坡页外的繁体页全部 `noindex` | 保持全部繁体页不变 | 选项 A 可先靠 D1 直接砍掉一半以上繁体页面膨胀，同时 100% 保护 `/zh-hant/singapore/how-to-fill/` 与 Yahoo TW/HK 增长（近期已翻倍）。 |

---

## 附录：本轮只读取数与核验记录

- **GSC 切片**：`2026-10-01..2026-12-05`（66 天日度）、`2026-10-22..2026-11-11`（`pages` 858 行 / `queries` 1,920 行 / `query+page` 2,288 行）vs `2026-11-12..2026-12-02`（`pages` 310 行 / `queries` 218 行 / `query+page` 223 行），`dataState=all`。
- **Bing 切片**：`traffic` 133 天、`pages` 1,225 周记录（208 独立 URL，155 有点击）、`queries` 1,800 行、`crawl_stats` 130 天、`crawl_issues` 0 行（API 当前快照为空）、`sitemaps` 3 条均 `Success`。
- **GA4 切片**：`2026-10-22..2026-11-11` vs `2026-11-12..2026-12-02` 按来源媒介与关键事件对比。
- **线上 `curl` 回读（2026-12-06）**：`robots.txt`（生效 `Disallow: /api/`）、`/api/mcp`（405）、`/api/mcp/account`（503）、`/api/mcp/whoami`（503）、`/mcp/`（200，HTML 含 `href="/api/mcp/account?lang=en"`）。
- **新增 13 条 Bing 有点击 URL（相对 2026-11-23 CSV）**：`/zh-hant/india/air-suvidha/`、`/zh/india/air-suvidha/`、`/zh/mexico/how-to-fill/`、`/zh/philippines/`、`/zh/indonesia/`、`/dominican/`、`/mexico/`、`/zh/usa/`、`/turkey/how-to-fill/`、`/zh/new-zealand/`、`/malaysia/`、`/zh/cambodia/how-to-fill/`、`/zh/japan/how-to-fill/`。
