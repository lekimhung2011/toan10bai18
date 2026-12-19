// =====================================================================
// GÓI NỘI DUNG SONG NGỮ – TOÁN 10 (KNTT) – BÀI 18: PHƯƠNG TRÌNH QUY VỀ PHƯƠNG TRÌNH BẬC HAI
// Chương VI: Hàm số, đồ thị và ứng dụng – SGK trang 25–27 (số trang in ở chân trang)
// Mọi chuỗi có dạng { vi, en }. Công thức LaTeX trong $...$ (nội tuyến) hoặc $$...$$ (khối).
// Dùng String.raw nên chỉ cần MỘT dấu gạch chéo ngược: \dfrac, \mathbb{R}, \Delta ...
// Dấu phẩy thập phân tiếng Việt viết 9{,}25 (để KaTeX không chèn khoảng trắng); tiếng Anh viết 9.25.
// Không dùng ký hiệu đô-la liền sau bằng dấu ngoặc nhọn mở trong chuỗi. Xuống dòng thật = tách bước / dòng.
// Phiên âm IPA trong GLOSSARY KHÔNG dùng ký tự tổ hợp (combining) để không lỗi font trên điện thoại.
// =====================================================================

export type Bi = { vi: string; en: string };
const r = String.raw;
const T = (vi: string, en: string): Bi => ({ vi, en });

export type Level = 'basic' | 'standard' | 'advanced'; // Cơ bản / Chuẩn / Nâng cao
export type Curve = { expr: string; from: number; to: number; openFrom?: boolean; openTo?: boolean };
export type Plot = { title: Bi; xRange: [number, number]; yRange: [number, number]; curves: Curve[] };

// ---------------------------------------------------------------------
// 0. THÔNG TIN BÀI HỌC
// ---------------------------------------------------------------------
export const LESSON_META = {
  id: 'toan10-bai18-pt-quy-ve-bac-hai',
  title: T('Bài 18: Phương trình quy về phương trình bậc hai', 'Lesson 18: Equations Reducible to Quadratic Equations'),
  chapter: T('Chương VI. Hàm số, đồ thị và ứng dụng', 'Chapter VI. Functions, Graphs and Applications'),
  book: T(
    'Toán 10 – Kết nối tri thức với cuộc sống · Trang 25–27',
    'Grade 10 Mathematics – Knowledge Connects with Life · Pages 25–27'
  ),
  pageRange: [25, 27] as [number, number],
  terms: [T('Phương trình chứa căn thức', 'Radical equation')],
  skills: [
    T('Giải một số phương trình chứa căn bậc hai đơn giản có thể quy về phương trình bậc hai.', 'Solve some simple square-root equations that can be reduced to quadratic equations.'),
  ],
  intro: T(
    r`Trong bài này chúng ta sẽ giải các phương trình chứa căn thức thường gặp có dạng $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$ và $\sqrt{ax^2 + bx + c} = dx + e$.`,
    r`In this lesson we solve common radical equations of the forms $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$ and $\sqrt{ax^2 + bx + c} = dx + e$.`
  ),
};

// ---------------------------------------------------------------------
// 1. CHUỖI GIAO DIỆN (không cần AI dịch)
// ---------------------------------------------------------------------
export const UI_STRINGS: Record<string, Bi> = {
  appTitle: T('Trợ lý học Toán 10 – Phương trình quy về bậc hai', 'Grade 10 Math Assistant – Equations Reducible to Quadratics'),
  tab1: T('Lý thuyết', 'Theory'),
  tab2: T('Phòng thí nghiệm', 'Equation Lab'),
  tab3: T('SGK tương tác', 'Interactive Textbook'),
  tab4: T('Luyện tập', 'Practice'),
  tab5: T('Gia sư AI', 'AI Tutor'),
  formulaSheet: T('Công thức cần nhớ', 'Key Formulas'),
  glossary: T('Bảng tra từ vựng', 'Glossary'),
  hint: T('Gợi ý từng bước', 'Step-by-step hint'),
  nextHint: T('Gợi ý tiếp', 'Next hint'),
  solution: T('Lời giải chi tiết', 'Full solution'),
  listenProblem: T('Nghe đề', 'Listen to problem'),
  listenSolution: T('Nghe lời giải', 'Listen to solution'),
  stop: T('Dừng', 'Stop'),
  readToCheck: T('Đọc để kiểm tra', 'Read to check'),
  listen: T('Nghe', 'Listen'),
  submit: T('Chấm điểm', 'Check answers'),
  retry: T('Làm lại', 'Try again'),
  correct: T('Chính xác!', 'Correct!'),
  wrong: T('Chưa đúng', 'Not quite'),
  true_: T('Đúng', 'True'),
  false_: T('Sai', 'False'),
  yourAnswer: T('Nhập đáp số', 'Type your answer'),
  pitfall: T('Mẹo tránh bẫy', 'Watch out'),
  simple: T('Hiểu nhanh', 'Quick idea'),
  page: T('Trang', 'Page'),
  level_basic: T('Cơ bản', 'Basic'),
  level_standard: T('Chuẩn', 'Standard'),
  level_advanced: T('Nâng cao', 'Advanced'),
  lv_nb: T('Nhận biết', 'Recall'),
  lv_th: T('Thông hiểu', 'Comprehension'),
  lv_vd: T('Vận dụng', 'Application'),
  part1: T('Phần I. Trắc nghiệm nhiều lựa chọn', 'Part I. Multiple choice'),
  part2: T('Phần II. Trắc nghiệm Đúng/Sai', 'Part II. True/False'),
  part3: T('Phần III. Trả lời ngắn', 'Part III. Short answer'),
  // Nhãn các dòng trong thẻ từ vựng (Glossary dạng danh sách, không kẻ bảng)
  g_term: T('Từ tiếng Anh', 'English term'),
  g_ipa: T('Phiên âm IPA', 'IPA'),
  g_read: T('Cách đọc (bồi)', 'Sounds like (Vietnamese)'),
  g_vi: T('Nghĩa tiếng Việt', 'Vietnamese meaning'),
  g_listen: T('Nghe', 'Listen'),
  g_check: T('Đọc để kiểm tra', 'Read to check'),
  g_example: T('Ví dụ', 'Example'),
  speechUnsupported: T(
    'Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge để dùng nút “Đọc để kiểm tra”.',
    'This browser does not support speech recognition. Please use Chrome or Edge for the “Read to check” button.'
  ),
};


// ---------------------------------------------------------------------
// 2. LÝ THUYẾT (Tab 1) – 3 mục, có canvas tương tác
//    canvas: 'rad1' | 'rad2' | 'radApply'  (xem prompt)
// ---------------------------------------------------------------------
export const THEORY_SECTIONS = [
  {
    id: 'muc-1',
    pages: '25',
    canvas: 'rad1',
    title: T(r`1. Phương trình dạng $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$`, r`1. Equations of the form $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$`),
    theory: [
      T(
        r`Để giải phương trình $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$, ta thực hiện như sau:
– Bình phương hai vế và giải phương trình nhận được;
– Thử lại các giá trị $x$ tìm được ở trên có thoả mãn phương trình đã cho hay không và kết luận nghiệm.`,
        r`To solve the equation $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$, proceed as follows:
– Square both sides and solve the resulting equation;
– Check whether the values of $x$ found above satisfy the given equation, and state the solutions.`
      ),
      T(
        r`Ví dụ 1: $\sqrt{2x^2 - 4x - 2} = \sqrt{x^2 - x - 2}$. Bình phương hai vế: $2x^2 - 4x - 2 = x^2 - x - 2$, thu gọn $x^2 - 3x = 0$, suy ra $x = 0$ hoặc $x = 3$. Thay lại vào phương trình đã cho, chỉ có $x = 3$ thoả mãn. Vậy nghiệm là $x = 3$.`,
        r`Example 1: $\sqrt{2x^2 - 4x - 2} = \sqrt{x^2 - x - 2}$. Squaring both sides: $2x^2 - 4x - 2 = x^2 - x - 2$, simplifying $x^2 - 3x = 0$, so $x = 0$ or $x = 3$. Substituting back into the given equation, only $x = 3$ works. So the solution is $x = 3$.`
      ),
    ],
    simple: T(
      r`Hai căn bằng nhau thì biểu thức dưới căn phải bằng nhau. Bình phương hai vế để bỏ căn, giải xong thì kiểm tra lại vì phép bình phương có thể “sinh” thêm nghiệm không thật.`,
      r`If two square roots are equal, the expressions under them must be equal. Square both sides to remove the roots, then check your answers because squaring can create “fake” solutions.`
    ),
    pitfall: T(
      r`Bước thử lại là BẮT BUỘC: sau khi bình phương ta chỉ có điều kiện cần. Ví dụ ở Ví dụ 1, $x = 0$ làm biểu thức dưới căn bằng $-2 < 0$ nên bị loại.
Cách thử nhanh: với mỗi giá trị $x$ tìm được, kiểm tra biểu thức dưới căn có $\ge 0$ hay không (chỉ cần kiểm tra ở một vế, vì hai vế đã bằng nhau sau khi bình phương).`,
      r`The check is MANDATORY: after squaring we only have a necessary condition. In Example 1, $x = 0$ makes the radicand equal to $-2 < 0$, so it is rejected.
A quick check: for each value of $x$ found, test whether the expression under the root is $\ge 0$ (checking one side is enough, since both sides are equal after squaring).`
    ),
  },
  {
    id: 'muc-2',
    pages: '25–26',
    canvas: 'rad2',
    title: T(r`2. Phương trình dạng $\sqrt{ax^2 + bx + c} = dx + e$`, r`2. Equations of the form $\sqrt{ax^2 + bx + c} = dx + e$`),
    theory: [
      T(
        r`Để giải phương trình $\sqrt{ax^2 + bx + c} = dx + e$, ta thực hiện như sau:
– Bình phương hai vế và giải phương trình nhận được;
– Thử lại các giá trị $x$ tìm được ở trên có thoả mãn phương trình đã cho hay không và kết luận nghiệm.`,
        r`To solve the equation $\sqrt{ax^2 + bx + c} = dx + e$, proceed as follows:
– Square both sides and solve the resulting equation;
– Check whether the values of $x$ found above satisfy the given equation, and state the solutions.`
      ),
      T(
        r`Ví dụ 2: $\sqrt{2x^2 - 5x - 9} = x - 1$. Bình phương hai vế: $2x^2 - 5x - 9 = x^2 - 2x + 1$, thu gọn $x^2 - 3x - 10 = 0$, suy ra $x = -2$ hoặc $x = 5$. Thay lại, chỉ có $x = 5$ thoả mãn. Vậy nghiệm là $x = 5$.`,
        r`Example 2: $\sqrt{2x^2 - 5x - 9} = x - 1$. Squaring both sides: $2x^2 - 5x - 9 = x^2 - 2x + 1$, simplifying $x^2 - 3x - 10 = 0$, so $x = -2$ or $x = 5$. Substituting back, only $x = 5$ works. So the solution is $x = 5$.`
      ),
      T(
        r`Lưu ý (gợi ý của SGK): Với $x = -2$ thì vế phải âm, vế trái không âm. Do đó ta có thể kết luận $x = -2$ không là nghiệm của phương trình đã cho mà không cần thử lại.`,
        r`Note (textbook tip): For $x = -2$ the right side is negative while the left side is non-negative. So we can conclude that $x = -2$ is not a solution of the given equation without checking by substitution.`
      ),
    ],
    simple: T(
      r`Một căn bậc hai không bao giờ âm. Vì vậy nếu vế phải $dx + e$ âm tại một giá trị $x$, giá trị đó chắc chắn bị loại.`,
      r`A square root is never negative. So if the right side $dx + e$ is negative at some value of $x$, that value is certainly rejected.`
    ),
    pitfall: T(
      r`Điều kiện đi kèm: vế phải $dx + e$ phải $\ge 0$ (và biểu thức dưới căn $\ge 0$, điều này tự thoả khi $\sqrt{\ }$ bằng một số không âm đã bình phương được).
Hay sai: quên thử lại nên giữ cả hai nghiệm của phương trình bậc hai.
Ở bài 6.21b: sau khi bình phương ta được hai nghiệm nhưng cả hai đều làm vế phải $-3 - x$ âm hoặc không thoả, nên phương trình vô nghiệm.`,
      r`Accompanying condition: the right side $dx + e$ must be $\ge 0$ (and the radicand $\ge 0$, which holds automatically when the root equals a non-negative number that has been squared).
Common mistake: forgetting to check and keeping both roots of the quadratic equation.
In Exercise 6.21b: after squaring we get two roots but neither works (the right side $-3 - x$ is negative for them), so the equation has no solution.`
    ),
  },
  {
    id: 'muc-3',
    pages: '26–27',
    canvas: 'radApply',
    title: T('3. Ứng dụng: gặp nhau không phải chờ, hình học', '3. Applications: meeting without waiting, geometry'),
    theory: [
      T(
        r`Mô hình hoá bài toán chèo thuyền (Vận dụng): Trạm hải đăng ở $A$, cách bờ $4\text{ km}$ ($AB = 4$); bến Bính ở $B$; thôn Hoành ở $C$ ($BC = 9{,}25\text{ km}$). Bác Việt chèo thuyền cập bến ở $M$, đặt $BM = x$ ($x > 0$). Để hai người không phải chờ nhau thì thời gian chèo thuyền bằng thời gian kéo xe: $$\dfrac{\sqrt{x^2 + 16}}{4} = \dfrac{9{,}25 - x}{5}.$$ Giải phương trình này sẽ tìm được vị trí hai người dự định gặp nhau.`,
        r`Modeling the boat problem (Application): the lighthouse station is at $A$, $4\text{ km}$ from the shore ($AB = 4$); Binh harbor is at $B$; Hoanh village is at $C$ ($BC = 9.25\text{ km}$). Mr. Viet rows to land at $M$, let $BM = x$ ($x > 0$). For neither person to wait, the rowing time equals the towing time: $$\dfrac{\sqrt{x^2 + 16}}{4} = \dfrac{9.25 - x}{5}.$$ Solving this equation gives the planned meeting place.`
      ),
      T(
        r`Mẫu chung của bài toán “không phải chờ nhau”: thời gian $=$ quãng đường $\div$ vận tốc. Quãng đường chéo là cạnh huyền (định lí Pythagore) nên xuất hiện căn $\sqrt{x^2 + h^2}$; đặt hai thời gian bằng nhau rồi chuyển về phương trình dạng $\sqrt{ax^2 + bx + c} = dx + e$.`,
        r`General pattern of “no waiting” problems: time $=$ distance $\div$ speed. The slanted distance is a hypotenuse (Pythagorean theorem), which creates a root $\sqrt{x^2 + h^2}$; set the two times equal and reduce to an equation of the form $\sqrt{ax^2 + bx + c} = dx + e$.`
      ),
      T(
        r`Bài toán hình học (Bài 6.22): đặt $x = AH$, dùng định lí Pythagore trong hai tam giác vuông $HAD$ và $HBC$ để lập phương trình chứa căn, giải rồi tính diện tích.`,
        r`Geometry problem (Exercise 6.22): let $x = AH$, use the Pythagorean theorem in the two right triangles $HAD$ and $HBC$ to set up a radical equation, solve it, and compute the area.`
      ),
    ],
    simple: T(
      r`Đời sống hay cho “hai người đến cùng lúc” hoặc “hai cạnh của hình”. Viết ra phương trình có căn, bình phương, giải, rồi thử lại và đối chiếu với điều kiện thực tế ($x > 0$, quãng đường không âm).`,
      r`Real life often gives “two people arrive together” or “two sides of a figure”. Write the radical equation, square, solve, then check and compare with real conditions ($x > 0$, distances non-negative).`
    ),
    pitfall: T(
      r`Sau khi bình phương, phải loại các nghiệm vi phạm điều kiện thực tế (ví dụ $x < 0$ hoặc $x > 9{,}25$) và nghiệm ngoại lai.
Bình phương nhiều lần thì thử lại ở phương trình gốc.`,
      r`After squaring, reject roots that violate real-life conditions (for example $x < 0$ or $x > 9.25$) and extraneous roots.
If you square more than once, check in the original equation.`
    ),
  },
];

