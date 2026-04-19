/**
 * Persistence — trigger kanallarını JSON dosyasında saklar
 * DATA_DIR env var ile klasör değiştirilebilir (Fly.io volume: /data)
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const TRIGGERS_FILE = path.join(DATA_DIR, 'triggers.json');

/**
 * Trigger Map'ini diske yazar
 * @param {Map<string, Set<string>>} guildTriggers
 */
function saveTriggers(guildTriggers) {
    try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
        const obj = {};
        for (const [guildId, set] of guildTriggers.entries()) {
            obj[guildId] = [...set];
        }
        fs.writeFileSync(TRIGGERS_FILE, JSON.stringify(obj, null, 2), 'utf8');
    } catch (err) {
        console.error('⚠️ Trigger verileri kaydedilemedi:', err);
    }
}

/**
 * Diskten trigger Map'ini yükler
 * @returns {Map<string, Set<string>>}
 */
function loadTriggers() {
    try {
        const raw = fs.readFileSync(TRIGGERS_FILE, 'utf8');
        const obj = JSON.parse(raw);
        const map = new Map();
        for (const [guildId, ids] of Object.entries(obj)) {
            if (Array.isArray(ids) && ids.length > 0) {
                map.set(guildId, new Set(ids));
            }
        }
        console.log(`📂 Trigger veriler yüklendi: ${map.size} sunucu`);
        return map;
    } catch {
        // Dosya yoksa veya bozuksa boş Map döndür
        return new Map();
    }
}

module.exports = { saveTriggers, loadTriggers };
