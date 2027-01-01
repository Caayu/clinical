# Privacy defaults

Clinical stores its database, WAL, local reports and optional backups on the user's computer. The dashboard is private. Open the offline synthetic demo for presentations. Never share a private dashboard capture, database, configuration file or real test output.

| Source | Collected locally | Control |
|---|---|---|
| Workspace | Indexed project paths, Git metadata, artifact metadata and bounded operation markers | Choose roots and exclusions before scanning |
| Windows | Executable basename, parent and process identity, timestamps, system metrics and available usage | Set processGpu to 0 for process GPU opt-out. Quiet mode suspends observation |
| Agent | Only explicitly supplied registry fields, checks and checkpoints | Default MCP is read-only. Use a distinct trusted launcher for writes |
| Optional hooks | Selected lifecycle fields from bounded standard input | No automatic installation. Remove the two handlers to stop |
| Usage | [Selected usage metadata](USAGE-PRIVACY.md), provenance, reported charges and optional pricing | Disabled by default. Preview and confirm each history source |
| MCP configuration | Selected server names, executable basenames, transport and local availability | Passive inspection only |

Clinical does not read agent conversations, cookies or OAuth stores for attribution. It does not log full process arguments or use remote telemetry services. The optional hooks discard the raw envelope. A trusted agent can still put a secret in a text field. Keep declarations short and sanitized. Store the home on a private disk with appropriate access controls. Anyone with local access to the database can read the information. No application-level encryption is promised.

The browser uses IPv4 loopback with Host, Origin and custom-header checks. They limit unwanted browser requests. A local program able to supply these headers can access the API. The launch identity limits cooperative MCP writes and is not a password. An explicitly integrated AI client can send the data it receives to its own provider. Limit read access and response budgets accordingly.

Historical retention, handoff exports and cleanup are separate from collection settings. Disabling collection leaves existing rows untouched. Read [security](SECURITY.md), [telemetry](TELEMETRY.md) and [installation](INSTALLATION.md) before moving or sharing any data.
