import { loadParticipants } from './participants.js';
import { saveSharedValue } from './supabase-sync.js';

export const STORAGE_GYMKHANA_KEY = 'organizer_gymkhana_v1';

export const DEFAULT_GAMES = [
  { id: 'g1', title: 'Beer Pong Express', desc: 'Relevos por equipos: cada miembro debe encestar un vaso antes de pasar el turno.' },
  { id: 'g2', title: 'Mímica Prohibida (+18)', desc: 'Un miembro del equipo representa 5 conceptos sin hablar en 60 segundos.' },
  { id: 'g3', title: 'El Vaso Equilibrista', desc: 'Pasar un vaso lleno de agua/copa de boca en boca (o sin usar las manos) hasta la meta.' },
  { id: 'g4', title: 'Verdad o Chupito', desc: 'Ronda rápida de preguntas incómodas del grupo; si no respondes, penalización.' },
  { id: 'g5', title: 'Coreografía de los 80', desc: 'Cada equipo tiene 3 minutos para montar un baile de 20 segundos con un temazo disco.' },
  { id: 'g6', title: 'Cata a Ciegas', desc: 'Adivinar 3 bebidas o ingredientes con los ojos vendados.' },
];

export function createRandomGroups(participants, numGroups = 2) {
  const count = Math.max(2, Math.min(numGroups, participants.length || 2));
  const shuffled = [...participants].sort(() => Math.random() - 0.5);
  const groups = Array.from({ length: count }, (_, i) => ({
    id: `team_${i + 1}`,
    name: `Equipo ${i + 1}`,
    members: [],
    score: 0,
  }));

  shuffled.forEach((p, idx) => {
    groups[idx % count].members.push(p.name);
  });
  return groups;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_GYMKHANA_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { groups: [], games: [...DEFAULT_GAMES], currentGameIdx: 0 };
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_GYMKHANA_KEY, JSON.stringify(state));
    saveSharedValue(STORAGE_GYMKHANA_KEY, state);
  } catch (_) {}
}

export function renderGymkhanaView(container) {
  const participants = loadParticipants();
  const state = loadState();
  if (!Array.isArray(state.games) || state.games.length === 0) {
    state.games = [...DEFAULT_GAMES];
  }

  function draw() {
    const currentGame = state.games[state.currentGameIdx % state.games.length];

    const groupsHtml = state.groups.length
      ? state.groups
          .map(
            (g, idx) => `
          <div class="bg-white border border-black/10 rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div>
              <p class="font-anton text-xl text-[#1c1917]">${g.name}</p>
              <p class="text-xs text-[#1c1917]/70">${g.members.join(', ') || 'Sin miembros'}</p>
            </div>
            <div class="flex items-center gap-2">
              <button data-idx="${idx}" data-delta="-1" class="score-btn w-8 h-8 rounded-xl bg-[#faf7f2] border border-black/15 font-bold">-</button>
              <span class="font-anton text-2xl w-8 text-center text-[#2A9D8F]">${g.score}</span>
              <button data-idx="${idx}" data-delta="1" class="score-btn w-8 h-8 rounded-xl bg-[#2A9D8F] text-white font-bold">+</button>
            </div>
          </div>`
          )
          .join('')
      : '<p class="text-xs text-[#1c1917]/60">Elige cuántos equipos queréis y pulsa «Crear grupos aleatorios».</p>';

    container.innerHTML = `
      <div class="space-y-5">
        <div class="bg-white border border-black/10 rounded-2xl p-4 space-y-3">
          <h3 class="font-anton text-xl text-[#1c1917]">GRUPOS ALEATORIOS</h3>
          <div class="flex gap-2">
            <select id="num-groups" class="rounded-xl bg-[#faf7f2] border border-black/20 px-3 py-2 text-xs">
              <option value="2">2 equipos</option>
              <option value="3">3 equipos</option>
              <option value="4">4 equipos</option>
            </select>
            <button id="btn-gen-groups" class="flex-1 bg-[#E9C46A] text-[#1c1917] py-2 rounded-xl text-xs uppercase font-medium">
              Crear grupos aleatorios
            </button>
          </div>
          <div class="space-y-2 pt-1">${groupsHtml}</div>
        </div>

        <div class="bg-[#264653] text-white rounded-2xl p-5 space-y-3">
          <div class="flex justify-between items-center text-xs text-[#E9C46A] uppercase">
            <span>Prueba ${(state.currentGameIdx % state.games.length) + 1} de ${state.games.length}</span>
            <button id="btn-next-game" class="bg-white/15 px-3 py-1 rounded-full text-white">Siguiente →</button>
          </div>
          <h3 class="font-anton text-2xl">${currentGame.title}</h3>
          <p class="text-sm text-white/85">${currentGame.desc}</p>
        </div>

        <form id="add-game-form" class="bg-white border border-black/10 rounded-2xl p-4 space-y-2.5">
          <h3 class="font-anton text-lg text-[#1c1917]">AÑADIR PRUEBA</h3>
          <input id="g-title" type="text" required placeholder="Nombre de la prueba"
            class="w-full rounded-xl bg-[#faf7f2] border border-black/20 px-3 py-2 text-xs" />
          <input id="g-desc" type="text" required placeholder="Descripción rápida"
            class="w-full rounded-xl bg-[#faf7f2] border border-black/20 px-3 py-2 text-xs" />
          <button type="submit" class="w-full bg-[#1c1917] text-white py-2 rounded-xl text-xs uppercase font-medium">
            Añadir juego
          </button>
        </form>
      </div>
    `;

    document.getElementById('btn-gen-groups').addEventListener('click', () => {
      const n = Number(document.getElementById('num-groups').value) || 2;
      state.groups = createRandomGroups(participants, n);
      saveState(state);
      draw();
    });

    container.querySelectorAll('.score-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const delta = Number(btn.dataset.delta);
        state.groups[idx].score = Math.max(0, state.groups[idx].score + delta);
        saveState(state);
        draw();
      });
    });

    document.getElementById('btn-next-game').addEventListener('click', () => {
      state.currentGameIdx = (state.currentGameIdx + 1) % state.games.length;
      saveState(state);
      draw();
    });

    document.getElementById('add-game-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('g-title').value.trim();
      const desc = document.getElementById('g-desc').value.trim();
      if (!title || !desc) return;
      state.games.push({ id: `g_${Date.now()}`, title, desc });
      state.currentGameIdx = state.games.length - 1;
      saveState(state);
      draw();
    });
  }

  draw();
}
