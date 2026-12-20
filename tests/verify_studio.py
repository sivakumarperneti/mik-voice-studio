#!/usr/bin/env python3
"""
Verification suite for MIK voice studio.
Validates voice counts (>=5 per category), 10 modulations, JS/Python syntax,
REST API endpoints, and Debian package structure.
"""

import json
import py_compile
import subprocess
import sys
import threading
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "linux"))


def test_manifest() -> None:
    manifest = json.loads((ROOT / "assets" / "voices.json").read_text(encoding="utf-8"))
    cats = manifest["categories"]
    voices = manifest["voices"]
    mods = manifest["modulations"]

    required_main = {
        "bujji", "kodalu", "koduku", "amma", "nanna", "tea_stall_babai",
        "sarpanch", "divya_teacher", "chanti", "pakkinti_aunty",
        "student_female_16", "school_watchman", "school_aaya",
    }
    actual_main = {c["id"] for c in cats if c.get("groupTier") == "main"}
    assert required_main == actual_main, f"Main village cast mismatch: {actual_main}"
    assert len(cats) == 19, f"Expected 19 categories, got {len(cats)}"
    assert len(mods) == 10, f"Expected 10 modulations, got {len(mods)}"
    assert len(voices) == len(cats) * 5, f"Expected {len(cats)*5} voices, got {len(voices)}"

    ids = [v["id"] for v in voices]
    assert len(ids) == len(set(ids)), "Duplicate voice IDs detected!"

    for c in cats:
        cv = [v for v in voices if v["categoryId"] == c["id"]]
        assert len(cv) >= 5, f"Category {c['id']} has only {len(cv)} voices (need >=5)"

    required_mods = {"natural", "angry", "yelling", "smiling", "weeping", "whispering", "sad", "excited", "fearful", "commanding"}
    actual_mods = {m["id"] for m in mods}
    assert required_mods == actual_mods, f"Modulation mismatch: {actual_mods}"
    print(f"[PASS] Manifest: {len(cats)} categories, {len(voices)} voices, {len(mods)} modulations ({len(voices)*len(mods)} presets)")


def test_syntax() -> None:
    for py_file in [ROOT / "linux" / "server.py", ROOT / "linux" / "desktop_app.py"]:
        py_compile.compile(str(py_file), doraise=True)
    print("[PASS] Python syntax valid")

    for js_file in sorted((ROOT / "js").glob("*.js")):
        res = subprocess.run(["node", "--check", str(js_file)], capture_output=True, text=True)
        assert res.returncode == 0, f"JS syntax error in {js_file.name}: {res.stderr}"
    print("[PASS] JavaScript syntax valid (all 5 modules)")


def test_rest_api() -> None:
    import server as mik_server

    httpd, port = mik_server.run_server("127.0.0.1", 18787)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    time.sleep(0.15)
    try:
        base = f"http://127.0.0.1:{port}"
        health = json.loads(urllib.request.urlopen(f"{base}/api/health", timeout=5).read())
        assert health["status"] == "ok" and health["counts"]["voices"] == 95
        assert health["counts"]["mainVillageCategories"] == 13

        voices_bujji = json.loads(urllib.request.urlopen(f"{base}/api/voices?category=bujji", timeout=5).read())
        assert voices_bujji["count"] == 5

        mods = json.loads(urllib.request.urlopen(f"{base}/api/modulations", timeout=5).read())
        assert mods["count"] == 10

        html = urllib.request.urlopen(f"{base}/", timeout=5).read().decode("utf-8")
        assert "MIK" in html and "voice studio" in html

        # Test Telugu normalization helper
        norm = mik_server.normalize_telugu_flow("అమ్మా... ఇటు రండి, త్వరగా!", flow_mode=True, pause_ms=40)
        assert "..." not in norm and "," not in norm
        print(f"[PASS] REST API live checks passed on port {port}")
    finally:
        httpd.shutdown()
        httpd.server_close()


def test_deb() -> None:
    deb = ROOT / "dist" / "mik-voice-studio_1.1.0_all.deb"
    assert deb.exists() and deb.stat().st_size > 10000, f"Missing or tiny .deb: {deb}"
    info = subprocess.run(["dpkg-deb", "--info", str(deb)], capture_output=True, text=True)
    assert info.returncode == 0 and "Package: mik-voice-studio" in info.stdout
    contents = subprocess.run(["dpkg-deb", "--contents", str(deb)], capture_output=True, text=True)
    assert "usr/bin/mik-voice-studio" in contents.stdout
    assert "usr/share/applications/mik-voice-studio.desktop" in contents.stdout
    assert "usr/share/mik-voice-studio/assets/voices.json" in contents.stdout
    print(f"[PASS] Debian installer valid: {deb.name} ({deb.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    test_manifest()
    test_syntax()
    test_rest_api()
    test_deb()
    print("\nALL MIK VOICE STUDIO CHECKS PASSED.")
