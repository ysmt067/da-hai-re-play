
# syntax=docker/dockerfile:1
FROM node:26-alpine AS build
WORKDIR /repo
RUN npm install -g pnpm@12.29.0
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm build

FROM node:26-alpine AS runtime
WORKDIR /repo
ENV NODE_ENV=production
COPY --from=build /repo /repo
EXPOSE 8080
CMD ["node", "apps/worker/dist/main.js"]
