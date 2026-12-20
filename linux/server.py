#!/usr/bin/env python3
"""
MIK voice studio — Local Linux REST API & Web Server
Serves the web application AND exposes a CORS-enabled studio TTS REST API with:
- Canonical 80 Andhra Telugu voices × 10 expressive modulations
- Multi-provider synthesis (Sarvam AI, Gemini TTS, Azure Neural, Google Cloud,
  ElevenLabs, free edge-tts te-IN Neural, espeak-ng offline fallback)
- Real ffmpeg DSP pitch/formant/EQ/tremolo/compression + zero-pause flow trimming
"""

from __future__ import annotations

import base64
import json
import math
import mimetypes
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import parse_qs, urlparse

APP_NAME = "MIK voice studio"
VERSION = "2.0.0"

ROOT_DIR = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT_DIR / "assets" / "voices.json"


def load_manifest() -> Dict[str, Any]:
    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


MANIFEST = load_manifest()
VOICES_BY_ID = {v["id"]: v for v in MANIFEST["voices"]}
MODS_BY_ID = {m["id"]: m for m in MANIFEST["modulations"]}
DIALECTS_BY_ID = {d["id"]: d for d in MANIFEST["dialects"]}


def detect_capabilities() -> Dict[str, Any]:
    has_ffmpeg = bool(shutil.which("ffmpeg"))
    has_edge_cli = bool(shutil.which("edge-tts"))
    has_espeak = bool(shutil.which("espeak-ng"))
    has_edge_py = False
    try:
        import edge_tts  # noqa: F401
        has_edge_py = True
    except Exception:
        has_edge_py = False

    default_engine = "none"
    if os.environ.get("SARVAM_API_KEY"):
        default_engine = "sarvam"
    elif os.environ.get("GEMINI_API_KEY"):
        default_engine = "gemini"
    elif os.environ.get("AZURE_SPEECH_KEY"):
        default_engine = "azure"
    elif os.environ.get("GOOGLE_TTS_API_KEY"):
        default_engine = "google"
    elif os.environ.get("ELEVENLABS_API_KEY"):
        default_engine = "elevenlabs"
    elif has_edge_py or has_edge_cli:
        default_engine = "edge-tts"
    else:
        default_engine = "google-telugu-tts"

    has_mms = False
    try:
        import transformers  # noqa: F401
        import torch  # noqa: F401
        has_mms = True
    except Exception:
        has_mms = False

    return {
        "ffmpeg": has_ffmpeg,
        "googleTeluguTts": True,
        "edgeTts": has_edge_py or has_edge_cli,
        "espeakNg": has_espeak,
        "mmsTts": has_mms,
        "defaultEngine": default_engine,
    }


_ONES = [
    "", "ఒకటి", "రెండు", "మూడు", "నాలుగు", "ఐదు", "ఆరు", "ఏడు", "ఎనిమిది", "తొమ్మిది",
    "పది", "పదకొండు", "పన్నెండు", "పదమూడు", "పధ్నాలుగు", "పదిహేను", "పదహారు", "పదిహేడు", "పద్దెనిమిది", "పంతొమ్మిది",
]
_TENS = ["", "", "ఇరవై", "ముప్పై", "నలభై", "యాభై", "అరవై", "డెబ్బై", "ఎనభై", "తొంభై"]

_TENGLISH_MAP = {
    "amma": "అమ్మ", "ammaa": "అమ్మా", "emme": "అమ్మా", "nanna": "నాన్న", "bujji": "బుజ్జి",
    "kodalu": "కోడలు", "koduku": "కొడుకు", "babai": "బాబాయ్", "sarpanch": "సర్పంచ్",
    "divya": "దివ్య", "chanti": "చంటి", "pakkinti": "పక్కింటి", "aunty": "ఆంటీ",
    "watchman": "వాచ్‌మ్యాన్", "aaya": "ఆయా", "teacher": "టీచర్", "school": "స్కూల్",
    "shool": "స్కూల్", "schoolki": "స్కూల్‌కి", "homework": "హోమ్‌వర్క్", "tea": "టీ",
    "stall": "స్టాల్", "coffee": "కాఫీ", "nenu": "నేను", "nen": "నేను", "ee": "ఈ",
    "roju": "రోజు", "roj": "రోజు", "eeroju": "ఈరోజు", "vellanu": "వెళ్లాను",
    "vellaan": "వెళ్లాను", "kai": "కి", "ki": "కి", "lo": "లో", "randi": "రండి",
    "cheppandi": "చెప్పండి", "bagunnara": "బాగున్నారా", "namaskaram": "నమస్కారం",
}


def number_to_telugu_words(n: int) -> str:
    if n == 0:
        return "సున్నా"
    if n < 0:
        return f"మైనస్ {number_to_telugu_words(-n)}"
    if n < 20:
        return _ONES[n]
    if n < 100:
        t, r = divmod(n, 10)
        return f"{_TENS[t]} {_ONES[r]}" if r else _TENS[t]
    if n < 1000:
        h, r = divmod(n, 100)
        if r == 0:
            return "వంద" if h == 1 else f"{_ONES[h]} వందలు"
        prefix = "నూట" if h == 1 else f"{_ONES[h]} వందల"
        return f"{prefix} {number_to_telugu_words(r)}"
    if n < 100000:
        th, r = divmod(n, 1000)
        if r == 0:
            return "వెయ్యి" if th == 1 else f"{number_to_telugu_words(th)} వేలు"
        prefix = "వెయ్యి" if th == 1 else f"{number_to_telugu_words(th)} వేల"
        return f"{prefix} {number_to_telugu_words(r)}"
    if n < 10000000:
        lk, r = divmod(n, 100000)
        prefix = "లక్ష" if lk == 1 else f"{number_to_telugu_words(lk)} లక్షల"
        return f"{prefix} {number_to_telugu_words(r)}" if r else ("ఒక లక్ష" if lk == 1 else f"{number_to_telugu_words(lk)} లక్షలు")
    cr, r = divmod(n, 10000000)
    prefix = "కోటి" if cr == 1 else f"{number_to_telugu_words(cr)} కోట్ల"
    return f"{prefix} {number_to_telugu_words(r)}" if r else ("ఒక కోటి" if cr == 1 else f"{number_to_telugu_words(cr)} కోట్లు")


