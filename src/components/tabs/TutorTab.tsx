import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Plus,
  Trash2,
  Copy,
  Check,
  Download,
  History,
  X,
  Pencil,
  BookOpen,
} from 'lucide-react';
import { SGK_ITEMS, type SgkItem } from '../../data/lessonData';
import { useLocalStorage } from '../../lib/useLocalStorage';
import { autoConvertPlainMath, copyToClipboard } from '../../lib/textUtils';
import { RichText } from '../RichText';

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface TutorConversation {
  id: string;
  title: string;
  dateKey: string;
  updatedAt: number;
  messages: TutorMessage[];
}

interface TutorTabProps {
  lang: 'vi' | 'en';
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
}

const MATH_TOOLBAR = [
  { label: 'a/b', insert: '$\\dfrac{}{}$' },
  { label: '√', insert: '$\\sqrt{}$' },
  { label: '^', insert: '^{ }' },
  { label: '_', insert: '_{ }' },
  { label: 'x²', insert: '$x^2$' },
  { label: 'x₁', insert: '$x_1$' },
  { label: '≥', insert: '$\\ge$' },
  { label: '≤', insert: '$\\le$' },
  { label: '≠', insert: '$\\ne$' },
  { label: '∈', insert: '$\\in$' },
  { label: '∉', insert: '$\\notin$' },
  { label: 'ℝ', insert: '$\\mathbb{R}$' },
  { label: '\\', insert: '$\\setminus$' },
  { label: '∞', insert: '$\\infty$' },
  { label: '[a; b]', insert: '$[a; b]$' },
  { label: '(a; b)', insert: '$(a; b)$' },
  { label: '∀', insert: '$\\forall$' },
  { label: '⇒', insert: '$\\Rightarrow$' },
  { label: '⇔', insert: '$\\iff$' },
  { label: '∪', insert: '$\\cup$' },
  { label: '∩', insert: '$\\cap$' },
  { label: 'f(x)', insert: '$f(x)$' },
  { label: '( )', insert: '()' },
  { label: '{ }', insert: '$\\{\\}$' },
];

const QUICK_CHIPS = {
  vi: [
    'Vì sao phải thử lại sau khi bình phương hai vế?',
    'Giải thích mẹo loại nhanh nghiệm ngoại lai ở dạng √ = dx + e',
    'Giúp mình lập phương trình bài bác Việt chèo thuyền',
    'Giúp mình làm Bài 6.20',
  ],
  en: [
    'Why must we check solutions after squaring both sides?',
    'Explain how to spot extraneous roots in √ = dx + e',
    'Help me set up the Mr. Viet boat equation',
    'Help me solve Exercise 6.20',
  ],
};

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function createConv(title: string): TutorConversation {
  return {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    dateKey: todayKey(),
    updatedAt: Date.now(),
    messages: [],
  };
}

