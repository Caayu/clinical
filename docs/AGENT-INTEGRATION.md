# Optional client integration

Start with the [read-only MCP configuration](MCP.md). Pick the same executable and home for every participant in a queue. A review database is independent of production. No installation modifies another client.

## Trusted STDIO clients

For Codex, copy the entry from [codex.toml](../examples/codex.toml) into the chosen configuration. For Claude Code or Gemini CLI, merge [the JSON entry](../examples/claude-gemini.json). Preserve existing entries. To opt into declarations, change the argument list to `["mcp","--agent","studio-1"]`. Choose a unique label for each independent scope. Restart the client and check the advertised tools. Remove just that entry to uninstall.

Use [Codex MCP](https://developers.openai.com/codex/mcp/) and [Claude Code MCP](https://code.claude.com/docs/en/mcp) for host-specific trust settings. An agent can read the [operation skill](../skills/clinical-operation/SKILL.md) without installing it globally.

### Minimal flow

Send the tool name and arguments as separate MCP fields. All values below are strings. Set an indexed project and an existing operation ID only when known.

| Tool | Example arguments |
|---|---|
| clinical_start_session | `{"provider":"Codex","client":"codex","session":"demo-az-7","task":"Check frame pacing"}` |
| clinical_update_activity | `{"session":"demo-az-7","state":"waiting","milestone":"Capture ready","next":"Review frame times","event":"capture-1"}` |
| clinical_heartbeat | `{"session":"demo-az-7"}` |
| clinical_get_session | `{"session":"demo-az-7","budget":"12000"}` |
| clinical_complete_session | `{"session":"demo-az-7","event":"end-1"}` |

Use `clinical_link_operation` with `session`, `project` and `operation` after creating the checkpoint. The provider and client labels must agree with the launch registration. A heartbeat every 30 to 60 seconds fits the default timeout. A lease heartbeat uses `id` separately. The CLI equivalent accepts an action without its prefix and a local JSON path, for example `clinical session start_session .\examples\session.json`.

## Local command hooks

The [Codex hook guide](https://developers.openai.com/codex/hooks/) and [Claude Code hook reference](https://code.claude.com/docs/en/hooks) describe synchronous command handlers. Review the [optional example](../examples/hooks.json). Use a trusted, absolute path. The example uses a path without spaces. Quote the executable according to the host shell if needed.

- Codex can load hooks.json from its configuration directory or a trusted project. Use the example as written after replacing the path and identity.
- Claude Code can merge the hooks object into its selected settings.json. In **both** command entries replace `hook codex studio-1` with `hook claude studio-2`. Different configuration directories should use different identities.
- Use matching MCP launch IDs if both integrations manage the same session. Set the same CLINICAL_HOME in both launch environments. Review the host's trust prompts yourself. To undo, remove the two handlers and reload the client.

The helper accepts only SessionStart and SessionEnd on standard input, up to 16 KiB. It maps the session ID, exact indexed cwd and optional model. It never opens a transcript. End records disconnected so a resumed conversation can reconnect. Crashes can skip hooks. A start hook alone cannot maintain presence, verify a process, link work or measure usage. A remote host without local command hooks needs explicit reporting. No Claude or Codex profile was installed or authenticated in validation.

## Protocol validation

From a source checkout with Node 24 and the compiled executable, run the optional independent SDK client in an ignored folder.

```powershell
npm.cmd install --prefix .local/client --ignore-scripts --no-audit --no-fund @modelcontextprotocol/sdk@1.32.3
node tests/sdk.mjs
node tests/registry.mjs
```

The SDK negotiates STDIO and executes a full session lifecycle. The registry suite submits hook envelopes, malformed payloads and concurrent requests. Vendor UI permissions and subscription data remain outside these tests.
