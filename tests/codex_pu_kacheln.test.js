import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { tileIndexFor } from '../src/world/weltThemen.js';
import { kantenMaske } from '../src/world/kachelUebergaenge.js';
import { TILE_KEYS, TILE_INDEX, SOLID_KEYS } from '../src/world/textures.js';
import {
  TILE_CELLS, SHEETS, buildingFacades, facadeAtNight, KG_TILE_ANIMS,
  WX2_TILE_ANIMS, themeKeys,
} from '../src/world/assets.js';

const json = (pfad) => JSON.parse(readFileSync(pfad, 'utf8'));
const karten = readdirSync('src/data/maps').filter((name) => name.endsWith('.json'))
  .map((name) => json('src/data/maps/' + name));
for (const name of ['gebaeude', 'treffen', 'wexmoor', 'packs/k2_orte/maps', 'packs/k3_orte/maps']) {
  const daten = json('src/data/' + name + '.json');
  karten.push(...(daten.maps ?? daten));
}

// main 6a04ea85d7cebe466faf274fba714793a6c3bd84 · tileIndexFor mit Fassaden wie in buildMap.
// [Breite, Höhe, Kollision, Animation (optional)] · Ein Bit pro Feld, Zeilenfolge, Bit 0 zuerst.
// Kollision aus den Indizes in SOLID_KEYS, Animation aus animateTiles/animateKanal bei aktiven
// Effekten. Masken je Karte als DEFLATE-Rohdaten in Base64. Tag und Nacht waren identisch.
// Der Vergleich bleibt ohne Git-Historie und nach dem Merge ausführbar.
const vorher = {
  altmarkt: [56, 32, '+/8fC2DABjiQSAaGA4UMDAwy7A6BDAwMIqwYiv8TTWECfEajOgJmGR4AAA==', 'Y2CgJajDQ9EHAAA='],
  ankerhof: [30, 12, '+/8fDpgZIMCZQcCNgcEByjsg/////+MQFQA=', 'Y2AgAnw4/h8MAA=='],
  ashgrove: [64, 28, '+/8fO2AgEvz/f/j////2fwjRhM35////Y6jlqDQjUL4BRLMx8DT+//+fkwnKZ0DQc0C0A6o4GAAA', 'Y2CgDvj///D////t/6DTVDKebAAA'],
  atelier: [24, 14, '+/8fBGQbGhgb5jGCyAbGhg1QBl8DTKTh////AA=='],
  ballsaal: [36, 20, '+/8fCvgZGBjkGX4wNjA2yDNIMDAwNDAyMDBIsDHztIEZcBEDhgMNqCIYjB8gAwE='],
  crypt: [20, 12, '+///////jAwSCQ2MDBIMKMSP//8B'],
  docks: [34, 14, '+/8fAewZoMBAocHRgQENfLD/Y//n/4f/H/4f/n8YpJwfAA==', 'Y2AgBRz4/+H/h/+H/x/+////f34A'],
  ebba: [40, 22, 'Y2BgYGBgKvjHx8AgwMDhwCAgwcHAIAESnMDIAaQaOIESYIKBg4HlwnFOBZAcQwgrQ4M8SFoexgKLIYMQVoZQEC0A4f7/f/z/fwA='],
  gaskanaele: [48, 13, '+/8fDOTRSUYGIGhAJv//P/7//39FBgYBhsb//xnBSiFk838YAAA='],
  giesserei: [34, 18, '+/8fAu4zMzDk8zMw7GFkYGBgY2BgkGBgYEhgYGBoYGRgsChjYGCIgArsAKuwQVXB8O/////8AA=='],
  haus_morrow: [22, 12, '+/8fBBwOsAk08LIkMByQcGDYJ9/AyJbAyCjhwPDv/38A'],
  haus_vey: [22, 14, '+/8fBBrY2BR2JHLkMTBJNDCwKTQwMiQwMElsADM5Hvz/zw8A'],
  katakomben: [52, 38, 'bcShTsQwAAbgv2mykpBs4CaWDtRp3LmieAIIdgYE6h5goZ1GnMJg9ii3YYY7HqEJYglqd2qXlP6EnOUTH3nUyL/bt31P66+wLeZTDXw0xvXnXT6/QE8XzpxNwiKsyTAOnJnZGKSap35bwpn0Jzxg6d+lXgFZ4RsFfIrn2gloP6gizMLGYSAPI0Nga6LLovFfaundna5wneReJACggQTwAtWNu9WrTsXSt+TIkgfayJ2KHCk338zSfJJp/fh6adAtknwvUVc42Tx16l7sZBJsJ/iPXw=='],
  kontor_thorne: [26, 16, '+/8fBOQZBBL4HXYw8j9ks2GRYBBIYHBo4GVgZDsA4TA0MDIwsjGAOA/+//8PAA=='],
  kraterwald: [60, 40, 'JdC/SwJRAMDx73te3rMuPKPgTspObMitaApEngThEARNQkM/trZWIegUAysCCQdHk9aguaWTHJoCN0f9F5yuoS6wz/Zdv1E0c7I9Nj1L1Z/CojS6D5XyZ0kwGoqj5bqkYGlTX7X778Bm3PIUnBoGLWZkBtCa59Ks8rtTBXEa/ccN8DyXEgYMRGvpAMqdnlmTpO6qhWyRfVXx9wLB5CVvIZWd6UxGOkZwP7fGG6y6TXyT4OYC8mjbYdH3hW4mfDyftmOzswA9EbO/JefpajA20cEwyaGF54YinM+JbjYpkuNjnd7S8vVajmofiklOO5e/uvGlfRG5tqdIT9cVHn7qZwV1hhOYoMqN24QkNhiG/4+iPw=='],
  marsch: [60, 40, 'NZAxT8JAAEa/tujVxauBAaOhNTHGzdXBcGcYNC4uTi64+C9M7ogYdJLFGf8JTXRg9CecyOaC2wG1n8To29728sh/UjxXPMkMZzlJiThequklQTwjRR+w5LVGZj1FA4fxgGraHvWKb3ZS8HNIOY2cLBYGsmb6QwrtPiK/MP2BamA4C7x/wVV9dWKa0E87p6UAsOUmKWBtIJFHlf31GDhANgKwCSDGL/Z4JYQD6qUCjrT9Ygv34uKSCmGp78iHYCwTT7GNm2WkySMb6TnXSkxCy/RNag1vUGzsvXcJUCeP/qQyb1ddR+GV1ab0txmVa3XV7pSdZjIXOc9dNFbaMyxq5d+hHw=='],
  nachtmarkt: [30, 13, '+/8fDPgZMIAAAwMDD4MNiPnhPxzYAwA=', 'Y2AgEvz5Dwb2AA=='],
  nordtor: [64, 30, '+/8fO2CgEvj//7/9H4iRWGlc+hQYbBgYDjAwMjCo4JAHA0Ys9uEFAA==', 'Y2CgD/j//7/9n/9gAKbpZC0GAAA='],
  pestgassen: [58, 38, 'TZAxDoIwFIb/IqE4yVhdyuI5kBt4BFhMvANJGxdGV528CoOhR2Glo0n1SdtBX5r3mnz5//6vRKE4UgC4+XZA4wcKbSUZsnJUriKjBFnlJLXO+Ev/g/IPslIUgGY6WGS4+CGIwcM3r+egPA5B+VyRoW2EZ8eLCDHQS44KCU1qxzpAo0GKBIlm0ECOUQE0qTuxzlXUun4dlftoqxEC1eFNxzErd7XytMBHlodcYtkOKUr4s6SNa3/iX2y+'],
  resonanzkammer: [20, 16, '+///////jAwSHxoY+UEEgwRDg2SDJAOEBSV+/P8PAA=='],
  revier: [30, 16, '+/8fApgZKtgYGBoYGQoSGBgYJBgYGNgOgLgMD+wZGCQ4GOTZmBgaGhkYEhTAXIZ/////BwA='],
  rostkapelle: [24, 12, '+/8fBAwZZjAyNLAaLACRDCCSk2ECI0MDI0PD////AQ=='],
  schlachthof: [30, 14, '+/8fDOb/f/ifjYGhQZLhQAITA4MEAwNDGQPDDkYGhgR2CBckC+Q++P//Pz8A'],
  schleierhaus: [30, 14, '+/8fDOQbGPjYFBoaGDkUkhkYGCQaGJj+/f//n5GBIaGGgU2CgYFBjYFhApD74P////wA'],
  spiegelkabinett: [26, 16, '+/8fBOQZGBIYGBp+fqxgY2CQgHAs/8E4Pz40MzIwQDgP/v//DwA='],
  sternwarte: [18, 14, '+////395hgT2HYzMbDwSDAkMDYwMYgwREMa///wA'],
  tavern: [20, 12, '+/8fCOofyDM01DNIJPQwMkgwNDAeAxEMP/7/BwA='],
  theater: [36, 20, '+/8fChgZGBhuMDAw9IAYEgwMDA3yEMzQ8LD+h7wEdsb//x/+g9VIQjBDA0j7D5CBAA=='],
  traumkeller: [20, 14, '+///////jAwSHxoY+SUYGhgZ0Igf//8DAA=='],
  uhrturm: [20, 20, 'FcmhDQAhFETB3VyQeHKGFihxy/ht4nCPICcDgL+xYpXLGgpnKk2/8ljsqfQX1oEL'],
  waisenhaus: [30, 18, '+/8fDOQZOBi+MdzaxtiwLZeBgUHiBwcDmx1TA5i7IPc2AwcDGwOQy8CQwKDAIAHjNjA8+P//Pz8A'],
  warehouse: [22, 12, '+///////8swJbAwNjDwJjAxSDAxqDBMYGRIYGCQYGP79/w8A'],
  pfandhaus: [16, 10, '+////3/5H4wNH5sZGyDw/38A'],
  bestatter: [18, 11, '+///////CgkNDZJMbAwSIAYjExvHj//2AA=='],
  hafenmeisterei: [18, 10, '+///////DGkMDZYObAwSDAkMDYwM//7zAwA='],
  mietskaserne: [16, 10, '+//////GhsYGxoZGKPz/HwA='],
  revier_fluegel: [32, 11, '+/8fChgYWxoZGFuaJRhbmqHs99/ftzMyMDSAMEgJAA=='],
  buero: [16, 10, '+////3/+BsaGg42MDRD4/z8A'],
  treffen_waage: [18, 11, '+////395hgSGBkYGNgYJGOPHf3sA'],
  treffen_kreide: [18, 11, '+///////zPUMDYwMbAwSDAkQxo//9gA='],
  treffen_russ: [20, 11, '+///////jAwSDA1oxP///AA='],
  treffen_lichtlose: [20, 11, '+///////jAwSDA1oxP///AA='],
  treffen_salz: [20, 11, '+///////jAwSDA1oxP///AA='],
  wx_bahnhof: [40, 18, '+/8fBhjggIclwcGAARf4b//n/380AizB4sDAwAhRAgIA', 'Y2AgC/yX/XH7/3v5H///4lQCAA=='],
  wx_torfstich: [40, 17, 'HcuxDYAgAADBh4RESidwFUfTzRjBDTROQGki5A1+cd2rOk9Rd4omDg1cmgdAEeop64BnaYHXnqn2wG1PY5tBQ9yafx8=', 'Y2BAAv/rGRgOwAmGAyCiAUZ84K8BERUMDB/kKxgYHvyvAIqDCIb/tQwMDH/qEeYAAA=='],
  wx_kahn: [16, 9, '+////3/2B4wNBxsYwfD/fwA='],
  wx_zelle: [11, 7, '+/+/nkVZ4iDHP3kA'],
  wx_salzmarkt: [40, 14, '+/8fBTCQDMDaAA=='],
  wx_bojenhafen: [40, 12, '+/8fBhjggIeDgZkFzLL/Y//nPxLBwPDnPwIAAA==', 'Y2AgCORfyFf8l2dg+AEhZBkYbP7///v/9n8A'],
  wx_oberstadt: [44, 11, '+/8fFfAzoAEOBgYHdDEGBohaAA=='],
  wx_pfahldorf: [38, 12, '+/8fGez///f+fwYGBoY////V1//f///+/f/v/zd8///b/tHf3//4K0CSB8BKAQ==', '+/v/////jny/P9j/OGz9h5mBgeEDAwMDgwWI+CX/vbdftu1/w8P2j/YPfjAyMDDEAcUb7BkY9D4AAA=='],
  wx_akademie: [24, 12, '+/8fBOzt/jAyNEiyNTAyNNT/+czOcJCRoZGRYSYjQ+P///8B'],
  wx_lucent: [14, 8, '+///f30D+4HEBAYJhn//AQ=='],
  wx_vergessmoor: [56, 30, '+/8fDKbOclSTUZjAzcC0i/PAZsbGe6dbTFu5G3UeNCocUJfYwMTAvYKRgYWBoWNJpzAzg4L8F0+GB3yaSrvEHZoY9AS+sBYIBDh5nVAWYkhmZGltFU5ucDk4obAhyY1RcKYrz2I+DolWBoYGDmeWDcxNDh8cWto8rYKPMVw4oKzkFsDj2ah4MciFw+OJJReHIytbw2Q+5lNGKg3yLSUKDBwNih3s0xgZGjo9uC4oMjT0BnNFKTA0cDYu4FAQajip4HCFpeOMPxNTOMeEBohP/gMA', 'LYyxagJBFEXPjOvwGAaZLBaWw7IEC4v4B6+QsGAj4gf4KS9BZMsUqVLlO1JZWadKnU8xIzndhXMu3Hn/0JDIEf8ll8LLz/a0ngoJK/q4AKLcPenH1sPsoPwmKcugr6xyzxPZD9q1TGim5pw1l3y0ElzOUGYsXI0dGdQ4eRV/xbTrNpnBle/9hqFZRlEXsOTHtmdeZShjONeWuPub9hCHUten0GL1bEzPnoO88c8N'],
  wx_wachhaus: [30, 11, '+/8fDOoFGATZWBxaJBk/1DMwMEgIMDCwsTg0/Gf88L+e4Q9IBTMA'],
  wx_leuchtturm: [50, 36, 'dY6xCcNADEU/Vmk4GbKAyRRXmFzAZcosk1IjZIgMkdJlOq+ggAc4SKPCWOHORao8Pmo+/yH3H2miQWg7ckYwGl4UlXOHRRIKG84ZsHGYLuacndX9U4fzPq+XFcGQHte4HFYEFc4U0WPi4mgSELUU76JIUhVzTdoVq/tKJ6EobAjanZb2Ke0Nvd6hY5EIWwdtNicrKX/85ws=', 'Y2BAAgoMDlCWA4MCgxKQ0cDAAZPkAREcDFABBwiHBaoPGTQgmAJQPQIghQ0MDDwOUM1NUAUaDLiAAIRihBvPxMDADKJZYVLEAQA='],
  wx_salzwatt: [54, 30, '+/8fBOqPSLE4GPBLCGoxTGNlEONQXSKk0MAowdrptCkhgoGBwYFFwjBAR8DBJY/hgigHx0xGBqHFiixJHiwsDIIBNg4ONkwMDm5qAt3HQg99ZO/mEEhIzPZ0bTER4GF4oOEiwLJPiGGTkMmWRgYHRieGH4YSCSwZjBGHGFrkEhj0GHiYJjA0cPY5bWjgSnjS7HKCgSHigMgsbRYGtg6WJEamhpWcDIryDAkMDA8YeRgkPHgdEgSYjnGxebU2N7SLHnBg4PgA9sJ/fgA=', 'AcsANP/unO//PsNfxBgEQDAPGAEqAJYFAAYIBKQSIIABGAWIQrJgWAAAAAAEGDFQLBBARGoA0BUICJkBABIhIQRiSAQEABEQKEBAPAIAQAYmEIvAVULxBosIEABhY0lFhCQQBADgIEAQBL4SAKISJJCBAEABQACoERhgBGgBGEAAhB5AACoADAKQAIAJikKwgApg4INEyAAAWAAUmisEAAaIBGABAoCpCQAhHwBgAADgAQwAGEgNQEAQAsYCAgqFAYCGFcBAAAgQnvrP7//9Aw=='],
  wx_glocke: [20, 9, '+///////7AISbI2MDDMSGxk/yDP8//+fHwA='],
  wx_altstadt: [54, 30, 'Hc+xSsNAHIDxL8eBrUsPlHKdcov0nHTslBTRWXyC3NCH6FDjv3TomLGbFJ/DxSVuvkMQNwezJTQQab8H+MHX98dewHslk9k5iP7aTePEvdXVx/bGLFbLv+piMIuNa2AcXaq5yBDgPuyNx/OeJV1zOy93j2mC1NWhGEXhrHGItmYAkVIoB/s1GK3Cqql/Ntgsf+6g3GZpjtRXgo6CN0fYMgTD2BlBS3v4LKaErm2/r7Fp3i2hLGL1auUBJndPv6eFfvQP'],
  wx_flossfriedhof: [40, 18, '+/8fBuQ/MPA/wEbU/3ls/4+BgYHhAIL4/7j+z///DPIHsBMgAAA=', '+///////8h8Y+B/wJzCwHcBGMDAwMICJBlTiQD0DX8N/bMR/BvkD/wE='],
  wx_lichtamt: [32, 20, '+/8fAhgZGBtQMQMUQ/j2/+r/IMSwY5A5AA=='],
  wx_torfbrueche: [48, 30, 'ZcixDYAwDERRSxRXMgKjeDQ8miXWoGAEyhSWLgqmcOAXr/jkNwTuFO3VYcPN4LMwuMbeUg0ZXX+5kgcnxVV8uBTzSBBn8TmlDg==', 'Y2DAADYMBVDSAkqCgAWmQpoBGwZ2DBIJAAA='],
  ds_endbahnhof: [44, 22, '+///////8gxA0MAIIiWQmAcYmHkaGHkMDuASxWAimYBdFET+AFn5HwA='],
  ds_schwellenring: [44, 22, '+///////8gxA0MAIIiWwM3/86P/f0Nj//wc/DgVgJkQBWC0ew36ArPwPAA=='],
  ds_arbeiterbogen: [44, 22, '+///////8gxA0MAIIiXwMQsY2AskGNgLGNqhTOLUoin4AbLyPwA='],
  ds_kalkmarkt: [44, 22, '+///////8gxA0MAIIiVQmCwgpgMeJnFqUc39AbLyPwA='],
  ds_bruchstufen: [44, 22, '+///////8gxA0MAIIiWQmAcYmHkaGHkMDuASxWAimYBdFET+AFn5HwA='],
  ds_signalhang: [44, 22, '+///////8gxA0MAIIiWwM3/86P/f0Nj//wc/DgVgJkQBWC0ew36ArPwPAA=='],
  ds_speisewagen: [24, 14, '+///PyNDAxZUAEYw7v///wE='],
  ds_runddepot: [24, 14, '+///PyNDAwIJgBGcDRP///8/AA=='],
  ds_pruefhaus: [24, 14, '+///PyNDAwLxgBGcDRP///8/AA=='],
  ds_teesaal: [24, 14, '+///PyNDAxpq7G8HImSR////AwA='],
  ds_lohnbuero: [24, 14, '+///PyNDAxZUAEYw7v///wE='],
  ds_nachtzug_wagen: [24, 14, '+///PyNDAwIJgBGcDRP///8/AA=='],
  ds_nachtzug_lok: [24, 14, '+///PyNDAwLxgBGcDRP///8/AA=='],
  ds_rangierwueste: [48, 30, '+/8fBBgZgKABP9nY//9HfzuEpL9KCAl27H8A'],
  ds_klopfbruch: [48, 30, '+/8fBBgZgKCBKLKAgb0AlaSdegxZsGP/AwA='],
  ds_rufschlucht: [48, 30, '+/8fBBgZgKABK8lIAUm5OWjuATv2PwA='],
  ds_letzter_bahnsteig: [44, 22, '+///////8gxA0MAIIiWQmAcYmHkaGHkMDuASxWAimYBdFET+AFn5HwA='],
  ds_unterschicht: [48, 30, '+/8fBBgZgKABP9nY//9HfzuEpL9KCAl27H8A'],
};

