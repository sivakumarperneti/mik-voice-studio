# MIK voice studio — Studio Integration Guide

MIK voice studio exposes **80 Andhra-style Telugu character voices** across **16 age & gender categories** (5 voices per category), each supporting **10 expressive voice modulations** (**800 total presets**).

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
| `GET` | `/api/voices` | List all 80 voices (optional `?category=`, `?gender=`, `?ageGroup=`) |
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

## 3. Character Category Taxonomy (16 × 5 = 80 Voices)

- `child_boy` (8–10 yrs, 5 voices)
- `child_girl` (8–10 yrs, 5 voices)
- `teen_boy` (13–17 yrs, 5 voices)
- `teen_girl` (13–17 yrs, 5 voices)
- `student_male` (18–23 yrs, 5 voices)
- `student_female` (18–23 yrs, 5 voices)
- `married_man` (28–42 yrs, 5 voices)
- `married_woman` (26–40 yrs, 5 voices)
- `middle_man_family` (43–58 yrs, 5 voices)
- `middle_man_authority` (43–58 yrs, 5 voices)
- `middle_man_rustic` (43–58 yrs, 5 voices)
- `middle_woman_warm` (42–56 yrs, 5 voices)
- `middle_woman_pro` (42–56 yrs, 5 voices)
- `middle_woman_expressive` (42–56 yrs, 5 voices)
- `grandfather` (70+ yrs, 5 voices)
- `grandmother` (70+ yrs, 5 voices)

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
