import { catalogResponse, handleJsonRpc } from '@/lib/agent-ready'
import config from '@/lib/agent-ready/config'

export const dynamic = 'force-dynamic'

/** GET returns the catalog so a probe or a human can read the surface. */
export function GET() {
  return Response.json(catalogResponse(config), {
    headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=300' },
  })
}

/** POST is JSON-RPC 2.0 from an MCP client. Read-only tools only. */
export async function POST(request: Request) {
  let body
  try {
    body = await request.json()
  } catch {
    return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, { status: 400 })
  }
  const out = handleJsonRpc(config, body, {
    headers: { 'mcp-protocol-version': request.headers.get('mcp-protocol-version') || '' },
  })
  return Response.json(out.length === 1 ? out[0] : out, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'content-type, mcp-protocol-version',
      'Cache-Control': 'no-store',
    },
  })
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type, mcp-protocol-version',
    },
  })
}
