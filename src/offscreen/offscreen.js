(function initOffscreen() {
  'use strict';

  const synth = window.speechSynthesis;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let audioContext = null;
  let speaking = false;

  function clamp(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function wait(ms) {
    return new Promise(function resolveLater(resolve) {
      setTimeout(resolve, ms);
    });
  }

  function getVoices() {
    if (!synth || typeof synth.getVoices !== 'function') return [];
    return synth.getVoices().map(function mapVoice(voice) {
      return {
        voiceURI: voice.voiceURI,
        name: voice.name,
        lang: voice.lang,
        localService: Boolean(voice.localService),
        default: Boolean(voice.default)
      };
    });
  }

  function chooseVoice(voiceURI, text) {
    const voices = synth && typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    if (!voices.length) return null;
    if (voiceURI) {
      const exact = voices.find(function matchExact(voice) { return voice.voiceURI === voiceURI; });
      if (exact) return exact;
    }
    const hasChinese = /[\u3400-\u9fff]/.test(String(text || ''));
    const targetPrefix = hasChinese ? 'zh' : (navigator.language || 'en').slice(0, 2).toLowerCase();
    const preferred = voices.find(function matchLanguage(voice) {
      return String(voice.lang || '').toLowerCase().startsWith(targetPrefix) && voice.localService;
    }) || voices.find(function matchAnyLanguage(voice) {
      return String(voice.lang || '').toLowerCase().startsWith(targetPrefix);
    });
    return preferred || voices.find(function matchDefault(voice) { return voice.default; }) || voices[0];
  }

  function speak(payload) {
    return new Promise(function runSpeech(resolve) {
      if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
        resolve({ ok: false, error: 'voice_unsupported' });
        return;
      }
      const text = String(payload && payload.text || '').trim().slice(0, 1000);
      if (!text) {
        resolve({ ok: false, error: 'empty_text' });
        return;
      }
      if (speaking) {
        resolve({ ok: false, error: 'voice_busy' });
        return;
      }
      const voice = chooseVoice(payload && payload.voiceURI, text);
      if (!voice) {
        resolve({ ok: false, error: 'voice_no_voice' });
        return;
      }
      speaking = true;
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang || (navigator.language || 'zh-CN');
      utterance.rate = clamp(payload && payload.rate, 0.5, 2, 1);
      utterance.pitch = clamp(payload && payload.pitch, 0, 2, 1);
      utterance.volume = clamp(payload && payload.volume, 0, 1, 0.8);
      let settled = false;
      let started = false;
      const timeoutMs = clamp(8000 + text.length * 90, 8000, 60000, 12000);

      function finish(result) {
        if (settled) return;
        settled = true;
        clearTimeout(watchdog);
        speaking = false;
        resolve(result);
      }

      const watchdog = setTimeout(function onTimeout() {
        try { synth.cancel(); } catch (_) {}
        finish({ ok: false, error: started ? 'voice_timeout_after_start' : 'voice_timeout' });
      }, timeoutMs);

      utterance.onstart = function onStart() {
        started = true;
      };
      utterance.onend = function onEnd() {
        finish({ ok: true, voice: voice.name, lang: voice.lang });
      };
      utterance.onerror = function onError(event) {
        finish({ ok: false, error: (event && event.error) || 'voice_error' });
      };
      try {
        synth.cancel();
        setTimeout(function startSpeech() {
          if (settled) return;
          try { synth.speak(utterance); } catch (error) {
            finish({ ok: false, error: error && error.message ? error.message : 'voice_error' });
          }
        }, 30);
      } catch (error) {
        finish({ ok: false, error: error && error.message ? error.message : 'voice_error' });
      }
    });
  }

  async function playTone(payload) {
    if (!AudioContextClass) return { ok: false, error: 'tone_unsupported' };
    try {
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === 'suspended') await audioContext.resume();
      const volume = clamp(payload && payload.volume, 0, 1, 0.65) * 0.22;
      const now = audioContext.currentTime + 0.03;
      const notes = [
        { at: now, frequency: 659.25, length: 0.18 },
        { at: now + 0.24, frequency: 783.99, length: 0.28 }
      ];
      notes.forEach(function scheduleNote(note) {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(note.frequency, note.at);
        gain.gain.setValueAtTime(0.0001, note.at);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), note.at + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, note.at + note.length);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(note.at);
        oscillator.stop(note.at + note.length + 0.03);
      });
      await wait(640);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error && error.message ? error.message : 'tone_error' };
    }
  }

  chrome.runtime.onMessage.addListener(function onMessage(message, sender, sendResponse) {
    if (!message || message.target !== 'offscreen') return false;
    if (message.type === 'GET_VOICES') {
      sendResponse({ ok: true, voices: getVoices() });
      return false;
    }
    if (message.type === 'SPEAK') {
      speak(message).then(sendResponse);
      return true;
    }
    if (message.type === 'PLAY_TONE') {
      playTone(message).then(sendResponse);
      return true;
    }
    sendResponse({ ok: false, error: 'unknown_offscreen_message' });
    return false;
  });
})();
