#!/usr/bin/env python3
import http.server
import json
import os
import re
import socketserver
import urllib.parse

PORT = 8123
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
LEGACY_SAVE_PATH = os.path.join(ROOT_DIR, "savegame.json")
SAVES_DIR = os.path.join(ROOT_DIR, "saves")
ACCOUNTS_INDEX = os.path.join(SAVES_DIR, "accounts.json")
ACTIVE_FILE = os.path.join(SAVES_DIR, "active.txt")


def slugify(name: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "_", name.strip().lower()).strip("_")
    return cleaned or "guest"


def ensure_saves_setup():
    os.makedirs(SAVES_DIR, exist_ok=True)
    accounts = {}
    if os.path.exists(ACCOUNTS_INDEX):
        try:
            with open(ACCOUNTS_INDEX, "r", encoding="utf-8") as f:
                accounts = json.load(f)
        except Exception:
            accounts = {}

    # Migrate legacy savegame.json -> Nevantha
    nev_slug = "nevantha"
    nev_path = os.path.join(SAVES_DIR, f"{nev_slug}.json")
    if os.path.exists(LEGACY_SAVE_PATH) and not os.path.exists(nev_path):
        try:
            with open(LEGACY_SAVE_PATH, "r", encoding="utf-8") as f:
                legacy_data = json.load(f)
            with open(nev_path, "w", encoding="utf-8") as f:
                json.dump(legacy_data, f, indent=2)
        except Exception:
            pass

    if nev_slug not in accounts:
        accounts[nev_slug] = "Nevantha"
        with open(ACCOUNTS_INDEX, "w", encoding="utf-8") as f:
            json.dump(accounts, f, indent=2)

    if not os.path.exists(ACTIVE_FILE):
        with open(ACTIVE_FILE, "w", encoding="utf-8") as f:
            f.write("Nevantha")


def get_accounts_data():
    ensure_saves_setup()
    with open(ACCOUNTS_INDEX, "r", encoding="utf-8") as f:
        accounts = json.load(f)
    with open(ACTIVE_FILE, "r", encoding="utf-8") as f:
        active = f.read().strip() or "Nevantha"
    return active, accounts


def get_account_save_path(account_name: str) -> str:
    ensure_saves_setup()
    slug = slugify(account_name)
    return os.path.join(SAVES_DIR, f"{slug}.json")


class GameHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, code: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/accounts":
            active, accounts = get_accounts_data()
            self._send_json(200, {"active": active, "accounts": list(accounts.values())})
            return

        if parsed.path == "/api/save":
            qs = urllib.parse.parse_qs(parsed.query)
            active, _ = get_accounts_data()
            account = qs.get("account", [active])[0] or active
            save_path = get_account_save_path(account)
            if os.path.exists(save_path):
                with open(save_path, "r", encoding="utf-8") as f:
                    data = f.read()
            else:
                data = "{}"
            body = data.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"

        if parsed.path == "/api/save":
            qs = urllib.parse.parse_qs(parsed.query)
            active, accounts = get_accounts_data()
            account = qs.get("account", [active])[0] or active
            slug = slugify(account)
            try:
                data = json.loads(raw)
                if slug not in accounts:
                    accounts[slug] = account.strip()
                    with open(ACCOUNTS_INDEX, "w", encoding="utf-8") as f:
                        json.dump(accounts, f, indent=2)
                save_path = get_account_save_path(account)
                with open(save_path, "w", encoding="utf-8") as f:
                    json.dump(data, f, indent=2)
                self._send_json(200, {"ok": True, "account": accounts[slug]})
            except Exception as exc:
                self._send_json(400, {"error": str(exc)})
            return

        if parsed.path == "/api/accounts/switch":
            try:
                body = json.loads(raw)
                name = str(body.get("account", "")).strip()
                if not name:
                    self._send_json(400, {"error": "Account name required"})
                    return
                _, accounts = get_accounts_data()
                slug = slugify(name)
                if slug not in accounts:
                    accounts[slug] = name
                    with open(ACCOUNTS_INDEX, "w", encoding="utf-8") as f:
                        json.dump(accounts, f, indent=2)
                    # Create fresh isolated save for new player
                    save_path = get_account_save_path(name)
                    if not os.path.exists(save_path):
                        with open(save_path, "w", encoding="utf-8") as f:
                            json.dump({
                                "wallet": 100,
                                "ownedCars": ["starter_red"],
                                "carId": "starter_red",
                                "z": 0,
                                "fuel": 2000,
                            }, f, indent=2)
                display_name = accounts[slug]
                with open(ACTIVE_FILE, "w", encoding="utf-8") as f:
                    f.write(display_name)
                self._send_json(200, {"ok": True, "active": display_name, "accounts": list(accounts.values())})
            except Exception as exc:
                self._send_json(400, {"error": str(exc)})
            return

        self.send_response(404)
        self.end_headers()


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    ensure_saves_setup()
    with ReusableTCPServer(("", PORT), GameHandler) as httpd:
        print(f"Serving Cars Don't Crash 3D on http://localhost:{PORT} (accounts dir: {SAVES_DIR})")
        httpd.serve_forever()
