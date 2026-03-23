# Prisma 7 Checklist for Senior Devs

1. **Config File**: Everything revolves around `prisma.config.ts`. `package.json` "prisma" blocks are deprecated.
2. **Standard I/O**: MCP servers communicate over Stdin/Stdout. Do not use `console.log` for debugging within the server logic as it corrupts the MCP protocol; use `console.error`.
3. **Binary Engines**: Prisma 7 no longer downloads query engine binaries. If the environment lacks the `pg` native driver, the client will fail.
4. **Explicit Connection Management**: Always ensure `prisma.$disconnect()` is called on process termination to avoid hanging pool connections.
