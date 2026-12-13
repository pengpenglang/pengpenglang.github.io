> **Archived Chinese guide.** This guide started with the old AcadHomepage site and includes later migration notes. See the [original v1.0.0 guide](https://github.com/pengpenglang/pengpenglang.github.io/blob/v1.0.0/docs/README-zh.md) for the previous homepage or the [current maintenance guide](README.md) for today's site.

<h1 align="center">
AcadHomepage
</h1>

<div align="center">

[![](https://img.shields.io/github/stars/RayeRen/acad-homepage.github.io)](https://github.com/RayeRen/acad-homepage.github.io)
[![](https://img.shields.io/github/forks/RayeRen/acad-homepage.github.io)](https://github.com/RayeRen/acad-homepage.github.io)
[![](https://img.shields.io/github/issues/RayeRen/acad-homepage.github.io)](https://github.com/RayeRen/acad-homepage.github.io)
[![](https://img.shields.io/github/license/RayeRen/acad-homepage.github.io)](https://github.com/RayeRen/acad-homepage.github.io/blob/main/LICENSE)  | [English README](../README.md)

</div>

<p align="center">一个现代、响应式的个人学术主页</p>


<p align="center">
    <br>
    <img src="./screenshot.png" width="100%"/>
    <br>
</p>

一些例子：
- [样例页面](https://rayeren.github.io/acad-homepage.github.io/)
- [作者的个人主页](https://rayeren.github.io/)

## 主要特点
- **自动更新谷歌学术引用**: 借助谷歌学术爬虫和github action功能，本仓库可以自动更新作者的引用数和论文引用数。
- **支持谷歌Analytics**: 你可以通过简单的配置来实现使用谷歌Analytics跟踪网页的流量。
- **响应式的**: 此主页会针对不同的屏幕尺寸自动调整布局。
- **美观而简约**: 此主页美观而简约，适合个人学术主页的搭建。
- **搜索引擎优化**: 搜索引擎优化 (SEO) 帮助搜索引擎轻松找到您在主页上发布的信息，然后将其与类似网站进行排名，并获得排名优势。

## 快速开始

1. Fork本仓库到`USERNAME/USERNAME.github.io`，其中`USERNAME`是你的github用户名。
1. 设置 `_config.yml` 中的 `author.googlescholar` 和 `author.github`，详见下方的个人栏统计说明。
1. 使用 [favicon-generator](https://redketchup.io/favicon-generator)生成favicon（网页icon文件），并下载所有文件到`REPO/images`。
1. 修改主页配置文件[_config.yml](../_config.yml):
    1. `title`: 主页标题
    1. `description`: 主页的描述
    1. `repository`: USER_NAME/REPO_NAME
    1. `google_analytics_id` (可选的): 谷歌Analytics ID
    1. SEO相关的键值 (可选的): 从搜索引擎的控制台里获得对应的ID (例如：Google, Bing and Baidu)，然后粘贴到这里。
    1. `author`: 主页作者信息，包括其他网页、Email、所在城市、大学等。
    1. `google_scholar_stats_use_cdn` 控制正式站点是否优先从 jsDelivr 获取统计数据。
    1. 更多的配置信息在注释中有详细描述。
1. 在 [_pages/about.md](../_pages/about.md) 编辑首页简介，在 [_data](../_data) 维护各章节。
1. 你的主页将会被部署到`https://USERNAME.github.io`.

## 维护当前主页

首页使用 [_layouts/home.html](../_layouts/home.html) 渲染。[导航配置](../_data/navigation.yml) 同时控制导航栏和章节顺序。例如 `/#friends` 对应 `_includes/friends.html`，人物资料来自 `_data/friends.yml`。

| 修改内容 | 位置 |
| --- | --- |
| 姓名、邮箱、头像和社交账号 | `_config.yml` 中的 `author` |
| 章节图标、奖项图标和标签页图标 | `_data/navigation.yml`、`_data/awards.yml` 中的 `emoji` 和 `assets/images/favicon.ico` |
| 个人简介、左侧作者栏 | `_pages/about.md` 和 `_includes/home-profile.html`。宽屏下访客地图位于作者栏底部，窄屏下移到正文后方 |
| 新闻和朋友的表情 | `_data/news.yml` 和 `_data/friends.yml` 中每条记录的 `emoji` 字段。新闻的 `flag` 和 `venue` 对应国旗和会议名，模板将它们放在 `text` 的 `@venue@` 位置。国旗使用本地 Twemoji Country Flags 字体 |
| 新闻和论文 | `_data/news.yml` 和 `_data/publications.yml`。新闻按 `month`（YYYY-MM）从新到旧显示，同月按文件中的顺序排列。首页保留最近 5 条，点击 All news 可在当前页浏览全部。论文的第一条链接也是标题链接，年份筛选自动生成 |
| 论文资源图标和站内预览 | `_includes/resource-icon.html` 按链接名称选择 emoji。海报使用站内图片路径，漫画使用 PDF 原文件地址、`preview` 图片路径前缀和 `pages` 页数。第 1 页采用 `前缀-1.jpg` 命名，后续页面依次递增 |
| 教育、经历、审稿和获奖 | `_data/experience.yml` 中的 `school` 对应 `_data/education.yml` 中的 `id`，审稿和获奖分别在 `_data/reviewing.yml` 和 `_data/awards.yml` |
| 爱好和朋友 | `_data/miscellaneous.yml` 和 `_data/friends.yml` |
| 主题、章节样式和小章鱼背景 | `assets/academic-glass.css`、`assets/sections.css` 和 `assets/ascii-ocean.js`。单只章鱼在可视区域内随机游动，靠近文字自动变淡，可从空白处拖动 |
| 深色模式图片亮度 | `assets/academic-glass.css` 中的 `--image-shade`、`--portrait-shade`、`--focus-shade` 控制普通图片、头像和放大图片的遮光程度 |
| 地图和聊天 | `_includes/visitor-maps.html`、`_includes/guppy-chat.html` 和 `assets/js/guppy-chat.js`。模型与浏览器运行库在 `assets/guppy/` |

首页布局、动效和 Outfit 字体参考了 [Rongsheng Wang 的主页模板](https://github.com/w-r-s/w-r-s.github.io)。字体和聊天运行库的许可证随对应文件保存。国旗图案来自 Twitter 及其他贡献者的 [Twemoji](https://github.com/twitter/twemoji)，使用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。本站使用 [country-flag-emoji-polyfill](https://github.com/talkjs/country-flag-emoji-polyfill) 提供的未修改字体文件。

## 个人栏统计

- 蓝色徽章显示 Google Scholar 的累计引用次数。橙色徽章合计个人账号及其公开加入的组织名下所有公开非 Fork 仓库收到的 Star，按仓库 ID 去重。组织统计覆盖整个组织，包含多人协作的成果。各账号的小计保存在 `_data/profile_metrics.json` 的 `stars.owners` 中。
- 在仓库根目录使用 PowerShell 7 执行 `pwsh -File ./google_scholar_crawler/update-metrics.ps1` 即可更新本地快照。追加 `-StarsOnly` 可只更新 GitHub。脚本从 `_config.yml` 读取账号，无需 Python 和额外密钥。
- GitHub Actions 中的 `Update profile metrics` 在默认分支启用后，每天更新 Star，每周一同时检查引用。也可手动运行。任务将 `profile_metrics.json` 写入 `google-scholar-stats` 分支，需要仓库允许 Actions 写入该分支。主分支不随定时任务产生提交。
- 如果某一来源超时或返回无效数据，保留该项最近一次成功的结果。正式主页先显示随站点构建的快照，再读取数据分支。悬停在徽章上可查看统计范围与最近核对日期（北京时间）。本地预览只使用本地快照。

## 图片和组件性能

图片原件保留在 `assets/images`。列表按屏幕分辨率使用 `assets/images/web` 下的 WebP 副本。论文插图点开仍显示原图，海报默认使用 2400 像素宽的预览，右上角的箭头可打开原文件。更新同名原图时请重新生成对应副本，新增图片也可直接使用原图。

普通 Jekyll 预览和部署不需要 Node.js。更新图片时，可以在 `zoo/performance/images.cjs` 中调整文件名和宽度，并在仓库根目录运行以下命令。将生成的图片和 `_data/responsive_images.json` 一起提交。等 Jekyll 重新构建完成后运行最后一行检查生成结果。

```sh
npm --prefix zoo/performance ci --registry=https://registry.npmmirror.com
npm --prefix zoo/performance run build
npm --prefix zoo/performance test
```

Guppy 的面板由 `assets/js/guppy-chat.js` 管理，首次发送消息才启动 `guppy-worker.js` 加载模型。关闭面板并空闲两分钟后会释放工作线程。聊天记录只保留在当前页面，刷新后清空。小章鱼在浏览器空闲时启动，切换标签页或打开弹窗时暂停。访客地图和 Scholar 统计独立于 Google Analytics，后者需要在 `_config.yml` 中填写独立的统计 ID。

## 本地调试

1. 使用`git clone`将本项目克隆到本地。
1. 安装Jekyll的构建环境，包括`Ruby`、`RubyGems`、`GCC`和`Make`。可参考[该教程](https://jekyllrb.com/docs/installation/#requirements)。
1. 在 Windows 的项目目录中用 PowerShell 运行 `.\zoo\scripts\run_server.ps1`。在 Bash 中运行 `bash zoo/scripts/run_server.sh`。只需启动一次，预览和自动刷新分别使用端口 `4000` 和 `35729`。修改 `_config.yml` 后，在启动预览的终端按 `Ctrl+C` 停止服务再重新运行。
1. 在浏览器里打开 [http://127.0.0.1:4000](http://127.0.0.1:4000)。如果你修改了网页的源码，服务器会自动重新编译并刷新页面。
1. 当你修改完毕你的页面以后, 使用`git`命令，`commit`你的改动并`push`到你的github仓库中。

# Acknowledges

- AcadHomepage incorporates Font Awesome, which is distributed under the terms of the SIL OFL 1.1 and MIT License.
- AcadHomepage is influenced by the github repo [mmistakes/minimal-mistakes](https://github.com/mmistakes/minimal-mistakes), which is distributed under the MIT License.
- AcadHomepage is influenced by the github repo [academicpages/academicpages.github.io](https://github.com/academicpages/academicpages.github.io), which is distributed under the MIT License.
