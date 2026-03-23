import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required");
}

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const server = new Server(
  {
    name: "kanban-manager",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_board",
        description: "Retrieve all Kanban columns and their associated tasks.",
        inputSchema: { type: "object", properties: {} },
      },
      {
        name: "create_column",
        description: "Create a new column on the board.",
        inputSchema: {
          type: "object",
          properties: {
            title: { type: "string" },
            order: { type: "number" },
          },
          required: ["title"],
        },
      },
      {
        name: "create_task",
        description: "Create a new task within a specific column.",
        inputSchema: {
          type: "object",
          properties: {
            title: { type: "string" },
            columnId: { type: "string" },
            priority: { type: "string", enum: ["low", "medium", "high"] },
            assignee: { type: "string" },
          },
          required: ["title", "columnId"],
        },
      },
      {
        name: "update_task",
        description: "Update task properties or move it to a different column.",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            columnId: { type: "string" },
            priority: { type: "string" },
          },
          required: ["id"],
        },
      },
      {
        name: "delete_task",
        description: "Permanently remove a task from the board.",
        inputSchema: {
          type: "object",
          properties: { id: { type: "string" } },
          required: ["id"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "get_board": {
        const board = await prisma.column.findMany({
          include: { tasks: { orderBy: { order: "asc" } } },
          orderBy: { order: "asc" },
        });
        return { content: [{ type: "text", text: JSON.stringify(board, null, 2) }] };
      }

      case "create_column": {
        const { title, order } = args as any;
        const col = await prisma.column.create({ data: { title, order: order ?? 0 } });
        return { content: [{ type: "text", text: `Created column: ${col.title}` }] };
      }

      case "create_task": {
        const { title, columnId, priority, assignee } = args as any;
        const task = await prisma.task.create({
          data: { title, columnId, priority: priority ?? "medium", assignee },
        });
        return { content: [{ type: "text", text: `Created task: ${task.title}` }] };
      }

      case "update_task": {
        const { id, ...updates } = args as any;
        const task = await prisma.task.update({ where: { id }, data: updates });
        return { content: [{ type: "text", text: `Updated task: ${task.title}` }] };
      }

      case "delete_task": {
        const { id } = args as any;
        await prisma.task.delete({ where: { id } });
        return { content: [{ type: "text", text: "Task deleted successfully." }] };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: any) {
    return {
      content: [{ type: "text", text: `Error: ${error.message}` }],
      isError: true,
    };
  }
});

async function runServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Kanban MCP Server running on stdio");
}

runServer().catch((error) => {
  console.error("Fatal error running server:", error);
  process.exit(1);
});