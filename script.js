// ╔═══════════════════════════════════════════════════════════════════╗
// ║  KHÔNG CẦN CHỈNH SỬA KHI ĐỔI BÀI HỌC                           ║
// ║  File này chứa toàn bộ logic chạy bài tập — dùng chung cho       ║
// ║  mọi bài. Để thay đổi nội dung bài, chỉnh sửa data.js.          ║
// ║                                                                   ║
// ║  Architecture: STATE → RENDER → LOGIC → TRACKING → UTILS → BOOT ║
// ╚═══════════════════════════════════════════════════════════════════╝


// ┌───────────────────────────────────────────────────────────────────┐
// │  SECTION 1 · STATE                                                │
// └───────────────────────────────────────────────────────────────────┘

// Derived from QUESTIONS defined in data.js
const TOTAL = QUESTIONS.length;

function freshSession() {
  return { studentName: "", startTime: null };
}

function freshGameState() {
  return {
    idx: 0,
    inputs: {},
    results: new Array(TOTAL).fill(null),
    tries: new Array(TOTAL).fill(0),
    checked: new Array(TOTAL).fill(false),
    skipped: new Array(TOTAL).fill(false),
    skipRound: false,
    skipQueue: [],
    startTime: new Date().toISOString(),
  };
}

let SESSION = freshSession();
let G = freshGameState();


// ┌───────────────────────────────────────────────────────────────────┐
// │  SECTION 2 · SCREENS                                              │
// └───────────────────────────────────────────────────────────────────┘

const app = document.getElementById('app');

// ── 2a · LOGIN ──────────────────────────────────────────────────────
function renderLogin() {
  app.innerHTML = `
    <div class="login-wrap">
      <div class="login-icon">✏️</div>
      <div class="login-badge">${EXERCISE_META.subject}</div>
      <h1 class="login-title">
        <span class="hl">${EXERCISE_META.subject}</span>
      </h1>
      <p class="login-sub">${EXERCISE_META.instruction}</p>
      <div class="login-card">
        <label class="field-label" for="nameInput">Your name</label>
        <input class="field-input" id="nameInput" type="text"
          placeholder="Enter your full name…"
          autocomplete="name" autocorrect="off"
          onkeydown="if(event.key==='Enter') startGame()">
        <button class="start-btn" id="startBtn" onclick="startGame()" disabled>
          🚀 Start Practice
        </button>
      </div>
    </div>
  `;
  const input = document.getElementById('nameInput');
  const btn = document.getElementById('startBtn');
  input.addEventListener('input', () => {
    btn.disabled = input.value.trim().length < CONFIG.minNameLen;
  });
  input.focus();
}

function shuffleQuestions() {
  for (let i = QUESTIONS.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [QUESTIONS[i], QUESTIONS[j]] = [QUESTIONS[j], QUESTIONS[i]];
  }
  // Re-sync id display với vị trí mới
  QUESTIONS.forEach((q, i) => { q.id = i + 1; });
}

function startGame() {
  const name = document.getElementById('nameInput').value.trim();
  if (name.length < CONFIG.minNameLen) return;
  SESSION = { studentName: name, startTime: new Date().toISOString() };
  shuffleQuestions();
  G = freshGameState();
  renderGame();
}

