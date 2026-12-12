---
layout: page
title: CV
permalink: /cv/
pdf: /assets/files/cv.pdf
article_class: cv
---

{%- comment -%}
  The PDF is this page printed with headless Chrome: run scripts/build-cv-pdf.sh.
  Links use absolute_url so they still work inside the PDF.
{%- endcomment %}
<header class="cv-print-header">
  <p class="cv-name">{{ site.author.name }}</p>
  <p>Zürich, Switzerland<span class="cv-sep">|</span><a href="mailto:{{ site.author.email }}">{{ site.author.email }}</a></p>
  <p><a href="{{ '/' | absolute_url }}">peer-rh.github.io</a><span class="cv-sep">|</span><a href="https://github.com/{{ site.author.github }}">github.com/{{ site.author.github }}</a><span class="cv-sep">|</span><a href="{{ site.author.scholar }}">Google Scholar</a></p>
</header>

## Education

{% include cv-entry.html title="ETH Zürich" role="MSc Data Science" date="Sep 2025 – present" %}

Average grade: 5.43 / 6.0 · Expected graduation: Sep 2027

{% include cv-entry.html title="ETH Zürich" role="BSc Computer Science" date="Sep 2022 – Sep 2025" %}

Average grade: 5.31 / 6.0

## Publications

- **Peer Rheinboldt**, Frédéric Berdoz, and Roger Wattenhofer (2026). [TreeFlash: Parallel AR-Approximation for Faster Speculative Decoding]({{ '/publications/treeflash/' | absolute_url }}).<br>
   *Findings of EMNLP 2026* · [arXiv](https://arxiv.org/abs/2606.03819) · [Code](https://github.com/ETH-DISCO/TreeFlash)
- Frédéric Berdoz, **Peer Rheinboldt**, and Roger Wattenhofer (2025). [Steering Pretrained Drafters During Speculative Decoding]({{ '/publications/steering-pretrained-drafters/' | absolute_url }}).<br>
   *AAAI 2026* · **Oral** · [arXiv](https://arxiv.org/abs/2511.09844) · [Code](https://github.com/ETH-DISCO/SD-square)<br>
   <span class="cv-note">Also presented at the NeurIPS 2025 workshops FPI and SPIGM.</span>
{: .cv-publications}

## Research Experience

{% include cv-entry.html title="TreeFlash" url="/publications/treeflash/" note="MSc research project, grade 6.0 / 6.0" role="DISCO Group (Prof. Roger Wattenhofer), ETH Zürich · Supervisor: Frédéric Berdoz" date="Feb 2026 – Jun 2026" %}

- Developed a lightweight autoregressive approximation for parallel tree drafting.
- Led method development, implementation, experiments, and manuscript writing.
- Achieved 12% higher block efficiency and 9% higher speedup over marginal tree drafting.
- Adopted in Tencent's [AngelSpec](https://arxiv.org/abs/2607.25852).

{% include cv-entry.html title="SD<sup>2</sup>" url="/publications/steering-pretrained-drafters/" note="Bachelor's thesis, grade 6.0 / 6.0" role="DISCO Group (Prof. Roger Wattenhofer), ETH Zürich · Supervisor: Frédéric Berdoz" date="Feb 2025 – Sep 2025" %}

- Co-developed a lightweight steering vector, computed from verifier hidden states, that aligns pretrained drafters.
- Implemented the full system and co-wrote the paper.
- Increased accepted tokens by up to 35% (sampling) and 22% (greedy) over offline alignment.

## Teaching & Work

{% include cv-entry.html title="Ringier" role="Working Student, DevOps Engineering" date="Dec 2024 – present" %}

- Integrating AI into internal workflows, including customer-service tooling and private chatbots for internal use.

{% include cv-entry.html title="ETH Zürich" role="Teaching Assistant, Analysis II" date="Sep 2024 – Dec 2024" %}

- Led weekly exercise sessions for two groups of students and graded their problem sets.

{% include cv-entry.html title="MoveFast GmbH" role="Data Science Intern, Berlin" date="Feb 2019" %}

- Developed an NLP classification model in Python, plus a Flask web app for managing data and comparing experiments.

## Awards & Activities

{% include cv-entry.html title="ASSIST Scholarship" role="Exchange year at McCallie High School, Chattanooga, TN, USA" date="2019 – 2020" %}

{% include cv-entry.html title="Mathematische Schülergesellschaft „Leonhard Euler“" role="Mathematics program for school students, Berlin" date="2016 – 2019" %}

## Languages

German (native), English (fluent)