// Der Browser ergänzt 19 IDs und bereitet 18 der 80 JSON-Karten anders auf.
// Diese 37 Fälle stammen aus window.__nebel.content.maps des main-Builds.
// [Thema, rows (mit LF getrennt), Kollision, ggf. Animation], ebenfalls DEFLATE.
// Alle übrigen Laufzeitkarten stimmen in rows, tiles und Fassaden mit dem JSON überein.
const laufzeit = {
  nachtmarkt: ['nachtmarkt', 'U1YmDnApOzkph4NY4SAWmIZgCBcuxqVDJODSIxIMrEJnohWGoQqlpaWlYVEI8bwPRnD4oLG4AokEXHVEAqIVAgA=', '+/8fBhhwARYQwcNgA+X+RwUA', 'Y2AgC/yHAwA='],
  treffen_namensgilde: ['s_lichtlose', '8/TEBFxYxDy5PMsxwBAShAFXVzgTAA==', '+///////jAwSDA0YxI///wE='],
  treffen_schichtbund: ['o_waage', 'q6nBDrhwiNdw1RRjBSNaAgcAAA==', '+/8fBBgZGvCj////AwA='],
  treffen_kalkofen: ['o_russ', '8/TEDrhwiHtyeZZjBSNawtPT1RVLWAEA', '+/8fBBgZGvCj////AwA='],
  treffen_stellwerk: ['o_kreide', '8/TEDrhwiHtyeTqBQDkSAAt4cnmWYwUjQcLT09UVS1gBAA==', '+/8fBOwZ/jAyNOBB////BwA='],
  treffen_salzds: ['s_salz', '8/TEDrhwiHtyeZZjBSNawtPT1RVLWAEA', '+/8fBBgZGvCj////AwA='],
  wx_vergessmoor: ['r_vergessmoor', 'nVQ7ssQwCOtzOlqdgJbhAJz9jQEDdvKa9RZJvAiB+AC/nQdcx4yZMb8QL3WnZXsAE1BPW1jtm3ACv/sCLgJbIBscZqwRUjHmX6iH2+QXgBnHAWw39Qbl9ZMOQ9xjfepXqKz0dZJv4xuo/SQWYeeTZFUh2FbXivEmJddTI3JXVZk6b2a1zBE38JDBHdCRjOlibJjZcis06lx5DzO8GsCaMSRW3fYHYwKVd9ndCEICve0yisjbNqOOlmAscfTuXAdmKyGB2GEHoQMZ0ak7J6FukDB7/im2VspIcab28F6VXWThq6ZQtZ1j64ctTpYW3qMZODKwCpeSqMKPctikmReVO8VclmEDMeSe05xokgmEBhD3tFXT1yyT2PE3HuzCd1MPZI03XX4diGEZ8mjvgyEOxmi/B7k2Qk5NRtAVvoAoNju2GmbEF6PLHRM1gWDDmdeV46Hi0TljmL+BGOqNsxYdjvUdznxN++o4/W2N3ywzilWO384f', 'Jc8xagJBGAbQ758d46zKxiAkWwScbQTBJkIaq3FDgpYBK0uTA8QbfCsrCCIIVukEPUDwBNpYieQIewRvsELybvDy/I+E0ni0FKiOv18JznM+00taWWJZDH8U/LVAA7NURGDrWx9Z0FS7BxABLoWvqnNqJlV8CDitjeAOyzFGb7j7fq1sAhOmAE2s194EF8fUb78f8csIsav0GR2cM73syaCrb1gLJLaa5fTTwlBQvBcw6ZX2Ebh4KQ0BSgJjwb7FQPN0C+WB/J/kVw==', 'RY6xEQIxDAQX8Gg0j+fHoUOVACmRwy+DUlSaI+qgFF72A6dgg9PcHUxVJAfPD+3A6+p3IOOGVEDnm6aBNcE7KyY4GeM27cJlh5+AXp5hlwK2Uvln+H5RgWM02LDeWkBpSLRC4ieRgaWN6GU7lnxtzzJTD30A'],
  wx_salzwatt: ['s_salzwatt', 'nVRJrsUgDNv3dGx9gtzCZ/8qSchEF+9HaiXAzoQD+R97KCL7o+D9ia3dbIfvRz8IGjre0PR/2X+oBDO8AN+gDHyJFr4jICz3FrzQIo11M3MTPkpLNq2sxPdyg7hpLJhNY21CpZGttgPZPuElZpofftLuSaof7CQbRGtLba3RoiWIHkRLlAaILDbfLi6S0KN10dc6CyCiuRqNNoWxmIRj0cbVakaIBjC1iScai6ZazyTRQNtFXMCgRT2zk/sC3EnRVFNOGx4bnFBEC7mdLgtRaPwYjhqtuXtrsyZh3FhMxY2mKmG9aMoRfJm7RFNDfk7szblfzZwAR+FeZqcNyHk22IV8jZbQafEZbQJSuuMJe850mU4yCuGtCuKIi/UtZU2iLagT8Lv9AQ==', 'Hc89agJBGIDh9xvGzRoG/QSVwSI/hLRhhZQioyyewXKwFbxCdrNFCOmD6VLkIFsESekRLDyAOcEG89zgaZqzp++RDVnX9wzvLYbcfxoK8fJKFpdAsH4cHOQb9i34ELSCFVgIE8LEwCLRt53UvxcVGuN6JvTVcUhztVOD6uNXCWI43fpIlOUzXEUecEDR7pgM4rEKP+Br3d5Bgl1BUQpyTYSDOHzqwo2yu0zmZVW8DOpAevovNN0/', 'Fc4/agJBFMDh3xvHRcOCrxGmioUWkmrTB3lCDmHnYDpPMYsggr0YCMGjCEqw0yPsCZS0geCfC3x856/LdbAb74O3ohXEsaqT4TeOJEEWFHEE4MOr5fA+5VSHT0EFJuCBPvbmIMt0uRX7zWYo8WMoePVUmPqBA+2lEgQ2EiJRAvBsvJDf/dR8cgXEamYHCOi6y6MRIZWCdIhQSU5o5Iby45wrJc3bW6Oh33/Hy/W/dgM='],
  ds_endbahnhof: ['ds_stadt', '8/QkHnBhE9TT09Ojt2I9osGo4lHFw0wxCQAA', '+/8fAj6ACH4Yk5GBgYFBAkQ0UJ/5A2wLAA=='],
  ds_schwellenring: ['ds_stadt', '8/QkHnBhE9TT09OjhmJMcVTFehAAVqxHNBhVPKp4mCkmAQAA', '+/8fAj6ACP7///f////B/gEjAwMDgwSIaKA+8wfYQgA='],
  ds_arbeiterbogen: ['ds_stadt', '8/QkHnBhE9TT09Ojt2I9osGo4lHFw0wxCQAA', '+/8fAj6ACH4Yk5GBgYFBAkQ0UJ/5A2wLAA=='],
  ds_kalkmarkt: ['ds_stadt', '8/QkHnBhE9TT09Ojt2I9osGo4lHFw0wxCQAA', '+/8fAj6ACH4Yk5GBgYFBAkQ0UJ/5A2wLAA=='],
  ds_bruchstufen: ['ds_bruch', '8/QkHnBhEywuLi6mt+JiosGo4lHFw0wxCQAA', '+/8fAj6ACH4Yk5GBgYFBAkQ0UJ/5A2wLAA=='],
  ds_signalhang: ['ds_stadt', '8/QkHnBhE9TT09Ojt2I9osGo4lHFw0wxCQAA', '+/8fAj6ACH4Yk5GBgYFBAkQ0UJ/5A2wLAA=='],
  ds_speisewagen: ['ds_zug_speisewagen', '8/TEDrhwiHtyeZZjBSNaAgcAAA==', '+/8fBBgZGvCj////AwA='],
  ds_runddepot: ['ds_bahn', '8/TEDrg89bCCUQlsEjgAAA==', '+///PyNDA0H0//9/AA=='],
  ds_pruefhaus: ['ds_innen', '8/TEDrhwiHtyeZZjBSNaAgcAAA==', '+/8fBBgZGvCj////AwA='],
  ds_teesaal: ['ds_teesaal', '8/TEDrhwiHtyeZZjBSNaAgcAAA==', '+/8fBBgZGvCj////AwA='],
  ds_lohnbuero: ['ds_innen', '8/TEDrhwiHtyeZZjBSNaAgcAAA==', '+/8fBBgZGvCj////AwA='],
  ds_nachtzug_wagen: ['ds_zug', '8/TEDrhwiHtyeZZjBSNaAgcAAA==', '+/8fBBgZGvCj////AwA='],
  ds_nachtzug_lok: ['ds_zug', '8/TEDrg89bCCUQlsEjgAAA==', '+///PyNDA0H0//9/AA=='],
  ds_klopfbruch: ['ds_bruch', '8/QkDXB5FpMERjWQriEyMpIQm94aSPbDcNAwGg+DQ8PICVYSAQA=', '+/8fBBgZgKCBKLKAgb0AlaSdegxZsGP/AwA='],
  ds_letzter_bahnsteig: ['ds_stadt', '8/QkHnBhE9TT09OjhmI9T3QZ3Ir1iAajikcVDzPFJAAA', '+/8fAj6ACP7///f/AzEZGRgYGCRARAP1mT/AFgIA'],
  ds_schlackengrube: ['ds_bruch', 'xZJLDsAgCET3vRnn6f2TrlQGZrA0TWSlwmP4aNazy+6WHQaYCwF3nk1qAALcWDDXAmIAXN1JKIQKKSC6DLlejlUp/AewKTEvc2WAL4wAdAEaCEvaK0AQRBsFRNpcH1dI8U68BCqF4iPxpjdx80EBuUL1W9XQxj0A69s3Ffo9SPsCNO0B', 'XY6xEcMwDAMBNXEnbZBRPFqgqHDplZzzIhzBE4gRlcJ3QfGH45EE3EPEkP64QCxyiP3wKnp1a+xYrLEA1xab1m5KRJm3PZjGW9UcvuaCpM8TtqpmXK/g8ExAiiziTRwPbJRl7bRz+t/8bjXL+hc='],
  ds_gasthaus: ['ds_teesaal', '8/TEDrhwiHtyeZZjBSNaAgcAAA==', '+/8fBBgZGvCj////AwA='],
  ds_apotheke: ['ds_innen', '8/TEDrhwiHtyeZZjBSNaAgcAAA==', '+/8fBBgZGvCj////AwA='],
  ns_altmarkt: ['altmarkt', '3ZVNCoQwDIX3ucbbSi8xLt1MKRZP0Ft4dkm1f2jRxgFxPmh8hjyEIi9ayyBYC39gfUXeQGwXTT4EoMdKeGZqJ2KDOmboEhc0S1JCSCnnnGuxrPNsnBqNUzBKv8gYY2KtUc5sxo8aY61Rzty51R8bvxvtxtnz30bp5ZzxmPElP/lrouMoQuvhmt7oOMLrCR4U5XsiLItU836hQcJlpcXGBQ==', '+/8fC2DABjiQSAaGA4UMDAwy7A6BDAwMIqwYiv8TTWECfEajOgJmGR4AAA==', 'Y2CgJajDQ9EHAAA='],
  ns_sternwarte: ['sternwarte', '8/REB1wYIp5cnv7lKMDfk8uz3MnJCcYPCQkpBwlBgLMzlIFXCA6IF3IiSggFeOMwCwpcXWEsAA==', '+////395hgT2HYzMbDwSDAkMDYwMYgwREMa///wA'],
  ns_katakomben: ['g_katakomben', 'vZRLDsMgDET3HItNZfk2+P5S1fDxDDbpZ1G6CCU828w4iHw/Cv2za4jonHwGNavWn61DmuCFwppZbbbGiNNxSF5ErCKUjBTywNdDe0Znmr9zqPVoVBNPld56JsVVnFPR6upl6sLSnK5tNxBk2iYFFLe9wt0nh6LEnmvALUJtqAoQqNJ1FVoroFSaMit+Qnrsh1keQS6eL++UvoXU2wntAL6wjxggWLd27pDsnhygFRTbL357JHmoGqTCrfa4fuRT1KziWupTJnQ+Dr13H+AWaq8P3uuw7ExK9uGNIEGmcjYlWR1xfoWOd3Bq7uyIfkIGZkeAuQwZbxhZ+m3smtm6a+mGNYKqxY6o76Bo8rwt6EwBUi9vUfuZENos1V2I78f/oCc=', 'bcShTsQwAAbgv2mykpBs4CaWDtRp3LmieAIIdgYE6h5goZ1GnMJg9ii3YYY7HqEJYglqd2qXlP6EnOUTH3nUyL/bt31P66+wLeZTDXw0xvXnXT6/QE8XzpxNwiKsyTAOnJnZGKSap35bwpn0Jzxg6d+lXgFZ4RsFfIrn2gloP6gizMLGYSAPI0Nga6LLovFfaundna5wneReJACggQTwAtWNu9WrTsXSt+TIkgfayJ2KHCk338zSfJJp/fh6adAtknwvUVc42Tx16l7sZBJsJ/iPXw=='],
  ns_salzmarkt: ['r_salzmarkt', 'CwoiDnAph4crg7FyOJhE5ivDRMPDlbmUlZVdlCEARiOxXOAUlw4I+OggAA42lx6RYIQqJDocA4gEXHVEAgA=', '+/8fBTCQDMDaAA=='],
  ns_flossfriedhof: ['r_torf', 'q6sjDnARqQ6qMAACkJgo7IAhpRAsVofJRGJzBRAFaKKwDot70DkoUYjsWxTvDkWFhAAA', '+/8fBuQ/MPA/wEbU/3ls/4+BgYHhAIL4/7j+z///DPIHsBMgAAA=', '+///////8h8Y+B/wJzCwHcBGMDAwMICJBlTiQD0DX8N/bMR/BvkD/wE='],
  ns_torfbrueche: ['g_katakomben', 'zZNLDsAgCAX33szrwP6dvSklKim2YmPb2fF0EvCTc4wU3D8n8AEASMZckynBlE+EHStocCsQ+YKU3wi9GYqgmTnuNggLpkwc4afCxaRu+qJwatZJm4vrC+3DWiOEW6qg/DgBgC4Q0WJhsKVRwsIG', 'ZcixDYAwDERRSxRXMgKjeDQ8miXWoGAEyhSWLgqmcOAXr/jkNwTuFO3VYcPN4LMwuMbeUg0ZXX+5kgcnxVV8uBTzSBBn8TmlDg==', 'Y2DAADYMBVDSAkqCgAWmQpoBGwZ2DBIJAAA='],
  ns_bahnhof: ['ds_stadt', '8/QkHnBhE9TT09Ojt2I9osGo4lHFw0wxCQAA', '+/8fAj6ACH4Yk5GBgYFBAkQ0UJ/5A2wLAA=='],
  ns_schwellenring: ['ds_stadt', '8/QkHnBhE9TT09OjhmJMcVTFehAAVqxHNBhVPKp4mCkmAQAA', '+/8fAj6ACP7///f////B/gEjAwMDgwSIaKA+8wfYQgA='],
  ns_speisewagen: ['ds_zug_speisewagen', '8/TEDrhwiHtyeZZjBSNaAgcAAA==', '+/8fBBgZGvCj////AwA='],
  haus_wexmoor: ['b_interieur', '8/TED7g8y1EAGrd8IBSgA/q4AQLKy1HDB84fDSiiFWAPSTgAAA==', '+////3/GBoYGFMyAyq//V/+PkBqIuv//AQ=='],
  haus_dunscar: ['b_interieur', '8/TED7g8y1EAGrd8IBSgA/q4AQLKy1HDB84fDSiiFWAPSTgAAA==', '+////3/GBoYGFMyAyq//V/+PkBqIuv//AQ=='],
};

