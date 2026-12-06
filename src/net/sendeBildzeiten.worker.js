// Der Encoder behält den Inhalt. Der Host braucht nur die RTP-Kennung des fertigen Bilds.
self.onrtctransform = ({ transformer }) => {
  const beobachten = new TransformStream({
    transform(frame, ausgabe) {
      const meta = frame.getMetadata();
      const rtp = meta.rtpTimestamp ?? frame.timestamp;
      const fertig = performance.timeOrigin + performance.now();
      const aufnahme = Number.isFinite(meta.captureTime) ? performance.timeOrigin + meta.captureTime : null;
      ausgabe.enqueue(frame);
      self.postMessage({ rtp, fertig, aufnahme });
    },
  });
  transformer.readable.pipeThrough(beobachten).pipeTo(transformer.writable).catch(() => {
    // Beim Schließen der Verbindung endet der Medienstrom.
  });
};
