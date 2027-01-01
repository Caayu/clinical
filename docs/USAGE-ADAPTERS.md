# Provider capability matrix

Review date 2027-01-01. Windows x64 is the tested ingestion platform. A CLI build number describes a local observation, not an upstream format guarantee. **Preview** means selected metadata was read locally without importing private history. **Fixture** means only the listed export shape was tested. **Research** means no direct collector. The file formats can change independently of the public APIs. No official partnership or cloud API access is implied.

| Client / provider | Version and evidence | Source and automatic fields | Historical and live requirements | Quality, limits and privacy |
|---|---|---|---|---|
| [Claude Code](https://code.claude.com/docs/en/monitoring-usage) / Anthropic | 2.1.358, preview + fixture | `claude` assistant JSONL, request or message ID, model, session, agent, directory, branch, cache reads and writes, output, compaction | Retained files, named profiles or explicit path, optional watch | Excluded input and cache tiers when present. Multiple blocks can reuse one ID. Local session files are sensitive. Official telemetry is a separate channel |
| [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/cost-tracking) / Anthropic | Research, Messages fixture only | Explicit SDK callback to generic v1 or `anthropic` Messages export | User instrumentation, one completed observation per request with a timestamp | Preserve unique message IDs across blocks. Do not also ingest session rollups or label SDK estimates as charges |
| [Codex CLI](https://developers.openai.com/codex/app-server/) / OpenAI | 0.180.0, preview + fixture | `codex` rollout session metadata, turn model, effort, cwd, parent session, token_count totals, context and compaction markers | Local active and archived files, optional watch | Thread high-water deltas, not an API request log. Baseline, fork and reset uncertainty remain |
| [Codex desktop](https://developers.openai.com/codex/app/) / OpenAI | 26.1218.14179.0 installed, research | No separate desktop collector | Only compatible shared rollouts or explicit export | Cannot prove a desktop origin from a shared file. No private application state access |
| [Codex App Server](https://developers.openai.com/codex/app-server/) / OpenAI | CLI 0.180.0 generated notification schema | ThreadTokenUsageUpdatedNotification includes thread, turn and total/last usage | Client must forward an ordered thread stream via generic or MCP | No live listener or guaranteed historical replay. Use total or last, never both |
| [Gemini CLI](https://geminicli.com/docs/cli/telemetry/) / Google | 0.23.0 installed code, preview + fixture | `gemini` session JSON, message ID, model, input, cached, candidates, thoughts, tool and native total | Retained local chat files, replay on change | Rewritten arrays may be incomplete. No project inversion from a directory hash |
| [Gemini API](https://ai.google.dev/api/generate-content) / Google | GenerateContent fixture | `gemini-api` responseId, createTime, modelVersion, usageMetadata | Final response export, supply timestamp if missing | Prompt includes cache. Use reported total. Thought and tool details may be absent |
| [Cursor](https://cursor.com/docs/account/teams/analytics-api) | Research | No direct adapter | Authorized analytics export needs a separate mapping | Team aggregates may overlap client events. No admin keys requested |
| [Antigravity](https://antigravity.google/docs/plans/) | Research | No validated local token contract | Only user-instrumented metadata | Plan limits are insufficient for request accounting |
| [OpenCode](https://opencode.ai/docs/cli/commands/) | Research | No direct parser for native exports | Explicit mapping to generic v1 required | Never feed raw conversations to generic ingestion |
| [OpenRouter](https://openrouter.ai/docs/cookbook/administration/usage-accounting) | Chat fixture | `openrouter` completion ID, created, model and usage | Explicit final JSONL export | Excludes automatic enrichment and charges. Verify provider billing terms separately |
| [Ollama](https://docs.ollama.com/api/generate) | Generate fixture | `ollama` done, created_at, prompt_eval_count, eval_count | Export final objects with a caller-supplied stable event ID | Local evaluation counts only. No guessed price |
| [LM Studio](https://lmstudio.ai/docs/developer/openai-compat) | Chat fixture | `lmstudio` OpenAI-compatible usage | Final JSONL records with IDs | Missing usage stays unavailable. No local server probing |
| [OpenAI-compatible](https://developers.openai.com/api/reference/resources/responses/methods/create) | Chat and Responses shapes | `openai` prompt/input, completion/output, cached, reasoning, total | Stable IDs and timestamps in export | Inclusive input, reasoning within output for this contract. Use generic for different semantics or provider aliases |
| [Anthropic-compatible](https://platform.claude.com/docs/en/about-claude/pricing) | Messages fixture | `anthropic` uncached input, creation, read and output | Stable request or message ID and timestamp | Missing cache categories prevent full normalization |
| [OpenTelemetry GenAI](https://opentelemetry.io/docs/specs/semconv/registry/attributes/gen-ai/) | Flattened fixture | `otel` spanId, timestamp, attributes with gen_ai.provider.name, response.id, response.model and usage.* | Export flat JSONL objects from trusted instrumentation | No OTLP listener. Omit prompt attributes. Conventions evolve. Use matching provider and request namespaces |

All export adapters require `--path`. The same reader supports preview, explicit import and opt-in incremental watch. Dynamic client build detection is not implemented. Version 1 identifies supported shapes, counts malformed, ignored and incomplete input, reports status via `usage health` and resumes from transactional cursors. Unsupported clients do not silently become supported through generic ingestion.

## Extend without modifying accounting

Use [the optional client helper](../examples/usage-client.mjs) inside a trusted existing client or emit the same metadata directly. Serialize writes per file. A final compatible request looks like this.

```js
import { recordUsage } from './examples/usage-client.mjs'
await recordUsage('atlas.usage.jsonl', {
  event: 'demo-1', request: 'req-1', provider: 'Example', session: 'studio-1',
  project: 'Atlas', operation: 'ATLAS-021', model: 'Sample',
  timestamp: '2027-01-01T12:00:00Z', semantics: 'inclusive',
  input: 4500, read: 3000, output: 700, reasoning: 200
})
```

Use `clinical usage import --adapter generic --path atlas.usage.jsonl --preview`. Direct `usage ingest event.json` accepts a single JSON object with an explicit source and adapter. Use strings for MCP numbers. The field allowlist and validation live in `src/accounting.blood`. For a new built-in shape, add an isolated projection in `src/adapters.blood`, declare discovery and selection in `src/history.blood` and exercise duplicates, unsupported versions, partial writes, rotation, privacy canaries and recovery. Preserve semantics across revisions or use a new adapter version and explicit reconciliation.

## Related projects

[ccusage](https://github.com/ccusage/ccusage) uses local log readers and per-client reports. Its [issue tracker](https://github.com/ccusage/ccusage/issues/876) illustrates why repeated usage records deserve regression tests. [Tokscale](https://github.com/junhoyeo/tokscale) combines a Rust parsing core and multiple client formats with optional sharing. Both repositories identify MIT licensing at review. Clinical uses its own Blood projections, shared identities and SQLite evidence. No code, upload, price fetch or external parser dependency was adopted.