// ---------------------------------------------------------------------
// 3. BẢNG CÔNG THỨC CẦN NHỚ
// ---------------------------------------------------------------------
export const FORMULA_SHEET = [
  {
    group: T('Dạng 1', 'Type 1'),
    rows: [
      {
        name: T('Phương trình', 'Equation'),
        tex: T(r`\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}`, r`\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}`),
        note: T(r`Bình phương hai vế: $ax^2 + bx + c = dx^2 + ex + f$.`, r`Square both sides: $ax^2 + bx + c = dx^2 + ex + f$.`),
      },
      {
        name: T('Thử lại (nhanh)', 'Quick check'),
        tex: T(r`ax^2 + bx + c \ge 0 \text{ tại nghiệm tìm được}`, r`ax^2 + bx + c \ge 0 \text{ at the root found}`),
        note: T(r`Hai vế đã bằng nhau nên chỉ cần một biểu thức dưới căn không âm.`, r`Both sides are equal, so one radicand being non-negative is enough.`),
      },
    ],
  },
  {
    group: T('Dạng 2', 'Type 2'),
    rows: [
      {
        name: T('Phương trình', 'Equation'),
        tex: T(r`\sqrt{ax^2 + bx + c} = dx + e`, r`\sqrt{ax^2 + bx + c} = dx + e`),
        note: T(r`Bình phương hai vế: $ax^2 + bx + c = (dx + e)^2$.`, r`Square both sides: $ax^2 + bx + c = (dx + e)^2$.`),
      },
      {
        name: T('Điều kiện thử lại', 'Check condition'),
        tex: T(r`dx + e \ge 0`, r`dx + e \ge 0`),
        note: T(r`Nếu vế phải âm thì loại ngay (căn bậc hai không âm).`, r`If the right side is negative, reject immediately (a square root is non-negative).`),
      },
    ],
  },
  {
    group: T('Quy trình 3 bước', '3-step procedure'),
    rows: [
      {
        name: T('Giải phương trình chứa căn', 'Solving a radical equation'),
        tex: T(r`\text{Bình phương hai vế} \to \text{Giải phương trình bậc hai} \to \text{Thử lại \& kết luận}`, r`\text{Square both sides} \to \text{Solve the quadratic} \to \text{Check \& conclude}`),
        note: T(r`Chỉ giữ những giá trị thoả mãn phương trình ban đầu.`, r`Keep only the values that satisfy the original equation.`),
      },
    ],
  },
  {
    group: T('Mô hình “không phải chờ nhau”', '“No waiting” model'),
    rows: [
      {
        name: T('Thời gian bằng nhau', 'Equal times'),
        tex: T(r`\dfrac{\sqrt{x^2 + h^2}}{v_1} = \dfrac{d - x}{v_2}`, r`\dfrac{\sqrt{x^2 + h^2}}{v_1} = \dfrac{d - x}{v_2}`),
        note: T(r`$h$: khoảng cách đến đường; $d$: độ dài đoạn đường; $v_1, v_2$: vận tốc.`, r`$h$: distance to the road; $d$: length of the road section; $v_1, v_2$: speeds.`),
      },
      {
        name: T('Định lí Pythagore', 'Pythagorean theorem'),
        tex: T(r`HD^2 = DA^2 - AH^2`, r`HD^2 = DA^2 - AH^2`),
        note: T(r`Dùng trong tam giác vuông $HAD$ (Bài 6.22).`, r`Used in the right triangle $HAD$ (Exercise 6.22).`),
      },
    ],
  },
];

// ---------------------------------------------------------------------
// 4. BẢNG TRA TỪ VỰNG (chỉ hiện ở chế độ English) – HIỂN THỊ DẠNG DANH SÁCH THẺ XẾP DỌC, KHÔNG KẺ BẢNG
//    IPA không dùng ký tự tổ hợp · viRead: cách đọc "bồi" · cat: nhóm lọc
// ---------------------------------------------------------------------
export type GlossaryEntry = {
  term: string; ipa: string; viRead: string; vi: string;
  cat: 'core' | 'solve' | 'check' | 'model' | 'geo';
  example: string; exampleVi: string;
};
export const GLOSSARY: GlossaryEntry[] = [
  { term: 'radical equation', ipa: '/ˈrædɪkəl ɪˈkweɪʒən/', viRead: 'rát-đi-cồ i-quây-giần', vi: 'phương trình chứa căn thức', cat: 'core', example: 'Solve the radical equation.', exampleVi: 'Giải phương trình chứa căn thức.' },
  { term: 'square root', ipa: '/skwɛr rut/', viRead: 'x-quê rút', vi: 'căn bậc hai', cat: 'core', example: 'A square root is never negative.', exampleVi: 'Căn bậc hai không bao giờ âm.' },
  { term: 'radicand', ipa: '/ˈrædɪkænd/', viRead: 'rát-đi-can-đ', vi: 'biểu thức dưới dấu căn', cat: 'core', example: 'The radicand must be non-negative.', exampleVi: 'Biểu thức dưới căn phải không âm.' },
  { term: 'equation', ipa: '/ɪˈkweɪʒən/', viRead: 'i-quây-giần', vi: 'phương trình', cat: 'core', example: 'Solve the equation.', exampleVi: 'Giải phương trình.' },
  { term: 'quadratic equation', ipa: '/kwɑˈdrætɪk ɪˈkweɪʒən/', viRead: 'quá-đrát-tích i-quây-giần', vi: 'phương trình bậc hai', cat: 'core', example: 'We obtain a quadratic equation.', exampleVi: 'Ta nhận được một phương trình bậc hai.' },
  { term: 'left side', ipa: '/lɛft saɪd/', viRead: 'lép-t xai-đ', vi: 'vế trái', cat: 'core', example: 'The left side is non-negative.', exampleVi: 'Vế trái không âm.' },
  { term: 'right side', ipa: '/raɪt saɪd/', viRead: 'rai-t xai-đ', vi: 'vế phải', cat: 'core', example: 'The right side is negative.', exampleVi: 'Vế phải âm.' },
  { term: 'both sides', ipa: '/boʊθ saɪdz/', viRead: 'bô-th xai-đz', vi: 'hai vế', cat: 'core', example: 'Square both sides.', exampleVi: 'Bình phương hai vế.' },
  { term: 'square both sides', ipa: '/skwɛr boʊθ saɪdz/', viRead: 'x-quê bô-th xai-đz', vi: 'bình phương hai vế', cat: 'solve', example: 'First, square both sides of the equation.', exampleVi: 'Trước hết, bình phương hai vế của phương trình.' },
  { term: 'simplify', ipa: '/ˈsɪmpləfaɪ/', viRead: 'xim-p-lờ-phai', vi: 'thu gọn / rút gọn', cat: 'solve', example: 'Simplify to get x squared minus three x equals zero.', exampleVi: 'Thu gọn được x² − 3x = 0.' },
  { term: 'rearrange', ipa: '/ˌriəˈreɪndʒ/', viRead: 'ri-ờ-rên-ch', vi: 'chuyển vế / sắp xếp lại', cat: 'solve', example: 'Rearrange the terms to one side.', exampleVi: 'Chuyển các hạng tử về một vế.' },
  { term: 'solution', ipa: '/səˈluʃən/', viRead: 'sờ-lu-sần', vi: 'nghiệm', cat: 'solve', example: 'x equals three is a solution.', exampleVi: 'x = 3 là một nghiệm.' },
  { term: 'root', ipa: '/rut/', viRead: 'rút', vi: 'nghiệm', cat: 'solve', example: 'The quadratic has two roots.', exampleVi: 'Phương trình bậc hai có hai nghiệm.' },
  { term: 'no solution', ipa: '/noʊ səˈluʃən/', viRead: 'nô sờ-lu-sần', vi: 'vô nghiệm', cat: 'solve', example: 'The equation has no solution.', exampleVi: 'Phương trình vô nghiệm.' },
  { term: 'unique solution', ipa: '/juˈnik səˈluʃən/', viRead: 'diu-nich sờ-lu-sần', vi: 'nghiệm duy nhất', cat: 'solve', example: 'The equation has a unique solution.', exampleVi: 'Phương trình có nghiệm duy nhất.' },
  { term: 'extraneous solution', ipa: '/ɪkˈstreɪniəs səˈluʃən/', viRead: 'ích-xtrây-ni-ờ-x sờ-lu-sần', vi: 'nghiệm ngoại lai', cat: 'check', example: 'Squaring can introduce an extraneous solution.', exampleVi: 'Bình phương có thể sinh ra nghiệm ngoại lai.' },
  { term: 'substitute', ipa: '/ˈsʌbstətut/', viRead: 'xấp-xtờ-tút', vi: 'thay vào', cat: 'check', example: 'Substitute the value back into the equation.', exampleVi: 'Thay giá trị đó vào lại phương trình.' },
  { term: 'check', ipa: '/tʃɛk/', viRead: 'chéc', vi: 'thử lại / kiểm tra', cat: 'check', example: 'Check the solutions in the original equation.', exampleVi: 'Thử lại các nghiệm trong phương trình gốc.' },
  { term: 'satisfy', ipa: '/ˈsætəsfaɪ/', viRead: 'xát-tít-phai', vi: 'thoả mãn', cat: 'check', example: 'Only x equals three satisfies the equation.', exampleVi: 'Chỉ có x = 3 thoả mãn phương trình.' },
  { term: 'reject', ipa: '/rɪˈdʒɛkt/', viRead: 'ri-chéc-t', vi: 'loại bỏ', cat: 'check', example: 'We reject the negative value.', exampleVi: 'Ta loại giá trị âm.' },
  { term: 'original equation', ipa: '/əˈrɪdʒənəl ɪˈkweɪʒən/', viRead: 'ờ-rí-chờ-nồ i-quây-giần', vi: 'phương trình ban đầu', cat: 'check', example: 'Check in the original equation.', exampleVi: 'Thử lại trong phương trình ban đầu.' },
  { term: 'non-negative', ipa: '/nɑn ˈnɛɡətɪv/', viRead: 'nan nê-gờ-tiv', vi: 'không âm', cat: 'check', example: 'The radicand is non-negative.', exampleVi: 'Biểu thức dưới căn không âm.' },
  { term: 'negative', ipa: '/ˈnɛɡətɪv/', viRead: 'nê-gờ-tiv', vi: 'âm', cat: 'check', example: 'The right side is negative.', exampleVi: 'Vế phải âm.' },
  { term: 'conclude', ipa: '/kənˈklud/', viRead: 'khần-clút', vi: 'kết luận', cat: 'check', example: 'We conclude that x equals five.', exampleVi: 'Ta kết luận x = 5.' },
  { term: 'speed', ipa: '/spid/', viRead: 'x-pít', vi: 'vận tốc / tốc độ', cat: 'model', example: 'His speed is five kilometers per hour.', exampleVi: 'Vận tốc của anh ấy là 5 km/h.' },
  { term: 'time', ipa: '/taɪm/', viRead: 'tai-m', vi: 'thời gian', cat: 'model', example: 'The two times are equal.', exampleVi: 'Hai thời gian bằng nhau.' },
  { term: 'distance', ipa: '/ˈdɪstəns/', viRead: 'đis-tần-x', vi: 'quãng đường / khoảng cách', cat: 'model', example: 'Distance equals speed times time.', exampleVi: 'Quãng đường bằng vận tốc nhân thời gian.' },
  { term: 'kilometers per hour', ipa: '/kɪˈlɑmətərz pər ˈaʊər/', viRead: 'ki-la-mi-tơz pơ au-ờ', vi: 'ki-lô-mét trên giờ', cat: 'model', example: 'The speed is fifteen kilometers per hour.', exampleVi: 'Vận tốc là 15 km/h.' },
  { term: 'row a boat', ipa: '/roʊ ə boʊt/', viRead: 'rô ờ bôt', vi: 'chèo thuyền', cat: 'model', example: 'He rows a boat to the harbor.', exampleVi: 'Ông chèo thuyền vào bến.' },
  { term: 'lighthouse', ipa: '/ˈlaɪthaʊs/', viRead: 'lai-t-hao-x', vi: 'hải đăng', cat: 'model', example: 'The lighthouse is four kilometers from the shore.', exampleVi: 'Hải đăng cách bờ 4 km.' },
  { term: 'shore', ipa: '/ʃɔr/', viRead: 'sho', vi: 'bờ biển', cat: 'model', example: 'Row to the nearest point on the shore.', exampleVi: 'Chèo đến điểm gần nhất trên bờ.' },
  { term: 'harbor', ipa: '/ˈhɑrbər/', viRead: 'ha-bơ', vi: 'bến / cảng', cat: 'model', example: 'The harbor is at point B.', exampleVi: 'Bến ở điểm B.' },
  { term: 'meeting point', ipa: '/ˈmitɪŋ pɔɪnt/', viRead: 'mi-ting poỉnt', vi: 'điểm gặp nhau', cat: 'model', example: 'Find the meeting point.', exampleVi: 'Tìm điểm gặp nhau.' },
  { term: 'round to the nearest tenth', ipa: '/raʊnd tu ðə ˈnɪrəst tɛnθ/', viRead: 'rao-nđ tu thờ ni-rờ-xt ten-th', vi: 'làm tròn đến hàng phần mười', cat: 'model', example: 'Round the answer to the nearest tenth.', exampleVi: 'Làm tròn kết quả đến hàng phần mười.' },
  { term: 'Pythagorean theorem', ipa: '/pɪˌθæɡəˈriən ˈθiərəm/', viRead: 'pi-thá-gờ-ri-ần thi-ờ-rầm', vi: 'định lí Pythagore', cat: 'geo', example: 'Use the Pythagorean theorem in the right triangle.', exampleVi: 'Dùng định lí Pythagore trong tam giác vuông.' },
  { term: 'right triangle', ipa: '/raɪt ˈtraɪæŋɡəl/', viRead: 'rai-t trai-ăng-gồ', vi: 'tam giác vuông', cat: 'geo', example: 'H A D is a right triangle.', exampleVi: 'HAD là tam giác vuông.' },
  { term: 'hypotenuse', ipa: '/haɪˈpɑtənus/', viRead: 'hai-pa-tờ-nút-x', vi: 'cạnh huyền', cat: 'geo', example: 'The slanted path is the hypotenuse.', exampleVi: 'Đường chéo là cạnh huyền.' },
  { term: 'perpendicular', ipa: '/ˌpɜrpənˈdɪkjələr/', viRead: 'pơ-pần-đích-kiu-lơ', vi: 'vuông góc', cat: 'geo', example: 'A B is perpendicular to C D.', exampleVi: 'AB vuông góc với CD.' },
  { term: 'quadrilateral', ipa: '/ˌkwɑdrəˈlætərəl/', viRead: 'quá-đri-lát-tờ-rồ', vi: 'tứ giác', cat: 'geo', example: 'Find the area of the quadrilateral.', exampleVi: 'Tính diện tích tứ giác.' },
  { term: 'area', ipa: '/ˈɛriə/', viRead: 'e-ri-ờ', vi: 'diện tích', cat: 'geo', example: 'The area equals twenty-four.', exampleVi: 'Diện tích bằng 24.' },
];

