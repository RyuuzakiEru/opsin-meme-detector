FROM node:22-alpine as base

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

FROM base as production

COPY --from=base /app/dist /app/dist

CMD ["node", "dist/cli.js"]

