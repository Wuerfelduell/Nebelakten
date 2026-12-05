import { GameState } from '../../src/core/GameState.js';
import { TAKT } from '../../src/core/Combat.js';
import { kaempfe, neuerBot, vorbereiten, seeded } from '../durchspiel/bot.mjs';
import { content } from './hu-szenarien.mjs';

const cases = [
  ...[['kessel'], ['echo'], ['maske'], ['kessel','faden']].map(team => ['hs2_starling',2,team]),
  ['pegelherrin_register',2,['laterne']], ['ph_ds_prellbock',5,['eisen']],
  ['ph_ds_prellbock',5,['sq_waage']], ['price_wx_fight',null,[]], ['price_wx_fight',9,['laterne']],
];
for (const [id,seq,team] of cases) {
  const variants = seq === 2 ? ['Bot','Bot + Gestalt'] : ['Bot'];
  for (const variant of variants) {
    const runs = [1,2,3,4].map(seed => {
      Math.random = seeded(seed);
      TAKT.seed = seed;
      const s = new GameState(content);
      s.setGrad('normal');
      if (team.length > 1) s.addP2();
      if (seq === 2) s.flags.add('auf_verbrannt');
      for (const [index,pid] of team.entries()) s.withPlayer(index+1, () => {
        s.pathway = {id:pid,seq,digestion:100};
      });
      const ctx = neuerBot(s, {seed,pfad:team[0],pfad2:team[1]});
      vorbereiten(ctx);
      if (variant === 'Bot + Gestalt') for (let n=1; n<=team.length; n++) s.withPlayer(n, () => {
        if (!s.toggleForm().active) throw Error('Gestalt gesperrt');
      });
      if (id === 'ph_ds_prellbock') s.pfadEffect({fight:id});
      s.pendingCombat = null;
      const weapon = s.weapon;
      return {...kaempfe(s,id,seed),weapon};
    });
    console.log(JSON.stringify({id,seq,team,variant,runs}));
  }
}