export function TutorTab({ lang, pendingPrompt, onClearPendingPrompt }: TutorTabProps) {
  const [conversations, setConversations] = useLocalStorage<TutorConversation[]>(
    'toan10-bai18-tutor-history-v1',
    []
  );
  const [activeId, setActiveId] = useState<string>(() => conversations[0]?.id ?? '');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [selectedSgk, setSelectedSgk] = useState('');

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeConv = conversations.find((c) => c.id === activeId) ?? null;

  useEffect(() => {
    if (!activeId && conversations.length > 0) {
      setActiveId(conversations[0].id);
    }
  }, [activeId, conversations]);

  useEffect(() => {
    if (pendingPrompt) {
      setInput(pendingPrompt);
      onClearPendingPrompt();
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [pendingPrompt, onClearPendingPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, loading]);

  const insertAtCursor = (snippet: string) => {
    const el = inputRef.current;
    if (!el) {
      setInput((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart ?? input.length;
    const end = el.selectionEnd ?? input.length;
    const next = input.slice(0, start) + snippet + input.slice(end);
    setInput(next);
    setTimeout(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    }, 0);
  };

  const sendMessage = async (rawText: string, forceSolution = false) => {
    const cleaned = autoConvertPlainMath(rawText.trim());
    if (!cleaned || loading) return;

    setErrorMsg(null);
    let targetConvId = activeId;
    let baseMessages: TutorMessage[] = activeConv?.messages ?? [];

    const userMsg: TutorMessage = {
      id: `m-${Date.now()}-u`,
      role: 'user',
      content: cleaned,
      timestamp: Date.now(),
    };

    if (!targetConvId || !conversations.some((c) => c.id === targetConvId)) {
      const autoTitle = cleaned.replace(/\$/g, '').slice(0, 42) + (cleaned.length > 42 ? '…' : '');
      const created = createConv(autoTitle || (lang === 'vi' ? 'Cuộc trò chuyện mới' : 'New chat'));
      created.messages = [userMsg];
      targetConvId = created.id;
      baseMessages = [];
      setConversations((prev) => [created, ...prev]);
      setActiveId(created.id);
    } else {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== targetConvId) return c;
          const nextTitle =
            c.messages.length === 0
              ? cleaned.replace(/\$/g, '').slice(0, 42) + (cleaned.length > 42 ? '…' : '')
              : c.title;
          return {
            ...c,
            title: nextTitle,
            updatedAt: Date.now(),
            messages: [...c.messages, userMsg],
          };
        })
      );
    }

    if (!forceSolution) setInput('');
    setLoading(true);

    try {
      const historyPayload = [...baseMessages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          lang,
          requestFullSolution: forceSolution,
        }),
      });
      const data = (await resp.json()) as { reply?: string; error?: string };
      if (!resp.ok || !data.reply) {
        throw new Error(data.error || (lang === 'vi' ? 'Không thể kết nối gia sư AI.' : 'Unable to reach AI Tutor.'));
      }
      const botMsg: TutorMessage = {
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        content: data.reply,
        timestamp: Date.now(),
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? { ...c, updatedAt: Date.now(), messages: [...c.messages, botMsg] }
            : c
        )
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'vi'
            ? 'Lỗi kết nối. Vui lòng thử lại.'
            : 'Connection error. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    const created = createConv(lang === 'vi' ? 'Hội thoại mới' : 'New chat');
    setConversations((prev) => [created, ...prev]);
    setActiveId(created.id);
    setDrawerOpen(false);
  };

  const handleDeleteConv = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? '');
      }
      return next;
    });
  };

  const handleSaveRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title: trimmed } : c)));
    }
    setEditingId(null);
  };

  const handleExportTxt = () => {
    const conv = activeConv;
    if (!conv) return;
    const lines = [
      `Toán 10 - Bài 18: Phương trình quy về phương trình bậc hai`,
      `Tiêu đề: ${conv.title}`,
      `Ngày: ${conv.dateKey}`,
      '---',
      ...conv.messages.map((m) => `[${m.role === 'user' ? 'Học sinh' : 'Gia sư AI'}]\n${m.content}\n`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gia-su-bai18-${conv.dateKey}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAskSgkItem = (itemId: string) => {
    setSelectedSgk(itemId);
    const item: SgkItem | undefined = SGK_ITEMS.find((x) => x.id === itemId);
    if (!item) return;
    const prompt =
      lang === 'vi'
        ? `Giúp mình làm ${item.name.vi} (trang ${item.page}): ${item.problem.vi}`
        : `Help me solve ${item.name.en} (page ${item.page}): ${item.problem.en}`;
    setInput(prompt);
    inputRef.current?.focus();
  };

  const historyListContent = (
    <div className="flex flex-col h-full">
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
          {lang === 'vi' ? 'Lịch sử chat' : 'Chat history'}
        </span>
        <button
          type="button"
          onClick={handleNewChat}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-sky-700 text-white hover:bg-sky-800 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Mới' : 'New'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.length === 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400 p-3 text-center">
            {lang === 'vi' ? 'Chưa có cuộc trò chuyện nào.' : 'No saved chats yet.'}
          </p>
        )}
        {conversations.map((c) => {
          const isActive = c.id === activeId;
          return (
            <div
              key={c.id}
              className={`group rounded-lg p-2.5 text-xs transition-colors ${
                isActive
                  ? 'bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/70 border border-transparent'
              }`}
            >
              {editingId === c.id ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveRename(c.id);
                    }}
                    className="flex-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveRename(c.id)}
                    className="p-1 text-emerald-600 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(c.id);
                    setDrawerOpen(false);
                  }}
                  className="w-full text-left cursor-pointer"
                >
                  <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {c.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {c.dateKey} · {c.messages.length} msg
                  </div>
                </button>
              )}

              <div className="flex items-center gap-2 mt-1.5 opacity-80">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(c.id);
                    setEditingTitle(c.title);
                  }}
                  aria-label="Rename"
                  className="text-slate-500 hover:text-sky-700 dark:hover:text-sky-300 cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteConv(c.id)}
                  aria-label="Delete"
                  className="text-slate-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        {activeConv && activeConv.messages.length > 0 && (
          <button
            type="button"
            onClick={handleExportTxt}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Xuất ra file .txt' : 'Export .txt'}
          </button>
        )}

        {conversations.length > 0 && (
          <div>
            {!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="w-full px-3 py-1.5 text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg cursor-pointer"
              >
                {lang === 'vi' ? 'Xoá tất cả lịch sử' : 'Clear all history'}
              </button>
            ) : (
              <div className="p-2 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs space-y-1.5">
                <p className="text-red-900 dark:text-red-200 font-medium">
                  {lang === 'vi' ? 'Xác nhận xoá hết?' : 'Delete all chats?'}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConversations([]);
                      setActiveId('');
                      setConfirmClearAll(false);
                    }}
                    className="flex-1 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
                  >
                    {lang === 'vi' ? 'Xoá' : 'Delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="flex-1 py-1 rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
                  >
                    {lang === 'vi' ? 'Huỷ' : 'Cancel'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const showPreview = input.includes('$') && input.trim().length > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[580px]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-[700px]">
        {historyListContent}
      </aside>

      {/* Mobile History Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-xl flex flex-col">
            <div className="flex justify-end p-2 border-b border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{historyListContent}</div>
          </div>
        </div>
      )}

      {/* Main Chat Panel */}
      <section className="lg:col-span-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden max-h-[700px]">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Chat history"
            >
              <History className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                {lang === 'vi' ? 'Gia sư AI – Toán 10 Bài 18' : 'AI Tutor – Grade 10 Lesson 18'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'vi'
                  ? 'Gợi mở từng bước · ưu tiên cách giải trong SGK'
                  : 'Step-by-step guidance · aligned with the textbook'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 text-xs">
              <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block" />
              <select
                value={selectedSgk}
                onChange={(e) => handleAskSgkItem(e.target.value)}
                className="px-2 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 max-w-[165px]"
              >
                <option value="">{lang === 'vi' ? 'Chọn bài SGK...' : 'Pick SGK item...'}</option>
                {SGK_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name[lang]} (tr.{item.page})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {(!activeConv || activeConv.messages.length === 0) && (
            <div className="py-8 text-center space-y-4 max-w-xl mx-auto">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {lang === 'vi'
                  ? 'Gửi câu hỏi hoặc chọn một gợi ý nhanh bên dưới. Gia sư sẽ gợi mở từng bước trước khi đưa lời giải đầy đủ.'
                  : 'Ask a question or pick a quick prompt below. The tutor guides step by step before showing the full solution.'}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_CHIPS[lang].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip)}
                    className="px-3 py-2 text-xs font-medium rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 hover:bg-sky-100 cursor-pointer transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeConv?.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[82%] rounded-xl px-4 py-3 text-sm border ${
                  msg.role === 'user'
                    ? 'bg-sky-700 text-white border-sky-700'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700'
                }`}
              >
                <RichText text={msg.content} />
              </div>
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyToClipboard(msg.content);
                  if (ok) {
                    setCopiedId(msg.id);
                    setTimeout(() => setCopiedId(null), 1500);
                  }
                }}
                className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                {copiedId === msg.id ? (lang === 'vi' ? 'Đã chép' : 'Copied') : lang === 'vi' ? 'Sao chép' : 'Copy'}
              </button>
            </div>
          ))}

          {loading && (
            <div className="flex items-start">
              <div className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {lang === 'vi' ? 'Gia sư đang soạn câu trả lời…' : 'Tutor is composing a reply…'}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-200 flex items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => {
                  const lastUser = [...(activeConv?.messages ?? [])].reverse().find((m) => m.role === 'user');
                  if (lastUser) sendMessage(lastUser.content);
                }}
                className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold shrink-0 cursor-pointer"
              >
                {lang === 'vi' ? 'Thử lại' : 'Retry'}
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input & Symbol Toolbar */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-3 space-y-2.5 bg-slate-50/70 dark:bg-slate-900/90">
          {/* LaTeX symbol toolbar */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
            {MATH_TOOLBAR.map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => insertAtCursor(btn.insert)}
                className="px-2 py-1 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 hover:border-sky-300 dark:hover:bg-sky-950/50 whitespace-nowrap shrink-0 cursor-pointer min-h-[30px]"
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Live KaTeX Preview */}
          {showPreview && (
            <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              <div className="text-[10px] font-semibold text-slate-400 mb-0.5">
                {lang === 'vi' ? 'Xem trước công thức' : 'Math preview'}
              </div>
              <RichText text={input} />
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={
                lang === 'vi'
                  ? 'Nhập câu hỏi (ví dụ: sqrt(x^2-4)=x-2 hoặc dùng thanh ký hiệu)…'
                  : 'Ask a question (e.g. sqrt(x^2-4)=x-2 or use the toolbar)…'
              }
              className="flex-1 resize-none px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              disabled={loading || !input.trim()}
              onClick={() => sendMessage(input)}
              aria-label={lang === 'vi' ? 'Gửi' : 'Send'}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg bg-sky-700 text-white font-semibold text-sm hover:bg-sky-800 disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{lang === 'vi' ? 'Gửi' : 'Send'}</span>
            </button>
          </div>

          {activeConv && activeConv.messages.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  sendMessage(
                    lang === 'vi'
                      ? 'Cho mình xem lời giải chi tiết đầy đủ.'
                      : 'Please show me the full step-by-step solution.',
                    true
                  )
                }
                className="text-xs font-semibold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer disabled:opacity-50"
              >
                {lang === 'vi' ? 'Cho mình xem lời giải đầy đủ' : 'Show full solution'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
