/**
 * Bilder erst beim ersten Zeichnen auf die Grafikkarte laden.
 *
 * Phaser lädt jedes Bild direkt nach dem Herunterladen als WebGL-Textur hoch (TextureSource.init).
 * Das Spiel lädt beim Start gut 4000 Bilder (rund 600 MB entpackt), von denen pro Ort und Kampf
 * nur ein kleiner Teil zu sehen ist. Hier wird das Hochladen für gewöhnliche Bilder aufgeschoben,
 * bis die Textur zum ersten Mal gebraucht wird (frame.glTexture beim Zeichnen). Alles andere bleibt:
 * textures.exists(), Frames, Breite und Höhe stehen sofort bereit, Leinwand-, Video- und
 * Render-Texturen werden wie gehabt sofort angelegt.
 */
export function lazyTextureUpload(Phaser) {
  const TS = Phaser?.Textures?.TextureSource?.prototype;
  if (!TS || TS.__lazyGl) return;
  TS.__lazyGl = true;
  const init = TS.init;
  const destroy = TS.destroy;

  // glTexture als Getter: legt die WebGL-Textur beim ersten Zugriff an
  Object.defineProperty(TS, 'glTexture', {
    configurable: true,
    get() {
      if (this._glPending) {
        this._glPending = false;
        const r = this.renderer;
        if (r?.gl) this._glTex = r.createTextureFromSource(this.image, this.width, this.height, this.scaleMode);
      }
      return this._glTex ?? null;
    },
    set(v) {
      this._glPending = false;
      this._glTex = v;
    },
  });

  TS.init = function lazyInit(game) {
    const r = this.renderer;
    const plain = r?.gl && !this.isCanvas && !this.isVideo && !this.isRenderTexture && !this.isGLTexture && !this.compressionAlgorithm
      && !(this.source instanceof Uint8Array) && typeof HTMLImageElement !== 'undefined' && this.image instanceof HTMLImageElement;
    if (!plain) return init.call(this, game);
    if (!game.config.antialias) this.scaleMode = 1; // wie setFilter(1), nur ohne die Textur schon anzulegen
    this._glPending = true;
  };

  // nie hochgeladene Bilder nicht erst anlegen, nur um sie wieder zu löschen
  TS.destroy = function lazyDestroy() {
    this._glPending = false;
    return destroy.call(this);
  };
}
