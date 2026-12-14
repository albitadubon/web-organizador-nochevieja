import { saveSharedValue } from './supabase-sync.js';

export const STORAGE_PARTICIPANTS_KEY = 'organizer_participants_v1';

export const ACCOUNT_CATEGORIES = [
  { id: 'bbq', label: 'BBQ' },
  { id: 'picoteo', label: 'Picoteo del día' },
  { id: 'cena', label: 'Cena' },
  { id: 'alcohol', label: 'Alcohol' },
  { id: 'cervezas_vino', label: 'Cervezas y vino' },
];

export const DEFAULT_PARTICIPANTS = [
  {
    id: 'albita',
    name: 'ALBITA',
    avatar: '💃',
    photo: '',
    attendance: 'todo',
    sleepOver: true,
    accounts: ['bbq', 'picoteo', 'cena', 'alcohol'],
    playsPadel: true,
    padelLevel: 'medio',
  },
  {
    id: 'teta',
    name: 'TETA',
    avatar: '🕺',
    photo: '',
    attendance: 'todo',
    sleepOver: true,
    accounts: ['bbq', 'picoteo', 'cena', 'alcohol', 'cervezas_vino'],
    playsPadel: true,
    padelLevel: 'medio',
  },
];

const ATTENDANCE_LABELS = {
  manana: 'Mañana',
  tarde: 'Tarde',
  todo: 'Todo el día',
};

