---
name: prisma7-troubleshooter
description: Use this skill when encountering Prisma 7 specific errors like P1012, missing Driver Adapters, or configuration issues.
---

# Prisma 7 Troubleshooting Skill

## Goal
To resolve infrastructure errors caused by the removal of the Rust-based query engine and the migration to the new configuration system in Prisma 7.

## Common Issues & Resolutions

### 1. Error P1012 (Datasource URL)
- **Problem**: `url = env("DATABASE_URL")` found in `schema.prisma`.
- **Fix**: Remove the `url` line from `schema.prisma`. Ensure it is defined in `prisma.config.ts`.

### 2. Initialization Error (Missing Adapter)
- **Problem**: `PrismaClient` invoked without an adapter.
- **Fix**: Verify `index.ts` uses `PrismaPg` from `@prisma/adapter-pg`.
- **Verification**:
  ```typescript
  import { PrismaPg } from "@prisma/adapter-pg";
  import pg from "pg";
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });
  ```

### 3. Seed Failures
- **Problem**: `No seed command configured`.
- **Fix**: Check `prisma.config.ts`. The seed command must be under the `migrations` key, not in `package.json`.

## Instructions for Agent
1. When a Prisma error occurs, read `prisma.config.ts` and `index.ts` to verify the initialization sequence.
2. Ensure the `pg` and `@prisma/adapter-pg` dependencies are present in `package.json`.
3. If `npx prisma generate` fails, check if `previewFeatures = ["driverAdapters"]` is present in the `generator` block of the schema.
