import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent


class TestSkeleton(unittest.TestCase):
    def test_index_has_pop_80s_design_and_no_countdown(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("ORGANIZER PARA NOCHEVIEJA", html)
        self.assertIn("2026 — 2027", html)
        self.assertNotIn("VIP", html)
        self.assertNotIn("countdown-led", html)
        for section in ("PARTICIPANTES", "CUENTAS", "PÁDEL", "GINCANA", "SUGERENCIAS"):
            self.assertIn(section, html)

    def test_app_js_has_all_views_and_gadgets(self):
        js = (ROOT / "app.js").read_text(encoding="utf-8")
        for fn in ("renderParticipantsView", "renderSuggestions", "renderRoulette", "renderPersonality", "renderQuiz", "renderMural"):
            self.assertIn(fn, js)

    def test_expenses_module_has_tricount_logic(self):
        e_js = (ROOT / "expenses.js").read_text(encoding="utf-8")
        for fn in ("calculateBalances", "calculateMinTransfers", "renderExpensesView"):
            self.assertIn(fn, e_js)

    def test_padel_module_has_americano_logic(self):
        p_js = (ROOT / "padel.js").read_text(encoding="utf-8")
        for fn in ("generateBalancedRounds", "calculateStandings", "renderPadelView"):
            self.assertIn(fn, p_js)

    def test_gymkhana_module_has_groups_and_games(self):
        g_js = (ROOT / "gymkhana.js").read_text(encoding="utf-8")
        for fn in ("DEFAULT_GAMES", "createRandomGroups", "renderGymkhanaView"):
            self.assertIn(fn, g_js)

    def test_supabase_schema_and_sync_helper(self):
        sql = (ROOT / "supabase" / "schema.sql").read_text(encoding="utf-8")
        self.assertIn("room_state", sql)
        self.assertIn("supabase_realtime", sql)
        sync_js = (ROOT / "supabase-sync.js").read_text(encoding="utf-8")
        self.assertIn("getRoomCode", sync_js)
        self.assertIn("initializeRoomSync", sync_js)
        self.assertIn("postgres_changes", sync_js)
        self.assertIn("state_key", sql)
        self.assertIn("grant select, insert, update, delete on table public.room_state to anon", sql.lower())
        self.assertIn("saveSharedValue", sync_js)

    def test_shopping_list_and_suggestion_delete_are_wired(self):
        shopping = (ROOT / "shopping-list.js").read_text(encoding="utf-8")
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        for group in ("bbq", "cena", "bebida_dura", "bebida_blanda"):
            self.assertIn(group, shopping)
        self.assertIn("saveSharedValue", shopping)
        self.assertIn("type=\"checkbox\"", shopping)
        self.assertIn("delete-suggestion", app)
        self.assertIn("data-view=\"shopping\"", html)

    def test_netlify_config_is_generated_from_environment(self):
        script = (ROOT / "scripts" / "build-config.py").read_text(encoding="utf-8")
        self.assertIn("NEXT_PUBLIC_SUPABASE_URL", script)
        self.assertIn("NEXT_PUBLIC_SUPABASE_ANON_KEY", script)
        self.assertIn("scripts/build-config.py", (ROOT / "netlify.toml").read_text(encoding="utf-8"))
        self.assertIn('"dist"', (ROOT / "netlify.toml").read_text(encoding="utf-8"))

    def test_public_supabase_key_name_is_supported(self):
        script = (ROOT / "scripts" / "build-config.py").read_text(encoding="utf-8")
        sync_js = (ROOT / "supabase-sync.js").read_text(encoding="utf-8")
        self.assertIn("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", script)
        self.assertIn("SUPABASE_PUBLISHABLE_KEY", sync_js)
        self.assertIn("SUPABASE_ANON_KEY", sync_js)

    def test_room_link_selects_shared_room(self):
        sync_js = (ROOT / "supabase-sync.js").read_text(encoding="utf-8")
        self.assertIn("params.get('sala')", sync_js)
        self.assertIn("localStorage.setItem(STORAGE_ROOM_KEY, code)", sync_js)

    def test_index_has_sleep_counter(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("sleep-counter", html)
        p_js = (ROOT / "participants.js").read_text(encoding="utf-8")
        self.assertIn("ALBITA", p_js)
        self.assertIn("TETA", p_js)
        for cat in ("bbq", "picoteo", "cena", "alcohol", "cervezas_vino"):
            self.assertIn(cat, p_js)
        self.assertIn("padelLevel", p_js)

    def test_participant_delete_requires_confirmation_and_saves_shared_list(self):
        p_js = (ROOT / "participants.js").read_text(encoding="utf-8")
        self.assertIn('id="p-delete"', p_js)
        self.assertIn("window.confirm", p_js)
        self.assertIn("removeParticipant(list, person.id)", p_js)
        self.assertIn("saveParticipants(list)", p_js)


if __name__ == "__main__":
    unittest.main()
