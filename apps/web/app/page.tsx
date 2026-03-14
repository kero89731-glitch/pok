'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from './components/Header';
import { apiBase } from '@/lib/api';

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const onUpload = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('pdf', file);

    const res = await fetch(`${apiBase}/books/upload`, { method: 'POST', body: formData });
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setMessage('تم رفع الكتاب وتحويله إلى هيكل دراسي بنجاح.');
      router.push(`/units?bookId=${data._id}`);
      return;
    }

    setMessage(data.error || 'فشل رفع الملف.');
  };

  return (
    <div>
      <Header />
      <section className="card space-y-6 text-center">
        <h1 className="text-3xl font-bold">منصة تعليمية تفاعلية للمناهج المصرية</h1>
        <p className="mx-auto max-w-2xl text-sm">
          ارفع كتاب PDF مرة واحدة، وسيتم تقسيمه تلقائيًا إلى وحدات ودروس، مع شرح مبسط وأسئلة ذكية وتصحيح فوري وتحليل أداء.
        </p>

        <div className="mx-auto flex max-w-lg flex-col items-center gap-3">
          <input ref={fileInputRef} type="file" accept="application/pdf" className="w-full border border-black p-2 text-sm" />
          <button className="btn w-full" onClick={onUpload} disabled={loading}>
            {loading ? 'جارٍ التحليل...' : 'رفع كتاب PDF'}
          </button>
          <button className="btn w-full" onClick={() => router.push('/units')}>
            ابدأ التعلم
          </button>
        </div>

        {message && <p className="text-sm">{message}</p>}
      </section>
    </div>
  );
}
