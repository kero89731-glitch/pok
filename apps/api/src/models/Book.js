const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema({
  title: String,
  content: String,
  summary: String,
  progress: { type: Number, default: 0 },
  needsReview: { type: Boolean, default: false }
});

const UnitSchema = new mongoose.Schema({
  title: String,
  lessons: [LessonSchema]
});

const BookSchema = new mongoose.Schema(
  {
    title: String,
    units: [UnitSchema],
    sourceText: String
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', BookSchema);
