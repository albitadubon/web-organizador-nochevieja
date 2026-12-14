import { ACCOUNT_CATEGORIES, loadParticipants } from './participants.js';
import { saveSharedValue } from './supabase-sync.js';

export const STORAGE_TICKETS_KEY = 'organizer_tickets_v1';
export const STORAGE_SETTLEMENTS_KEY = 'organizer_settlements_v1';

export function calculateBalances(participants, tickets, settlements = []) {
  const balances = {};
  participants.forEach((p) => {
    balances[p.id] = 0;
  });

  tickets.forEach((ticket) => {
    const totalTicket = ticket.lines.reduce((sum, l) => sum + Number(l.amount || 0), 0);
    if (balances[ticket.paidBy] !== undefined) {
      balances[ticket.paidBy] += totalTicket;
    }

    ticket.lines.forEach((line) => {
      const amount = Number(line.amount || 0);
      if (amount <= 0) return;
      let consumers = participants.filter((p) => Array.isArray(p.accounts) && p.accounts.includes(line.category));
      if (consumers.length === 0) consumers = participants;
      const share = amount / consumers.length;
      consumers.forEach((c) => {
        balances[c.id] -= share;
      });
    });
  });

  settlements.forEach((s) => {
    const amt = Number(s.amount || 0);
    if (balances[s.from] !== undefined) balances[s.from] += amt;
    if (balances[s.to] !== undefined) balances[s.to] -= amt;
  });

  Object.keys(balances).forEach((k) => {
    balances[k] = Math.round(balances[k] * 100) / 100;
  });
  return balances;
}

export function calculateMinTransfers(balances) {
  const debtors = [];
  const creditors = [];

  Object.entries(balances).forEach(([id, bal]) => {
    if (bal < -0.01) debtors.push({ id, amount: -bal });
    else if (bal > 0.01) creditors.push({ id, amount: bal });
  });

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    transfers.push({
      from: debtors[i].id,
      to: creditors[j].id,
      amount: Math.round(pay * 100) / 100,
    });
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount < 0.01) i += 1;
    if (creditors[j].amount < 0.01) j += 1;
  }

  return transfers;
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return fallback;
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    saveSharedValue(key, value);
  } catch (_) {}
}

function parseScannedText(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(.*?)(\d+(?:[.,]\d{1,2})?)\s*€?$/);
      if (!match) return null;
      return {
        label: match[1].trim() || 'Artículo',
        amount: parseFloat(match[2].replace(',', '.')),
        category: 'bbq',
      };
    })
    .filter((item) => item && item.amount > 0);
}

