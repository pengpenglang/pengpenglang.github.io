# 🐙 Wenpeng Lang’s Academic Homepage

[Visit my homepage](https://pengpenglang.github.io/) · [Google Scholar](https://scholar.google.com/citations?user=bv9o5nQAAAAJ&hl=zh-CN) · [Maintenance guide](docs/README.md)

Hi, I’m [Wenpeng Lang](https://github.com/pengpenglang), a Ph.D. student at Zhejiang University. I study *Human Understanding*, with a focus on gait recognition. This repository contains the source for my personal academic homepage, built with Jekyll and hosted on GitHub Pages.

## 🌱 Crawl, fork, and reuse

You’re welcome to crawl my public research updates, fork this repository, and adapt the template for your own homepage. If you’re collecting publication metadata, [publications.yml](_data/publications.yml) and [news.yml](_data/news.yml) are easier to parse than the rendered page.

To make the site your own, start with [the site settings](_config.yml), [the introduction](_pages/about.md), and [the section data](_data/). Remember to replace my portrait, signature, profile links, and [visitor map IDs](_includes/visitor-maps.html) with yours.

## 🛠️ Local preview

With Ruby and Bundler installed, run these commands from the repository root.

```sh
bundle install
bundle exec jekyll serve --livereload
```

Open [localhost:4000](http://localhost:4000/) to preview your changes. After installing the dependencies, you can also start the preview with [PowerShell](zoo/scripts/run_server.ps1) or [Bash](zoo/scripts/run_server.sh).

## 🗂️ Previous homepage (v1.0.0)

The [Homepage v1.0.0 release](https://github.com/pengpenglang/pengpenglang.github.io/releases/tag/v1.0.0) preserves my original AcadHomepage-based site before the redesign. The [Chinese maintenance guide for v1.0.0](https://github.com/pengpenglang/pengpenglang.github.io/blob/v1.0.0/docs/README-zh.md) applies only to that version.

## 💙 Acknowledgements

Thank you to the authors and contributors who shared their work and made this homepage possible.

- [Rongsheng Wang’s homepage](https://github.com/w-r-s/w-r-s.github.io) inspired the layout, navigation, animations, and News archive.
- [AcadHomepage](https://github.com/RayeRen/acad-homepage.github.io) provided the Jekyll foundation for my original site.
- [GuppyLM](https://github.com/arman-bd/guppylm) powers the little chat companion in the corner.

The site code is available under the [MIT License](LICENSE). Please retain the license notice when reusing it and respect the original terms of third-party assets and research materials.