// ── 2b · GAME ────────────────────────────────────────────────────────
function renderGame() {
  const q = QUESTIONS[G.idx];
  const answered = G.results.filter(r => r !== null).length;
  const correct = G.results.filter(r => r === true).length;
  const wrong = G.results.filter(r => r === false).length;
  const pct = Math.round(answered / TOTAL * 100);
  const isChecked = G.checked[G.idx];
  const isCorrect = G.results[G.idx] === true;
  const tries = G.tries[G.idx];

  app.innerHTML = `
    <div class="game-header">
      <div class="game-meta">
        <div class="game-badge">${EXERCISE_META.topic}</div>
        <div class="game-title">${EXERCISE_META.subject} Practice</div>
      </div>
      <div class="student-chip"><span class="dot"></span>${SESSION.studentName}</div>
    </div>

    <div class="progress-wrap">
      <div class="progress-row">
        <span class="prog-label">Progress</span>
        <div class="prog-bar"><div class="prog-fill" style="width:${pct}%"></div></div>
        <span class="prog-count">${G.idx + 1} / ${TOTAL}</span>
      </div>
      <div class="score-strip">
        <div class="score-chip green"><span>✅</span><span class="val">${correct}</span><span>correct</span></div>
        <div class="score-chip red">  <span>❌</span><span class="val">${wrong}</span><span>wrong</span></div>
        <div class="score-chip">      <span>⏭</span><span class="val">${G.skipped.filter((s, i) => s && !G.checked[i]).length}</span><span>skipped</span></div>
      </div>
    </div>

    <div class="q-card">
      <div class="q-num">Question ${q.id} of ${TOTAL}</div>
      <div class="q-hint">🔤 <span class="bracket">${q.hint}</span></div>
      <div class="q-sentence" id="qSentence">${buildSentenceHTML(q, isChecked)}</div>
      ${tries > 0 && !isChecked
      ? `<div class="tries-badge ${tries >= 3 ? 'warn' : ''}">
             ${tries} wrong attempt${tries !== 1 ? 's' : ''}
           </div>`
      : ''}
      <div class="q-feedback" id="qFeedback"></div>
    </div>

    <div class="action-row">
      ${G.idx > 0 && !G.skipRound
      ? `<button class="btn btn-secondary" onclick="goTo(${G.idx - 1})">← Back</button>`
      : ''}
      ${!G.skipRound
      ? `<button class="skip-link" onclick="skipQuestion()" ${isChecked ? 'disabled style="opacity:.3"' : ''}>
             Skip for now
           </button>`
      : `<span style="font-size:12px;color:var(--muted);font-weight:600">
             Skipped round — ${G.skipQueue.indexOf(G.idx) + 1} / ${G.skipQueue.length}
           </span>`
    }
      ${!isChecked
      ? `<button class="btn btn-primary" id="checkBtn" onclick="checkAnswer()">
             ✓ Check
           </button>`
      : isCorrect
        ? `<button class="btn btn-success" onclick="goNext()">
               Next → ${G.idx === TOTAL - 1 ? '(Finish)' : ''}
             </button>`
        : `<button class="btn btn-primary" onclick="retryQuestion()">
               🔁 Try again
             </button>
             <button class="btn btn-secondary" onclick="goNext()">
               Next →
             </button>`
    }
    </div>
  `;

  focusFirstBlank();
}

function buildSentenceHTML(q, isChecked) {
  const vals = G.inputs[G.idx] || [];
  return q.parts.map(part => {
    if (!part.blank) return part.text;
    const k = part.key;
    const val = (vals[k] || '').toUpperCase();
    if (isChecked) {
      const ans = q.answers[k];
      const perOk = norm(vals[k]) === norm(ans);
      return `<span class="blank-wrap">
        <input class="blank-field ${perOk ? 'correct' : 'wrong'}"
          id="blank_${G.idx}_${k}"
          value="${val}" disabled
          style="width:${Math.max(130, (ans.length * 10) + 30)}px">
      </span>`;
    }
    return `<span class="blank-wrap">
      <input class="blank-field"
        id="blank_${G.idx}_${k}"
        type="text"
        autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
        value="${val}"
        style="width:${Math.max(130, (q.answers[k].length * 10) + 30)}px"
        placeholder="${'_ '.repeat(Math.min(5, q.answers[k].split(' ').length)).trim()}"
        oninput="storeInput(${G.idx}, ${k}, this.value)"
        onkeydown="if(event.key==='Enter'){event.preventDefault(); handleEnterOnBlank(${k});}">
    </span>`;
  }).join('');
}

function focusFirstBlank() {
  if (G.checked[G.idx]) return;
  setTimeout(() => {
    const first = document.getElementById(`blank_${G.idx}_0`);
    if (first) first.focus();
  }, 40);
}

// ── 2c · SKIP ROUND BANNER ───────────────────────────────────────────
function renderSkipRoundBanner() {
  const count = G.skipQueue.length;
  app.innerHTML = `
    <div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center">
      <div style="font-size:52px;margin-bottom:16px;animation:bounce 1.2s ease infinite alternate">⏭</div>
      <div style="font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--accent);margin-bottom:12px">Skipped Round</div>
      <div style="font-size:clamp(22px,5vw,34px);font-weight:800;margin-bottom:8px;letter-spacing:-0.5px">
        ${count} question${count !== 1 ? 's' : ''} to go back to!
      </div>
      <div style="color:var(--muted);font-size:14px;margin-bottom:32px;max-width:360px;line-height:1.6">
        You skipped these earlier. Let's tackle them now — you can do it!
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:360px;background:var(--surface);border:1.5px solid var(--border);border-radius:18px;padding:16px;margin-bottom:28px">
        ${G.skipQueue.map(i => {
    const q = QUESTIONS[i];
    return `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;background:var(--surface2);border-radius:8px;font-size:14px">
            <span style="font-family:var(--mono);font-weight:800;color:var(--accent);min-width:24px">Q${q.id}</span>
            <span style="color:var(--muted);font-weight:600">${q.hint}</span>
          </div>`;
  }).join('')}
      </div>
      <button class="btn btn-primary" onclick="startSkipRound()" style="font-size:16px;padding:14px 36px">
        Let's go! →
      </button>
    </div>
  `;
}

