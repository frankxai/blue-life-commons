import type { Summary } from "./impact"

type Register = (tool: object, options: { signal: AbortSignal }) => void | Promise<void>
type Host = { registerTool?: Register }
type Surface = {
  toolManager?: Host
  document?: { modelContext?: Host }
  navigator?: { modelContext?: Host }
}

export function registerImpactTools(surface: Surface, summary: Summary) {
  const controller = new AbortController()
  const draft = surface.toolManager
  const host = draft ?? surface.document?.modelContext ?? surface.navigator?.modelContext
  const cleanup = () => controller.abort()
  if (!host?.registerTool) return cleanup

  const name = "get_reviewed_impact"
  const description = "Read Blue Life project measurements with evidence links. Null means no reviewed measurement. Actions and surveys cannot establish animals saved. Credit each field operator via its record."
  const inputSchema = { type: "object", properties: {}, additionalProperties: false }
  const execute = async (args: object = {}) => {
    if (!args || typeof args !== "object" || Array.isArray(args) || Object.keys(args).length) {
      throw new TypeError("This read-only tool expects an empty object.")
    }
    return structuredClone(summary)
  }

  // The community draft and Chromium preview use different tool descriptors.
  const tool = draft ? {
    name,
    naturalLanguageProperties: {
      description, inputSchema,
      outputSchema: {
        type: "object", required: ["schemaVersion", "ledger", "outcomes"],
        properties: {
          schemaVersion: { type: "integer", const: 1 }, ledger: { type: "string" },
          outcomes: { type: "array", items: { type: "object" } },
        },
      },
      annotations: { effectHint: "none", outputTrustHint: "untrusted" },
    },
    execute,
  } : {
    name, description, inputSchema,
    execute: async (args: object) => ({
      content: [{ type: "text", text: JSON.stringify(await execute(args)) }],
    }),
    annotations: { readOnlyHint: true },
  }
  try {
    Promise.resolve(host.registerTool(tool, { signal: controller.signal })).catch(cleanup)
  } catch {
    cleanup()
  }
  return cleanup
}
