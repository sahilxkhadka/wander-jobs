// Puts the MCP server online. vercel.json gives it the short address /mcp.
import { answer } from "../server/mcp.js"

export { answer as GET, answer as POST, answer as DELETE, answer as OPTIONS }
