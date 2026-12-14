export const STORAGE_ROOM_KEY = 'organizer_room_code_v1';

let supabase = null;
let roomCode = 'NOCHEVIEJA26';
let applyingRemote = false;

export function getRoomCode() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('sala');
  if (fromUrl) {
    const code = fromUrl.trim().toUpperCase();
    localStorage.setItem(STORAGE_ROOM_KEY, code);
    return code;
  }
  return localStorage.getItem(STORAGE_ROOM_KEY) || 'NOCHEVIEJA26';
}

export function isSupabaseConfigured(env = window.__ENV__ || {}) {
  return Boolean(env.SUPABASE_URL && (env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY));
}

export function saveSharedValue(key, value) {
  if (applyingRemote || !supabase) return;
  void supabase.from('room_state').upsert({
    room_code: roomCode,
    state_key: key,
    data: value,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'room_code,state_key' }).then(({ error }) => {
    if (error) console.error('No se pudo sincronizar el cambio:', error.message);
  });
}

function readLocalState() {
  const state = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (!key || key === STORAGE_ROOM_KEY) continue;
    try { state[key] = JSON.parse(localStorage.getItem(key)); } catch (_) {}
  }
  return state;
}

function applyRemote(row) {
  if (!row?.state_key) return;
  applyingRemote = true;
  localStorage.setItem(row.state_key, JSON.stringify(row.data));
  applyingRemote = false;
  window.dispatchEvent(new CustomEvent('room-data-change', { detail: { key: row.state_key } }));
}

export async function initializeRoomSync() {
  roomCode = getRoomCode();
  const config = window.__ENV__ || {};
  if (!isSupabaseConfigured(config)) {
    document.documentElement.dataset.sync = 'local';
    const status = document.getElementById('sync-status');
    if (status) status.textContent = 'Modo local: configura Supabase para compartir cambios entre móviles.';
    return { connected: false, roomCode };
  }
  if (!window.supabase?.createClient) throw new Error('No se ha cargado el cliente de Supabase.');

  const publicKey = config.SUPABASE_PUBLISHABLE_KEY || config.SUPABASE_ANON_KEY;
  supabase = window.supabase.createClient(config.SUPABASE_URL, publicKey);
  const { data, error } = await supabase.from('room_state').select('state_key,data').eq('room_code', roomCode);
  if (error) throw new Error(`No se pudo cargar la sala: ${error.message}`);

  const legacy = data.find((row) => row.state_key === 'legacy' && row.data && typeof row.data === 'object' && !Array.isArray(row.data));
  const rows = data.filter((row) => row.state_key !== 'legacy');
  if (rows.length || Object.keys(legacy?.data || {}).length) {
    applyingRemote = true;
    rows.forEach((row) => localStorage.setItem(row.state_key, JSON.stringify(row.data)));
    Object.entries(legacy?.data || {}).forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value)));
    applyingRemote = false;
  }
  if (!rows.length) {
    const initial = readLocalState();
    if (Object.keys(initial).length) {
      const rows = Object.entries(initial).map(([state_key, value]) => ({ room_code: roomCode, state_key, data: value }));
      const result = await supabase.from('room_state').upsert(rows, { onConflict: 'room_code,state_key' });
      if (result.error) throw new Error(`No se pudieron inicializar los datos: ${result.error.message}`);
    }
    if (legacy) await supabase.from('room_state').delete().eq('room_code', roomCode).eq('state_key', 'legacy');
  }

  supabase.channel(`room:${roomCode}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_state', filter: `room_code=eq.${roomCode}` }, (payload) => {
      if (payload.eventType === 'DELETE') return;
      applyRemote(payload.new);
    })
    .subscribe((status) => {
      document.documentElement.dataset.sync = status === 'SUBSCRIBED' ? 'connected' : 'offline';
      const label = document.getElementById('sync-status');
      if (label) label.textContent = status === 'SUBSCRIBED' ? `Sala ${roomCode} · sincronización activa` : `Sala ${roomCode} · reconectando…`;
    });
  document.documentElement.dataset.sync = 'connected';
  const label = document.getElementById('sync-status');
  if (label) label.textContent = `Sala ${roomCode} · sincronización activa`;
  return { connected: true, roomCode };
}
