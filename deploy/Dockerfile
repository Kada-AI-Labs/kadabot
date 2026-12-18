FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates python3 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY src ./src
COPY docs ./docs
COPY third_party ./third_party
ENV NODE_ENV=production HOME=/state/home HARNESS_DATA_DIR=/state/data HARNESS_PORT=4319
USER node
CMD ["node","--import","tsx","src/cli.ts","serve","--config","/state/harness.config.json"]
