FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY utils.js server.js ./
COPY public ./public
EXPOSE 49240
CMD ["node", "server.js"]
