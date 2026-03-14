'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/app/components/Header';
import { apiFetch } from '@/lib/api';

type LessonData = {
  lesson: { title: string; content: string; summary: string };
  explanation: string;
};

export default function LessonPage() {
  const params = useParams<{ bookId: string; lessonIndex: string }>();
  const [data, setData] = useState<LessonData | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [evaluations, setEvaluations] = useState<Record<number, string>>({});
  const [flash, setFlash] = useState('');
  const [focusMode, setFocusMode] = useState(false);

  useEffect(() => {
    apiFetch<LessonData>(`/books/${params.bookId}/lessons/${params.lessonIndex}`).then(setData);
  }, [params.bookId, params.lessonIndex]);

  const explanationParagraphs = useMemo(() => data?.explanation.split('\n').filter(Boolean) || [], [data]);

  const markUnderstood = async () => {
    const res = await apiFetch<{ questions: string[] }>(`/books/${params.bookId}/lessons/${params.lessonIndex}/understood`, {
      method: 'POST'
    });
    setQuestions(res.questions);
  };

  const evaluate = async (index: number) => {
    const response = await apiFetch<{ verdict: string; feedback: string }>('/evaluate', {
      method: 'POST',
      body: JSON.stringify({
        question: questions[index],
        expectedContent: data?.lesson.content || data?.lesson.summary,
        answer: answers[index]
      })
    });
    setEvaluations((prev) => ({ ...prev, [index]: `${response.verdict} - ${response.feedback}` }));
  };

  const onType = (index: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [index]: value }));
    const char = value.slice(-1);
    if (char) {
      setFlash(char);
      setTimeout(() => setFlash(''), 1000);
    }
  };

  return (
    <div className={focusMode ? 'max-w-3xl mx-auto' : ''}>
      {!focusMode && <Header />}
      <section className="card relative space-y-4 overflow-hidden">
        {flash && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[18rem] font-bold opacity-10">{flash}</div>}
        <div className="flex justify-between">
          <h1 className="text-2xl font-bold">{data?.lesson.title || '...'}</h1>
          <button className="btn" onClick={() => setFocusMode((v) => !v)}>
            {focusMode ? 'إلغاء Focus Mode' : 'Focus Mode'}
          </button>
        </div>

        <div className="space-y-3 text-sm">
          {explanationParagraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <button className="btn" onClick={markUnderstood}>
          تم فهم الدرس
        </button>

        {!!questions.length && (
          <div className="space-y-4">
            <h2 className="font-semibold">نظام الأسئلة الذكي</h2>
            {questions.map((question, index) => (
              <div key={index} className="space-y-2 border border-black p-3">
                <p className="text-sm">{question}</p>
                <textarea
                  className="w-full border border-black p-2 text-sm"
                  rows={3}
                  value={answers[index] || ''}
                  onChange={(e) => onType(index, e.target.value)}
                />
                <button className="btn" onClick={() => evaluate(index)}>
                  تصحيح بالإذكاء الاصطناعي
                </button>
                {evaluations[index] && <p className="text-sm">{evaluations[index]}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