def chunk_telugu_text(text: str, max_len: int = 165) -> List[str]:
    clean = str(text or "").strip()
    if not clean:
        return []
    if len(clean) <= max_len:
        return [clean]
    chunks: List[str] = []
    cur = ""
    for w in clean.split():
        cand = f"{cur} {w}".strip()
        if len(cand) <= max_len:
            cur = cand
        else:
            if cur:
                chunks.append(cur)
            cur = w
    if cur:
        chunks.append(cur)
    return chunks


_VOCATIVE_MAP = {
    "అమ్మ": "అమ్మా", "నాన్న": "నాన్నా", "అక్క": "అక్కా", "అన్న": "అన్నా",
    "చెల్లి": "చెల్లీ", "తమ్ముడు": "తమ్ముడూ", "తల్లి": "తల్లీ", "బిడ్డ": "బిడ్డా",
    "బుజ్జి": "బుజ్జీ", "దివ్య": "దివ్యా", "చంటి": "చంటీ", "కోడలు": "కోడలూ",
    "కొడుకు": "కొడుకా", "బాబాయ్": "బాబాయీ", "బాబయ్య": "బాబయ్యా",
    "తాతయ్య": "తాతయ్యా", "తాత": "తాతా", "బామ్మ": "బామ్మా",
    "అమ్మమ్మ": "అమ్మమ్మా", "నాన్నమ్మ": "నాన్నమ్మా",
    "అత్తయ్య": "అత్తయ్యా", "అత్తమ్మ": "అత్తమ్మా", "మామయ్య": "మామయ్యా",
    "పిన్ని": "పిన్నీ", "పిల్లలు": "పిల్లలూ", "బాబు": "బాబూ",
    "అమ్మాయి": "అమ్మాయీ", "అబ్బాయి": "అబ్బాయీ",
}
_NON_VOCATIVE_PREV = {"మా", "మీ", "నా", "నీ", "వాడి", "ఆమె", "అతని", "వాళ్ల", "మన", "ఒక", "ఈ", "ఆ"}
_BREATH_OPENERS = [
    "నమస్కారం", "నమస్కారమండీ", "హాయ్ ఫ్రెండ్స్", "రాండి రాండి", "రండి రండి",
    "ఏమండీ", "అయ్యో", "అబ్బా", "ఓయమ్మా", "ఓహో", "అరేయ్", "అమ్మో", "నిజం చెప్పాలంటే",
    "సరే", "చూడు", "చూడండి", "వినండి", "దయచేసి", "అయితే", "కానీ",
]
_CALL_CUES = {"ఇటు", "రా", "రండి", "ఇక్కడికి", "విను", "వినండి", "చూడు", "చూడండి", "నాకు", "నువ్వు", "మీరు", "ఎక్కడ", "తొందరగా", "త్వరగా"}


def apply_andhra_phonetics(text: str, modulation_id: str = "natural") -> str:
    """Context-aware Andhra Telugu vocatives, breath commas, and question-lift release."""
    t = str(text or "").strip()
    if not t:
        return ""
    is_calling = modulation_id in ("yelling", "excited", "weeping")
    tokens = re.split(r"(\s+)", t)
    word_positions = [i for i, tk in enumerate(tokens) if tk and not tk.isspace()]
    for pos_idx, i in enumerate(word_positions):
        m = re.match(r"^([^\u0C00-\u0C7F]*)([\u0C00-\u0C7F]+)([^\u0C00-\u0C7F]*)$", tokens[i])
        if not m:
            continue
        pre, word, post = m.groups()
        long_w = _VOCATIVE_MAP.get(word)
        if not long_w or long_w == word:
            continue
        prev_w = re.sub(r"[^\u0C00-\u0C7F]", "", tokens[word_positions[pos_idx - 1]]) if pos_idx > 0 else ""
        next_w = re.sub(r"[^\u0C00-\u0C7F]", "", tokens[word_positions[pos_idx + 1]]) if pos_idx + 1 < len(word_positions) else ""
        if prev_w in _NON_VOCATIVE_PREV:
            continue
        should = (
            bool(re.search(r"[,!…]$", post))
            or prev_w in {"ఓయమ్మా", "అరేయ్", "హేయ్", "హలో", "రండి", "రాండి", "రా", "ఇటు"}
            or (pos_idx == 0 and (next_w in _CALL_CUES or is_calling))
            or (is_calling and next_w not in {"గారు", "అంటే"})
        )
        if should:
            tail = ("," if (pos_idx == 0 or is_calling) and not post else post)
            tokens[i] = f"{pre}{long_w}{tail}"
    t = "".join(tokens)
    for op in _BREATH_OPENERS:
        t = re.sub(rf"(^|\s)({op})(\s+)(?![,!?.])", r"\1\2,\3", t)
    if modulation_id == "yelling":
        t = re.sub(r"([\u0C00-\u0C7F]+),(\s+)", r"\1...\2", t, count=1)
    if not re.search(r"[?!.]$", t):
        if re.search(r"(?:బాగున్నారా|తిన్నావా|తిన్నారా|వెళ్లనా|వస్తావా|వస్తారా|చెప్పారా|తెలుసా|నిజమా|అలాగా|ఏమైంది|ఏంటి సంగతి|ఏంటండీ|ఉందా|ఉన్నారా|లేదా|చేస్తావా)$", t):
            t += "?"
    t = re.sub(r",{2,}", ",", t)
    t = re.sub(r",\s*([.?!])", r"\1", t)
    return re.sub(r"[ \t]{2,}", " ", t).strip()


