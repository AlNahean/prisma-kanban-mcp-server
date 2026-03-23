# Kanban MCP Server

A production-ready Model Context Protocol (MCP) server for managing Kanban boards using Prisma 7 and PostgreSQL. Designed for seamless integration with AI agents in Google Antigravity.

## Features
- Full CRUD operations for Columns and Tasks.
- Relational integrity via Prisma 7 Driver Adapters.
- Standardized I/O for MCP Client compatibility.

## Prerequisites
- Node.js 20+
- PostgreSQL
- Google Antigravity IDE

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   Create a `.env` file with your database string:
   ```env
   DATABASE_URL="postgresql://user:pass@localhost:5432/kanban_db?schema=public"
   ```

3. Initialize Database:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

## Integration with Google Antigravity

1. Open Antigravity and access **Agent Settings > MCP Servers > Manage MCP Servers**.
2. Edit the configuration (`mcp_config.json`) to include:

```json
{
  "mcpServers": {
    "kanban-manager": {
      "command": "npx",
      "args": [
        "tsx",
        "E:/extra/bionformatics/prisma-mcp-server/index.ts"
      ],
      "env": {
        "DATABASE_URL": "postgresql://user:pass@localhost:5432/kanban_db?schema=public"
      }
    }
  }
}
```

3. Replace the path in `args` with the absolute path to your `index.ts`.
4. Refresh the MCP panel. The server status should display as active (green).

## Development
To run the server manually for testing:
```bash
npx tsx index.ts
```
