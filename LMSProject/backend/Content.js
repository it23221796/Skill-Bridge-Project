const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const router = express.Router();
const Content = require('./models/Content');
const { contentStore } = require('./dataStore');
const { isMongoAvailable } = require('./dbState');

const uploadsDir = path.join(__dirname, 'uploads');
const shouldUseMongo = () => process.env.STORAGE_MODE === 'mongo' && isMongoAvailable();

const normalizeStoredItem = (item) => ({
    ...item,
    questions: Array.isArray(item.questions) ? item.questions : [],
});

const savePdfFile = ({ fileName, fileData }) => {
    if (!fileName || !fileData) {
        return null;
    }

    const matches = fileData.match(/^data:(application\/pdf);base64,(.+)$/);
    if (!matches) {
        throw new Error('Only PDF uploads are supported.');
    }

    const safeBaseName = path
        .basename(fileName, path.extname(fileName))
        .replace(/[^a-zA-Z0-9-_]/g, '-')
        .slice(0, 60) || 'document';
    const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeBaseName}.pdf`;

    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(path.join(uploadsDir, uniqueName), Buffer.from(matches[2], 'base64'));

    return {
        fileName,
        fileUrl: `/uploads/${uniqueName}`,
        mimeType: 'application/pdf',
    };
};

// 1. GET ALL CONTENT (For Student Dashboard & Admin Manage)
router.get('/all', async (req, res) => {
    try {
        const items = shouldUseMongo()
            ? await Content.find().sort({ weekNumber: 1, createdAt: 1 })
            : contentStore.getAll();
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. POST NEW CONTENT (For Admin Add Form)
router.post('/add', async (req, res) => {
    try {
        const { fileData, ...contentData } = req.body;
        const uploadedFile = savePdfFile({ fileName: contentData.fileName, fileData });
        const payload = normalizeStoredItem({
            ...contentData,
            ...(uploadedFile || {}),
        });

        const savedItem = shouldUseMongo()
            ? await new Content(payload).save()
            : contentStore.create(payload);
        res.status(201).json(savedItem);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 3. DELETE CONTENT (For Admin Manage Page)
router.delete('/:id', async (req, res) => {
    try {
        const deletedItem = shouldUseMongo()
            ? await Content.findByIdAndDelete(req.params.id)
            : contentStore.remove(req.params.id);
        if (!deletedItem) {
            return res.status(404).json({ message: 'Item not found' });
        }
        if (deletedItem.fileUrl) {
            const filePath = path.join(__dirname, deletedItem.fileUrl.replace(/^\//, ''));
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
        res.json({ message: "Item deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const currentItem = shouldUseMongo()
            ? await Content.findById(req.params.id)
            : contentStore.getById(req.params.id);
        if (!currentItem) {
            return res.status(404).json({ message: 'Item not found' });
        }

        const { fileData, ...contentData } = req.body;
        const uploadedFile = savePdfFile({ fileName: contentData.fileName, fileData });

        if (uploadedFile && currentItem.fileUrl) {
            const currentFilePath = path.join(__dirname, currentItem.fileUrl.replace(/^\//, ''));
            if (fs.existsSync(currentFilePath)) {
                fs.unlinkSync(currentFilePath);
            }
        }

        const payload = normalizeStoredItem({
            ...contentData,
            ...(uploadedFile || {}),
        });

        const updatedItem = shouldUseMongo()
            ? await Content.findByIdAndUpdate(req.params.id, payload, {
                new: true,
                runValidators: true,
            })
            : contentStore.update(req.params.id, payload);
        res.json(updatedItem);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