const entpacke = (code) => inflateRawSync(Buffer.from(code, 'base64'));
for (const [name, [tiles, zeilen, kollision, anim]] of Object.entries(laufzeit)) {
  const id = 'spiel/' + name;
  const rows = entpacke(zeilen).toString('utf8').split('\n');
  karten.push({ id, tiles, rows });
  vorher[id] = [rows[0].length, rows.length, kollision, anim];
}

test('PU · alle Grundbilder, Untergründe, Rand- und Phasenzellen liegen im jeweiligen PNG', () => {
  const regionen = json('public/sprites/manifest-welt.json').assets;
  const bilder = new Map();
  const geprueft = new Set();
  function pruefe(key) {
    if (geprueft.has(key)) return;
    assert.ok(TILE_CELLS[key], key);
    assert.ok(Number.isInteger(TILE_INDEX[key]), key);
    assert.equal(TILE_KEYS[TILE_INDEX[key]], key);
    const [blatt, index, unten] = TILE_CELLS[key];
    const pfad = SHEETS[blatt];
    assert.ok(pfad, blatt);
    if (!bilder.has(pfad)) {
      const daten = readFileSync('public/sprites/' + pfad);
      assert.equal(daten.toString('hex', 0, 8), '89504e470d0a1a0a', pfad);
      bilder.set(pfad, daten);
    }
    const png = bilder.get(pfad);
    const w = png.readUInt32BE(16);
    const h = png.readUInt32BE(20);
    assert.ok(typeof index === 'string' || Number.isInteger(index), key);
    const region = typeof index === 'string'
      ? regionen.find((a) => a.file === pfad)?.regions?.[index]
      : { x: index % Math.floor(w / 16) * 16, y: Math.floor(index / Math.floor(w / 16)) * 16 };
    assert.ok(region && region.x >= 0 && region.y >= 0 && region.x + 16 <= w && region.y + 16 <= h, key);
    if (unten) pruefe(unten);
    geprueft.add(key);
  }
  for (const key of TILE_KEYS) if (/^(pu_|kganim_|wx2anim_)/.test(key)) pruefe(key);
  for (const { indices } of kartenbilder()) {
    for (const i of indices) pruefe(TILE_KEYS[i]);
  }
});

