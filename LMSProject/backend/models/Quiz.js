const mongoose = require('mongoose');

const ContentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    weekNumber: { type: Number, required: true, min: 1, max: 4 }, // Added this
    contentType: { type: String, enum: ['Lecture', 'Quiz'], required: true }, // Added this
    durationMinutes: { 
        type: Number, 
        required: function() { return this.contentType === 'Quiz'; } // Only required for Quizzes
    },
    questions: [{
        questionText: String,
        options: [String],
        correctAnswerIndex: Number,
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Content', ContentSchema);