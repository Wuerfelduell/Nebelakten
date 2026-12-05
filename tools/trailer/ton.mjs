// Läuft als Playwright-Startskript vor dem Spiel und nur im Aufnahmefenster.
export function tonVorbereiten() {
  // Headless-Chromium rendert den echten Spielton auch ohne angeschlossenen Lautsprecher.
  const StandardContext = window.AudioContext;
  window.AudioContext = class extends StandardContext {
    constructor(optionen = {}) { super({ latencyHint: 'playback', ...optionen, sinkId: { type: 'none' } }); }
  };
  if (window.webkitAudioContext === StandardContext) window.webkitAudioContext = window.AudioContext;
  const verbinden = AudioNode.prototype.connect;
  const trennen = AudioNode.prototype.disconnect;
  const ausgaenge = new WeakMap();
  let mixer, summe, fehler;

  function mischpult() {
    if (!mixer) {
      mixer = new AudioContext();
      summe = mixer.createMediaStreamDestination();
    }
  }

  AudioNode.prototype.connect = function (ziel, ...ports) {
    if (ziel !== this.context.destination || !(this.context instanceof AudioContext)) {
      return verbinden.call(this, ziel, ...ports);
    }
    let bus = ausgaenge.get(ziel);
    if (!bus) {
      try {
        mischpult();
        const abgriff = this.context.createMediaStreamDestination();
        const eingang = mixer.createMediaStreamSource(abgriff.stream);
        verbinden.call(eingang, summe);
        bus = this.context.createGain();
        verbinden.call(bus, ziel);
        verbinden.call(bus, abgriff);
        ausgaenge.set(ziel, bus);
      } catch (e) {
        fehler = e.message;
        return verbinden.call(this, ziel, ...ports);
      }
    }
    verbinden.call(this, bus, ...ports);
    return ziel;
  };
  AudioNode.prototype.disconnect = function (...args) {
    if (ausgaenge.has(args[0])) args[0] = ausgaenge.get(args[0]);
    return trennen.apply(this, args);
  };

  window.trailerTonStarten = async (dauerMs) => {
    try {
      mischpult();
      await mixer.resume();
      const recorder = new MediaRecorder(summe.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 });
      const teile = [];
      recorder.ondataavailable = e => teile.push(e.data);
      const fertig = new Promise(resolve => {
        recorder.onerror = e => resolve({ tonFehler: e.error?.message || 'Tonrekorder fehlgeschlagen' });
        recorder.onstop = async () => {
          try {
            if (fehler) throw new Error(fehler);
            const blob = new Blob(teile, { type: recorder.mimeType });
            const pcm = await mixer.decodeAudioData(await blob.arrayBuffer());
            if (Math.abs(pcm.duration * 1000 - dauerMs) > Math.max(300, dauerMs * 0.06)) {
              throw new Error('Tonspur mit Aussetzern (' + pcm.duration.toFixed(2) + ' s dekodiert).');
            }
            const hoerbar = Array.from({ length: pcm.numberOfChannels }, (_, i) =>
              pcm.getChannelData(i).some(sample => Math.abs(sample) > 0.0001)).some(Boolean);
            if (!hoerbar) throw new Error('Die Tonspur enthält nur Stille.');
            const reader = new FileReader();
            reader.onload = () => resolve({ ton: reader.result.split(',')[1] });
            reader.onerror = () => resolve({ tonFehler: 'Tonspur lässt sich nicht lesen.' });
            reader.readAsDataURL(blob);
          } catch (e) { resolve({ tonFehler: e.message }); }
        };
      });
      recorder.start();
      return () => {
        if (recorder.state !== 'inactive') recorder.stop();
        return fertig;
      };
    } catch (e) { return () => ({ tonFehler: e.message }); }
  };
}
