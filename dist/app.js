import { loadParticipants, renderParticipantsView } from './participants.js';
import { renderExpensesView } from './expenses.js';
import { renderPadelView } from './padel.js';
import { renderGymkhanaView } from './gymkhana.js';
import { renderShoppingListView } from './shopping-list.js';
import { initializeRoomSync, saveSharedValue } from './supabase-sync.js';

const SECTION_INFO = {
  participants: {
    title: '👥 PARTICIPANTES',
    desc: 'Próximamente en Fase 1: lista de amigos, confirmación de asistencia, horarios, dormir, cuentas y nivel de pádel.',
  },
  expenses: {
    title: '🧾 CUENTAS',
    desc: 'Próximamente en Fase 2: tickets divididos por categorías y pagos mínimos tipo Tricount.',
  },
  padel: {
    title: '🎾 TORNEO DE PÁDEL',
    desc: 'Próximamente en Fase 3: americano en 1 pista con parejas compensadas por nivel.',
  },
  gymkhana: {
    title: '🏆 GINCANA',
    desc: 'Próximamente en Fase 4: grupos aleatorios, juegos para adultos y marcador.',
  },
  suggestions: {
    title: '💡 SUGERENCIAS',
    desc: 'Propón ideas para el plan, música, comida o juegos y lee las del resto.',
  },
  shopping: {
    title: '🛒 LISTA DE LA COMPRA',
    desc: 'Compra compartida: BBQ, cena, bebida dura y bebida blanda.',
  },
  playlist: {
    title: '📼 PLAYLIST CASSETTE',
    desc: 'Selección oficial de disco, synth-pop y temazos de los 80.',
  },
  roulette: {
    title: '🎡 RULETA DE RETOS',
    desc: 'Gira la ruleta y cumple el reto que te toque.',
  },
  personality: {
    title: '🪩 TEST DE FIESTA',
    desc: 'Descubre qué personaje de Studio 54 eres esta noche.',
  },
  quiz: {
    title: '⚡ QUIZ CON PUNTOS',
    desc: 'Demuestra cuánto sabes del grupo y de los años 80.',
  },
  mural: {
    title: '📸 MURAL DE FOTOS',
    desc: 'Sube recuerdos del día y míralos estilo revista pop.',
  },
  dresscode: {
    title: '🕶️ DRESS CODE',
    desc: '80s Glam, colores pop, lentejuelas, gafas retro y mucha actitud.',
  },
};

const STORAGE_SUGGESTIONS_KEY = 'studio_planazo_suggestions_v1';
const STORAGE_MURAL_KEY = 'studio_planazo_mural_v1';

const viewHome = document.getElementById('view-home');
const viewDisco = document.getElementById('view-disco');
const pageTabs = document.getElementById('page-tabs');
const viewSection = document.getElementById('view-section');
const sectionTitle = document.getElementById('section-title');
const sectionDesc = document.getElementById('section-desc');
const sectionBody = document.getElementById('section-body');
const btnBack = document.getElementById('btn-back');
const btnHome = document.getElementById('btn-home');
let currentTab = 'plan';
let currentView = null;