export const FORMULA_READING = [
  { tex: r`\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}`, say: 'the square root of a x squared plus b x plus c equals the square root of d x squared plus e x plus f', vi: 'căn của ax² + bx + c bằng căn của dx² + ex + f' },
  { tex: r`\sqrt{ax^2 + bx + c} = dx + e`, say: 'the square root of a x squared plus b x plus c equals d x plus e', vi: 'căn của ax² + bx + c bằng dx + e' },
  { tex: r`2x^2 - 4x - 2 = x^2 - x - 2`, say: 'two x squared minus four x minus two equals x squared minus x minus two', vi: '2x² − 4x − 2 = x² − x − 2' },
  { tex: r`x^2 - 3x = 0`, say: 'x squared minus three x equals zero', vi: 'x² − 3x = 0' },
  { tex: r`x = 0 \text{ or } x = 3`, say: 'x equals zero, or x equals three', vi: 'x = 0 hoặc x = 3' },
  { tex: r`\sqrt{2x^2 - 5x - 9} = x - 1`, say: 'the square root of two x squared minus five x minus nine equals x minus one', vi: 'căn của 2x² − 5x − 9 bằng x − 1' },
  { tex: r`\dfrac{\sqrt{x^2 + 16}}{4} = \dfrac{9{,}25 - x}{5}`, say: 'the square root of x squared plus sixteen, over four, equals nine point two five minus x, over five', vi: 'căn(x² + 16)/4 = (9,25 − x)/5' },
  { tex: r`HD^2 = DA^2 - AH^2`, say: 'H D squared equals D A squared minus A H squared', vi: 'HD² = DA² − AH²' },
];

// ---------------------------------------------------------------------
// 5. SGK TƯƠNG TÁC (Tab 3) – theo đúng thứ tự trang 25 → 27
//    hint: mỗi DÒNG là một bước gợi ý · solution: mỗi dòng là một bước/ý
//    plots: expr dùng sqrt(...) – với x làm biểu thức dưới căn âm thì bỏ qua điểm đó (đường đứt đoạn)
//    teacherNote: ghi chú cho giáo viên – KHÔNG hiển thị cho học sinh
// ---------------------------------------------------------------------
export type SgkItem = {
  id: string; page: number; pageEnd?: number; sectionId: string;
  kind: 'hd' | 'vd' | 'lt' | 'vdung' | 'bt';
  name: Bi; level: Level; problem: Bi; hint: Bi; solution: Bi;
  plots?: Plot[]; teacherNote?: string;
};

