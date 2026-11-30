# 牙买加 C5 英文专页优化与交接（2026-11-30）

## 本次范围

仅优化既有英文 `/jamaica/c5/` 与英文国家页内链。没有新增 free、online 或 PDF 同义词页面，没有修改路由、中文正文或 sitemap 配置。未提交、推送、部署，也未写当前 worktree 以外的文件。

- `content/jamaica/c5.md`：标题、H1 源标题、首屏独立指南声明、免费官方入口、服务费区别、机场入境旅客适用范围、30 天窗口、准备清单、填写步骤、PDF 与电子申报区别、确认邮件及机场回执。政策与费用段落附官方链接和 2026-11-30 核查日期；六项 FAQ 同步到结构化数据。
- `content/jamaica/_index.md`：用明确描述免费在线申报、官方入口与 PDF 说明的锚文本链接专页。专页保留逐字段教程 `/jamaica/how-to-fill/` 和国家页回链。
- `data/seo/titles.toml`：修正实际生效的英文搜索标题覆盖，避免只改 front matter 而搜索标题未变。
- `data/official_urls/jamaica.toml`：逐条记录来源核查方式与日期，新增官方抵达流程资料及旧 PDF 的引用入口。未重新核验旧字段数字约束，记录中明确保留此边界。
- `functions/_mcp/snapshot.js`：用仓库现有 `gen:mcp` 重新生成来源投影。
- [GSC 原始请求与响应](2026-11-30-jamaica-c5-gsc-baseline.json)：上线前基线及已索引版本检查。

## 官方证据和限制

核查日期为 2026-11-30，未使用旅客身份完成邮箱验证或提交真实申报。

