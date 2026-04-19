/**
 * In-Memory Store
 * Geçici kanal verilerini bellekte tutar.
 */

// Map<voiceChannelId, TempChannelData>
const tempChannels = new Map();

// Map<guildId, triggerChannelId>
const guildTriggers = new Map();

/**
 * @typedef {Object} TempChannelData
 * @property {string} voiceChannelId
 * @property {string} configChannelId
 * @property {string} guildId
 * @property {string} ownerId
 * @property {string} channelName
 * @property {number} userLimit
 * @property {boolean} isLocked
 * @property {boolean} isHidden
 */

module.exports = {
    /**
     * Add a new temp channel to the store
     */
    add(voiceChannelId, configChannelId, guildId, ownerId, channelName) {
        tempChannels.set(voiceChannelId, {
            voiceChannelId,
            configChannelId,
            guildId,
            ownerId,
            channelName,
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
     * Get the underlying map (for debugging)
     */
    get size() {
        return tempChannels.size;
    },

    // ─── Guild Trigger Channel ────────────────────────────────────────────────

    /**
     * Set trigger channel for a guild
     */
    setTrigger(guildId, channelId) {
        guildTriggers.set(guildId, channelId);
    },

    /**
     * Get trigger channel for a guild
     */
    getTrigger(guildId) {
        return guildTriggers.get(guildId) || null;
    },
};
