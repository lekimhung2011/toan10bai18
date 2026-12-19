import React, { useState, useRef, useEffect } from 'react';
import { Volume2, Square, Mic, RotateCcw } from 'lucide-react';
import {
  isSpeechRecognitionSupported,
  recognizeOnce,
  scorePronunciation,
  speakText,
  speakSegments,
  stopSpeaking,
  type PronunciationResult,
} from '../lib/speech';
import { richTextToSpeech } from '../lib/latexToSpeech';

interface ListenButtonProps {
  text: string;
  label: string;
  stopLabel: string;
  rate?: number;
  className?: string;
  onSegmentChange?: (idx: number) => void;
  segmented?: boolean;
  size?: 'sm' | 'lg';
}

export function ListenButton({
  text,
  label,
  stopLabel,
  rate = 1,
  className = '',
  onSegmentChange,
  segmented = false,
  size = 'sm',
}: ListenButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const cancelRef = useRef({ cancelled: false });

  useEffect(() => {
    return () => {
      cancelRef.current.cancelled = true;
    };
  }, []);

  const handleToggle = () => {
    if (speaking) {
      cancelRef.current.cancelled = true;
      stopSpeaking();
      setSpeaking(false);
      onSegmentChange?.(-1);
      return;
    }

    setSpeaking(true);
    if (segmented) {
      const lines = text.split('\n').filter((l) => l.trim().length > 0);
      const spokenLines = lines.map((l) => richTextToSpeech(l));
      speakSegments(spokenLines, {
        rate,
        cancelRef: cancelRef.current,
        onSegment: (idx) => onSegmentChange?.(idx),
        onEnd: () => {
          setSpeaking(false);
          onSegmentChange?.(-1);
        },
      });
    } else {
      const spoken = richTextToSpeech(text);
      speakText(spoken, {
        rate,
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    }
  };

  const sizeCls =
    size === 'lg'
      ? 'min-h-[44px] px-4 py-2.5 text-sm font-medium rounded-lg gap-2'
      : 'px-3 py-1.5 text-xs font-medium rounded-md gap-1.5 min-h-[36px]';

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={speaking ? stopLabel : label}
      className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors cursor-pointer ${sizeCls} ${
        speaking
          ? 'bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500'
          : 'bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800 dark:hover:bg-sky-900/60'
      } ${className}`}
    >
      {speaking ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-4 h-4" />}
      <span>{speaking ? stopLabel : label}</span>
    </button>
  );
}

interface ReadCheckButtonProps {
  expected: string;
  label: string;
  unsupportedMessage: string;
  size?: 'sm' | 'lg';
  className?: string;
}

export function ReadCheckButton({
  expected,
  label,
  unsupportedMessage,
  size = 'lg',
  className = '',
}: ReadCheckButtonProps) {
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const supported = isSpeechRecognitionSupported();

  const handleStart = () => {
    if (listening) {
      stopRef.current?.();
      setListening(false);
      return;
    }
    setErrorMsg(null);
    setResult(null);
    setListening(true);
    stopRef.current = recognizeOnce({
      onResult: (transcript) => {
        if (!transcript.trim()) {
          setErrorMsg('No speech detected. Please try again.');
        } else {
          setResult(scorePronunciation(expected, transcript));
        }
      },
      onError: (code) => {
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setErrorMsg('Microphone permission denied. Please allow microphone access in your browser.');
        } else if (code === 'unsupported') {
          setErrorMsg(unsupportedMessage);
        } else if (code !== 'no-speech' && code !== 'aborted') {
          setErrorMsg('Could not capture audio. Please try again.');
        }
      },
      onEnd: () => {
        setListening(false);
      },
    });
  };

  if (!supported) {
    return (
      <div className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
        {unsupportedMessage}
      </div>
    );
  }

  const sizeCls =
    size === 'lg'
      ? 'min-h-[44px] px-4 py-2.5 text-sm font-medium rounded-lg gap-2'
      : 'px-3 py-1.5 text-xs font-medium rounded-md gap-1.5 min-h-[36px]';

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleStart}
        aria-label={label}
        className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors cursor-pointer w-full sm:w-auto ${sizeCls} ${
          listening
            ? 'bg-red-600 text-white hover:bg-red-700'
            : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-600 dark:hover:bg-slate-700'
        }`}
      >
        <Mic className="w-4 h-4" />
        <span>{listening ? 'Listening...' : label}</span>
      </button>

      {errorMsg && (
        <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">{errorMsg}</p>
      )}

      {result && (
        <div className="mt-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span className="font-semibold tabular-nums">
              {result.score}%{' '}
              {result.score >= 80 ? (
                <span className="text-emerald-700 dark:text-emerald-400">· Great! ✓</span>
              ) : (
                <span className="text-amber-700 dark:text-amber-400">· Keep trying</span>
              )}
            </span>
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-1 text-xs text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Try again
            </button>
          </div>
          <div className="flex flex-wrap gap-x-1.5 gap-y-1 leading-relaxed">
            {result.words.map((w, i) => (
              <span
                key={i}
                className={
                  w.matched
                    ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                    : 'text-red-600 dark:text-red-400 line-through'
                }
              >
                {w.word}
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            You said: “{result.transcript}”
          </p>
        </div>
      )}
    </div>
  );
}
