# Known limits in 0.3.0-alpha.1

- Windows x64 and a modern system SQLite are required. Blood is pre-alpha. Blood routes HTTP on one loop. Costly catalog reads have two private slots with an eight-second progress deadline. Other synchronous work, including previews, slow local sockets and database contention, can still delay requests.
- Discovery considers roots and immediate children. The watcher covers up to 16 roots. A missed notification or offline edit can require a scan. Availability checks cannot distinguish a removed folder from a disconnected or inaccessible disk.
- Inventory caps are approximately 250,000 files, 5,000 artifacts and 3,500 images per project on fresh scans. Logical sizes do not deduplicate every hard link. Legacy file sizes remain unknown until refresh. Pages render 48 entries with visibility-based thumbnail generation. Short terms, unindexed tails, unavailable FTS5 and broad filters can still scan the inventory.
- Git views show local snapshots, up to 60 pending paths, four commit hashes and 400 references on a primary repository. There is no fetch, line-level diff or proof of remote publication.
- A process name is a hint. GPU counters depend on Windows, the driver and the process lifetime. One physical AMD system was tested. Account limits, intention and verified per-agent billing remain unavailable. Model and effort require a report. A reported PID can be wrong. The timeline spans the first and latest observations with up to 32 recent marks. It cannot prove uninterrupted activity.
- An operation ID is unique within a database. Header discovery reads up to 40 status documents plus a root README and considers up to 12 lines. Reports can reflect a stale Git snapshot. Artifact associations use exact reported paths or inferred folder context. The operation filter scopes to the containing project. Approval comes from explicit data.
- Queue exclusivity applies to cooperating clients of one database. External process policy covers recent Godot and Blender samples. Operating-system isolation and preemption are outside scope. The wrapper can keep renewing a long-running job. Orphan descendants can outlive the monitored child.
- MCP inventory is passive. STDIO supports a bounded subset of JSON-RPC with no certification across all host clients. Native notifications, advanced billing and cross-machine synchronization remain outside this candidate.
- Day Shift, Night Shift and automatic appearance are available. Automated checks supplement human accessibility testing. The owner retains artistic approval. See [stability](STABILITY.md) for timed runs. An exhaustive driver matrix, controlled power loss and assistive-technology certification remain open.

## Usage

See [usage boundaries](USAGE-LIMITATIONS.md) for source compatibility, cumulative baselines, local time, estimates, privacy and tested scale.
