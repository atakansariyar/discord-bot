/**
 * In-Memory Store
 * Geçici kanal verilerini bellekte tutar.
 */

const persistence = require('./persistence');

// Map<voiceChannelId, TempChannelData>
const tempChannels = new Map();

// Map<guildId, Set<channelId>> — diskten yüklenir
const guildTriggers = persistence.loadTriggers();

/**
 * @typedef {Object} TempChannelData
 * @property {string} voiceChannelId
 * @property {string} configChannelId
 * @property {string} guildId
 * @property {string} ownerId
 * @property {string} channelName
 * @property {string} triggerChannelId  — hangi trigger kanalından oluşturuldu
 * @property {number} userLimit
 * @property {boolean} isLocked
 * @property {boolean} isHidden
 */

module.exports = {
    /**
     * Add a new temp channel to the store
     */
    add(voiceChannelId, configChannelId, guildId, ownerId, channelName, triggerChannelId) {
        tempChannels.set(voiceChannelId, {
            voiceChannelId,
            configChannelId,
            guildId,
            ownerId,
            channelName,
            triggerChannelId: triggerChannelId || null,
            userLimit: 0,
            isLocked: false,
            isHidden: false,
        });
    },

    /**
     * Get temp channel data by voice channel ID
     */
    get(voiceChannelId) {
        return tempChannels.get(voiceChannelId);
    },

    /**
     * Get temp channel data by config channel ID
     */
    getByConfig(configChannelId) {
        for (const data of tempChannels.values()) {
            if (data.configChannelId === configChannelId) return data;
        }
        return null;
    },

    /**
     * Get temp channel data by owner and guild
     */
    getByOwner(ownerId, guildId) {
        for (const data of tempChannels.values()) {
            if (data.ownerId === ownerId && data.guildId === guildId) return data;
        }
        return null;
    },

    /**
     * Update temp channel data
     */
    update(voiceChannelId, updates) {
        const data = tempChannels.get(voiceChannelId);
        if (data) {
            Object.assign(data, updates);
        }
    },

    /**
     * Delete a temp channel from the store
     */
    delete(voiceChannelId) {
        tempChannels.delete(voiceChannelId);
    },

    /**
     * Get all temp channels for a guild
     */
    getAll(guildId) {
        const result = [];
        for (const data of tempChannels.values()) {
            if (data.guildId === guildId) result.push(data);
        }
        return result;
    },

    /**
     * Count active temp channels created from a specific trigger
     */
    countByTrigger(guildId, triggerChannelId) {
        let count = 0;
        for (const data of tempChannels.values()) {
            if (data.guildId === guildId && data.triggerChannelId === triggerChannelId) count++;
        }
        return count;
    },

    /**
     * Get the underlying map (for debugging)
     */
    get size() {
        return tempChannels.size;
    },

    // ─── Guild Trigger Channels ───────────────────────────────────────────────

    /**
     * Add a trigger channel for a guild (supports multiple triggers)
     */
    addTrigger(guildId, channelId) {
        if (!guildTriggers.has(guildId)) {
            guildTriggers.set(guildId, new Set());
        }
        guildTriggers.get(guildId).add(channelId);
        persistence.saveTriggers(guildTriggers);
    },

    /**
     * Remove a trigger channel for a guild
     */
    removeTrigger(guildId, channelId) {
        const set = guildTriggers.get(guildId);
        if (set) set.delete(channelId);
        persistence.saveTriggers(guildTriggers);
    },

    /**
     * Get all trigger channel IDs for a guild as an array
     */
    getTriggers(guildId) {
        const set = guildTriggers.get(guildId);
        return set ? [...set] : [];
    },

    /**
     * Check if a channel is a trigger for a guild
     */
    isTrigger(guildId, channelId) {
        const set = guildTriggers.get(guildId);
        return set ? set.has(channelId) : false;
    },
};
