# MIK voice studio

**Andhra-style Telugu Character Text-to-Speech (TTS) Studio & Integration Tool** — available as both a **Web Application** and a **Native Linux Desktop `.deb` Installable**.

## Highlights
- **95 Distinct Studio Voices** across **19 categories** (5 voices per category, **950 voice × modulation presets**):
  - **Main Village Cast (13 Featured Roles × 5 voices = 65 voices)**:
    1. **Bujji** (`8–10 yrs`, female kid)
    2. **Kodalu** (`25 yrs`, female)
    3. **Koduku** (`30 yrs`, male)
    4. **Amma** (`50 yrs`, middle-aged woman)
    5. **Nanna** (`55 yrs`, middle-aged man)
    6. **Tea Stall Babai** (`60 yrs`, middle-aged man)
    7. **Sarpanch** (`45 yrs`, middle-aged man)
    8. **Divya** (`22–25 yrs`, young school teacher)
    9. **Chanti** (`22–27 yrs`, social media influencer & entrepreneur)
    10. **Pakkinti Aunty** (`45 yrs`, gossiping middle-aged woman)
    11. **Female Student** (`16 yrs`, female)
    12. **School Watchman** (`50 yrs`, male)
    13. **School Aaya** (`40 yrs`, female)
  - **Additional & Extra Voices (6 Groups × 5 voices = 30 voices)**:
    Child Boy, Young Boy (Teen), Male Student, Village Extras (Postman, Dr. Rao, Pujari Sastry, Auto Srinu, Kirana Appa Rao), Grandfather (`70+`), Grandmother (`70+`).
- **10 Expressive Modulations per Voice** (**800 total voice × modulation presets**):
  - Natural (`సహజం`), Angry (`కోపం`), Yelling (`అరుపు`), Smiling (`చిరునవ్వు`), Weeping (`ఏడుపు`), Whispering (`గుసగుస`), Sad (`బాధ`), Excited (`ఉత్సాహం`), Fearful (`భయం`), Commanding (`గంభీరం`).
- **Andhra Telugu Flow Engine (Zero-Pause Mode)**: Normalizes Telugu abbreviations & punctuation, trims silent dead air, and offers Coastal Andhra, Godavari Sweet, Guntur Crisp, and Standard Vijayawada phrasing cues.
- **Multi-Character Scene Script**: Sequence dialogues across any cast members and stitch them into a single seamless `.wav` track.
- **Studio Integration Hub**: Copy-ready `fetch`, Python, `cURL`, HTML `<iframe>` embed, `postMessage` bridge, and downloadable `voices.json` manifest.
- **Multi-Provider TTS**: Supports Local MIK Linux Server (`edge-tts` / `espeak-ng` + `ffmpeg` DSP), **Sarvam AI Bulbul v2**, **Google Gemini 2.5 Flash TTS**, **Azure Neural**, **Google Cloud TTS**, **ElevenLabs**, and Browser Web Speech API.

## Run Locally (Web App)
```bash
python3 -m http.server 8787
```
Open `http://127.0.0.1:8787`.

## Linux Desktop Installable (`.deb`)
Build the package from source:
```bash
bash linux/build_deb.sh
sudo dpkg -i dist/mik-voice-studio_1.0.0_all.deb
mik-voice-studio
```

For free neural Telugu voices on Linux (`te-IN-MohanNeural` & `te-IN-ShrutiNeural`), optionally install:
```bash
pip install edge-tts
```

## Integration Docs
See [docs/INTEGRATION_GUIDE.md](docs/INTEGRATION_GUIDE.md) for the complete REST API, voice taxonomy, and embed bridge documentation.
