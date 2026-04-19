const { Events } = require('discord.js');
const store = require('../store');

module.exports = {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        console.log('╔══════════════════════════════════════════════╗');
        console.log(`║  🤖 ${client.user.tag} aktif!`);
        console.log(`║  📡 ${client.guilds.cache.size} sunucuda çalışıyor`);
        console.log(`║  📦 Bellekte ${store.size} geçici kanal var`);
        console.log('╚══════════════════════════════════════════════╝');

        // Set bot status
        const { ActivityType } = require('discord.js');
        client.user.setActivity('ses kanallarını', { type: ActivityType.Watching });
    },
};
