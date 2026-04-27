const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dataDir = path.join(__dirname, 'data');
const contentFile = path.join(dataDir, 'content.json');
const resultsFile = path.join(dataDir, 'results.json');

const ensureFile = (filePath) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]', 'utf8');
  }
};

const readCollection = (filePath) => {
  ensureFile(filePath);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

const writeCollection = (filePath, data) => {
  ensureFile(filePath);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
};

const createId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 24);

const sortByWeekAndCreated = (items) =>
  [...items].sort((a, b) => {
    if ((a.weekNumber || 0) !== (b.weekNumber || 0)) {
      return (a.weekNumber || 0) - (b.weekNumber || 0);
    }
    return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
  });

const contentStore = {
  getAll() {
    return sortByWeekAndCreated(readCollection(contentFile));
  },
  getById(id) {
    return this.getAll().find((item) => item._id === id) || null;
  },
  create(payload) {
    const items = this.getAll();
    const created = {
      ...payload,
      _id: createId(),
      createdAt: new Date().toISOString(),
      questions: payload.questions || [],
    };
    items.push(created);
    writeCollection(contentFile, items);
    return created;
  },
  update(id, payload) {
    const items = this.getAll();
    const index = items.findIndex((item) => item._id === id);
    if (index === -1) {
      return null;
    }
    items[index] = { ...items[index], ...payload, _id: id };
    writeCollection(contentFile, items);
    return items[index];
  },
  remove(id) {
    const items = this.getAll();
    const index = items.findIndex((item) => item._id === id);
    if (index === -1) {
      return null;
    }
    const [removed] = items.splice(index, 1);
    writeCollection(contentFile, items);
    return removed;
  },
};

const resultStore = {
  getAll() {
    return readCollection(resultsFile);
  },
  create(payload) {
    const items = this.getAll();
    const created = {
      ...payload,
      _id: createId(),
      completedAt: payload.completedAt || new Date().toISOString(),
    };
    items.push(created);
    writeCollection(resultsFile, items);
    return created;
  },
};

module.exports = {
  contentStore,
  resultStore,
};
