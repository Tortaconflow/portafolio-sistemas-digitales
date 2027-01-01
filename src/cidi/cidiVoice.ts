/* Cidi V0.6: local-only Web Speech API synthesis (no microphone, no remote services). */

export function pickLocalMexicanVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const localMx = voices.find((v) => v.localService && /^es[-_]MX/i.test(v.lang));
  if (localMx) return localMx;
  return voices.find((v) => v.localService && /^es/i.test(v.lang)) ?? null;
}

export function cancelCidiSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakCidi(
  text: string,
  rate: number,
  callbacks?: { onStart?: () => void; onEnd?: () => void }
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const voice = pickLocalMexicanVoice();
  if (!voice) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.voice = voice;
  utter.lang = voice.lang;
  utter.rate = rate;
  utter.onstart = () => callbacks?.onStart?.();
  utter.onend = () => callbacks?.onEnd?.();
  utter.onerror = () => callbacks?.onEnd?.();
  window.speechSynthesis.speak(utter);
  return true;
}
