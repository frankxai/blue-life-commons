---
id: reviewed-impact
type: mcp-connector
title: "Reviewed field measurements for Marine MCP"
status: draft
audience: [developer, researcher]
review: {science: required, ethics: required, editor: pending}
outputs:
  website_path: /impact
  github_path: content/connectors/reviewed-impact.md
  map_layer: false
contributors: [{github: frankxai}]
license: CC-BY-4.0
sources:
  - {url: "https://github.com/frankxai/marine-mcp/pull/4", title: "Marine MCP implementation and tests", accessed: "2026-12-25"}
  - {url: "https://webmachinelearning.github.io/webmcp/", title: "WebMCP draft", accessed: "2026-12-25"}
---

# Reviewed field measurements for Marine MCP

The proposed `get_reviewed_impact` tool in [Marine MCP](https://github.com/frankxai/marine-mcp/pull/4) reads the static public summary at `https://bluelifecommons.org/impact/summary.json`. Both releases must land before the production service can answer. The page also offers a browser tool of the same name on compatible clients.

Ask “Which ocean recoveries have reviewed weights? List each operator’s record and the underlying source.” Follow the artifact link for credit and method. A null value means no reviewed measurement. A failed request means the answer is unavailable. Neither permits a numeric estimate. Browser tools have no access to the draft fields.

## Sources

- [Marine MCP implementation](https://github.com/frankxai/marine-mcp/pull/4)
- [WebMCP draft](https://webmachinelearning.github.io/webmcp/)
