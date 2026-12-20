/**
 * MIK Voice Studio — Interactive Studio Console Controller
 */

(function () {
  'use strict';

  const V = window.MIK_VOICE_DATA;
  const FM = window.MIK_FREE_MODELS;
  const L = window.MIK_TELUGU_LEXICON;
  const P = window.MIK_PROSODY;
  const A = window.MIK_AUDIO;
  const I = window.MIK_INTEGRATION;

  const state = {
    view: 'console',
    voiceId: V.MIK_VOICES[0].id,
    modulationId: 'natural',
    dialectId: 'coastal_andhra',
    scriptLang: (localStorage.getItem('mik_script_lang_v1') === 'ti' ? 'ti' : 'te'),
    intensity: 0.85,
    flowMode: true,
    humanMode: true,
    overrides: {
      pitchOffset: 0,
      rateScale: 1.0,
      warmthOffset: 0,
      brightnessOffset: 0,
      breathOffset: 0,
      pauseMs: 60
    },
    filter: 'all',
    search: '',
    collapsedCats: new Set(),
    allCollapsed: false,
    quickCodeLang: 'js',
    hubCodeLang: 'js',
    lastBlob: null,
    lastBuffer: null,
    lastFilename: '',
    history: [],
    scene: [],
    sceneGapMs: 70,
    sceneBlob: null,
    auditionFilter: 'all',
    auditionSearch: '',
    isPlaying: false,
    animFrame: null
  };

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add('hidden'), 2400);
  }

  function currentVoice() {
    return V.getVoiceById(state.voiceId);
  }
  function currentMod() {
    return V.getModulationById(state.modulationId);
  }
  function currentDialect() {
    return V.getDialectById(state.dialectId);
  }
  function currentDsp() {
    return V.computeEffectiveDsp(currentVoice(), currentMod(), state.intensity, {
      pitchOffset: state.overrides.pitchOffset,
      rateScale: state.overrides.rateScale,
      warmthOffset: state.overrides.warmthOffset,
      brightnessOffset: state.overrides.brightnessOffset,
      breathOffset: state.overrides.breathOffset / 100,
      pauseMs: state.flowMode ? state.overrides.pauseMs : Math.max(220, state.overrides.pauseMs)
    });
  }

  function initials(name) {
    const parts = String(name || 'M').trim().split(/\s+/);
    return (parts[0][0] + (parts[1] ? parts[1][0] : (parts[0][1] || ''))).toUpperCase();
  }

  function switchView(viewId) {
    state.view = viewId;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewId);
    });
    document.querySelectorAll('.view').forEach((el) => {
      el.classList.toggle('active', el.id === `view-${viewId}`);
    });
    if (viewId === 'integration') renderIntegrationHub();
    if (viewId === 'providers') renderProvidersDiagnostics();
    if (viewId === 'scene') renderSceneLines();
  }

  function renderVoiceTree() {
    const tree = $('voiceTree');
    const q = state.search.trim().toLowerCase();
    const f = state.filter;
    let visibleVoices = 0;
    const html = [];
    let renderedMainHeader = false;
    let renderedSupportHeader = false;

    V.MIK_CATEGORIES.forEach((cat) => {
      const voices = V.MIK_VOICES.filter((v) => {
        if (v.categoryId !== cat.id) return false;
        if (f === 'main' && cat.groupTier !== 'main') return false;
        if (f === 'supporting' && cat.groupTier !== 'supporting') return false;
        if (f === 'male' && v.gender !== 'male') return false;
        if (f === 'female' && v.gender !== 'female') return false;
        if (['child', 'youth', 'student', 'adult', 'middle', 'elder'].includes(f) && v.ageGroup !== f) return false;
        if (q) {
          const hay = `${v.name} ${v.teluguName} ${v.id} ${v.persona} ${cat.label} ${cat.teluguLabel}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      });
      if (!voices.length) return;
      if (cat.groupTier === 'main' && !renderedMainHeader) {
        html.push('<div class="tier-divider"><span>Main Village Cast</span><span>13 roles</span></div>');
        renderedMainHeader = true;
      }
      if (cat.groupTier === 'supporting' && !renderedSupportHeader) {
        html.push('<div class="tier-divider supporting"><span>Extra Voices</span><span>6 groups</span></div>');
        renderedSupportHeader = true;
      }
      visibleVoices += voices.length;
      const collapsed = state.collapsedCats.has(cat.id) && !q;
      html.push(`
        <div class="cat-group ${collapsed ? 'collapsed' : ''}" data-cat="${cat.id}">
          <button class="cat-header" type="button" data-toggle-cat="${cat.id}">
            <div class="cat-title-wrap">
              <div class="cat-name"><span class="cat-dot" style="background:${cat.accent}"></span>${cat.label}${cat.groupTier === 'main' ? ' <span class="main-badge">MAIN</span>' : ''}</div>
              <div class="cat-sub">${cat.teluguLabel} · ${cat.ageRange}</div>
            </div>
            <span class="cat-meta">${voices.length}</span>
          </button>
          <div class="cat-items">
            ${voices.map((v) => `
              <button class="voice-item ${v.id === state.voiceId ? 'active' : ''}" type="button" data-voice-id="${v.id}">
                <div class="voice-item-main">
                  <div class="voice-item-name">${v.name} <span class="voice-item-te">${v.teluguName}</span></div>
                  <div class="voice-item-persona">${v.persona}</div>
                </div>
                <span class="voice-item-badge">${v.gender === 'male' ? '♂' : '♀'}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `);
    });

    tree.innerHTML = html.join('') || '<div class="empty-inline" style="padding:12px;">No voices match your filter.</div>';
    $('voiceCountLabel').textContent = `${visibleVoices} voices · ${V.MIK_CATEGORIES.length} groups`;
  }

  function renderModulationGrid() {
    const grid = $('modulationGrid');
    grid.innerHTML = V.MIK_MODULATIONS.map((m) => `
      <button
        type="button"
        class="mod-pad ${m.id === state.modulationId ? 'active' : ''}"
        style="--mod-color:${m.color}"
        data-mod-id="${m.id}"
      >
        <div class="mod-pad-top"><span>${m.label}</span><span class="mod-dot"></span></div>
        <div class="mod-pad-te">${m.teluguLabel}</div>
      </button>
    `).join('');
    $('activeModDesc').textContent = currentMod().description;
  }

  function renderDialectsAndPhrases() {
    const sel = $('dialectSelect');
    sel.innerHTML = V.MIK_DIALECTS.map((d) =>
      `<option value="${d.id}" ${d.id === state.dialectId ? 'selected' : ''}>${d.label} (${d.teluguLabel})</option>`
    ).join('');

    renderCharacterDropdown();

    const bar = $('phraseBar');
    bar.innerHTML = `<button id="loadSampleBtn" type="button" class="chip chip-accent">Load Character Line</button>` +
      P.QUICK_PHRASES.map((p, idx) =>
        `<button type="button" class="chip" data-phrase-idx="${idx}">${p.label}</button>`
      ).join('');

    const litSel = $('literatureSelect');
    if (litSel && L) {
      litSel.innerHTML = `<option value="">📚 Literature &amp; Padyalu...</option>` +
        L.LITERATURE_LIBRARY.map((item) =>
          `<option value="${item.id}">${item.category} — ${item.title}</option>`
        ).join('');
    }
  }

  function renderCharacterDropdown() {
    const dd = $('characterDropdown');
    if (!dd) return;
    const mainVoices = V.MIK_VOICES.filter((v) => v.isMainCast);
    const extraVoices = V.MIK_VOICES.filter((v) => !v.isMainCast);
    const optHtml = (v) =>
      `<option value="${v.id}" ${v.id === state.voiceId ? 'selected' : ''}>${v.name} — ${v.teluguName} (${v.categoryLabel}, ${v.ageRange})</option>`;
    dd.innerHTML =
      `<optgroup label="★ Main Village Cast (13 Roles · 65 Voices)">${mainVoices.map(optHtml).join('')}</optgroup>` +
      `<optgroup label="Extra &amp; Supporting Voices (6 Groups · 30 Voices)">${extraVoices.map(optHtml).join('')}</optgroup>`;
    dd.value = state.voiceId;
  }

  function renderActiveVoiceBanner() {
    const v = currentVoice();
    const av = $('activeAvatar');
    av.textContent = initials(v.name);
    av.style.background = `linear-gradient(135deg, ${v.accent}, #f5a623)`;
    $('activeVoiceName').textContent = v.name;
    $('activeVoiceTelugu').textContent = v.teluguName;
    $('activeVoiceAge').textContent = v.ageRange;
    $('activeVoiceGender').textContent = v.gender === 'male' ? 'Male' : 'Female';
    $('activeVoiceCategory').textContent = `${v.categoryLabel} (${v.categoryTelugu})`;
    $('activeVoicePersona').textContent = v.persona;
    $('activeVoiceId').textContent = v.id;
    const dd = $('characterDropdown');
    if (dd && dd.value !== v.id) dd.value = v.id;
    const h = v.providerHints || {};
    const badges = $('activeModelBadges');
    if (badges) {
      const f0 = v.ageSculpt ? v.ageSculpt.targetF0 : '';
      const lock = FM ? FM.getLockForVoice(v.id) : null;
      badges.innerHTML = [
        lock ? `<span class="model-chip" style="border-color:var(--amber);color:var(--amber);">LOCKED: <strong>${escapeHtml(lock.label)}</strong></span>` : '',
        `<span class="model-chip">Sarvam v3: <strong>${h.sarvam || '—'}</strong></span>`,
        `<span class="model-chip">Gemini 2.5: <strong>${h.gemini || '—'}</strong></span>`,
        `<span class="model-chip">Chirp 3 HD: <strong>${(h.google || '').replace('te-IN-Chirp3-HD-', '') || '—'}</strong></span>`,
        f0 ? `<span class="model-chip">Age F0: <strong>${f0}</strong></span>` : ''
      ].join('');
    }
    renderAuditionPanel();
  }

  function getDisplaySample(voice) {
    if (!voice) return '';
    return state.scriptLang === 'ti'
      ? (voice.sampleTinglish || voice.sampleDialogue)
      : voice.sampleDialogue;
  }

  /**
   * Resolves the true Telugu TTS string even when the editor is showing Tinglish (Ti):
   * exact default dialogues & quick phrases map losslessly to native punctuated Telugu!
   */
  function resolveTtsText(rawText, voice) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) return voice ? voice.sampleDialogue : '';
    const vMatch = V.MIK_VOICES.find((v) => v.sampleTinglish && v.sampleTinglish.trim() === trimmed);
    if (vMatch) return vMatch.sampleDialogue;
    const pMatch = P.QUICK_PHRASES.find((p) => p.tinglish && p.tinglish.trim() === trimmed);
    if (pMatch) return pMatch.text;
    const sMatch = DEMO_SCENE_LINES.find((l) => l.tinglish && l.tinglish.trim() === trimmed);
    if (sMatch) return sMatch.text;
    return trimmed;
  }

  function updateFlowAndCode() {
    const rawEditor = $('scriptInput').value.trim() || getDisplaySample(currentVoice());
    const raw = resolveTtsText(rawEditor, currentVoice());
    const dsp = currentDsp();
    const flowText = P.normalizeTeluguFlow(raw, {
      flowMode: state.flowMode,
      pauseMs: dsp.pauseMs,
      convertTenglish: true,
      andhraPhonetics: true,
      modulationId: state.modulationId
    });
    $('flowPreviewText').textContent = flowText || '—';

    const pNotes = $('phoneticNotesStrip');
    if (pNotes && L && L.applyAndhraPhonetics) {
      const basePrepped = L.convertTenglishToTelugu(L.normalizeNumbersToTelugu(raw));
      const resPh = L.applyAndhraPhonetics(basePrepped, { modulationId: state.modulationId });
      if (resPh.notes.length) {
        pNotes.innerHTML = resPh.notes.map((n) => `<span class="phonetic-tag">♪ ${escapeHtml(n)}</span>`).join('');
        pNotes.classList.remove('hidden');
      } else {
        pNotes.classList.add('hidden');
      }
    }

    if (L) {
      const stats = L.analyzeTeluguScript(flowText);
      $('teAksharaBadge').textContent = `అక్షరాలు: ${stats.aksharas}`;
      $('teGunintamBadge').textContent = `గుణింతాలు: ${stats.gunintalu}`;
      $('teOttuBadge').textContent = `ఒత్తులు: ${stats.ottulu}`;
      const pBadge = $('tePurityBadge');
      pBadge.textContent = stats.needsTransliteration
        ? `Telugu: ${stats.purity}% (click convert)`
        : `Telugu: ${stats.purity}%`;
      pBadge.classList.toggle('good', !stats.needsTransliteration);
      pBadge.classList.toggle('warn', stats.needsTransliteration);
    }

    const text = flowText;

    const est = P.estimateDurationSeconds(flowText, dsp.rate);
    $('durationBadge').textContent = `Est. ${est.toFixed(1)}s`;

    $('dspReadout').innerHTML = `
      <div class="readout-chip"><span>Pitch</span><strong>${dsp.pitchSemitones >= 0 ? '+' : ''}${dsp.pitchSemitones} st</strong></div>
      <div class="readout-chip"><span>Rate</span><strong>${dsp.rate}×</strong></div>
      <div class="readout-chip"><span>Energy</span><strong>${Math.round(dsp.volume * 100)}%</strong></div>
      <div class="readout-chip"><span>Flow Gap</span><strong>${dsp.pauseMs} ms</strong></div>
      <div class="readout-chip"><span>EQ L/M/H</span><strong>${Math.round(dsp.lowGain)}/${Math.round(dsp.midGain)}/${Math.round(dsp.highGain)}</strong></div>
      <div class="readout-chip"><span>Tremolo</span><strong>${Math.round(dsp.tremoloDepth * 100)}%</strong></div>
    `;

    const cfg = A.loadConfig();
    const snippets = I.buildSnippets({
      text,
      voice: currentVoice(),
      modulation: currentMod(),
      dialect: currentDialect(),
      flowMode: state.flowMode,
      pauseMs: dsp.pauseMs,
      intensity: state.intensity,
      baseUrl: cfg.localUrl
    });

    if (state.quickCodeLang === 'ssml') {
      $('quickCodeBlock').textContent = P.buildSSML(
        text, currentVoice(), currentMod(), currentDialect(), dsp,
        { flowMode: state.flowMode, intensity: state.intensity }
      );
    } else {
      $('quickCodeBlock').textContent = snippets[state.quickCodeLang] || snippets.js;
    }

    if ($('hubCodeBlock')) {
      $('hubCodeBlock').textContent = snippets[state.hubCodeLang] || snippets.js;
    }
    drawWaveformIdle();
  }

  function drawWaveformIdle() {
    if (state.isPlaying) return;
    const canvas = $('waveformCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const mod = currentMod();
    const bars = 88;
    const gap = w / bars;
    const seed = state.voiceId.length * 7 + state.modulationId.length * 13;

    for (let i = 0; i < bars; i++) {
      const env = Math.sin((i / bars) * Math.PI);
      const wave = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.37 + seed) * Math.cos(i * 0.14 + seed * 0.4));
      const bh = Math.max(4, env * wave * (h * 0.62) * (0.6 + state.intensity * 0.4));
      ctx.fillStyle = mod.color + '66';
      ctx.beginPath();
      ctx.roundRect(i * gap + gap * 0.2, (h - bh) / 2, Math.max(2, gap * 0.56), bh, 3);
      ctx.fill();
    }
  }

  function startWaveformAnim(isSimulated) {
    state.isPlaying = true;
    const canvas = $('waveformCanvas');
    const ctx = canvas.getContext('2d');
    const mod = currentMod();
    let t = 0;

    function tick() {
      if (!state.isPlaying) {
        drawWaveformIdle();
        return;
      }
      t += 0.18;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const freq = A.getAnalyserData();
      const bars = 88;
      const gap = w / bars;

      for (let i = 0; i < bars; i++) {
        let amp;
        if (freq && !isSimulated) {
          const idx = Math.min(freq.length - 1, Math.floor((i / bars) * freq.length * 0.7));
          amp = 0.08 + (freq[idx] / 255) * 0.92;
        } else {
          const env = Math.sin((i / bars) * Math.PI);
          amp = 0.12 + env * (0.35 + 0.65 * Math.abs(Math.sin(t + i * 0.28) * Math.cos(t * 0.65 - i * 0.12)));
        }
        const bh = Math.max(4, amp * (h * 0.78));
        ctx.fillStyle = i % 3 === 0 ? '#2dd4bf' : mod.color;
        ctx.beginPath();
        ctx.roundRect(i * gap + gap * 0.2, (h - bh) / 2, Math.max(2, gap * 0.56), bh, 3);
        ctx.fill();
      }
      state.animFrame = requestAnimationFrame(tick);
    }
    tick();
  }

  function stopPlayback() {
    A.stopAll();
    state.isPlaying = false;
    if (state.animFrame) cancelAnimationFrame(state.animFrame);
    $('stopBtn').disabled = true;
    $('statusText').textContent = 'Ready';
    drawWaveformIdle();
  }

  async function updateEngineBadge() {
    const res = await A.probeLocalServer();
    const resolved = A.resolveProvider();
    const pill = $('engineBadge');
    const txt = $('engineBadgeText');
    const labels = {
      local: `Local API (${res.info?.defaultEngine || 'online'})`,
      'google-web': 'Built-in Preview (Add key for human)',
      sarvam: '★ Sarvam v3 (Human)',
      gemini: '★ Gemini 2.5 (Human)',
      azure: 'Azure te-IN',
      google: '★ Chirp 3 HD (Human)',
      elevenlabs: '★ ElevenLabs (Human)',
      browser: A.listBrowserTeluguVoices().length > 0 ? 'Browser te-IN' : 'Built-in Preview'
    };
    txt.textContent = labels[resolved] || resolved;
    pill.classList.toggle('online', ['sarvam', 'gemini', 'google', 'elevenlabs', 'azure', 'local'].includes(resolved));
  }

  function renderAuditionPanel() {
    if (!FM || !$('auditionList')) return;
    const all = FM.getAllModels();
    const lock = FM.getLockForVoice(state.voiceId);
    const q = state.auditionSearch.trim().toLowerCase();
    const f = state.auditionFilter;

    $('auditionCountBadge').textContent = `${all.length} voices`;
    const lockLabel = $('auditionLockedLabel');
    const unlockBtn = $('unlockVoiceBtn');
    if (lock) {
      lockLabel.innerHTML = `Locked for <strong>${escapeHtml(currentVoice().name)}</strong>: <code>${escapeHtml(lock.label)}</code> — click Try on any row to compare before switching.`;
      unlockBtn.classList.remove('hidden');
    } else {
      lockLabel.textContent = `Try any free or studio Telugu voice model on ${currentVoice().name}, then click Lock to save it permanently.`;
      unlockBtn.classList.add('hidden');
    }

    const filtered = all.filter((m) => {
      if (f === 'free' && m.tier !== 'free') return false;
      if (f === 'free-tier' && m.tier !== 'free-tier') return false;
      if (f === 'studio' && m.tier !== 'studio') return false;
      if (f === 'female' && m.gender !== 'female') return false;
      if (f === 'male' && m.gender !== 'male') return false;
      if (q) {
        const hay = `${m.label} ${m.source} ${m.modelId} ${m.note} ${m.gender}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    $('auditionList').innerHTML = filtered.map((m) => {
      const isLocked = lock && lock.id === m.id;
      const tierText = m.tier === 'free' ? 'Free' : (m.tier === 'free-tier' ? 'Free Tier' : 'Studio');
      return `
        <div class="audition-row ${isLocked ? 'locked' : ''}">
          <div class="audition-meta">
            <div class="audition-title">
              <span>${m.gender === 'female' ? '♀' : '♂'} ${escapeHtml(m.label)}</span>
              <span class="tier-pill tier-${m.tier}">${tierText}</span>
            </div>
            <div class="audition-note" title="${escapeHtml(m.note)}">${escapeHtml(m.source)} · ${escapeHtml(m.note)}</div>
          </div>
          <div class="audition-btns">
            <button type="button" class="btn btn-ghost btn-xs" data-try-model="${escapeHtml(m.id)}">▶ Try</button>
            <button type="button" class="btn ${isLocked ? 'btn-primary' : 'btn-ghost'} btn-xs" data-lock-model="${escapeHtml(m.id)}">${isLocked ? 'Locked' : 'Lock'}</button>
          </div>
        </div>
      `;
    }).join('') || '<div class="empty-inline">No voice models match this filter.</div>';
  }

  async function handleSynthesize(voiceOverrideArg) {
    const rawEditor = $('scriptInput').value.trim() || getDisplaySample(currentVoice());
    const voice = currentVoice();
    const rawText = resolveTtsText(rawEditor, voice);
    const mod = currentMod();
    const dialect = currentDialect();
    const dsp = currentDsp();
    const locked = FM ? FM.getLockForVoice(voice.id) : null;
    const activeOverride = (voiceOverrideArg && voiceOverrideArg.provider) ? voiceOverrideArg : (locked || null);

    A.unlockAudio();
    stopPlayback();
    $('synthBtn').disabled = true;
    $('stopBtn').disabled = false;
    $('providerNotice').classList.add('hidden');
    $('statusText').textContent = `Synthesizing ${voice.name} · ${mod.label}...`;

    try {
      const result = await A.synthesize({
        text: rawText,
        voice,
        modulation: mod,
        dialect,
        dsp,
        intensity: state.intensity,
        flowMode: state.flowMode,
        humanMode: state.humanMode,
        voiceOverride: activeOverride,
        overrides: state.overrides
      }, {
        onEnd: () => {
          state.isPlaying = false;
          $('stopBtn').disabled = true;
          $('synthBtn').disabled = false;
          $('statusText').textContent = `Done · ${voice.name} (${mod.label})`;
        }
      });

      if (result.isLiveSpeech) {
        startWaveformAnim(true);
        if (result.isPreviewOnly) {
          const notice = $('providerNotice');
          notice.innerHTML = `Playing <strong>basic dictionary preview</strong> (sounds robotic because no human neural model key is configured yet). For <strong>100% natural human Andhra Telugu</strong> across all ${V.MIK_VOICES.length} voices, open <strong>Providers</strong> and add a <strong>Sarvam AI Bulbul v3</strong> (37 Telugu speakers), <strong>Google Gemini 2.5 TTS</strong> (30 expressive actors), or <strong>Google Cloud Chirp 3 HD</strong> key.`;
          notice.classList.remove('hidden');
        }
        $('statusText').textContent = `Speaking via ${result.engine}`;
        pushHistory({ voice, mod, text: rawText, engine: result.engine, blob: null });
      } else {
        state.lastBlob = result.blob;
        state.lastBuffer = result.buffer;
        state.lastFilename = `${voice.id}_${mod.id}.wav`;
        $('downloadWavBtn').disabled = false;
        $('durationBadge').textContent = `${result.buffer.duration.toFixed(2)}s`;
        $('statusText').textContent = result.isPreviewOnly
          ? `Playing built-in Telugu sample · ${voice.name}`
          : `Playing · ${result.engine}`;
        if (result.isPreviewOnly) {
          const notice = $('providerNotice');
          notice.innerHTML = `Playing <strong>built-in verified Telugu sample</strong> for <strong>${voice.name}</strong> (live browser stream was blocked/offline). For custom scripts in <strong>100% human Andhra Telugu</strong>, launch the MIK Linux app or add a <strong>Gemini 2.5 TTS</strong>, <strong>Sarvam Bulbul v3</strong>, or <strong>Chirp 3 HD</strong> key in <strong>Providers</strong>.`;
          notice.classList.remove('hidden');
        }
        startWaveformAnim(true);
        A.playBlobReliable(
          result.blob,
          () => {
            state.isPlaying = false;
            $('stopBtn').disabled = true;
            $('statusText').textContent = `Ready · ${result.engine}`;
            drawWaveformIdle();
          },
          (playErr) => {
            // Secondary fallback: play via native Linux speakers if local server online
            if (A.isLocalOnline()) {
              A.playViaLocalServer(result.blob).then((ok) => {
                if (ok) $('statusText').textContent = `Playing via Linux speakers · ${result.engine}`;
                else $('statusText').textContent = `Click ▶ on audio bar below (${playErr.message})`;
              });
            } else {
              $('statusText').textContent = `Click ▶ on audio bar below (${playErr.message})`;
            }
          }
        );
        pushHistory({ voice, mod, text: rawText, engine: result.engine, blob: result.blob });
      }
    } catch (err) {
      state.isPlaying = false;
      $('stopBtn').disabled = true;
      $('statusText').textContent = 'Synthesis failed';
      const notice = $('providerNotice');
      const msg = err.message || String(err);
      notice.textContent = msg;
      notice.classList.remove('hidden');
      showToast(msg.includes('CORS') ? 'Sarvam needs Local MIK Server (CORS)' : 'Synthesis error — see banner');
    } finally {
      $('synthBtn').disabled = false;
    }
  }

  function pushHistory(entry) {
    state.history.unshift({
      id: Date.now() + Math.random(),
      voiceId: entry.voice.id,
      voiceName: entry.voice.name,
      modId: entry.mod.id,
      modLabel: entry.mod.label,
      modColor: entry.mod.color,
      text: entry.text,
      engine: entry.engine,
      blob: entry.blob
    });
    state.history = state.history.slice(0, 8);
    renderHistory();
  }

  function renderHistory() {
    const el = $('historyList');
    if (!state.history.length) {
      el.innerHTML = '<div class="empty-inline">Synthesize a dialogue to save quick-replay takes here.</div>';
      return;
    }
    el.innerHTML = state.history.map((h, i) => `
      <div class="history-item">
        <div class="history-meta">
          <div class="history-title">
            <span class="mod-dot" style="background:${h.modColor}"></span>
            <span>${h.voiceName} · ${h.modLabel}</span>
            <span class="mono-xs">${h.engine}</span>
          </div>
          <div class="history-text">${escapeHtml(h.text)}</div>
        </div>
        <div style="display:flex;gap:5px;">
          <button type="button" class="btn btn-ghost btn-xs" data-replay-idx="${i}">Load</button>
          ${h.blob ? `<button type="button" class="btn btn-ghost btn-xs" data-dl-idx="${i}">WAV</button>` : ''}
        </div>
      </div>
    `).join('');
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const DEMO_SCENE_LINES = [
    { voiceId: 'bujji_01_bujji', modulationId: 'excited', text: 'అమ్మా, నాకు ఈరోజు స్కూల్లో దివ్య టీచర్ బహుమతి ఇచ్చారండీ! నాన్నకు కూడా చూపించాలి.', tinglish: 'Ammaa, naaku eeroju schoollo Divya teacher bahumathi ichaarandee! Naannaku kooda choopinchaali.' },
    { voiceId: 'amma_01_amma', modulationId: 'smiling', text: 'భలే చేశావు తల్లీ! ముందు చేతులు కడుక్కో, కోడలు వేడిగా టిఫిన్ సిద్ధం చేసింది.', tinglish: 'Bhale chesaavu thallee! Mundu chethulu kadukko, kodalu vedigaa tiffin siddham chesindi.' },
    { voiceId: 'kodalu_01_kodalu', modulationId: 'natural', text: 'మామయ్యా, ఇదిగోండి వేడివేడి ఇడ్లీ. మీకు అల్లం చట్నీ వడ్డించనా?', tinglish: 'Maamayyaa, idigondi vedi-vedi idli. Meeku allam chutney vaddinchanaa?' },
    { voiceId: 'nanna_01_nanna', modulationId: 'commanding', text: 'సరే కొడుకా, తిన్నాక సర్పంచ్ గారిని కలిసి రావాలి. టీ స్టాల్ బాబాయ్ దగ్గర అందరూ ఉంటారు.', tinglish: 'Sare kodukaa, thinnaaka sarpanch gaarini kalisi raavaali. Tea stall baabaayi daggara andaroo untaaru.' },
    { voiceId: 'tea_stall_babai_01_tea_babai', modulationId: 'smiling', text: 'రాండి బాబూ, వేడి అల్లం టీ పోస్తాను! ఊరి సంగతులన్నీ ఇక్కడే తేలిపోతాయి.', tinglish: 'Raandi baaboo, vedi allam tea posthaanu! Oori sangathulanni ikkade thelipothaayi.' },
    { voiceId: 'pakkinti_aunty_01_pakkinti_aunty', modulationId: 'whispering', text: 'ఓయమ్మా, నిన్న సాయంత్రం చంటి వీడియో వైరల్ అయిందట... నిజమేనా చెప్పు?', tinglish: 'Oyammaa, ninna saayanthram Chanti video viral ayindata... nijamenaa cheppu?' },
    { voiceId: 'chanti_01_chanti', modulationId: 'excited', text: 'హాయ్ ఫ్రెండ్స్, నేను మీ చంటిని! మన ఊరి స్టార్టప్ కథ ఇవాళ రీల్‌లో ట్రెండింగ్ అయిపోయింది.', tinglish: 'Hi friends, nenu mee Chantini! Mana oori startup katha ivaala reello trending ayipoyindi.' },
    { voiceId: 'sarpanch_01_sarpanch', modulationId: 'commanding', text: 'అందరూ శ్రద్ధగా వినండి! మన ఊరి స్కూల్ కోసం కొత్త భవనం కట్టించబోతున్నాం.', tinglish: 'Andaroo shraddhagaa vinandi! Mana oori school kosam kottha bhavanam kattinchabothunnaam.' }
  ];

  // Scene Script — Default Main Village Cast Demo
  function loadDemoScene() {
    state.scene = DEMO_SCENE_LINES.map((l) => ({
      voiceId: l.voiceId,
      modulationId: l.modulationId,
      text: state.scriptLang === 'ti' ? l.tinglish : l.text
    }));
    renderSceneLines();
  }

  function renderSceneLines() {
    const wrap = $('sceneLines');
    if (!state.scene.length) {
      wrap.innerHTML = '<div class="empty-inline" style="padding:16px;">No dialogue lines yet. Click <strong>Load Family Demo</strong> or <strong>+ Add Line</strong>.</div>';
      return;
    }
    const voiceOpts = V.MIK_VOICES.map((v) =>
      `<option value="${v.id}">${v.name} (${v.categoryLabel})</option>`
    ).join('');
    const modOpts = V.MIK_MODULATIONS.map((m) =>
      `<option value="${m.id}">${m.label} (${m.teluguLabel})</option>`
    ).join('');

    wrap.innerHTML = state.scene.map((line, i) => `
      <div class="scene-line" data-line-idx="${i}">
        <span class="scene-idx">${String(i + 1).padStart(2, '0')}</span>
        <select class="select-sm scene-voice" data-idx="${i}">${voiceOpts}</select>
        <select class="select-sm scene-mod" data-idx="${i}">${modOpts}</select>
        <input class="input scene-text" type="text" data-idx="${i}" value="${escapeHtml(line.text)}" placeholder="తెలుగు డైలాగ్..." />
        <div class="scene-line-btns">
          <button type="button" class="btn btn-ghost btn-xs" data-scene-play="${i}" title="Preview line">▶</button>
          <button type="button" class="btn btn-ghost btn-xs" data-scene-del="${i}" title="Remove line">✕</button>
        </div>
      </div>
    `).join('');

    wrap.querySelectorAll('.scene-voice').forEach((sel) => { sel.value = state.scene[sel.dataset.idx].voiceId; });
    wrap.querySelectorAll('.scene-mod').forEach((sel) => { sel.value = state.scene[sel.dataset.idx].modulationId; });
  }

  async function renderFullScene() {
    if (!state.scene.length) return showToast('Add at least one dialogue line');
    const status = $('sceneStatus');
    status.textContent = `Rendering ${state.scene.length} lines...`;
    $('renderSceneBtn').disabled = true;

    const buffers = [];
    let liveFallbackUsed = false;

    try {
      for (let i = 0; i < state.scene.length; i++) {
        const line = state.scene[i];
        const voice = V.getVoiceById(line.voiceId);
        const mod = V.getModulationById(line.modulationId);
        const dsp = V.computeEffectiveDsp(voice, mod, 0.85, { pauseMs: state.sceneGapMs });
        status.textContent = `Line ${i + 1}/${state.scene.length}: ${voice.name} (${mod.label})...`;
        const res = await A.synthesize({
          text: line.text,
          voice,
          modulation: mod,
          dialect: currentDialect(),
          dsp,
          intensity: 0.85,
          flowMode: true,
          overrides: {}
        });
        if (res.isLiveSpeech) {
          liveFallbackUsed = true;
        } else {
          buffers.push({ buffer: res.buffer, gapMs: state.sceneGapMs });
        }
      }

      if (buffers.length) {
        const stitched = A.stitchBuffers(buffers);
        state.sceneBlob = A.audioBufferToWavBlob(stitched);
        $('downloadSceneBtn').disabled = false;
        A.playBlobReliable(state.sceneBlob);
        status.textContent = `Scene rendered (${stitched.duration.toFixed(2)}s seamless WAV)`;
        showToast('Full scene rendered & playing!');
      } else if (liveFallbackUsed) {
        status.textContent = 'Played via browser speech (connect Local Server or API key for stitched WAV export).';
      }
    } catch (err) {
      status.textContent = `Error: ${err.message}`;
      showToast('Scene render failed');
    } finally {
      $('renderSceneBtn').disabled = false;
    }
  }

  // Integration Hub
  function renderIntegrationHub() {
    const cfg = A.loadConfig();
    $('apiBaseLabel').textContent = cfg.localUrl;
    $('castSummaryGrid').innerHTML = V.MIK_CATEGORIES.map((c) => {
      const count = V.MIK_VOICES.filter((v) => v.categoryId === c.id).length;
      return `<div class="cast-card"><span>${c.label}</span><strong>${count} × 10</strong></div>`;
    }).join('');
    updateFlowAndCode();
  }

  // Providers
  function populateProviderForm() {
    const cfg = A.loadConfig();
    $('cfgProvider').value = cfg.provider;
    $('cfgLocalUrl').value = cfg.localUrl;
    $('cfgSarvamKey').value = cfg.sarvamKey;
    $('cfgGeminiKey').value = cfg.geminiKey;
    $('cfgAzureKey').value = cfg.azureKey;
    $('cfgAzureRegion').value = cfg.azureRegion;
    $('cfgGoogleKey').value = cfg.googleKey;
    $('cfgElevenKey').value = cfg.elevenKey;
  }

  async function renderProvidersDiagnostics() {
    populateProviderForm();
    const probe = await A.probeLocalServer();
    const cfg = A.loadConfig();
    const teVoices = A.listBrowserTeluguVoices();
    const rows = [
      ['Local MIK REST Server', probe.online ? `<span class="ok">Online (${probe.info?.defaultEngine || 'ready'})</span>` : `<span class="warn">Offline</span>`],
      ['Total Studio Cast', `<span class="ok">${V.MIK_VOICES.length} voices · ${V.MIK_MODULATIONS.length} modulations</span>`],
      ['Sarvam AI Bulbul Key', cfg.sarvamKey ? `<span class="ok">Configured</span>` : `<span class="muted-xs">Not set</span>`],
      ['Gemini 2.5 TTS Key', cfg.geminiKey ? `<span class="ok">Configured</span>` : `<span class="muted-xs">Not set</span>`],
      ['Azure Neural Key', cfg.azureKey ? `<span class="ok">Configured</span>` : `<span class="muted-xs">Not set</span>`],
      ['Google Cloud TTS Key', cfg.googleKey ? `<span class="ok">Configured</span>` : `<span class="muted-xs">Not set</span>`],
      ['ElevenLabs Key', cfg.elevenKey ? `<span class="ok">Configured</span>` : `<span class="muted-xs">Not set</span>`],
      ['Browser te-IN Voices', teVoices.length ? `<span class="ok">${teVoices.length} installed (${teVoices.map((v) => v.name).join(', ')})</span>` : `<span class="warn">None — using Google Telugu TTS instead (never English!)</span>`]
    ];
    $('diagList').innerHTML = rows.map(([k, v]) => `<div class="diag-row"><span>${k}</span>${v}</div>`).join('');
  }

  function bindEvents() {
    // Nav tabs
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    $('engineBadge').addEventListener('click', () => switchView('providers'));

    // Theme
    $('themeToggle').addEventListener('click', () => {
      const root = document.documentElement;
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      $('themeIcon').textContent = next === 'dark' ? '☀' : '☾';
      localStorage.setItem('mik_theme', next);
    });

    // Export manifest
    const doExportManifest = () => {
      I.downloadJson(V.exportManifest(), 'mik-voice-manifest.json');
      showToast('Exported 95-voice manifest JSON');
    };
    $('exportManifestBtn').addEventListener('click', doExportManifest);
    $('downloadManifestBtn2').addEventListener('click', doExportManifest);

    // Search & filters
    $('voiceSearch').addEventListener('input', (e) => {
      state.search = e.target.value;
      renderVoiceTree();
    });
    $('ageFilterChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-filter]');
      if (!chip) return;
      state.filter = chip.dataset.filter;
      document.querySelectorAll('#ageFilterChips .chip').forEach((c) => c.classList.toggle('active', c === chip));
      renderVoiceTree();
    });
    $('toggleAllGroupsBtn').addEventListener('click', () => {
      state.allCollapsed = !state.allCollapsed;
      if (state.allCollapsed) {
        V.MIK_CATEGORIES.forEach((c) => state.collapsedCats.add(c.id));
        $('toggleAllGroupsBtn').textContent = 'Expand';
      } else {
        state.collapsedCats.clear();
        $('toggleAllGroupsBtn').textContent = 'Collapse';
      }
      renderVoiceTree();
    });

    $('voiceTree').addEventListener('click', (e) => {
      const catBtn = e.target.closest('[data-toggle-cat]');
      if (catBtn) {
        const id = catBtn.dataset.toggleCat;
        if (state.collapsedCats.has(id)) state.collapsedCats.delete(id);
        else state.collapsedCats.add(id);
        renderVoiceTree();
        return;
      }
      const vBtn = e.target.closest('[data-voice-id]');
      if (vBtn) {
        state.voiceId = vBtn.dataset.voiceId;
        renderVoiceTree();
        renderActiveVoiceBanner();
        updateFlowAndCode();
      }
    });

    // Copy voice ID
    $('copyVoiceIdBtn').addEventListener('click', () => {
      navigator.clipboard?.writeText(state.voiceId);
      showToast(`Copied: ${state.voiceId}`);
    });

    // Character dropdown selector
    const charDd = $('characterDropdown');
    if (charDd) {
      charDd.addEventListener('change', (e) => {
        state.voiceId = e.target.value;
        renderVoiceTree();
        renderActiveVoiceBanner();
        updateFlowAndCode();
        showToast(`Selected: ${currentVoice().name} (${currentVoice().ageRange})`);
      });
    }

    // Real-World Voice Audition & Lock Drawer controls
    const toggleAud = $('toggleAuditionBtn');
    const audPanel = $('auditionPanel');
    if (toggleAud && audPanel) {
      toggleAud.addEventListener('click', () => {
        audPanel.classList.toggle('hidden');
        if (!audPanel.classList.contains('hidden')) renderAuditionPanel();
      });
    }
    const closeAud = $('closeAuditionBtn');
    if (closeAud && audPanel) {
      closeAud.addEventListener('click', () => audPanel.classList.add('hidden'));
    }
    const audSearch = $('auditionSearch');
    if (audSearch) {
      audSearch.addEventListener('input', (e) => {
        state.auditionSearch = e.target.value;
        renderAuditionPanel();
      });
    }
    const audFilters = $('auditionFilters');
    if (audFilters) {
      audFilters.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-af]');
        if (!chip) return;
        state.auditionFilter = chip.dataset.af;
        audFilters.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
        renderAuditionPanel();
      });
    }
    const audList = $('auditionList');
    if (audList) {
      audList.addEventListener('click', async (e) => {
        const tryBtn = e.target.closest('[data-try-model]');
        if (tryBtn && FM) {
          const m = FM.getAllModels().find((x) => x.id === tryBtn.dataset.tryModel);
          if (m) {
            showToast(`Auditioning ${m.label}...`);
            await handleSynthesize(m);
          }
          return;
        }
        const lockBtn = e.target.closest('[data-lock-model]');
        if (lockBtn && FM) {
          const m = FM.getAllModels().find((x) => x.id === lockBtn.dataset.lockModel);
          if (m) {
            FM.setLockForVoice(state.voiceId, m);
            renderActiveVoiceBanner();
            showToast(`Locked ${m.label} for ${currentVoice().name}`);
          }
        }
      });
    }
    const unlockBtn = $('unlockVoiceBtn');
    if (unlockBtn) {
      unlockBtn.addEventListener('click', () => {
        if (!FM) return;
        FM.setLockForVoice(state.voiceId, null);
        renderActiveVoiceBanner();
        showToast(`Unlocked voice for ${currentVoice().name}`);
      });
    }
    const expLocks = $('exportLocksBtn');
    if (expLocks) {
      expLocks.addEventListener('click', () => {
        if (!FM) return;
        I.downloadJson({ app: 'MIK voice studio', version: '2.0.0', lockedCast: FM.loadLocks() }, 'mik-locked-cast.json');
        showToast('Exported locked cast JSON');
      });
    }

    // Modulations
    $('modulationGrid').addEventListener('click', (e) => {
      const pad = e.target.closest('[data-mod-id]');
      if (!pad) return;
      state.modulationId = pad.dataset.modId;
      renderModulationGrid();
      updateFlowAndCode();
    });
    $('modIntensity').addEventListener('input', (e) => {
      state.intensity = Number(e.target.value) / 100;
      $('modIntensityVal').textContent = `${e.target.value}%`;
      updateFlowAndCode();
    });

    // Composer
    const langSel = $('scriptLangSelect');
    if (langSel) {
      langSel.value = state.scriptLang;
      langSel.addEventListener('change', (e) => {
        state.scriptLang = e.target.value === 'ti' ? 'ti' : 'te';
        localStorage.setItem('mik_script_lang_v1', state.scriptLang);
        $('scriptInput').value = getDisplaySample(currentVoice());
        loadDemoScene();
        updateFlowAndCode();
        showToast(state.scriptLang === 'ti' ? 'Script: Ti (Tinglish — auto-converted to Telugu for TTS)' : 'Script: Te (తెలుగు)');
      });
    }
    $('dialectSelect').addEventListener('change', (e) => {
      state.dialectId = e.target.value;
      updateFlowAndCode();
    });
    $('flowModeToggle').addEventListener('change', (e) => {
      state.flowMode = e.target.checked;
      updateFlowAndCode();
    });
    const hm = $('humanModeToggle');
    if (hm) {
      hm.addEventListener('change', (e) => {
        state.humanMode = e.target.checked;
        showToast(state.humanMode ? 'Human Mode ON — pure neural voices (no robotic DSP)' : 'DSP Sculpting ON');
      });
    }
    $('scriptInput').addEventListener('input', updateFlowAndCode);
    $('phraseBar').addEventListener('click', (e) => {
      if (e.target.id === 'loadSampleBtn') {
        $('scriptInput').value = getDisplaySample(currentVoice());
        updateFlowAndCode();
        return;
      }
      const pBtn = e.target.closest('[data-phrase-idx]');
      if (pBtn) {
        const phr = P.QUICK_PHRASES[Number(pBtn.dataset.phraseIdx)];
        $('scriptInput').value = state.scriptLang === 'ti' ? (phr.tinglish || phr.text) : phr.text;
        updateFlowAndCode();
      }
    });

    // Telugu Lab controls
    $('convertTenglishBtn').addEventListener('click', () => {
      if (!L) return;
      const cur = $('scriptInput').value.trim();
      if (!cur) return showToast('Enter Telugu or Tenglish text first');
      $('scriptInput').value = L.prepareTeluguSpeech(cur, { convertTenglish: true });
      updateFlowAndCode();
      showToast('Converted to proper Telugu script');
    });
    $('literatureSelect').addEventListener('change', (e) => {
      if (!L || !e.target.value) return;
      const item = L.LITERATURE_LIBRARY.find((x) => x.id === e.target.value);
      if (item) {
        $('scriptInput').value = item.text;
        updateFlowAndCode();
        showToast(`Loaded: ${item.title}`);
      }
      e.target.value = '';
    });

    // Transport
    $('synthBtn').addEventListener('click', handleSynthesize);
    const psBtn = $('playSampleBtn');
    if (psBtn) {
      psBtn.addEventListener('click', async () => {
        const voice = currentVoice();
        const catId = voice.categoryId;
        A.unlockAudio();
        stopPlayback();
        $('statusText').textContent = `Playing sample: ${voice.name}...`;
        $('stopBtn').disabled = false;
        try {
          const sampleUrl = `assets/samples/${catId}.mp3`;
          const res = await fetch(sampleUrl);
          if (!res.ok) throw new Error('No built-in sample clip for this supporting group yet.');
          const blob = await res.blob();
          const mod = currentMod();
          let playBlob = blob;
          if (mod.id !== 'natural' && A.applyDspModulation) {
            try {
              const ab = await blob.arrayBuffer();
              const ac = new (window.AudioContext || window.webkitAudioContext)();
              const decoded = await ac.decodeAudioData(ab.slice(0));
              const modulated = await A.applyDspModulation(decoded, currentDsp(), {
                flowMode: false,
                useModTable: true,
                modulationId: mod.id,
                intensity: state.intensity
              });
              playBlob = A.audioBufferToWavBlob(modulated);
              try { ac.close(); } catch {}
            } catch {}
          }
          state.lastBlob = playBlob;
          state.lastFilename = `${voice.id}_${mod.id}_sample.wav`;
          $('downloadWavBtn').disabled = false;
          $('statusText').textContent = `Playing sample · ${voice.name} (${mod.label})`;
          startWaveformAnim(true);
          const el = A.playBlobReliable(
            playBlob,
            () => {
              state.isPlaying = false;
              $('stopBtn').disabled = true;
              $('statusText').textContent = `Ready · sample played (${voice.name})`;
              drawWaveformIdle();
            },
            () => {
              if (A.isLocalOnline()) A.playViaLocalServer(blob);
            }
          );
          el.addEventListener('loadedmetadata', () => {
            if (isFinite(el.duration)) $('durationBadge').textContent = `${el.duration.toFixed(2)}s`;
          }, { once: true });
        } catch (err) {
          stopPlayback();
          const notice = $('providerNotice');
          notice.textContent = err.message || 'Sample unavailable for this group.';
          notice.classList.remove('hidden');
        }
      });
    }
    $('stopBtn').addEventListener('click', stopPlayback);
    $('downloadWavBtn').addEventListener('click', () => {
      if (!state.lastBlob) return;
      I.downloadBlob(state.lastBlob, state.lastFilename || 'mik_voice.wav');
      showToast('Downloaded WAV');
    });
    $('copyCurlBtn').addEventListener('click', () => {
      const cfg = A.loadConfig();
      const s = I.buildSnippets({
        text: $('scriptInput').value.trim() || currentVoice().sampleDialogue,
        voice: currentVoice(),
        modulation: currentMod(),
        dialect: currentDialect(),
        flowMode: state.flowMode,
        pauseMs: currentDsp().pauseMs,
        intensity: state.intensity,
        baseUrl: cfg.localUrl
      });
      navigator.clipboard?.writeText(s.curl);
      showToast('Copied cURL command');
    });
    $('addToSceneBtn').addEventListener('click', () => {
      state.scene.push({
        voiceId: state.voiceId,
        modulationId: state.modulationId,
        text: $('scriptInput').value.trim() || currentVoice().sampleDialogue
      });
      showToast('Added line to Scene Script');
    });

    // Fine-tune sliders
    const sliderBindings = [
      ['pitchOffset', 'pitchOffset', (v) => `${v >= 0 ? '+' : ''}${Number(v).toFixed(1)} st`],
      ['rateScale', 'rateScale', (v) => `${Number(v).toFixed(2)}×`],
      ['warmthOffset', 'warmthOffset', (v) => `${v >= 0 ? '+' : ''}${v} dB`],
      ['brightnessOffset', 'brightnessOffset', (v) => `${v >= 0 ? '+' : ''}${v} dB`],
      ['breathOffset', 'breathOffset', (v) => `${v}%`],
      ['pauseMs', 'pauseMs', (v) => `${v} ms`]
    ];
    sliderBindings.forEach(([id, key, fmt]) => {
      $(id).addEventListener('input', (e) => {
        state.overrides[key] = Number(e.target.value);
        $(`${id}Val`).textContent = fmt(e.target.value);
        updateFlowAndCode();
      });
    });
    $('resetDspBtn').addEventListener('click', () => {
      state.overrides = { pitchOffset: 0, rateScale: 1.0, warmthOffset: 0, brightnessOffset: 0, breathOffset: 0, pauseMs: 60 };
      sliderBindings.forEach(([id, key, fmt]) => {
        $(id).value = state.overrides[key];
        $(`${id}Val`).textContent = fmt(state.overrides[key]);
      });
      updateFlowAndCode();
      showToast('DSP tuning reset');
    });

    // Code tabs
    $('quickCodeTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lang]');
      if (!btn) return;
      state.quickCodeLang = btn.dataset.lang;
      document.querySelectorAll('#quickCodeTabs .mini-tab').forEach((b) => b.classList.toggle('active', b === btn));
      updateFlowAndCode();
    });
    $('copyQuickCodeBtn').addEventListener('click', () => {
      navigator.clipboard?.writeText($('quickCodeBlock').textContent);
      showToast('Copied integration snippet');
    });
    $('hubCodeTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lang]');
      if (!btn) return;
      state.hubCodeLang = btn.dataset.lang;
      document.querySelectorAll('#hubCodeTabs .mini-tab').forEach((b) => b.classList.toggle('active', b === btn));
      updateFlowAndCode();
    });
    $('copyHubCodeBtn').addEventListener('click', () => {
      navigator.clipboard?.writeText($('hubCodeBlock').textContent);
      showToast('Copied integration code');
    });

    // History
    $('historyList').addEventListener('click', (e) => {
      const rBtn = e.target.closest('[data-replay-idx]');
      if (rBtn) {
        const h = state.history[Number(rBtn.dataset.replayIdx)];
        state.voiceId = h.voiceId;
        state.modulationId = h.modId;
        $('scriptInput').value = h.text;
        renderVoiceTree();
        renderActiveVoiceBanner();
        renderModulationGrid();
        updateFlowAndCode();
        handleSynthesize();
        return;
      }
      const dBtn = e.target.closest('[data-dl-idx]');
      if (dBtn) {
        const h = state.history[Number(dBtn.dataset.dlIdx)];
        if (h.blob) I.downloadBlob(h.blob, `${h.voiceId}_${h.modId}.wav`);
      }
    });
    $('clearHistoryBtn').addEventListener('click', () => {
      state.history = [];
      renderHistory();
    });

    // Scene Script
    $('loadDemoSceneBtn').addEventListener('click', loadDemoScene);
    $('addSceneLineBtn').addEventListener('click', () => {
      state.scene.push({ voiceId: state.voiceId, modulationId: state.modulationId, text: currentVoice().sampleDialogue });
      renderSceneLines();
    });
    $('sceneGapSlider').addEventListener('input', (e) => {
      state.sceneGapMs = Number(e.target.value);
      $('sceneGapVal').textContent = `${state.sceneGapMs} ms`;
    });
    $('renderSceneBtn').addEventListener('click', renderFullScene);
    $('downloadSceneBtn').addEventListener('click', () => {
      if (state.sceneBlob) I.downloadBlob(state.sceneBlob, 'mik_scene_dialogue.wav');
    });
    $('sceneLines').addEventListener('change', (e) => {
      const idx = e.target.dataset.idx;
      if (idx === undefined) return;
      if (e.target.classList.contains('scene-voice')) state.scene[idx].voiceId = e.target.value;
      if (e.target.classList.contains('scene-mod')) state.scene[idx].modulationId = e.target.value;
    });
    $('sceneLines').addEventListener('input', (e) => {
      if (e.target.classList.contains('scene-text')) state.scene[e.target.dataset.idx].text = e.target.value;
    });
    $('sceneLines').addEventListener('click', async (e) => {
      const del = e.target.closest('[data-scene-del]');
      if (del) {
        state.scene.splice(Number(del.dataset.sceneDel), 1);
        renderSceneLines();
        return;
      }
      const play = e.target.closest('[data-scene-play]');
      if (play) {
        const line = state.scene[Number(play.dataset.scenePlay)];
        state.voiceId = line.voiceId;
        state.modulationId = line.modulationId;
        $('scriptInput').value = line.text;
        await handleSynthesize();
      }
    });

    // API Ping & Providers
    $('pingApiBtn').addEventListener('click', async () => {
      const box = $('apiPingResult');
      box.textContent = 'Pinging local MIK REST server...';
      const res = await A.probeLocalServer();
      if (res.online) {
        box.innerHTML = `<span class="ok">● Online</span> — ${escapeHtml(JSON.stringify(res.info))}`;
      } else {
        box.innerHTML = `<span class="warn">● Offline</span> — Start the MIK Linux Desktop app or run <code>python3 linux/server.py</code>`;
      }
      updateEngineBadge();
    });

    $('saveProvidersBtn').addEventListener('click', async () => {
      A.saveConfig({
        provider: $('cfgProvider').value,
        localUrl: $('cfgLocalUrl').value.trim() || 'http://127.0.0.1:8787',
        sarvamKey: $('cfgSarvamKey').value.trim(),
        geminiKey: $('cfgGeminiKey').value.trim(),
        azureKey: $('cfgAzureKey').value.trim(),
        azureRegion: $('cfgAzureRegion').value.trim() || 'centralindia',
        googleKey: $('cfgGoogleKey').value.trim(),
        elevenKey: $('cfgElevenKey').value.trim()
      });
      await updateEngineBadge();
      await renderProvidersDiagnostics();
      updateFlowAndCode();
      showToast('Provider settings saved locally');
    });

    const tpBtn = $('testProviderBtn');
    if (tpBtn) {
      tpBtn.addEventListener('click', async () => {
        const box = $('providerTestResult');
        box.classList.remove('hidden');
        box.textContent = 'Saving and testing active TTS provider with "నమస్కారం"...';
        tpBtn.disabled = true;
        A.saveConfig({
          provider: $('cfgProvider').value,
          localUrl: $('cfgLocalUrl').value.trim() || 'http://127.0.0.1:8787',
          sarvamKey: $('cfgSarvamKey').value.trim(),
          geminiKey: $('cfgGeminiKey').value.trim(),
          azureKey: $('cfgAzureKey').value.trim(),
          azureRegion: $('cfgAzureRegion').value.trim() || 'centralindia',
          googleKey: $('cfgGoogleKey').value.trim(),
          elevenKey: $('cfgElevenKey').value.trim()
        });
        await A.probeLocalServer();
        try {
          const res = await A.synthesize({
            text: 'నమస్కారం',
            voice: currentVoice(),
            modulation: V.getModulationById('natural'),
            dialect: currentDialect(),
            dsp: currentDsp(),
            intensity: 0.8,
            flowMode: true,
            humanMode: true,
            overrides: {}
          });
          if (res.blob) {
            A.playBlobReliable(res.blob);
            box.innerHTML = `<span class="ok">✓ WORKING!</span> Engine: <code>${escapeHtml(res.engine)}</code> (${res.buffer ? res.buffer.duration.toFixed(2) + 's ' : ''}audio returned &amp; playing — also loaded in Console audio bar!)`;
          } else if (res.buffer) {
            A.playAudioBuffer(res.buffer);
            box.innerHTML = `<span class="ok">✓ WORKING!</span> Engine: <code>${escapeHtml(res.engine)}</code> (${res.buffer.duration.toFixed(2)}s audio returned &amp; played)`;
          } else {
            box.innerHTML = `<span class="ok">✓ Responded via</span> <code>${escapeHtml(res.engine)}</code>`;
          }
          showToast('Provider test succeeded!');
        } catch (err) {
          box.innerHTML = `<span class="warn">✗ Error:</span> ${escapeHtml(err.message || String(err))}`;
          showToast('Provider test failed — see exact reason');
        } finally {
          tpBtn.disabled = false;
          updateEngineBadge();
          renderProvidersDiagnostics();
        }
      });
    }
  }

  function applyQueryParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'embed') document.body.classList.add('embed-mode');
    const vParam = params.get('voice');
    if (vParam && V.MIK_VOICES.some((v) => v.id === vParam)) state.voiceId = vParam;
    const mParam = params.get('mod');
    if (mParam && V.MIK_MODULATIONS.some((m) => m.id === mParam)) state.modulationId = mParam;
    const savedTheme = localStorage.getItem('mik_theme');
    if (savedTheme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      $('themeIcon').textContent = '☾';
    }
  }

  function init() {
    applyQueryParams();
    renderVoiceTree();
    renderActiveVoiceBanner();
    renderModulationGrid();
    renderDialectsAndPhrases();
    $('scriptInput').value = getDisplaySample(currentVoice());
    if ($('scriptLangSelect')) $('scriptLangSelect').value = state.scriptLang;
    loadDemoScene();
    bindEvents();
    updateFlowAndCode();
    updateEngineBadge();

    // Refresh browser speech voices when loaded async
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => updateEngineBadge();
    }

    // PostMessage bridge for embedding in external studio apps
    I.initPostMessageBridge({
      onSynth: async (msg) => {
        if (msg.voiceId) state.voiceId = msg.voiceId;
        if (msg.modulation) state.modulationId = msg.modulation;
        if (typeof msg.flowMode === 'boolean') state.flowMode = msg.flowMode;
        if (msg.text) $('scriptInput').value = msg.text;
        renderVoiceTree();
        renderActiveVoiceBanner();
        renderModulationGrid();
        updateFlowAndCode();
        await handleSynthesize();
        return { voiceId: state.voiceId, modulation: state.modulationId, filename: state.lastFilename };
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
