# syntax=docker/dockerfile:1
# Build context = repository root: docker build -f services/api/Dockerfile -t delbar-api .
# Pattern mirrors this user's garajivo/backend/Dockerfile (multi-stage, pnpm workspace filter,
# non-root runtime user), adapted for a NestJS build step instead of running TS directly via tsx.
ARG NODE_IMAGE=node:22-alpine

FROM ${NODE_IMAGE} AS base
RUN apk add --no-cache libc6-compat openssl \
 && npm install -g pnpm@9.15.0
WORKDIR /app

# ---- face-match model weights (cached independently of app code) ----
FROM ${NODE_IMAGE} AS face-models
RUN apk add --no-cache curl
WORKDIR /models
RUN BASE=https://raw.githubusercontent.com/vladmandic/face-api/master/model; \
    for f in tiny_face_detector_model-weights_manifest.json tiny_face_detector_model.bin \
             face_landmark_68_model-weights_manifest.json face_landmark_68_model.bin \
             face_recognition_model-weights_manifest.json face_recognition_model.bin; do \
      curl -sL -o "$f" "$BASE/$f"; \
    done

# ---- manifests only (best layer caching) ----
FROM base AS manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared-types/package.json packages/shared-types/
COPY packages/i18n/package.json packages/i18n/
COPY services/api/package.json services/api/
COPY services/api/prisma services/api/prisma

# ---- full install (dev deps included; postinstall runs prisma generate) ----
FROM manifests AS deps
RUN pnpm install --frozen-lockfile --filter @app/api...

# ---- build (shared packages + api) ----
FROM deps AS build
COPY packages/shared-types packages/shared-types
COPY packages/i18n packages/i18n
COPY services/api services/api
RUN pnpm --filter @app/shared-types run build \
 && pnpm --filter @app/i18n run build \
 && pnpm --filter @app/api exec prisma generate \
 && pnpm --filter @app/api run build

# ---- runtime ----
# Deliberately NOT a separate prod-deps/--ignore-scripts install: that skips
# the postinstall `prisma generate` step, and re-running it here with bare
# `npx prisma` once broke the build outright (npx silently grabbed Prisma 8,
# which removed the `generate` command). Copying the already-built `build`
# stage's node_modules (pinned prisma@5.22.0, client already generated
# against it) is a bit heavier but can't drift to a different major version.
FROM ${NODE_IMAGE} AS runtime
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/services/api/node_modules ./services/api/node_modules
# pnpm gives each workspace package its own node_modules of symlinks into
# the root .pnpm store (strict isolation, no flat hoisting) — a package's
# own runtime deps (e.g. shared-types' jalaali-js) live ONLY there, so they
# must be copied explicitly; copying just dist/ silently drops them.
COPY --from=build --chown=node:node /app/packages/shared-types/node_modules ./packages/shared-types/node_modules
COPY --from=build --chown=node:node /app/packages/shared-types/dist ./packages/shared-types/dist
COPY --from=build --chown=node:node /app/packages/shared-types/package.json ./packages/shared-types/
COPY --from=build --chown=node:node /app/packages/i18n/dist ./packages/i18n/dist
COPY --from=build --chown=node:node /app/packages/i18n/package.json ./packages/i18n/
COPY --from=build --chown=node:node /app/services/api/dist ./services/api/dist
COPY --from=build --chown=node:node /app/services/api/prisma ./services/api/prisma
COPY --from=build --chown=node:node /app/services/api/package.json ./services/api/
COPY --from=face-models --chown=node:node /models ./services/api/models
USER node
WORKDIR /app/services/api
EXPOSE 4100
# migrate deploy is idempotent — safe to run on every container start rather
# than needing a separate one-shot migrate job for a single-instance deploy.
# Uses the pinned local binary, never a bare `npx prisma` (see note above).
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && node dist/main.js"]
