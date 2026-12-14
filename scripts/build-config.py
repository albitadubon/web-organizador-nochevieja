"""Create the browser config from Netlify environment variables or local .env."""
import json
import os
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent.parent
PUBLISH_FILES = (
    "index.html", "app.js", "participants.js", "expenses.js", "padel.js",
    "gymkhana.js", "shopping-list.js", "supabase-sync.js",
)


def read_env_file(path):
    values = {}
    if not path.exists():
        return values
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip().strip("\"'")
    return values


def main():
    env_file = read_env_file(ROOT / ".env")
    config = {
        "SUPABASE_URL": os.environ.get("NEXT_PUBLIC_SUPABASE_URL") or env_file.get("NEXT_PUBLIC_SUPABASE_URL", ""),
        "SUPABASE_PUBLISHABLE_KEY": (
            os.environ.get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
            or env_file.get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "")
            or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
            or env_file.get("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")
        ),
    }
    if bool(config["SUPABASE_URL"]) != bool(config["SUPABASE_PUBLISHABLE_KEY"]):
        raise SystemExit("Configura la URL y la clave publishable de Supabase.")
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    for filename in PUBLISH_FILES:
        shutil.copy2(ROOT / filename, dist / filename)
    (dist / "config.js").write_text(
        "window.__ENV__ = " + json.dumps(config, ensure_ascii=True) + ";\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
