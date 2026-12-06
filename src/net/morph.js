// Online-Koop: Spiegel der Bedienoberfläche. Der Host schickt das HTML seiner Oberfläche (#ui), der Gast gleicht seine
// Kopie Knoten für Knoten an. Dadurch bleiben Scrollstände und laufende CSS-Animationen beim Gast erhalten, statt bei
// jedem Update neu zu starten.

const HTML_NS = 'http://www.w3.org/1999/xhtml';
const SVG_NS = 'http://www.w3.org/2000/svg';
const htmlTags = new Set(('article aside b blockquote br button canvas dd details div dl dt em figcaption figure footer '
  + 'h1 h2 h3 h4 h5 h6 header i img input label li nav ol p section small span strong summary textarea ul').split(' '));
const svgTags = new Set(['svg', 'path', 'rect']);
const attributes = new Set('class title role alt hidden disabled placeholder value maxlength rows open'.split(' '));
const svgAttributes = new Set('viewBox d x y rx ry width height transform shape-rendering'.split(' '));
const layoutProperties = new Set(('width height min-height max-height left right top bottom color opacity display visibility overflow '
  + 'background-color background-position background-position-x background-position-y background-size margin margin-left margin-right '
  + 'margin-top margin-bottom padding flex font aspect-ratio transform animation animation-name animation-delay animation-duration '
  + 'animation-play-state animation-iteration-count animation-timing-function animation-fill-mode animation-direction '
  + '--art-x0 --art-x1 --c --hk --w --d --tt-hue').split(' '));

