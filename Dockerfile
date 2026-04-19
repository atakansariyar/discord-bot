FROM node:20-alpine

WORKDIR /app

# Install dependencies first (layer caching)
COPY package*.json ./
RUN npm install --omit=dev

# Copy source
COPY . .

# Make startup script executable
RUN chmod +x start.sh

# start.sh: önce slash komutları kayıt eder, sonra botu başlatır
CMD ["sh", "start.sh"]