export const SGK_ITEMS: SgkItem[] = [
  // ---------------- TRANG 25 ----------------
  {
    id: 'hd1', page: 25, sectionId: 'muc-1', kind: 'hd', level: 'basic',
    name: T('HĐ1', 'Activity 1'),
    problem: T(
      r`Cho phương trình $\sqrt{x^2 - 3x + 2} = \sqrt{-x^2 - 2x + 2}$.
a) Bình phương hai vế phương trình để khử căn và giải phương trình nhận được.
b) Thử lại các giá trị $x$ tìm được ở câu a có thoả mãn phương trình đã cho hay không.`,
      r`Given the equation $\sqrt{x^2 - 3x + 2} = \sqrt{-x^2 - 2x + 2}$.
a) Square both sides to remove the roots and solve the resulting equation.
b) Check whether the values of $x$ found in part a satisfy the given equation.`
    ),
    hint: T(
      r`a) Bình phương hai vế: $x^2 - 3x + 2 = -x^2 - 2x + 2$. Chuyển vế để được phương trình bậc hai và phân tích thành nhân tử.
b) Thay từng giá trị vào hai biểu thức dưới căn: chúng có bằng nhau và không âm không?`,
      r`a) Square both sides: $x^2 - 3x + 2 = -x^2 - 2x + 2$. Move terms to get a quadratic equation and factor it.
b) Substitute each value into both radicands: are they equal and non-negative?`
    ),
    solution: T(
      r`a) Bình phương hai vế: $x^2 - 3x + 2 = -x^2 - 2x + 2 \iff 2x^2 - x = 0 \iff x(2x - 1) = 0 \iff x = 0$ hoặc $x = \dfrac{1}{2}$.
b) Với $x = 0$: vế trái $\sqrt{2}$, vế phải $\sqrt{2}$ ⇒ thoả mãn.
Với $x = \dfrac{1}{2}$: $\dfrac{1}{4} - \dfrac{3}{2} + 2 = \dfrac{3}{4}$ và $-\dfrac{1}{4} - 1 + 2 = \dfrac{3}{4}$, nên hai vế đều bằng $\sqrt{\dfrac{3}{4}}$ ⇒ thoả mãn.
Vậy phương trình có hai nghiệm $x = 0$ và $x = \dfrac{1}{2}$.`,
      r`a) Squaring both sides: $x^2 - 3x + 2 = -x^2 - 2x + 2 \iff 2x^2 - x = 0 \iff x(2x - 1) = 0 \iff x = 0$ or $x = \dfrac{1}{2}$.
b) For $x = 0$: left side $\sqrt{2}$, right side $\sqrt{2}$ ⇒ satisfied.
For $x = \dfrac{1}{2}$: $\dfrac{1}{4} - \dfrac{3}{2} + 2 = \dfrac{3}{4}$ and $-\dfrac{1}{4} - 1 + 2 = \dfrac{3}{4}$, so both sides equal $\sqrt{\dfrac{3}{4}}$ ⇒ satisfied.
So the equation has two solutions $x = 0$ and $x = \dfrac{1}{2}$.`
    ),
    plots: [{
      title: T('Hai vế của HĐ1', 'The two sides of Activity 1'),
      xRange: [-3, 3], yRange: [-0.5, 4],
      curves: [{ expr: 'sqrt(x^2-3*x+2)', from: -3, to: 3 }, { expr: 'sqrt(-x^2-2*x+2)', from: -3, to: 3 }],
    }],
    teacherNote: 'Hai nghiệm x = 0 và x = 1/2 đều thoả mãn (kết quả tự tính, đã kiểm tra).',
  },
  {
    id: 'vd1', page: 25, sectionId: 'muc-1', kind: 'vd', level: 'basic',
    name: T('Ví dụ 1', 'Example 1'),
    problem: T(
      r`Giải phương trình $\sqrt{2x^2 - 4x - 2} = \sqrt{x^2 - x - 2}$.`,
      r`Solve the equation $\sqrt{2x^2 - 4x - 2} = \sqrt{x^2 - x - 2}$.`
    ),
    hint: T(
      r`Bước 1: Bình phương hai vế để bỏ căn.
Bước 2: Thu gọn và giải phương trình bậc hai nhận được.
Bước 3: Thay từng giá trị vào phương trình đã cho để loại nghiệm không thoả mãn.`,
      r`Step 1: Square both sides to remove the roots.
Step 2: Simplify and solve the resulting quadratic equation.
Step 3: Substitute each value into the given equation to discard those that do not work.`
    ),
    solution: T(
      r`Bình phương hai vế của phương trình, ta được $2x^2 - 4x - 2 = x^2 - x - 2$.
Sau khi thu gọn ta được $x^2 - 3x = 0$. Từ đó tìm được $x = 0$ hoặc $x = 3$.
Thay lần lượt hai giá trị này của $x$ vào phương trình đã cho: với $x = 0$ biểu thức dưới căn bằng $-2 < 0$ nên không thoả mãn; với $x = 3$ cả hai biểu thức dưới căn đều bằng $4$ nên thoả mãn.
Vậy nghiệm của phương trình đã cho là $x = 3$.`,
      r`Squaring both sides, we get $2x^2 - 4x - 2 = x^2 - x - 2$.
After simplifying we get $x^2 - 3x = 0$. Hence $x = 0$ or $x = 3$.
Substituting these two values into the given equation: for $x = 0$ the radicand equals $-2 < 0$, so it does not work; for $x = 3$ both radicands equal $4$, so it works.
So the solution of the given equation is $x = 3$.`
    ),
    plots: [{
      title: T('Hai vế của Ví dụ 1 (giao nhau tại $x = 3$)', 'The two sides of Example 1 (they meet at $x = 3$)'),
      xRange: [-3, 6], yRange: [-0.5, 7],
      curves: [{ expr: 'sqrt(2*x^2-4*x-2)', from: -3, to: 6 }, { expr: 'sqrt(x^2-x-2)', from: -3, to: 6 }],
    }],
  },
  {
    id: 'lt1', page: 25, sectionId: 'muc-1', kind: 'lt', level: 'standard',
    name: T('Luyện tập 1', 'Practice 1'),
    problem: T(
      r`Giải các phương trình sau:
a) $\sqrt{3x^2 - 6x + 1} = \sqrt{-2x^2 - 9x + 1}$;
b) $\sqrt{2x^2 - 3x - 5} = \sqrt{x^2 - 7}$.`,
      r`Solve the following equations:
a) $\sqrt{3x^2 - 6x + 1} = \sqrt{-2x^2 - 9x + 1}$;
b) $\sqrt{2x^2 - 3x - 5} = \sqrt{x^2 - 7}$.`
    ),
    hint: T(
      r`Bình phương hai vế, thu gọn về phương trình bậc hai.
Sau đó thử từng nghiệm: biểu thức dưới căn tại nghiệm đó có không âm không?`,
      r`Square both sides and simplify to a quadratic equation.
Then test each root: is the radicand at that root non-negative?`
    ),
    solution: T(
      r`a) $3x^2 - 6x + 1 = -2x^2 - 9x + 1 \iff 5x^2 + 3x = 0 \iff x = 0$ hoặc $x = -\dfrac{3}{5}$.
Với $x = 0$: hai biểu thức dưới căn cùng bằng $1 \ge 0$ ⇒ thoả mãn.
Với $x = -\dfrac{3}{5}$: $3 \cdot \dfrac{9}{25} + \dfrac{18}{5} + 1 = \dfrac{142}{25}$ và $-2 \cdot \dfrac{9}{25} + \dfrac{27}{5} + 1 = \dfrac{142}{25}$ (đều dương) ⇒ thoả mãn.
Vậy phương trình có hai nghiệm $x = 0$ và $x = -\dfrac{3}{5}$.
b) $2x^2 - 3x - 5 = x^2 - 7 \iff x^2 - 3x + 2 = 0 \iff x = 1$ hoặc $x = 2$.
Với $x = 1$: $x^2 - 7 = -6 < 0$ ⇒ loại. Với $x = 2$: $x^2 - 7 = -3 < 0$ ⇒ loại.
Vậy phương trình vô nghiệm.`,
      r`a) $3x^2 - 6x + 1 = -2x^2 - 9x + 1 \iff 5x^2 + 3x = 0 \iff x = 0$ or $x = -\dfrac{3}{5}$.
For $x = 0$: both radicands equal $1 \ge 0$ ⇒ works.
For $x = -\dfrac{3}{5}$: $3 \cdot \dfrac{9}{25} + \dfrac{18}{5} + 1 = \dfrac{142}{25}$ and $-2 \cdot \dfrac{9}{25} + \dfrac{27}{5} + 1 = \dfrac{142}{25}$ (both positive) ⇒ works.
So the equation has two solutions $x = 0$ and $x = -\dfrac{3}{5}$.
b) $2x^2 - 3x - 5 = x^2 - 7 \iff x^2 - 3x + 2 = 0 \iff x = 1$ or $x = 2$.
For $x = 1$: $x^2 - 7 = -6 < 0$ ⇒ rejected. For $x = 2$: $x^2 - 7 = -3 < 0$ ⇒ rejected.
So the equation has no solution.`
    ),
  },
  {
    id: 'hd2', page: 25, sectionId: 'muc-2', kind: 'hd', level: 'basic',
    name: T('HĐ2', 'Activity 2'),
    problem: T(
      r`Cho phương trình $\sqrt{26x^2 - 63x + 38} = 5x - 6$.
a) Bình phương hai vế và giải phương trình nhận được.
b) Thử lại các giá trị $x$ tìm được ở câu a có thoả mãn phương trình đã cho hay không.`,
      r`Given the equation $\sqrt{26x^2 - 63x + 38} = 5x - 6$.
a) Square both sides and solve the resulting equation.
b) Check whether the values of $x$ found in part a satisfy the given equation.`
    ),
    hint: T(
      r`a) $(5x - 6)^2 = 25x^2 - 60x + 36$. Chuyển vế để được phương trình bậc hai.
b) Thay vào: vế phải $5x - 6$ phải không âm; vế trái là căn nên không âm.`,
      r`a) $(5x - 6)^2 = 25x^2 - 60x + 36$. Move terms to get a quadratic equation.
b) Substitute: the right side $5x - 6$ must be non-negative; the left side is a root, so non-negative.`
    ),
    solution: T(
      r`a) Bình phương hai vế: $26x^2 - 63x + 38 = 25x^2 - 60x + 36 \iff x^2 - 3x + 2 = 0 \iff x = 1$ hoặc $x = 2$.
b) Với $x = 1$: vế trái $\sqrt{26 - 63 + 38} = 1$, vế phải $5 - 6 = -1$ ⇒ không thoả mãn.
Với $x = 2$: vế trái $\sqrt{104 - 126 + 38} = \sqrt{16} = 4$, vế phải $10 - 6 = 4$ ⇒ thoả mãn.
Vậy nghiệm của phương trình là $x = 2$.`,
      r`a) Squaring both sides: $26x^2 - 63x + 38 = 25x^2 - 60x + 36 \iff x^2 - 3x + 2 = 0 \iff x = 1$ or $x = 2$.
b) For $x = 1$: left side $\sqrt{26 - 63 + 38} = 1$, right side $5 - 6 = -1$ ⇒ does not work.
For $x = 2$: left side $\sqrt{104 - 126 + 38} = \sqrt{16} = 4$, right side $10 - 6 = 4$ ⇒ works.
So the solution of the equation is $x = 2$.`
    ),
    plots: [{
      title: T('HĐ2: hai vế cắt nhau tại $x = 2$', 'Activity 2: the two sides meet at $x = 2$'),
      xRange: [0, 4], yRange: [-2, 8],
      curves: [{ expr: 'sqrt(26*x^2-63*x+38)', from: 0, to: 4 }, { expr: '5*x-6', from: 0, to: 4 }],
    }],
  },

  // ---------------- TRANG 26 ----------------
  {
    id: 'vd2', page: 26, sectionId: 'muc-2', kind: 'vd', level: 'basic',
    name: T('Ví dụ 2', 'Example 2'),
    problem: T(
      r`Giải phương trình $\sqrt{2x^2 - 5x - 9} = x - 1$.`,
      r`Solve the equation $\sqrt{2x^2 - 5x - 9} = x - 1$.`
    ),
    hint: T(
      r`Bình phương hai vế: vế phải trở thành $(x - 1)^2 = x^2 - 2x + 1$.
Giải phương trình bậc hai nhận được rồi thử lại.
Mẹo: nếu vế phải $x - 1$ âm tại nghiệm nào thì loại luôn nghiệm đó.`,
      r`Square both sides: the right side becomes $(x - 1)^2 = x^2 - 2x + 1$.
Solve the resulting quadratic equation and then check.
Tip: if the right side $x - 1$ is negative at some root, reject that root immediately.`
    ),
    solution: T(
      r`Bình phương hai vế của phương trình ta được $2x^2 - 5x - 9 = x^2 - 2x + 1$.
Sau khi thu gọn ta được $x^2 - 3x - 10 = 0$. Từ đó tìm được $x = -2$ hoặc $x = 5$.
Thay lần lượt hai giá trị này của $x$ vào phương trình đã cho, ta thấy chỉ có $x = 5$ thoả mãn (với $x = -2$ vế phải bằng $-3 < 0$ còn vế trái không âm; với $x = 5$ cả hai vế bằng $4$).
Vậy nghiệm của phương trình đã cho là $x = 5$.`,
      r`Squaring both sides gives $2x^2 - 5x - 9 = x^2 - 2x + 1$.
After simplifying we get $x^2 - 3x - 10 = 0$. Hence $x = -2$ or $x = 5$.
Substituting these two values into the given equation, only $x = 5$ works (for $x = -2$ the right side equals $-3 < 0$ while the left side is non-negative; for $x = 5$ both sides equal $4$).
So the solution of the given equation is $x = 5$.`
    ),
    plots: [{
      title: T('Hai vế của Ví dụ 2 (cắt nhau tại $x = 5$)', 'The two sides of Example 2 (they meet at $x = 5$)'),
      xRange: [-3, 8], yRange: [-5, 10],
      curves: [{ expr: 'sqrt(2*x^2-5*x-9)', from: -3, to: 8 }, { expr: 'x-1', from: -3, to: 8 }],
    }],
  },
  {
    id: 'lt2', page: 26, sectionId: 'muc-2', kind: 'lt', level: 'standard',
    name: T('Luyện tập 2', 'Practice 2'),
    problem: T(
      r`Giải các phương trình sau:
a) $\sqrt{2x^2 + x + 3} = 1 - x$;
b) $\sqrt{3x^2 - 13x + 14} = x - 3$.`,
      r`Solve the following equations:
a) $\sqrt{2x^2 + x + 3} = 1 - x$;
b) $\sqrt{3x^2 - 13x + 14} = x - 3$.`
    ),
    hint: T(
      r`Bình phương hai vế rồi giải phương trình bậc hai.
Thử lại bằng cách kiểm tra dấu của vế phải ($1 - x$ hoặc $x - 3$) tại từng nghiệm.`,
      r`Square both sides and solve the quadratic equation.
Check by examining the sign of the right side ($1 - x$ or $x - 3$) at each root.`
    ),
    solution: T(
      r`a) $2x^2 + x + 3 = (1 - x)^2 = 1 - 2x + x^2 \iff x^2 + 3x + 2 = 0 \iff x = -1$ hoặc $x = -2$.
Với $x = -1$: vế trái $\sqrt{2 - 1 + 3} = 2$, vế phải $1 - (-1) = 2$ ⇒ thoả mãn.
Với $x = -2$: vế trái $\sqrt{8 - 2 + 3} = 3$, vế phải $1 - (-2) = 3$ ⇒ thoả mãn.
Vậy phương trình có hai nghiệm $x = -1$ và $x = -2$.
b) $3x^2 - 13x + 14 = (x - 3)^2 = x^2 - 6x + 9 \iff 2x^2 - 7x + 5 = 0 \iff x = 1$ hoặc $x = \dfrac{5}{2}$.
Với $x = 1$: vế phải $1 - 3 = -2 < 0$ ⇒ loại. Với $x = \dfrac{5}{2}$: vế phải $\dfrac{5}{2} - 3 = -\dfrac{1}{2} < 0$ ⇒ loại.
Vậy phương trình vô nghiệm.`,
      r`a) $2x^2 + x + 3 = (1 - x)^2 = 1 - 2x + x^2 \iff x^2 + 3x + 2 = 0 \iff x = -1$ or $x = -2$.
For $x = -1$: left side $\sqrt{2 - 1 + 3} = 2$, right side $1 - (-1) = 2$ ⇒ works.
For $x = -2$: left side $\sqrt{8 - 2 + 3} = 3$, right side $1 - (-2) = 3$ ⇒ works.
So the equation has two solutions $x = -1$ and $x = -2$.
b) $3x^2 - 13x + 14 = (x - 3)^2 = x^2 - 6x + 9 \iff 2x^2 - 7x + 5 = 0 \iff x = 1$ or $x = \dfrac{5}{2}$.
For $x = 1$: right side $1 - 3 = -2 < 0$ ⇒ rejected. For $x = \dfrac{5}{2}$: right side $\dfrac{5}{2} - 3 = -\dfrac{1}{2} < 0$ ⇒ rejected.
So the equation has no solution.`
    ),
  },
  {
    id: 'vandung', page: 26, sectionId: 'muc-3', kind: 'vdung', level: 'advanced',
    name: T('Vận dụng (bác Việt chèo thuyền)', 'Application (Mr. Viet rows a boat)'),
    problem: T(
      r`Bác Việt sống và làm việc tại trạm hải đăng cách bờ biển $4\text{ km}$. Hằng tuần bác chèo thuyền vào vị trí gần nhất trên bờ biển là bến Bính để nhận hàng hoá do cơ quan cung cấp. Tuần này, do trục trặc về vận chuyển nên toàn bộ số hàng vẫn đang nằm ở thôn Hoành, bên bờ biển cách bến Bính $9{,}25\text{ km}$ và sẽ được anh Nam vận chuyển trên con đường dọc bờ biển tới bến Bính bằng xe kéo. Bác Việt đã gọi điện thống nhất với anh Nam là họ sẽ gặp nhau ở vị trí nào đó giữa bến Bính và thôn Hoành để hai người có mặt tại đó cùng lúc, không mất thời gian chờ nhau. Giả thiết rằng đường dọc bờ biển là thẳng và bác Việt cũng di chuyển theo một đường thẳng để tới điểm hẹn. Tìm vị trí hai người hẹn gặp, biết rằng vận tốc của anh Nam là $5\text{ km/h}$ và của bác Việt là $4\text{ km/h}$.
Hướng dẫn: Ta mô hình hoá bài toán như trong Hình 6.20: Trạm hải đăng ở vị trí $A$; bến Bính ở $B$ và thôn Hoành ở $C$. Giả sử bác Việt chèo thuyền cập bến ở vị trí $M$ và ta đặt $BM = x$ (km) ($x > 0$). Để hai người không phải chờ nhau thì thời gian chèo thuyền bằng thời gian kéo xe nên ta có phương trình $\dfrac{\sqrt{x^2 + 16}}{4} = \dfrac{9{,}25 - x}{5}$. Giải phương trình này sẽ tìm được vị trí hai người dự định gặp nhau.`,
      r`Mr. Viet lives and works at a lighthouse station $4\text{ km}$ from the shore. Every week he rows to the nearest point on the shore, Binh harbor, to receive goods supplied by an agency. This week, because of a transport problem, all the goods are still at Hoanh village on the shore, $9.25\text{ km}$ from Binh harbor, and Mr. Nam will carry them along the coastal road to Binh harbor by cart. Mr. Viet phoned Mr. Nam and they agreed to meet at some place between Binh harbor and Hoanh village so that both arrive at the same time, with no waiting. Assume the coastal road is straight and Mr. Viet also travels in a straight line to the meeting point. Find the meeting place, knowing that Mr. Nam’s speed is $5\text{ km/h}$ and Mr. Viet’s is $4\text{ km/h}$.
Hint: Model the problem as in Figure 6.20: the lighthouse station is at $A$; Binh harbor is at $B$ and Hoanh village at $C$. Suppose Mr. Viet lands at $M$ and let $BM = x$ (km) ($x > 0$). For neither to wait, rowing time equals towing time, so $\dfrac{\sqrt{x^2 + 16}}{4} = \dfrac{9.25 - x}{5}$. Solving this equation gives the planned meeting place.`
    ),
    hint: T(
      r`Nhân chéo: $5\sqrt{x^2 + 16} = 4(9{,}25 - x) = 37 - 4x$.
Điều kiện: vế phải $37 - 4x \ge 0$ ($x \le 9{,}25$).
Bình phương hai vế và giải phương trình bậc hai; chọn nghiệm thoả $x > 0$.
Kiểm tra bằng cách tính hai thời gian có bằng nhau không.`,
      r`Cross-multiply: $5\sqrt{x^2 + 16} = 4(9.25 - x) = 37 - 4x$.
Condition: the right side $37 - 4x \ge 0$ ($x \le 9.25$).
Square both sides and solve the quadratic equation; choose the root with $x > 0$.
Verify by computing whether the two times are equal.`
    ),
    solution: T(
      r`Từ $\dfrac{\sqrt{x^2 + 16}}{4} = \dfrac{9{,}25 - x}{5}$ suy ra $5\sqrt{x^2 + 16} = 37 - 4x$ (cần $37 - 4x \ge 0$).
Bình phương hai vế: $25(x^2 + 16) = (37 - 4x)^2 \iff 25x^2 + 400 = 1369 - 296x + 16x^2 \iff 9x^2 + 296x - 969 = 0$.
$\Delta' = 148^2 + 9 \cdot 969 = 30\,625 = 175^2$, nên $x = \dfrac{-148 \pm 175}{9}$, tức $x = 3$ hoặc $x = -\dfrac{323}{9}$.
Vì $x > 0$ nên chọn $x = 3$. Thử lại: $\dfrac{\sqrt{9 + 16}}{4} = \dfrac{5}{4} = 1{,}25$ (giờ) và $\dfrac{9{,}25 - 3}{5} = \dfrac{6{,}25}{5} = 1{,}25$ (giờ) ⇒ thoả mãn.
Vậy hai người hẹn gặp tại vị trí $M$ cách bến Bính $3\text{ km}$ (cách thôn Hoành $6{,}25\text{ km}$); họ gặp nhau sau $1{,}25$ giờ.`,
      r`From $\dfrac{\sqrt{x^2 + 16}}{4} = \dfrac{9.25 - x}{5}$ we get $5\sqrt{x^2 + 16} = 37 - 4x$ (need $37 - 4x \ge 0$).
Squaring both sides: $25(x^2 + 16) = (37 - 4x)^2 \iff 25x^2 + 400 = 1369 - 296x + 16x^2 \iff 9x^2 + 296x - 969 = 0$.
$\Delta' = 148^2 + 9 \cdot 969 = 30{,}625 = 175^2$, so $x = \dfrac{-148 \pm 175}{9}$, that is $x = 3$ or $x = -\dfrac{323}{9}$.
Since $x > 0$ we take $x = 3$. Check: $\dfrac{\sqrt{9 + 16}}{4} = \dfrac{5}{4} = 1.25$ (hours) and $\dfrac{9.25 - 3}{5} = \dfrac{6.25}{5} = 1.25$ (hours) ⇒ works.
So they meet at the point $M$ that is $3\text{ km}$ from Binh harbor ($6.25\text{ km}$ from Hoanh village); they meet after $1.25$ hours.`
    ),
    plots: [{
      title: T('Thời gian chèo thuyền và thời gian kéo xe (giờ)', 'Rowing time and towing time (hours)'),
      xRange: [-0.5, 10], yRange: [-0.2, 3],
      curves: [{ expr: 'sqrt(x^2+16)/4', from: 0, to: 9.25 }, { expr: '(9.25-x)/5', from: 0, to: 9.25 }],
    }],
  },

  // ---------------- TRANG 27 ----------------
  {
    id: 'bt-6-20', page: 27, sectionId: 'bai-tap', kind: 'bt', level: 'standard',
    name: T('Bài 6.20', 'Exercise 6.20'),
    problem: T(
      r`Giải các phương trình sau:
a) $\sqrt{3x^2 - 4x - 1} = \sqrt{2x^2 - 4x + 3}$;  b) $\sqrt{x^2 + 2x - 3} = \sqrt{-2x^2 + 5}$;
c) $\sqrt{2x^2 + 3x - 3} = \sqrt{-x^2 - x + 1}$;  d) $\sqrt{-x^2 + 5x - 4} = \sqrt{-2x^2 + 4x + 2}$.`,
      r`Solve the following equations:
a) $\sqrt{3x^2 - 4x - 1} = \sqrt{2x^2 - 4x + 3}$;  b) $\sqrt{x^2 + 2x - 3} = \sqrt{-2x^2 + 5}$;
c) $\sqrt{2x^2 + 3x - 3} = \sqrt{-x^2 - x + 1}$;  d) $\sqrt{-x^2 + 5x - 4} = \sqrt{-2x^2 + 4x + 2}$.`
    ),
    hint: T(
      r`Với mỗi câu: bình phương hai vế, đưa về phương trình bậc hai, giải, rồi thử lại nghiệm bằng cách kiểm tra biểu thức dưới căn có $\ge 0$ không.`,
      r`For each part: square both sides, reduce to a quadratic equation, solve, then check each root by testing whether the radicand is $\ge 0$.`
    ),
    solution: T(
      r`a) $3x^2 - 4x - 1 = 2x^2 - 4x + 3 \iff x^2 = 4 \iff x = \pm 2$. Với $x = 2$: hai biểu thức đều bằng $3$; với $x = -2$: đều bằng $19$ ⇒ cả hai thoả mãn. Nghiệm: $x = 2$ và $x = -2$.
b) $x^2 + 2x - 3 = -2x^2 + 5 \iff 3x^2 + 2x - 8 = 0 \iff x = \dfrac{4}{3}$ hoặc $x = -2$. Với $x = \dfrac{4}{3}$: hai biểu thức đều bằng $\dfrac{13}{9} > 0$ ⇒ thoả mãn. Với $x = -2$: $x^2 + 2x - 3 = -3 < 0$ ⇒ loại. Nghiệm: $x = \dfrac{4}{3}$.
c) $2x^2 + 3x - 3 = -x^2 - x + 1 \iff 3x^2 + 4x - 4 = 0 \iff x = \dfrac{2}{3}$ hoặc $x = -2$. Với $x = \dfrac{2}{3}$: hai biểu thức đều bằng $-\dfrac{1}{9} < 0$ ⇒ loại. Với $x = -2$: đều bằng $-1 < 0$ ⇒ loại. Phương trình vô nghiệm.
d) $-x^2 + 5x - 4 = -2x^2 + 4x + 2 \iff x^2 + x - 6 = 0 \iff x = 2$ hoặc $x = -3$. Với $x = 2$: hai biểu thức đều bằng $2 > 0$ ⇒ thoả mãn. Với $x = -3$: $-x^2 + 5x - 4 = -28 < 0$ ⇒ loại. Nghiệm: $x = 2$.`,
      r`a) $3x^2 - 4x - 1 = 2x^2 - 4x + 3 \iff x^2 = 4 \iff x = \pm 2$. For $x = 2$: both radicands equal $3$; for $x = -2$: both equal $19$ ⇒ both work. Solutions: $x = 2$ and $x = -2$.
b) $x^2 + 2x - 3 = -2x^2 + 5 \iff 3x^2 + 2x - 8 = 0 \iff x = \dfrac{4}{3}$ or $x = -2$. For $x = \dfrac{4}{3}$: both radicands equal $\dfrac{13}{9} > 0$ ⇒ works. For $x = -2$: $x^2 + 2x - 3 = -3 < 0$ ⇒ rejected. Solution: $x = \dfrac{4}{3}$.
c) $2x^2 + 3x - 3 = -x^2 - x + 1 \iff 3x^2 + 4x - 4 = 0 \iff x = \dfrac{2}{3}$ or $x = -2$. For $x = \dfrac{2}{3}$: both radicands equal $-\dfrac{1}{9} < 0$ ⇒ rejected. For $x = -2$: both equal $-1 < 0$ ⇒ rejected. No solution.
d) $-x^2 + 5x - 4 = -2x^2 + 4x + 2 \iff x^2 + x - 6 = 0 \iff x = 2$ or $x = -3$. For $x = 2$: both radicands equal $2 > 0$ ⇒ works. For $x = -3$: $-x^2 + 5x - 4 = -28 < 0$ ⇒ rejected. Solution: $x = 2$.`
    ),
  },
  {
    id: 'bt-6-21', page: 27, sectionId: 'bai-tap', kind: 'bt', level: 'standard',
    name: T('Bài 6.21', 'Exercise 6.21'),
    problem: T(
      r`Giải các phương trình sau:
a) $\sqrt{6x^2 + 13x + 13} = 2x + 4$;  b) $\sqrt{2x^2 + 5x + 3} = -3 - x$;
c) $\sqrt{3x^2 - 17x + 23} = x - 3$;  d) $\sqrt{-x^2 + 2x + 4} = x - 2$.`,
      r`Solve the following equations:
a) $\sqrt{6x^2 + 13x + 13} = 2x + 4$;  b) $\sqrt{2x^2 + 5x + 3} = -3 - x$;
c) $\sqrt{3x^2 - 17x + 23} = x - 3$;  d) $\sqrt{-x^2 + 2x + 4} = x - 2$.`
    ),
    hint: T(
      r`Bình phương hai vế (vế phải thành bình phương của một nhị thức), giải phương trình bậc hai, rồi loại các nghiệm làm vế phải âm.
Câu a) nghiệm là số vô tỉ: dùng $\Delta$ và công thức nghiệm.`,
      r`Square both sides (the right side becomes the square of a binomial), solve the quadratic equation, and reject roots that make the right side negative.
In part a) the roots are irrational: use $\Delta$ and the root formula.`
    ),
    solution: T(
      r`a) $6x^2 + 13x + 13 = (2x + 4)^2 = 4x^2 + 16x + 16 \iff 2x^2 - 3x - 3 = 0$, $\Delta = 9 + 24 = 33$, $x = \dfrac{3 \pm \sqrt{33}}{4}$. Cả hai giá trị đều có $2x + 4 > 0$ (vì $x \approx 2{,}19$ và $x \approx -0{,}69$) nên đều thoả mãn. Nghiệm: $x = \dfrac{3 + \sqrt{33}}{4}$ và $x = \dfrac{3 - \sqrt{33}}{4}$.
b) $2x^2 + 5x + 3 = (-3 - x)^2 = x^2 + 6x + 9 \iff x^2 - x - 6 = 0 \iff x = 3$ hoặc $x = -2$. Với $x = 3$: vế phải $-6 < 0$ ⇒ loại. Với $x = -2$: vế phải $-1 < 0$ ⇒ loại. Phương trình vô nghiệm.
c) $3x^2 - 17x + 23 = (x - 3)^2 = x^2 - 6x + 9 \iff 2x^2 - 11x + 14 = 0 \iff x = 2$ hoặc $x = \dfrac{7}{2}$. Với $x = 2$: vế phải $-1 < 0$ ⇒ loại. Với $x = \dfrac{7}{2}$: vế trái $\sqrt{\dfrac{1}{4}} = \dfrac{1}{2}$, vế phải $\dfrac{1}{2}$ ⇒ thoả mãn. Nghiệm: $x = \dfrac{7}{2}$.
d) $-x^2 + 2x + 4 = (x - 2)^2 = x^2 - 4x + 4 \iff 2x^2 - 6x = 0 \iff x = 0$ hoặc $x = 3$. Với $x = 0$: vế phải $-2 < 0$ ⇒ loại. Với $x = 3$: vế trái $\sqrt{1} = 1$, vế phải $1$ ⇒ thoả mãn. Nghiệm: $x = 3$.`,
      r`a) $6x^2 + 13x + 13 = (2x + 4)^2 = 4x^2 + 16x + 16 \iff 2x^2 - 3x - 3 = 0$, $\Delta = 9 + 24 = 33$, $x = \dfrac{3 \pm \sqrt{33}}{4}$. Both values have $2x + 4 > 0$ (since $x \approx 2.19$ and $x \approx -0.69$), so both work. Solutions: $x = \dfrac{3 + \sqrt{33}}{4}$ and $x = \dfrac{3 - \sqrt{33}}{4}$.
b) $2x^2 + 5x + 3 = (-3 - x)^2 = x^2 + 6x + 9 \iff x^2 - x - 6 = 0 \iff x = 3$ or $x = -2$. For $x = 3$: right side $-6 < 0$ ⇒ rejected. For $x = -2$: right side $-1 < 0$ ⇒ rejected. No solution.
c) $3x^2 - 17x + 23 = (x - 3)^2 = x^2 - 6x + 9 \iff 2x^2 - 11x + 14 = 0 \iff x = 2$ or $x = \dfrac{7}{2}$. For $x = 2$: right side $-1 < 0$ ⇒ rejected. For $x = \dfrac{7}{2}$: left side $\sqrt{\dfrac{1}{4}} = \dfrac{1}{2}$, right side $\dfrac{1}{2}$ ⇒ works. Solution: $x = \dfrac{7}{2}$.
d) $-x^2 + 2x + 4 = (x - 2)^2 = x^2 - 4x + 4 \iff 2x^2 - 6x = 0 \iff x = 0$ or $x = 3$. For $x = 0$: right side $-2 < 0$ ⇒ rejected. For $x = 3$: left side $\sqrt{1} = 1$, right side $1$ ⇒ works. Solution: $x = 3$.`
    ),
  },
  {
    id: 'bt-6-22', page: 27, sectionId: 'muc-3', kind: 'bt', level: 'advanced',
    name: T('Bài 6.22 (tứ giác ABCD)', 'Exercise 6.22 (quadrilateral ABCD)'),
    problem: T(
      r`Cho tứ giác $ABCD$ có $AB \perp CD$; $AB = 2$; $BC = 13$; $CD = 8$; $DA = 5$ (H.6.21). Gọi $H$ là giao điểm của $AB$ và $CD$ và đặt $x = AH$. Hãy thiết lập một phương trình để tính độ dài $x$, từ đó tính diện tích tứ giác $ABCD$.`,
      r`Given a quadrilateral $ABCD$ with $AB \perp CD$; $AB = 2$; $BC = 13$; $CD = 8$; $DA = 5$ (Fig. 6.21). Let $H$ be the intersection of $AB$ and $CD$ and set $x = AH$. Set up an equation to find the length $x$, and hence compute the area of quadrilateral $ABCD$.`
    ),
    hint: T(
      r`Theo hình: $H, A, B$ thẳng hàng với $HA = x$, $HB = x + 2$; $H, D, C$ thẳng hàng với $D$ nằm giữa $H$ và $C$.
Tam giác vuông $HAD$: $HD = \sqrt{25 - x^2}$. Tam giác vuông $HBC$: $HC = \sqrt{169 - (x + 2)^2}$.
$HC = HD + DC = HD + 8$ ⇒ phương trình chứa hai căn: giải bằng cách bình phương hai lần.
Diện tích $ABCD = S_{HBC} - S_{HAD}$.`,
      r`From the figure: $H, A, B$ are collinear with $HA = x$, $HB = x + 2$; $H, D, C$ are collinear with $D$ between $H$ and $C$.
Right triangle $HAD$: $HD = \sqrt{25 - x^2}$. Right triangle $HBC$: $HC = \sqrt{169 - (x + 2)^2}$.
$HC = HD + DC = HD + 8$ ⇒ an equation with two roots: solve by squaring twice.
Area of $ABCD = S_{HBC} - S_{HAD}$.`
    ),
    solution: T(
      r`Trong tam giác vuông $HAD$ (vuông tại $H$): $HD = \sqrt{DA^2 - AH^2} = \sqrt{25 - x^2}$.
Trong tam giác vuông $HBC$: $HB = x + 2$ nên $HC = \sqrt{BC^2 - HB^2} = \sqrt{169 - (x + 2)^2}$.
Vì $HC = HD + DC$ nên $\sqrt{165 - 4x - x^2} = \sqrt{25 - x^2} + 8$. (phương trình cần lập)
Bình phương hai vế: $165 - 4x - x^2 = 25 - x^2 + 16\sqrt{25 - x^2} + 64 \iff 76 - 4x = 16\sqrt{25 - x^2} \iff 19 - x = 4\sqrt{25 - x^2}$ (cần $x \le 19$).
Bình phương lần nữa: $361 - 38x + x^2 = 400 - 16x^2 \iff 17x^2 - 38x - 39 = 0$. $\Delta' = 361 + 663 = 1024 = 32^2$, $x = \dfrac{19 \pm 32}{17}$, tức $x = 3$ hoặc $x = -\dfrac{13}{17}$.
Vì $x > 0$ nên $x = 3$. Thử lại: $HD = \sqrt{25 - 9} = 4$, $HB = 5$, $HC = \sqrt{169 - 25} = 12 = 4 + 8$ ⇒ thoả mãn.
Diện tích: $S_{ABCD} = S_{HBC} - S_{HAD} = \dfrac{1}{2} \cdot 5 \cdot 12 - \dfrac{1}{2} \cdot 3 \cdot 4 = 30 - 6 = 24$.
Vậy $x = 3$ và diện tích tứ giác $ABCD$ bằng $24$ (đơn vị diện tích).`,
      r`In the right triangle $HAD$ (right angle at $H$): $HD = \sqrt{DA^2 - AH^2} = \sqrt{25 - x^2}$.
In the right triangle $HBC$: $HB = x + 2$, so $HC = \sqrt{BC^2 - HB^2} = \sqrt{169 - (x + 2)^2}$.
Since $HC = HD + DC$, we get $\sqrt{165 - 4x - x^2} = \sqrt{25 - x^2} + 8$. (the required equation)
Squaring both sides: $165 - 4x - x^2 = 25 - x^2 + 16\sqrt{25 - x^2} + 64 \iff 76 - 4x = 16\sqrt{25 - x^2} \iff 19 - x = 4\sqrt{25 - x^2}$ (need $x \le 19$).
Squaring again: $361 - 38x + x^2 = 400 - 16x^2 \iff 17x^2 - 38x - 39 = 0$. $\Delta' = 361 + 663 = 1024 = 32^2$, $x = \dfrac{19 \pm 32}{17}$, that is $x = 3$ or $x = -\dfrac{13}{17}$.
Since $x > 0$, $x = 3$. Check: $HD = \sqrt{25 - 9} = 4$, $HB = 5$, $HC = \sqrt{169 - 25} = 12 = 4 + 8$ ⇒ works.
Area: $S_{ABCD} = S_{HBC} - S_{HAD} = \dfrac{1}{2} \cdot 5 \cdot 12 - \dfrac{1}{2} \cdot 3 \cdot 4 = 30 - 6 = 24$.
So $x = 3$ and the area of quadrilateral $ABCD$ is $24$ (square units).`
    ),
    teacherNote: 'Lời giải dựa vào bố trí hình 6.21: H, A, B thẳng hàng (A nằm giữa H và B), D nằm giữa H và C. Đáp số x = 3, diện tích 24 (đã kiểm tra bằng toạ độ).',
  },
  {
    id: 'bt-6-23', page: 27, sectionId: 'muc-3', kind: 'bt', level: 'advanced',
    name: T('Bài 6.23 (Hùng và Minh)', 'Exercise 6.23 (Hung and Minh)'),
    problem: T(
      r`Hằng ngày bạn Hùng đều đón bạn Minh đi học tại một vị trí trên lề đường thẳng đến trường. Minh đứng tại vị trí $A$ cách lề đường một khoảng $50\text{ m}$ để chờ Hùng. Khi nhìn thấy Hùng đạp xe đến địa điểm $B$, cách mình một đoạn $200\text{ m}$ thì Minh bắt đầu đi bộ ra lề đường để bắt kịp xe. Vận tốc đi bộ của Minh là $5\text{ km/h}$, vận tốc xe đạp của Hùng là $15\text{ km/h}$. Hãy xác định vị trí $C$ trên lề đường (H.6.22) để hai bạn gặp nhau mà không bạn nào phải chờ người kia (làm tròn kết quả đến hàng phần mười).`,
      r`Every day Hung picks up Minh to go to school at a point on the straight roadside leading to the school. Minh stands at position $A$, $50\text{ m}$ from the roadside, waiting for Hung. When he sees Hung cycling to point $B$, $200\text{ m}$ from him, Minh starts walking to the roadside to catch the bike. Minh’s walking speed is $5\text{ km/h}$ and Hung’s cycling speed is $15\text{ km/h}$. Find the position $C$ on the roadside (Fig. 6.22) where the two meet without either waiting for the other (round the result to the nearest tenth).`
    ),
    hint: T(
      r`Gọi $H$ là chân đường vuông góc từ $A$ xuống lề đường: $AH = 50$, $AB = 200$ nên $BH = \sqrt{200^2 - 50^2} = 50\sqrt{15}$ (m).
Đặt $HC = x$ (m), $0 \le x \le 50\sqrt{15}$: $AC = \sqrt{x^2 + 2500}$ và $BC = 50\sqrt{15} - x$.
“Không phải chờ nhau” nghĩa là thời gian bằng nhau: $\dfrac{AC}{5} = \dfrac{BC}{15}$.`,
      r`Let $H$ be the foot of the perpendicular from $A$ to the roadside: $AH = 50$, $AB = 200$, so $BH = \sqrt{200^2 - 50^2} = 50\sqrt{15}$ (m).
Let $HC = x$ (m), $0 \le x \le 50\sqrt{15}$: $AC = \sqrt{x^2 + 2500}$ and $BC = 50\sqrt{15} - x$.
“Without waiting” means equal times: $\dfrac{AC}{5} = \dfrac{BC}{15}$.`
    ),
    solution: T(
      r`Gọi $H$ là chân đường vuông góc hạ từ $A$ xuống lề đường: $AH = 50$, $BH = \sqrt{200^2 - 50^2} = 50\sqrt{15} \approx 193{,}65\text{ m}$. Đặt $HC = x$ ($0 \le x \le 50\sqrt{15}$).
$AC = \sqrt{x^2 + 2500}$; $BC = 50\sqrt{15} - x$.
Hai bạn đến $C$ cùng lúc: $\dfrac{AC}{5} = \dfrac{BC}{15} \iff 3\sqrt{x^2 + 2500} = 50\sqrt{15} - x$.
Bình phương hai vế: $9x^2 + 22\,500 = 37\,500 - 100\sqrt{15}\,x + x^2 \iff 8x^2 + 100\sqrt{15}\,x - 15\,000 = 0 \iff 2x^2 + 25\sqrt{15}\,x - 3750 = 0$.
$\Delta = 625 \cdot 15 + 8 \cdot 3750 = 39\,375$, $\sqrt{\Delta} = 75\sqrt{7}$, nên $x = \dfrac{-25\sqrt{15} \pm 75\sqrt{7}}{4}$; nghiệm dương $x \approx 25{,}4$ (nghiệm còn lại âm nên loại).
Thử lại: $BC \approx 193{,}65 - 25{,}40 = 168{,}25$ và $3AC \approx 3 \cdot 56{,}08 = 168{,}25$ ⇒ thoả mãn.
Vậy vị trí $C$ cách chân đường vuông góc $H$ khoảng $25{,}4\text{ m}$ (tức cách vị trí $B$ của Hùng khoảng $168{,}2\text{ m}$).`,
      r`Let $H$ be the foot of the perpendicular from $A$ to the roadside: $AH = 50$, $BH = \sqrt{200^2 - 50^2} = 50\sqrt{15} \approx 193.65\text{ m}$. Let $HC = x$ ($0 \le x \le 50\sqrt{15}$).
$AC = \sqrt{x^2 + 2500}$; $BC = 50\sqrt{15} - x$.
They reach $C$ at the same time: $\dfrac{AC}{5} = \dfrac{BC}{15} \iff 3\sqrt{x^2 + 2500} = 50\sqrt{15} - x$.
Squaring both sides: $9x^2 + 22{,}500 = 37{,}500 - 100\sqrt{15}\,x + x^2 \iff 8x^2 + 100\sqrt{15}\,x - 15{,}000 = 0 \iff 2x^2 + 25\sqrt{15}\,x - 3750 = 0$.
$\Delta = 625 \cdot 15 + 8 \cdot 3750 = 39{,}375$, $\sqrt{\Delta} = 75\sqrt{7}$, so $x = \dfrac{-25\sqrt{15} \pm 75\sqrt{7}}{4}$; the positive root is $x \approx 25.4$ (the other is negative, so rejected).
Check: $BC \approx 193.65 - 25.40 = 168.25$ and $3AC \approx 3 \cdot 56.08 = 168.25$ ⇒ works.
So $C$ is about $25.4\text{ m}$ from the foot $H$ of the perpendicular (that is, about $168.2\text{ m}$ from Hung’s position $B$).`
    ),
    plots: [{
      title: T('$3AC$ và $BC$ theo $x = HC$ (mét)', '$3AC$ and $BC$ versus $x = HC$ (meters)'),
      xRange: [-5, 200], yRange: [-5, 650],
      curves: [{ expr: '3*sqrt(x^2+2500)', from: 0, to: 193.649 }, { expr: '193.649167-x', from: 0, to: 193.649 }],
    }],
    teacherNote: 'SGK không nêu rõ đáp số theo mốc nào (HC hay BC): lời giải cho cả hai (HC ≈ 25,4 m; BC ≈ 168,2 m). Đối chiếu đáp án sách giáo viên.',
  },
];

