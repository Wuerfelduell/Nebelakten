import { createHash } from 'node:crypto';
import { neuesSpiel } from '../durchspiel/gesamt.mjs';
import { neuerBot, vorbereiten, schritt, bericht, seeded } from '../durchspiel/bot.mjs';
import { TAKT } from '../../src/core/Combat.js';
const [team, start = '1'] = process.argv.slice(2);
const seed = Number(start);
const [pfad,pfad2] = team.split('+');
Math.random = seeded(seed * 7211);
TAKT.seed = seed;
const s = neuesSpiel({koop:!!pfad2});
const ctx = neuerBot(s,{pfad,pfad2,seed});
let lastState, lastDigest;
ctx.dialogAbdruck = str => {
  if (str !== lastState) {
    lastState = str;
    lastDigest = createHash('sha256').update(str).digest('hex');
  }
  return lastDigest;
};
vorbereiten(ctx);
while (schritt(ctx)) { /* Ein kompletter Botlauf. */ }
const {fertig,erreicht,sackgasse,notaufstiege,abstuerze} = bericht(ctx);
const relevant = ctx.kaempfe.filter(r => /^(hs2_starling|pegelherrin_register|price_wx_fight|ph_ds_prellbock|s1b_)/.test(r.id));
console.log(JSON.stringify({team,seed,fertig,erreicht,sackgasse,notaufstiege,abstuerze,relevant}));