// Ein Durchlauf durch die Themenfunktionen reicht für beide Prüfungen.
let berechnet;
function kartenbilder() {
  if (berechnet) return berechnet;
  berechnet = karten.flatMap((m) => {
    const haeuser = buildingFacades(m.rows, m.facades);
    return [false, true].map((nacht) => {
      const indices = m.rows.flatMap((row, y) => [...row].map((_, x) => {
        const f = haeuser.get(x + ',' + y) ?? m.facade;
        return tileIndexFor(m.rows, x, y, m.tiles, nacht && f ? facadeAtNight(f) : f);
      }));
      return { m, nacht, indices };
    });
  });
  return berechnet;
}

// WorldSceneAufbau.animateTiles benutzt zusätzlich zu den eigenen Gruppen die
// Wasserzellen von r_wexmoor. Erst ohne Wexmoor-Schema greift animateKanal.
function bewegteBilder(thema) {
  const keys = new Set();
  if (!WX2_TILE_ANIMS[thema] && !thema?.startsWith('r_') && thema !== 'c_bahnhof_wx') {
    return new Set(Object.keys(KG_TILE_ANIMS));
  }
  for (const t of new Set([thema, 'r_wexmoor'])) {
    for (const [gruppe, namen] of Object.entries(WX2_TILE_ANIMS[t] ?? {})) {
      themeKeys(t, gruppe).forEach((k, i) => { if (namen[i]) keys.add(k); });
    }
  }
  return keys;
}

