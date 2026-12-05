const fs = require('node:fs');

function lesen(file) {
  try {
    const s = JSON.parse(fs.readFileSync(file, 'utf8'));
    return {
      vollbild: typeof s.vollbild === 'boolean' ? s.vollbild : true,
      width: Number.isInteger(s.width) && s.width >= 960 && s.width <= 16384 ? s.width : 1280,
      height: Number.isInteger(s.height) && s.height >= 540 && s.height <= 16384 ? s.height : 720,
    };
  } catch { return { vollbild: true, width: 1280, height: 720 }; }
}

function schreiben(file, zustand) {
  try {
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(zustand, null, 2));
    fs.renameSync(`${file}.tmp`, file);
  } catch (error) { console.warn(`Fenstereinstellungen nicht gespeichert: ${error.message}`); }
}

module.exports = { lesen, schreiben };
