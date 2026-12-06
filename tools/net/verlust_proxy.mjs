// UDP-Zwischenstück mit künstlicher Verzögerung und Paketverlust, für den Online-Koop-Netztest (tools/net/koop_netztest.mjs).
// Steht vor einem lokalen TURN-Server: Browser → Proxy (Port lokal) → TURN. Jede Richtung verliert/verzögert getrennt.
import dgram from 'node:dgram';

/**
 * startProxy({ listen, target, delay, jitter, loss }) → { set({delay, jitter, loss, cut}), stats, close() }
 * delay/jitter in ms je Richtung, loss in Prozent (0–100), cut = alles verwerfen (Abriss).
 */
export function startProxy({ listen = 3479, target = 3478, host = '127.0.0.1', delay = 0, jitter = 0, loss = 0 } = {}) {
  const cfg = { delay, jitter, loss, cut: false };
  const stats = { sent: 0, dropped: 0 };
  let geschlossen = false;
  const front = dgram.createSocket('udp4');
  const clients = new Map(); // "ip:port" → Socket zum TURN-Server
  const pass = (fn) => {
    if (cfg.cut || Math.random() * 100 < cfg.loss) { stats.dropped++; return; }
    stats.sent++;
    const ms = Math.max(0, cfg.delay + (Math.random() * 2 - 1) * cfg.jitter);
    if (ms < 1) fn(); else setTimeout(() => { if (!geschlossen) fn(); }, ms);
  };
  front.on('message', (msg, rinfo) => {
    const key = `${rinfo.address}:${rinfo.port}`;
    let up = clients.get(key);
    if (!up) {
      up = dgram.createSocket('udp4');
      up.on('message', (back) => pass(() => front.send(back, rinfo.port, rinfo.address)));
      up.bind(0, host);
      clients.set(key, up);
    }
    pass(() => up.send(msg, target, host));
  });
  front.bind(listen, host);
  return {
    stats,
    set: (o) => Object.assign(cfg, o),
    close: () => { geschlossen = true; front.close(); for (const s of clients.values()) s.close(); },
  };
}