test('PU · jede Zelle in K1–K3 behält tags und nachts Begehbarkeit und Animationsort aus main', () => {
  const fest = new Set(SOLID_KEYS.map((k) => TILE_INDEX[k]));
  assert.deepEqual(karten.map((m) => m.id).sort(), Object.keys(vorher).sort());
  for (const { m: { id, rows, tiles }, nacht, indices } of kartenbilder()) {
    const [breite, hoehe, code, anim] = vorher[id];
    assert.equal(rows.length, hoehe, id);
    assert.ok(rows.every((r) => r.length === breite), id);
    const bytes = Math.ceil(breite * hoehe / 8);
    const kollision = entpacke(code);
    const bewegt = anim ? entpacke(anim) : Buffer.alloc(bytes);
    assert.equal(kollision.length, bytes, id);
    assert.equal(bewegt.length, bytes, id);
    const bilder = bewegteBilder(tiles);
    assert.equal(indices.length, breite * hoehe, id);
    indices.forEach((index, i) => {
      const bild = TILE_KEYS[index];
      const bit = 1 << (i & 7);
      const ort = [id, i % breite, Math.floor(i / breite), nacht ? 'Nacht' : 'Tag', bild].join(' ');
      assert.ok(Number.isInteger(index), ort);
      assert.equal(index, TILE_INDEX[bild], ort);
      assert.equal(fest.has(index), Boolean(kollision[i >> 3] & bit), 'Kollision ' + ort);
      assert.equal(bilder.has(bild), Boolean(bewegt[i >> 3] & bit), 'Animation ' + ort);
    });
  }
});

