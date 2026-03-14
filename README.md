# Egyptian Interactive Education Platform

منصة تعليمية تفاعلية كاملة (واجهة + خادم + قاعدة بيانات + ذكاء اصطناعي) موجهة لطلاب المناهج الدراسية في مصر.

## Stack
- Frontend: Next.js + React + TailwindCSS
- Backend: Node.js + Express
- Database: MongoDB (Mongoose)
- PDF Parsing: pdf-parse
- AI orchestration: OpenAI SDK + LangChain dependency (قابل للتفعيل عبر API key)

## Quick Start
```bash
npm install
cp .env.example .env
npm run dev
```

- Web: http://localhost:3000
- API: http://localhost:4000/api

## Environment
```bash
MONGODB_URI=mongodb://127.0.0.1:27017/egy-edu
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## Features
- رفع كتاب PDF وتحويله إلى وحدات ودروس تلقائيًا.
- شرح الدروس وتوليد أسئلة ذكية بأنماط امتحانية مصرية.
- تقييم الإجابات: ✔ صحيح / ✖ خطأ / △ نصف صحيح.
- تأثير كتابة تفاعلي للحروف بخلفية ضخمة لمدة ثانية.
- لوحة تحكم الطالب مع التقدم والإحصائيات.
- Focus Mode، حفظ التقدم التلقائي، تصميم رسمي Minimal بالأبيض والأسود فقط.
