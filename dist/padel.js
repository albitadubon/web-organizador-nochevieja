import { loadParticipants } from './participants.js';
import { saveSharedValue } from './supabase-sync.js';

export const STORAGE_PADEL_KEY = 'organizer_padel_v1';

const LEVEL_SCORE = { bajo: 1, medio: 2, alto: 3 };

export function generateBalancedRounds(players, totalRounds = 6) {
  if (players.length < 4) return [];
  const playedCount = Object.fromEntries(players.map((p) => [p.id, 0]));
  const rounds = [];

  for (let r = 0; r < totalRounds; r += 1) {
    const sorted = [...players].sort((a, b) => playedCount[a.id] - playedCount[b.id]);
    const four = sorted.slice(0, 4);
    four.forEach((p) => { playedCount[p.id] += 1; });

    const pairings = [
      [[four[0], four[1]], [four[2], four[3]]],
      [[four[0], four[2]], [four[1], four[3]]],
      [[four[0], four[3]], [four[1], four[2]]],
    ];

    let best = pairings[0];
    let bestDiff = Infinity;
    pairings.forEach(([t1, t2]) => {
      const s1 = (LEVEL_SCORE[t1[0].padelLevel] || 2) + (LEVEL_SCORE[t1[1].padelLevel] || 2);
      const s2 = (LEVEL_SCORE[t2[0].padelLevel] || 2) + (LEVEL_SCORE[t2[1].padelLevel] || 2);
      const diff = Math.abs(s1 - s2);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = [t1, t2];
      }
    });

    rounds.push({
      round: r + 1,
      teamA: best[0].map((p) => p.id),
      teamB: best[1].map((p) => p.id),
      scoreA: null,
      scoreB: null,
    });
  }

  return rounds;
}

export function calculateStandings(players, rounds) {
  const stats = Object.fromEntries(
    players.map((p) => [p.id, { id: p.id, name: p.name, level: p.padelLevel, points: 0, played: 0 }])
  );

  rounds.forEach((m) => {
    if (m.scoreA === null || m.scoreB === null) return;
    const sA = Number(m.scoreA);
    const sB = Number(m.scoreB);
    m.teamA.forEach((id) => {
      if (stats[id]) {
        stats[id].points += sA;
        stats[id].played += 1;
      }
    });
    m.teamB.forEach((id) => {
      if (stats[id]) {
        stats[id].points += sB;
        stats[id].played += 1;
      }
    });
  });

  return Object.values(stats).sort((a, b) => b.points - a.points || a.played - b.played);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_PADEL_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { selectedIds: null, rounds: [] };
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_PADEL_KEY, JSON.stringify(state));
    saveSharedValue(STORAGE_PADEL_KEY, state);
  } catch (_) {}
}

export function renderPadelView(container) {
  const allParticipants = loadParticipants();
  const state = loadState();
  if (!state.selectedIds) {
    state.selectedIds = allParticipants.filter((p) => p.playsPadel).map((p) => p.id);
  }

  const nameById = Object.fromEntries(allParticipants.map((p) => [p.id, p.name]));

  function draw() {
    const selectedPlayers = allParticipants.filter((p) => state.selectedIds.includes(p.id));
    const standings = calculateStandings(selectedPlayers, state.rounds);

    const playersHtml = allParticipants
      .map(
        (p) => `
      <label class="flex items-center justify-between bg-[#faf7f2] border border-black/10 rounded-xl px-3 py-2 text-xs">
        <span class="flex items-center gap-2">
          <input type="checkbox" class="padel-player" value="${p.id}" ${state.selectedIds.includes(p.id) ? 'checked' : ''} />
          <span class="font-medium">${p.name}</span>
        </span>
        <span class="text-[#1c1917]/60 uppercase">${p.padelLevel || 'medio'}</span>
      </label>`
      )
      .join('');

    const roundsHtml = state.rounds.length
      ? state.rounds
          .map(
            (m, idx) => `
          <div class="bg-white border border-black/10 rounded-2xl p-3.5 space-y-2">
            <div class="flex justify-between text-xs text-[#3D5A80] font-medium">
              <span>Ronda ${m.round} · Pista 1</span>
              <span>${m.scoreA !== null ? 'Finalizado' : 'Pendiente'}</span>
            </div>
            <div class="flex items-center justify-between gap-2 text-sm">
              <span class="flex-1 font-medium">${m.teamA.map((id) => nameById[id] || id).join(' & ')}</span>
              <input data-idx="${idx}" data-side="A" type="number" min="0" value="${m.scoreA ?? ''}" placeholder="0"
                class="score-input w-12 text-center rounded-lg border border-black/20 py-1 text-sm" />
              <span class="text-xs text-[#1c1917]/50">vs</span>
              <input data-idx="${idx}" data-side="B" type="number" min="0" value="${m.scoreB ?? ''}" placeholder="0"
                class="score-input w-12 text-center rounded-lg border border-black/20 py-1 text-sm" />
              <span class="flex-1 text-right font-medium">${m.teamB.map((id) => nameById[id] || id).join(' & ')}</span>
            </div>
          </div>`
          )
          .join('')
      : '<p class="text-xs text-[#1c1917]/60">Selecciona al menos 4 jugadores y pulsa «Generar americano».</p>';

    const standingsHtml = standings.length
      ? standings
          .map(
            (s, i) => `
          <div class="flex justify-between items-center py-1.5 border-b border-black/5 text-sm">
            <span><strong>${i + 1}.</strong> ${s.name}</span>
            <span class="font-medium text-[#3D5A80]">${s.points} pts (${s.played} PJ)</span>
          </div>`
          )
          .join('')
      : '<p class="text-xs text-[#1c1917]/60">Sin datos todavía.</p>';

    container.innerHTML = `
      <div class="space-y-5">
        <div class="bg-white border border-black/10 rounded-2xl p-4 space-y-3">
          <h3 class="font-anton text-xl text-[#1c1917]">JUGADORES APUNTADOS</h3>
          <div class="grid grid-cols-1 gap-2">${playersHtml}</div>
          <button id="btn-gen-padel" class="w-full bg-[#3D5A80] text-white py-2.5 rounded-xl text-xs uppercase font-medium">
            Generar americano (1 pista)
          </button>
        </div>

        <div class="space-y-2">
          <h3 class="font-anton text-xl text-[#1c1917]">PARTIDOS</h3>
          ${roundsHtml}
        </div>

        <div class="bg-white border border-black/10 rounded-2xl p-4 space-y-2">
          <h3 class="font-anton text-xl text-[#1c1917]">CLASIFICACIÓN</h3>
          ${standingsHtml}
        </div>
      </div>
    `;

    container.querySelectorAll('.padel-player').forEach((cb) => {
      cb.addEventListener('change', () => {
        state.selectedIds = Array.from(container.querySelectorAll('.padel-player:checked')).map((el) => el.value);
        saveState(state);
      });
    });

    document.getElementById('btn-gen-padel').addEventListener('click', () => {
      const players = allParticipants.filter((p) => state.selectedIds.includes(p.id));
      state.rounds = generateBalancedRounds(players, Math.max(4, players.length));
      saveState(state);
      draw();
    });

    container.querySelectorAll('.score-input').forEach((input) => {
      input.addEventListener('change', () => {
        const idx = Number(input.dataset.idx);
        const side = input.dataset.side;
        const val = input.value === '' ? null : Math.max(0, parseInt(input.value, 10) || 0);
        if (side === 'A') state.rounds[idx].scoreA = val;
        else state.rounds[idx].scoreB = val;
        saveState(state);
        draw();
      });
    });
  }

  draw();
}