// ---------------------------------------------------------------------
// 6. LUYỆN TẬP (Tab 4) – 3 dạng theo cấu trúc mới
//    lv: 'nb' = Nhận biết · 'th' = Thông hiểu · 'vd' = Vận dụng
// ---------------------------------------------------------------------
export type Lv = 'nb' | 'th' | 'vd';

export const QUIZ = {
  // PHẦN I – Trắc nghiệm nhiều lựa chọn (6 câu: 3 nhận biết + 3 thông hiểu). correctIndex: 0=A, 1=B, 2=C, 3=D
  multipleChoice: [
    {
      id: 'mcq-1', lv: 'nb' as Lv,
      question: T(
        r`Phương trình nào sau đây có dạng $\sqrt{ax^2 + bx + c} = dx + e$?`,
        r`Which of the following equations has the form $\sqrt{ax^2 + bx + c} = dx + e$?`
      ),
      options: [
        T(r`$x^2 + 1 = x - 2$`, r`$x^2 + 1 = x - 2$`),
        T(r`$\sqrt{x^2 + 1} = x - 2$`, r`$\sqrt{x^2 + 1} = x - 2$`),
        T(r`$\dfrac{1}{x - 1} = 2$`, r`$\dfrac{1}{x - 1} = 2$`),
        T(r`$|x| = 2$`, r`$|x| = 2$`),
      ],
      correctIndex: 1,
      explanation: T(
        r`$\sqrt{x^2 + 1} = x - 2$ có căn bậc hai của một tam thức ở vế trái và một nhị thức bậc nhất ở vế phải.`,
        r`$\sqrt{x^2 + 1} = x - 2$ has the square root of a trinomial on the left and a linear binomial on the right.`
      ),
    },
    {
      id: 'mcq-2', lv: 'nb' as Lv,
      question: T(
        r`Để giải phương trình $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$, bước đầu tiên là:`,
        r`To solve $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$, the first step is to:`
      ),
      options: [
        T(r`bình phương hai vế`, r`square both sides`),
        T(r`chia hai vế cho $x$`, r`divide both sides by $x$`),
        T(r`lấy lôgarit hai vế`, r`take logarithms of both sides`),
        T(r`nhân chéo hai vế`, r`cross-multiply both sides`),
      ],
      correctIndex: 0,
      explanation: T(
        r`Bình phương hai vế để khử căn thức, nhận được phương trình bậc hai.`,
        r`Squaring both sides removes the roots and gives a quadratic equation.`
      ),
    },
    {
      id: 'mcq-3', lv: 'nb' as Lv,
      question: T(
        r`Sau khi bình phương hai vế và giải phương trình bậc hai nhận được, ta cần làm gì tiếp theo?`,
        r`After squaring both sides and solving the resulting quadratic equation, what must we do next?`
      ),
      options: [
        T(r`Kết luận ngay mọi giá trị tìm được đều là nghiệm`, r`Conclude immediately that every value found is a solution`),
        T(r`Chia hai vế cho $x$`, r`Divide both sides by $x$`),
        T(r`Lấy căn hai vế`, r`Take square roots of both sides`),
        T(r`Thử lại các giá trị tìm được vào phương trình đã cho`, r`Check the values found in the given equation`),
      ],
      correctIndex: 3,
      explanation: T(
        r`Phép bình phương có thể sinh nghiệm ngoại lai, nên phải thử lại từng giá trị vào phương trình ban đầu rồi mới kết luận nghiệm.`,
        r`Squaring can create extraneous solutions, so each value must be checked in the original equation before stating the solutions.`
      ),
    },
    {
      id: 'mcq-4', lv: 'th' as Lv,
      question: T(
        r`Nghiệm của phương trình $\sqrt{x^2 - 4} = \sqrt{3x}$ là:`,
        r`The solution of the equation $\sqrt{x^2 - 4} = \sqrt{3x}$ is:`
      ),
      options: [
        T(r`$x = -1$`, r`$x = -1$`),
        T(r`$x = 4$`, r`$x = 4$`),
        T(r`$x = 4$ hoặc $x = -1$`, r`$x = 4$ or $x = -1$`),
        T(r`phương trình vô nghiệm`, r`the equation has no solution`),
      ],
      correctIndex: 1,
      explanation: T(
        r`Bình phương: $x^2 - 4 = 3x \iff x^2 - 3x - 4 = 0 \iff x = 4$ hoặc $x = -1$. Với $x = 4$: hai vế cùng bằng $\sqrt{12}$ ⇒ thoả mãn. Với $x = -1$: $x^2 - 4 = -3 < 0$ ⇒ loại.`,
        r`Squaring: $x^2 - 4 = 3x \iff x^2 - 3x - 4 = 0 \iff x = 4$ or $x = -1$. For $x = 4$: both sides equal $\sqrt{12}$ ⇒ works. For $x = -1$: $x^2 - 4 = -3 < 0$ ⇒ rejected.`
      ),
    },
    {
      id: 'mcq-5', lv: 'th' as Lv,
      question: T(
        r`Nghiệm của phương trình $\sqrt{x + 3} = x - 3$ là:`,
        r`The solution of the equation $\sqrt{x + 3} = x - 3$ is:`
      ),
      options: [
        T(r`$x = 1$`, r`$x = 1$`),
        T(r`$x = 1$ hoặc $x = 6$`, r`$x = 1$ or $x = 6$`),
        T(r`$x = 6$`, r`$x = 6$`),
        T(r`phương trình vô nghiệm`, r`the equation has no solution`),
      ],
      correctIndex: 2,
      explanation: T(
        r`Bình phương: $x + 3 = x^2 - 6x + 9 \iff x^2 - 7x + 6 = 0 \iff x = 1$ hoặc $x = 6$. Với $x = 1$: vế phải $-2 < 0$ ⇒ loại. Với $x = 6$: $\sqrt{9} = 3 = 6 - 3$ ⇒ thoả mãn.`,
        r`Squaring: $x + 3 = x^2 - 6x + 9 \iff x^2 - 7x + 6 = 0 \iff x = 1$ or $x = 6$. For $x = 1$: right side $-2 < 0$ ⇒ rejected. For $x = 6$: $\sqrt{9} = 3 = 6 - 3$ ⇒ works.`
      ),
    },
    {
      id: 'mcq-6', lv: 'th' as Lv,
      question: T(
        r`Khẳng định nào đúng về phương trình $\sqrt{x^2 + 1} = x - 2$?`,
        r`Which statement is true about the equation $\sqrt{x^2 + 1} = x - 2$?`
      ),
      options: [
        T(r`Nghiệm là $x = \dfrac{3}{4}$`, r`The solution is $x = \dfrac{3}{4}$`),
        T(r`Nghiệm là $x = 2$`, r`The solution is $x = 2$`),
        T(r`Phương trình vô nghiệm`, r`The equation has no solution`),
        T(r`Nghiệm là $x = -\dfrac{3}{4}$`, r`The solution is $x = -\dfrac{3}{4}$`),
      ],
      correctIndex: 2,
      explanation: T(
        r`Bình phương: $x^2 + 1 = x^2 - 4x + 4 \iff 4x = 3 \iff x = \dfrac{3}{4}$. Nhưng khi đó vế phải $\dfrac{3}{4} - 2 = -\dfrac{5}{4} < 0$ trong khi vế trái dương ⇒ loại. Phương trình vô nghiệm.`,
        r`Squaring: $x^2 + 1 = x^2 - 4x + 4 \iff 4x = 3 \iff x = \dfrac{3}{4}$. But then the right side $\dfrac{3}{4} - 2 = -\dfrac{5}{4} < 0$ while the left side is positive ⇒ rejected. The equation has no solution.`
      ),
    },
  ],

  // PHẦN II – Đúng/Sai (2 câu, mỗi câu 4 ý). Điểm mỗi câu: 1 ý đúng 0,1 · 2 ý 0,25 · 3 ý 0,5 · 4 ý 1,0
  trueFalse: [
    {
      id: 'tf-1', lv: 'th' as Lv,
      stem: T(
        r`Cho phương trình $\sqrt{x^2 - 2x - 3} = \sqrt{x - 3}$. Xét tính đúng sai của các khẳng định sau:`,
        r`Given the equation $\sqrt{x^2 - 2x - 3} = \sqrt{x - 3}$. Decide whether each statement is true or false:`
      ),
      statements: [
        {
          text: T(r`Bình phương hai vế ta được $x^2 - 3x = 0$.`, r`Squaring both sides gives $x^2 - 3x = 0$.`), isTrue: true,
          explanation: T(r`$x^2 - 2x - 3 = x - 3 \iff x^2 - 3x = 0$.`, r`$x^2 - 2x - 3 = x - 3 \iff x^2 - 3x = 0$.`),
        },
        {
          text: T(r`$x = 0$ là nghiệm của phương trình đã cho.`, r`$x = 0$ is a solution of the given equation.`), isTrue: false,
          explanation: T(r`Với $x = 0$: $x - 3 = -3 < 0$ (và $x^2 - 2x - 3 = -3 < 0$), căn bậc hai không xác định nên bị loại.`, r`For $x = 0$: $x - 3 = -3 < 0$ (and $x^2 - 2x - 3 = -3 < 0$), the square root is undefined so it is rejected.`),
        },
        {
          text: T(r`$x = 3$ là nghiệm của phương trình đã cho.`, r`$x = 3$ is a solution of the given equation.`), isTrue: true,
          explanation: T(r`Với $x = 3$: $9 - 6 - 3 = 0$ và $3 - 3 = 0$, hai vế cùng bằng $0$.`, r`For $x = 3$: $9 - 6 - 3 = 0$ and $3 - 3 = 0$, both sides equal $0$.`),
        },
        {
          text: T(r`Tập nghiệm của phương trình là $\{0; 3\}$.`, r`The solution set of the equation is $\{0; 3\}$.`), isTrue: false,
          explanation: T(r`$x = 0$ bị loại nên tập nghiệm chỉ là $\{3\}$.`, r`$x = 0$ is rejected, so the solution set is only $\{3\}$.`),
        },
      ],
    },
    {
      id: 'tf-2', lv: 'vd' as Lv,
      stem: T(
        r`Minh đứng tại $A$ cách lề đường thẳng $30\text{ m}$; $H$ là chân đường vuông góc hạ từ $A$ xuống lề đường. Hùng đạp xe ở vị trí $B$ trên lề đường, cách $H$ một khoảng $190\text{ m}$ và đang tiến về phía $H$. Minh đi bộ với vận tốc $5\text{ km/h}$ ra điểm $C$ trên đoạn $BH$, Hùng đạp xe với vận tốc $15\text{ km/h}$ tới $C$; hai bạn đến $C$ cùng lúc. Đặt $x = HC$ (mét). Xét tính đúng sai của các khẳng định sau:`,
        r`Minh stands at $A$, $30\text{ m}$ from a straight roadside; $H$ is the foot of the perpendicular from $A$ to the roadside. Hung cycles at position $B$ on the roadside, $190\text{ m}$ from $H$, heading toward $H$. Minh walks at $5\text{ km/h}$ to a point $C$ on segment $BH$, Hung cycles at $15\text{ km/h}$ to $C$; they arrive at $C$ at the same time. Let $x = HC$ (meters). Decide whether each statement is true or false:`
      ),
      statements: [
        {
          text: T(r`Phương trình lập được là $3\sqrt{x^2 + 900} = 190 - x$.`, r`The equation obtained is $3\sqrt{x^2 + 900} = 190 - x$.`), isTrue: true,
          explanation: T(r`$AC = \sqrt{x^2 + 900}$, $BC = 190 - x$; thời gian bằng nhau: $\dfrac{AC}{5} = \dfrac{BC}{15} \iff 3AC = BC$.`, r`$AC = \sqrt{x^2 + 900}$, $BC = 190 - x$; equal times: $\dfrac{AC}{5} = \dfrac{BC}{15} \iff 3AC = BC$.`),
        },
        {
          text: T(r`Bình phương hai vế ta được $2x^2 + 95x - 7000 = 0$.`, r`Squaring both sides gives $2x^2 + 95x - 7000 = 0$.`), isTrue: true,
          explanation: T(r`$9x^2 + 8100 = 36\,100 - 380x + x^2 \iff 8x^2 + 380x - 28\,000 = 0 \iff 2x^2 + 95x - 7000 = 0$.`, r`$9x^2 + 8100 = 36{,}100 - 380x + x^2 \iff 8x^2 + 380x - 28{,}000 = 0 \iff 2x^2 + 95x - 7000 = 0$.`),
        },
        {
          text: T(r`Cả hai nghiệm $x = 40$ và $x = -87{,}5$ của phương trình bậc hai đều thoả mãn bài toán.`, r`Both roots $x = 40$ and $x = -87.5$ of the quadratic equation satisfy the problem.`), isTrue: false,
          explanation: T(r`$\Delta = 95^2 + 8 \cdot 7000 = 65\,025 = 255^2$ nên $x = 40$ hoặc $x = -87{,}5$; nhưng $x = HC \ge 0$ nên $x = -87{,}5$ bị loại.`, r`$\Delta = 95^2 + 8 \cdot 7000 = 65{,}025 = 255^2$, so $x = 40$ or $x = -87.5$; but $x = HC \ge 0$, so $x = -87.5$ is rejected.`),
        },
        {
          text: T(r`Hai bạn gặp nhau tại điểm $C$ cách $H$ một khoảng $40\text{ m}$.`, r`They meet at the point $C$ at distance $40\text{ m}$ from $H$.`), isTrue: true,
          explanation: T(r`Thử lại: $AC = \sqrt{1600 + 900} = 50$, $BC = 150 = 3 \cdot 50$ ⇒ thoả mãn.`, r`Check: $AC = \sqrt{1600 + 900} = 50$, $BC = 150 = 3 \cdot 50$ ⇒ works.`),
        },
      ],
    },
  ],

  // PHẦN III – Trả lời ngắn (4 câu: 2 thông hiểu + 2 vận dụng). Nhận: số nguyên/thập phân/phân số; dấu , hoặc . đều được
  shortAnswer: [
    {
      id: 'sa-1', lv: 'th' as Lv,
      question: T(
        r`Tìm tổng các nghiệm của phương trình $\sqrt{3x^2 - 4x + 1} = \sqrt{2x^2 + x - 5}$.`,
        r`Find the sum of the solutions of the equation $\sqrt{3x^2 - 4x + 1} = \sqrt{2x^2 + x - 5}$.`
      ),
      answer: '5', acceptedAnswers: ['5'],
      explanation: T(
        r`Bình phương: $3x^2 - 4x + 1 = 2x^2 + x - 5 \iff x^2 - 5x + 6 = 0 \iff x = 2$ hoặc $x = 3$. Với $x = 2$: hai biểu thức dưới căn cùng bằng $5 > 0$; với $x = 3$: cùng bằng $16 > 0$ ⇒ cả hai thoả mãn. Tổng $2 + 3 = 5$.`,
        r`Squaring: $3x^2 - 4x + 1 = 2x^2 + x - 5 \iff x^2 - 5x + 6 = 0 \iff x = 2$ or $x = 3$. For $x = 2$: both radicands equal $5 > 0$; for $x = 3$: both equal $16 > 0$ ⇒ both work. The sum is $2 + 3 = 5$.`
      ),
    },
    {
      id: 'sa-2', lv: 'th' as Lv,
      question: T(
        r`Tìm nghiệm của phương trình $\sqrt{2x^2 - 6x + 1} = x - 1$.`,
        r`Find the solution of the equation $\sqrt{2x^2 - 6x + 1} = x - 1$.`
      ),
      answer: '4', acceptedAnswers: ['4'],
      explanation: T(
        r`Bình phương: $2x^2 - 6x + 1 = x^2 - 2x + 1 \iff x^2 - 4x = 0 \iff x = 0$ hoặc $x = 4$. Với $x = 0$: vế phải $-1 < 0$ ⇒ loại. Với $x = 4$: $\sqrt{32 - 24 + 1} = 3 = 4 - 1$ ⇒ thoả mãn. Nghiệm: $x = 4$.`,
        r`Squaring: $2x^2 - 6x + 1 = x^2 - 2x + 1 \iff x^2 - 4x = 0 \iff x = 0$ or $x = 4$. For $x = 0$: right side $-1 < 0$ ⇒ rejected. For $x = 4$: $\sqrt{32 - 24 + 1} = 3 = 4 - 1$ ⇒ works. Solution: $x = 4$.`
      ),
    },
    {
      id: 'sa-3', lv: 'vd' as Lv,
      question: T(
        r`Một người chèo thuyền từ $A$, cách bờ biển $4\text{ km}$ ($B$ là điểm gần nhất trên bờ), vào bờ tại điểm $M$ rồi gặp bạn đi xe kéo từ thôn $C$ cách $B$ một khoảng $9\text{ km}$ trên bờ. Vận tốc chèo thuyền là $5\text{ km/h}$, vận tốc xe kéo là $6\text{ km/h}$ và hai người tới $M$ cùng lúc. Tính độ dài $BM$ (đơn vị km).`,
        r`A person rows from $A$, $4\text{ km}$ from the shore ($B$ is the nearest point on the shore), to land at point $M$, where a friend arrives by cart from village $C$, $9\text{ km}$ from $B$ along the shore. The rowing speed is $5\text{ km/h}$, the cart speed is $6\text{ km/h}$, and both reach $M$ at the same time. Find the length $BM$ (in km).`
      ),
      answer: '3', acceptedAnswers: ['3'],
      explanation: T(
        r`Đặt $BM = x$: $\dfrac{\sqrt{x^2 + 16}}{5} = \dfrac{9 - x}{6} \iff 6\sqrt{x^2 + 16} = 45 - 5x$. Bình phương: $36x^2 + 576 = 2025 - 450x + 25x^2 \iff 11x^2 + 450x - 1449 = 0$, $\Delta' = 225^2 + 11 \cdot 1449 = 66\,564 = 258^2$, $x = \dfrac{-225 \pm 258}{11}$: $x = 3$ hoặc $x = -\dfrac{483}{11}$ (loại vì $x > 0$). Thử lại: $\dfrac{5}{5} = 1$ (giờ) và $\dfrac{9 - 3}{6} = 1$ (giờ) ⇒ thoả mãn. $BM = 3\text{ km}$.`,
        r`Let $BM = x$: $\dfrac{\sqrt{x^2 + 16}}{5} = \dfrac{9 - x}{6} \iff 6\sqrt{x^2 + 16} = 45 - 5x$. Squaring: $36x^2 + 576 = 2025 - 450x + 25x^2 \iff 11x^2 + 450x - 1449 = 0$, $\Delta' = 225^2 + 11 \cdot 1449 = 66{,}564 = 258^2$, $x = \dfrac{-225 \pm 258}{11}$: $x = 3$ or $x = -\dfrac{483}{11}$ (rejected since $x > 0$). Check: $\dfrac{5}{5} = 1$ (hour) and $\dfrac{9 - 3}{6} = 1$ (hour) ⇒ works. $BM = 3\text{ km}$.`
      ),
    },
    {
      id: 'sa-4', lv: 'vd' as Lv,
      question: T(
        r`Cho tứ giác $ABCD$ có $AB \perp CD$; $AB = 3$; $BC = 15$; $CD = 4$; $DA = 10$. Gọi $H$ là giao điểm của $AB$ và $CD$ ($A$ nằm giữa $H$ và $B$; $D$ nằm giữa $H$ và $C$). Tính diện tích tứ giác $ABCD$ (đơn vị diện tích).`,
        r`Given a quadrilateral $ABCD$ with $AB \perp CD$; $AB = 3$; $BC = 15$; $CD = 4$; $DA = 10$. Let $H$ be the intersection of $AB$ and $CD$ ($A$ lies between $H$ and $B$; $D$ lies between $H$ and $C$). Find the area of quadrilateral $ABCD$ (in square units).`
      ),
      answer: '30', acceptedAnswers: ['30'],
      explanation: T(
        r`Đặt $x = AH$: $HD = \sqrt{100 - x^2}$ và $HC = \sqrt{225 - (x + 3)^2} = HD + 4$. Bình phương hai lần được $25x^2 - 300x + 900 = 0 \iff (x - 6)^2 = 0 \iff x = 6$. Khi đó $HD = 8$, $HB = 9$, $HC = 12$ (thử lại $\sqrt{225 - 81} = 12 = 8 + 4$).
Diện tích: $S_{HBC} - S_{HAD} = \dfrac{1}{2} \cdot 9 \cdot 12 - \dfrac{1}{2} \cdot 6 \cdot 8 = 54 - 24 = 30$.`,
        r`Let $x = AH$: $HD = \sqrt{100 - x^2}$ and $HC = \sqrt{225 - (x + 3)^2} = HD + 4$. Squaring twice gives $25x^2 - 300x + 900 = 0 \iff (x - 6)^2 = 0 \iff x = 6$. Then $HD = 8$, $HB = 9$, $HC = 12$ (check $\sqrt{225 - 81} = 12 = 8 + 4$).
Area: $S_{HBC} - S_{HAD} = \dfrac{1}{2} \cdot 9 \cdot 12 - \dfrac{1}{2} \cdot 6 \cdot 8 = 54 - 24 = 30$.`
      ),
    },
  ],
};

