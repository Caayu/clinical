# Process attribution on Windows

Clinical matches host executables by name. Claude, Codex, Gemini and Cursor have explicit executable names. PowerShell and selected terminal executables appear as terminals. Generic Node or Python processes can host many tools. The UI groups those executables as helpers. It also groups common compilers, Godot and Blender. These groups do not establish agent identity or account ownership.

## Matching rule

1. The client declares a PID with its new session. The server obtains creation ticks with [GetProcessTimes](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-getprocesstimes).
2. The monitor keys CPU deltas and historical records by PID and creation ticks. Both must match when displaying a session's process. A process born after the previous counter sample waits for a full interval before receiving GPU data.
3. The UI follows parent IDs only when both lifetimes are known and the candidate parent predates the child. Detached or missing parents leave incomplete trees. Tree totals count each observed process once, cap traversal at 40 levels and include only available readings. Working sets can include shared pages.
4. A root link records a declaration and a lifetime match. Child relationships are observations. A parent can run unrelated jobs. Clinical never assigns all descendant work to an operation. If several sessions share one process, its process measurements cannot be divided reliably between them.

## GPU metrics

Clinical reads [PDH formatted counter arrays](https://learn.microsoft.com/en-us/windows/win32/api/pdh/nf-pdh-pdhgetformattedcounterarrayw) using English counter names. It groups GPU Engine instances by adapter LUID, physical index, engine and type for system load, sums contributions **within the same engine** and takes the busiest engine, capped at 100%. For one PID it selects the maximum individual instance and records its engine type. It does not add percentages across 3D, compute, copy or video. Drivers name engines differently. Rendering on shared hardware can surface as 3D even for compute work. See [Microsoft's explanation of engine utilization](https://devblogs.microsoft.com/directx/gpus-in-the-task-manager/).

GPU Process Memory exposes dedicated and shared usage per PID. Clinical sums valid per-adapter byte counters for each category. Shared allocations may appear in several processes. Never sum process values to reconstruct physical VRAM or assume a dedicated allocation is physically resident. [DXGI budget queries](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/nf-dxgi1_4-idxgiadapter3-queryvideomemoryinfo) describe the calling process and do not provide this fleet view. The native adapter holds up to 4,096 PID entries and 512 active hardware engines. Beyond those bounds coverage may be incomplete.

The [validation run](PERFORMANCE.md) compared separate Windows counter consumers on one AMD adapter. Discrete plus integrated combinations, multiple physical GPUs and individual copy and compute engines still need hardware coverage. The API is vendor-neutral. No agent-level GPU accuracy percentage has been established.
