#!/bin/sh
set -e

echo "🔄 Slash komutları Discord'a kayıt ediliyor..."
node src/deploy-commands.js

echo "🚀 Bot başlatılıyor..."
exec node src/index.js