test('PU · Wasser, Geisterlicht und Lichtrisse wechseln kollisionsgleich durch vier Phasen', () => {
  const fest = new Set(SOLID_KEYS);
  const beweglich = new Map(Object.entries(KG_TILE_ANIMS).map(([k, a]) => [k, 'kganim_' + a]));
  for (const [thema, gruppen] of Object.entries(WX2_TILE_ANIMS)) {
    for (const [gruppe, namen] of Object.entries(gruppen)) {
      themeKeys(thema, gruppe).forEach((k, i) => { if (namen[i]) beweglich.set(k, 'wx2anim_' + namen[i]); });
    }
  }
  for (const [k, a] of beweglich) {
    const phasen = [0, 1, 2, 3].map((i) => a + '_' + i);
    for (const p of phasen) assert.ok(Number.isInteger(TILE_INDEX[p]), p);
    assert.equal(new Set(phasen.map((p) => TILE_INDEX[p])).size, 4);
    assert.equal(new Set(phasen.map((p) => TILE_CELLS[p].slice(0, 2).join(':'))).size, 4, k);
    for (const p of phasen) assert.equal(fest.has(p), fest.has(k), p);
  }
  for (const k of TILE_KEYS.filter((k) => k.startsWith('pu_'))) {
    assert.ok(!beweglich.has(TILE_CELLS[k][2]), k);
  }
});

