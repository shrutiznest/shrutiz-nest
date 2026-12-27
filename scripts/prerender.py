#!/usr/bin/env python3
"""Write the site's text into index.html so search engines and link previews can read it
without running JavaScript. Runs automatically on GitHub after every content change
(.github/workflows/prerender.yml); site.js still renders everything live in the browser.

Each element below with data-pre="key" (or the block between the PRERENDER markers)
is refilled from content/*.json. Safe to run repeatedly."""
import json, re, html, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(name):
    try:
        with open(os.path.join(ROOT, 'content', name + '.json'), encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}
e = lambda s: html.escape(str(s or ''), quote=True)
def paras(s):
    return ''.join('<p>%s</p>' % e(p.strip()) for p in re.split(r'\n\s*\n', str(s or '')) if p.strip())
def src(p):
    return str(p or '').lstrip('/')

top, menu, gallery, about, reviews, contact, footer = (load(n) for n in
    ['top', 'menu', 'gallery', 'about', 'reviews', 'contact', 'footer'])

fills = {
    'tagline': e(top.get('headline')),
    'menuTitle': e(menu.get('title')),
    'menuIntro': e(menu.get('intro')),
    'menuSections': ''.join('<section class="tier"><h3>%s</h3><p>%s</p></section>' % (e(s.get('name')), e(s.get('flavours')))
                            for s in menu.get('sections', []) if s and s.get('name')),
    'galTitle': e(gallery.get('title')),
    'galIntro': e(gallery.get('intro')),
    'about-title': e(about.get('title')),
    'aboutHello': e(about.get('greeting')),
    'aboutStory': paras(about.get('story')),
    'aboutSign': e(about.get('signature')),
    'contactTitle': e(contact.get('title')),
    'contactText': e(contact.get('text')),
}

# Photos and reviews are built by site.js in the browser; for readers without JavaScript
# (search engines, link previews) they go in a <noscript> block instead.
parts = []
photos = [p for p in gallery.get('photos', []) if p and p.get('image')]
if photos:
    parts.append('<h2>%s</h2><ul class="pre-photos">%s</ul>' % (e(gallery.get('title') or 'Cake gallery'), ''.join(
        '<li><img src="%s" alt="%s" loading="lazy" width="200"></li>' % (e(src(p['image'])), e(p.get('description') or 'Cake by Shruti’s Nest'))
        for p in photos)))
revs = [r for r in reviews.get('reviews', []) if r and str(r.get('quote') or '').strip()]
if revs:
    parts.append('<h2>%s</h2>%s' % (e(reviews.get('title') or 'Kind words'), ''.join(
        '<figure><blockquote>%s</blockquote><figcaption>%s</figcaption></figure>' % (
            paras(r.get('quote')), e(' · '.join(x for x in [r.get('name'), r.get('occasion')] if x)))
        for r in revs)))
links = []
num = re.sub(r'\D', '', str(contact.get('whatsapp_number') or ''))
if num:
    links.append('<li>WhatsApp: <a href="https://wa.me/%s">%s</a></li>' % (num, e(contact.get('whatsapp_number'))))
ig = str(contact.get('instagram_handle') or '').strip().lstrip('@')
if ig:
    links.append('<li>Instagram: <a href="https://www.instagram.com/%s/">@%s</a></li>' % (e(ig), e(ig)))
if links:
    parts.append('<h2>%s</h2><ul>%s</ul>' % (e(contact.get('title') or 'Get in touch'), ''.join(links)))
notes = [n for n in footer.get('notes', []) if n]
if notes:
    parts.append('<h2>%s</h2>%s' % (e(footer.get('notes_heading') or 'Good to know'), ''.join('<p>%s</p>' % e(n) for n in notes)))
noscript = ('<noscript><div class="pre-text"><p class="load-note">Turn on JavaScript to see the full page with the photo gallery.</p>%s</div></noscript>'
            % ''.join(parts))

path = os.path.join(ROOT, 'index.html')
with open(path, encoding='utf-8') as f:
    s = f.read()
orig = s
for key, val in fills.items():
    pat = re.compile(r'(<(\w+)\b[^>]*\bid="%s"[^>]*>)(.*?)(</\2>)' % re.escape(key), re.S)
    m = pat.search(s)
    if not m:
        sys.exit('prerender: element #%s not found in index.html' % key)
    s = s[:m.start()] + m.group(1) + val + m.group(4) + s[m.end():]
block = '<!-- PRERENDER:START (written by scripts/prerender.py) -->%s<!-- PRERENDER:END -->' % noscript
if '<!-- PRERENDER:START' in s:
    s = re.sub(r'<!-- PRERENDER:START.*?<!-- PRERENDER:END -->', lambda m: block, s, flags=re.S)
else:
    old = '<noscript><p class="load-note">Please turn on JavaScript to see the cake menu and gallery.</p></noscript>'
    if old not in s:
        sys.exit('prerender: noscript placeholder not found')
    s = s.replace(old, block, 1)
if s != orig:
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s)
    print('prerender: index.html updated')
else:
    print('prerender: no changes')
