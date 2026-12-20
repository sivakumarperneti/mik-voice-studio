/**
 * MIK Voice Studio — Real-World Free & Studio Telugu Voice Model Catalog
 * Lets users audition ANY available real-world male/female Telugu voice model
 * (Edge Neural, Google Translate TTS, Google Cloud Standard/Chirp 3 HD,
 * Gemini 2.5 Flash TTS, Sarvam Bulbul v3, Piper ONNX, Meta MMS-TTS, AI4Bharat Indic-TTS,
 * eSpeak-NG, and Browser te-IN voices) and LOCK their favorite per character!
 */

(function (global) {
  'use strict';

  const LOCKS_STORAGE_KEY = 'mik_voice_locks_v1';

  const GEMINI_FEMALE = [
    ['Leda', 'Youthful & bright'],
    ['Aoede', 'Warm & melodic'],
    ['Kore', 'Firm & strong'],
    ['Zephyr', 'Bright & clear'],
    ['Autonoe', 'Lively & bright'],
    ['Callirrhoe', 'Easy-going'],
    ['Despina', 'Smooth & warm'],
    ['Erinome', 'Clear teacher tone'],
    ['Gacrux', 'Mature elder tone'],
    ['Laomedeia', 'Upbeat energetic'],
    ['Pulcherrima', 'Forward expressive'],
    ['Sulafat', 'Warm nurturing'],
    ['Vindemiatrix', 'Gentle soft tone'],
    ['Achernar', 'Soft delicate']
  ];

  const GEMINI_MALE = [
    ['Puck', 'Upbeat & lively'],
    ['Charon', 'Mature informative'],
    ['Fenrir', 'Excitable energetic'],
    ['Orus', 'Firm commanding'],
    ['Achird', 'Friendly warm'],
    ['Algenib', 'Gravelly older male'],
    ['Algieba', 'Smooth calm'],
    ['Alnilam', 'Firm authoritative'],
    ['Enceladus', 'Breathy seasoned'],
    ['Iapetus', 'Clear grounded'],
    ['Rasalgethi', 'Storyteller informative'],
    ['Sadachbia', 'Lively playful'],
    ['Sadaltager', 'Wise knowledgeable'],
    ['Schedar', 'Even steady'],
    ['Umbriel', 'Easy-going casual'],
    ['Zubenelgenubi', 'Casual everyday']
  ];

  const SARVAM_FEMALE = [
    'suhani', 'kavya', 'ritu', 'priya', 'neha', 'pooja', 'simran',
    'ishita', 'shreya', 'roopa', 'tanya', 'shruti', 'kavitha', 'rupali'
  ];

  const SARVAM_MALE = [
    'shubh', 'aditya', 'rahul', 'rohan', 'amit', 'dev', 'ratan', 'varun',
    'manan', 'sumit', 'kabir', 'aayan', 'ashutosh', 'advait', 'anand',
    'sunny', 'mani', 'gokul', 'vijay', 'mohit', 'rehan', 'soham'
  ];

  const REAL_WORLD_MODELS = [
    // 1. FREE — No API key required (Microsoft Edge Neural)
    {
      id: 'edge:te-IN-ShrutiNeural',
      provider: 'edge-tts',
      modelId: 'te-IN-ShrutiNeural',
      label: 'Edge Neural · Shruti',
      source: 'Microsoft Edge TTS',
      tier: 'free',
      gender: 'female',
      note: 'Free online neural Telugu female (needs pip install edge-tts on Linux)',
      installCmd: 'pip install edge-tts'
    },
    {
      id: 'edge:te-IN-MohanNeural',
      provider: 'edge-tts',
      modelId: 'te-IN-MohanNeural',
      label: 'Edge Neural · Mohan',
      source: 'Microsoft Edge TTS',
      tier: 'free',
      gender: 'male',
      note: 'Free online neural Telugu male (needs pip install edge-tts on Linux)',
      installCmd: 'pip install edge-tts'
    },

    // 2. FREE — Built-in zero-key Google Translate Telugu
    {
      id: 'gtts:female',
      provider: 'google-web',
      modelId: 'female',
      label: 'Google Telugu · Female',
      source: 'Google Translate TTS',
      tier: 'free',
      gender: 'female',
      note: 'Built-in free Telugu base voice (no key required)'
    },
    {
      id: 'gtts:male',
      provider: 'google-web',
      modelId: 'male',
      label: 'Google Telugu · Male (Sculpted)',
      source: 'Google Translate TTS',
      tier: 'free',
      gender: 'male',
      note: 'Built-in free Telugu male via rubberband formant scaling (104–139 Hz)'
    },
    {
      id: 'gtts:child',
      provider: 'google-web',
      modelId: 'child',
      label: 'Google Telugu · Child (8–10 yrs)',
      source: 'Google Translate TTS',
      tier: 'free',
      gender: 'female',
      note: 'Built-in free Telugu child vocal-tract scaling (1.35× + 260 Hz HP)'
    },

    // 3. FREE — Open-source offline Linux Telugu models
    {
      id: 'espeak:te-f',
      provider: 'espeak-ng',
      modelId: 'te+f3',
      label: 'eSpeak-NG · Telugu Female',
      source: 'eSpeak-NG Offline',
      tier: 'free',
      gender: 'female',
      note: '100% offline lightweight Telugu (sudo apt install espeak-ng)',
      installCmd: 'sudo apt install espeak-ng'
    },
    {
      id: 'espeak:te-m',
      provider: 'espeak-ng',
      modelId: 'te+m3',
      label: 'eSpeak-NG · Telugu Male',
      source: 'eSpeak-NG Offline',
      tier: 'free',
      gender: 'male',
      note: '100% offline lightweight Telugu (sudo apt install espeak-ng)',
      installCmd: 'sudo apt install espeak-ng'
    },
    {
      id: 'mms:facebook/mms-tts-tel',
      provider: 'mms-tts',
      modelId: 'facebook/mms-tts-tel',
      label: 'Meta MMS-TTS · Telugu (Open Source)',
      source: 'HuggingFace MMS',
      tier: 'free',
      gender: 'female',
      note: 'Open-source VITS Telugu checkpoint (optional: pip install transformers torch)',
      installCmd: 'pip install transformers torch scipy'
    },

    // 4. FREE TIER — Google Cloud Standard te-IN (1M chars/mo free)
    {
      id: 'gcloud:te-IN-Standard-A',
      provider: 'google',
      modelId: 'te-IN-Standard-A',
      label: 'Google Cloud · Standard-A',
      source: 'Google Cloud Free Tier',
      tier: 'free-tier',
      gender: 'female',
      note: 'Official Google te-IN Standard female (needs Google Cloud key)'
    },
    {
      id: 'gcloud:te-IN-Standard-B',
      provider: 'google',
      modelId: 'te-IN-Standard-B',
      label: 'Google Cloud · Standard-B',
      source: 'Google Cloud Free Tier',
      tier: 'free-tier',
      gender: 'male',
      note: 'Official Google te-IN Standard male (needs Google Cloud key)'
    },
    {
      id: 'gcloud:te-IN-Standard-C',
      provider: 'google',
      modelId: 'te-IN-Standard-C',
      label: 'Google Cloud · Standard-C',
      source: 'Google Cloud Free Tier',
      tier: 'free-tier',
      gender: 'female',
      note: 'Official Google te-IN Standard female alt (needs Google Cloud key)'
    },
    {
      id: 'gcloud:te-IN-Standard-D',
      provider: 'google',
      modelId: 'te-IN-Standard-D',
      label: 'Google Cloud · Standard-D',
      source: 'Google Cloud Free Tier',
      tier: 'free-tier',
      gender: 'male',
      note: 'Official Google te-IN Standard male alt (needs Google Cloud key)'
    }
  ];

  // Add all 30 Google Gemini 2.5 Flash TTS voices (free tier in Google AI Studio)
  GEMINI_FEMALE.forEach(([name, note]) => {
    REAL_WORLD_MODELS.push({
      id: `gemini:${name}`,
      provider: 'gemini',
      modelId: name,
      label: `Gemini 2.5 · ${name}`,
      source: 'Gemini AI Studio',
      tier: 'free-tier',
      gender: 'female',
      note: `${note} — expressive Andhra acting prompt`
    });
  });
  GEMINI_MALE.forEach(([name, note]) => {
    REAL_WORLD_MODELS.push({
      id: `gemini:${name}`,
      provider: 'gemini',
      modelId: name,
      label: `Gemini 2.5 · ${name}`,
      source: 'Gemini AI Studio',
      tier: 'free-tier',
      gender: 'male',
      note: `${note} — expressive Andhra acting prompt`
    });
  });

  // Add all 30 Google Cloud Chirp 3 HD te-IN voices
  GEMINI_FEMALE.forEach(([name, note]) => {
    REAL_WORLD_MODELS.push({
      id: `gcloud:te-IN-Chirp3-HD-${name}`,
      provider: 'google',
      modelId: `te-IN-Chirp3-HD-${name}`,
      label: `Chirp 3 HD · ${name}`,
      source: 'Google Cloud HD',
      tier: 'studio',
      gender: 'female',
      note: `Conversational HD te-IN (${note})`
    });
  });
  GEMINI_MALE.forEach(([name, note]) => {
    REAL_WORLD_MODELS.push({
      id: `gcloud:te-IN-Chirp3-HD-${name}`,
      provider: 'google',
      modelId: `te-IN-Chirp3-HD-${name}`,
      label: `Chirp 3 HD · ${name}`,
      source: 'Google Cloud HD',
      tier: 'studio',
      gender: 'male',
      note: `Conversational HD te-IN (${note})`
    });
  });

  // Add all 36 verified Sarvam AI Bulbul v3 Telugu speakers
  SARVAM_FEMALE.forEach((spk) => {
    REAL_WORLD_MODELS.push({
      id: `sarvam:${spk}`,
      provider: 'sarvam',
      modelId: spk,
      label: `Sarvam v3 · ${spk}`,
      source: 'Sarvam AI Bulbul v3',
      tier: 'studio',
      gender: 'female',
      note: 'Native Indian Telugu speaker (via Local MIK Server or API)'
    });
  });
  SARVAM_MALE.forEach((spk) => {
    REAL_WORLD_MODELS.push({
      id: `sarvam:${spk}`,
      provider: 'sarvam',
      modelId: spk,
      label: `Sarvam v3 · ${spk}`,
      source: 'Sarvam AI Bulbul v3',
      tier: 'studio',
      gender: 'male',
      note: 'Native Indian Telugu speaker (via Local MIK Server or API)'
    });
  });

  function loadLocks() {
    try {
      return JSON.parse(localStorage.getItem(LOCKS_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveLocks(locks) {
    try {
      localStorage.setItem(LOCKS_STORAGE_KEY, JSON.stringify(locks));
    } catch {}
  }

  function getLockForVoice(voiceId) {
    const locks = loadLocks();
    return locks[voiceId] || null;
  }

  function setLockForVoice(voiceId, modelObj) {
    const locks = loadLocks();
    if (!modelObj) delete locks[voiceId];
    else locks[voiceId] = modelObj;
    saveLocks(locks);
    return locks;
  }

  function getModelById(id) {
    return REAL_WORLD_MODELS.find((m) => m.id === id) || null;
  }

  function getDynamicBrowserModels() {
    if (!global.MIK_AUDIO || !global.MIK_AUDIO.listBrowserTeluguVoices) return [];
    return global.MIK_AUDIO.listBrowserTeluguVoices().map((v) => ({
      id: `browser:${v.name}`,
      provider: 'browser',
      modelId: v.name,
      label: `Browser · ${v.name}`,
      source: 'Device Native te-IN',
      tier: 'free',
      gender: /female|shruti|woman|girl|siri/i.test(v.name) ? 'female' : 'male',
      note: `Built-in device voice (${v.lang})`
    }));
  }

  function getAllModels() {
    return [...getDynamicBrowserModels(), ...REAL_WORLD_MODELS];
  }

  const API = {
    REAL_WORLD_MODELS,
    getAllModels,
    getModelById,
    loadLocks,
    getLockForVoice,
    setLockForVoice
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  global.MIK_FREE_MODELS = API;
})(typeof window !== 'undefined' ? window : globalThis);
