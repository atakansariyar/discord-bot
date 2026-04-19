require('dotenv').config();

const config = {
    // Bot token — Discord Developer Portal'dan alınır
    token: process.env.DISCORD_TOKEN,

    // Bot Client ID — Discord Developer Portal > General Information
    clientId: process.env.CLIENT_ID,

    // Trigger kanal ID — opsiyonel, /addtrigger ile runtime'da da eklenebilir
    triggerChannelId: process.env.TRIGGER_CHANNEL_ID || null,
};

// Validate required environment variables (TRIGGER_CHANNEL_ID is optional)
const required = ['token', 'clientId'];
for (const key of required) {
    if (!config[key]) {
        console.error(`❌ Eksik ortam değişkeni: ${key}`);
        console.error('   .env dosyasını kontrol edin veya Render dashboard\'dan ayarlayın.');
        process.exit(1);
    }
}

if (!config.triggerChannelId) {
    console.warn('⚠️  TRIGGER_CHANNEL_ID ayarlanmamış. /addtrigger komutuyla runtime\'da ekleyebilirsin.');
}

module.exports = config;
