/* Web Speech API 日文朗讀模組（完整沙盒容錯、零外網依賴） */
window.AkamiSpeech = (() => {
  let cachedJaVoice = null;

  function getSynth() {
    try {
      return ('speechSynthesis' in window) ? window.speechSynthesis : null;
    } catch {
      return null;
    }
  }

  function pickVoice() {
    try {
      const synth = getSynth();
      if (!synth) return null;
      const voices = synth.getVoices() || [];
      const jaVoices = voices.filter((v) => /^ja(-|_|$)/i.test(v.lang));
      if (!jaVoices.length) return null;
      cachedJaVoice =
        jaVoices.find((v) => /Kyoko|Otoya|Nanami|Keita|Google 日本語/i.test(v.name)) ||
        jaVoices[0];
      return cachedJaVoice;
    } catch {
      return null;
    }
  }

  try {
    const synth = getSynth();
    if (synth) {
      synth.onvoiceschanged = () => pickVoice();
      pickVoice();
    }
  } catch {}

  function speak(text, rate = 0.95) {
    try {
      const synth = getSynth();
      if (!text || !synth || typeof SpeechSynthesisUtterance === 'undefined') return false;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      u.rate = Math.max(0.6, Math.min(1.25, rate || 0.95));
      const v = cachedJaVoice || pickVoice();
      if (v) u.voice = v;
      synth.speak(u);
      return true;
    } catch {
      return false;
    }
  }

  function stop() {
    try {
      const synth = getSynth();
      if (synth) synth.cancel();
    } catch {}
  }

  return { speak, stop, hasVoice: () => Boolean(cachedJaVoice || pickVoice()) };
})();
