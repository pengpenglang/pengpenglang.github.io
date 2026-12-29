# Maintaining Wenpeng Lang’s homepage

Run the commands below from the repository root. The [`zoo/`](../zoo/) directory holds local preview, image processing and validation tools. Jekyll excludes these tools and the documentation from the published site.

## Preview the current site

Install Ruby and Bundler, then run `bundle install` once. Choose a launcher for your shell.

| Shell | Command |
| --- | --- |
| Windows PowerShell | `.\zoo\scripts\run_server.ps1` |
| Bash | `bash zoo/scripts/run_server.sh` |

The Windows launcher looks for Ruby 3.1 in `D:\Ruby31-x64` and then `C:\Ruby31-x64`. For other installations, run `bundle exec jekyll serve --livereload` with Ruby on your PATH.

Open [the local preview](http://127.0.0.1:4000/). LiveReload uses port 35729. Restart the server after changing [the site configuration](../_config.yml).

## Edit the homepage

| What to change | Where to edit |
| --- | --- |
| Profile, introduction and sidebar | [Author settings](../_config.yml), [About](../_pages/about.md), [profile template](../_includes/home-profile.html) and [visitor maps](../_includes/visitor-maps.html) |
| Section order and icons | [Navigation](../_data/navigation.yml) controls the menu and the [home layout](../_layouts/home.html). Each URL fragment matches a template in [`_includes/`](../_includes/). |
| News | [News entries](../_data/news.yml) use `YYYY-MM` for the month. News shows five entries per page, newest first. The last page number updates automatically. All News opens the full list in a dialog that grows to fit the viewport. Use `@venue@` to place the flag and venue in the text. |
| Acceptances | Set `study_count` to an English word such as `One`, `Two` or `Three`. The template highlights it in red and handles singular and plural forms. The roles `1st Author` and `1st Student Author` use “I led”. Other roles use “I contributed to”. Put the ranking and any presentation label in `details`. |
| Venue websites | [Conference links](../_data/conferences.yml) and [journal links](../_data/journals.yml) are keyed by venue name and shared by News, Publications and Service. Keep labels such as `Oral` in the paper’s `presentation` field. Venues without a URL stay as plain text. |
| Publications | [Papers and resources](../_data/publications.yml) drive the year filter. The first link is also the title link. Comic previews use a `preview` prefix and a `pages` count, starting with `-1.jpg`. |
| Education and service | Match `school` in [experience](../_data/experience.yml) to an `id` in [education](../_data/education.yml). Edit [reviewing](../_data/reviewing.yml) and [awards](../_data/awards.yml) separately. |
| Friends and interests | [Friends](../_data/friends.yml) and [miscellaneous](../_data/miscellaneous.yml) |
| Styling and animation | [Theme and image shading](../assets/academic-glass.css), [section styles](../assets/sections.css) and [the roaming octopus](../assets/ascii-ocean.js) |

The [octopus chat panel](../assets/js/guppy-chat.js) starts its [worker](../assets/js/guppy-worker.js) on the first message. The worker loads the [local model and runtime](../assets/guppy/) and shuts down after two idle minutes with the panel closed.

## Refresh profile metrics

The [workflow](../.github/workflows/google_scholar_crawler.yaml) schedules both metrics daily at 06:43 UTC (14:43 in Beijing). To refresh them manually, open **Actions → Update profile metrics → Run workflow**. Each source has its own step. A failed step marks the run as failed and keeps that source’s previous count and check date. The other step can still publish its result to `google-scholar-stats`.

Local previews use the [checked-in snapshot](../_data/profile_metrics.json). The live site starts with this snapshot and checks the data branch in the background. The browser revalidates the counts on each visit and checks GitHub directly if the CDN returns incomplete data or either check date is behind today in Beijing. Hover over a badge to see its last successful check date.

To update the snapshot locally, run `pwsh -File ./google_scholar_crawler/update-metrics.ps1` with PowerShell 7. Use `-StarsOnly` or `-CitationsOnly` to refresh just one source. The script reads the GitHub and Scholar accounts from `_config.yml`. It counts each public, non-fork repository once across the personal account and publicly listed organizations. Organization totals include other contributors’ work.

## Rebuild responsive images

Normal preview and deployment only require Jekyll and its gems. When replacing an original in [`assets/images/`](../assets/images/), update the [image recipes](../zoo/performance/images.cjs) as needed. Install the Node.js dependencies once and rebuild the WebP copies.

```sh
npm --prefix zoo/performance ci --registry=https://registry.npmmirror.com
npm --prefix zoo/performance run build
```

After Jekyll finishes rebuilding, run `npm --prefix zoo/performance test`. Commit the [generated images](../assets/images/web/) together with the [image manifest](../_data/responsive_images.json).

## Previous homepage

The [archived Chinese guide](README-zh.md) includes the original setup notes and later migration details. The [Homepage v1.0.0 release](https://github.com/pengpenglang/pengpenglang.github.io/releases/tag/v1.0.0) contains a complete copy of the site before the redesign.
