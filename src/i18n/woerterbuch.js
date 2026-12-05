/**
 * Das englische Wörterbuch (alle JSON-Dateien unter src/i18n/en) als eigener Baustein. core/I18n.js holt ihn per
 * import() erst, wenn Englisch gewählt ist: Deutsch Spielende laden die gut 5 MB Übersetzungen gar nicht erst.
 */
const mods = import.meta.glob('./en/*.json', { eager: true, import: 'default' });
const dict = {};
for (const m of Object.values(mods)) Object.assign(dict, m);
export default dict;
