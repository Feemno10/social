FROM node:20-alpine

WORKDIR /app

# Install production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy app source
COPY . .

# Create a non-root user and give ownership
RUN addgroup -S app && adduser -S -G app app \
	&& chown -R app:app /app

USER app

ENV NODE_ENV=production

EXPOSE 3001

CMD ["node", "app.js"]
