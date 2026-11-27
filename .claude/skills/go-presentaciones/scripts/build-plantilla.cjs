/*
 * Genera la plantilla de presentación de GO Agency (.pptx).
 *   portada GO (fija) · 2 láminas de contenido de ejemplo (marca de cliente neutra) · cierre GO (fijo)
 *   pie de página GO en todas las láminas.
 *
 * Uso:   NODE_PATH=<carpeta con node_modules de pptxgenjs> node build-plantilla.cjs [salida.pptx]
 * Tema:  si defines PPTX_SKILL_DIR (carpeta de la skill pptx) se aplican los colores al tema del archivo.
 *
 * Límites de texto (a 34 pt en la portada): ~18 caracteres por línea en el título.
 * Todo color va en hex: es lo que mejor sobrevive a la conversión a Google Slides.
 */
const pptxgen = require('pptxgenjs');
const path = require('path');

const A = path.join(__dirname, '..', 'assets');
const OUT = process.argv[2] || 'plantilla-go.pptx';

// --- Identidad GO (de goestrategiacreativa.com) ---
const FONT = 'Montserrat';
const C = {
  bg: '18181B', bar: '0B0B0D', card: '27272A', mint: '45CCAA', orange: 'E25432',
  white: 'FFFFFF', muted: 'A1A1AA', soft: 'D4D4D8', ink: '18181B', light: 'FAFAFA',
  // Marca de cliente de EJEMPLO para las láminas de contenido (se reemplaza por la del cliente)
  demo: '2563EB', demoTint: 'EEF2FF', gray: '52525B',
};
const W = 10, H = 5.625, BAR_H = 0.4, BAR_Y = H - BAR_H;
const LOGO_RATIO = 1600 / 385;
const TOTAL = 4;

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.title = 'Plantilla de presentación GO Agency';
pres.author = 'GO Agency';
pres.company = 'GO Agency';
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };

// Pie de página fijo: barra oscura, "Presentado por" + logo a la izquierda, web en menta a la derecha.
function footer(urlRight) {
  const logoH = 0.26;
  return [
    { rect: { x: 0, y: BAR_Y, w: W, h: BAR_H, fill: { color: C.bar }, line: { color: C.bar, width: 0 } } },
    { text: { text: 'Presentado por', options: { x: 0.5, y: BAR_Y, w: 1.0, h: BAR_H, fontFace: FONT, fontSize: 9, color: C.muted, valign: 'middle', margin: 0 } } },
    { image: { x: 1.5, y: BAR_Y + (BAR_H - logoH) / 2, w: logoH * LOGO_RATIO, h: logoH, path: path.join(A, 'logo-go-agency-blanco.png') } },
    { text: { text: 'goestrategiacreativa.com', options: { x: urlRight - 3.2, y: BAR_Y, w: 3.2, h: BAR_H, fontFace: FONT, fontSize: 9, bold: true, color: C.mint, align: 'right', valign: 'middle', margin: 0 } } },
  ];
}

const ph = (name, type, o, text = '') => ({ placeholder: { options: Object.assign({ name, type, fontFace: FONT, margin: 0 }, o), text } });

// --- Layouts ---
pres.defineSlideMaster({
  title: 'GO_PORTADA',
  background: { color: C.bg },
  objects: [
    { ellipse: { x: 6.55, y: 0.75, w: 2.95, h: 2.95, fill: { color: C.card }, line: { color: C.card, width: 0 } } },
    { image: { x: 7.1, y: 1.3, w: 1.85, h: 1.85, path: path.join(A, 'icono-go-menta.png') } },
    ...footer(9.5),
    ph('title', 'title', { x: 0.6, y: 1.5, w: 5.7, h: 1.55, fontSize: 34, bold: true, color: C.white, align: 'left', valign: 'top' }),
    ph('subtitulo', 'body', { x: 0.6, y: 3.2, w: 5.7, h: 0.75, fontSize: 18, color: C.soft, align: 'left', valign: 'top' }),
    ph('fecha', 'body', { x: 0.6, y: 4.15, w: 5.7, h: 0.3, fontSize: 12, color: C.muted, align: 'left', valign: 'top' }),
  ],
});

pres.defineSlideMaster({
  title: 'GO_CONTENIDO',
  background: { color: C.light },
  objects: [
    ...footer(8.6),
    ph('seccion', 'body', { x: 0.5, y: 0.35, w: 6, h: 0.3, fontSize: 11, bold: true, color: C.gray, align: 'left', valign: 'top' }),
    ph('title', 'title', { x: 0.5, y: 0.7, w: 9, h: 1.0, fontSize: 30, bold: true, color: C.ink, align: 'left', valign: 'top' }),
  ],
});

