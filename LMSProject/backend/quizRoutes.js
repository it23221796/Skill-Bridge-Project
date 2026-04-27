const express = require('express');
const router = express.Router();
const Content = require('./models/Content');
const Result = require('./models/Result');
const { contentStore, resultStore } = require('./dataStore');
const { isMongoAvailable } = require('./dbState');
const shouldUseMongo = () => process.env.STORAGE_MODE === 'mongo' && isMongoAvailable();

const normalizeQuiz = (quiz) => ({
    ...quiz,
    contentType: 'Quiz',
    questions: Array.isArray(quiz.questions) ? quiz.questions : [],
});

// --- ADMIN ROUTES ---

// 1. Add a new quiz
router.post('/add', async (req, res) => {
    try {
        const payload = normalizeQuiz(req.body);
        const savedQuiz = shouldUseMongo()
            ? await new Content(payload).save()
            : contentStore.create(payload);
        res.status(201).json(savedQuiz);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 2. Update existing quiz
router.put('/update/:id', async (req, res) => {
    try {
        const payload = normalizeQuiz(req.body);
        let updated;

        if (shouldUseMongo()) {
            updated = await Content.findOneAndUpdate(
                { _id: req.params.id, contentType: 'Quiz' },
                payload,
                { new: true, runValidators: true }
            );
        } else {
            const currentQuiz = contentStore.getById(req.params.id);
            if (currentQuiz && currentQuiz.contentType === 'Quiz') {
                updated = contentStore.update(req.params.id, payload);
            } else {
                updated = null;
            }
        }

        if (!updated) {
            return res.status(404).json({ message: 'Quiz not found' });
        }
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// --- USER / STUDENT ROUTES ---

// 3. Get ALL quizzes (For the student dashboard)
router.get('/all', async (req, res) => {
    try {
        const quizzes = shouldUseMongo()
            ? await Content.find({ contentType: 'Quiz' }).sort({ weekNumber: 1, createdAt: 1 })
            : contentStore.getAll().filter((item) => item.contentType === 'Quiz');
        res.json(quizzes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 4. Get quiz for a specific course (Optional)
router.get('/course/:courseId', async (req, res) => {
    try {
        const quizzes = shouldUseMongo()
            ? await Content.find({
                courseId: req.params.courseId,
                contentType: 'Quiz',
            }).sort({ weekNumber: 1, createdAt: 1 })
            : contentStore.getAll().filter((item) =>
                item.contentType === 'Quiz' && item.courseId === req.params.courseId
            );
        res.json(quizzes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 5. Save quiz results (Progress Tracking)
router.post('/save-result', async (req, res) => {
    try {
        if (shouldUseMongo()) {
            const newResult = new Result(req.body);
            await newResult.save();
        } else {
            resultStore.create(req.body);
        }
        res.status(201).json({ message: "Progress saved successfully!" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 6. Get results for a specific user (For Student Profile)
router.get('/user-results/:userId', async (req, res) => {
    try {
        const results = shouldUseMongo()
            ? await Result.find({ userId: req.params.userId })
            : resultStore.getAll().filter((item) => item.userId === req.params.userId);
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ALWAYS KEEP THIS AT THE VERY BOTTOM
module.exports = router;
