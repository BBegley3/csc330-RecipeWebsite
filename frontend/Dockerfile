FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY app.js ./
COPY public ./public
COPY views ./views
ENV NODE_ENV=production
ENV PORT=3001
USER node
EXPOSE 3001
CMD ["node", "app.js"]
