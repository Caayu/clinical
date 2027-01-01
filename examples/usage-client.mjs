// Optional instrumentation for Node.js clients. This appends metadata only.
// The caller must supply a stable provider ID and an explicit local export file.
import { appendFile } from 'node:fs/promises'
const names = new Set(('event request timestamp timezone provider profile account client ' +
  'model modelVersion effort agent parentAgent session parentSession conversation turn ' +
  'workspace family project repo worktree branch operation task outcome kind scope epoch ' +
  'sequence baseline semantics input output read write shortWrite longWrite reasoning tool ' +
  'native total actual currency latencyMs context contextLimit phase retry').split(' '))

export async function recordUsage(path, report) {
  if (!path.endsWith('.usage.jsonl')) throw Error('Select a private .usage.jsonl export')
  if (!(report.request || report.event) || !report.timestamp || !report.provider)
    throw Error('Stable ID, timestamp and provider required')
  const event = {source:'SDK', adapter:'generic/1', quality:'Declared'}
  for (const [key, value] of Object.entries(report)) {
    if (!names.has(key)) throw Error('Unexpected usage field')
    if (value == null) continue
    if (typeof value !== 'string' && !(typeof value === 'number' && Number.isFinite(value)))
      throw Error('Expected scalar metadata')
    if (String(value).length > 1024) throw Error('Label too long')
    event[key] = value
  }
  const line = JSON.stringify(event)
  if (Buffer.byteLength(line) > 16384) throw Error('Report too long')
  await appendFile(path, line + '\n', { encoding:'utf8', mode:0o600 })
}
