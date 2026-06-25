/* Shared utilities: shuffling, CSV import/export, grading, formatting. */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString();
}

function formatSeconds(sec) {
  sec = Math.max(0, Math.floor(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + 'm ' + String(s).padStart(2, '0') + 's';
}

/* Grade a single question against a submitted answer. Returns {correct, pointsEarned, needsGrading} */
function gradeAnswer(question, answer) {
  const points = question.points || 1;
  switch (question.type) {
    case 'mc': {
      const correct = !!(answer && answer.length === 1 && answer[0] === question.correctOptionIds[0]);
      return { correct, pointsEarned: correct ? points : 0, needsGrading: false };
    }
    case 'tf': {
      const correct = !!(answer && answer.length === 1 && answer[0] === question.correctOptionIds[0]);
      return { correct, pointsEarned: correct ? points : 0, needsGrading: false };
    }
    case 'mr': {
      const a = (answer || []).slice().sort();
      const b = (question.correctOptionIds || []).slice().sort();
      const correct = a.length === b.length && a.every((v, i) => v === b[i]);
      return { correct, pointsEarned: correct ? points : 0, needsGrading: false };
    }
    case 'matching': {
      const pairs = question.pairs || [];
      let matched = 0;
      pairs.forEach((p, i) => {
        if (answer && answer[i] === p.right) matched++;
      });
      const correct = matched === pairs.length;
      const pointsEarned = pairs.length ? (matched / pairs.length) * points : 0;
      return { correct, pointsEarned, needsGrading: false };
    }
    case 'short': {
      const given = (answer && answer[0] ? String(answer[0]) : '').trim().toLowerCase();
      const accepted = (question.acceptableAnswers || []).map(s => s.trim().toLowerCase());
      const correct = accepted.includes(given) && given.length > 0;
      return { correct, pointsEarned: correct ? points : 0, needsGrading: false };
    }
    case 'essay':
    case 'freetext':
      return { correct: null, pointsEarned: 0, needsGrading: true };
    default:
      return { correct: null, pointsEarned: 0, needsGrading: true };
  }
}

/* CSV: questions import. Expected columns: type,text,points,category,option1,option2,option3,option4,correctOptions(e.g. "1,3"),acceptableAnswers */
function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (!lines.length) return [];
  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
    const cells = splitCsvLine(line);
    const row = {};
    headers.forEach((h, i) => { row[h] = (cells[i] || '').trim(); });
    return row;
  });
}

function splitCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuotes) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') { inQuotes = false; }
      else { cur += c; }
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { out.push(cur); cur = ''; }
      else cur += c;
    }
  }
  out.push(cur);
  return out;
}

function csvFromQuestionRows(rows) {
  return rows.map(row => {
    const options = (row.options || []).map(o => o.text);
    while (options.length < 4) options.push('');
    const correctIdx = (row.correctIndexes || []).join(';');
    return [row.type, csvEscape(row.text), row.points, csvEscape(row.category || ''), ...options.map(csvEscape), correctIdx, csvEscape((row.acceptableAnswers || []).join(';'))].join(',');
  });
}

function csvEscape(v) {
  v = String(v == null ? '' : v);
  if (/[",\n]/.test(v)) return '"' + v.replace(/"/g, '""') + '"';
  return v;
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime || 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function qs(name) {
  return new URLSearchParams(window.location.search).get(name);
}
