# Clinical name review

January 1, 2027 · preliminary engineering search. No package registration.

| Surface | Evidence | Decision |
|---|---|---|
| Command | No clinical, clinical.exe or clinical-mcp resolved on the reference Windows PATH. A web search cannot establish worldwide binary uniqueness. | Use an explicit executable path for MCP. Never edit global PATH automatically. |
| npm | [clinical](https://registry.npmjs.org/clinical) is an existing argument parser. The exact clinical-mcp lookup returned 404. | Do not instruct users to run npx clinical. Use a private UI package and portable Windows binary. |
| Other registries | [PyPI clinical](https://pypi.org/pypi/clinical/json), [PyPI clinical-mcp](https://pypi.org/pypi/clinical-mcp/json) and [crates.io clinical](https://crates.io/api/v1/crates/clinical) returned HTTP 404 in this check. | No reservation or claim of availability. |
| MCP | [Clinical MCP server](https://github.com/Dhruvdd/clinical-mcp-server) and related [registry entries](https://registry.modelcontextprotocol.io/v0.1/servers?search=clinical-mcp) create search ambiguity with health software. | Use clinical-mcp locally and a publisher-qualified listing if approved later. |
| GitHub | The owner renamed the existing repository to [Caayu/clinical](https://github.com/Caayu/clinical). | Use the new URL for clones, badges and documentation. |

Clinical is widely used in healthcare software. Keep developer tooling prominent. Do not use protected medical emblems or imply medical certification. This is a naming screen, not trademark clearance. Check similar marks and related goods in relevant jurisdictions using [WIPO](https://www.wipo.int/en/web/global-brand-database/index), [USPTO](https://www.uspto.gov/trademarks/search/likelihood-confusion) and [INPI](https://www.gov.br/inpi/pt-br/servicos/marcas) before a commercial launch. No exhaustive registry opinion or legal commitment has been made.

## Existing SSH checkouts

For a checkout that uses SSH and points to the previous GitHub URL, run these commands from the repository root. Linked worktrees normally share the same remote. See [existing Git checkouts](INSTALLATION.md#existing-git-checkouts) for forks, separate push URLs and validation.

```sh
git remote set-url origin git@github.com:Caayu/clinical.git
git remote -v
```

## Project description

> Local-first orchestration and monitoring for AI coding agents, development workflows, and system resources. Written in Blood.