// ---------------------------------------------------------------------
// 7. NGỮ CẢNH CHO GIA SƯ AI (Tab 5) – dán vào systemInstruction
// ---------------------------------------------------------------------
export const TUTOR_CONTEXT = {
  scope: T(
    'Toán 10 – Kết nối tri thức với cuộc sống – Bài 18 Phương trình quy về phương trình bậc hai (tr.25–27): phương trình dạng √(ax²+bx+c) = √(dx²+ex+f) và √(ax²+bx+c) = dx+e; bình phương hai vế, thử lại, nghiệm ngoại lai; bài toán thực tế “gặp nhau không phải chờ” và bài toán hình học dùng định lí Pythagore.',
    'Grade 10 Mathematics – Knowledge Connects with Life – Lesson 18 Equations Reducible to Quadratic Equations (pp.25–27): equations √(ax²+bx+c) = √(dx²+ex+f) and √(ax²+bx+c) = dx+e; squaring both sides, checking, extraneous solutions; real-life “meet without waiting” problems and geometry problems using the Pythagorean theorem.'
  ),
  outOfScopeNote: T(
    'Nếu câu hỏi cần phương trình chứa căn phức tạp hơn (hai căn cộng, căn bậc ba, đặt ẩn phụ) hoặc phương trình trị tuyệt đối, hãy nói rõ đó là kiến thức mở rộng.',
    'If a question needs more complex radical equations (sums of two roots, cube roots, substitution) or absolute-value equations, say clearly that it is extension knowledge.'
  ),
};