function startSkipRound() {
  renderGame();
}

// ── 2d · RESULT ──────────────────────────────────────────────────────
function renderResult() {
  const correct = G.results.filter(r => r === true).length;
  const wrong = G.results.map((r, i) => r === false && !G.skipped[i]).filter(Boolean).length;
  const skipped = G.skipped.filter((s, i) => s && G.results[i] === null).length;
  const dur = Math.round((Date.now() - new Date(G.startTime)) / 1000);
  const pct = Math.round(correct / TOTAL * 100);
  const totalTries = G.tries.reduce((a, b) => a + b, 0);
  const emoji = pct === 100 ? '🏆' : pct >= 80 ? '⭐' : pct >= 60 ? '📖' : '💪';
  const msg = pct === 100 ? 'Perfect score! Outstanding work!'
    : pct >= 80 ? 'Great job! Almost there.'
      : pct >= 60 ? 'Good effort! Review the ones you missed.'
        : 'Keep practising — you\'ll get there!';

  const reviewRows = QUESTIONS.map((q, i) => {
    const ok = G.results[i];
    const skippedQ = G.skipped[i];
    const vals = G.inputs[i] || [];
    const answerStr = q.answers.join(' / ');
    const studentStr = q.answers.map((_, k) => vals[k] || '—').join(' / ');
    const status = skippedQ ? '⏭' : ok ? '✅' : '❌';
    const cls = skippedQ ? '' : ok ? 'correct' : 'wrong';
    return `
      <div class="review-item ${cls}">
        <div class="ri-num">${q.id}</div>
        <div class="ri-body">
          <div style="font-size:13px;color:var(--muted);margin-bottom:2px">${q.hint}</div>
          <div class="ri-answer ${ok ? 'ok' : 'bad'}">Your: ${studentStr}</div>
          ${!ok && !skippedQ ? `<div style="font-size:12px;color:var(--accent2);font-weight:600;margin-top:1px">Answer: ${answerStr}</div>` : ''}
        </div>
        <div class="ri-icon">${status}</div>
      </div>`;
  }).join('');

  app.innerHTML = `
    <div class="result-wrap">
      <div class="result-hero">
        <span class="result-icon">${emoji}</span>
        <div class="result-title">${SESSION.studentName}</div>
        <div class="result-sub">${msg}</div>
      </div>

      <div class="result-grid">
        <div class="r-stat green"><div class="rs-val">${correct}</div><div class="rs-label">✅ Correct</div></div>
        <div class="r-stat red">  <div class="rs-val">${wrong}</div>  <div class="rs-label">❌ Wrong</div></div>
        <div class="r-stat amber"><div class="rs-val">${pct}%</div>   <div class="rs-label">Score</div></div>
        <div class="r-stat">      <div class="rs-val">${formatDuration(dur)}</div><div class="rs-label">Time</div></div>
        <div class="r-stat">      <div class="rs-val">${totalTries}</div>            <div class="rs-label">Wrong tries</div></div>
        <div class="r-stat">      <div class="rs-val">${skipped}</div>               <div class="rs-label">Skipped</div></div>
      </div>

      <div class="review-list">
        <div class="review-header">Review — all ${TOTAL} questions</div>
        ${reviewRows}
      </div>

      <div class="result-actions">
        <button class="btn btn-secondary" onclick="restartGame()">🔁 Try again</button>
        <button class="btn btn-primary"   onclick="newStudent()">👤 New student</button>
      </div>
    </div>
  `;

  sendTracking({ correct, wrong, skipped, dur, pct, totalTries });
}


// ┌───────────────────────────────────────────────────────────────────┐
// │  SECTION 3 · LOGIC                                                │
// └───────────────────────────────────────────────────────────────────┘

