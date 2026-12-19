import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  FlaskConical,
  BookMarked,
  ClipboardCheck,
  MessageSquare,
  Moon,
  Sun,
  ScrollText,
  Languages,
} from 'lucide-react';
import { LESSON_META, UI_STRINGS, type SgkItem } from './data/lessonData';
import { useLocalStorage } from './lib/useLocalStorage';
import { runLatexToSpeechTests } from './lib/latexToSpeech';
import { stopSpeaking } from './lib/speech';
import { FormulaDrawer } from './components/FormulaDrawer';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { TheoryTab } from './components/tabs/TheoryTab';
import { LabTab } from './components/tabs/LabTab';
import { TextbookTab } from './components/tabs/TextbookTab';
import { PracticeTab } from './components/tabs/PracticeTab';
import { TutorTab } from './components/tabs/TutorTab';

type TabId = 'theory' | 'lab' | 'textbook' | 'practice' | 'tutor';
type FontScale = 'sm' | 'md' | 'lg' | 'xl';
const FONT_SCALES: FontScale[] = ['sm', 'md', 'lg', 'xl'];

export default function App() {
  const [lang, setLang] = useLocalStorage<'vi' | 'en'>('toan10-bai18-lang', 'vi');
  const [dark, setDark] = useLocalStorage<boolean>('toan10-bai18-dark', false);
  const [fontScale, setFontScale] = useLocalStorage<FontScale>('toan10-bai18-font', 'md');
  const [activeTab, setActiveTab] = useState<TabId>('theory');
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1);
  const [understoodIds, setUnderstoodIds] = useLocalStorage<string[]>(
    'toan10-bai18-understood',
    []
  );
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    document.documentElement.dataset.fontScale = fontScale;
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.lang = lang;
    if (lang === 'vi') {
      stopSpeaking();
      setGlossaryOpen(false);
    }
  }, [lang]);

  useEffect(() => {
    runLatexToSpeechTests();
  }, []);

  const changeFontScale = (delta: 1 | -1) => {
    setFontScale((prev) => {
      const idx = FONT_SCALES.indexOf(prev);
      const next = Math.min(FONT_SCALES.length - 1, Math.max(0, idx + delta));
      return FONT_SCALES[next];
    });
  };

  const toggleUnderstood = (id: string) => {
    setUnderstoodIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAskTutor = (item: SgkItem) => {
    const prompt =
      lang === 'vi'
        ? `Giúp mình làm ${item.name.vi} (trang ${item.page}): ${item.problem.vi}`
        : `Help me solve ${item.name.en} (page ${item.page}): ${item.problem.en}`;
    setPendingTutorPrompt(prompt);
    setActiveTab('tutor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'theory', label: UI_STRINGS.tab1[lang], icon: <BookOpen className="w-4 h-4 shrink-0" /> },
    { id: 'lab', label: UI_STRINGS.tab2[lang], icon: <FlaskConical className="w-4 h-4 shrink-0" /> },
    { id: 'textbook', label: UI_STRINGS.tab3[lang], icon: <BookMarked className="w-4 h-4 shrink-0" /> },
    { id: 'practice', label: UI_STRINGS.tab4[lang], icon: <ClipboardCheck className="w-4 h-4 shrink-0" /> },
    { id: 'tutor', label: UI_STRINGS.tab5[lang], icon: <MessageSquare className="w-4 h-4 shrink-0" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 no-print">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate">
              {LESSON_META.title[lang]}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Formula Drawer Button */}
            <button
              type="button"
              onClick={() => setFormulaOpen(true)}
              aria-label={UI_STRINGS.formulaSheet[lang]}
              title={UI_STRINGS.formulaSheet[lang]}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              <ScrollText className="w-4 h-4 text-sky-700 dark:text-sky-400" />
              <span className="hidden md:inline">{UI_STRINGS.formulaSheet[lang]}</span>
            </button>

            {/* English-only Glossary Button */}
            {lang === 'en' && (
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                aria-label="Glossary"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-sky-900 dark:text-sky-200 whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
              >
                <Languages className="w-4 h-4" />
                <span className="hidden sm:inline">Glossary</span>
              </button>
            )}

            {/* VI | EN toggle */}
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
              aria-label="Toggle Vietnamese or English"
              className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              <span
                className={`px-2 py-1 rounded-md transition-colors ${
                  lang === 'vi'
                    ? 'bg-sky-700 text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                VI
              </span>
              <span
                className={`px-2 py-1 rounded-md transition-colors ${
                  lang === 'en'
                    ? 'bg-sky-700 text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                EN
              </span>
            </button>

            {/* Font size A- / A+ (desktop & tablet) */}
            <div className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => changeFontScale(-1)}
                disabled={fontScale === 'sm'}
                aria-label="Decrease font size"
                className="px-2 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer min-h-[34px]"
              >
                A−
              </button>
              <button
                type="button"
                onClick={() => changeFontScale(1)}
                disabled={fontScale === 'xl'}
                aria-label="Increase font size"
                className="px-2 py-1.5 text-xs font-semibold border-l border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer min-h-[34px]"
              >
                A+
              </button>
            </div>

            {/* Light / Dark Mode */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav
          aria-label="Lesson sections"
          className="border-t border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900"
        >
          <div className="max-w-6xl mx-auto px-2 sm:px-6 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1 py-1">
              {tabs.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(t.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px] ${
                      active
                        ? 'bg-sky-700 text-white dark:bg-sky-600'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50'
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {lang === 'en' && (
              <div className="hidden md:flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 shrink-0 py-1">
                <span>Speed:</span>
                {[0.8, 1, 1.2].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSpeechRate(r)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer tabular-nums ${
                      speechRate === r
                        ? 'bg-sky-100 dark:bg-sky-900/60 text-sky-900 dark:text-sky-200'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {r}×
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-7">
        {/* Mobile English Speech Rate & Font Size Bar */}
        <div className="flex sm:hidden items-center justify-between gap-2 mb-4 no-print">
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
            <button
              type="button"
              onClick={() => changeFontScale(-1)}
              disabled={fontScale === 'sm'}
              className="px-2.5 py-1.5 text-xs font-semibold disabled:opacity-35"
            >
              A−
            </button>
            <button
              type="button"
              onClick={() => changeFontScale(1)}
              disabled={fontScale === 'xl'}
              className="px-2.5 py-1.5 text-xs font-semibold border-l border-slate-200 dark:border-slate-700 disabled:opacity-35"
            >
              A+
            </button>
          </div>
          {lang === 'en' && (
            <div className="flex items-center gap-1 text-xs">
              {[0.8, 1, 1.2].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSpeechRate(r)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold tabular-nums ${
                    speechRate === r
                      ? 'bg-sky-700 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {r}×
                </button>
              ))}
            </div>
          )}
        </div>

        {activeTab === 'theory' && <TheoryTab lang={lang} speechRate={speechRate} />}
        {activeTab === 'lab' && <LabTab lang={lang} />}
        {activeTab === 'textbook' && (
          <TextbookTab
            lang={lang}
            speechRate={speechRate}
            understoodIds={understoodIds}
            onToggleUnderstood={toggleUnderstood}
            onAskTutor={handleAskTutor}
          />
        )}
        {activeTab === 'practice' && <PracticeTab lang={lang} speechRate={speechRate} />}
        {activeTab === 'tutor' && (
          <TutorTab
            lang={lang}
            pendingPrompt={pendingTutorPrompt}
            onClearPendingPrompt={() => setPendingTutorPrompt(null)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 px-4 text-center text-xs text-slate-500 dark:text-slate-400 no-print">
        {LESSON_META.book[lang]}
      </footer>

      {/* Slide-over Drawers */}
      <FormulaDrawer open={formulaOpen} onClose={() => setFormulaOpen(false)} lang={lang} />
      {lang === 'en' && (
        <GlossaryDrawer
          open={glossaryOpen}
          onClose={() => setGlossaryOpen(false)}
          speechRate={speechRate}
        />
      )}
    </div>
  );
}