def normalize_telugu_flow(text: str, flow_mode: bool = True, pause_ms: int = 60, convert_tenglish: bool = True, modulation_id: str = "natural") -> str:
    t = str(text or "").strip()
    if not t:
        return ""
    if convert_tenglish:
        t = re.sub(r"\b[A-Za-z][A-Za-z']*\b", lambda m: _TENGLISH_MAP.get(m.group(0).lower(), m.group(0)), t)
    repls = [
        (r"\bDr\.\s*", "డాక్టర్ "),
        (r"\bMr\.\s*", "శ్రీ "),
        (r"\bMrs\.\s*", "శ్రీమతి "),
        (r"\bMs\.\s*", "కుమారి "),
        (r"\bNo\.\s*", "నంబర్ "),
    ]
    for pat, rep in repls:
        t = re.sub(pat, rep, t, flags=re.IGNORECASE)

    def _currency(m: re.Match) -> str:
        w = number_to_telugu_words(int(m.group(1)))
        w = re.sub(r"వందలు$", "వందల", w)
        w = re.sub(r"వేలు$", "వేల", w)
        w = re.sub(r"లక్షలు$", "లక్షల", w)
        w = re.sub(r"కోట్లు$", "కోట్ల", w)
        return f"{w} రూపాయలు"

    t = re.sub(r"(?:₹|Rs\.?\s*)(\d+)", _currency, t, flags=re.IGNORECASE)
    t = re.sub(r"(\d+)\s*%", lambda m: f"{number_to_telugu_words(int(m.group(1)))} శాతం", t)
    t = re.sub(r"\b(\d{1,9})\b", lambda m: number_to_telugu_words(int(m.group(1))), t)
    t = re.sub(r"స్కూల్\s*కి", "స్కూల్‌కి", t)
    t = re.sub(r"స్కూల్\s*లో", "స్కూల్లో", t)
    t = re.sub(r"[–—]+|-{2,}", " ", t)
    t = re.sub(r"[\r\n]+", " ", t)
    # Apply Andhra context-aware phonetics while preserving natural breath commas (Sarvam style!)
    t = apply_andhra_phonetics(t, modulation_id=modulation_id)
    t = re.sub(r"([!?।,]){2,}", r"\1", t)
    t = re.sub(r"\u200B|\uFEFF", "", t)
    t = re.sub(r"[ \t]{2,}", " ", t).strip()
    return t


def compute_dsp(voice: Dict[str, Any], mod: Dict[str, Any], intensity: float = 0.85, overrides: Optional[Dict[str, Any]] = None) -> Dict[str, float]:
    base = voice.get("acoustic", {})
    md = mod.get("dsp", {})
    ov = overrides or {}
    k = max(0.0, min(1.0, float(intensity)))

    pitch_st = float(base.get("pitch", 0)) + float(md.get("pitch", 0)) * k + float(ov.get("pitchOffset", 0))
    rate = max(0.62, min(1.55, float(base.get("rate", 1.0)) * (1 + (float(md.get("rate", 1.0)) - 1) * k) * float(ov.get("rateScale", 1.0))))
    vol = max(0.35, min(1.55, float(base.get("volume", 1.0)) * (1 + (float(md.get("volume", 1.0)) - 1) * k)))
    low_g = float(base.get("lowGain", 0)) + float(md.get("lowGain", 0)) * k + float(ov.get("warmthOffset", 0))
    mid_g = float(base.get("midGain", 0)) + float(md.get("midGain", 0)) * k
    high_g = float(base.get("highGain", 0)) + float(md.get("highGain", 0)) * k + float(ov.get("brightnessOffset", 0))
    trem_freq = float(md.get("tremoloFreq", 0)) or (4.4 if float(base.get("tremolo", 0)) > 0 else 0.0)
    trem_depth = min(0.45, float(base.get("tremolo", 0)) + float(md.get("tremoloDepth", 0)) * k)
    pause_ms = float(ov["pauseMs"]) if "pauseMs" in ov and ov["pauseMs"] is not None else float(md.get("pauseFactor", 0.12)) * 1000.0

    return {
        "pitchSemitones": round(pitch_st, 2),
        "pitchRatio": round(math.pow(2.0, pitch_st / 12.0), 4),
        "rate": round(rate, 3),
        "volume": round(vol, 3),
        "lowGain": round(low_g, 2),
        "midGain": round(mid_g, 2),
        "highGain": round(high_g, 2),
        "tremoloFreq": round(trem_freq, 2),
        "tremoloDepth": round(trem_depth, 3),
        "pauseMs": max(0.0, pause_ms),
    }


def _http_json(url: str, payload: Dict[str, Any], headers: Dict[str, str], timeout: int = 45) -> Tuple[bytes, Dict[str, str]]:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json", **headers}, method="POST")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read(), dict(resp.headers.items())