test('PU · bei abgeschalteten Effekten verteilen sich vier gesperrte Kanalbilder', () => {
  const kanaele = [];
  for (const { m, nacht, indices } of kartenbilder()) {
    if (nacht) continue;
    const breite = m.rows[0].length;
    const orte = [];
    indices.forEach((i, pos) => {
      if (KG_TILE_ANIMS[TILE_KEYS[i]]) orte.push([pos % breite, Math.floor(pos / breite)]);
    });
    if (orte.length) kanaele.push({ rows: m.rows, tiles: m.tiles, orte });
  }
  // Die Grafikstufe wird beim ersten Lesen gespeichert. Ein eigener Prozess
  // hält die Vorgabe „aus“ von allen übrigen Tests und echten Spielständen fern.
  const aus = `
    import { readFileSync } from 'node:fs';
    Object.defineProperty(globalThis, 'localStorage', {
      value: { getItem: (key) => key === 'nebelakten-wetterfx' ? 'aus' : null },
    });
    const { tileIndexFor } = await import('./src/world/weltThemen.js');
    const { TILE_KEYS } = await import('./src/world/textures.js');
    const maps = JSON.parse(readFileSync(0, 'utf8'));
    const bilder = maps.flatMap(({ rows, tiles, orte }) =>
      orte.map(([x, y]) => TILE_KEYS[tileIndexFor(rows, x, y, tiles)]));
    process.stdout.write(JSON.stringify([...new Set(bilder)]));
  `;
  const keys = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', aus], {
    input: JSON.stringify(kanaele), encoding: 'utf8',
  }));
  assert.deepEqual(keys.sort(), ['pu_water_2', 'pu_water_3', 'water0', 'water1']);
  for (const key of keys) assert.ok(SOLID_KEYS.includes(key), key);
  assert.equal(new Set(keys.map((k) => TILE_CELLS[k].slice(0, 2).join(':'))).size, 4);
});

