---
layout: home
permalink: /
description: "Research in Human Understanding."
redirect_from:
  - /about/
  - /about.html
---

{% assign study = site.data.education.first %}
<span aria-hidden="true">👋</span> <span class="intro-greeting">Hello, here is {{ site.title | escape }}, a&nbsp;junior computer vision alchemist!</span>

I’m a first-year Ph.D. student in Computer Science and Technology at [{{ study.university }}]({{ study.url }}){:.school-name}.

My research focuses on *Human Understanding*. I’m also interested in *MLLM* and *3D Vision*.

Feel free to [<span class="solid-icon icon-email" aria-hidden="true">&#xf0e0;</span> reach out](mailto:{{ site.author.email }}){:.contact-link} if you share similar interests — let’s learn and grow together!
