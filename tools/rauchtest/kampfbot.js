// Kampf-Bot für den Rauchtest (wird per addInitScript in die Seite gelegt, gehört nicht zum Spiel).
// Spielt einen Kampf über die normalen Eingänge der Kampfszene (onKey/choose) mit perfektem Takt:
// Angriff im goldenen Bereich, Ausweichen/Parieren im Moment des Einschlags. Im Holt-Training folgt er den Übungsschritten.
window.__smokeBot = () => {
  const { ui } = window.__nebel;
  const bot = { log: [], ausgang: null };
  const SCHRITT = { angriff: 'attack', ausweichen: 'dodge', parieren: 'parry', fertigkeit: 'skill', gegenstand: 'item' };
  let menueZuletzt = 0;
  const id = setInterval(() => {
    const s = ui.combatScene;
    if (!s?.combat) return;
    const c = s.combat;
    const t = performance.now(); // = Kampfuhr bei normalem Kampftempo (core/Zugang.js)
    if (c.outcome) bot.ausgang = c.outcome;
    const lehr = c.lehre && !c.lehre.done ? (c.lehre.view?.(c.duo)?.id ?? null) : null;
    const step = lehr ? SCHRITT[lehr] ?? null : (c.lehre ? ['attack', 'dodge', 'parry', 'skill', 'item', null][c.lehre.index] : null);
    if (s.phase === 'intro') { s.onKey('confirm', 1); return; }
    if (s.phase === 'menu') {
      if (t - menueZuletzt < 150) return;
      menueZuletzt = t;
      const who = c.actor ?? 1;
      if (step === 'skill') {
        const k = c.skills().find((x) => x.id !== 'attack' && x.usable && x.cost > 0);
        if (k) { bot.log.push(`skill:${k.id}`); s.choose({ type: 'skill', id: k.id }); return; }
      }
      if (step === 'item' && !c.fighters?.[who]?.itemUsed) {
        const it = s.state.items().find((i) => i.kind === 'consumable' && !i.cleanse && c.itemAllowed?.(i.id) !== false);
        if (it) { bot.log.push(`item:${it.id}`); s.choose({ type: 'item', id: it.id }); return; }
      }
      bot.log.push('attack');
      s.choose({ type: 'skill', id: 'attack' });
      return;
    }
    if (s.phase === 'qte' && s.qte?.bar && !s.qte.bar.done) {
      const b = s.qte.bar;
      if (t >= b.start && Math.abs(s.qtePos(t) - b.zone.center) <= b.zone.perfect * 0.6) s.onKey('confirm', c.actor ?? 1);
      return;
    }
    if (s.phase === 'enemy' && s.hits) {
      const kind = step === 'parry' ? 'parry' : 'dodge';
      for (const n of c.targets) for (const h of s.hits) { const d = h.by[n]; if (d && !d.result && t >= h.impact - 8) s.onKey(kind, n); }
      return;
    }
    if (s.phase === 'over') s.onKey('confirm', 1);
  }, 4);
  bot.stop = () => clearInterval(id);
  return bot;
};