pres.defineSlideMaster({
  title: 'GO_CIERRE',
  background: { color: C.bg },
  objects: [
    { image: { x: 3.7, y: 0.5, w: 2.6, h: 2.6 / LOGO_RATIO, path: path.join(A, 'logo-go-agency-blanco.png') } },
    ...footer(9.5),
    ph('title', 'title', { x: 1, y: 1.45, w: 8, h: 0.8, fontSize: 30, bold: true, color: C.white, align: 'center', valign: 'middle' }),
    ph('subfrase', 'body', { x: 1.5, y: 2.3, w: 7, h: 0.5, fontSize: 14, color: C.muted, align: 'center', valign: 'top' }),
    { rect: { x: 4.6, y: 3.05, w: 0.8, h: 0.03, fill: { color: C.mint }, line: { color: C.mint, width: 0 } } },
    { text: { text: 'GO Agency', options: { x: 1, y: 3.25, w: 8, h: 0.35, fontFace: FONT, fontSize: 16, bold: true, color: C.white, align: 'center', margin: 0 } } },
    { text: { text: 'Estrategia, creatividad y tecnología', options: { x: 1, y: 3.62, w: 8, h: 0.3, fontFace: FONT, fontSize: 11, color: C.muted, align: 'center', margin: 0 } } },
    { text: { text: 'Go Marketing y Eventos S.A.S.  ·  www.goestrategiacreativa.com', options: { x: 1, y: 3.95, w: 8, h: 0.28, fontFace: FONT, fontSize: 10, color: C.muted, align: 'center', margin: 0 } } },
    { text: { text: 'hello@goestrategiacreativa.com  ·  WhatsApp +57 316 451 5556  ·  linkedin.com/company/go-estrategia-creativa', options: { x: 0.8, y: 4.25, w: 8.4, h: 0.28, fontFace: FONT, fontSize: 10, color: C.muted, align: 'center', margin: 0 } } },
  ],
});

const pageNum = (slide, n) =>
  slide.addText(`${String(n).padStart(2, '0')} / ${String(TOTAL).padStart(2, '0')}`, {
    x: 8.75, y: BAR_Y, w: 0.75, h: BAR_H, fontFace: FONT, fontSize: 9, color: C.muted, align: 'right', valign: 'middle', margin: 0,
    isTextBox: true, objectName: 'Numero de lamina',
  });

// --- 1. Portada ---
pres.addSection({ title: 'Portada' });
{
  const s = pres.addSlide({ masterName: 'GO_PORTADA', sectionTitle: 'Portada' });
  const kicker = 'TIPO DE DOCUMENTO';
  s.addText(kicker, {
    shape: pres.ShapeType.roundRect, rectRadius: 0.17, x: 0.6, y: 0.85, w: kicker.length * 0.098 + 0.5, h: 0.34,
    fill: { color: C.mint }, line: { color: C.mint, width: 0 }, fontFace: FONT, fontSize: 9, bold: true, color: C.ink,
    align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: 'Proposito',
  });
  s.addText([
    { text: 'Cliente o proyecto', options: { color: C.white, breakLine: true } },
    { text: '+ GO Agency', options: { color: C.mint } },
  ], { placeholder: 'title' });
  s.addText('Servicio o alcance en una línea', { placeholder: 'subtitulo' });
  s.addText('DD de mes de AAAA', { placeholder: 'fecha' });
  s.addNotes('PORTADA FIJA. Cambian solo: tipo de documento (cápsula), título, subtítulo y fecha. Título: máximo ~18 caracteres por línea. La segunda línea "+ GO Agency" se usa en propuestas de trabajo conjunto.');
}

// --- 2. Contenido: tres tarjetas ---
pres.addSection({ title: 'Contenido' });
{
  const s = pres.addSlide({ masterName: 'GO_CONTENIDO', sectionTitle: 'Contenido' });
  s.addText('01 · SECCIÓN', { placeholder: 'seccion' });
  s.addText('Titular que afirma algo, en máximo dos líneas', { placeholder: 'title' });
  const cards = [
    ['1', 'Primer punto', 'Una o dos frases con lo que importa de este punto.'],
    ['2', 'Segundo punto', 'Descripción corta, concreta y sin adjetivos de relleno.'],
    ['3', 'Tercer punto', 'Lo que el cliente recibe o decide en este punto.'],
  ];
  cards.forEach(([n, t, d], i) => {
    const x = 0.5 + i * 3.1;
    s.addShape(pres.ShapeType.roundRect, {
      x, y: 2.0, w: 2.8, h: 2.65, rectRadius: 0.08, fill: { color: C.white }, line: { color: 'E4E4E7', width: 0.75 },
      shadow: { type: 'outer', color: '000000', opacity: 0.1, blur: 8, offset: 2, angle: 90 }, objectName: `Tarjeta ${n}`,
    });
    s.addText(n, {
      shape: pres.ShapeType.ellipse, x: x + 0.25, y: 2.25, w: 0.5, h: 0.5, fill: { color: C.demo }, line: { color: C.demo, width: 0 },
      fontFace: FONT, fontSize: 14, bold: true, color: C.white, align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: `Numero ${n}`,
    });
    s.addText(t, { x: x + 0.25, y: 2.95, w: 2.3, h: 0.35, fontFace: FONT, fontSize: 16, bold: true, color: C.ink, align: 'left', valign: 'top', margin: 0, isTextBox: true, objectName: `Titulo ${n}` });
    s.addText(d, { x: x + 0.25, y: 3.4, w: 2.3, h: 1.0, fontFace: FONT, fontSize: 14, color: C.gray, align: 'left', valign: 'top', margin: 0, isTextBox: true, objectName: `Texto ${n}` });
  });
  pageNum(s, 2);
  s.addNotes('LÁMINA DE CONTENIDO (ejemplo). Los colores azules son una marca de cliente de EJEMPLO: reemplazar por la marca del cliente (existente o propuesta). El pie de página GO no cambia. Titular en forma de afirmación, no de rótulo.');
}

