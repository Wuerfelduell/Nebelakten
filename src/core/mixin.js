/**
 * Legt die Methoden (inkl. Getter/Setter) von Teil-Klassen auf target.prototype. So kann eine große Klasse auf mehrere
 * Dateien verteilt werden, ohne ihr Verhalten zu ändern. Wirft bei doppeltem Namen, damit nichts still überschrieben wird.
 */
export const mixin = (target, ...parts) => {
  for (const part of parts) {
    for (const k of Object.getOwnPropertyNames(part.prototype)) {
      if (k === 'constructor') continue;
      if (Object.prototype.hasOwnProperty.call(target.prototype, k)) throw new Error(`${target.name}: Methode ${k} doppelt`);
      Object.defineProperty(target.prototype, k, Object.getOwnPropertyDescriptor(part.prototype, k));
    }
  }
};