function norm(s) {
  return (s || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function storeInput(qIdx, blankKey, val) {
  if (!G.inputs[qIdx]) G.inputs[qIdx] = [];
  G.inputs[qIdx][blankKey] = val;
}

function handleEnterOnBlank(currentKey) {
  const q = QUESTIONS[G.idx];
  const blankCount = q.answers.length;
  if (currentKey < blankCount - 1) {
    const next = document.getElementById(`blank_${G.idx}_${currentKey + 1}`);
    if (next) next.focus();
  } else {
    checkAnswer();
  }
}

function checkAnswer() {
  const q = QUESTIONS[G.idx];
  const vals = G.inputs[G.idx] || [];

  const allFilled = q.answers.every((_, k) => (vals[k] || '').trim().length > 0);
  if (!allFilled) {
    showFeedback('Please fill in all blanks first.', false);
    return;
  }

  const allCorrect = q.answers.every((ans, k) => norm(vals[k]) === norm(ans));

  G.checked[G.idx] = true;
  G.results[G.idx] = allCorrect;

  if (!allCorrect) {
    G.tries[G.idx]++;
    G.checked[G.idx] = true;
  }

  renderGame();

  setTimeout(() => {
    const fb = document.getElementById('qFeedback');
    if (!fb) return;
    if (allCorrect) {
      fb.className = 'q-feedback ok';
      fb.textContent = '✓ Correct! Well done.';
    } else {
      fb.className = 'q-feedback bad';
      const correctStr = q.answers.map((a, k) => `(${k + 1}) ${a}`).join('  ');
      fb.textContent = `✗  Answer: ${correctStr}`;
    }
  }, 40);
}

function retryQuestion() {
  G.checked[G.idx] = false;
  G.results[G.idx] = null;
  renderGame();
  focusFirstBlank();
}

function skipQuestion() {
  G.skipped[G.idx] = true;
  goNext();
}

function goNext() {
  if (G.skipRound) {
    const pos = G.skipQueue.indexOf(G.idx);
    const nextPos = pos + 1;
    if (nextPos < G.skipQueue.length) {
      G.idx = G.skipQueue[nextPos];
      renderGame();
    } else {
      renderResult();
    }
    return;
  }

  let next = G.idx + 1;
  while (next < TOTAL && (G.skipped[next] && !G.checked[next])) {
    next++;
  }

  if (next < TOTAL) {
    G.idx = next;
    renderGame();
  } else {
    const skippedIndices = G.skipped
      .map((s, i) => (s && !G.checked[i] ? i : -1))
      .filter(i => i !== -1);

    if (skippedIndices.length > 0) {
      G.skipRound = true;
      G.skipQueue = skippedIndices;
      G.idx = skippedIndices[0];
      renderSkipRoundBanner();
    } else {
      renderResult();
    }
  }
}

function goTo(idx) {
  G.idx = idx;
  renderGame();
}

function showFeedback(msg, ok) {
  const fb = document.getElementById('qFeedback');
  if (!fb) return;
  fb.className = `q-feedback ${ok ? 'ok' : 'bad'}`;
  fb.textContent = msg;
}

function restartGame() {
  G = freshGameState();
  renderGame();
}

function newStudent() {
  SESSION = freshSession();
  G = freshGameState();
  renderLogin();
}


// ┌───────────────────────────────────────────────────────────────────┐
// │  SECTION 4 · TRACKING & GOOGLE SHEET                             │
// │  Thêm field mới ở đây → sheet tự mở rộng thêm cột.             │
// └───────────────────────────────────────────────────────────────────┘

function sendTracking({ correct, wrong, skipped, dur, pct, totalTries }) {
  const payload = {
    studentName: SESSION.studentName,
    subject: EXERCISE_META.subject,
    topic: EXERCISE_META.topic,
    sessionStart: formatDate(SESSION.startTime),
    puzzleStart: formatDate(G.startTime),
    puzzleEnd: formatDate(new Date().toISOString()),
    durationSec: dur,
    totalQuestions: TOTAL,
    correct,
    wrong,
    skipped,
    score: pct,
    totalWrongTries: totalTries,
    ...Object.fromEntries(QUESTIONS.map((q, i) => {
      const vals = G.inputs[i] || [];
      return [`q${q.id}`, vals.join(' / ') || '—'];
    })),
    ...Object.fromEntries(QUESTIONS.map((q, i) => [
      `q${q.id}_ok`,
      G.skipped[i] ? 'SKIPPED' : G.results[i] ? 'YES' : 'NO'
    ])),
  };

  if (!CONFIG.sendToSheet) {
    console.log('Tracking payload (sheet disabled):', payload);
    return;
  }

  fetch(CONFIG.sheetUrl, {
    method: 'POST', mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(err => console.warn('Sheet send failed:', err));
}


// ┌───────────────────────────────────────────────────────────────────┐
// │  SECTION 5 · UTILITIES                                            │
// └───────────────────────────────────────────────────────────────────┘

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

function formatDuration(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}


// ┌───────────────────────────────────────────────────────────────────┐
// │  BOOT                                                             │
// └───────────────────────────────────────────────────────────────────┘

renderLogin();