function loadList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return fallback;
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    saveSharedValue(key, list);
  } catch (_) {}
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function renderSuggestions() {
  const list = loadList(STORAGE_SUGGESTIONS_KEY, [
    { id: 'default_albita', author: 'ALBITA', text: 'Poner temazos de los 80 desde las 20:00' },
    { id: 'default_teta', author: 'TETA', text: 'Foto grupal con gafas retro antes de cenar' },
  ]).map((item, index) => ({ ...item, id: item.id || `suggestion_old_${index}` }));
  sectionBody.innerHTML = `
    <form id="suggestion-form" class="space-y-3">
      <input id="sug-author" type="text" placeholder="Tu nombre (ej. Albita)" required
        class="w-full rounded-xl bg-white border-2 border-[#111111] px-3 py-2 text-sm font-bold focus:outline-none focus:bg-[#ffe600]/30" />
      <textarea id="sug-text" rows="2" placeholder="Escribe tu sugerencia..." required
        class="w-full rounded-xl bg-white border-2 border-[#111111] px-3 py-2 text-sm font-bold focus:outline-none focus:bg-[#ffe600]/30"></textarea>
      <button type="submit"
        class="w-full pop-box bg-[#ff2a85] text-white font-syne font-extrabold text-xs uppercase py-3 rounded-xl">
        Añadir sugerencia
      </button>
    </form>
    <div class="space-y-2.5 pt-2">
      ${list
        .map(
          (item) => `
        <div class="rounded-2xl bg-white border-2 border-[#111111] p-3">
          <div class="flex justify-between gap-2"><p class="text-xs font-syne font-extrabold uppercase text-[#5b2eff]">${escapeHtml(item.author)}</p>
          <button type="button" data-id="${escapeHtml(item.id)}" class="delete-suggestion text-xs text-[#E76F51] underline">Borrar</button></div>
          <p class="text-sm font-bold text-[#111111] mt-0.5">${escapeHtml(item.text)}</p>
        </div>`
        )
        .join('')}
    </div>
  `;
  document.getElementById('suggestion-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const author = document.getElementById('sug-author').value.trim();
    const text = document.getElementById('sug-text').value.trim();
    if (!author || !text) return;
    saveList(STORAGE_SUGGESTIONS_KEY, [{ id: `suggestion_${Date.now()}`, author, text }, ...list]);
    renderSuggestions();
  });
  sectionBody.querySelectorAll('.delete-suggestion').forEach((button) => button.addEventListener('click', () => {
    saveList(STORAGE_SUGGESTIONS_KEY, list.filter((item) => item.id !== button.dataset.id));
    renderSuggestions();
  }));
}

function renderRoulette() {
  const challenges = [
    'Baila 20 segundos como en los 80 sin parar 🕺',
    'Haz un brindis épico por el 2027 🥂',
    'Canta el estribillo de una canción disco a pleno pulmón 🎤',
    'Sácate un selfie con gafas retro con alguien del grupo 🕶️',
    'Imita a un DJ de Studio 54 presentando el siguiente tema 🎧',
  ];
  sectionBody.innerHTML = `
    <div class="text-center space-y-4">
      <div id="roulette-result" class="pop-box bg-[#ffe600] p-5 rounded-2xl font-syne font-extrabold text-lg">
        ¡Pulsa el botón para girar la ruleta!
      </div>
      <button id="spin-btn" class="pop-box bg-[#5b2eff] text-white font-anton text-2xl px-8 py-3 rounded-2xl uppercase">
        GIRAR RULETA 🎡
      </button>
    </div>
  `;
  document.getElementById('spin-btn').addEventListener('click', () => {
    const pick = challenges[Math.floor(Math.random() * challenges.length)];
    document.getElementById('roulette-result').textContent = pick;
  });
}

function renderPersonality() {
  sectionBody.innerHTML = `
    <p class="font-bold text-sm">Elige tu vibra para esta noche:</p>
    <div class="grid grid-cols-1 gap-2.5">
      <button data-res="🌟 Eres LA ESTRELLA DE STUDIO 54: no sales de la pista ni para beber agua." class="pers-opt pop-box bg-[#ff2a85] text-white p-3 rounded-xl font-bold text-left">A) Pista de baile non-stop</button>
      <button data-res="🎧 Eres EL DJ RETRO: controlas la música y los temazos de los 80." class="pers-opt pop-box bg-[#00d2c6] text-[#111111] p-3 rounded-xl font-bold text-left">B) El que pone la música</button>
      <button data-res="🥂 Eres EL REY/REINA DEL BRINDIS: organizas las copas y las fotos." class="pers-opt pop-box bg-[#ffe600] text-[#111111] p-3 rounded-xl font-bold text-left">C) Brindis, risas y fotos</button>
    </div>
    <div id="pers-result" class="hidden rounded-2xl bg-[#111111] text-[#ffe600] p-4 font-syne font-extrabold text-sm"></div>
  `;
  document.querySelectorAll('.pers-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = document.getElementById('pers-result');
      box.textContent = btn.dataset.res;
      box.classList.remove('hidden');
    });
  });
}

