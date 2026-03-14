const mongoose = require('mongoose');

const ExamResultSchema = new mongoose.Schema({
  question: String,
  answer: String,
  score: Number,
  feedback: String
});

const ExamSchema = new mongoose.Schema(
  {
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    questions: [String],
    durationSeconds: { type: Number, default: 300 },
    score: { type: Number, default: 0 },
    performance: { type: String, default: 'Pending' },
    results: [ExamResultSchema],
    takenAt: Date
  },
  { timestamps: true }
);

module.exports = mongoose.model('Exam', ExamSchema);