// Bildquellen im Spiel sind Rasterbilder aus ./sprites/ oder lokale Bildschirmfotos.
function imageSource(value, base) {
  if (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return true;
  try {
    const url = new URL(value, base);
    const dir = new URL('./sprites/', base);
    return /^(https?:)$/.test(url.protocol) && url.origin === dir.origin && !url.search && !url.hash
      && !url.username && !url.password && url.pathname.startsWith(dir.pathname)
      && /^[a-z0-9_./-]+\.(png|webp|jpe?g)$/i.test(url.pathname.slice(dir.pathname.length));
  } catch { return false; }
}

function cleanStyle(el, base) {
  const style = el.style;
  for (const prop of Array.from(style)) {
    const value = style.getPropertyValue(prop);
    if (prop === 'background-image') {
      // CSSOM serialisiert jede url() einschließlich Anführungszeichen. Die Karte hat bis zu zwei Ebenen.
      if (value.split(/,\s*(?=url\()/).every((layer) => {
        const match = /^url\("([^"\\]*)"\)$/.exec(layer);
        return match && imageSource(match[1], base);
      })) continue;
    } else if (layoutProperties.has(prop) && /^[\w#.,% /()+-]+$/.test(value)
        && [...value.matchAll(/([\w-]+)\(/g)].every((m) =>
          /^(?:rgba?|hsla?|var|calc|translate[XY]?|rotate|scale|steps)$/.test(m[1]))) continue;
    style.removeProperty(prop);
  }
  if (!style.length) el.removeAttribute('style');
}

function allowedAttribute(el, a, base) {
  if (a.namespaceURI) return false;
  const { name, value } = a;
  if (attributes.has(name) || /^(aria|data)-[a-z0-9-]+$/.test(name)) return true;
  if (el.namespaceURI === SVG_NS) return svgAttributes.has(name) || (name === 'fill' && /^(#[0-9a-f]{3,8}|none|currentColor)$/i.test(value));
  if (name === 'src') return el.localName === 'img' && imageSource(value, base);
  if (name === 'type') return (el.localName === 'input' && ['search', 'text', 'number'].includes(value))
    || (el.localName === 'button' && value === 'button');
  return ['width', 'height'].includes(name) && /^\d{1,4}$/.test(value) && Number(value) <= 4096;
}

// Vor dem Klonen nur passive Spiel-UI aus dem inerten Template übernehmen. Platzhalter bewahren die
// Element-Indizes für Klicks alter Protokollversionen, auch wenn ein unbekanntes Element vorkommt.
function cleanMirror(parent, base) {
  for (const el of [...parent.children]) {
    const tags = el.namespaceURI === HTML_NS ? htmlTags : el.namespaceURI === SVG_NS ? svgTags : null;
    if (!tags?.has(el.localName) || el.hasAttribute('is')) {
      const placeholder = el.ownerDocument.createElement('span');
      placeholder.hidden = true;
      el.replaceWith(placeholder);
      continue;
    }
    for (const attr of [...el.attributes]) {
      if (attr.name === 'style' && !attr.namespaceURI) cleanStyle(el, base);
      else if (!allowedAttribute(el, attr, base)) el.removeAttributeNode(attr);
    }
    if (el.localName === 'input' || el.localName === 'textarea') el.setAttribute('autocomplete', 'off');
    cleanMirror(el, base);
  }
}

/** Ziel-Element an das HTML angleichen (nur die Kinder; Klasse/Stil des Elements selbst setzt der Aufrufer). */
export function morphChildren(target, html, merken = false) {
  if (typeof html !== 'string') return;
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  const teile = merken ? uiTeile(tpl.content) : null;
  cleanMirror(tpl.content, document.baseURI);
  patchChildren(target, tpl.content);
  return teile;
}

// Text- und Kommentarknoten zählen für den Index mit. Ändert sich einer, folgt ein Vollstand.
export function uiTeile(root) {
  return Array.from(root.childNodes, n => n.outerHTML ?? (n.nodeType + ':' + n.nodeValue));
}

export function morphTeil(root, index, html) {
  const alt = root.childNodes[index];
  if (alt?.nodeType !== 1) return false;
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  if (tpl.content.childNodes.length !== 1 || !tpl.content.firstElementChild) return false;
  cleanMirror(tpl.content, document.baseURI);
  const neu = tpl.content.firstElementChild;
  if (!sameKind(alt, neu)) root.replaceChild(neu.cloneNode(true), alt);
  else { patchAttrs(alt, neu); patchChildren(alt, neu); }
  return true;
}

function patchChildren(to, from) {
  const want = [...from.childNodes];
  let have = [...to.childNodes];
  for (let i = 0; i < want.length; i++) {
    const w = want[i];
    const h = have[i];
    if (!h) { to.appendChild(w.cloneNode(true)); continue; }
    if (!sameKind(h, w)) { to.replaceChild(w.cloneNode(true), h); continue; }
    if (w.nodeType === 3 || w.nodeType === 8) { if (h.nodeValue !== w.nodeValue) h.nodeValue = w.nodeValue; continue; }
    patchAttrs(h, w);
    patchChildren(h, w);
  }
  have = [...to.childNodes];
  for (let i = have.length - 1; i >= want.length; i--) to.removeChild(have[i]);
}

const sameKind = (a, b) => a.nodeType === b.nodeType && (a.nodeType !== 1 || a.tagName === b.tagName);

function patchAttrs(h, w) {
  for (const a of [...h.attributes]) if (!w.hasAttribute(a.name)) h.removeAttribute(a.name);
  for (const a of [...w.attributes]) if (h.getAttribute(a.name) !== a.value) h.setAttribute(a.name, a.value);
}

/** Weg von root zu el über Element-Indizes (z. B. [2, 0, 5]); null, wenn el nicht unter root liegt. */
export function elementPath(root, el) {
  const path = [];
  let n = el;
  while (n && n !== root) {
    const p = n.parentElement;
    if (!p) return null;
    path.unshift([...p.children].indexOf(n));
    n = p;
  }
  return n === root ? path : null;
}

/** Element zu einem Weg aus elementPath (oder null). */
export function resolvePath(root, path) {
  let n = root;
  for (const i of path ?? []) {
    n = n?.children?.[i];
    if (!n) return null;
  }
  return n;
}
