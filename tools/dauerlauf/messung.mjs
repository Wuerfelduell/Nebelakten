function leseSpiel(mitSzenen) {
  const { game, state, ui } = window.__nebel;
  // Nur den Bestand des TextureManagers betrachten. Der öffentliche Getter glTexture
  // würde in LazyTextures.js beim Messen jedes bisher unbenutzte Bild selbst hochladen.
  const texturen = Object.values(game.textures.list);
  const gezählt = new Set();
  let texturenGL = 0;
  let texturBytes = 0;
  for (const textur of texturen) {
    let hochgeladen = false;
    for (const quellen of [textur.source, textur.dataSource]) {
      for (const quelle of quellen) {
        const handle = quelle._glTex?.webGLTexture;
        if (!handle) continue;
        hochgeladen = true;
        if (gezählt.has(handle)) continue;
        gezählt.add(handle);
        texturBytes += quelle.width * quelle.height * 4;
      }
    }
    if (hochgeladen) texturenGL++;
  }
  const bestand = { texturen: texturen.length, texturenGL, texturBytes };
  let stateListener = 0;
  for (const gruppe of state.listeners.values()) stateListener += gruppe.size;
  if (!mitSzenen) return { ...bestand, stateListenerAmOrt: stateListener };

  const aktive = game.scene.getScenes(true).map((s) => s.sys.settings.key);
  function objekte(schluessel) {
    const szene = game.scene.getScene(schluessel);
    const gesehen = new Set();
    function zaehle(liste) {
      for (const objekt of liste) {
        if (gesehen.has(objekt)) continue;
        gesehen.add(objekt);
        if (objekt.type === 'Container' || objekt.type === 'Layer') zaehle(objekt.list);
      }
    }
    zaehle(szene?.children?.list ?? []);
    return gesehen.size;
  }
  let tweens = 0;
  let timer = 0;
  // Auch pausierte und beendete Szenen können noch Objekte registriert haben.
  for (const szene of game.scene.getScenes(false)) {
    tweens += szene.tweens?.tweens.length ?? 0;
    if (szene.time) timer += new Set([...szene.time._active, ...szene.time._pendingInsertion]).size;
  }
  return {
    ...bestand, mapId: state.map, uiFenster: ui.modal,
    weltDestroyListener: game.scene.getScene('world').events.listenerCount('destroy'),
    // Nach dem Löschen des Programms darf der Renderer dessen Uniform-Orte nicht mehr halten.
    verwaisteGlUniforms: game.renderer.glUniformLocationWrappers?.filter(u => u.program?.webGLProgram === null).length ?? null,
    aktiveSzenen: aktive.length, szenennamen: aktive.join('|'),
    weltObjekte: objekte('world'), welt2Objekte: objekte('world2'), kampfObjekte: objekte('combat'),
    tweens, timer, stateListener, ...window.__dauerlaufBilder.lesen(),
  };
}

export async function texturStand(page) {
  return page.evaluate(leseSpiel, false);
}

export async function messungStarten(page, cdp, fps = false) {
  await cdp.send('HeapProfiler.enable');
  await page.evaluate((details) => {
    // Ein Zeitstempel vor der Fenstergrenze bleibt für das erste Intervall erhalten.
    const zeiten = [];
    let erster;
    function bild(zeit) {
      erster ??= zeit;
      zeiten.push(zeit);
      while (zeiten.length > 1 && zeiten[1] < zeit - 10000) zeiten.shift();
      requestAnimationFrame(bild);
    }
    requestAnimationFrame(bild);
    window.__dauerlaufBilder = {
      bereit: () => zeiten.at(-1) - erster >= 10000,
      lesen() {
        const seit = performance.now() - 10000;
        const abstaende = [];
        for (let i = 1; i < zeiten.length; i++) {
          if (zeiten[i] >= seit) abstaende.push(zeiten[i] - zeiten[i - 1]);
        }
        abstaende.sort((a, b) => a - b);
        const n = abstaende.length;
        const perzentil = (p) => abstaende[Math.ceil(n * p) - 1] ?? null;
        return {
          frameAnzahl: n,
          frameMittelMs: n ? abstaende.reduce((a, b) => a + b, 0) / n : null,
          frameP95Ms: perzentil(0.95),
          ...(details && { frameP99Ms: perzentil(0.99), frameMaxMs: abstaende.at(-1) ?? null }),
        };
      },
    };
  }, fps);
  // Auch der Basismesspunkt hat ein vollständiges Bildzeitfenster.
  const bereit = await page.waitForFunction(() => window.__dauerlaufBilder.bereit(), null, { polling: 250, timeout: 60000 });
  await bereit.dispose();
}

export async function messen(page, cdp) {
  // Die Bildzeit endet vor der angeforderten GC. Beide Speicherzähler unmittelbar danach lesen.
  const spiel = await page.evaluate(leseSpiel, true);
  await cdp.send('HeapProfiler.collectGarbage');
  const [heap, dom] = await Promise.all([
    cdp.send('Runtime.getHeapUsage'),
    cdp.send('Memory.getDOMCounters'),
  ]);
  return {
    heapBytes: heap.usedSize, domKnoten: dom.nodes, domListener: dom.jsEventListeners,
    dokumente: dom.documents, ...spiel,
  };
}

export async function gpuInfo(page, cdp) {
  const glInfo = await page.evaluate(() => {
    const gl = window.__nebel.game.renderer.gl;
    if (!gl) return { webgl: false, renderer: 'Canvas 2D', version: null };
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      webgl: true, renderer: gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),
      version: gl.getParameter(gl.VERSION),
    };
  });
  let info;
  const browserCDP = await page.context().browser().newBrowserCDPSession();
  try {
    info = await browserCDP.send('SystemInfo.getInfo').catch(() => null);
  } finally {
    await browserCDP.detach();
  }
  const rasterisierung = info?.gpu.featureStatus?.rasterization ?? null;
  let gpuRasterFlag;
  if (info?.commandLine) gpuRasterFlag = /(?:^|\s)--enable-gpu-rasterization(?:\s|$)/.test(info.commandLine);
  else {
    const kommando = await cdp.send('Browser.getBrowserCommandLine').catch(() => null);
    gpuRasterFlag = kommando?.arguments.includes('--enable-gpu-rasterization') ?? null;
  }
  const software = /swiftshader|llvmpipe|softpipe|software|basic render driver/i.test(glInfo.renderer);
  const hinweise = [];
  if (!glInfo.webgl) hinweise.push('Canvas-Renderer aktiv, keine WebGL-Uploads messbar.');
  if (software) hinweise.push('Software-WebGL aktiv. Die geschätzten Bytes beschreiben hochgeladene Texturen im Software-Renderer.');
  if (gpuRasterFlag !== true) hinweise.push('Der Startschalter --enable-gpu-rasterization wurde nicht bestätigt.');
  if (rasterisierung && !rasterisierung.startsWith('enabled')) hinweise.push('Chromium meldet die Rasterisierung als ' + rasterisierung + '.');
  return { ...glInfo, gpuRasterFlag, rasterisierung, software, hinweis: hinweise.join(' ') };
}
