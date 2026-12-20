# MIK voice studio — Studio Integration Guide

MIK voice studio exposes **95 Andhra-style Telugu character voices** across **19 categories** (13 Main Village Cast roles + 6 supporting groups, 5 voices per category), each supporting **10 expressive voice modulations** (**950 total presets**).

## 1. Quick Start — Local REST API (Linux App or Server)

When the Linux app (`mik-voice-studio`) is running, the studio REST API is automatically live at:

```
http://127.0.0.1:8787
```

To run headless from source:

```bash
python3 linux/server.py
```

### Recommended TTS Engines for Authentic Andhra Telugu
1. **Sarvam AI Bulbul v2** (`SARVAM_API_KEY`) — Built specifically for natural Indian languages including Andhra-style Telugu.
2. **Google Gemini 2.5 Flash TTS** (`GEMINI_API_KEY`) — Accepts full natural-language acting prompts for all 10 modulations (`angry`, `yelling`, `smiling`, `weeping`, `whispering`, etc.).
3. **Edge Neural TTS** (`pip install edge-tts`) — Free high-quality neural `te-IN-MohanNeural` & `te-IN-ShrutiNeural` voices modulated through `ffmpeg` DSP.
4. **Browser Web Speech API** — Built-in zero-config preview in web mode.

## 2. REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Status, active engine, `ffmpeg`, voice/modulation counts |
| `GET` | `/api/voices` | List all 95 voices (optional `?category=`, `?gender=`, `?ageGroup=`) |
| `GET` | `/api/modulations` | List all 10 expressive modulations and DSP curves |
| `GET` | `/api/manifest` | Complete canonical studio manifest (`voices.json`) |
| `POST` | `/api/synthesize` | Synthesize single Andhra Telugu line → returns `audio/wav` |
| `POST` | `/api/batch` | Synthesize & stitch multi-character scene → returns seamless `audio/wav` |

### Example Request (`POST /api/synthesize`)

```json
{
  "text": "అమ్మా నేను హోమ్‌వర్క్ అంతా అయిపోయాను ఇప్పుడే ఆడుకోవడానికి వెళ్లనా!",
  "voiceId": "child_boy_01_chintu",
  "modulation": "excited",
  "dialect": "coastal_andhra",
  "intensity": 0.85,
  "flowMode": true,
  "pauseMs": 60,
  "format": "wav"
}
```

## 3. Character Category Taxonomy (19 × 5 = 95 Voices)

### Main Village Cast (13 Roles × 5 Voices = 65)
- `bujji` — Bujji (8–10 yrs, female kid)
- `kodalu` — Kodalu (25 yrs, female)
- `koduku` — Koduku (30 yrs, male)
- `amma` — Amma (50 yrs, female)
- `nanna` — Nanna (55 yrs, male)
- `tea_stall_babai` — Tea Stall Babai (60 yrs, male)
- `sarpanch` — Sarpanch (45 yrs, male)
- `divya_teacher` — Divya, young school teacher (22–25 yrs, female)
- `chanti` — Chanti, social media influencer & entrepreneur (22–27 yrs, male)
- `pakkinti_aunty` — Pakkinti Aunty, gossiping neighbor (45 yrs, female)
- `student_female_16` — Female Student (16 yrs, female)
- `school_watchman` — School Watchman (50 yrs, male)
- `school_aaya` — School Aaya (40 yrs, female)

### Additional & Extra Supporting Voices (6 Groups × 5 Voices = 30)
- `child_boy` (8–10 yrs), `teen_boy` (13–17 yrs), `student_male` (18–23 yrs), `village_extras` (Postman, Dr. Rao, Pujari Sastry, Auto Srinu, Kirana Appa Rao), `grandfather` (70+ yrs), `grandmother` (70+ yrs)

## 4. The 10 Modulations per Voice

`natural` · `angry` · `yelling` · `smiling` · `weeping` · `whispering` · `sad` · `excited` · `fearful` · `commanding`

## 5. Embedding Inside Your Web Studio Apps

Load the web app with `?mode=embed`:

```html
<iframe
  id="mik-voice"
  src="https://sivakumarperneti.github.io/mik-voice-studio/?mode=embed&voice=grandmother_01_lakshmamma&mod=smiling"
  width="100%" height="560" style="border:0;border-radius:14px;" allow="autoplay">
</iframe>
```

Send commands via `postMessage`:
- `{ type: 'MIK_PING' }` → replies `MIK_PONG`
- `{ type: 'MIK_LIST_VOICES' }` → replies `MIK_VOICES` with full manifest
- `{ type: 'MIK_SYNTH', voiceId, modulation, flowMode, text }` → synthesizes and replies `MIK_SYNTH_DONE`