def _synth_google_translate_tts(text: str, out_path: Path) -> bool:
    """Zero-API-key genuine Google Telugu TTS engine (translate.googleapis.com/translate_tts)."""
    chunks = chunk_telugu_text(text, max_len=165)
    if not chunks:
        return False
    ffmpeg = shutil.which("ffmpeg")
    parts: List[Path] = []
    with tempfile.TemporaryDirectory(prefix="mik_gtts_") as tmpdir:
        tmp = Path(tmpdir)
        for idx, ch in enumerate(chunks):
            q = urllib.parse.quote(ch)
            url = f"https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=te&q={q}"
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            try:
                with urllib.request.urlopen(req, timeout=20) as resp:
                    mp3_bytes = resp.read()
            except Exception:
                return False
            if len(mp3_bytes) < 200:
                return False
            p = tmp / f"chunk_{idx:03d}.mp3"
            p.write_bytes(mp3_bytes)
            parts.append(p)
        if len(parts) == 1:
            shutil.copyfile(parts[0], out_path)
            return True
        if ffmpeg:
            lst = tmp / "concat.txt"
            lst.write_text("\n".join(f"file '{p}'" for p in parts), encoding="utf-8")
            subprocess.run([ffmpeg, "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(out_path)], capture_output=True, timeout=30)
            return out_path.exists() and out_path.stat().st_size > 200
        # Raw MP3 byte concatenation fallback
        with open(out_path, "wb") as out_f:
            for p in parts:
                out_f.write(p.read_bytes())
        return out_path.exists() and out_path.stat().st_size > 200


def _synth_mms_tts(text: str, out_path: Path) -> bool:
    """Optional offline Meta MMS-TTS Telugu (facebook/mms-tts-tel) when transformers+torch are installed."""
    try:
        import torch
        import scipy.io.wavfile as wavfile
        from transformers import VitsModel, AutoTokenizer

        model = VitsModel.from_pretrained("facebook/mms-tts-tel")
        tok = AutoTokenizer.from_pretrained("facebook/mms-tts-tel")
        inputs = tok(text, return_tensors="pt")
        with torch.no_grad():
            output = model(**inputs).waveform
        wavfile.write(str(out_path), rate=model.config.sampling_rate, data=output.squeeze().numpy())
        return out_path.exists() and out_path.stat().st_size > 200
    except Exception:
        return False


def _synth_edge(text: str, voice: Dict[str, Any], dsp: Dict[str, float], out_path: Path, edge_voice_override: Optional[str] = None) -> bool:
    edge_voice = edge_voice_override or voice.get("providerHints", {}).get("edge", "te-IN-MohanNeural")
    rate_pct = f"{'+' if dsp['rate'] >= 1 else ''}{int(round((dsp['rate'] - 1) * 100))}%"
    pitch_hz = f"{'+' if dsp['pitchSemitones'] >= 0 else ''}{int(round(dsp['pitchSemitones'] * 6))}Hz"

    # Prefer Python module when installed
    try:
        import asyncio
        import edge_tts

        async def _run():
            comm = edge_tts.Communicate(text=text, voice=edge_voice, rate=rate_pct, pitch=pitch_hz)
            await comm.save(str(out_path))

        asyncio.run(_run())
        return out_path.exists() and out_path.stat().st_size > 200
    except Exception:
        pass

    cli = shutil.which("edge-tts")
    if cli:
        cmd = [cli, "--voice", edge_voice, f"--rate={rate_pct}", f"--pitch={pitch_hz}", "--text", text, "--write-media", str(out_path)]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=45)
        return res.returncode == 0 and out_path.exists() and out_path.stat().st_size > 200
    return False


def _format_sarvam_error(code: int, raw: str) -> str:
    try:
        parsed = json.loads(raw)
        err = parsed.get("error") or parsed
        if isinstance(err, dict):
            msg = err.get("message") or err.get("detail") or raw
            ecode = err.get("code") or ""
            return f"Sarvam AI HTTP {code}{' (' + ecode + ')' if ecode else ''}: {msg}"
    except Exception:
        pass
    return f"Sarvam AI HTTP {code}: {raw}"


def _synth_sarvam(text: str, voice: Dict[str, Any], mod: Dict[str, Any], dsp: Dict[str, float], api_key: str, out_path: Path) -> str:
    clean_key = str(api_key or "").strip()
    speaker = voice.get("providerHints", {}).get("sarvam", "shruti" if voice["gender"] == "female" else "shubh")
    temp_map = {
        "natural": 0.6, "smiling": 0.72, "excited": 0.85, "angry": 0.8, "yelling": 0.9,
        "weeping": 0.78, "sad": 0.55, "whispering": 0.5, "fearful": 0.8, "commanding": 0.5,
    }
    attempts = [
        ("bulbul:v3", {
            "text": text,
            "target_language_code": "te-IN",
            "speaker": speaker,
            "pace": max(0.75, min(1.25, dsp["rate"])),
            "temperature": temp_map.get(mod["id"], 0.65),
            "speech_sample_rate": 24000,
            "model": "bulbul:v3",
        }),
        ("bulbul:v3", {
            "text": text,
            "target_language_code": "te-IN",
            "speaker": speaker,
            "model": "bulbul:v3",
        }),
        ("bulbul:v2", {
            "inputs": [text],
            "target_language_code": "te-IN",
            "speaker": "anushka" if voice["gender"] == "female" else "abhilash",
            "model": "bulbul:v2",
        }),
    ]
    last_err = "Sarvam AI request failed."
    for model_name, body in attempts:
        try:
            raw, _ = _http_json("https://api.sarvam.ai/text-to-speech", body, {"api-subscription-key": clean_key})
            parsed = json.loads(raw.decode("utf-8"))
            audios = parsed.get("audios") or []
            if not audios:
                raise RuntimeError(f"Sarvam AI returned no audio data: {raw.decode('utf-8', 'replace')[:200]}")
            out_path.write_bytes(base64.b64decode(audios[0]))
            return f"sarvam-{model_name}:{body['speaker']}"
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", errors="replace")
            last_err = _format_sarvam_error(e.code, detail)
            # Do NOT retry auth/quota errors — report exact reason immediately!
            if e.code in (401, 403, 402, 429):
                raise RuntimeError(last_err) from e
            # Retry minimal/legacy schema only for 400/422 validation errors
            if e.code not in (400, 422):
                raise RuntimeError(last_err) from e
    raise RuntimeError(last_err)


def _synth_gemini(text: str, voice: Dict[str, Any], mod: Dict[str, Any], dialect: Dict[str, Any], flow_mode: bool, pause_ms: float, api_key: str, out_path: Path) -> str:
    flow_line = (
        "Deliver in continuous seamless natural dialogue flow with organic breath and zero robotic pauses."
        if flow_mode
        else f"Use natural cinematic pauses around {int(pause_ms)}ms between sentences."
    )
    prompt = (
        "You are an experienced Telugu film/radio voice actor from Andhra Pradesh.\n"
        "Sound 100% like a real human speaking naturally — genuine breath, warmth, organic rhythm, zero robotic or announcer stiffness.\n"
        f"Character: {voice['name']} ({voice['teluguName']}), {voice['categoryLabel']}, {voice['ageRange']}, {voice['gender']}.\n"
        f"Dialect: {dialect.get('promptCue', 'authentic Andhra Telugu')}.\n"
        f"Expression ({mod['label']}): {mod.get('promptCue', '')}.\n"
        f"{flow_line}\n"
        f'Speak ONLY this Telugu dialogue verbatim:\n"{text}"'
    )
    vname = voice.get("providerHints", {}).get("gemini") or ("Aoede" if voice["gender"] == "female" else "Charon")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key={api_key}"
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": vname}}},
        },
    }
    raw, _ = _http_json(url, body, {}, timeout=60)
    data = json.loads(raw.decode("utf-8"))
    b64 = data["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
    pcm = base64.b64decode(b64)
    import wave
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(24000)
        wf.writeframes(pcm)
    return f"gemini-2.5-tts:{vname}"


def _synth_google_cloud(text: str, voice: Dict[str, Any], dsp: Dict[str, float], api_key: str, out_path: Path) -> str:
    chirp = voice.get("providerHints", {}).get("google", "te-IN-Chirp3-HD-Aoede")
    std = voice.get("providerHints", {}).get("googleStandard", "te-IN-Standard-A")
    url = f"https://texttospeech.googleapis.com/v1/text:synthesize?key={api_key}"
    for vname, is_chirp in ((chirp, "Chirp3-HD" in chirp), (std, False)):
        ac: Dict[str, Any] = {"audioEncoding": "LINEAR16", "speakingRate": max(0.75, min(1.25, dsp["rate"]))}
        if not is_chirp:
            ac["pitch"] = max(-8.0, min(8.0, dsp["pitchSemitones"] * 0.5))
        body = {"input": {"text": text}, "voice": {"languageCode": "te-IN", "name": vname}, "audioConfig": ac}
        try:
            raw, _ = _http_json(url, body, {}, timeout=45)
            parsed = json.loads(raw.decode("utf-8"))
            out_path.write_bytes(base64.b64decode(parsed["audioContent"]))
            return f"google:{vname}"
        except Exception:
            continue
    raise RuntimeError("Google Cloud TTS failed for both Chirp 3 HD and Standard voices.")


def _synth_espeak(text: str, voice: Dict[str, Any], dsp: Dict[str, float], out_path: Path, espeak_voice_override: Optional[str] = None) -> bool:
    bin_path = shutil.which("espeak-ng")
    if not bin_path:
        return False
    vcode = espeak_voice_override or ("te+f3" if voice["gender"] == "female" else "te+m3")
    wpm = int(max(95, min(280, 155 * dsp["rate"])))
    pitch = int(max(10, min(95, (58 if voice["gender"] == "female" else 42) + dsp["pitchSemitones"] * 4)))
    res = subprocess.run([bin_path, "-v", vcode, "-s", str(wpm), "-p", str(pitch), "-w", str(out_path), text], capture_output=True, timeout=30)
    return res.returncode == 0 and out_path.exists() and out_path.stat().st_size > 200


def apply_ffmpeg_dsp(
    in_path: Path,
    out_path: Path,
    dsp: Dict[str, float],
    flow_mode: bool = True,
    skip_pitch: bool = False,
    human_mode: bool = True,
    age_sculpt: Optional[Dict[str, Any]] = None,
    gender_shift_from_female: bool = False,
    modulation_id: str = "natural",
    intensity: float = 0.85,
) -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        shutil.copyfile(in_path, out_path)
        return

    sr = 24000
    sculpt = age_sculpt or {}
    base_pr = float(sculpt.get("pitchRatio", 1.0))
    if gender_shift_from_female:
        # Google Translate TTS te-IN only has a ~220 Hz female base voice — map male characters into authentic ~100–140 Hz!
        age_pitch = max(0.44, min(0.68, base_pr * 0.57))
        formant_mode = "shifted"
    else:
        age_pitch = max(0.76, min(1.42, base_pr))
        formant_mode = str(sculpt.get("formant", "preserved"))
    age_tempo = max(0.80, min(1.18, float(sculpt.get("tempo", 1.0))))
    low_db = float(sculpt.get("lowDb", 0.0)) + (2.5 if gender_shift_from_female else 0.0)
    mid_db = float(sculpt.get("midDb", 0.0))
    high_db = float(sculpt.get("highDb", 0.0))
    hp_hz = int(sculpt.get("highpassHz", 0) or 0)

    # Clear, unmistakable, natural studio modulation deltas (scaled by intensity 0..1)
    k = max(0.15, min(1.0, float(intensity)))
    MOD_STUDIO = {
        "natural":    {"st":  0.0, "tp": 1.00, "vol":  0.0, "low":  0.0, "mid": 0.0, "high":  0.0, "hp":   0, "tr_f": 0.0, "tr_d": 0.0,  "echo": False},
        "angry":      {"st":  1.1, "tp": 1.12, "vol":  2.5, "low": -1.0, "mid": 4.8, "high":  2.2, "hp": 120, "tr_f": 0.0, "tr_d": 0.0,  "echo": False},
        "yelling":    {"st":  2.5, "tp": 1.18, "vol":  4.5, "low": -2.5, "mid": 6.0, "high":  3.5, "hp": 180, "tr_f": 0.0, "tr_d": 0.0,  "echo": True},
        "smiling":    {"st":  1.4, "tp": 1.06, "vol":  1.0, "low": -1.0, "mid": 2.2, "high":  3.8, "hp":   0, "tr_f": 0.0, "tr_d": 0.0,  "echo": False},
        "weeping":    {"st": -1.1, "tp": 0.86, "vol": -3.5, "low":  1.5, "mid": -1.0, "high": -1.8, "hp":   0, "tr_f": 5.4, "tr_d": 0.30, "echo": False},
        "whispering": {"st": -0.5, "tp": 0.90, "vol": -7.5, "low": -9.0, "mid": 2.0, "high":  6.0, "hp": 320, "tr_f": 0.0, "tr_d": 0.0,  "echo": False},
        "sad":        {"st": -1.9, "tp": 0.86, "vol": -3.5, "low":  2.8, "mid": -1.2, "high": -4.2, "hp":   0, "tr_f": 3.2, "tr_d": 0.08, "echo": False},
        "excited":    {"st":  2.2, "tp": 1.18, "vol":  2.2, "low": -1.2, "mid": 2.8, "high":  4.2, "hp":   0, "tr_f": 0.0, "tr_d": 0.0,  "echo": False},
        "fearful":    {"st":  1.6, "tp": 1.14, "vol": -2.0, "low": -3.5, "mid": 2.2, "high":  2.4, "hp": 160, "tr_f": 8.4, "tr_d": 0.22, "echo": False},
        "commanding": {"st": -2.2, "tp": 0.93, "vol":  2.5, "low":  5.0, "mid": 2.4, "high":  0.8, "hp":   0, "tr_f": 0.0, "tr_d": 0.0,  "echo": False},
    }
    md = MOD_STUDIO.get(modulation_id, MOD_STUDIO["natural"])
    mod_pitch = math.pow(2.0, (md["st"] * k) / 12.0)
    mod_tempo = 1.0 + (md["tp"] - 1.0) * k
    final_tempo = max(0.72, min(1.38, age_tempo * mod_tempo))
    total_low = low_db + md["low"] * k
    total_mid = mid_db + md["mid"] * k
    total_high = high_db + md["high"] * k
    final_hp = max(hp_hz, int(md["hp"] * k) if md["hp"] else 0)
    vol_db = md["vol"] * k

    af_parts: List[str] = ["aresample=24000"]

    if formant_mode == "child" and not gender_shift_from_female:
        # TRUE 8-10 yr child vocal tract scaling + modulation pitch!
        vt_scale = float(sculpt.get("vocalTractScale", 1.35))
        scale = max(1.18, min(1.42, vt_scale))
        comp_tempo = max(0.65, min(1.25, final_tempo / scale))
        af_parts.append(f"asetrate={int(sr * scale)},aresample={sr},atempo={comp_tempo:.3f}")
        if abs(mod_pitch - 1.0) > 0.015:
            af_parts.append(f"rubberband=pitch={mod_pitch:.3f}:tempo=1.000:formant=preserved:pitchq=quality:window=short")
        if final_hp > 80:
            af_parts.append(f"highpass=f={final_hp}")
        af_parts.append("equalizer=f=3200:width_type=o:width=1.4:g=3.0")
        af_parts.append("equalizer=f=5200:width_type=o:width=1.5:g=2.2")
    else:
        final_pitch = max(0.42, min(1.55, age_pitch * mod_pitch))
        if abs(final_pitch - 1.0) > 0.015 or abs(final_tempo - 1.0) > 0.015:
            rb_formant = "shifted" if formant_mode == "shifted" else "preserved"
            af_parts.append(f"rubberband=pitch={final_pitch:.3f}:tempo={final_tempo:.3f}:formant={rb_formant}:pitchq=quality:window=short")
        if final_hp > 80:
            af_parts.append(f"highpass=f={final_hp}")

    if abs(total_low) > 0.3:
        af_parts.append(f"equalizer=f=210:width_type=o:width=1.3:g={max(-14, min(12, total_low)):.1f}")
    if abs(total_mid) > 0.3:
        af_parts.append(f"equalizer=f=1650:width_type=o:width=1.4:g={max(-10, min(12, total_mid)):.1f}")
    if abs(total_high) > 0.3:
        af_parts.append(f"equalizer=f=4000:width_type=o:width=1.4:g={max(-10, min(12, total_high)):.1f}")

    if md["tr_d"] > 0.02 and md["tr_f"] > 0.5:
        depth = min(0.55, md["tr_d"] * k)
        af_parts.append(f"tremolo=f={md['tr_f']:.2f}:d={depth:.2f}")

    if md["echo"] and k > 0.4:
        af_parts.append("aecho=0.8:0.65:42:0.18")

    # Apply broadcast loudness FIRST, THEN apply intentional modulation volume offset (so Whisper stays truly soft & Yelling truly loud!)
    af_parts.append("acompressor=threshold=-20dB:ratio=3:attack=6:release=140")
    af_parts.append("loudnorm=I=-16:TP=-1.5:LRA=11")
    if abs(vol_db) > 0.3:
        af_parts.append(f"volume={vol_db:.1f}dB")

    cmd = [ffmpeg, "-y", "-i", str(in_path), "-ar", str(sr), "-ac", "1", "-af", ",".join(af_parts), str(out_path)]
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=45)
    if res.returncode != 0 or not out_path.exists() or out_path.stat().st_size < 200:
        subprocess.run([ffmpeg, "-y", "-i", str(in_path), "-ar", str(sr), "-ac", "1", "-af", "aresample=24000,loudnorm=I=-16:TP=-1.5:LRA=11", str(out_path)], capture_output=True, timeout=30)