test('PU · im Steg- und Pfahlschatten des Salzwatts laufen mindestens vier Wasserzeichnungen', () => {
  const wasser = new Set(themeKeys('r_wexmoor', 'water'));
  for (const { m, nacht, indices } of kartenbilder()) {
    if (nacht || m.tiles !== 's_salzwatt') continue;
    const zellen = new Set();
    const breite = m.rows[0].length;
    indices.forEach((i, pos) => {
      const x = pos % breite;
      const y = Math.floor(pos / breite);
      if (m.rows[y][x] !== '~') return;
      const schatten = [m.rows[y - 1]?.[x], m.rows[y][x - 1]].some((c) => c === 'P' || c === 'Y');
      const key = TILE_KEYS[i];
      assert.equal(wasser.has(key), schatten, [m.id, x, y, key].join(' '));
      if (schatten) zellen.add(TILE_CELLS[key].slice(0, 2).join(':'));
    });
    assert.ok(zellen.size >= 4, m.id);
  }
});

test('PU · freie Diagonalen und Innen- und Außenecken ergeben 47 Formen inklusive Boden', () => {
  const formen = new Set();
  for (let i = 0; i < 256; i += 1) {
    const m = kantenMaske((x, y) => i & (1 << ((y + 1) * 3 + x + (y < 0 || (y === 0 && x < 0) ? 1 : 0))));
    formen.add(m);
  }
  assert.equal(formen.size, 47);
  assert.equal(kantenMaske((x, y) => x === 1 && y === -1), 16);
  assert.equal(kantenMaske((x, y) => x === 1 || y === -1), 3);
  assert.equal(kantenMaske(() => true), 15);
});
