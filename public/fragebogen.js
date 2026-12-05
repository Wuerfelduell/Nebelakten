// Playtest-Fragebogen (fragebogen.html): schickt einen Bogen an die Supabase-Tabelle nebelakten_fragebogen
// (docs/supabase/nebelakten_fragebogen.sql). Ohne Konto: die Rolle anon darf nur einfügen, nichts lesen.
(function () {
  'use strict';
  var URL_ = 'https://gwjmemntmldzkynyxnvd.supabase.co/rest/v1/nebelakten_fragebogen';
  var KEY = 'sb_publishable_FQ6oHTqpoDACjw3XeFAUoQ_hDB-jm-t';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('bogen');
  var meldung = $('meldung');
  var bild = null;

  // Sprache: ?lang=en zeigt den Bogen auf Englisch. Gespeichert wird dasselbe (Werte bleiben deutsch),
  // die Sprache steht vorn im Feld geraet („EN | …“).
  var EN = new URLSearchParams(location.search).get('lang') === 'en';
  var T = {
    'Nebelakten Playtest': 'Nebelakten Playtest',
    'Nebelakten: Playtest-Bogen': 'Nebelakten: Playtest Form',
    'Danke fürs Testen! Füll den Bogen nach jedem Kapitel kurz aus, das dauert 2–3 Minuten. Alles außer dem Kapitel ist freiwillig. Ehrlich ist besser als nett.': 'Thanks for testing! Please fill this out briefly after each chapter, it takes 2–3 minutes. Everything except the chapter is optional. Honest beats nice.',
    'Wer und was': 'Who and what',
    'Dein Name oder Kürzel': 'Your name or nickname',
    'Welchen Teil hast du gerade gespielt?': 'Which part did you just play?',
    'Einstieg (erste 30 Min)': 'Opening (first 30 min)',
    'Kapitel 1': 'Chapter 1', 'Kapitel 2': 'Chapter 2', 'Kapitel 3': 'Chapter 3',
    'Dein Pfad (falls schon gewählt)': 'Your path (if already chosen)',
    'Wie hast du gespielt?': 'How did you play?',
    'Allein': 'Solo', 'Zu zweit am selben Gerät': 'Two players, same device', 'Zu zweit online': 'Two players, online',
    'Ungefähre Spielzeit für diesen Teil': 'Rough playtime for this part',
    'z. B. 45 Min': 'e.g. 45 min',
    'Die ersten 30 Minuten': 'The first 30 minutes',
    'Hast du sofort verstanden, was du tun sollst?': 'Did you understand right away what to do?',
    'gar nicht': 'not at all', 'sofort': 'right away',
    'Wie waren die ersten 30 Minuten?': 'How were the first 30 minutes?',
    'Probleme': 'Problems',
    'Bist du irgendwo hängen geblieben oder ist das Spiel abgestürzt? Wo genau?': 'Did you get stuck anywhere or did the game crash? Where exactly?',
    'Wo wusstest du nicht weiter, oder was war unklar?': 'Where were you unsure what to do, or what was unclear?',
    'Geschichte und Kämpfe': 'Story and combat',
    'Wie spannend war die Geschichte?': 'How gripping was the story?',
    'langweilig': 'boring', 'sehr spannend': 'very gripping',
    'Was hat dich am meisten gepackt?': 'What hooked you the most?',
    'Wie waren die Kämpfe?': 'How were the fights?',
    'Zu leicht': 'Too easy', 'Passend': 'Just right', 'Zu schwer': 'Too hard',
    'Welcher Kampf fällt dir dazu ein?': 'Which fight comes to mind?',
    'Was hat genervt oder sich gezogen?': 'What was annoying or dragged on?',
    'Dein Urteil': 'Your verdict',
    'Würdest du weiterspielen oder es kaufen?': 'Would you keep playing or buy it?',
    'auf keinen Fall': 'no way',
    'Würdest du es einem Freund zeigen, um es mit ihm zusammen zu spielen?': 'Would you show it to a friend to play it together?',
    'eher nicht': 'probably not', 'auf jeden Fall': 'definitely',
    'Warum?': 'Why?',
    'Sonst noch was?': 'Anything else?',
    'Alles, was du noch loswerden willst': 'Anything else you want to tell us',
    'Bildschirmfoto (freiwillig, eins)': 'Screenshot (optional, one)',
    'Vorschau deines Bildschirmfotos': 'Preview of your screenshot',
    'Abschicken': 'Submit', 'Wird gesendet …': 'Sending …',
    'Danke!': 'Thank you!',
    'Dein Bogen ist angekommen. Nach dem nächsten Kapitel kannst du gleich wieder hier einen ausfüllen.': 'Your form has arrived. After the next chapter you can fill out another one right here.',
    'Bogen für das nächste Kapitel': 'Form for the next chapter',
    'Das Bild ist zu groß. Probier ein anderes.': 'The image is too large. Please try another one.',
    'Das Bild konnte nicht gelesen werden.': 'The image could not be read.',
    'Wähl bitte oben aus, welchen Teil du gespielt hast.': 'Please choose at the top which part you played.',
    'Gerade kommen sehr viele Bögen an. Versuch es in einer Stunde noch mal.': 'Lots of forms are arriving right now. Please try again in an hour.',
    'Der Fragebogen ist voll. Schick deine Antworten bitte direkt an Seb.': 'The form is full. Please send your answers directly to Seb.',
    'Senden hat nicht geklappt. Prüf deine Verbindung und drück noch mal auf Abschicken. Deine Antworten bleiben stehen.': 'Sending failed. Check your connection and press Submit again. Your answers are kept.',
  };
  var t = function (s) { return EN && T[s] ? T[s] : s; };
  if (EN) {
    document.documentElement.lang = 'en';
    document.title = t(document.title);
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, todo = [];
    while ((n = w.nextNode())) todo.push(n);
    todo.forEach(function (node) { var s = node.nodeValue.trim(); if (s && T[s]) node.nodeValue = node.nodeValue.replace(s, T[s]); });
    Array.prototype.forEach.call(document.querySelectorAll('[placeholder],[alt]'), function (e) {
      ['placeholder', 'alt'].forEach(function (a) { var v = e.getAttribute(a); if (v && T[v]) e.setAttribute(a, T[v]); });
    });
  }
  // Umschalter DE | EN oben
  (function () {
    var p = new URLSearchParams(location.search);
    if (EN) p.delete('lang'); else p.set('lang', 'en');
    var a = document.createElement('a');
    a.href = location.pathname + (p.toString() ? '?' + p.toString() : '');
    a.textContent = EN ? 'Deutsch' : 'English';
    a.className = 'sprache'; a.setAttribute('lang', EN ? 'de' : 'en');
    document.querySelector('.kopf').insertBefore(a, document.querySelector('.kopf').firstChild);
  })();

  // Skalen 1–5 aufbauen
  Array.prototype.forEach.call(document.querySelectorAll('.skala'), function (box) {
    var name = box.getAttribute('data-name');
    for (var i = 1; i <= 5; i++) {
      var l = document.createElement('label');
      var inp = document.createElement('input');
      inp.type = 'radio'; inp.name = name; inp.value = String(i);
      inp.setAttribute('aria-label', name + ' ' + i);
      var s = document.createElement('span'); s.textContent = String(i);
      l.appendChild(inp); l.appendChild(s); box.appendChild(l);
    }
  });

  var wert = function (name) { var e = form.querySelector('input[name="' + name + '"]:checked'); return e ? e.value : null; };
  var text = function (id) { var v = $(id).value.trim(); return v || null; };
  var zahl = function (name) { var v = wert(name); return v ? Number(v) : null; };

  function einstiegZeigen() { $('nurEinstieg').hidden = wert('kapitel') !== 'einstieg'; }
  $('kapitel').addEventListener('change', einstiegZeigen);

  // Vorbelegen: Name vom letzten Mal, Kapitel aus dem Link (?kapitel=k2)
  try { var alt = localStorage.getItem('nebelakten-fragebogen-name'); if (alt) $('name').value = alt; } catch (e) { /* egal */ }
  var k = new URLSearchParams(location.search).get('kapitel');
  if (k) { var r = form.querySelector('input[name="kapitel"][value="' + k.replace(/[^a-z0-9]/g, '') + '"]'); if (r) r.checked = true; }
  einstiegZeigen();

  // Bildschirmfoto verkleinern (JPEG, höchstens ~300 KB als Text)
  $('screenshot').addEventListener('change', function () {
    var f = this.files && this.files[0];
    bild = null; $('vorschau').hidden = true;
    if (!f) return;
    var img = new Image();
    var url = URL.createObjectURL(f);
    img.onload = function () {
      var breite = Math.min(1280, img.naturalWidth), q = 0.75, data;
      for (var n = 0; n < 6; n++) {
        var c = document.createElement('canvas');
        c.width = breite; c.height = Math.round(img.naturalHeight * breite / img.naturalWidth);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        data = c.toDataURL('image/jpeg', q);
        if (data.length < 300000) break;
        breite = Math.round(breite * 0.75); q = Math.max(0.5, q - 0.05);
      }
      URL.revokeObjectURL(url);
      if (data && data.length < 390000) { bild = data; $('vorschau').src = data; $('vorschau').hidden = false; }
      else { meldung.className = 'meldung fehler'; meldung.textContent = t('Das Bild ist zu groß. Probier ein anderes.'); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); meldung.className = 'meldung fehler'; meldung.textContent = t('Das Bild konnte nicht gelesen werden.'); };
    img.src = url;
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    meldung.className = 'meldung'; meldung.textContent = '';
    var kapitel = wert('kapitel');
    if (!kapitel) { meldung.className = 'meldung fehler'; meldung.textContent = t('Wähl bitte oben aus, welchen Teil du gespielt hast.'); $('kapitel').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    var einstieg = kapitel === 'einstieg';
    var zeile = {
      name: text('name'), kapitel: kapitel, pfad: text('pfad'), modus: wert('modus'), spielzeit: text('spielzeit'),
      einstieg_verstanden: einstieg ? zahl('einstieg_verstanden') : null, einstieg_30min: einstieg ? text('einstieg_30min') : null,
      blocker: text('blocker'), verwirrung: text('verwirrung'), spannung: zahl('spannung'), gepackt: text('gepackt'),
      kaempfe: wert('kaempfe'), kampf_welcher: text('kampf_welcher'), genervt: text('genervt'),
      weiterspielen: zahl('weiterspielen'), freund: zahl('freund'), freund_warum: text('freund_warum'),
      freitext: text('freitext'), screenshot: bild, geraet: ((EN ? 'EN | ' : '') + navigator.userAgent).slice(0, 200),
    };
    try { if (zeile.name) localStorage.setItem('nebelakten-fragebogen-name', zeile.name); } catch (e) { /* egal */ }
    var knopf = $('senden'); knopf.disabled = true; knopf.textContent = t('Wird gesendet …');
    fetch(URL_, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(zeile),
    }).then(function (res) {
      if (res.ok) return null;
      return res.text().then(function (t) { throw new Error(t || String(res.status)); });
    }).then(function () {
      form.hidden = true; $('danke').hidden = false; window.scrollTo(0, 0);
    }).catch(function (err) {
      var m = String(err && err.message || '');
      meldung.className = 'meldung fehler';
      meldung.textContent = m.indexOf('fragebogen_zu_viele') >= 0 ? t('Gerade kommen sehr viele Bögen an. Versuch es in einer Stunde noch mal.')
        : m.indexOf('fragebogen_voll') >= 0 ? t('Der Fragebogen ist voll. Schick deine Antworten bitte direkt an Seb.')
        : t('Senden hat nicht geklappt. Prüf deine Verbindung und drück noch mal auf Abschicken. Deine Antworten bleiben stehen.');
    }).then(function () { knopf.disabled = false; knopf.textContent = t('Abschicken'); });
  });

  $('nochmal').addEventListener('click', function () {
    var name = $('name').value;
    form.reset(); $('name').value = name; bild = null; $('vorschau').hidden = true;
    einstiegZeigen(); $('danke').hidden = true; form.hidden = false; meldung.textContent = ''; window.scrollTo(0, 0);
  });
})();
