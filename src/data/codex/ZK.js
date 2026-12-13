// Claude 13.12.: Umfärbungen der Dunscar-Varianten neu aus den Astra-Blättern KS/KT (tools/art/claude_code/kskt_umfaerben.py)
export default {
  id: 'ZK',
  auftrag: 'Umfärbungen aus KS/KT neu',
  ersetzt: ["enc:dan_listenfresserin_elite", "enc:dan_zahlmeister_boss", "enc:geruestklang_elite", "enc:kalkstaubgeist_elite", "enc:lohnlistenmotte_elite", "enc:nachhall_elite", "enc:schichtgaenger_elite", "enc:signalkraehe_elite", "enemy_lohnlistenmotte_kt", "enemy_nachhall_kt", "karte:geruestklang_elite", "karte:kalkstaubgeist_elite", "karte:lohnlistenmotte_elite", "karte:nachhall_elite", "karte:schichtgaenger_elite", "karte:signalkraehe_elite"],
  kampf: {
    enemy_schichtgaenger_kt__schichtgaenger_elite: { datei: 'battle/enemy_schichtgaenger_kt__schichtgaenger_elite.png', zelle: 48, raster: 'standard' },
    enemy_signalkraehe_kt__signalkraehe_elite: { datei: 'battle/enemy_signalkraehe_kt__signalkraehe_elite.png', zelle: 48, raster: 'standard' },
    enemy_lohnlistenmotte_kt__lohnlistenmotte_elite: { datei: 'battle/enemy_lohnlistenmotte_kt__lohnlistenmotte_elite.png', zelle: 48, raster: 'standard' },
    enemy_kalkstaubgeist_kt__kalkstaubgeist_elite: { datei: 'battle/enemy_kalkstaubgeist_kt__kalkstaubgeist_elite.png', zelle: 64, raster: 'standard' },
    enemy_geruestklang_kt__geruestklang_elite: { datei: 'battle/enemy_geruestklang_kt__geruestklang_elite.png', zelle: 64, raster: 'standard' },
    enemy_nachhall_kt__nachhall_elite: { datei: 'battle/enemy_nachhall_kt__nachhall_elite.png', zelle: 64, raster: 'standard' },
    enemy_lohnlistenmotte_kt: { datei: 'battle/enemy_lohnlistenmotte_kt.png', zelle: 48, raster: 'standard' },
    enemy_nachhall_kt: { datei: 'battle/enemy_nachhall_kt.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: {"schichtgaenger_elite": "enemy_schichtgaenger_kt__schichtgaenger_elite", "signalkraehe_elite": "enemy_signalkraehe_kt__signalkraehe_elite", "lohnlistenmotte_elite": "enemy_lohnlistenmotte_kt__lohnlistenmotte_elite", "kalkstaubgeist_elite": "enemy_kalkstaubgeist_kt__kalkstaubgeist_elite", "geruestklang_elite": "enemy_geruestklang_kt__geruestklang_elite", "nachhall_elite": "enemy_nachhall_kt__nachhall_elite", "dan_listenfresserin_elite": "enemy_lohnlistenmotte_kt", "dan_zahlmeister_boss": "enemy_nachhall_kt"},
  kartenfiguren: {"schichtgaenger_elite": "characters/F_ow_schichtgaenger__schichtgaenger_elite_zk.png", "signalkraehe_elite": "characters/F_ow_signalkraehe__signalkraehe_elite_zk.png", "lohnlistenmotte_elite": "characters/F_ow_lohnlistenmotte__lohnlistenmotte_elite_zk.png", "kalkstaubgeist_elite": "characters/F_ow_kalkstaubgeist__kalkstaubgeist_elite_zk.png", "geruestklang_elite": "characters/F_ow_geruestklang__geruestklang_elite_zk.png", "nachhall_elite": "characters/F_ow_nachhall__nachhall_elite_zk.png"},
};
