// Calendarios de la cursada en formato iCalendar.
import { calendario, cursada, sitio } from './datos';

const escapar = (t: string) => t.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
/** El formato pide líneas de hasta 75 bytes; las largas siguen en otra que empieza con un espacio. */
function plegar(linea: string) {
  const partes = [''];
  let bytes = 0;
  for (const c of linea) {
    const n = Buffer.byteLength(c);
    if (bytes + n > 74) { partes.push(''); bytes = 0; }
    partes[partes.length - 1] += c;
    bytes += n;
  }
  return partes.join('\r\n ');
}
const compacta = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, '');
// Argentina está siempre en UTC-3.
const momento = (fecha: string, hora: string) => compacta(new Date(`${fecha}T${hora}:00-03:00`));

/** Las entregas y, salvo que se pidan solas, también las clases. */
export function generarIcs(site: URL, soloEntregas = false) {
  const [desde, hasta] = cursada.horario.split(' a ');
  const evento = (id: string, campos: string[]) => [
    'BEGIN:VEVENT',
    `UID:${cursada.cuatrimestre}-${id}@${site.host}`,
    `DTSTAMP:${momento(cursada.primera_clase, '00:00')}`,
    ...campos,
    'END:VEVENT',
  ];
  const eventos = calendario.flatMap((f) => {
    const material = f.material.map((m) => (m.url ? `${m.nombre}: ${new URL(m.url, site)}` : m.nombre));
    const clase = !soloEntregas && (f.material.length > 0 || f.tema)
      ? evento(`clase-${f.numero}`, [
          `DTSTART:${momento(f.fecha, desde)}`,
          `DTEND:${momento(f.fecha, hasta)}`,
          `SUMMARY:${escapar(`${sitio.titulo}: ${f.tema ?? 'clase'}`)}`,
          `DESCRIPTION:${escapar(material.join('\n'))}`,
          `URL:${new URL('/clases', site)}`,
        ])
      : [];
    const entregas = f.eventos.filter((e) => e.tipo === 'entrega').flatMap((e, i) =>
      evento(`entrega-${f.numero}-${i}`, [
        `DTSTART;VALUE=DATE:${f.fecha.replaceAll('-', '')}`,
        `SUMMARY:${escapar(`${sitio.titulo}: ${e.nombre}`)}`,
        'TRANSP:TRANSPARENT',
      ]));
    return [...clase, ...entregas];
  });
  const lineas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${site.host}//cursada//ES`,
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapar(sitio.titulo + (soloEntregas ? ' (entregas)' : ''))}`,
    'X-WR-TIMEZONE:America/Argentina/Buenos_Aires',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    ...eventos,
    'END:VCALENDAR',
  ];
  return new Response(lineas.map((l) => `${plegar(l)}\r\n`).join(''), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
}