function renderQuiz() {
  const questions = [
    { q: '¿Qué año se inauguró la mítica discoteca Studio 54?', opts: ['1977', '1989', '1995'], ans: '1977' },
    { q: '¿Qué formato de música reinaba en los walkman de los 80?', opts: ['Vinilo', 'Cassette', 'CD'], ans: 'Cassette' },
  ];
  let score = 0;
  let idx = 0;

  function draw() {
    if (idx >= questions.length) {
      sectionBody.innerHTML = `
        <div class="pop-box bg-[#00d2c6] p-5 rounded-2xl text-center space-y-2">
          <p class="font-anton text-3xl">PUNTUACIÓN: ${score} / ${questions.length}</p>
          <button id="quiz-retry" class="bg-[#111111] text-white font-syne font-bold text-xs uppercase px-4 py-2 rounded-full">Jugar otra vez</button>
        </div>`;
      document.getElementById('quiz-retry').addEventListener('click', () => {
        score = 0;
        idx = 0;
        draw();
      });
      return;
    }
    const item = questions[idx];
    sectionBody.innerHTML = `
      <p class="font-syne font-extrabold text-sm">${idx + 1}. ${item.q}</p>
      <div class="space-y-2">
        ${item.opts.map((o) => `<button data-opt="${o}" class="quiz-opt pop-box w-full bg-white p-3 rounded-xl font-bold text-left">${o}</button>`).join('')}
      </div>
      <p class="text-xs font-bold text-[#5b2eff]">Puntos actuales: ${score}</p>
    `;
    document.querySelectorAll('.quiz-opt').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.opt === item.ans) score += 1;
        idx += 1;
        draw();
      });
    });
  }
  draw();
}

function renderMural() {
  const notes = loadList(STORAGE_MURAL_KEY, [
    { title: 'Previa en la pista 🎾', tag: 'Mañana' },
    { title: 'Look 80s listo 🕶️', tag: 'Noche' },
  ]);
  sectionBody.innerHTML = `
    <form id="mural-form" class="flex gap-2">
      <input id="mural-input" type="text" placeholder="Añade un recuerdo o pie de foto..." required
        class="flex-1 rounded-xl bg-white border-2 border-[#111111] px-3 py-2 text-sm font-bold" />
      <button type="submit" class="pop-box bg-[#5b2eff] text-white font-syne font-extrabold text-xs px-4 rounded-xl">Subir</button>
    </form>
    <div class="grid grid-cols-2 gap-3 pt-2">
      ${notes.map((n) => `<div class="pop-box bg-[#ffe600] p-3 rounded-2xl"><span class="text-[10px] font-syne font-extrabold uppercase bg-[#111111] text-white px-2 py-0.5 rounded-full">${n.tag}</span><p class="font-bold text-sm mt-2">${n.title}</p></div>`).join('')}
    </div>
  `;
  document.getElementById('mural-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('mural-input').value.trim();
    if (!val) return;
    saveList(STORAGE_MURAL_KEY, [{ title: val, tag: 'Nuevo' }, ...notes]);
    renderMural();
  });
}

