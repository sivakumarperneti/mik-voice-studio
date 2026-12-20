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
        sample_te = c.get("sample", "")
        sample_ti = c.get("sampleTinglish", "")
        assert "," in sample_te and any(p in sample_te for p in (".", "!", "?")), f"Missing proper punctuation in Te sample for {c['id']}: {sample_te}"
        assert "," in sample_ti and any(p in sample_ti for p in (".", "!", "?")), f"Missing proper punctuation in Ti sample for {c['id']}: {sample_ti}"

    required_mods = {"natural", "angry", "yelling", "smiling", "weeping", "whispering", "sad", "excited", "fearful", "commanding"}
    actual_mods = {m["id"] for m in mods}
    assert required_mods == actual_mods, f"Modulation mismatch: {actual_mods}"

    valid_gemini = {
        "Achernar", "Achird", "Algenib", "Algieba", "Alnilam", "Aoede", "Autonoe", "Callirrhoe",
        "Charon", "Despina", "Enceladus", "Erinome", "Fenrir", "Gacrux", "Iapetus", "Kore",
        "Laomedeia", "Leda", "Orus", "Puck", "Pulcherrima", "Rasalgethi", "Sadachbia", "Sadaltager",
        "Schedar", "Sulafat", "Umbriel", "Vindemiatrix", "Zephyr", "Zubenelgenubi",
    }
    valid_sarvam_v3 = {
        "shubh", "aditya", "rahul", "rohan", "amit", "dev", "ratan", "varun", "manan", "sumit",
        "kabir", "aayan", "ashutosh", "advait", "anand", "tarun", "sunny", "mani", "gokul", "vijay",
        "mohit", "rehan", "soham", "ritu", "priya", "neha", "pooja", "simran", "kavya", "ishita",
        "shreya", "roopa", "tanya", "shruti", "suhani", "kavitha", "rupali",
    }
    used_g, used_s = set(), set()
    for v in voices:
        h = v["providerHints"]
        assert h["gemini"] in valid_gemini, f"Invalid Gemini voice: {h['gemini']}"
        assert h["sarvam"] in valid_sarvam_v3, f"Invalid Sarvam v3 voice: {h['sarvam']}"
        assert h["sarvamModel"] == "bulbul:v3", f"Expected bulbul:v3 for {v['id']}"
        assert h["google"].startswith("te-IN-Chirp3-HD-"), f"Expected Chirp3-HD for {v['id']}"
        used_g.add(h["gemini"])
        used_s.add(h["sarvam"])
    print(f"[PASS] Manifest: {len(cats)} categories, {len(voices)} voices, {len(mods)} modulations ({len(voices)*len(mods)} presets)")
    print(f"[PASS] Verified real human neural casting: {len(used_g)} Gemini/Chirp3-HD voices, {len(used_s)} Sarvam Bulbul v3 speakers")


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

        fm = json.loads(urllib.request.urlopen(f"{base}/api/free-models", timeout=5).read())
        assert "capabilities" in fm and "edge-tts" in fm["installHints"]

        html = urllib.request.urlopen(f"{base}/", timeout=5).read().decode("utf-8")
        assert "MIK" in html and "voice studio" in html

        # Test Andhra Telugu context-aware vocative, breath pause & question lift
        poss = mik_server.normalize_telugu_flow("మా అమ్మ ఇంట్లో ఉంది", modulation_id="natural")
        call = mik_server.normalize_telugu_flow("అమ్మ ఇటు రా", modulation_id="natural")
        yell = mik_server.normalize_telugu_flow("అమ్మ ఇటు రా", modulation_id="yelling")
        assert "మా అమ్మ" in poss and call.startswith("అమ్మా,") and yell.startswith("అమ్మా..."), f"Bad Andhra phonetics: {poss} | {call} | {yell}"
        print(f"[PASS] REST API & Andhra phonetics live checks passed on port {port}")
    finally:
        httpd.shutdown()
        httpd.server_close()


def test_telugu_engine() -> None:
    out = subprocess.run(
        [
            "node", "-e",
            """
            const L = require('./js/telugu-lexicon.js');
            const stats = L.analyzeTeluguScript('అమ్మా ఈరోజు నేను స్కూల్‌కి వెళ్లాను');
            if (stats.purity !== 100 || stats.aksharas < 10 || stats.ottulu < 2) {
              throw new Error('Bad Telugu analysis: ' + JSON.stringify(stats));
            }
            const conv = L.prepareTeluguSpeech('emme ee roj nen shool kai vellaan');
            if (!conv.includes('అమ్మా') || !conv.includes('స్కూల్') || !conv.includes('వెళ్లాను')) {
              throw new Error('Bad Tenglish conversion: ' + conv);
            }
            // Context-aware vocative vs possessive check!
            const poss = L.applyAndhraPhonetics('మా అమ్మ ఇంట్లో ఉంది', { modulationId: 'natural' });
            const call = L.applyAndhraPhonetics('అమ్మ ఇటు రా', { modulationId: 'natural' });
            const yell = L.applyAndhraPhonetics('అమ్మ ఇటు రా', { modulationId: 'yelling' });
            if (!poss.text.includes('మా అమ్మ') || !call.text.startsWith('అమ్మా,') || !yell.text.startsWith('అమ్మా...')) {
              throw new Error('Bad vocative context: ' + JSON.stringify({ poss, call, yell }));
            }
            const q = L.applyAndhraPhonetics('నమస్కారం అందరూ బాగున్నారా', { modulationId: 'natural' });
            if (!q.text.includes('నమస్కారం,') || !q.text.endsWith('?')) {
              throw new Error('Bad breath/question rule: ' + JSON.stringify(q));
            }
            const nums = L.normalizeNumbersToTelugu('₹500 6:30 25');
            if (!nums.includes('ఐదు వందల రూపాయలు') || !nums.includes('ఆరున్నరకు') || !nums.includes('ఇరవై ఐదు')) {
              throw new Error('Bad number conversion: ' + nums);
            }
            if (L.LITERATURE_LIBRARY.length < 8) {
              throw new Error('Literature library too small');
            }
            console.log('JS Telugu engine ok:', JSON.stringify({ conv, nums, purity: stats.purity, lit: L.LITERATURE_LIBRARY.length }));
            """
        ],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
    )
    assert out.returncode == 0, f"Telugu engine test failed: {out.stderr} {out.stdout}"
    print(f"[PASS] {out.stdout.strip()}")

    import server as mik_server
    py_conv = mik_server.normalize_telugu_flow("emme ee roj nen shool kai vellaan ₹500")
    assert "అమ్మా" in py_conv and "స్కూల్" in py_conv and "ఐదు వందల రూపాయలు" in py_conv, f"Bad Python Telugu norm: {py_conv}"
    chunks = mik_server.chunk_telugu_text("అమ్మా " * 60, max_len=165)
    assert len(chunks) >= 2 and all(len(c) <= 165 for c in chunks)
    print(f"[PASS] Python Telugu normalization & chunking ok ({len(chunks)} chunks)")


def test_deb() -> None:
    deb = ROOT / "dist" / "mik-voice-studio_2.2.0_all.deb"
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
    test_telugu_engine()
    test_rest_api()
    test_deb()
    print("\nALL MIK VOICE STUDIO CHECKS PASSED.")
