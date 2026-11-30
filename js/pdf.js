'use strict';
async function generatePdf(evaluation, rubric, roster, average) {
  if (average === null || !evaluation.group) throw new Error('Evaluación incompleta');
  const {PDFDocument, StandardFonts, rgb} = PDFLib;
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const width = 595.28, height = 841.89, margin = 48, usable = width - 2 * margin;
  const ink = rgb(.13,.20,.28), muted = rgb(.4,.47,.53), accent = rgb(.12,.25,.4);
  let page, y;
  function newPage() {
    page = doc.addPage([width, height]); y = height - margin;
    page.drawText('ADN / EVALUACIÓN DE PROYECTO', {x:margin, y, size:9, font:bold, color:accent});
    y -= 20; page.drawLine({start:{x:margin,y}, end:{x:width-margin,y}, thickness:.7, color:rgb(.85,.89,.92)}); y -= 24;
  }
  function safe(text) { return String(text || '').replace(/\r/g,'').replace(/[^\x09\x0A\x20-\x7E\xA0-\xFF\u20AC\u2013\u2014\u2018\u2019\u201C\u201D\u2022]/g,'?'); }
  function line(text, size=10, font=regular, color=ink, indent=0) {
    if (y < margin + 25) newPage();
    page.drawText(safe(text), {x:margin+indent, y, size, font, color}); y -= size + 6;
  }
  function paragraph(text, size=10, font=regular, color=ink, indent=0) {
    const max = usable - indent;
    for (const original of safe(text || 'No registrado').split('\n')) {
      let current = '';
      for (const word of original.split(/\s+/)) {
        let pieces = [word];
        if (font.widthOfTextAtSize(word, size) > max) {
          pieces = []; let part = '';
          for (const char of word) { if (font.widthOfTextAtSize(part+char,size) > max && part) { pieces.push(part); part = ''; } part += char; }
          if (part) pieces.push(part);
        }
        for (const piece of pieces) { const next = current ? `${current} ${piece}` : piece; if (font.widthOfTextAtSize(next,size) > max && current) { line(current,size,font,color,indent); current = piece; } else current = next; }
      }
      line(current || ' ',size,font,color,indent);
    }
    y -= 5;
  }
  function section(title) { if (y < margin+70) newPage(); y -= 8; line(title,13,bold,accent); y -= 3; }
  newPage();
  line('Informe de evaluación', 23, bold, accent);
  line('Rúbrica de proyecto · Administración de Datos en la Nube', 10, regular, muted);
  section('Datos generales');
  for (const [label, value] of [['Grupo',`Grupo ${evaluation.group}`],['Proyecto',evaluation.project],['Docente evaluador',evaluation.evaluator],['Fecha',evaluation.date]]) { line(label,9,bold,muted); paragraph(value); }
  if (evaluation.team) { line('Integrantes registrados anteriormente',9,bold,muted); paragraph(evaluation.team); }
  section('Integrantes y notas individuales');
  for (const member of roster.filter(s => String(s.group) === evaluation.group)) {
    const isCustom = Object.hasOwn(evaluation.individual, member.id);
    const score = isCustom ? Number(evaluation.individual[member.id]) : average;
    paragraph(`${member.id} | ${member.surname}, ${member.name} | ${score.toFixed(2)} / 10 (${isCustom ? 'individual' : 'grupal'})`, 10);
  }
  section('Criterios de evaluación');
  for (const [index, criterion] of rubric.entries()) {
    if (y < margin+90) newPage();
    paragraph(`${index+1}. ${criterion.title}`,11,bold,accent);
    line(`Nota: ${Number(evaluation.criteria[criterion.id].score).toFixed(2)} / 10  |  Peso: 25 %`,10,bold);
    line('Observaciones:',9,bold,muted); paragraph(evaluation.criteria[criterion.id].comment);
  }
  section('Resultado grupal');
  line(`${average.toFixed(2)} / 10`,20,bold,accent);
  line('Promedio de los cuatro criterios con igual ponderación.',9,regular,muted);
  section('Observación general'); paragraph(evaluation.general);
  const pages = doc.getPages();
  pages.forEach((p,i) => p.drawText(`Página ${i+1} de ${pages.length}`, {x:width-margin-70,y:25,size:8,font:regular,color:muted}));
  download(new Blob([await doc.save()], {type:'application/pdf'}), `evaluacion-grupo-${evaluation.group}.pdf`);
}
