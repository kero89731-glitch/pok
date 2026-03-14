const express = require('express');
const multer = require('multer');
const Book = require('../models/Book');
const Student = require('../models/Student');
const Exam = require('../models/Exam');
const { parsePdf } = require('../services/pdfService');
const { explainLesson, generateQuestions, evaluateAnswer } = require('../services/aiService');

const upload = multer();
const router = express.Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

router.post('/books/upload', upload.single('pdf'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'PDF is required' });
    const parsed = await parsePdf(req.file.buffer);
    const book = await Book.create(parsed);
    res.json(book);
  } catch (error) {
    next(error);
  }
});

router.get('/books', async (_req, res, next) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    next(error);
  }
});

router.get('/books/:id', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (error) {
    next(error);
  }
});

router.get('/books/:id/lessons/:lessonIndex', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });

    const flatLessons = book.units.flatMap((u) => u.lessons);
    const lesson = flatLessons[Number(req.params.lessonIndex)];
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

    const explanation = await explainLesson(lesson.title, lesson.content || lesson.summary);
    res.json({ lesson, explanation });
  } catch (error) {
    next(error);
  }
});

router.post('/books/:id/lessons/:lessonIndex/understood', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });

    const flatLessons = book.units.flatMap((u) => u.lessons);
    const lesson = flatLessons[Number(req.params.lessonIndex)];
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

    lesson.progress = 100;
    await book.save();

    const questions = await generateQuestions(lesson.content || lesson.summary, 7);

    const student =
      (await Student.findOne()) ||
      (await Student.create({
        completedLessons: 0,
        correctAnswers: 0,
        totalAnswers: 0,
        progress: 0,
        reviewLessons: []
      }));

    student.completedLessons += 1;
    const totalLessons = book.units.reduce((acc, unit) => acc + unit.lessons.length, 0);
    student.progress = Math.min(100, Math.round((student.completedLessons / Math.max(1, totalLessons)) * 100));
    await student.save();

    res.json({ questions });
  } catch (error) {
    next(error);
  }
});

router.post('/evaluate', async (req, res, next) => {
  try {
    const { question, expectedContent, answer } = req.body;
    const result = await evaluateAnswer(question, expectedContent, answer);

    const student = (await Student.findOne()) || (await Student.create({}));
    student.totalAnswers += 1;
    if (result.verdict.startsWith('✔')) student.correctAnswers += 1;
    if (result.verdict.startsWith('✖')) student.reviewLessons.push(question);
    await student.save();

    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post('/books/:id/exams/generate', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    const allContent = book.units.flatMap((u) => u.lessons.map((l) => l.content)).join('\n');
    const questions = await generateQuestions(allContent, 10);
    const exam = await Exam.create({ bookId: book.id, questions, durationSeconds: 300 });
    res.json(exam);
  } catch (error) {
    next(error);
  }
});


router.get('/exams/:id', async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    res.json(exam);
  } catch (error) {
    next(error);
  }
});

router.post('/exams/:id/submit', async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });

    const answers = req.body.answers || [];
    const results = await Promise.all(
      exam.questions.map(async (question, index) => {
        const evaluation = await evaluateAnswer(question, question, answers[index] || '');
        const score = evaluation.verdict.startsWith('✔') ? 1 : evaluation.verdict.startsWith('△') ? 0.5 : 0;
        return { question, answer: answers[index] || '', score, feedback: evaluation.feedback };
      })
    );

    const total = results.reduce((acc, r) => acc + r.score, 0);
    exam.score = Number(((total / exam.questions.length) * 100).toFixed(1));
    exam.performance = exam.score >= 85 ? 'ممتاز' : exam.score >= 70 ? 'جيد جدًا' : exam.score >= 50 ? 'مقبول' : 'يحتاج مراجعة';
    exam.results = results;
    exam.takenAt = new Date();
    await exam.save();

    res.json({ score: exam.score, performance: exam.performance, results });
  } catch (error) {
    next(error);
  }
});

router.get('/dashboard', async (_req, res, next) => {
  try {
    const student = (await Student.findOne()) || (await Student.create({}));
    const exams = await Exam.find().sort({ takenAt: -1 }).limit(10);
    res.json({
      progress: student.progress,
      completedLessons: student.completedLessons,
      correctAnswers: student.correctAnswers,
      totalAnswers: student.totalAnswers,
      lessonsNeedReview: student.reviewLessons.slice(-10),
      exams
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
