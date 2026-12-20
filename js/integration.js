/**
 * MIK Voice Studio — Studio Integration Snippet Generator & PostMessage Bridge
 * Makes embedding or calling MIK Voice Studio from external studio tools effortless.
 */

(function (global) {
  'use strict';

  function buildSnippets({ text, voice, modulation, dialect, flowMode, pauseMs, intensity, baseUrl }) {
    const url = (baseUrl || 'http://127.0.0.1:8787').replace(/\/+$/, '');
    const payload = {
      text: text || voice.sampleDialogue,
      voiceId: voice.id,
      modulation: modulation.id,
      dialect: dialect.id,
      intensity: Number(Number(intensity).toFixed(2)),
      flowMode: Boolean(flowMode),
      pauseMs: Number(pauseMs),
      format: 'wav'
    };
    const jsonPretty = JSON.stringify(payload, null, 2);

    const js = `// MIK Voice Studio — Studio Fetch Integration
async function speakCharacter(dialogueText) {
  const res = await fetch('${url}/api/synthesize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(${jsonPretty.replace(/\n/g, '\n    ')})
  });
  if (!res.ok) throw new Error(await res.text());
  const audioBlob = await res.blob();
  const audioUrl = URL.createObjectURL(audioBlob);
  new Audio(audioUrl).play();
  return { audioBlob, audioUrl, engine: res.headers.get('X-MIK-Engine') };
}`;

    const py = `# MIK Voice Studio — Python Studio Integration
import requests

payload = ${jsonPretty.replace(/true/g, 'True').replace(/false/g, 'False')}
res = requests.post("${url}/api/synthesize", json=payload, timeout=60)
res.raise_for_status()

with open("${voice.id}_${modulation.id}.wav", "wb") as f:
    f.write(res.content)
print("Saved using engine:", res.headers.get("X-MIK-Engine"))`;

    const curl = `curl -X POST "${url}/api/synthesize" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(payload)}' \\
  --output ${voice.id}_${modulation.id}.wav`;

    const embed = `<!-- Embed MIK Voice Studio directly inside any Studio Web App -->
<iframe
  id="mik-voice"
  src="https://sivakumarperneti.github.io/mik-voice-studio/?mode=embed&voice=${voice.id}&mod=${modulation.id}"
  width="100%" height="560" style="border:0;border-radius:14px;"
  allow="autoplay">
</iframe>
<script>
  // Trigger synthesis from your studio app via postMessage
  document.getElementById('mik-voice').contentWindow.postMessage({
    type: 'MIK_SYNTH',
    voiceId: '${voice.id}',
    modulation: '${modulation.id}',
    flowMode: ${Boolean(flowMode)},
    text: ${JSON.stringify(payload.text)}
  }, '*');
</script>`;

    return { js, py, curl, embed, json: jsonPretty };
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 300);
  }

  function downloadJson(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    downloadBlob(blob, filename);
  }

  function initPostMessageBridge(handlers) {
    window.addEventListener('message', async (ev) => {
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'MIK_PING') {
        ev.source?.postMessage({ type: 'MIK_PONG', app: 'MIK voice studio', version: '1.0.0' }, '*');
      } else if (msg.type === 'MIK_LIST_VOICES') {
        ev.source?.postMessage({
          type: 'MIK_VOICES',
          manifest: global.MIK_VOICE_DATA.exportManifest()
        }, '*');
      } else if (msg.type === 'MIK_SYNTH' && handlers.onSynth) {
        const result = await handlers.onSynth(msg);
        ev.source?.postMessage({ type: 'MIK_SYNTH_DONE', requestId: msg.requestId || null, result }, '*');
      }
    });
  }

  global.MIK_INTEGRATION = {
    buildSnippets,
    downloadBlob,
    downloadJson,
    initPostMessageBridge
  };
})(typeof window !== 'undefined' ? window : globalThis);
