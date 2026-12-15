/* Shruti's Nest: builds the page from the files in the content folder.
   Edit the words and photos in Pages CMS, not here. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  // Paths saved by Pages CMS start with "/" (for example /images/cake.jpg).
  // Dropping that "/" keeps them working when the site lives in a sub-folder,
  // such as shrutiznest.github.io/ or username.github.io/repo-name/.
  function src(p) {
    if (!p) return '';
    p = String(p).trim();
    if (/^https:\/\//i.test(p)) return p;
    return p.replace(/^\/+/, '');
  }
  function text(id, value) { var el = $(id); if (el) el.textContent = value || ''; }
  function paragraphs(container, value) {
    container.textContent = '';
    String(value || '').split(/\n\s*\n/).forEach(function (part) {
      part = part.trim();
      if (!part) return;
      var p = document.createElement('p');
      p.textContent = part;
      container.appendChild(p);
    });
  }
  function whatsappLink(number, message) {
    var digits = String(number || '').replace(/\D/g, '');
    if (!digits) return '';
    return 'https://wa.me/' + digits + (message ? '?text=' + encodeURIComponent(message) : '');
  }
  function instagramLink(handle) {
    var h = String(handle || '').trim().replace(/^@/, '');
    return h ? 'https://www.instagram.com/' + encodeURIComponent(h) + '/' : '';
  }
  function showLink(a, href, label) {
    if (!a) return;
    if (href) { a.href = href; if (label != null) a.textContent = label; }
  }

  function render(c) {
    var top = c.top || {}, menu = c.menu || {}, contact = c.contact || {}, gallery = c.gallery || {},
        about = c.about || {}, footer = c.footer || {}, page = c.page || {}, reviews = c.reviews || {};
    var biz = page.business_name || 'Shruti’s Nest';

    // Page details (browser tab and search engines)
    if (page.browser_title) document.title = page.browser_title;
    if (page.description) {
      var md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', page.description);
    }

    // Top of page: logo, headline, menu button names
    if (top.logo) {
      var logo = src(top.logo);
      ['logoMain', 'logoSmall', 'logoFoot', 'logoIntro'].forEach(function (id) { $(id).src = logo; });
      $('favicon').href = logo;
    }
    $('logoMain').alt = biz;
    $('logoFoot').alt = biz;
    $('logoSmallLink').setAttribute('aria-label', biz + ', back to top');
    text('tagline', top.headline);
    var labels = top.menu_labels || {};
    [].forEach.call(document.querySelectorAll('[data-label]'), function (a) {
      var v = labels[a.getAttribute('data-label')];
      if (v) a.textContent = v;
    });

    // Cake menu
    text('menuTitle', menu.title);
    text('menuIntro', menu.intro);
    var ms = $('menuSections');
    ms.textContent = '';
    (menu.sections || []).forEach(function (s) {
      if (!s || !s.name) return;
      var sec = document.createElement('section');
      sec.className = 'tier';
      var h = document.createElement('h3'); h.textContent = s.name;
      var p = document.createElement('p'); p.textContent = s.flavours || '';
      sec.appendChild(h); sec.appendChild(p);
      ms.appendChild(sec);
    });

    // Get in touch: message form first, WhatsApp / Instagram / QR as smaller links below
    text('contactTitle', contact.title);
    text('contactText', contact.text);
    if (contact.send_button) text('sendText', contact.send_button);
    if (contact.thanks_title) text('thanksTitle', contact.thanks_title);
    if (contact.thanks_text) text('thanksText', contact.thanks_text);
    if (contact.other_ways_title) text('altTitle', contact.other_ways_title);
    var occ = $('inqOcc'), occList = (contact.occasions || []).filter(Boolean);
    if (occList.length) { while (occ.options.length > 1) occ.remove(1); }
    occList.forEach(function (o) {
      if (!o) return;
      var op = document.createElement('option'); op.textContent = o; occ.appendChild(op);
    });
    if (occ.options.length < 2) occ.closest('.f').hidden = true;
    var wa = whatsappLink(contact.whatsapp_number, contact.whatsapp_message);
    var ig = instagramLink(contact.instagram_handle);
    var igName = contact.instagram_handle ? '@' + String(contact.instagram_handle).trim().replace(/^@/, '') : '';
    text('waBtnText', contact.whatsapp_button || 'WhatsApp');
    text('waBtnSub', contact.whatsapp_number);
    text('igBtnText', contact.instagram_button || 'Instagram');
    text('igBtnSub', igName);
    if (contact.qr_caption) text('qrCaption', contact.qr_caption);
    if (wa) {
      showLink($('waBtn'), wa);
      showLink($('footWa'), wa, contact.whatsapp_number);
    } else {
      $('waBtn').hidden = true; $('footWaItem').hidden = true;
    }
    if (ig) {
      showLink($('igBtn'), ig);
      showLink($('footIg'), ig, igName);
    } else {
      $('igBtn').hidden = true; $('footIgItem').hidden = true;
    }
    if (contact.qr_image && wa) { $('qrImg').src = src(contact.qr_image); }
    else { $('qrFig').hidden = true; }
    if (!wa && !ig) $('altWrap').hidden = true;
    formSettings = {
      number: String(contact.whatsapp_number || '').replace(/\D/g, ''),
      key: String(contact.callmebot_key || '').trim(),
      email: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(contact.web3forms_key || '').trim()) ? String(contact.web3forms_key).trim() : '',
      inbox: String(contact.form_email || '').trim(),
      biz: page.business_name || 'Shruti’s Nest'
    };

    // Cake gallery
    text('galTitle', gallery.title);
    text('galIntro', gallery.intro);
    if (gallery.show_more_button) text('more', gallery.show_more_button);
    var grid = $('cakeGrid');
    grid.textContent = '';
    (gallery.photos || []).forEach(function (ph) {
      if (!ph || !ph.image) return;
      var fig = document.createElement('figure');
      fig.className = 'ph';
      if (ph.category) { fig.setAttribute('data-cat', ph.category); fig.setAttribute('data-tag', ph.category); }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'zoom';
      btn.setAttribute('aria-label', 'View larger: ' + (ph.description || 'cake photo'));
      var img = document.createElement('img');
      img.src = src(ph.image);
      img.alt = ph.description || ('Cake by ' + biz);
      img.loading = 'lazy';
      img.decoding = 'async';
      btn.appendChild(img);
      fig.appendChild(btn);
      grid.appendChild(fig);
    });
    galSettings = { all: gallery.all_label || 'All' };
    if (gallery.highlight_title || gallery.highlight_script || gallery.highlight_text) {
      var nt = document.createElement('div');
      nt.className = 'note-tile'; nt.id = 'noteTile'; nt.setAttribute('aria-hidden', 'true');
      [['span', 'big', gallery.highlight_title], ['span', 'script', gallery.highlight_script], ['p', '', gallery.highlight_text]].forEach(function (x) {
        if (!x[2]) return;
        var e = document.createElement(x[0]); if (x[1]) e.className = x[1]; e.textContent = x[2]; nt.appendChild(e);
      });
      grid.appendChild(nt);
    }

    // Meet the baker
    text('about-title', about.title);
    text('aboutHello', about.greeting);
    paragraphs($('aboutStory'), about.story);
    text('aboutSign', about.signature);
    if (about.photo) {
      var bp = $('bakerPhoto');
      bp.textContent = '';
      var bimg = document.createElement('img');
      bimg.src = src(about.photo);
      bimg.alt = 'Photo of ' + (about.signature || 'the baker');
      bp.appendChild(bimg);
    }

    // Customer reviews (the section stays hidden until at least one review is added)
    renderReviews(reviews);

    // Footer
    text('footBlurb', footer.blurb);
    if (footer.explore_heading) text('footExploreH', footer.explore_heading);
    if (footer.contact_heading) text('footContactH', footer.contact_heading);
    if (footer.notes_heading) text('footNotesH', footer.notes_heading);
    text('copyName', footer.copyright_name || biz);
    var fn = $('footNotes');
    fn.textContent = '';
    (footer.notes || []).forEach(function (n) {
      if (!n) return;
      var p = document.createElement('p'); p.textContent = n; fn.appendChild(p);
    });
    if (!fn.children.length) $('footNotesCol').hidden = true;
  }

  // ---------- Customer reviews ----------
  function renderReviews(rv) {
    var list = (rv.reviews || []).filter(function (r) { return r && String(r.quote || '').trim(); });
    if (!list.length) return;
    text('rvTitle', rv.title || 'Kind words');
    text('rvIntro', rv.intro);
    if (!rv.intro) $('rvIntro').hidden = true;
    if (rv.more_button) text('rvMore', rv.more_button);
    var grid = $('rvGrid'), ns = 'http://www.w3.org/2000/svg', star = 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z';
    function svg(cls, vb, d) {
      var s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true');
      if (cls) s.setAttribute('class', cls);
      var p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); s.appendChild(p); return s;
    }
    var cards = list.map(function (r, i) {
      var fig = document.createElement('figure');
      fig.className = 'rv' + (i === 0 && list.length > 2 ? ' feat' : '');
      var q = svg('q', '0 0 32 32', 'M13 7C7.5 8.6 4 12.9 4 18.6V25h9v-9H8.6c.4-3.3 2.4-5.6 5.4-6.6zm15 0c-5.5 1.6-9 5.9-9 11.6V25h9v-9h-4.4c.4-3.3 2.4-5.6 5.4-6.6z');
      q.querySelector('path').setAttribute('fill', 'currentColor');
      fig.appendChild(q);
      var stars = parseInt(r.rating, 10);
      if (stars >= 1 && stars <= 5) {
        var st = document.createElement('div'); st.className = 'stars';
        st.setAttribute('role', 'img'); st.setAttribute('aria-label', stars + ' out of 5 stars');
        for (var k = 1; k <= 5; k++) st.appendChild(svg(k <= stars ? '' : 'off', '0 0 24 24', star));
        fig.appendChild(st);
      }
      var bq = document.createElement('blockquote');
      paragraphs(bq, r.quote);
      fig.appendChild(bq);
      var name = String(r.name || '').trim();
      if (name || r.occasion) {
        var cap = document.createElement('figcaption');
        var av = document.createElement('span'); av.className = 'av'; av.setAttribute('aria-hidden', 'true');
        av.textContent = name ? name.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('') : '♥';
        var who = document.createElement('span'); who.className = 'who';
        if (name) { var nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = name; who.appendChild(nm); }
        if (r.occasion) { var oc = document.createElement('span'); oc.className = 'oc'; oc.textContent = r.occasion; who.appendChild(oc); }
        cap.appendChild(av); cap.appendChild(who); fig.appendChild(cap);
      }
      grid.appendChild(fig);
      return fig;
    });
    $('reviews').hidden = false;
    $('footRvItem').hidden = false;
    var mq = window.matchMedia('(min-width:720px)'), shown = 0;
    function step() { return mq.matches ? 7 : 4; }
    function show(n) {
      shown = Math.min(cards.length, n);
      cards.forEach(function (c, i) { c.hidden = i >= shown; });
      $('rvMoreWrap').hidden = shown >= cards.length;
    }
    show(step());
    $('rvMore').addEventListener('click', function () {
      var first = shown; show(shown + step());
      if (cards[first]) { cards[first].setAttribute('tabindex', '-1'); cards[first].focus({ preventScroll: true }); }
    });
  }

  // ---------- Gallery: mosaic of mixed tile sizes, category filters, "Show more" ----------
  var galSettings = { all: 'All' }, formSettings = { number: '', key: '', email: '', inbox: '', biz: '' };
  function initGallery() {
    var grid = $('cakeGrid'), figs = [].slice.call(grid.querySelectorAll('.ph')), note = $('noteTile'),
        btn = $('more'), cnt = $('morec'), chipBox = $('galChips'),
        mq = window.matchMedia('(min-width:720px)'), rm = window.matchMedia('(prefers-reduced-motion: reduce)'),
        pattern = ['s-big', '', '', 's-tall', '', 's-wide', 's-blob', '', 's-tall', '', '', 's-blob'],
        filter = '', shown = 0;
    if (!figs.length) { $('gallery').hidden = true; return; }
    function step() { return mq.matches ? 12 : 10; }
    function list() { return figs.filter(function (f) { return !filter || f.getAttribute('data-cat') === filter; }); }
    function render() {
      var l = list();
      figs.forEach(function (f) { f.hidden = true; f.classList.remove('s-big', 's-tall', 's-wide', 's-blob'); });
      l.forEach(function (f, i) {
        if (i < shown) { f.hidden = false; var c = pattern[i % pattern.length]; if (c) f.classList.add(c); }
      });
      if (note) { note.hidden = !!filter || l.length < 3; if (!note.hidden) grid.insertBefore(note, l[2]); }
      var all = shown >= l.length;
      btn.hidden = all;
      cnt.textContent = all ? 'Showing all ' + l.length + ' cakes' : 'Showing ' + shown + ' of ' + l.length + ' cakes';
    }
    // Filter buttons: one per category used in the gallery, in the order they first appear.
    var cats = [];
    figs.forEach(function (f) { var c = f.getAttribute('data-cat'); if (c && cats.indexOf(c) < 0) cats.push(c); });
    if (cats.length > 1) {
      [''].concat(cats).forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'fchip';
        b.setAttribute('aria-pressed', c ? 'false' : 'true');
        b.textContent = c || galSettings.all;
        var n = document.createElement('b');
        n.textContent = c ? figs.filter(function (f) { return f.getAttribute('data-cat') === c; }).length : figs.length;
        b.appendChild(n);
        b.addEventListener('click', function () {
          filter = c; shown = step();
          [].forEach.call(chipBox.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          figs.forEach(function (f) { f.classList.add('in'); });
          render();
        });
        chipBox.appendChild(b);
      });
      chipBox.hidden = false;
    }
    btn.addEventListener('click', function () {
      var l = list(), first = shown;
      shown = Math.min(l.length, shown + step());
      render();
      var b = l[first] && l[first].querySelector('button');
      if (b) b.focus({ preventScroll: true });
    });
    shown = step();
    render();
    if ('IntersectionObserver' in window && !rm.matches) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -40px 0px' });
      figs.forEach(function (f, i) { f.classList.add('reveal'); f.style.transitionDelay = ((i % 4) * 60) + 'ms'; io.observe(f); });
    }
  }

  // ---------- Message form ----------
  // With a CallMeBot key (set in Pages CMS, "Get in touch"), messages go straight to Shruti's WhatsApp,
  // even from visitors who do not use WhatsApp. Without one, the visitor gets a button that opens
  // WhatsApp with their message filled in.
  function initForm() {
    var form = $('inq'), st = $('inqStatus'), thx = $('inqThanks'), sendBtn = form.querySelector('.send'), d = $('inqDate');
    try { var t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset()); d.min = t.toISOString().slice(0, 10); } catch (e) {}
    function val(n) { return (form.elements[n].value || '').trim(); }
    function mark(n, bad) { form.elements[n].setAttribute('aria-invalid', bad ? 'true' : 'false'); }
    ['name', 'phone', 'message'].forEach(function (n) {
      form.elements[n].addEventListener('input', function () { mark(n, false); st.textContent = ''; st.classList.remove('err'); });
    });
    function done() { form.hidden = true; thx.hidden = false; thx.focus(); }
    $('inqAgain').addEventListener('click', function () {
      form.reset(); thx.hidden = true; form.hidden = false; st.textContent = ''; form.elements.name.focus();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = val('name'), phone = val('phone'), msg = val('message'), digits = phone.replace(/\D/g, '').length, bad = [];
      if (!name) bad.push('name');
      if (digits < 7 || digits > 15) bad.push('phone');
      if (!msg) bad.push('message');
      ['name', 'phone', 'message'].forEach(function (n) { mark(n, bad.indexOf(n) > -1); });
      if (bad.length) {
        st.classList.add('err');
        st.textContent = bad.length === 1 && bad[0] === 'phone' ? 'Please add a phone number with its country code, for example +1 or +91.'
                                                                 : 'Please fill in your name, phone number and message.';
        form.elements[bad[0]].focus();
        return;
      }
      var occ = val('occasion'), date = val('date');
      var body = '*New message from the website*\nName: ' + name + '\nPhone: ' + phone +
                 (occ ? '\nOccasion: ' + occ : '') + (date ? '\nDate needed: ' + date : '') + '\n\n' + msg;
      st.classList.remove('err');
      st.textContent = '';
      if (form.elements.botcheck && form.elements.botcheck.checked) { done(); return; }
      if (formSettings.email) {
        sendBtn.disabled = true; st.textContent = 'Sending…';
        var data = {
          access_key: formSettings.email,
          subject: 'New message from ' + name + ' (website)',
          from_name: formSettings.biz + ' website',
          Name: name, Phone: phone
        };
        if (occ) data.Occasion = occ;
        if (date) data['Date needed'] = date;
        data.Message = msg;
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data)
        }).then(function (r) { return r.json(); })
          .then(function (res) {
            sendBtn.disabled = false; st.textContent = '';
            if (res && res.success) done(); else throw new Error((res && res.message) || 'failed');
          })
          .catch(function () {
            sendBtn.disabled = false; st.classList.add('err');
            st.textContent = 'That did not go through. Please try again, or use WhatsApp or Instagram.';
          });
      } else if (formSettings.inbox) {
        // FormSubmit: no account needed. The very first message sends Shruti an "Activate" email;
        // once she clicks it, every message arrives in her inbox.
        sendBtn.disabled = true; st.textContent = 'Sending…';
        var fs = {
          _subject: 'New message from ' + name + ' (website)',
          _template: 'table', _captcha: 'false',
          Name: name, Phone: phone
        };
        if (occ) fs.Occasion = occ;
        if (date) fs['Date needed'] = date;
        fs.Message = msg;
        fetch('https://formsubmit.co/ajax/' + encodeURIComponent(formSettings.inbox), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(fs)
        }).then(function (r) { return r.json(); })
          .then(function (res) {
            sendBtn.disabled = false; st.textContent = '';
            if (res && String(res.success) === 'true') done(); else throw new Error((res && res.message) || 'failed');
          })
          .catch(function () {
            sendBtn.disabled = false; st.classList.add('err');
            st.textContent = 'That did not go through. Please try again, or use WhatsApp or Instagram.';
          });
      } else if (formSettings.key && formSettings.number) {
        sendBtn.disabled = true; st.textContent = 'Sending…';
        fetch('https://api.callmebot.com/whatsapp.php?phone=%2B' + formSettings.number +
              '&apikey=' + encodeURIComponent(formSettings.key) + '&text=' + encodeURIComponent(body), { mode: 'no-cors' })
          .then(function () { sendBtn.disabled = false; st.textContent = ''; done(); })
          .catch(function () {
            sendBtn.disabled = false; st.classList.add('err');
            st.textContent = 'That did not go through. Please try again, or use WhatsApp or Instagram below.';
          });
      } else if (formSettings.number) {
        var a = document.createElement('a');
        a.href = 'https://wa.me/' + formSettings.number + '?text=' + encodeURIComponent(body);
        a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn wa-go'; a.textContent = 'Open WhatsApp to send';
        st.appendChild(document.createTextNode('Your message is ready. '));
        st.appendChild(document.createElement('br'));
        st.appendChild(a);
      }
    });
  }

  // ---------- Larger photo view ----------
  function initLightbox() {
    var d = $('lb'), i = $('lbi');
    $('cakeGrid').addEventListener('click', function (e) {
      var b = e.target.closest('.zoom');
      if (!b) return;
      var m = b.querySelector('img');
      i.src = m.src; i.alt = m.alt;
      if (d.showModal) d.showModal();
    });
    $('lbx').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  }

  // ---------- Slim bar that appears once the big logo scrolls away ----------
  function initTopbar() {
    var bar = $('topbar'), head = $('top-of-page');
    if (!('IntersectionObserver' in window)) { bar.classList.add('show'); return; }
    new IntersectionObserver(function (es) {
      bar.classList.toggle('show', !es[0].isIntersecting);
    }, { threshold: 0 }).observe(head);
  }

  // ---------- Opening animation: lift the curtain once the content, fonts and logo are ready ----------
  var started = Date.now();
  function launch() {
    var d = document.documentElement;
    if (!d.classList.contains('intro-on')) return;
    var waits = [];
    if (document.fonts && document.fonts.ready) waits.push(document.fonts.ready);
    var lg = $('logoMain');
    if (lg && !lg.complete) waits.push(new Promise(function (r) { lg.addEventListener('load', r); lg.addEventListener('error', r); }));
    Promise.all(waits).then(function () {
      setTimeout(function () {
        d.classList.add('launched');
        d.classList.remove('intro-on');
        setTimeout(function () { var i = $('intro'); if (i) i.hidden = true; }, 1200);
      }, Math.max(0, 1400 - (Date.now() - started)));
    });
  }

  text('year', String(new Date().getFullYear()));
  initTopbar();

  // Each part of the page has its own file in the content folder (one per menu item in Pages CMS).
  var parts = ['top', 'menu', 'contact', 'gallery', 'about', 'reviews', 'footer', 'page'];
  Promise.all(parts.map(function (name) {
    return fetch('content/' + name + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { return { name: name, data: d }; },
            function () { return { name: name, data: null }; });
  })).then(function (results) {
    var c = {}, loaded = 0;
    results.forEach(function (r) { if (r.data) { c[r.name] = r.data; loaded++; } });
    if (!c.menu || !loaded) $('loadNote').hidden = false;
    render(c);
    initGallery();
    initLightbox();
    initForm();
    launch();
    // Jump to a section if the address ends in #gallery, #about and so on.
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  });
})();
