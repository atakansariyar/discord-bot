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
            // Trigger kanalını store'dan al, yoksa env var'dan fallback
            const triggerChannelId =
                store.getTrigger(newState.guild.id) || config.triggerChannelId;

            if (triggerChannelId && newState.channelId === triggerChannelId) {
                // Check if user already has a temp channel
                const existing = store.getByOwner(member.id, newState.guild.id);
                if (existing) {
                    // Move user to their existing channel instead
                    const existingChannel = newState.guild.channels.cache.get(existing.voiceChannelId);
                    if (existingChannel) {
                        await member.voice.setChannel(existingChannel).catch(() => {});
                        return;
                    } else {
                        // Channel was deleted externally, clean up store
                        store.delete(existing.voiceChannelId);
                    }
                }

                try {
                    await channelManager.createTempChannel(member, newState.channel);
                } catch (error) {
                    console.error('❌ Geçici kanal oluşturulamadı:', error);
                    // Try to disconnect user from trigger channel so they don't get stuck
                    await member.voice.disconnect().catch(() => {});
                }
            }
        }

        // ─── User left a channel ─────────────────────────────────────────
        if (oldState.channelId && oldState.channelId !== newState.channelId) {
            const tempChannel = store.get(oldState.channelId);

            if (tempChannel) {
                const voiceChannel = oldState.guild.channels.cache.get(oldState.channelId);

                if (voiceChannel && voiceChannel.members.size === 0) {
                    try {
                        await channelManager.deleteTempChannel(oldState.guild, tempChannel);
                    } catch (error) {
                        console.error('❌ Geçici kanal silinemedi:', error);
                    }
                }
            }
        }
    },
};
