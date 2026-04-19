require('dotenv').config();

const config = {
    // Bot token — Discord Developer Portal'dan alınır
    token: process.env.DISCORD_TOKEN,

    // Bot Client ID — Discord Developer Portal > General Information
    clientId: process.env.CLIENT_ID,

    // Trigger kanal ID — bu kanala girildiğinde yeni kanal oluşturulur
    // Discord'da kanala sağ tıklayıp "Kanal Kimliğini Kopyala" ile alınır
    triggerChannelId: process.env.TRIGGER_CHANNEL_ID,
};

// Validate required environment variables
const required = ['token', 'clientId', 'triggerChannelId'];
for (const key of required) {
    if (!config[key]) {
        console.error(`❌ Eksik ortam değişkeni: ${key}`);
        console.error('   .env dosyasını kontrol edin veya Render dashboard\'dan ayarlayın.');
        process.exit(1);
    }
}

module.exports = config;
