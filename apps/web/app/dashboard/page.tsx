'use client';

import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { apiFetch } from '@/lib/api';

type Dashboard = {
  progress: number;
  completedLessons: number;
  correctAnswers: number;
  totalAnswers: number;
  lessonsNeedReview: string[];
  exams: { _id: string; score: number; performance: string; takenAt: string }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);

  useEffect(() => {
    apiFetch<Dashboard>('/dashboard').then(setData);
  }, []);

  return (
    <div>
      <Header />
      <section className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-2">
          <h1 className="text-xl font-bold">لوحة تحكم الطالب</h1>
          <p>نسبة التقدم: {data?.progress || 0}%</p>
          <p>عدد الدروس المكتملة: {data?.completedLessons || 0}</p>
          <p>الإجابات الصحيحة: {data?.correctAnswers || 0} / {data?.totalAnswers || 0}</p>
        </div>
        <div className="card space-y-2">
          <h2 className="font-semibold">الدروس التي تحتاج مراجعة</h2>
          <ul className="list-disc pr-5 text-sm">
            {(data?.lessonsNeedReview || []).map((item, idx) => <li key={idx}>{item}</li>)}
          </ul>
        </div>
        <div className="card md:col-span-2 space-y-2">
          <h2 className="font-semibold">تاريخ الامتحانات</h2>
          <div className="space-y-2 text-sm">
            {(data?.exams || []).map((exam) => (
              <div key={exam._id} className="flex justify-between border border-black p-2">
                <span>{new Date(exam.takenAt).toLocaleString('ar-EG')}</span>
                <span>{exam.score}% - {exam.performance}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
