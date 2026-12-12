---
layout: default
description: Personal academic homepage of Peer Rheinboldt, with research on efficient language model inference and interests across machine learning and computer science.
social_links:
  - label: GitHub
    url: https://github.com/peer-rh
  - label: Google Scholar
    url: https://scholar.google.com/citations?user=YmxzhfYAAAAJ&hl=en
  - label: LinkedIn
    url: https://www.linkedin.com/in/peer-rheinboldt/
  - label: Email
    url: mailto:prheinboldt@ethz.ch
---

<section class="profile">
  <header>
    <h1>{{ site.author.name }}</h1>
    <p class="role">{{ site.author.role }} at <strong>{{ site.author.affiliation }}</strong></p>
  </header>
  <div class="portrait">
    <img class="nocturne" src="{{ '/assets/profile/night.webp' | relative_url }}"
         width="760" height="760" alt="Night portrait of {{ site.author.name }}">
    <img class="ink" src="{{ '/assets/profile/ink.webp' | relative_url }}"
         width="760" height="760" alt="Pen and ink portrait of {{ site.author.name }}">
  </div>
  <div class="bio">
    <p>I’m interested in machine learning and enjoy exploring a broad range of topics across AI and computer science. My current research looks at how to make language model inference more efficient.</p>
    <div class="social-links">
      {% for link in page.social_links %}
        <a href="{{ link.url }}">{% include social-icon.html label=link.label %}{{ link.label }}</a>
      {% endfor %}
    </div>
  </div>
</section>

<section class="research">
  <h2>Recent publications</h2>
  {% assign papers = site.publications | sort: "date" | reverse %}
  {% for paper in papers limit:2 %}
  <article>
    <h3><a href="{{ paper.url | relative_url }}">{{ paper.title }}</a></h3>
    {% capture author %}<strong>{{ site.author.name }}</strong>{% endcapture %}
    <p>{{ paper.authors | replace: site.author.name, author }}</p>
    <p class="venue">{{ paper.venue }}{% unless paper.venue contains paper.year %} · {{ paper.year }}{% endunless %}</p>
    {% include publication-links.html publication=paper %}
  </article>
  {% endfor %}
</section>

<section class="news">
  <h2>News</h2>
  <ul class="news-list">
    <li><strong>Aug 2026</strong> <a href="{{ '/publications/treeflash/' | relative_url }}">TreeFlash</a> is accepted to Findings of EMNLP 2026.</li>
    <li><strong>Jul 2026</strong> Tencent's <a href="https://arxiv.org/abs/2607.25852">AngelSpec</a> adopts a TreeFlash-inspired AR-conditioning head.</li>
    <li><strong>Mar 2026</strong> <a href="{{ '/publications/steering-pretrained-drafters/' | relative_url }}">Steering Pretrained Drafters During Speculative Decoding</a> appears at AAAI-26.</li>
  </ul>
</section>
