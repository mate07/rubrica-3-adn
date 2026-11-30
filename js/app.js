'use strict';
const STORAGE_KEY = 'adn-rubrica-v2';
const OLD_KEY = 'adn-rubrica-v1';
const $ = id => document.getElementById(id);
function localToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const emptyEvaluation = () => ({
  version: 2, group: '', project: '', team: '', evaluator: '', date: localToday(), general: '',
  criteria: Object.fromEntries(criteria.map(c => [c.id, {score: '', comment: ''}])),
  individual: {}
});
let state = emptyEvaluation();
let storageAvailable = true;

function validScore(value) {
  return value !== '' && String(value).trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 10;
}
function normalize(input) {
  if (!input || typeof input !== 'object' || ![1, 2].includes(input.version) || !input.criteria || typeof input.criteria !== 'object') throw new Error('Formato de evaluación inválido.');
  const result = emptyEvaluation();
  for (const field of ['project', 'team', 'evaluator', 'general']) {
    if (typeof input[field] !== 'string') throw new Error('Faltan datos de la evaluación.');
    result[field] = input[field];
  }
  if (input.date != null && input.date !== '') {
    if (typeof input.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new Error('Fecha inválida.');
    result.date = input.date;
  }
  for (const c of criteria) {
    const row = input.criteria[c.id];
    if (!row || typeof row.comment !== 'string' || !['number', 'string'].includes(typeof row.score)) throw new Error('Criterios inválidos.');
    const score = String(row.score);
    if (score !== '' && !validScore(score)) throw new Error('Hay una nota fuera del rango de 0 a 10.');
    result.criteria[c.id] = {score, comment: row.comment};
  }
  if (input.version === 2) {
    const group = String(input.group ?? '');
    if (group !== '' && !['1','2','3','4','5','6','7'].includes(group)) throw new Error('Grupo inválido.');
    result.group = group;
    if (!input.individual || typeof input.individual !== 'object' || Array.isArray(input.individual)) throw new Error('Notas individuales inválidas.');
    for (const [id, value] of Object.entries(input.individual)) {
      if (!students.some(s => s.id === id && String(s.group) === group) || !['string','number'].includes(typeof value) || !validScore(value)) throw new Error('Nota individual inválida.');
      result.individual[id] = String(value);
    }
  }
  return result;
}
try {
  const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_KEY);
  if (saved) state = normalize(JSON.parse(saved));
} catch (error) { storageAvailable = false; }
function groupScore() {
  const scores = criteria.map(c => state.criteria[c.id].score);
  return scores.every(validScore) ? scores.reduce((sum, score) => sum + Number(score), 0) / scores.length : null;
}
function persist() {
  try { const saved = structuredClone(state); for (const c of criteria) if (saved.criteria[c.id].score !== '' && !validScore(saved.criteria[c.id].score)) saved.criteria[c.id].score = ''; localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); storageAvailable = true; $('save-status').textContent = 'Guardado local'; }
  catch { storageAvailable = false; $('save-status').textContent = 'Guardado no disponible'; }
}
function renderCriteria() {
  $('criteria-list').innerHTML = criteria.map(c => `<article class="criteria-item"><div class="criterion-head"><div class="criterion-info"><h3>${c.title}</h3><p>${c.description}</p></div><div class="criterion-score"><label for="score-${c.id}">NOTA / 10</label><input class="form-control" id="score-${c.id}" type="number" min="0" max="10" step="any" inputmode="decimal" placeholder="—"></div></div><details class="rubric-details"><summary>Ver niveles de la rúbrica</summary><div class="rubric-levels">${c.levels.map((level, i) => `<div class="rubric-level"><strong>${bands[i]}</strong><br>${level}</div>`).join('')}</div></details><label class="form-label" for="comment-${c.id}">Observaciones</label><textarea class="form-control" id="comment-${c.id}" rows="2" placeholder="Añade una observación sobre este criterio..."></textarea></article>`).join('');
  for (const c of criteria) {
    $(`score-${c.id}`).addEventListener('input', e => { state.criteria[c.id].score = e.target.value; e.target.setAttribute('aria-invalid', String(e.target.value !== '' && !validScore(e.target.value))); persist(); refresh(); });
    $(`comment-${c.id}`).addEventListener('input', e => { state.criteria[c.id].comment = e.target.value; persist(); });
  }
}
function renderStudents() {
  const members = students.filter(s => String(s.group) === state.group);
  if (!members.length) { $('student-list').innerHTML = '<div class="empty-state">Selecciona un grupo para mostrar sus integrantes.</div>'; return; }
  const average = groupScore();
  $('student-list').innerHTML = members.map(s => {
    const custom = Object.hasOwn(state.individual, s.id);
    const value = custom ? state.individual[s.id] : average === null ? '' : average.toFixed(2);
    return `<div class="student-row"><div><div class="student-name">${s.surname}, ${s.name}</div><div class="student-id">${s.id}</div></div><div class="student-score"><label for="student-${s.id}">NOTA / 10</label><input class="form-control" type="number" min="0" max="10" step="any" inputmode="decimal" id="student-${s.id}" value="${value}" placeholder="—" aria-label="Nota de ${s.name} ${s.surname}"></div><div class="student-mode">${custom ? `<span>Nota individual</span><br><button type="button" data-reset="${s.id}">Usar nota grupal</button>` : 'Nota grupal'}</div></div>`;
  }).join('');
  for (const s of members) {
    $(`student-${s.id}`).addEventListener('change', e => {
      if (!validScore(e.target.value)) { notify('La nota individual debe estar entre 0 y 10.', 'error'); renderStudents(); return; }
      state.individual[s.id] = e.target.value; persist(); renderStudents();
    });
  }
  $('student-list').querySelectorAll('[data-reset]').forEach(button => button.addEventListener('click', () => { delete state.individual[button.dataset.reset]; persist(); renderStudents(); }));
}
function refresh() {
  const complete = criteria.filter(c => validScore(state.criteria[c.id].score)).length;
  const score = groupScore();
  $('final-score').textContent = score === null ? '—' : score.toFixed(2);
  $('score-caption').textContent = score === null ? 'Completa los cuatro criterios para calcular la nota.' : 'Promedio de los cuatro criterios con igual ponderación.';
  $('progress-text').textContent = `${complete} de 4`;
  $('progress-bar').style.width = `${complete * 25}%`;
  $('progress').setAttribute('aria-valuenow', String(complete));
  $('summary-lines').innerHTML = criteria.map(c => `<div class="summary-line"><span>${c.short}</span><strong>${validScore(state.criteria[c.id].score) ? Number(state.criteria[c.id].score).toFixed(2) : '—'}</strong></div>`).join('');
  $('pdf-button').disabled = score === null || !state.group;
  renderStudents();
}
function populate() {
  for (const field of ['group', 'project', 'team', 'evaluator', 'date', 'general']) $(field).value = state[field];
  $('legacy-team-wrap').classList.toggle('d-none', !state.team);
  for (const c of criteria) { $(`score-${c.id}`).value = state.criteria[c.id].score; $(`comment-${c.id}`).value = state.criteria[c.id].comment; }
  refresh();
}
function notify(message, icon = 'success') {
  return Swal.fire({
    toast: true,
    position: 'top-end',
    icon,
    title: message,
    showConfirmButton: false,
    timer: 4000,
    timerProgressBar: true
  });
}
async function confirmReplace(title, text, confirmButtonText) {
  const result = await Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'Cancelar',
    reverseButtons: true,
    focusCancel: true,
    buttonsStyling: false,
    customClass: {confirmButton: 'btn btn-danger ms-2', cancelButton: 'btn btn-outline-secondary'}
  });
  return result.isConfirmed;
}
function download(blob, name) { const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = name; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
for (let group = 1; group <= 7; group++) $('group').insertAdjacentHTML('beforeend', `<option value="${group}">Grupo ${group}</option>`);
renderCriteria();
for (const field of ['project', 'team', 'evaluator', 'date', 'general']) $(field).addEventListener('input', e => { state[field] = e.target.value; persist(); });
$('group').addEventListener('change', async e => {
  const selected = e.target.value;
  if (state.group && selected !== state.group) {
    e.target.value = state.group;
    e.target.disabled = true;
    const confirmed = await confirmReplace(
      '¿Cambiar de grupo?',
      'Se iniciará una evaluación nueva y se reemplazará la actual. Exporta una copia si deseas conservarla.',
      'Cambiar de grupo'
    );
    e.target.disabled = false;
    if (!confirmed) return;
    state = emptyEvaluation();
  }
  state.group = selected;
  populate();
  persist();
});
$('export-button').addEventListener('click', () => { download(new Blob([JSON.stringify(state, null, 2)], {type:'application/json'}), 'evaluacion-adn.json'); notify('Archivo de evaluación exportado.'); });
$('import-button').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  try { if (file.size > 5 * 1024 * 1024) throw new Error('El archivo es demasiado grande.'); const candidate = normalize(JSON.parse(await file.text())); if (!await confirmReplace('¿Importar evaluación?', 'Se reemplazará la evaluación actual. Exporta antes una copia si deseas conservarla.', 'Importar evaluación')) return; state = candidate; populate(); persist(); notify('Evaluación importada correctamente.'); }
  catch (error) { notify(`No se pudo importar: ${error.message}`, 'error'); }
  finally { e.target.value = ''; }
});
$('reset-button').addEventListener('click', async () => {
  const confirmed = await confirmReplace('¿Iniciar una nueva evaluación?', 'Se reemplazarán los datos actuales. Exporta antes una copia si deseas conservarlos.', 'Iniciar nueva evaluación');
  if (!confirmed) return;
  state = emptyEvaluation();
  populate();
  persist();
  notify('Nueva evaluación iniciada.');
});
$('pdf-button').addEventListener('click', async () => { try { await generatePdf(state, criteria, students, groupScore()); notify('Informe PDF generado.'); } catch (error) { console.error(error); notify('No se pudo generar el PDF.', 'error'); } });
populate();
if (!storageAvailable) $('save-status').textContent = 'Guardado no disponible';
