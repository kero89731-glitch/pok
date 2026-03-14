const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'طالب مصري' },
    completedLessons: { type: Number, default: 0 },
    correctAnswers: { type: Number, default: 0 },
    totalAnswers: { type: Number, default: 0 },
    progress: { type: Number, default: 0 },
    reviewLessons: [{ type: String }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', StudentSchema);
