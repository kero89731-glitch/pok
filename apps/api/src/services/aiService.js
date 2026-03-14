const { OpenAI } = require('openai');

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const arabicQuestionTypes = [
  'علل',
  'بم تفسر',
  'ماذا يحدث لو',
  'قارن بين',
  'اذكر الأسباب',
  'اختر الإجابة الصحيحة',
  'سؤال مقالي'
];

async function llmOrFallback(prompt, fallback) {
  if (!client) return fallback();
  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    });
    return completion.choices[0]?.message?.content || fallback();
  } catch {
    return fallback();
  }
}

function toParagraphs(text) {
  const raw = text.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  const chunks = [];
  for (let i = 0; i < raw.length; i += 2) chunks.push(raw.slice(i, i + 2).join(' '));
  return chunks.slice(0, 6);
}

async function explainLesson(title, content) {
  const fallback = () => {
    const paragraphs = toParagraphs(content || title).map((p) => `• ${p}`);
    return `شرح مبسط للدرس: ${title}\n${paragraphs.join('\n')}`;
  };
  const prompt = `اشرح الدرس التالي للصفوف المصرية بلغة مبسطة ومقسمة إلى فقرات قصيرة:\nالعنوان: ${title}\nالمحتوى: ${content.slice(0, 4000)}`;
  return llmOrFallback(prompt, fallback);
}

async function generateQuestions(content, count = 7) {
  const fallback = () =>
    arabicQuestionTypes.slice(0, count).map((t, i) => `${t}: سؤال رقم ${i + 1} من محتوى الدرس.`);

  const prompt = `ولّد ${count} أسئلة متنوعة من النص التالي بنمط المناهج المصرية وتشمل هذه الأنواع عند الإمكان: ${arabicQuestionTypes.join(
    '، '
  )}. النص: ${content.slice(0, 4000)}\nأعدها كسطور منفصلة.`;

  const output = await llmOrFallback(prompt, fallback);
  return String(output)
    .split('\n')
    .map((q) => q.trim())
    .filter(Boolean)
    .slice(0, count);
}

async function evaluateAnswer(question, expectedContent, answer) {
  const normalize = (s) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const ref = normalize(expectedContent);
  const ans = normalize(answer);

  if (!ans) return { verdict: '✖ خطأ', feedback: 'لم يتم إدخال إجابة.' };

  if (ref && ans.includes(ref.slice(0, Math.min(20, ref.length)))) {
    return { verdict: '✔ صحيح', feedback: 'الإجابة جيدة ومباشرة.' };
  }

  const overlap = ref
    .split(' ')
    .filter((w) => w.length > 3)
    .some((w) => ans.includes(w));

  if (overlap) return { verdict: '△ نصف صحيح', feedback: 'الإجابة مقبولة لكن تحتاج دقة أكبر.' };

  return { verdict: '✖ خطأ', feedback: 'الإجابة بعيدة عن الفكرة الأساسية.' };
}

module.exports = { explainLesson, generateQuestions, evaluateAnswer };
