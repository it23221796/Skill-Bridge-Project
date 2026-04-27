const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true },
    options: {
      type: [String],
      validate: {
        validator: (value) => Array.isArray(value) && value.length >= 2,
        message: 'Each question must have at least two options.',
      },
    },
    correctAnswerIndex: { type: Number, required: true, min: 0 },
  },
  { _id: false, bufferCommands: false }
);

const contentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    studyYear: { type: Number, required: true, min: 1, max: 10 },
    subjectId: { type: String, required: true, trim: true },
    subjectCode: { type: String, trim: true },
    subjectTitle: { type: String, required: true, trim: true },
    weekNumber: { type: Number, required: true, min: 1, max: 4 },
    courseId: { type: String, trim: true },
    fileName: { type: String, trim: true },
    fileUrl: { type: String, trim: true },
    mimeType: { type: String, trim: true },
    contentType: {
      type: String,
      enum: ['Lecture', 'Quiz'],
      required: true,
    },
    durationMinutes: {
      type: Number,
      min: 1,
      required: function requiredDuration() {
        return this.contentType === 'Quiz';
      },
    },
    questions: {
      type: [questionSchema],
      default: [],
      validate: {
        validator: function validateQuestions(value) {
          return this.contentType !== 'Quiz' || value.length > 0;
        },
        message: 'Quiz content must include at least one question.',
      },
    },
    createdAt: { type: Date, default: Date.now },
  },
  {
    bufferCommands: false,
  }
);

module.exports = mongoose.models.Content || mongoose.model('Content', contentSchema);
