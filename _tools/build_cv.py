"""Membuat CV PDF (EN dan ID) dari _data/cv.yml.
Jalankan dari folder repo:  python3 _tools/build_cv.py
Butuh: pyyaml, jinja2, playwright + Chrome/Chromium."""
import base64, pathlib, yaml, jinja2
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
cv = yaml.safe_load((ROOT / '_data/cv.yml').read_text(encoding='utf-8'))
photo = base64.b64encode((ROOT / cv['photo'].lstrip('/')).read_bytes()).decode()

TPL = jinja2.Template(r"""<!doctype html><html lang="{{ L }}"><head><meta charset="utf-8"><style>
@page { size: A4; margin: 16mm 16mm 14mm; }
* { box-sizing: border-box; }
body { font: 9.6pt/1.42 "Inter", "DejaVu Sans", sans-serif; color: #1b2430; margin: 0; }
a { color: #0e6f74; text-decoration: none; }
.head { display: flex; gap: 16px; align-items: center; padding-bottom: 10px; border-bottom: 2px solid #0e6f74; margin-bottom: 4px; }
.head img { width: 25mm; height: 33mm; object-fit: cover; border-radius: 2mm; }
h1 { font: 600 21pt/1.1 "Inter Display", "Inter", sans-serif; margin: 0 0 3px; letter-spacing: -.01em; }
.headline { color: #4a5a68; margin: 0 0 4px; }
.contact { font-size: 9pt; margin: 0; }
h2 { font: 600 10.5pt "Inter", sans-serif; text-transform: uppercase; letter-spacing: .08em; color: #0e6f74;
     margin: 12px 0 5px; padding-bottom: 2px; border-bottom: 1px solid #d5dde3; }
.item { margin: 0 0 6px; break-inside: avoid; }
.row { display: flex; justify-content: space-between; gap: 12px; }
.date { color: #5d6b77; white-space: nowrap; font-size: 8.8pt; }
.org { color: #4a5a68; }
.desc { margin: 1px 0 0; }
.keep { break-inside: avoid; }
</style></head><body>
<div class="head"><img src="data:image/jpeg;base64,{{ photo }}">
<div><h1>{{ cv.name }}</h1><p class="headline">{{ cv.headline[L] }}</p>
<p class="contact">{% for c in cv.contact %}<a href="{{ c.url }}">{{ c.label }}</a>{% if not loop.last %} · {% endif %}{% endfor %}</p></div></div>
{% for s in cv.sections %}<div class="keep"><h2>{{ s.title[L] }}</h2>
{% for it in s['items'] %}{% if not loop.first %}<div class="item">{% else %}<div class="item first">{% endif %}<div class="row"><strong>{{ it.title[L] }}</strong>{% if it.date %}<span class="date">{{ it.date[L] }}</span>{% endif %}</div>
{% if it.org %}<div class="org">{{ it.org[L] }}</div>{% endif %}{% if it.desc %}<p class="desc">{{ it.desc[L] }}</p>{% endif %}</div>
{% if loop.first %}</div>{% endif %}{% endfor %}{% endfor %}
</body></html>""")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome') if pathlib.Path('/usr/bin/google-chrome').exists() else p.chromium.launch()
    pg = b.new_page()
    for L in ('en', 'id'):
        pg.set_content(TPL.render(cv=cv, L=L, photo=photo), wait_until='load')
        out = ROOT / f'assets/files/cv-syuhada-bahri-{L}.pdf'
        pg.pdf(path=str(out), format='A4', print_background=True, prefer_css_page_size=True)
        print('wrote', out)
    b.close()
