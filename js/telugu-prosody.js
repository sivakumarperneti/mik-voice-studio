/**
 * MIK Voice Studio — Andhra Telugu Prosody & Zero-Pause Dialogue Flow Engine
 * Normalizes punctuation/spacing so TTS engines speak smooth, continuous Andhra Telugu
 * without robotic mid-sentence pauses, and builds SSML + AI style prompts.
 */

(function (global) {
  'use strict';

  const QUICK_PHRASES = [
    { label: 'Greeting (Andhra)', text: 'నమస్కారమండీ ఎలా ఉన్నారు అంతా బాగున్నారా!' },
    { label: 'Urgent Call', text: 'అరేయ్ ఒక్క నిమిషం ఆగండి ఇటువైపు తొందరగా రండి!' },
    { label: 'Warm Welcome', text: 'రాండి రాండి లోపలికి రాండి కాఫీ తాగుతూ మాట్లాడుకుందాం.' },
    { label: 'Emotional Plea', text: 'దయచేసి నన్ను అపార్థం చేసుకోకండి నా పరిస్థితి ఒక్కసారి అర్థం చేసుకోండి.' },
    { label: 'Angry Confront', text: 'ఇంకోసారి ఆ మాట అన్నావంటే బాగోదు నా మాట స్పష్టంగా విను!' },
    { label: 'Hushed Secret', text: 'సైలెంట్‌గా ఉండండి ఎవరూ వినకుండా నెమ్మదిగా చెప్పాలి.' }
  ];

  const COMMON_ABBREVIATIONS = [
    [/\bDr\.\s*/gi, 'డాక్టర్ '],
    [/\bMr\.\s*/gi, 'శ్రీ '],
    [/\bMrs\.\s*/gi, 'శ్రీమతి '],
    [/\bMs\.\s*/gi, 'కుమారి '],
    [/\bNo\.\s*/gi, 'నంబర్ '],
    [/\bRs\.?\s*/gi, 'రూపాయలు '],
    [/\b₹\s*/g, 'రూపాయలు '],
    [/\bAM\b/g, 'ఉదయం'],
    [/\bPM\b/g, 'సాయంత్రం']
  ];

  /**
   * Normalizes Telugu text for smooth, pause-free dialogue flow.
   * Uses MIK_TELUGU_LEXICON for number-to-Telugu-words, Tenglish loanword conversion,
   * and Andhra sandhi cleanup when available.
   */
  function normalizeTeluguFlow(rawText, options = {}) {
    const flowMode = options.flowMode !== false; // default ON: seamless flow without pauses
    const pauseMs = Number(options.pauseMs !== undefined ? options.pauseMs : 80);

    let text = String(rawText || '').trim();
    if (!text) return '';

    // Deep Telugu understanding: convert Tenglish/numbers/abbreviations/sandhi
    if (global.MIK_TELUGU_LEXICON) {
      text = global.MIK_TELUGU_LEXICON.prepareTeluguSpeech(text, {
        convertTenglish: options.convertTenglish !== false
      });
    } else {
      COMMON_ABBREVIATIONS.forEach(([pattern, replacement]) => {
        text = text.replace(pattern, replacement);
      });
    }

    // Collapse ellipses, double dashes, repeated punctuation that trigger long silences
    text = text.replace(/\.{2,}|…+/g, flowMode ? ' ' : ', ');
    text = text.replace(/[–—]{1,}|-{2,}/g, ' ');
    text = text.replace(/[\r\n]+/g, flowMode ? ' ' : '. ');
    text = text.replace(/\s*([,;:|])\s*/g, flowMode && pauseMs <= 120 ? ' ' : '$1 ');
    text = text.replace(/([!?।.]){2,}/g, '$1');

    // In strict zero-pause flow mode, strip inner commas/periods between short clauses
    if (flowMode && pauseMs <= 60) {
      text = text.replace(/[,;]/g, ' ');
      text = text.replace(/\.(?=\s+\S)/g, ' ');
    } else if (flowMode && pauseMs <= 180) {
      text = text.replace(/[,;]/g, ' ');
    }

    // Normalize whitespace & invisible artifacts
    text = text.replace(/\u200B|\uFEFF/g, '');
    text = text.replace(/[ \t]{2,}/g, ' ').trim();
    return text;
  }

  /**
   * Splits dialogue into natural breath clauses for Web Speech fallback / timeline estimation.
   */
  function splitClauses(text, flowMode = true) {
    const cleaned = normalizeTeluguFlow(text, { flowMode, pauseMs: flowMode ? 60 : 280 });
    if (!cleaned) return [];
    if (flowMode) {
      // Keep short clauses joined so speech synthesis flows smoothly without hard resets
      return [cleaned];
    }
    return cleaned.split(/(?<=[.!?।])\s+/).filter(Boolean);
  }

  /**
   * Estimates speaking duration in seconds for Telugu characters (syllable-weighted).
   */
  function estimateDurationSeconds(text, rate = 1.0) {
    const cleaned = String(text || '').trim();
    if (!cleaned) return 0;
    const words = cleaned.split(/\s+/).length;
    const chars = cleaned.length;
    // Telugu averages slightly more characters per syllable due to vowel signs/virama
    const baseSec = Math.max(words * 0.44, chars * 0.068);
    return Number((baseSec / Math.max(0.5, rate)).toFixed(2));
  }

  /**
   * Builds SSML suitable for Edge TTS / Azure Speech / Google Cloud TTS.
   */
  function buildSSML(text, voice, modulation, dialect, dsp, options = {}) {
    const processed = normalizeTeluguFlow(text, {
      flowMode: options.flowMode !== false,
      pauseMs: dsp.pauseMs
    });
    const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const ratePct = `${dsp.rate >= 1 ? '+' : ''}${Math.round((dsp.rate - 1) * 100)}%`;
    const pitchPct = `${dsp.pitchSemitones >= 0 ? '+' : ''}${Math.round(dsp.pitchSemitones * 4)}%`;
    const volumeStr = modulation && modulation.ssml ? modulation.ssml.volume : 'default';
    const edgeVoice = (voice && voice.providerHints && voice.providerHints.edge) || 'te-IN-MohanNeural';
    const style = modulation && modulation.ssml ? modulation.ssml.style : 'chat';

    return [
      `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="te-IN">`,
      `  <voice name="${edgeVoice}">`,
      `    <mstts:express-as style="${style}" styledegree="${Math.max(0.5, Math.min(2, (options.intensity || 0.85) * 1.6)).toFixed(2)}">`,
      `      <prosody rate="${ratePct}" pitch="${pitchPct}" volume="${volumeStr}">`,
      `        ${escapeXml(processed)}`,
      `      </prosody>`,
      `    </mstts:express-as>`,
      `  </voice>`,
      `</speak>`
    ].join('\n');
  }

  /**
   * Builds a rich natural-language voice direction prompt for Gemini TTS / LLM audio models.
   */
  function buildStylePrompt(text, voice, modulation, dialect, options = {}) {
    const processed = normalizeTeluguFlow(text, {
      flowMode: options.flowMode !== false,
      pauseMs: options.pauseMs !== undefined ? options.pauseMs : 60
    });
    const flowLine = options.flowMode !== false
      ? 'Deliver in continuous, seamless dialogue flow with zero awkward pauses between phrases.'
      : `Use natural cinematic pacing with roughly ${options.pauseMs || 260}ms pauses between sentences.`;

    return [
      `Character: ${voice.name} (${voice.teluguName}) — ${voice.categoryLabel}, ${voice.ageRange}, ${voice.gender}.`,
      `Persona: ${voice.persona}.`,
      `Dialect: ${dialect ? dialect.promptCue : 'authentic Andhra Telugu'}.`,
      `Expression (${modulation.label} / ${modulation.teluguLabel}): ${modulation.promptCue}.`,
      flowLine,
      `Speak ONLY the following Telugu dialogue verbatim:`,
      `"${processed}"`
    ].join('\n');
  }

  const API = {
    QUICK_PHRASES,
    normalizeTeluguFlow,
    splitClauses,
    estimateDurationSeconds,
    buildSSML,
    buildStylePrompt
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  global.MIK_PROSODY = API;
})(typeof window !== 'undefined' ? window : globalThis);
