// Verfolgt die Kopie eines Blattausschnitts bis zum Phaser-Canvas.
export function spuren() {
  const blobQuellen = new WeakMap(),
    urls = new Map(),
    spuren = new WeakMap();
  const open = XMLHttpRequest.prototype.open,
    objectURL = URL.createObjectURL;
  XMLHttpRequest.prototype.open = function (...args) {
    this.addEventListener('load', () => {
      if (this.responseType === 'blob' && this.response) blobQuellen.set(this.response, this.responseURL);
    });
    return open.apply(this, args);
  };
  URL.createObjectURL = function (b) {
    const url = objectURL.call(URL, b);
    if (blobQuellen.has(b)) urls.set(url, blobQuellen.get(b));
    return url;
  };
  const ctx = CanvasRenderingContext2D.prototype,
    draw = ctx.drawImage;
  ctx.drawImage = function (img, ...a) {
    const src = img.currentSrc || img.src || '';
    const url = urls.get(src) || src;
    if ((url || spuren.has(img)) && !this.canvas.isConnected && this.canvas.width <= 4096) {
      let list = spuren.get(this.canvas);
      if (!list) spuren.set(this.canvas, (list = []));
      if (list.length < 8192) {
        const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length === 8 ? a : [0, 0, img.width, img.height, ...a];
        list.push({ img, sx, sy, sw, sh, dx, dy, dw: dw ?? sw, dh: dh ?? sh });
      }
    }
    return draw.call(this, img, ...a);
  };
  window.ptQuelle = function quelle(img, rect, tiefe = 0) {
    if (!img || tiefe > 4) return { file: '', rect };
    const src = img.currentSrc || img.src || '',
      url = urls.get(src) || src;
    const file = url.startsWith('http')
      ? decodeURIComponent(new URL(url).pathname)
      : (window.ptPfade.get(url.split(',')[1]) ?? '');
    if (file) return { file, rect };
    const [x, y, w, h] = rect,
      list = spuren.get(img) ?? [];
    const r =
      list.find(
        (q) => q.dx <= x + w / 2 && q.dy <= y + h / 2 && q.dx + q.dw > x + w / 2 && q.dy + q.dh > y + h / 2,
      ) ?? list[0];
    if (!r) return { file: '', rect };
    const a = Math.max(0, x - r.dx),
      b = Math.max(0, y - r.dy);
    return quelle(
      r.img,
      [
        r.sx + (a * r.sw) / r.dw,
        r.sy + (b * r.sh) / r.dh,
        (Math.min(w, r.dw - a) * r.sw) / r.dw,
        (Math.min(h, r.dh - b) * r.sh) / r.dh,
      ].map(Math.round),
      tiefe + 1,
    );
  };
}
