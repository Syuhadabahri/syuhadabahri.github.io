---
layout: page
title: Curriculum Vitae
title_id: Daftar Riwayat Hidup
permalink: /cv/
kicker: CV
---
{% assign cv = site.data.cv %}
<div class="cv">
  <header class="cv-head">
    <img class="cv-photo" src="{{ cv.photo | relative_url }}" alt="Syuhada Bahri">
    <div>
      <h2 class="cv-name">{{ cv.name }}</h2>
      <p class="cv-headline"><span class="l-en">{{ cv.headline.en }}</span><span class="l-id">{{ cv.headline.id }}</span></p>
      <p class="cv-contact">{% for c in cv.contact %}<a href="{{ c.url }}">{{ c.label }}</a>{% unless forloop.last %} · {% endunless %}{% endfor %}</p>
      <p class="cv-dl">
        <a class="btn" href="{{ '/assets/files/cv-syuhada-bahri-en.pdf' | relative_url }}" download>CV PDF · English</a>
        <a class="btn ghost" href="{{ '/assets/files/cv-syuhada-bahri-id.pdf' | relative_url }}" download>CV PDF · Bahasa Indonesia</a>
      </p>
    </div>
  </header>

  {% for s in cv.sections %}
  <section class="cv-sec">
    <h2><span class="l-en">{{ s.title.en }}</span><span class="l-id">{{ s.title.id }}</span></h2>
    {% for it in s.items %}
    <div class="cv-item">
      <div class="cv-row">
        <strong><span class="l-en">{{ it.title.en }}</span><span class="l-id">{{ it.title.id }}</span></strong>
        {% if it.date %}<span class="cv-date"><span class="l-en">{{ it.date.en }}</span><span class="l-id">{{ it.date.id }}</span></span>{% endif %}
      </div>
      {% if it.org %}<div class="cv-org"><span class="l-en">{{ it.org.en }}</span><span class="l-id">{{ it.org.id }}</span></div>{% endif %}
      {% if it.desc %}<p class="cv-desc"><span class="l-en">{{ it.desc.en }}</span><span class="l-id">{{ it.desc.id }}</span></p>{% endif %}
    </div>
    {% endfor %}
  </section>
  {% endfor %}
</div>
