// Der Encoder behält den Inhalt. Der Host braucht nur die RTP-Kennung des fertigen Bilds.
self.onrtctransform = ({ transformer }) => {
  const beobachten = new TransformStream({
    transform(frame, ausgabe) {
      try {
        const meta = frame.getMetadata();
        const rtp = meta.rtpTimestamp ?? frame.timestamp;
        const fertig = performance.timeOrigin + performance.now();
        const aufnahme = Number.isFinite(meta.captureTime) ? performance.timeOrigin + meta.captureTime : null;
        self.postMessage({ rtp, fertig, aufnahme });
      } catch { /* Bei fehlenden Metadaten nutzt der Host die laufende Schätzung. */ }
      ausgabe.enqueue(frame);
    },
  });
  transformer.readable.pipeThrough(beobachten).pipeTo(transformer.writable).catch(() => {
    // Beim Schließen der Verbindung endet der Medienstrom.
  });
};
