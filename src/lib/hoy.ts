// El sitio es estático: lo que depende de la fecha de hoy se resuelve en el navegador.
const a = new Date();
/** Hoy como AAAA-MM-DD, en la hora local de quien mira la página. */
export const hoy = [a.getFullYear(), a.getMonth() + 1, a.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
