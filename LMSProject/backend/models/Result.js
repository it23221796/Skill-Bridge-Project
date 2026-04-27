const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
    userId: { type: String, default: "Guest_Student" }, // Later you can link this to your Login system
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Content' },
    quizTitle: String,
    score: Number,
    totalQuestions: Number,
    percentage: Number,
    completedAt: { type: Date, default: Date.now }
}, {
    bufferCommands: false,
});

module.exports = mongoose.model('Result', ResultSchema);