| 来源 | 支持内容 | 获取边界 |
| --- | --- | --- |
| [当前政府表单](https://enterjamaica.gov.jm/?language=en-US) | 邮箱验证提示与公开字段 | 仅读公开内容，未进入真实提交结果 |
| [牙买加海关旅客公告](https://jca.gov.jm/individual/passenger/) | 机场入境旅客电子申报、访客与居民免费、正文指向 .gov.jm | 页面另有旧 .com 按钮；本任务使用正文的当前政府入口 |
| [JIS 2024-05-31 抵达指南](https://jis.gov.jm/travellers-urged-to-complete-c5-form-before-arrival/) | 最早提前 30 天、机场协助、确认与 kiosk 回执 | 已读完整文章；这是官方已发布流程，未现场实测机场现状 |
| [JIS 表单说明](https://jis.gov.jm/information/get-the-facts/the-goj-online-immigration-form-travel-with-ease/) | 提交后确认邮件 | 直接请求 403，核对官方文章的搜索索引正文；文章日期 2023-10-12 |
| [PICA 第三方警示](https://jis.gov.jm/no-third-party-contracted-to-provide-online-immigration-passenger-declaration-form/) | 免费、未委托第三方、电子表替代纸表 | 直接请求超时，核对官方文章的搜索索引正文；文章日期 2023-09-07 |
| [旧版 C5 PDF](https://jca.gov.jm/wp-content/uploads/2020/07/C5new.pdf) | 官方网站仍能下载两页空白纸表 | “仍可下载”不证明现在可替代电子提交；该结论结合现行海关电子申报公告与 PICA 替代纸表公告，不扩展到邮轮或特殊应急流程 |

需更高强度人工回源时，优先重开上表两个直接抓取失败的 JIS 页面。不能把文章核查说成真实申请、邮件送达或机场通关测试。

## 上线前 GSC 基线

通过已登记的 `seo-ops` 只读接口查询 `entrycardguide`。范围 `2026-10-31..2026-11-27`（含首尾 28 天），时区 `America/Los_Angeles`；`type=web`、`dataState=final`、`scope=site`、精确 HTTPS origin，不加国家或设备筛选。API 不保证完整导出；本轮 `nextStartRow=null`，不能据此把未返回查询记为零。

九个查询先按原任务去重，再用 JSON 中保存的锚定正则筛选；同义词月搜索量不相加。本轮没有重新购买或核验关键词搜索量指标。

| 返回查询 | 落地页 | 展示 | 点击 | 平均排名 |
| --- | --- | ---: | ---: | ---: |
| jamaica c5 | /jamaica/ | 51 | 0 | 20.0392 |
| jamaica c5 | /jamaica/c5/ | 11 | 0 | 17.6364 |
| jamaica c5 form online free | /jamaica/ | 1 | 0 | 37 |

其他七个查询未返回行，状态是“未返回”，并非已验证的零展示。查询筛选覆盖全站落地页，后续若出现其他落地页也要保留。

另以 `dimensions=[page]` 查询两个页面的全部查询表现（不加上述关键词筛选），用于区分页面整体与词群：

| 页面 | 展示 | 点击 | 平均排名 |
| --- | ---: | ---: | ---: |
| /jamaica/ | 77 | 1 | 19.0779 |
| /jamaica/c5/ | 24 | 0 | 20.75 |

所以“专页承接不足”仍是待观察假设，不能用国家页的 20.0 代替专页排名。单独 page 查询与 query×page 查询覆盖不同，不能混加。

Google 已索引版本检查返回 `PASS`、`INDEXING_ALLOWED`、`robotsTxtState=ALLOWED`，Google 与用户 canonical 均为专页自身。最后抓取为 `2026-11-04T18:10:31Z`；这不是当前候选版本的 HTTP 验证。

## 验证结果

- `hugo --environment production --minify --renderToMemory --cacheDir "$PWD/.cache/hugo"`：通过，EN/ZH/繁体分别构建 487/485/485 页，无生产输出目录写入。
- 使用临时布局挂载，仅在原 `baseof.html` 的 head 调用处捕获真实 `head.html` 返回值及原页面 `.Content`；生产模式内存渲染通过。对牙买加三语共 9 页检查：self canonical、`index,follow`、四项 hreflang（含 x-default）、所有 JSON-LD 可解析；另检查英文实际搜索标题、H1 源标题、首屏声明源、官方入口、PDF 引用、国家页/字段教程内链、六项 FAQ。检查通过。临时文件位于已忽略的 `.cache/`，不修改正式模板。
- `npm run check:mcp`：通过，54 国快照与来源一致。
- `npm run test:mcp`：通过，642/642。
- `npm run check:public-library`：通过，249 个目的地记录。
- `npm run check:library-ui`：通过。
- `git diff --check`：通过。
- `npm run sync:zh-hant`：执行成功，但发现原有 156 个派生页只变更 lastmod 日期。逐文件确认没有其他差异后，恢复了这批本任务未修改的派生文件。原 checkout 的日期与生成器按 Git 日期推导的结果不一致；例如泰国 TDAC 繁体文件原为 2026-10-26，源页 Git 日期为 2026-11-23。未把全站日期漂移混入本任务。
- `npm run prebuild:prod`：未通过，因上述原有 156 个繁体日期不一致被 `check:zh-hant` 拦截。不是本次英文修改产生的翻译缺失。
- 存储守卫 0.5 GiB 峰值预算预检失败：`diskutil 查询失败`，底层提示无法使用 DiskManagement framework。未绕过守卫运行磁盘版 `build:prod`。构建缓存和临时文件留在当前工作树。
- `npm run check:seo`：未通过，因没有磁盘构建的 `public-release/404.html`；`npm run check:growth` 同样缺少 `public-release/uk/how-to-fill/index.html`。两者都不能记为通过。
- 本地 `hugo server --renderToMemory` 被沙箱以 `bind: operation not permitted` 拒绝监听。候选页的实际 HTTP 200 尚未验证；内存渲染通过不能替代这项验收。

## 调度端待办与 28 天复查

本任务尚未达到完整发布前验收。主控需先处理原有繁体日期门禁，在可调用 DiskManagement 的环境完成存储预检，重新运行 `npm run build:prod && npm run check:seo && npm run check:growth`。在本地或受控预览中回读专页 HTTP 200、robots/X-Robots-Tag、canonical 及三语 sitemap，再决定发布。禁止把现有线上页或 11 月 4 日的 GSC 抓取当作候选版本验证。

发布由调度程序负责。保存真实上线时间、版本、HTTP 验证结果，再设置复查日期；本轮没有创建任何外部定时任务。

复查口径：

1. 复用基线 JSON 的两个 `request`，只替换日期，保留九个查询的精确正则、维度、站点 origin、Web、final、时区及国家/设备无筛选口径。分页直到 `nextStartRow=null`，保留 API 不完整导出的限制。
2. 以上线后的第一个完整 GSC 日为起点，连续统计 28 个完整日。满 28 天且数据已最终化后取数；例如 11 月 30 日上线，可取 12 月 1–28 日，实际取数需等待末日 final 数据。
3. 分别报告国家页、C5 专页与其他落地页的展示、点击、CTR 和平均排名；保留逐查询×落地页原始行。页面整体表现另报，不用它代替词群表现。
4. 比较词群落地页分布与两页表现，未返回数据不写零。排名提升不是发布验收前提，也不能仅凭此次小样本推断优化因果。

本轮是被委派的执行任务，且授权仅限当前目录，因此未运行 Registry 写入脚本。待主控按 `entrycardguide` 记录：英文 C5 内容优化、官方来源与基线文件、642 项 MCP 测试通过、内存渲染通过、原有繁体日期及沙箱构建/HTTP 限制、未提交/推送/部署。可由主控调用 `ruby /Users/lzc/Projects/project-registry/scripts/registry_log.rb entrycardguide` 补记，不得记录为已上线。
