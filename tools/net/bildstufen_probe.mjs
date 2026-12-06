import {readFileSync, writeFileSync} from 'node:fs';
function tauschen(datei, alt, neu) {
 const text=readFileSync(datei,'utf8').replaceAll('\r\n','\n');
 if (!text.includes(alt)) throw Error('Diagnose-Haken fehlt: '+datei+' '+alt);
 writeFileSync(datei,text.replace(alt,neu));
}
const bild='src/net/Spielbild.js',zeiten='src/net/sendeBildzeiten.js',online='src/net/Online.js',bot='tools/net/kampfbot.mjs', runner='tools/net/koop_latenz.mjs';
tauschen(bild,"const quelle = game.canvas;", "const quelle = game.canvas; const info = window.__stufen = {render:[], kopie:[], aus:[]};");
tauschen(bild,"const nativ = direkt && weltBewegt && !kampf;", `const ui = game.registry.get('ui');
    const sc = ui.halves?.[2]?.combatScene ?? ui.combatScene;
    const zeitkritisch = !!sc && (sc.phase === 'qte' ? sc.istSpielerZwei(sc.combat.actor) : sc.phase === 'enemy' && sc.combat.targets.some(n => sc.istSpielerZwei(n)));
    const nativ = direkt && weltBewegt && !kampf || !!profil.testNativeZeit && kampf && zeitkritisch;
    info.nativ = nativ; info.render.push(performance.timeOrigin + jetzt);`);
tauschen(bild, "await sender.replaceTrack(welt ? weltspur : spur);", `await sender.replaceTrack(welt ? weltspur : spur);
      if (profil.testNativeZeit) {
        const alt = profil.testAktiveSkala ?? 1, neu = welt && kampfAktiv() ? faktor : 1;
        profil.testAktiveSkala = neu;
        if (alt !== neu) try {
          const p = sender.getParameters();
          p.encodings[0].scaleResolutionDownBy = Math.max(1,(p.encodings[0].scaleResolutionDownBy || 1)*alt/neu);
          await sender.setParameters(p);
        } catch { }
      }`);
tauschen(bild,"direkt ? 1 : skalen[stufe];", "direkt ? 1 : Math.max(1, skalen[stufe]/(profil.testAktiveSkala ?? 1));");
tauschen(bild, "letzteAusgabe = jetzt;", "letzteAusgabe = jetzt; info.kopie.push(performance.timeOrigin+jetzt);");
tauschen(zeiten,"puffer.gesendet(data.rtp, data.fertig - origin, data.aufnahme == null ? null : data.aufnahme - origin);",
"puffer.gesendet(data.rtp, data.fertig - origin, data.aufnahme == null ? null : data.aufnahme - origin); const jetzt=performance.now();window.__stufen?.aus.push({id:data.rtp,fertig:data.fertig,bild:origin+jetzt-puffer.alter(data.rtp,jetzt)});");
tauschen(online, "messung.bild(meta);", "messung.bild(meta); (window.__stufenGast ??= []).push({id:meta.rtpTimestamp,zeit:performance.timeOrigin+meta.expectedDisplayTime});");
tauschen(bot,"async function vorbereiten(host)", "async function stufenMessen(host,guest,soll,art,nummer,urteil) {\n  const daten=await host.evaluate(async soll=>{\n    const sammlung=window.__stufen, h=window.__nebel.ui.netHost;\n    const r=[...(await h.pc.getStats()).values()].find(x=>x.type==='outbound-rtp' && x.kind==='video');\n    return {render:sammlung.render.filter(ms=>Math.abs(ms-soll)<900), kopie:sammlung.kopie.filter(ms=>Math.abs(ms-soll)<900),\n      aus:sammlung.aus.filter(e=>Math.abs(e.bild-soll)<900), hostFps:window.__nebel.game.loop.actualFps,\n      rtpFps:r?.framesPerSecond, groesse:[r?.frameWidth,r?.frameHeight], rl:r?.qualityLimitationReason,\n      bit: r?.targetBitrate, nativ:sammlung.nativ};\n  },soll);\n  const gast=await guest.evaluate(async ()=>{\n    const g=window.__nebel.ui.netGuestConn;\n    const r=[...(await g.pc.getStats()).values()].find(x=>x.type==='inbound-rtp'&&x.kind==='video');\n    return {anzeige:window.__stufenGast.slice(-420), decoderFps:r?.framesPerSecond, verloren:r?.framesDropped,\n      dec:r?.framesDecoded, erhalten:r?.framesReceived, gastSchlaeft:!window.__nebel.game.loop.running};\n  });\n  const a=new Map(gast.anzeige.map(f=>[f.id,f]));\n  const sichtbar=daten.aus.filter(f=>a.has(f.id));\n  const abschnitt=(werte)=>{\n    const w=werte.filter(v=>v>=soll-400 && v<=soll+100).sort((a,b)=>a-b);\n    const vor=w.filter(v=>v<=soll).at(-1), nach=w.find(v=>v>=soll);\n    return {fps:w.length*2, vor:vor==null?null:Math.round(vor-soll), nach:nach==null?null:Math.round(nach-soll),\n      luecke:vor==null||nach==null?null:Math.round(nach-vor)};\n  };\n  const enc=daten.aus.filter(f=>Math.abs(f.bild-soll)<=250), show=enc.filter(f=>a.has(f.id));\n  const del=d=>Math.round(d*10)/10;\n  console.log('STUFE',JSON.stringify({art,nummer,urteil,render:abschnitt(daten.render),kopie:abschnitt(daten.kopie),\n    rtp:abschnitt(daten.aus.map(f=>f.bild)),gast:abschnitt(sichtbar.map(f=>f.bild)),verschollen: enc.length-show.length,\n    enc:enc.length,muster:enc.map(f=>[del(f.bild-soll),del(f.fertig-f.bild),a.has(f.id)?del(a.get(f.id).zeit-soll):null]),\n    hostFps:daten.hostFps,rtpFps:daten.rtpFps,decoderFps:gast.decoderFps,groesse:daten.groesse,rl:daten.rl,\n    bit:daten.bit,nativ:daten.nativ,gastSchlaeft:gast.gastSchlaeft}));\n}\n\nasync function vorbereiten(host)");
tauschen(bot,"if (q.relay !== relay)", "await stufenMessen(host,guest,soll,art,i+1,urteil);\n      if (q.relay !== relay)");
tauschen(runner,"for (const vorher of [true, false])","for (const vorher of [false])");