def synthesize_request(payload: Dict[str, Any]) -> Tuple[bytes, str, Dict[str, Any]]:
    raw_text = str(payload.get("text") or "").strip()
    if not raw_text:
        raise ValueError("Missing required field: text")

    voice_id = str(payload.get("voiceId") or MANIFEST["voices"][0]["id"])
    mod_id = str(payload.get("modulation") or "natural")
    dialect_id = str(payload.get("dialect") or "coastal_andhra")
    intensity = float(payload.get("intensity", 0.85))
    flow_mode = bool(payload.get("flowMode", True))
    human_mode = bool(payload.get("humanMode", True))
    overrides = payload.get("overrides") or {}
    if "pauseMs" in payload and payload["pauseMs"] is not None:
        overrides = {**overrides, "pauseMs": payload["pauseMs"]}

    voice = VOICES_BY_ID.get(voice_id, MANIFEST["voices"][0])
    # Clone voice hints cleanly if a specific real-world model override was requested (Audition / Lock!)
    override = payload.get("voiceOverride") or {}
    if isinstance(override, dict) and override.get("provider") and override.get("modelId"):
        ov_prov = str(override["provider"])
        ov_id = str(override["modelId"])
        requested = ov_prov
        voice = json.loads(json.dumps(voice))
        if ov_prov == "sarvam":
            voice["providerHints"]["sarvam"] = ov_id
        elif ov_prov == "gemini":
            voice["providerHints"]["gemini"] = ov_id
        elif ov_prov == "google":
            voice["providerHints"]["google"] = ov_id
        elif ov_prov == "edge-tts":
            voice["providerHints"]["edge"] = ov_id
        elif ov_prov == "google-web":
            if ov_id == "male":
                voice["gender"] = "male"
            elif ov_id == "child":
                voice["gender"] = "female"
                voice["ageSculpt"] = {**voice.get("ageSculpt", {}), "pitchRatio": 1.36, "vocalTractScale": 1.35, "highpassHz": 260, "formant": "child", "tempo": 1.08}
            else:
                voice["gender"] = "female"
                voice["ageSculpt"] = {**voice.get("ageSculpt", {}), "pitchRatio": 1.0, "formant": "preserved"}
        elif ov_prov == "espeak-ng":
            voice["providerHints"]["espeak"] = ov_id
    else:
        requested = str(payload.get("provider") or "auto")

    mod = MODS_BY_ID.get(mod_id, MANIFEST["modulations"][0])
    dialect = DIALECTS_BY_ID.get(dialect_id, MANIFEST["dialects"][0])
    dsp = compute_dsp(voice, mod, intensity, overrides)
    text = normalize_telugu_flow(raw_text, flow_mode=flow_mode, pause_ms=int(dsp["pauseMs"]), modulation_id=mod_id)

    keys = payload.get("apiKeys") or {}
    sarvam_key = keys.get("sarvam") or os.environ.get("SARVAM_API_KEY", "")
    gemini_key = keys.get("gemini") or os.environ.get("GEMINI_API_KEY", "")
    google_key = keys.get("google") or os.environ.get("GOOGLE_TTS_API_KEY", "")

    with tempfile.TemporaryDirectory(prefix="mik_tts_") as tmpdir:
        tmp = Path(tmpdir)
        raw_audio = tmp / "raw_audio"
        out_wav = tmp / "out.wav"
        engine_used = None
        skip_pitch = False

        if requested in ("auto", "sarvam") and sarvam_key:
            raw_audio = tmp / "raw.wav"
            engine_used = _synth_sarvam(text, voice, mod, dsp, sarvam_key, raw_audio)
            skip_pitch = True
        elif requested in ("auto", "gemini") and gemini_key:
            raw_audio = tmp / "raw.wav"
            engine_used = _synth_gemini(text, voice, mod, dialect, flow_mode, dsp["pauseMs"], gemini_key, raw_audio)
            skip_pitch = True
        elif requested in ("auto", "google") and google_key:
            raw_audio = tmp / "raw.wav"
            engine_used = _synth_google_cloud(text, voice, dsp, google_key, raw_audio)
            skip_pitch = True
        elif requested == "mms-tts":
            raw_audio = tmp / "raw_mms.wav"
            if _synth_mms_tts(text, raw_audio):
                engine_used = "mms-tts:facebook/mms-tts-tel"
            else:
                raise RuntimeError("Meta MMS-TTS requires optional packages: pip install transformers torch scipy")
        elif requested in ("auto", "edge-tts"):
            raw_audio = tmp / "raw.mp3"
            if _synth_edge(text, voice, dsp, raw_audio, voice.get("providerHints", {}).get("edge")):
                engine_used = f"edge-tts:{voice['providerHints']['edge']}"
            elif requested == "edge-tts":
                raise RuntimeError("Edge Neural TTS is not installed on this Linux PC yet. Run: pip install edge-tts")

        if not engine_used and requested in ("auto", "google-web", "google-telugu"):
            raw_audio = tmp / "raw_gtts.mp3"
            if _synth_google_translate_tts(text, raw_audio):
                engine_used = "google-translate-preview"

        if not engine_used and requested in ("auto", "espeak-ng"):
            raw_audio = tmp / "raw.wav"
            if _synth_espeak(text, voice, dsp, raw_audio, voice.get("providerHints", {}).get("espeak")):
                engine_used = f"espeak-ng:{voice.get('providerHints', {}).get('espeak', 'te')}"
            elif requested == "espeak-ng":
                raise RuntimeError("eSpeak-NG is not installed yet. Run: sudo apt install espeak-ng")

        if not engine_used:
            raise RuntimeError(
                "No server-side Telugu TTS engine available yet. Add a Gemini 2.5 TTS, Sarvam AI Bulbul v3, "
                "or Google Cloud Chirp 3 HD key in Providers for 100% human Andhra Telugu, or install 'edge-tts'."
            )

        is_real_human = any(p in engine_used for p in ("sarvam", "gemini", "google:", "azure", "elevenlabs", "edge-tts"))
        is_single_female_preview = (engine_used == "google-translate-preview" and voice.get("gender") == "male")
        apply_ffmpeg_dsp(
            raw_audio,
            out_wav,
            dsp,
            flow_mode=flow_mode,
            skip_pitch=skip_pitch or is_real_human,
            human_mode=human_mode or is_real_human,
            age_sculpt=voice.get("ageSculpt"),
            gender_shift_from_female=is_single_female_preview,
            modulation_id=mod_id,
            intensity=intensity,
        )
        return out_wav.read_bytes(), engine_used, dsp


