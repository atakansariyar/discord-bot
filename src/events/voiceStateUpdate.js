const { Events } = require('discord.js');
const config = require('../config');
const store = require('../store');
const channelManager = require('../handlers/channelManager');

module.exports = {
    name: Events.VoiceStateUpdate,
    async execute(oldState, newState) {
        const member = newState.member || oldState.member;
        if (!member || member.user.bot) return;

        // ─── User joined a channel ───────────────────────────────────────
        if (newState.channelId && newState.channelId !== oldState.channelId) {
            // Tüm trigger kanallarını al (store + env var fallback)
            const triggers = new Set(store.getTriggers(newState.guild.id));
            if (config.triggerChannelId) triggers.add(config.triggerChannelId);

            if (triggers.has(newState.channelId)) {
                // Check if user already has a temp channel
                const existing = store.getByOwner(member.id, newState.guild.id);
                if (existing) {
                    const existingChannel = newState.guild.channels.cache.get(existing.voiceChannelId);
                    if (existingChannel) {
                        await member.voice.setChannel(existingChannel).catch(() => {});
                        return;
                    } else {
                        store.delete(existing.voiceChannelId);
                    }
                }

                try {
                    await channelManager.createTempChannel(member, newState.channel);
                } catch (error) {
                    console.error('❌ Geçici kanal oluşturulamadı:', error);
                    await member.voice.disconnect().catch(() => {});
                }
            }
        }

        // ─── User left a channel ─────────────────────────────────────────
        if (oldState.channelId && oldState.channelId !== newState.channelId) {
            // Trigger kanallarından herhangi birini asla silme — kesin güvence
            const triggers = new Set(store.getTriggers(oldState.guild.id));
            if (config.triggerChannelId) triggers.add(config.triggerChannelId);
            if (triggers.has(oldState.channelId)) return;

            const tempChannel = store.get(oldState.channelId);
            if (!tempChannel) return;

            const voiceChannel = oldState.guild.channels.cache.get(oldState.channelId);
            if (voiceChannel && voiceChannel.members.size === 0) {
                try {
                    await channelManager.deleteTempChannel(oldState.guild, tempChannel);
                } catch (error) {
                    console.error('❌ Geçici kanal silinemedi:', error);
                }
            }
        }
    },
};
