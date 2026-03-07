/**
 * speech.ts — Web Speech API utilities for BLD Trainer voice mode
 */

/**
 * Check if speech synthesis is available in this environment.
 */
export function isSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Format a Speffz letter for clear pronunciation in Chinese.
 * e.g. "a" → "字母 A"
 */
function formatLetter(letter: string): string {
  return `字母 ${letter.toUpperCase()}`;
}

/**
 * Speak a Speffz letter clearly using zh-CN TTS.
 * Cancels any ongoing speech first.
 *
 * @param letter - single Speffz letter (a-x)
 * @param lang   - BCP-47 language tag (default: 'zh-CN')
 */
export function speak(letter: string, lang = 'zh-CN'): void {
  if (!isSpeechAvailable()) return;

  // Cancel any ongoing utterance
  window.speechSynthesis.cancel();

  const text = formatLetter(letter);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  utterance.pitch = 1.0;

  // Prefer a zh-CN voice if available
  const voices = window.speechSynthesis.getVoices();
  const zhVoice = voices.find(
    (v) => v.lang.startsWith('zh') && v.lang.includes('CN')
  );
  if (zhVoice) {
    utterance.voice = zhVoice;
  }

  window.speechSynthesis.speak(utterance);
}

/**
 * Speak a position description string (e.g. sticker.description or position label).
 * Uses the same cancellation behaviour as speak().
 */
export function speakText(text: string, lang = 'zh-CN'): void {
  if (!isSpeechAvailable()) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;

  const voices = window.speechSynthesis.getVoices();
  const zhVoice = voices.find(
    (v) => v.lang.startsWith('zh') && v.lang.includes('CN')
  );
  if (zhVoice) utterance.voice = zhVoice;

  window.speechSynthesis.speak(utterance);
}

/**
 * Stop any ongoing speech immediately.
 */
export function stopSpeech(): void {
  if (isSpeechAvailable()) {
    window.speechSynthesis.cancel();
  }
}
