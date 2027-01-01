# Privacy and trust boundaries

Clinical assumes one trusted Windows operator. The local SQLite database, reports, backups, command arguments, clipboard and browser profile may contain private information. The database has no application-level encryption. Never publish real screen captures, report exports, private paths or credentials. Sharing the public code grants no access to local data.

The server binds exclusively to 127.0.0.1. GET serves known UI assets and version checks. Data routes require POST, exact Host and Origin, X-Clinical or the legacy header and a JSON body up to 16 KiB. CSP limits scripts, objects, frames, media and images. There is no cross-origin grant. These are browser protections. Local processes can construct the same headers. Do not expose the server through a proxy.

Git uses no optional locks, no lazy fetching, disabled hooks and fsmonitor. Repositories with detected local filters skip status. The monitor never captures process arguments or conversations. MCP configuration readers extract names and executable availability without saving tokens, arguments, URLs, environment blocks or authorization headers. No discovered server runs automatically. MCP starts in read-only mode. Its write capability has a fixed local identity. No arbitrary execution tool is exposed.

Scope checks require recognized indexed paths and reject reparse points. Traversal skips common secret names, generated content and Git objects. Text reads require a local single-link file up to 512 KiB. The preview renders up to 16,000 characters of Markdown or text without interpreting markup. PNG, JPG, WebP, MP4 and WebM previews require less than 4 MiB. Programs and HTML remain inert. Folder access requires a click. This is not a sandbox for hostile repositories. Changes between validation and file access and inherited Git configuration remain risks.

The offline demo has no connection capability. The local gallery stores feedback in browser storage if available and supports manual JSON export. Local feedback can contain sensitive text. Review before sharing. Follow upstream private disclosure policies for security reports.