export function loadParticipants() {
  try {
    const raw = localStorage.getItem(STORAGE_PARTICIPANTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}
  return structuredClone(DEFAULT_PARTICIPANTS);
}

export function saveParticipants(list) {
  try {
    localStorage.setItem(STORAGE_PARTICIPANTS_KEY, JSON.stringify(list));
    saveSharedValue(STORAGE_PARTICIPANTS_KEY, list);
  } catch (_) {}
}

export function removeParticipant(list, participantId) {
  return list.filter((participant) => participant.id !== participantId);
}

function renderAvatar(p) {
  if (p.photo) {
    return `<img src="${p.photo}" alt="${p.name}" class="w-12 h-12 rounded-full object-cover border border-black/15" />`;
  }
  return `<div class="w-12 h-12 rounded-full bg-[#f2ebe1] border border-black/15 flex items-center justify-center text-2xl">${p.avatar || '🙂'}</div>`;
}

export function renderParticipantsView(container) {
  const list = loadParticipants();

  function showList() {
    const itemsHtml = list
      .map(
        (p) => `
      <button data-id="${p.id}" class="participant-item pop-box w-full bg-white p-4 rounded-2xl flex items-center justify-between text-left">
        <div class="flex items-center gap-3">
          ${renderAvatar(p)}
          <div>
            <p class="font-anton text-xl text-[#1c1917] leading-tight">${p.name}</p>
            <p class="text-xs text-[#1c1917]/70 mt-0.5">
              ${ATTENDANCE_LABELS[p.attendance] || 'Todo el día'} · ${p.sleepOver ? 'Se queda a dormir' : 'No duerme'}
            </p>
          </div>
        </div>
        <span class="text-xs font-medium text-[#2A9D8F]">Editar →</span>
      </button>`
      )
      .join('');

    container.innerHTML = `
      <button id="btn-add-participant" class="pop-box w-full bg-[#2A9D8F] text-white font-syne font-bold text-xs uppercase py-3 rounded-2xl">
        + Añadir participante
      </button>
      <div class="space-y-3 pt-1">${itemsHtml}</div>
    `;

    container.querySelectorAll('.participant-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const person = list.find((item) => item.id === btn.dataset.id);
        if (person) showForm(person);
      });
    });

    document.getElementById('btn-add-participant').addEventListener('click', () => {
      showForm({
        id: `p_${Date.now()}`,
        name: '',
        avatar: '🥳',
        photo: '',
        attendance: 'todo',
        sleepOver: false,
        accounts: ['bbq', 'picoteo', 'cena', 'alcohol', 'cervezas_vino'],
        playsPadel: true,
        padelLevel: 'medio',
      }, true);
    });
  }

  function showForm(person, isNew = false) {
    let photoData = person.photo || '';
    const emojiOptions = ['💃', '🕺', '🥳', '😎', '🪩', '🎾', '🥂', '🔥'];

    container.innerHTML = `
      <form id="participant-form" class="space-y-4">
        <div class="flex items-center gap-3">
          <div id="preview-avatar">${renderAvatar(person)}</div>
          <div class="flex-1 space-y-1.5">
            <label class="block text-xs font-medium text-[#1c1917]/75">Foto desde el móvil</label>
            <input id="p-photo" type="file" accept="image/*" class="block w-full text-xs text-[#1c1917]" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#1c1917]/75 mb-1">O elige un emoji</label>
          <div class="flex flex-wrap gap-2">
            ${emojiOptions
              .map(
                (em) => `<button type="button" data-emoji="${em}" class="emoji-btn w-9 h-9 rounded-xl border ${
                  person.avatar === em ? 'bg-[#E9C46A] border-[#1c1917]' : 'bg-white border-black/15'
                } text-lg">${em}</button>`
              )
              .join('')}
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#1c1917]/75 mb-1">Nombre</label>
          <input id="p-name" type="text" value="${person.name}" required placeholder="Nombre del amigo"
            class="w-full rounded-xl bg-white border border-black/20 px-3 py-2 text-sm" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#1c1917]/75 mb-1">Cuándo viene</label>
            <select id="p-attendance" class="w-full rounded-xl bg-white border border-black/20 px-3 py-2 text-sm">
              <option value="manana" ${person.attendance === 'manana' ? 'selected' : ''}>Mañana</option>
              <option value="tarde" ${person.attendance === 'tarde' ? 'selected' : ''}>Tarde</option>
              <option value="todo" ${person.attendance === 'todo' ? 'selected' : ''}>Todo el día</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-[#1c1917]/75 mb-1">¿Se queda a dormir?</label>
            <select id="p-sleep" class="w-full rounded-xl bg-white border border-black/20 px-3 py-2 text-sm">
              <option value="si" ${person.sleepOver ? 'selected' : ''}>Sí</option>
              <option value="no" ${!person.sleepOver ? 'selected' : ''}>No</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#1c1917]/75 mb-1.5">Incluirle en cuentas</label>
          <div class="grid grid-cols-2 gap-2">
            ${ACCOUNT_CATEGORIES.map(
              (cat) => `
              <label class="flex items-center gap-2 bg-white border border-black/15 rounded-xl px-3 py-2 text-xs">
                <input type="checkbox" name="accounts" value="${cat.id}" ${person.accounts.includes(cat.id) ? 'checked' : ''} />
                <span>${cat.label}</span>
              </label>`
            ).join('')}
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#1c1917]/75 mb-1">¿Juega al pádel?</label>
            <select id="p-padel" class="w-full rounded-xl bg-white border border-black/20 px-3 py-2 text-sm">
              <option value="si" ${person.playsPadel ? 'selected' : ''}>Sí</option>
              <option value="no" ${!person.playsPadel ? 'selected' : ''}>No</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-[#1c1917]/75 mb-1">Nivel de pádel</label>
            <select id="p-level" class="w-full rounded-xl bg-white border border-black/20 px-3 py-2 text-sm">
              <option value="bajo" ${person.padelLevel === 'bajo' ? 'selected' : ''}>Bajo</option>
              <option value="medio" ${person.padelLevel === 'medio' ? 'selected' : ''}>Medio</option>
              <option value="alto" ${person.padelLevel === 'alto' ? 'selected' : ''}>Alto</option>
            </select>
          </div>
        </div>

        <div class="flex gap-2 pt-2">
          ${isNew ? '' : `
          <button type="button" id="p-delete" class="flex-1 py-2.5 rounded-xl border border-red-300 text-red-700 text-xs uppercase font-medium">
            Eliminar
          </button>`}
          <button type="button" id="p-cancel" class="flex-1 py-2.5 rounded-xl border border-black/20 text-xs uppercase font-medium">
            Cancelar
          </button>
          <button type="submit" class="flex-1 bg-[#2A9D8F] text-white py-2.5 rounded-xl text-xs uppercase font-medium">
            Guardar
          </button>
        </div>
      </form>
    `;

    let selectedEmoji = person.avatar || '🥳';
    container.querySelectorAll('.emoji-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedEmoji = btn.dataset.emoji;
        photoData = '';
        document.getElementById('preview-avatar').innerHTML = renderAvatar({ name: person.name, avatar: selectedEmoji, photo: '' });
      });
    });

    document.getElementById('p-photo').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        photoData = String(reader.result || '');
        document.getElementById('preview-avatar').innerHTML = renderAvatar({ name: person.name, avatar: selectedEmoji, photo: photoData });
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('p-cancel').addEventListener('click', showList);

    if (!isNew) {
      document.getElementById('p-delete').addEventListener('click', () => {
        if (!window.confirm(`¿Eliminar a ${person.name}?`)) return;
        const remaining = removeParticipant(list, person.id);
        list.splice(0, list.length, ...remaining);
        saveParticipants(list);
        showList();
      });
    }

    document.getElementById('participant-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const updated = {
        id: person.id,
        name: document.getElementById('p-name').value.trim().toUpperCase(),
        avatar: selectedEmoji,
        photo: photoData,
        attendance: document.getElementById('p-attendance').value,
        sleepOver: document.getElementById('p-sleep').value === 'si',
        accounts: Array.from(container.querySelectorAll('input[name="accounts"]:checked')).map((el) => el.value),
        playsPadel: document.getElementById('p-padel').value === 'si',
        padelLevel: document.getElementById('p-level').value,
      };
      if (!updated.name) return;
      if (isNew) {
        list.push(updated);
      } else {
        const idx = list.findIndex((item) => item.id === person.id);
        if (idx >= 0) list[idx] = updated;
      }
      saveParticipants(list);
      showList();
    });
  }

  showList();
}
