# Roadmap

## 0.2 review

- Review the synthetic gallery at native sizes. Check screen readers and keyboard use with a human reviewer.
- Exercise side-by-side use and confirm recovery from a disconnected project volume.
- Check the initial catalog index build on slower disks.

## Proposed for 0.3

1. Add an indexed path search and cursor pagination. Move expensive reads off the synchronous request loop.
2. Add a durable many-to-many artifact manifest with provenance, version and approval events.
3. Evaluate opt-in hooks for verified process lifetimes and checkpoints. Preserve provider attribution for reported usage.
4. Complete English UI strings and add native assistive-technology tests. Explore platform ports as Blood and its standard library mature.

Changes to telemetry collection, publication and automatic agent setup require explicit review.
