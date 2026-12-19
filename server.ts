import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const SCOPE_VI =
  'Toán 10 – Kết nối tri thức với cuộc sống – Bài 18 Phương trình quy về phương trình bậc hai (tr.25–27): phương trình dạng √(ax²+bx+c) = √(dx²+ex+f) và √(ax²+bx+c) = dx+e; bình phương hai vế, thử lại, nghiệm ngoại lai; bài toán thực tế “gặp nhau không phải chờ” và bài toán hình học dùng định lí Pythagore.';
const OUT_OF_SCOPE_VI =
  'Nếu câu hỏi cần phương trình chứa căn phức tạp hơn (hai căn cộng, căn bậc ba, đặt ẩn phụ) hoặc phương trình trị tuyệt đối, hãy nói rõ đó là kiến thức mở rộng.';

const SCOPE_EN =
  'Grade 10 Mathematics – Knowledge Connects with Life – Lesson 18 Equations Reducible to Quadratic Equations (pp.25–27): equations √(ax²+bx+c) = √(dx²+ex+f) and √(ax²+bx+c) = dx+e; squaring both sides, checking, extraneous solutions; real-life “meet without waiting” problems and geometry problems using the Pythagorean theorem.';
const OUT_OF_SCOPE_EN =
  'If a question needs more complex radical equations (sums of two roots, cube roots, substitution) or absolute-value equations, say clearly that it is extension knowledge.';

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

app.post('/api/tutor', async (req, res) => {
  try {
    const body = req.body as {
      messages?: ChatMessageInput[];
      lang?: 'vi' | 'en';
      requestFullSolution?: boolean;
    };
    const messages = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
    const lang = body.lang === 'en' ? 'en' : 'vi';
    const requestFullSolution = Boolean(body.requestFullSolution);

    if (messages.length === 0) {
      res.status(400).json({ error: 'Missing messages' });
      return;
    }

    const systemInstruction =
      lang === 'vi'
        ? `Bạn là gia sư Toán 10 (bộ sách Kết nối tri thức với cuộc sống) thân thiện, súc tích.
Phạm vi bài học: ${SCOPE_VI}
Lưu ý phạm vi: ${OUT_OF_SCOPE_VI}
Phương pháp sư phạm gợi mở từng bước:
1. Hỏi lại xem học sinh đã nghĩ tới đâu (nếu là lượt đầu).
2. Đưa gợi ý nhỏ, chia bước rõ ràng.
3. Chỉ đưa lời giải đầy đủ khi học sinh yêu cầu rõ ("Cho mình xem lời giải") hoặc đã qua 2 lượt gợi ý mà vẫn bí. ${requestFullSolution ? 'Lượt này học sinh ĐÃ BẤM nút xem lời giải đầy đủ, hãy trình bày lời giải chi tiết theo từng bước.' : ''}
Quy tắc:
- Trả lời ngắn gọn, dễ hiểu, ưu tiên cách trình bày của SGK (bình phương hai vế -> giải phương trình bậc hai -> thử lại & kết luận).
- Mọi công thức toán luôn viết bằng LaTeX trong cặp dấu $...$ (nội tuyến) hoặc $$...$$ (khối).
- Dấu phẩy thập phân tiếng Việt viết 9{,}25 trong LaTeX.
- Không bịa số liệu SGK; nếu không chắc thì nói không chắc.
- Từ chối lịch sự nếu câu hỏi nằm ngoài môn Toán.`
        : `You are a friendly, concise Grade 10 Math tutor (Knowledge Connects with Life textbook).
Lesson scope: ${SCOPE_EN}
Scope note: ${OUT_OF_SCOPE_EN}
If the student writes in Vietnamese while in English mode, answer briefly bilingually (main explanation in English + short Vietnamese clarification).
Step-by-step Socratic method:
1. Ask what the student has tried so far (on first turn).
2. Give a small, clear hint broken into steps.
3. Only give the complete solution when the student explicitly clicks "Show full solution" or after 2 hint turns if still stuck. ${requestFullSolution ? 'The student HAS clicked "Show full solution" — present the complete step-by-step solution now.' : ''}
Rules:
- Keep responses concise and clear, following the textbook procedure (square both sides -> solve the quadratic -> check & conclude).
- Always format mathematical formulas with LaTeX inside $...$ (inline) or $$...$$ (block).
- Never invent textbook numbers; if unsure, say so.
- Politely decline questions unrelated to mathematics.`;

    // Build structured input history for ai.interactions.create
    const inputSteps = messages.map((m) =>
      m.role === 'user'
        ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: String(m.content) }] }
        : { type: 'model_output' as const, content: [{ type: 'text' as const, text: String(m.content) }] }
    );

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: inputSteps,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({
        error: lang === 'vi' ? 'Gia sư chưa trả lời được. Vui lòng thử lại.' : 'Empty reply from AI Tutor. Please try again.',
      });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    console.error('[POST /api/tutor]', err);
    const lang = req.body?.lang === 'en' ? 'en' : 'vi';
    const message =
      err instanceof Error && /429|RESOURCE_EXHAUSTED/i.test(err.message)
        ? lang === 'vi'
          ? 'Đã hết hạn mức gọi AI tạm thời. Vui lòng thử lại sau; các tab học tập khác vẫn dùng bình thường.'
          : 'Temporary AI quota reached. Please try again later; all other lesson tabs remain fully available.'
        : lang === 'vi'
          ? 'Không thể kết nối gia sư AI lúc này. Hãy thử lại sau ít giây.'
          : 'Could not reach the AI Tutor right now. Please try again shortly.';
    res.status(500).json({ error: message });
  }
});

const PORT = Number(process.env.PORT) || 3000;

async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