function renderSectionBody(key) {
  if (key === 'participants') return renderParticipantsView(sectionBody);
  if (key === 'expenses') return renderExpensesView(sectionBody);
  if (key === 'padel') return renderPadelView(sectionBody);
  if (key === 'gymkhana') return renderGymkhanaView(sectionBody);
  if (key === 'suggestions') return renderSuggestions();
  if (key === 'shopping') return renderShoppingListView(sectionBody);
  if (key === 'roulette') return renderRoulette();
  if (key === 'personality') return renderPersonality();
  if (key === 'quiz') return renderQuiz();
  if (key === 'mural') return renderMural();
  if (key === 'playlist') {
    sectionBody.innerHTML = `
      <div class="pop-box bg-[#111111] text-white p-4 rounded-2xl space-y-2">
        <p class="font-syne font-extrabold text-xs text-[#ffe600]">SIDE A · STUDIO 54 MIX</p>
        <ul class="text-sm font-bold space-y-1 list-disc list-inside">
          <li>Donna Summer — I Feel Love</li>
          <li>Earth, Wind &amp; Fire — September</li>
          <li>ABBA — Gimme! Gimme! Gimme!</li>
        </ul>
      </div>`;
    return;
  }
  if (key === 'dresscode') {
    sectionBody.innerHTML = `
      <div class="grid grid-cols-2 gap-3 text-sm font-bold">
        <div class="pop-box bg-[#ff2a85] text-white p-3 rounded-2xl">💖 Rosa Eléctrico</div>
        <div class="pop-box bg-[#00d2c6] text-[#111111] p-3 rounded-2xl">🩵 Turquesa Pop</div>
        <div class="pop-box bg-[#ffe600] text-[#111111] p-3 rounded-2xl">⚡ Amarillo Intenso</div>
        <div class="pop-box bg-[#5b2eff] text-white p-3 rounded-2xl">🕶️ Gafas Retro 80s</div>
      </div>`;
    return;
  }
  sectionBody.innerHTML = '';
}

function switchTab(tab) {
  currentTab = tab;
  viewSection.classList.add('hidden');
  btnBack.classList.add('hidden');
  pageTabs.classList.remove('hidden');
  if (tab === 'plan') {
    viewHome.classList.remove('hidden');
    viewDisco.classList.add('hidden');
  } else {
    viewHome.classList.add('hidden');
    viewDisco.classList.remove('hidden');
  }
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle('bg-[#264653]', active);
    btn.classList.toggle('text-white', active);
    btn.classList.toggle('text-[#1c1917]/75', !active);
  });
}

function updateSleepCounter() {
  const el = document.getElementById('sleep-counter');
  if (!el) return;
  const count = loadParticipants().filter((p) => p.sleepOver).length;
  el.innerHTML = `<span class="block text-[10px] uppercase tracking-wider text-[#E9C46A]">🛏️ A dormir</span><span class="block font-anton text-2xl leading-tight">${count}</span>`;
}

function showHome() {
  updateSleepCounter();
  switchTab(currentTab);
}

function showSection(key) {
  const info = SECTION_INFO[key];
  if (!info) return;
  sectionTitle.textContent = info.title;
  sectionDesc.textContent = info.desc;
  renderSectionBody(key);
  currentView = key;
  pageTabs.classList.add('hidden');
  viewHome.classList.add('hidden');
  viewDisco.classList.add('hidden');
  viewSection.classList.remove('hidden');
  btnBack.classList.remove('hidden');
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.querySelectorAll('.nav-card').forEach((card) => {
  card.addEventListener('click', () => showSection(card.dataset.view));
});

btnBack.addEventListener('click', showHome);
btnHome.addEventListener('click', () => {
  updateSleepCounter();
  switchTab('plan');
});

updateSleepCounter();

window.addEventListener('room-data-change', () => {
  if (currentView) renderSectionBody(currentView);
  updateSleepCounter();
});

initializeRoomSync().then((status) => {
  if (!status.connected) return;
  if (currentView) renderSectionBody(currentView);
  updateSleepCounter();
}).catch((error) => {
  console.error(error);
  document.documentElement.dataset.sync = 'error';
  const status = document.getElementById('sync-status');
  if (status) status.textContent = 'No se pudo conectar con Supabase. Revisa la configuración y vuelve a cargar.';
});
