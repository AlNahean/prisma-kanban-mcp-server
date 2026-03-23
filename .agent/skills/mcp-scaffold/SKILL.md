---
name: mcp-tool-generator
description: Use this skill to add new tools or functionality to the existing Kanban MCP server. It ensures consistent error handling and type safety.
---

# MCP Tool Generator Skill

## Goal
To extend the current MCP server with new capabilities while maintaining strict adherence to the Model Context Protocol SDK and Prisma 7 patterns.

## Instructions
1. **Schema Update**: If the new tool requires database changes, update `prisma/schema.prisma` first and run `npx prisma db push`.
2. **Tool Definition**: Add the tool signature to the `ListToolsRequestSchema` handler in `index.ts`.
   - Ensure `inputSchema` strictly defines all required parameters.
   - Use descriptive names (e.g., `archive_task` instead of `remove`).
3. **Implementation**: Add the corresponding logic to the `CallToolRequestSchema` switch statement.
4. **Error Handling**: Wrap implementation in a `try-catch` block. Return a JSON object with `isError: true` if the operation fails.
5. **Serialization**: Use the project's existing serialization logic to handle BigInt or Date types returned by Prisma.

## Reference Pattern
```typescript
case "new_tool_name": {
  const { param1 } = args as { param1: string };
  const result = await prisma.model.action({ data: { param1 } });
  return { content: [{ type: "text", text: JSON.stringify(result) }] };
}
```