export function renderExpensesView(container) {
  const participants = loadParticipants();
  const tickets = loadJson(STORAGE_TICKETS_KEY, []);
  const settlements = loadJson(STORAGE_SETTLEMENTS_KEY, []);
  const nameById = Object.fromEntries(participants.map((p) => [p.id, p.name]));

  const balances = calculateBalances(participants, tickets, settlements);
  const transfers = calculateMinTransfers(balances);

  let draftLines = [{ label: '', amount: '', category: 'bbq' }];
  let ticketPhoto = '';

  function draw() {
    const balancesHtml = participants
      .map((p) => {
        const bal = balances[p.id] || 0;
        const color = bal > 0.01 ? 'text-[#2A9D8F]' : bal < -0.01 ? 'text-[#E76F51]' : 'text-[#1c1917]/60';
        const label = bal > 0.01 ? `Le deben +${bal.toFixed(2)} €` : bal < -0.01 ? `Debe ${bal.toFixed(2)} €` : 'Al día (0.00 €)';
        return `<div class="flex justify-between items-center py-1.5 border-b border-black/5 text-sm">
          <span class="font-medium">${p.name}</span>
          <span class="font-medium ${color}">${label}</span>
        </div>`;
      })
      .join('');

    const transfersHtml = transfers.length
      ? transfers
          .map(
            (t, idx) => `
          <div class="flex items-center justify-between bg-[#faf7f2] border border-black/10 rounded-xl p-3 text-sm">
            <span><strong>${nameById[t.from] || t.from}</strong> → <strong>${nameById[t.to] || t.to}</strong>: ${t.amount.toFixed(2)} €</span>
            <button data-idx="${idx}" class="btn-settle text-xs bg-[#2A9D8F] text-white px-2.5 py-1 rounded-lg">Pagado</button>
          </div>`
          )
          .join('')
      : '<p class="text-xs text-[#1c1917]/60">No hay pagos pendientes.</p>';

    const linesHtml = draftLines
      .map(
        (l, idx) => `
      <div class="grid grid-cols-12 gap-2 items-center">
        <input data-idx="${idx}" data-field="label" type="text" value="${l.label}" placeholder="Concepto"
          class="line-input col-span-5 rounded-xl bg-white border border-black/20 px-2.5 py-2 text-xs" />
        <input data-idx="${idx}" data-field="amount" type="number" step="0.01" min="0" value="${l.amount}" placeholder="€"
          class="line-input col-span-3 rounded-xl bg-white border border-black/20 px-2.5 py-2 text-xs" />
        <select data-idx="${idx}" data-field="category" class="line-input col-span-4 rounded-xl bg-white border border-black/20 px-2 py-2 text-xs">
          ${ACCOUNT_CATEGORIES.map((c) => `<option value="${c.id}" ${l.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
        </select>
      </div>`
      )
      .join('');

    const ticketsHtml = tickets.length
      ? tickets
          .map((t) => {
            const total = t.lines.reduce((s, l) => s + Number(l.amount || 0), 0);
            return `<div class="bg-white border border-black/10 rounded-2xl p-3 space-y-1">
              <div class="flex justify-between text-sm font-medium">
                <span>${t.title}</span>
                <span>${total.toFixed(2)} €</span>
              </div>
              <p class="text-xs text-[#1c1917]/65">Pagó: ${nameById[t.paidBy] || t.paidBy} · ${t.lines.length} línea(s)</p>
            </div>`;
          })
          .join('')
      : '<p class="text-xs text-[#1c1917]/60">Todavía no hay tickets.</p>';

    container.innerHTML = `
      <div class="space-y-5">
        <div class="bg-white border border-black/10 rounded-2xl p-4 space-y-2">
          <h3 class="font-anton text-xl text-[#1c1917]">BALANCES</h3>
          ${balancesHtml}
        </div>

        <div class="bg-white border border-black/10 rounded-2xl p-4 space-y-2">
          <h3 class="font-anton text-xl text-[#1c1917]">PAGOS RECOMENDADOS</h3>
          <div class="space-y-2">${transfersHtml}</div>
        </div>

        <form id="ticket-form" class="bg-white border border-black/10 rounded-2xl p-4 space-y-3">
          <h3 class="font-anton text-xl text-[#1c1917]">AÑADIR TICKET</h3>
          <div class="grid grid-cols-2 gap-2">
            <input id="t-title" type="text" required placeholder="Ej. Compra Mercadona"
              class="rounded-xl bg-[#faf7f2] border border-black/20 px-3 py-2 text-xs" />
            <select id="t-payer" class="rounded-xl bg-[#faf7f2] border border-black/20 px-3 py-2 text-xs">
              ${participants.map((p) => `<option value="${p.id}">Pagó: ${p.name}</option>`).join('')}
            </select>
          </div>

          <div class="space-y-2">${linesHtml}</div>
          <button type="button" id="btn-add-line" class="text-xs text-[#3D5A80] font-medium">+ Añadir otra línea</button>

          <div class="pt-1 space-y-1.5">
            <label class="block text-xs text-[#1c1917]/70">Pegar texto escaneado (opcional, una línea por producto):</label>
            <div class="flex gap-2">
              <textarea id="t-scan" rows="2" placeholder="Carne 45.50&#10;Cerveza 18"
                class="flex-1 rounded-xl bg-[#faf7f2] border border-black/20 px-2.5 py-1.5 text-xs"></textarea>
              <button type="button" id="btn-parse-scan" class="px-3 rounded-xl bg-[#E9C46A] text-xs font-medium">Leer</button>
            </div>
          </div>

          <div>
            <label class="block text-xs text-[#1c1917]/70 mb-1">Foto del ticket (opcional):</label>
            <input id="t-photo" type="file" accept="image/*" class="text-xs" />
          </div>

          <button type="submit" class="w-full bg-[#E76F51] text-white py-2.5 rounded-xl text-xs uppercase font-medium">
            Guardar ticket
          </button>
        </form>

        <div class="space-y-2">
          <h3 class="font-anton text-xl text-[#1c1917]">TICKETS</h3>
          ${ticketsHtml}
        </div>
      </div>
    `;

    container.querySelectorAll('.line-input').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.idx);
        draftLines[idx][el.dataset.field] = el.value;
      });
    });

    document.getElementById('btn-add-line').addEventListener('click', () => {
      draftLines.push({ label: '', amount: '', category: 'bbq' });
      draw();
    });

    document.getElementById('btn-parse-scan').addEventListener('click', () => {
      const parsed = parseScannedText(document.getElementById('t-scan').value);
      if (parsed.length > 0) {
        draftLines = parsed;
        draw();
      }
    });

    document.getElementById('t-photo').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => { ticketPhoto = String(reader.result || ''); };
      reader.readAsDataURL(file);
    });

    container.querySelectorAll('.btn-settle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = transfers[Number(btn.dataset.idx)];
        if (!t) return;
        settlements.push({ ...t, date: Date.now() });
        saveJson(STORAGE_SETTLEMENTS_KEY, settlements);
        renderExpensesView(container);
      });
    });

    document.getElementById('ticket-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('t-title').value.trim();
      const paidBy = document.getElementById('t-payer').value;
      const validLines = draftLines
        .map((l) => ({ label: l.label.trim() || 'Gasto', amount: parseFloat(l.amount), category: l.category }))
        .filter((l) => l.amount > 0);
      if (!title || validLines.length === 0) return;
      tickets.unshift({ id: `t_${Date.now()}`, title, paidBy, lines: validLines, photo: ticketPhoto });
      saveJson(STORAGE_TICKETS_KEY, tickets);
      renderExpensesView(container);
    });
  }

  draw();
}