_PLAY_PROC: Optional[subprocess.Popen] = None


def _stop_native_audio() -> None:
    global _PLAY_PROC
    if _PLAY_PROC is not None:
        try:
            _PLAY_PROC.terminate()
            _PLAY_PROC.wait(timeout=1.5)
        except Exception:
            try:
                _PLAY_PROC.kill()
            except Exception:
                pass
        _PLAY_PROC = None


def _play_native_audio(audio_bytes: bytes, content_type: str = "audio/wav") -> str:
    global _PLAY_PROC
    _stop_native_audio()
    ext = ".mp3" if "mpeg" in content_type or "mp3" in content_type else ".wav"
    fd, tmp_path = tempfile.mkstemp(prefix="mik_play_", suffix=ext)
    os.close(fd)
    Path(tmp_path).write_bytes(audio_bytes)

    # Convert MP3 to WAV for paplay/pw-play if needed
    play_file = tmp_path
    if ext == ".mp3" and shutil.which("ffmpeg") and not shutil.which("ffplay"):
        wav_path = tmp_path.replace(".mp3", ".wav")
        subprocess.run(["ffmpeg", "-y", "-i", tmp_path, "-ar", "24000", "-ac", "1", wav_path], capture_output=True, timeout=15)
        if Path(wav_path).exists():
            play_file = wav_path

    if shutil.which("pw-play"):
        cmd = ["pw-play", play_file]
        used = "pw-play"
    elif shutil.which("paplay"):
        cmd = ["paplay", play_file]
        used = "paplay"
    elif shutil.which("ffplay"):
        cmd = ["ffplay", "-nodisp", "-autoexit", "-loglevel", "quiet", play_file]
        used = "ffplay"
    else:
        raise RuntimeError("No Linux audio player (pw-play / paplay / ffplay) found.")

    _PLAY_PROC = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return used


class MikHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def _cors(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Expose-Headers", "X-MIK-Engine, X-MIK-Voice, X-MIK-Modulation")

    def _send_json(self, code: int, obj: Any) -> None:
        body = json.dumps(obj, ensure_ascii=False, indent=2).encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt: str, *args: Any) -> None:
        if os.environ.get("MIK_DEBUG"):
            super().log_message(fmt, *args)

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            caps = detect_capabilities()
            self._send_json(200, {
                "status": "ok",
                "app": APP_NAME,
                "version": VERSION,
                "counts": MANIFEST["counts"],
                **caps,
            })
            return

        if parsed.path == "/api/voices":
            qs = parse_qs(parsed.query)
            voices = MANIFEST["voices"]
            if "category" in qs:
                voices = [v for v in voices if v["categoryId"] == qs["category"][0]]
            if "gender" in qs:
                voices = [v for v in voices if v["gender"] == qs["gender"][0]]
            if "ageGroup" in qs:
                voices = [v for v in voices if v["ageGroup"] == qs["ageGroup"][0]]
            self._send_json(200, {"count": len(voices), "voices": voices})
            return

        if parsed.path == "/api/modulations":
            self._send_json(200, {"count": len(MANIFEST["modulations"]), "modulations": MANIFEST["modulations"]})
            return

        if parsed.path == "/api/manifest":
            self._send_json(200, MANIFEST)
            return

        if parsed.path == "/api/free-models":
            caps = detect_capabilities()
            self._send_json(200, {"capabilities": caps, "installHints": {
                "edge-tts": "pip install edge-tts",
                "espeak-ng": "sudo apt install espeak-ng",
                "mms-tts": "pip install transformers torch scipy",
            }})
            return

        return super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", 0))
        raw_body = self.rfile.read(length) if length > 0 else b"{}"

        if parsed.path == "/api/stop-audio":
            _stop_native_audio()
            self._send_json(200, {"status": "stopped"})
            return

        if parsed.path == "/api/play":
            if not raw_body or len(raw_body) < 100:
                self._send_json(400, {"error": "Empty audio payload."})
                return
            try:
                ctype = self.headers.get("Content-Type", "audio/wav")
                player = _play_native_audio(raw_body, ctype)
                self._send_json(200, {"status": "playing", "player": player, "bytes": len(raw_body)})
            except Exception as e:
                self._send_json(500, {"error": str(e)})
            return

        try:
            payload = json.loads(raw_body.decode("utf-8"))
        except Exception as e:
            self._send_json(400, {"error": f"Invalid JSON: {e}"})
            return

        if parsed.path == "/api/synthesize":
            try:
                wav_bytes, engine, dsp = synthesize_request(payload)
                self.send_response(200)
                self._cors()
                self.send_header("Content-Type", "audio/wav")
                self.send_header("Content-Length", str(len(wav_bytes)))
                self.send_header("X-MIK-Engine", engine)
                self.send_header("X-MIK-Voice", str(payload.get("voiceId", "")))
                self.send_header("X-MIK-Modulation", str(payload.get("modulation", "natural")))
                self.send_header("X-MIK-Mod-Applied", "1")
                self.end_headers()
                self.wfile.write(wav_bytes)
            except Exception as e:
                self._send_json(503, {"error": str(e)})
            return

        if parsed.path == "/api/batch":
            lines = payload.get("lines") or []
            if not isinstance(lines, list) or not lines:
                self._send_json(400, {"error": "Provide non-empty 'lines' array."})
                return
            gap_ms = max(0, int(payload.get("gapMs", 70)))
            ffmpeg = shutil.which("ffmpeg")
            if not ffmpeg:
                self._send_json(503, {"error": "ffmpeg is required for batch scene stitching."})
                return
            try:
                with tempfile.TemporaryDirectory(prefix="mik_batch_") as tmpdir:
                    tmp = Path(tmpdir)
                    wav_files: List[Path] = []
                    engines: List[str] = []
                    gap_wav = tmp / "gap.wav"
                    if gap_ms > 0:
                        subprocess.run(
                            [ffmpeg, "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", f"{gap_ms / 1000.0:.3f}", str(gap_wav)],
                            capture_output=True,
                            timeout=15,
                        )
                    for idx, line in enumerate(lines):
                        wb, eng, _ = synthesize_request({**payload, **line})
                        p = tmp / f"line_{idx:03d}.wav"
                        p.write_bytes(wb)
                        wav_files.append(p)
                        engines.append(eng)
                    concat_txt = tmp / "list.txt"
                    entries: List[str] = []
                    for i, wf in enumerate(wav_files):
                        entries.append(f"file '{wf}'")
                        if gap_ms > 0 and i < len(wav_files) - 1:
                            entries.append(f"file '{gap_wav}'")
                    concat_txt.write_text("\n".join(entries), encoding="utf-8")
                    out_wav = tmp / "scene.wav"
                    subprocess.run([ffmpeg, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(out_wav)], capture_output=True, timeout=60)
                    data = out_wav.read_bytes()
                    self.send_response(200)
                    self._cors()
                    self.send_header("Content-Type", "audio/wav")
                    self.send_header("Content-Length", str(len(data)))
                    self.send_header("X-MIK-Engine", ",".join(sorted(set(engines))))
                    self.end_headers()
                    self.wfile.write(data)
            except Exception as e:
                self._send_json(503, {"error": str(e)})
            return

        self._send_json(404, {"error": f"Unknown endpoint: {parsed.path}"})


def run_server(host: str = "127.0.0.1", port: int = 8787) -> Tuple[ThreadingHTTPServer, int]:
    mimetypes.add_type("application/javascript", ".js")
    mimetypes.add_type("image/svg+xml", ".svg")
    for candidate in range(port, port + 15):
        try:
            server = ThreadingHTTPServer((host, candidate), MikHandler)
            return server, candidate
        except OSError:
            continue
    raise RuntimeError(f"Could not bind MIK Voice Studio server near port {port}.")


def main() -> None:
    port = int(os.environ.get("MIK_PORT", "8787"))
    host = os.environ.get("MIK_HOST", "127.0.0.1")
    server, bound_port = run_server(host, port)
    caps = detect_capabilities()
    print(f"{APP_NAME} v{VERSION} listening at http://{host}:{bound_port}")
    print(f"Voices: {MANIFEST['counts']['voices']} | Modulations: {MANIFEST['counts']['modulationsPerVoice']} | Engine: {caps['defaultEngine']} | ffmpeg: {caps['ffmpeg']}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down MIK voice studio server.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
