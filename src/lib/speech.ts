// Browser Web Speech API wrappers for Listen (speechSynthesis) and Read-to-check (SpeechRecognition)

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResult {
  readonly length: number;
  [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEventLike {
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEventLike {
  error: string;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'en-US' && /natural|google|samantha|aria|jenny/i.test(v.name)) ||
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  );
}

export function speakText(
  text: string,
  opts: { rate?: number; onEnd?: () => void; onError?: () => void } = {}
): void {
  if (!isSpeechSynthesisSupported()) {
    opts.onError?.();
    return;
  }
  stopSpeaking();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-US';
  utter.rate = opts.rate ?? 1;
  const voice = pickEnglishVoice();
  if (voice) utter.voice = voice;
  utter.onend = () => opts.onEnd?.();
  utter.onerror = () => opts.onError?.();
  window.speechSynthesis.speak(utter);
}

// Speak multiple segments sequentially, reporting the active segment index
export function speakSegments(
  segments: string[],
  opts: {
    rate?: number;
    onSegment?: (idx: number) => void;
    onEnd?: () => void;
    cancelRef: { cancelled: boolean };
  }
): void {
  if (!isSpeechSynthesisSupported() || segments.length === 0) {
    opts.onEnd?.();
    return;
  }
  stopSpeaking();
  opts.cancelRef.cancelled = false;

  const run = (idx: number) => {
    if (opts.cancelRef.cancelled || idx >= segments.length) {
      opts.onSegment?.(-1);
      opts.onEnd?.();
      return;
    }
    const text = segments[idx].trim();
    if (!text) {
      run(idx + 1);
      return;
    }
    opts.onSegment?.(idx);
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = opts.rate ?? 1;
    const voice = pickEnglishVoice();
    if (voice) utter.voice = voice;
    utter.onend = () => run(idx + 1);
    utter.onerror = () => {
      if (!opts.cancelRef.cancelled) {
        opts.onSegment?.(-1);
        opts.onEnd?.();
      }
    };
    window.speechSynthesis.speak(utter);
  };
  run(0);
}

export interface PronunciationResult {
  transcript: string;
  score: number; // 0..100
  words: Array<{ word: string; matched: boolean }>;
}

function normWord(w: string): string {
  return w
    .toLowerCase()
    .replace(/[^a-z0-9'-]/g, '')
    .trim();
}

export function scorePronunciation(expected: string, actual: string): PronunciationResult {
  const expWords = expected
    .split(/\s+/)
    .map((w) => ({ raw: w.replace(/[.,!?;:()"]/g, ''), norm: normWord(w) }))
    .filter((w) => w.norm.length > 0);
  const actWords = actual
    .split(/\s+/)
    .map((w) => normWord(w))
    .filter(Boolean);

  const remaining = [...actWords];
  let matchedCount = 0;

  const words = expWords.map((ew) => {
    const idx = remaining.indexOf(ew.norm);
    if (idx !== -1) {
      remaining.splice(idx, 1);
      matchedCount++;
      return { word: ew.raw, matched: true };
    }
    return { word: ew.raw, matched: false };
  });

  const score = expWords.length > 0 ? Math.round((matchedCount / expWords.length) * 100) : 0;
  return { transcript: actual, score, words };
}

export function recognizeOnce(opts: {
  onResult: (transcript: string) => void;
  onError: (code: string) => void;
  onEnd: () => void;
}): () => void {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    opts.onError('unsupported');
    opts.onEnd();
    return () => {};
  }
  const rec = new Ctor();
  rec.lang = 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (ev) => {
    const text = ev.results?.[0]?.[0]?.transcript ?? '';
    opts.onResult(text);
  };
  rec.onerror = (ev) => {
    opts.onError(ev.error || 'error');
  };
  rec.onend = () => opts.onEnd();
  try {
    rec.start();
  } catch {
    opts.onError('start-failed');
    opts.onEnd();
  }
  return () => {
    try {
      rec.stop();
    } catch {
      // ignore stop errors
    }
  };
}
