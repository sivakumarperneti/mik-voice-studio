/**
 * MIK Voice Studio — Multi-Provider TTS + Real-Time Web Audio DSP Engine
 * Handles Local MIK REST Server, Sarvam AI, Gemini TTS, ElevenLabs, Google Cloud,
 * Azure Speech, and Browser Web Speech API, with silence trimming & 10-modulation DSP.
 */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'mik_voice_studio_config_v1';

  const DEFAULT_CONFIG = {
    provider: 'auto',
    localUrl: 'http://127.0.0.1:8787',
    sarvamKey: '',
    geminiKey: '',
    elevenKey: '',
    elevenVoiceMale: 'pNInz6obpgDQGcFmaJgB',
    elevenVoiceFemale: '21m00Tcm4TlvDq8ikWAM',
    googleKey: '',
    azureKey: '',
    azureRegion: 'centralindia'
  };

  let audioCtx = null;
  let currentSource = null;
  let currentAnalyser = null;
  let currentHtmlAudio = null;
  let htmlAudioAborted = false;
  let localServerOnline = false;
  let localServerInfo = null;

  function loadConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Object.assign({}, DEFAULT_CONFIG, saved);
    } catch {
      return Object.assign({}, DEFAULT_CONFIG);
    }
  }

  function saveConfig(partial) {
    const next = Object.assign({}, loadConfig(), partial);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    return next;
  }

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  async function probeLocalServer(customUrl) {
    const url = (customUrl || loadConfig().localUrl || 'http://127.0.0.1:8787').replace(/\/+$/, '');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1400);
    try {
      const res = await fetch(`${url}/api/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const info = await res.json();
        localServerOnline = true;
        localServerInfo = info;
        return { online: true, info };
      }
    } catch {
      clearTimeout(timer);
    }
    localServerOnline = false;
    localServerInfo = null;
    return { online: false, info: null };
  }

  function resolveProvider(requested) {
    const cfg = loadConfig();
    const target = requested || cfg.provider || 'auto';
    if (target !== 'auto') return target;
    if (localServerOnline) return 'local';
    if (cfg.sarvamKey) return 'sarvam';
    if (cfg.geminiKey) return 'gemini';
    if (cfg.azureKey) return 'azure';
    if (cfg.googleKey) return 'google';
    if (cfg.elevenKey) return 'elevenlabs';
    // Only pick browser speechSynthesis if a REAL Telugu (te-IN) voice exists!
    if (listBrowserTeluguVoices().length > 0) return 'browser';
    // Otherwise use genuine Google Telugu TTS stream directly (never English gibberish!)
    return 'google-web';
  }

  function base64ToArrayBuffer(b64) {
    const binary = atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  }

  function pcm16ToWavBlob(pcmBuffer, sampleRate = 24000, channels = 1) {
    const pcmBytes = new Uint8Array(pcmBuffer);
    const wav = new ArrayBuffer(44 + pcmBytes.length);
    const view = new DataView(wav);
    const writeStr = (off, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + pcmBytes.length, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * channels * 2, true);
    view.setUint16(32, channels * 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, pcmBytes.length, true);
    new Uint8Array(wav, 44).set(pcmBytes);
    return new Blob([wav], { type: 'audio/wav' });
  }

  function audioBufferToWavBlob(buffer) {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const length = buffer.length;
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const dataSize = length * blockAlign;
    const out = new ArrayBuffer(44 + dataSize);
    const view = new DataView(out);
    const writeStr = (off, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);

    const channels = [];
    for (let c = 0; c < numChannels; c++) channels.push(buffer.getChannelData(c));

    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let c = 0; c < numChannels; c++) {
        let s = channels[c][i];
        s = Math.max(-1, Math.min(1, s));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([out], { type: 'audio/wav' });
  }

  /**
   * Trims leading/trailing silence and collapses internal dead gaps above maxGapMs
   * so Andhra Telugu dialogue flows smoothly without awkward pauses.
   */
  function tightenFlowSilence(buffer, maxGapMs = 70, threshold = 0.012) {
    const sr = buffer.sampleRate;
    const ch = buffer.numberOfChannels;
    const data0 = buffer.getChannelData(0);
    const len = data0.length;
    if (len < 256) return buffer;

    let start = 0;
    while (start < len && Math.abs(data0[start]) < threshold) start++;
    let end = len - 1;
    while (end > start && Math.abs(data0[end]) < threshold) end--;
    const pad = Math.floor(sr * 0.018);
    start = Math.max(0, start - pad);
    end = Math.min(len - 1, end + pad);

    const maxGapSamples = Math.max(Math.floor(sr * 0.025), Math.floor((sr * maxGapMs) / 1000));
    const keepIndices = [];
    let silentRun = 0;
    let totalKept = 0;

    for (let i = start; i <= end; i++) {
      let peak = 0;
      for (let c = 0; c < ch; c++) {
        const a = Math.abs(buffer.getChannelData(c)[i]);
        if (a > peak) peak = a;
      }
      if (peak < threshold) {
        silentRun++;
        if (silentRun <= maxGapSamples) {
          keepIndices.push(i);
          totalKept++;
        }
      } else {
        silentRun = 0;
        keepIndices.push(i);
        totalKept++;
      }
    }

    if (totalKept <= 128) return buffer;
    const ctx = getAudioContext();
    const out = ctx.createBuffer(ch, totalKept, sr);
    for (let c = 0; c < ch; c++) {
      const src = buffer.getChannelData(c);
      const dst = out.getChannelData(c);
      for (let j = 0; j < totalKept; j++) dst[j] = src[keepIndices[j]];
    }
    return out;
  }

  function makeDriveCurve(amount) {
    const k = amount * 28;
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  /**
   * Renders the full acoustic DSP modulation chain offline (EQ, drive, tremolo, breath, compression)
   * so both playback AND exported WAV carry the exact selected voice character & emotion modulation!
   */
  async function applyDspModulation(rawBuffer, dsp, options = {}) {
    const sr = rawBuffer.sampleRate || 44100;
    const flowMode = options.flowMode !== false;
    const trimmed = flowMode
      ? tightenFlowSilence(rawBuffer, Math.max(35, dsp.pauseMs || 65))
      : rawBuffer;

    const k = Math.max(0.15, Math.min(1.0, Number(options.intensity || 0.85)));
    const modId = options.modulationId || 'natural';
    // Unmistakable, natural Web Audio modulation deltas (used whenever server hasn't already run ffmpeg!)
    const MOD_WEB = {
      natural:    { st:  0.0, rate: 1.00, vol: 1.00, low:  0.0, mid:  0.0, high:  0.0, hp:   0, trF: 0.0, trD: 0.0,  breath: 0.0 },
      angry:      { st:  0.7, rate: 1.08, vol: 1.24, low: -0.8, mid:  2.8, high:  1.4, hp:  90, trF: 0.0, trD: 0.0,  breath: 0.0 },
      yelling:    { st:  1.5, rate: 1.12, vol: 1.38, low: -1.8, mid:  3.6, high:  2.2, hp: 140, trF: 0.0, trD: 0.0,  breath: 0.0 },
      smiling:    { st:  0.9, rate: 1.04, vol: 1.08, low: -0.6, mid:  1.2, high:  2.4, hp:   0, trF: 0.0, trD: 0.0,  breath: 0.0 },
      weeping:    { st: -0.7, rate: 0.89, vol: 0.76, low:  1.0, mid: -0.8, high: -1.4, hp:   0, trF: 4.8, trD: 0.14, breath: 0.0 },
      whispering: { st: -0.3, rate: 0.92, vol: 0.48, low: -6.5, mid:  1.2, high:  3.8, hp: 260, trF: 0.0, trD: 0.0,  breath: 0.16 },
      sad:        { st: -1.2, rate: 0.89, vol: 0.76, low:  1.8, mid: -0.8, high: -2.8, hp:   0, trF: 0.0, trD: 0.0,  breath: 0.0 },
      excited:    { st:  1.3, rate: 1.12, vol: 1.20, low: -0.8, mid:  1.8, high:  2.6, hp:   0, trF: 0.0, trD: 0.0,  breath: 0.0 },
      fearful:    { st:  1.0, rate: 1.10, vol: 0.85, low: -2.2, mid:  1.4, high:  1.6, hp: 130, trF: 7.2, trD: 0.10, breath: 0.0 },
      commanding: { st: -1.4, rate: 0.94, vol: 1.24, low:  3.2, mid:  1.5, high:  0.5, hp:   0, trF: 0.0, trD: 0.0,  breath: 0.0 }
    };
    const m = MOD_WEB[modId] || MOD_WEB.natural;
    const effSt = options.useModTable ? (m.st * k) : (dsp.pitchSemitones || 0);
    const effRate = options.useModTable ? (1 + (m.rate - 1) * k) : 1.0;
    const playbackFactor = options.skipPitchShift
      ? 1.0
      : Math.max(0.76, Math.min(1.36, Math.pow(2, effSt / 12) * effRate));

    const outLength = Math.max(256, Math.ceil(trimmed.length / playbackFactor) + Math.floor(sr * 0.08));
    const offline = new OfflineAudioContext(trimmed.numberOfChannels, outLength, sr);

    const src = offline.createBufferSource();
    src.buffer = trimmed;
    src.playbackRate.value = playbackFactor;

    let node = src;

    if (options.useModTable && m.hp > 0) {
      const hp = offline.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = m.hp;
      node.connect(hp);
      node = hp;
    }

    // 3-band voice coloration EQ
    const low = offline.createBiquadFilter();
    low.type = 'lowshelf';
    low.frequency.value = 220;
    low.gain.value = Math.max(-14, Math.min(12, options.useModTable ? m.low * k : (dsp.lowGain || 0)));
    node.connect(low);
    node = low;

    const mid = offline.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = 1600;
    mid.Q.value = 1.1;
    mid.gain.value = Math.max(-10, Math.min(12, options.useModTable ? m.mid * k : (dsp.midGain || 0)));
    node.connect(mid);
    node = mid;

    const high = offline.createBiquadFilter();
    high.type = 'highshelf';
    high.frequency.value = 3900;
    high.gain.value = Math.max(-10, Math.min(12, options.useModTable ? m.high * k : (dsp.highGain || 0)));
    node.connect(high);
    node = high;

    // Subtle vocal rasp/drive for angry/yelling/rustic personas
    if ((dsp.drive || 0) > 0.03) {
      const shaper = offline.createWaveShaper();
      shaper.curve = makeDriveCurve(dsp.drive);
      shaper.oversample = '2x';
      node.connect(shaper);
      node = shaper;
    }

    // Dynamics compressor for broadcast consistency
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -24 + (1 - (dsp.compress || 0.35)) * 14;
    comp.knee.value = 12;
    comp.ratio.value = 2 + (dsp.compress || 0.35) * 6;
    comp.attack.value = 0.006;
    comp.release.value = 0.14;
    node.connect(comp);
    node = comp;

    // Tremolo / emotional vibrato (weeping, fearful, elder voices)
    const modGain = offline.createGain();
    modGain.gain.value = 1.0;
    const tFreq = options.useModTable ? m.trF : (dsp.tremoloFreq || 0);
    const tDepth = options.useModTable ? (m.trD * k) : (dsp.tremoloDepth || 0);
    if (tDepth > 0.02 && tFreq > 0.5) {
      const lfo = offline.createOscillator();
      const lfoGain = offline.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = tFreq;
      lfoGain.gain.value = Math.min(0.36, tDepth);
      lfo.connect(lfoGain);
      lfoGain.connect(modGain.gain);
      lfo.start(0);
    }
    node.connect(modGain);
    node = modGain;

    // Subtle airy breath texture for whispering / weeping
    const bAmt = options.useModTable ? (m.breath * k) : (dsp.breath || 0);
    if (bAmt > 0.14) {
      const noiseBuf = offline.createBuffer(1, outLength, sr);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < outLength; i++) ch[i] = (Math.random() * 2 - 1) * 0.45;
      const noise = offline.createBufferSource();
      noise.buffer = noiseBuf;
      const bp = offline.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 3400;
      bp.Q.value = 0.7;
      const nGain = offline.createGain();
      nGain.gain.value = Math.min(0.08, (bAmt - 0.12) * 0.11);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(offline.destination);
      noise.start(0);
    }

    const master = offline.createGain();
    master.gain.value = options.useModTable
      ? Math.max(0.32, Math.min(1.55, 1 + (m.vol - 1) * k))
      : Math.max(0.35, Math.min(1.45, dsp.volume || 1.0));
    node.connect(master);
    master.connect(offline.destination);

    src.start(0);
    return await offline.startRendering();
  }

  /**
   * Calls Local MIK Server (/api/synthesize) — already applies ffmpeg DSP & Telugu neural TTS!
   */
  async function synthLocal(params) {
    const cfg = loadConfig();
    const baseUrl = (cfg.localUrl || 'http://127.0.0.1:8787').replace(/\/+$/, '');
    const res = await fetch(`${baseUrl}/api/synthesize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: params.processedText,
        voiceId: params.voice.id,
        modulation: params.modulation.id,
        dialect: params.dialect.id,
        intensity: params.intensity,
        flowMode: params.flowMode,
        humanMode: params.humanMode !== false,
        pauseMs: params.dsp.pauseMs,
        overrides: params.overrides,
        provider: params.localBackendProvider || 'auto',
        voiceOverride: params.voiceOverride || undefined,
        format: 'wav',
        apiKeys: {
          sarvam: cfg.sarvamKey || undefined,
          gemini: cfg.geminiKey || undefined,
          elevenlabs: cfg.elevenKey || undefined,
          google: cfg.googleKey || undefined,
          azure: cfg.azureKey || undefined,
          azureRegion: cfg.azureRegion || 'centralindia'
        }
      })
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      throw new Error(`Local server error (${res.status}): ${errText}`);
    }
    const engineUsed = res.headers.get('X-MIK-Engine') || 'local-server';
    const blob = await res.blob();
    const arrayBuf = await blob.arrayBuffer();
    const ctx = getAudioContext();
    const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
    return { buffer: decoded, blob, engine: `local:${engineUsed}` };
  }

  /**
   * Direct Sarvam AI Bulbul v3 (37 verified human-sounding Telugu speakers!)
   * Note: api.sarvam.ai does NOT send browser CORS headers for https:// web apps.
   * So if the Local MIK Server (127.0.0.1:8787) is running, we route Sarvam through it automatically!
   */
  async function synthSarvam(params) {
    const cfg = loadConfig();
    const cleanKey = (cfg.sarvamKey || '').trim();
    if (!cleanKey) throw new Error('Sarvam AI API key not configured.');

    // Always prefer Local MIK Server proxy for Sarvam (surfaces exact HTTP 400/403/429 errors without browser CORS masking!)
    if (!localServerOnline) {
      await probeLocalServer(cfg.localUrl);
    }
    if (localServerOnline) {
      return await synthLocal(Object.assign({}, params, { localBackendProvider: 'sarvam' }));
    }

    const speaker = (params.voice.providerHints && params.voice.providerHints.sarvam) || (params.voice.gender === 'female' ? 'shruti' : 'shubh');
    const tempMap = {
      natural: 0.6, smiling: 0.72, excited: 0.85, angry: 0.8, yelling: 0.9,
      weeping: 0.78, sad: 0.55, whispering: 0.5, fearful: 0.8, commanding: 0.5
    };
    const attempts = [
      {
        model: 'bulbul:v3',
        body: {
          text: params.processedText,
          target_language_code: 'te-IN',
          speaker,
          pace: Math.max(0.75, Math.min(1.25, params.dsp.rate)),
          temperature: tempMap[params.modulation.id] || 0.65,
          speech_sample_rate: 24000,
          model: 'bulbul:v3'
        }
      },
      {
        model: 'bulbul:v3',
        body: { text: params.processedText, target_language_code: 'te-IN', speaker, model: 'bulbul:v3' }
      },
      {
        model: 'bulbul:v2',
        body: {
          inputs: [params.processedText],
          target_language_code: 'te-IN',
          speaker: params.voice.gender === 'female' ? 'anushka' : 'abhilash',
          model: 'bulbul:v2'
        }
      }
    ];

    let lastErr = null;
    for (let i = 0; i < attempts.length; i++) {
      const att = attempts[i];
      let res;
      try {
        res = await fetch('https://api.sarvam.ai/text-to-speech', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-subscription-key': cleanKey
          },
          body: JSON.stringify(att.body)
        });
      } catch {
        // Sarvam's OPTIONS allows CORS, but Sarvam OMITS CORS headers on HTTP 400/403/429 error responses!
        throw new Error(
          'Sarvam AI rejected the request or masked its error behind CORS (common causes: invalid/expired API key, zero credits, or account limit). ' +
          'Run `mik-voice-server` on Linux and click "Test Key" in Providers to see Sarvam\'s exact error message!'
        );
      }
      if (res.ok) {
        const data = await res.json();
        const audioB64 = data.audios && data.audios[0];
        if (!audioB64) throw new Error('Sarvam AI returned no audio payload.');
        const ab = base64ToArrayBuffer(audioB64);
        const ctx = getAudioContext();
        const decoded = await ctx.decodeAudioData(ab.slice(0));
        const finalBuf = params.modulation && params.modulation.id !== 'natural'
          ? await applyDspModulation(decoded, params.dsp, { flowMode: false, useModTable: true, modulationId: params.modulation.id, intensity: params.intensity })
          : decoded;
        return { buffer: finalBuf, blob: audioBufferToWavBlob(finalBuf), engine: `sarvam-${att.model}:${att.body.speaker}` };
      }
      const errBody = await res.text().catch(() => '');
      try {
        const parsed = JSON.parse(errBody);
        const msg = parsed?.error?.message || parsed?.detail || errBody;
        lastErr = new Error(`Sarvam AI HTTP ${res.status}: ${msg}`);
      } catch {
        lastErr = new Error(`Sarvam AI HTTP ${res.status}: ${errBody || res.statusText}`);
      }
      if (res.status !== 400 && res.status !== 422) throw lastErr;
    }
    throw lastErr || new Error('Sarvam AI synthesis failed.');
  }

  /**
   * Direct Google Gemini 2.5 Flash TTS — Full 30 real expressive human voices!
   * Delivers authentic Andhra Telugu acting (smiling, crying, yelling, whispering, age tone)
   * with ZERO artificial robotic DSP.
   */
  async function synthGemini(params) {
    const cfg = loadConfig();
    if (!cfg.geminiKey) throw new Error('Gemini API key not configured.');
    const voiceName = (params.voice.providerHints && params.voice.providerHints.gemini)
      || (params.voice.gender === 'female' ? 'Aoede' : 'Charon');
    const prompt = [
      'You are an experienced Telugu film/radio voice actor from Andhra Pradesh.',
      'Sound 100% like a real human speaking naturally — genuine breath, warmth, organic rhythm, zero robotic or announcer stiffness.',
      global.MIK_PROSODY.buildStylePrompt(
        params.text, params.voice, params.modulation, params.dialect,
        { flowMode: params.flowMode, pauseMs: params.dsp.pauseMs }
      )
    ].join('\n');
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(cfg.geminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName } }
            }
          }
        })
      }
    );
    if (!res.ok) throw new Error(`Gemini TTS error (${res.status}): ${await res.text()}`);
    const json = await res.json();
    const part = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!part?.data) throw new Error('Gemini TTS returned no audio data.');
    const pcmAb = base64ToArrayBuffer(part.data);
    const wavBlobRaw = pcm16ToWavBlob(pcmAb, 24000, 1);
    const ctx = getAudioContext();
    const decoded = await ctx.decodeAudioData(await wavBlobRaw.arrayBuffer());
    const finalBuf = params.modulation && params.modulation.id !== 'natural'
      ? await applyDspModulation(decoded, params.dsp, { flowMode: false, useModTable: true, modulationId: params.modulation.id, intensity: params.intensity })
      : decoded;
    return { buffer: finalBuf, blob: audioBufferToWavBlob(finalBuf), engine: `gemini-2.5-tts:${voiceName}` };
  }

  /**
   * Direct Azure Cognitive Services Neural Telugu Speech (clean human mode by default)
   */
  async function synthAzure(params) {
    const cfg = loadConfig();
    if (!cfg.azureKey) throw new Error('Azure Speech key not configured.');
    const region = cfg.azureRegion || 'centralindia';
    const ssml = global.MIK_PROSODY.buildSSML(
      params.text, params.voice, params.modulation, params.dialect, params.dsp,
      { flowMode: params.flowMode, intensity: params.intensity }
    );
    const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': cfg.azureKey,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm'
      },
      body: ssml
    });
    if (!res.ok) throw new Error(`Azure Speech error (${res.status}): ${await res.text()}`);
    const ab = await res.arrayBuffer();
    const ctx = getAudioContext();
    const decoded = await ctx.decodeAudioData(ab.slice(0));
    const finalBuf = params.modulation && params.modulation.id !== 'natural'
      ? await applyDspModulation(decoded, params.dsp, { flowMode: false, useModTable: true, modulationId: params.modulation.id, intensity: params.intensity })
      : decoded;
    return { buffer: finalBuf, blob: audioBufferToWavBlob(finalBuf), engine: 'azure-neural-te-IN' };
  }

  /**
   * Direct Google Cloud TTS — uses Chirp 3: HD conversational Telugu models (30 distinct human voices!)
   * with automatic clean fallback to Standard-A/B/C/D if needed. Zero artificial pitch distortion.
   */
  async function synthGoogle(params) {
    const cfg = loadConfig();
    if (!cfg.googleKey) throw new Error('Google Cloud TTS key not configured.');
    const chirpName = (params.voice.providerHints && params.voice.providerHints.google) || 'te-IN-Chirp3-HD-Aoede';
    const stdName = (params.voice.providerHints && params.voice.providerHints.googleStandard) || 'te-IN-Standard-A';

    const tryVoice = async (voiceName, isChirp) => {
      const audioConfig = {
        audioEncoding: 'LINEAR16',
        speakingRate: Math.max(0.75, Math.min(1.25, params.dsp.rate))
      };
      // Never pass manual pitch override to Chirp3-HD — preserves natural human intonation
      if (!isChirp) audioConfig.pitch = Math.max(-8, Math.min(8, params.dsp.pitchSemitones * 0.5));
      return await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(cfg.googleKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            input: { text: params.processedText },
            voice: { languageCode: 'te-IN', name: voiceName },
            audioConfig
          })
        }
      );
    };

    let usedName = chirpName;
    let res = await tryVoice(chirpName, chirpName.includes('Chirp3-HD'));
    if (!res.ok) {
      usedName = stdName;
      res = await tryVoice(stdName, false);
    }
    if (!res.ok) throw new Error(`Google Cloud TTS error (${res.status}): ${await res.text()}`);
    const data = await res.json();
    const ab = base64ToArrayBuffer(data.audioContent);
    const ctx = getAudioContext();
    const decoded = await ctx.decodeAudioData(ab.slice(0));
    const finalBuf = params.modulation && params.modulation.id !== 'natural'
      ? await applyDspModulation(decoded, params.dsp, { flowMode: false, useModTable: true, modulationId: params.modulation.id, intensity: params.intensity })
      : decoded;
    return { buffer: finalBuf, blob: audioBufferToWavBlob(finalBuf), engine: `google:${usedName}` };
  }

  /**
   * Direct ElevenLabs Multilingual v2 (clean human mode by default)
   */
  async function synthEleven(params) {
    const cfg = loadConfig();
    if (!cfg.elevenKey) throw new Error('ElevenLabs API key not configured.');
    const vid = params.voice.gender === 'female' ? cfg.elevenVoiceFemale : cfg.elevenVoiceMale;
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vid)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': cfg.elevenKey
      },
      body: JSON.stringify({
        text: params.processedText,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: params.modulation.id === 'natural' ? 0.58 : 0.34,
          similarity_boost: 0.82,
          style: Math.max(0.2, Math.min(0.95, params.intensity)),
          use_speaker_boost: true
        }
      })
    });
    if (!res.ok) throw new Error(`ElevenLabs error (${res.status}): ${await res.text()}`);
    const ab = await res.arrayBuffer();
    const ctx = getAudioContext();
    const decoded = await ctx.decodeAudioData(ab.slice(0));
    const finalBuf = params.modulation && params.modulation.id !== 'natural'
      ? await applyDspModulation(decoded, params.dsp, { flowMode: false, useModTable: true, modulationId: params.modulation.id, intensity: params.intensity })
      : decoded;
    return { buffer: finalBuf, blob: audioBufferToWavBlob(finalBuf), engine: 'elevenlabs-multilingual-v2' };
  }

  /**
   * Real Google Telugu TTS stream (zero API key!) using translate.googleapis.com/translate_tts.
   * Splits dialogue into smooth Telugu chunks (<=170 chars) and plays them seamlessly back-to-back
   * with proper speaking rate adjustment. Never uses an English fallback voice!
   */
  function speakWithGoogleWebTts(params, onEnd) {
    return new Promise(async (resolve, reject) => {
      stopAll();
      htmlAudioAborted = false;
      const chunks = global.MIK_TELUGU_LEXICON
        ? global.MIK_TELUGU_LEXICON.chunkTeluguForTts(params.processedText, 165)
        : [params.processedText];

      const startedAt = performance.now();
      const rate = params.humanMode !== false ? 1.0 : Math.max(0.85, Math.min(1.2, params.dsp.rate || 1.0));
      const volume = Math.max(0.35, Math.min(1.0, params.dsp.volume || 1.0));

      try {
        for (let i = 0; i < chunks.length; i++) {
          if (htmlAudioAborted) break;
          const q = encodeURIComponent(chunks[i]);
          const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=te&q=${q}`;
          await new Promise((resChunk, rejChunk) => {
            const audio = new Audio();
            audio.referrerPolicy = 'no-referrer';
            audio.preload = 'auto';
            audio.volume = volume;
            audio.src = url;
            currentHtmlAudio = audio;
            let rateApplied = false;
            audio.addEventListener('loadedmetadata', () => {
              if (!rateApplied) {
                rateApplied = true;
                try { audio.preservesPitch = true; } catch {}
                audio.playbackRate = rate;
              }
            });
            audio.onended = () => {
              currentHtmlAudio = null;
              resChunk();
            };
            audio.onerror = () => {
              currentHtmlAudio = null;
              rejChunk(new Error('Google Telugu stream unreachable in this browser.'));
            };
            const p = audio.play();
            if (p && typeof p.catch === 'function') {
              p.catch((err) => {
                currentHtmlAudio = null;
                rejChunk(new Error(`Audio playback blocked or offline (${err.message}).`));
              });
            }
          });
        }
        const dur = (performance.now() - startedAt) / 1000;
        if (onEnd) onEnd(dur);
        resolve({
          engine: 'google-translate-preview',
          duration: Number(dur.toFixed(2)),
          hasTeluguVoice: true,
          isPreviewOnly: true,
          isLiveSpeech: true
        });
      } catch (err) {
        // Clean fallback to verified built-in Telugu character sample MP3 (never silent failure!)
        try {
          const sampleRes = await fetch(`assets/samples/${params.voice.categoryId}.mp3`);
          if (sampleRes.ok) {
            const blob = await sampleRes.blob();
            const ab = await blob.arrayBuffer();
            const ctx = getAudioContext();
            const decoded = await ctx.decodeAudioData(ab.slice(0));
            const processed = params.modulation && params.modulation.id !== 'natural'
              ? await applyDspModulation(decoded, params.dsp, {
                  flowMode: false,
                  useModTable: true,
                  modulationId: params.modulation.id,
                  intensity: params.intensity
                })
              : decoded;
            resolve({
              buffer: processed,
              blob: audioBufferToWavBlob(processed),
              engine: `built-in-sample:${params.voice.categoryId}:${params.modulation.id}`,
              isPreviewOnly: true
            });
            return;
          }
        } catch {}
        reject(new Error('Google Telugu stream unreachable in this browser. Launch the MIK Linux app (built-in server) or add a Gemini / Sarvam AI / Chirp 3 HD key in Providers for live synthesis.'));
      }
    });
  }

  /**
   * Browser Web Speech API — STRICTLY requires a genuine te-IN / Telugu voice.
   * Refuses to feed Telugu script into an English/Hindi voice (which produces gibberish).
   */
  function speakWithBrowserSpeech(params, onEnd, onBoundary) {
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in global)) {
        return reject(new Error('Web Speech API unavailable. Switching to Google Telugu TTS or Local Server is recommended.'));
      }
      const teVoices = listBrowserTeluguVoices();
      if (!teVoices.length) {
        // Automatically use real Google Telugu TTS instead of broken English pronunciation!
        return speakWithGoogleWebTts(params, onEnd).then(resolve).catch(reject);
      }

      global.speechSynthesis.cancel();
      const picked = teVoices[params.voice.gender === 'female' ? Math.min(1, teVoices.length - 1) : 0];
      const utter = new SpeechSynthesisUtterance(params.processedText);
      utter.lang = 'te-IN';
      utter.voice = picked;
      utter.rate = Math.max(0.55, Math.min(1.6, params.dsp.rate));
      utter.pitch = Math.max(0.45, Math.min(1.9, 1.0 + params.dsp.pitchSemitones / 10));
      utter.volume = Math.max(0.2, Math.min(1.0, params.dsp.volume));

      const startedAt = performance.now();
      utter.onboundary = () => { if (onBoundary) onBoundary(); };
      utter.onend = () => {
        const dur = (performance.now() - startedAt) / 1000;
        if (onEnd) onEnd(dur);
        resolve({
          engine: `browser:${picked.name}`,
          duration: Number(dur.toFixed(2)),
          hasTeluguVoice: true,
          isLiveSpeech: true
        });
      };
      utter.onerror = (ev) => {
        if (ev.error === 'interrupted' || ev.error === 'canceled') {
          resolve({ engine: 'browser:stopped', duration: 0, hasTeluguVoice: true, isLiveSpeech: true });
        } else {
          reject(new Error(`Browser Telugu speech error: ${ev.error}`));
        }
      };
      global.speechSynthesis.speak(utter);
    });
  }

  let currentBlobUrl = null;

  /**
   * Unlocks Web Audio immediately inside a synchronous user click gesture.
   */
  function unlockAudio() {
    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      // Tiny silent buffer prime for WebKit2 / Safari
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch {}
  }

  /**
   * Plays audio reliably using HTML5 <audio> (best cross-browser & Bluetooth/PipeWire support)
   * with WebKit2/Chrome native fallback through Local MIK Server (/api/play) if needed.
   */
  function playBlobReliable(blob, onEnded, onError) {
    stopAll();
    const player = document.getElementById('nativeAudioPlayer') || new Audio();
    if (currentBlobUrl) {
      try { URL.revokeObjectURL(currentBlobUrl); } catch {}
    }
    const url = URL.createObjectURL(blob);
    currentBlobUrl = url;
    player.src = url;
    player.volume = 1.0;
    player.classList?.remove('hidden');
    currentHtmlAudio = player;
    player.onended = () => {
      if (currentHtmlAudio === player) currentHtmlAudio = null;
      if (onEnded) onEnded();
    };
    player.onerror = () => {
      if (currentHtmlAudio === player) currentHtmlAudio = null;
      if (onError) onError(new Error('Browser audio element failed to decode/play audio.'));
    };
    const p = player.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        // Fallback: if local MIK server is online, play directly through PipeWire/PulseAudio speakers!
        if (localServerOnline) {
          playViaLocalServer(blob).then((ok) => {
            if (ok) {
              if (onEnded) setTimeout(onEnded, 500);
            } else if (onError) {
              onError(err);
            }
          });
        } else if (onError) {
          onError(err);
        }
      });
    }
    return player;
  }

  async function playViaLocalServer(blob) {
    try {
      const cfg = loadConfig();
      const baseUrl = (cfg.localUrl || 'http://127.0.0.1:8787').replace(/\/+$/, '');
      const buf = await blob.arrayBuffer();
      const res = await fetch(`${baseUrl}/api/play`, {
        method: 'POST',
        headers: { 'Content-Type': blob.type || 'audio/wav' },
        body: buf
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  /**
   * Plays an AudioBuffer through a live AnalyserNode for the console waveform meter.
   * Always resumes AudioContext first so WebKit2 / Chrome never silently drop audio.
   */
  function playAudioBuffer(buffer, onEnded) {
    stopAll();
    const ctx = getAudioContext();
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    analyser.connect(ctx.destination);
    currentSource = src;
    currentAnalyser = analyser;
    src.onended = () => {
      if (currentSource === src) {
        currentSource = null;
        currentAnalyser = null;
      }
      if (onEnded) onEnded();
    };
    src.start(0);
    return { analyser, duration: buffer.duration };
  }

  function stopAll() {
    htmlAudioAborted = true;
    if (currentHtmlAudio) {
      try {
        currentHtmlAudio.pause();
        currentHtmlAudio.currentTime = 0;
      } catch {}
      currentHtmlAudio = null;
    }
    if (currentSource) {
      try { currentSource.stop(); } catch {}
      currentSource = null;
      currentAnalyser = null;
    }
    if (localServerOnline) {
      const cfg = loadConfig();
      const baseUrl = (cfg.localUrl || 'http://127.0.0.1:8787').replace(/\/+$/, '');
      fetch(`${baseUrl}/api/stop-audio`, { method: 'POST' }).catch(() => {});
    }
    if ('speechSynthesis' in global) {
      try { global.speechSynthesis.cancel(); } catch {}
    }
  }

  function getAnalyserData() {
    if (!currentAnalyser) return null;
    const arr = new Uint8Array(currentAnalyser.frequencyBinCount);
    currentAnalyser.getByteFrequencyData(arr);
    return arr;
  }

  /**
   * Stitches multiple AudioBuffers (Scene Script) seamlessly with custom inter-line gap.
   */
  function stitchBuffers(items) {
    if (!items.length) return null;
    const sr = items[0].buffer.sampleRate;
    let totalLen = 0;
    items.forEach((it, idx) => {
      totalLen += it.buffer.length;
      if (idx < items.length - 1) totalLen += Math.floor((sr * Math.max(0, it.gapMs || 0)) / 1000);
    });
    const ctx = getAudioContext();
    const out = ctx.createBuffer(1, totalLen, sr);
    const dst = out.getChannelData(0);
    let offset = 0;
    items.forEach((it, idx) => {
      const ch0 = it.buffer.getChannelData(0);
      dst.set(ch0, offset);
      offset += ch0.length;
      if (idx < items.length - 1) offset += Math.floor((sr * Math.max(0, it.gapMs || 0)) / 1000);
    });
    return out;
  }

  /**
   * Main synthesis entrypoint.
   */
  async function synthesize(request, callbacks = {}) {
    const ov = request.voiceOverride || null;
    const provider = ov && ov.provider ? ov.provider : resolveProvider(request.provider);
    const mergedVoice = ov && ov.modelId
      ? Object.assign({}, request.voice, {
          gender: (ov.provider === 'google-web' && ov.modelId === 'male') ? 'male' : (ov.provider === 'google-web' && (ov.modelId === 'female' || ov.modelId === 'child') ? 'female' : request.voice.gender),
          providerHints: Object.assign({}, request.voice.providerHints, {
            [ov.provider === 'edge-tts' ? 'edge' : ov.provider]: ov.modelId
          })
        })
      : request.voice;
    const processedText = global.MIK_PROSODY.normalizeTeluguFlow(request.text, {
      flowMode: request.flowMode,
      pauseMs: request.dsp.pauseMs,
      convertTenglish: request.convertTenglish !== false,
      andhraPhonetics: request.andhraPhonetics !== false,
      modulationId: request.modulation ? request.modulation.id : 'natural'
    });
    const params = Object.assign({}, request, { voice: mergedVoice, processedText, voiceOverride: ov });

    if (provider === 'edge-tts' || provider === 'espeak-ng' || provider === 'mms-tts') {
      if (!localServerOnline) await probeLocalServer();
      if (!localServerOnline) {
        throw new Error(`${provider} runs on the Local MIK Linux Server (127.0.0.1:8787). Start mik-voice-studio or mik-voice-server to audition this free model.`);
      }
      return await synthLocal(Object.assign({}, params, { localBackendProvider: provider }));
    }
    if (provider === 'google-web') {
      if (localServerOnline && ov && ov.modelId) {
        return await synthLocal(Object.assign({}, params, { localBackendProvider: 'google-web' }));
      }
      return await speakWithGoogleWebTts(params, callbacks.onEnd);
    }
    if (provider === 'browser') {
      return await speakWithBrowserSpeech(params, callbacks.onEnd, callbacks.onBoundary);
    }
    if (provider === 'local') return await synthLocal(params);
    if (provider === 'sarvam') return await synthSarvam(params);
    if (provider === 'gemini') return await synthGemini(params);
    if (provider === 'azure') return await synthAzure(params);
    if (provider === 'google') return await synthGoogle(params);
    if (provider === 'elevenlabs') return await synthEleven(params);
    return await speakWithGoogleWebTts(params, callbacks.onEnd);
  }

  function listBrowserTeluguVoices() {
    if (!('speechSynthesis' in global)) return [];
    return (global.speechSynthesis.getVoices() || []).filter((v) =>
      /\bte([-_]IN)?\b|telugu|తెలుగు/i.test(`${v.lang || ''} ${v.name || ''}`)
    );
  }

  const API = {
    DEFAULT_CONFIG,
    loadConfig,
    saveConfig,
    probeLocalServer,
    isLocalOnline: () => localServerOnline,
    getLocalInfo: () => localServerInfo,
    resolveProvider,
    synthesize,
    unlockAudio,
    playBlobReliable,
    playViaLocalServer,
    playAudioBuffer,
    stopAll,
    getAnalyserData,
    applyDspModulation,
    audioBufferToWavBlob,
    stitchBuffers,
    listBrowserTeluguVoices
  };

  global.MIK_AUDIO = API;
})(typeof window !== 'undefined' ? window : globalThis);
