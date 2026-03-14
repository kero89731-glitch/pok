'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/app/components/Header';
import { apiFetch } from '@/lib/api';

type Exam = { _id: string; questions: string[]; durationSeconds: number };

export default function ExamPage() {
  const { examId } = useParams<{ examId: string }>();
  const [exam, setExam] = useState<Exam | null>(null);
  const [timeLeft, setTimeLeft] = useState(300);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    apiFetch<Exam>(`/exams/${examId}` as any).catch(() => {});
  }, [examId]);

  useEffect(() => {
    if (!exam) return;
    setTimeLeft(exam.durationSeconds);
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          submitExam();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [exam, submitExam]);

  const submitExam = useCallback(async () => {
    if (result) return;
    const data = await apiFetch(`/exams/${examId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers })
    });
    setResult(data);
  }, [answers, examId, result]);

  if (!exam) return <div><Header /><section className="card">يتم تفعيل صفحة الامتحان بعد إنشاء امتحان من لوحة التحكم.</section></div>;

  return (
    <div>
      <Header />
      <section className="card space-y-4">
        <h1 className="text-2xl font-bold">امتحان الوحدة</h1>
        <p>الوقت المتبقي: {timeLeft} ثانية</p>
        {exam.questions.map((q, i) => (
          <div key={i} className="space-y-2 border border-black p-3">
            <p>{q}</p>
            <textarea className="w-full border border-black p-2" rows={2} onChange={(e) => {
              const next = [...answers];
              next[i] = e.target.value;
              setAnswers(next);
            }} />
          </div>
        ))}
        <button className="btn" onClick={submitExam}>تسليم الامتحان</button>
        {result && <p>النتيجة: {result.score}% - {result.performance}</p>}
      </section>
    </div>
  );
}
