# Coordination conflicts

Open **Agents → Conflicts** or run `clinical conflicts`. Select a finding to see the evidence, affected entities, certainty, severity, current state and suggested next step. The timestamp indicates evaluation time. These are current queries, without a persistent incident log.

| Evidence | Interpretation | Response |
|---|---|---|
| Multiple live sessions declare the same indexed worktree | Potential overlapping edits | Compare assignments and pending paths |
| Distinct operations declare one output | Potential overwrite | Choose separate outputs |
| Multiple sessions declare the same resource | Potential contention | Request leases |
| Queued benchmark | Confirmed wait | Check the queue reason and keep renewing |
| Active benchmark and GPU sample of at least 70% within 30 seconds | Potential interference | Check sample age and processes |
| Active benchmark and declared render or Blender work | Potential interference | Verify the render belongs to the measurement |
| Lease owner has registered sessions but none are live | Potential abandoned work | Contact the owner or wait for TTL |
| Expired or abandoned lease, rejected collector | Confirmed event, visible for five minutes after reconciliation or rejection | Verify the active home and retry if appropriate |

Shared worktree and output findings depend on declarations. Output matching folds ASCII case and slash direction. Use absolute normalized paths. File contents, aliases and concurrent writes are unverified. A queue wait can be expected behavior. The scheduler remains authoritative.

During an exclusive benchmark the local monitor intentionally pauses regular sampling. The last pressure warning can age out. System utilization does not identify the responsible operation. The MCP conflicts tool additionally preserves the earlier Git warnings. No finding kills a process, changes a branch, deletes a file or releases someone else's reservation.
