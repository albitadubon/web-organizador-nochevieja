import { saveSharedValue } from './supabase-sync.js';

export const STORAGE_SHOPPING_KEY = 'organizer_shopping_list_v1';
const GROUPS = [
  { id: 'bbq', label: '🔥 BBQ' },
  { id: 'cena', label: '🍽️ Cena' },
  { id: 'bebida_dura', label: '🍸 Bebida dura' },
  { id: 'bebida_blanda', label: '🍺 Bebida blanda' },
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function loadItems() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_SHOPPING_KEY) || '[]');
    return Array.isArray(items) ? items : [];
  } catch (_) { return []; }
}

function saveItems(items) {
  localStorage.setItem(STORAGE_SHOPPING_KEY, JSON.stringify(items));
  saveSharedValue(STORAGE_SHOPPING_KEY, items);
}

export function renderShoppingListView(container) {
  let items = loadItems();
  function draw() {
    container.innerHTML = `
      <form id="shopping-form" class="bg-white border border-black/10 rounded-2xl p-4 space-y-3">
        <h3 class="font-anton text-xl">AÑADIR A LA COMPRA</h3>
        <input id="shopping-item" type="text" maxlength="100" required placeholder="Producto (ej. hielo)" class="w-full rounded-xl bg-[#faf7f2] border border-black/20 px-3 py-2 text-sm" />
        <select id="shopping-group" class="w-full rounded-xl bg-[#faf7f2] border border-black/20 px-3 py-2 text-sm">
          ${GROUPS.map((group) => `<option value="${group.id}">${group.label}</option>`).join('')}
        </select>
        <button class="w-full bg-[#2A9D8F] text-white py-2.5 rounded-xl text-xs uppercase font-medium">Añadir producto</button>
      </form>
      ${GROUPS.map((group) => {
        const groupItems = items.filter((item) => item.group === group.id);
        return `<section class="bg-white border border-black/10 rounded-2xl p-4 space-y-2">
          <h3 class="font-anton text-xl">${group.label}</h3>
          ${groupItems.length ? groupItems.map((item) => `<label class="flex items-center gap-3 border-t border-black/5 py-2 text-sm ${item.done ? 'text-black/45' : ''}">
            <input type="checkbox" data-item="${escapeHtml(item.id)}" ${item.done ? 'checked' : ''} aria-label="${item.done ? 'Marcar pendiente' : 'Marcar comprado'}: ${escapeHtml(item.name)}" />
            <span class="${item.done ? 'line-through' : ''}">${escapeHtml(item.name)}</span>
            ${item.done ? '<span class="ml-auto text-xs">Comprado</span>' : ''}
          </label>`).join('') : '<p class="text-xs text-black/50">Aún no hay productos.</p>'}
        </section>`;
      }).join('')}`;

    document.getElementById('shopping-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const name = document.getElementById('shopping-item').value.trim();
      if (!name) return;
      items = [{ id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, name, group: document.getElementById('shopping-group').value, done: false }, ...items];
      saveItems(items);
      draw();
    });
    container.querySelectorAll('input[type="checkbox"][data-item]').forEach((checkbox) => checkbox.addEventListener('change', () => {
      items = items.map((item) => item.id === checkbox.dataset.item ? { ...item, done: checkbox.checked } : item);
      saveItems(items);
      draw();
    }));
  }
  draw();
}
