'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { apiFetch } from '@/lib/api';

type Lesson = { title: string; progress: number };
type Unit = { title: string; lessons: Lesson[] };
type Book = { _id: string; title: string; units: Unit[] };

export default function UnitsPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBookId, setSelectedBookId] = useState<string>('');

  useEffect(() => {
    apiFetch<Book[]>('/books').then((data) => {
      setBooks(data);
      setLoading(false);
    });
    const params = new URLSearchParams(window.location.search);
    setSelectedBookId(params.get('bookId') || '');
  }, []);

  const book = books.find((b) => b._id === selectedBookId) || books[0];

  return (
    <div>
      <Header />
      <section className="card space-y-4">
        <h1 className="text-2xl font-bold">صفحة الوحدات</h1>
        {loading && <p>جارٍ تحميل المحتوى...</p>}
        {!loading && !book && <p>لا يوجد كتاب مرفوع حتى الآن.</p>}

        {book && (
          <>
            <p className="text-sm">{book.title}</p>
            <div className="space-y-4">
              {book.units.map((unit, unitIndex) => (
                <div key={`${unit.title}-${unitIndex}`} className="border border-black p-4">
                  <h2 className="mb-3 font-semibold">{unit.title}</h2>
                  <div className="space-y-2">
                    {unit.lessons.map((lesson, lessonIndex) => {
                      const absoluteLessonIndex =
                        book.units.slice(0, unitIndex).reduce((acc, u) => acc + u.lessons.length, 0) + lessonIndex;
                      return (
                        <div key={`${lesson.title}-${lessonIndex}`} className="flex items-center justify-between border border-black p-2 text-sm">
                          <div>
                            <p>{lesson.title}</p>
                            <p>نسبة الإنجاز: {lesson.progress || 0}%</p>
                          </div>
                          <Link href={`/lesson/${book._id}/${absoluteLessonIndex}`} className="btn">
                            فتح الدرس
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <Link href={`/dashboard`} className="btn inline-block">
              لوحة التحكم
            </Link>
          </>
        )}
      </section>
    </div>
  );
}
