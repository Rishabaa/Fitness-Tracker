const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');

function getFilePath(name) {
    return path.join(dataDir, `${name}.json`);
}

function readJson(name) {
    const filePath = getFilePath(name);
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, '[]', 'utf-8');
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw || '[]');
}

function writeJson(name, data) {
    const filePath = getFilePath(name);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function generateId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

module.exports = {
    readJson,
    writeJson,
    generateId,
};


