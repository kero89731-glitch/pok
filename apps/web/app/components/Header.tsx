import Link from 'next/link';

export function Header() {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-black pb-4">
      <Link href="/" className="text-xl font-bold">
        EDU EG
      </Link>
      <nav className="flex gap-2 text-sm">
        <Link href="/units" className="btn">
          الوحدات
        </Link>
        <Link href="/dashboard" className="btn">
          لوحة الطالب
        </Link>
      </nav>
    </header>
  );
}