// --- 3. Contenido: cifra + puntos ---
{
  const s = pres.addSlide({ masterName: 'GO_CONTENIDO', sectionTitle: 'Contenido' });
  s.addText('02 · SECCIÓN', { placeholder: 'seccion' });
  s.addText('Una cifra o comparación que respalda el titular', { placeholder: 'title' });
  s.addShape(pres.ShapeType.roundRect, { x: 0.5, y: 2.0, w: 4.2, h: 2.65, rectRadius: 0.08, fill: { color: C.demoTint }, line: { color: C.demoTint, width: 0 }, objectName: 'Tarjeta cifra' });
  s.addText('00%', { x: 0.8, y: 2.3, w: 3.6, h: 1.1, fontFace: FONT, fontSize: 66, bold: true, color: C.demo, align: 'left', valign: 'middle', margin: 0, isTextBox: true, objectName: 'Cifra' });
  s.addText('Qué mide la cifra y contra qué se compara (periodo anterior, meta o competencia).', { x: 0.8, y: 3.5, w: 3.6, h: 0.95, fontFace: FONT, fontSize: 14, color: C.ink, align: 'left', valign: 'top', margin: 0, isTextBox: true, objectName: 'Etiqueta cifra' });
  s.addText([
    { text: 'Primer hallazgo: ', options: { bold: true, bullet: true } },
    { text: 'dato concreto que lo respalda.', options: { breakLine: true } },
    { text: 'Segundo hallazgo: ', options: { bold: true, bullet: true } },
    { text: 'dato concreto que lo respalda.', options: { breakLine: true } },
    { text: 'Tercer hallazgo: ', options: { bold: true, bullet: true } },
    { text: 'dato concreto que lo respalda.' },
  ], { x: 5.1, y: 2.0, w: 4.4, h: 2.65, fontFace: FONT, fontSize: 16, color: C.ink, align: 'left', valign: 'top', margin: 0, paraSpaceAfter: 10, isTextBox: true, objectName: 'Puntos' });
  pageNum(s, 3);
  s.addNotes('LÁMINA DE CONTENIDO (ejemplo con cifra). Reemplazar colores por los del cliente. Pegar cada cifra con su comparación; no inventar datos.');
}

// --- 4. Cierre ---
pres.addSection({ title: 'Cierre' });
{
  const s = pres.addSlide({ masterName: 'GO_CIERRE', sectionTitle: 'Cierre' });
  s.addText('Frase de cierre', { placeholder: 'title' });
  s.addText('Una línea opcional sobre el cliente o el propósito', { placeholder: 'subfrase' });
  s.addNotes('CIERRE FIJO. Solo cambian la frase de cierre y la línea opcional. La información de GO Agency (razón social, web, correo, WhatsApp, LinkedIn) viene del layout y no se edita aquí.');
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  const dir = process.env.PPTX_SKILL_DIR;
  if (dir) {
    try {
      const { applyTheme } = require(path.join(dir, 'scripts', 'apply_theme.js'));
      await applyTheme(OUT, {
        name: 'GO Agency', headFontFace: FONT, bodyFontFace: FONT,
        colors: { dk1: C.ink, lt1: C.white, dk2: C.bar, lt2: C.light, accent1: C.mint, accent2: C.orange, accent3: '2EA888', accent4: C.muted, accent5: C.card, accent6: 'F7EE62', hlink: '2EA888', folHlink: C.muted },
      });
      console.log('tema GO aplicado');
    } catch (e) { console.warn('No se aplicó el tema (opcional):', e.message); }
  }
  console.log('Generado:', OUT);
})();
