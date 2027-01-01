# Website validation

January 1, 2027 · CLINICAL-WEB-001 · Clinical 0.2.0-rc.1 · initial product baseline `6309ef7`. The owner has not approved any art or publication decision.

## Laboratory performance

Five runs for each of four combinations, interleaved in the same order. Each cell reports **median / worst**. Higher scores and lower timings are better.

| Route and profile | Performance | Accessibility | Best practices | SEO | LCP (ms) | CLS | TBT (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home desktop | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 | 526 / 544 | 0.0001 / 0.0001 | 0 / 0 |
| Home mobile | 100 / 99 | 100 / 100 | 100 / 100 | 100 / 100 | 1,053 / 1,054 | 0.0001 / 0.0001 | 5 / 105 |
| Demo desktop | 100 / 100 | 100 / 100 | 100 / 100 | 92 / 92 | 509 / 546 | 0.0004 / 0.0004 | 0 / 53 |
| Demo mobile | 98 / 98 | 100 / 100 | 100 / 100 | 92 / 92 | 2,280 / 2,307 | 0.0002 / 0.0002 | 5 / 41 |

Windows x64, Chrome 159.0.8154.113 headless, Lighthouse 13.9.1, Node 24.12.0, isolated Chrome profile, default storage reset, local gzip server. Simulated desktop used 40 ms RTT, 10,240 Kbps, and 1× CPU. Mobile used 150 ms RTT, 1,638.4 Kbps, and 4× CPU. The cooperative wrapper serialized each suite. External workloads were present. These are [lab scores](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring). Field LCP, CLS, and INP remain unknown. TBT measures blocking time, not INP. Product benchmarks are a separate Windows study.

Home transferred 317,717 bytes on desktop and 174,287 on mobile in the median navigation. Demo transferred 221,376 bytes on both profiles. Separate gzip totals for JavaScript and CSS were 2,601 and 6,109 bytes on the home page and 96,785 and 8,443 in the demo. Raw CSS in the self-contained demo included four font payloads. Extracting them helped first paint. Subsetting the three OpenMono faces reduced them from about 638 KB to 65 KB combined. Mobile demo LCP fell from 4,960 ms in the pilot to 2,280 ms in the final median.

The local project environment has no host-level crawler policy. The home page permits same-origin resources. The demo keeps `connect-src 'none'`. Chrome refused the Lighthouse protocol probe for the host’s robots file under this policy, lowering demo SEO. Preserve isolation. Recheck the live origin after approval.

Run the following from `website` after the [clean build and tests](README.md#local-review) with Chrome installed. The lab lockfile keeps Lighthouse tooling out of normal installs. When coordinating with the local app, use the exclusive wrapper in place of `npm run measure`.

```powershell
npm --prefix lab ci --ignore-scripts
npm run measure
npm run review
```

The wrapper equivalent is `..\clinical.exe run --exclusive benchmark -- node.exe tools/measure.mjs`. The local report reads the sanitized `review-output/lab.json`. Regenerate after a build change. CI runs browser assertions and gzip budgets independently of machine-specific timing.

## Browser and accessibility audit

- Tested the home, install, docs, and demo routes at 320 × 568, 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1366 × 768, 1440 × 900, 1920 × 1080, 2560 × 1440, and 3440 × 1440. All document widths matched. Two capture rounds informed tracking, vertical rhythm, signal labeling, and earlier Vitals visibility. The gallery includes 49 decisions and a silent interaction recording.
- Playwright 1.66.1 and axe-core 4.14.1 found zero violations across 16 initial states in Chrome. Each route was tested at 390 and 1440 px in both themes. Corrected a missing demo banner landmark and a mismatch between the illustrated signal’s text and its checkpoint link. Automated checks cover keyboard activation, focus transfer and return, command palette, dialogs, theme persistence, system preference, clipboard behavior with a test double, forced colors, reduced motion, and the no-script path.
- A theme round trip compares first-fold pixels at both widths. The exercise tests lease admission and release, uncoordinated overlap, chart selection, architecture expansion, and image comparison. The demo test opens every navigation view, records a synthetic reservation, opens an operation inspector, and compares two images.
- Additional smoke checks on installed WebKit 27.2, Firefox 162.0, and Chrome 159 opened all routes, switched shifts, and stepped through coordination at mobile width. Narrow layout checks included 640, 512, and 320 CSS pixels.
- The [WCAG 2.2](https://www.w3.org/TR/WCAG22/) target still needs human screen reader, physical touch, and OS-level zoom testing. Automated checks and visual inspection do not certify conformance.

## Privacy and release audit

- Exactly 25 files passed the static allowlist. All 62 distinct links and asset targets encountered by the route sweep were checked for in-site resolution, anchor existence, repository paths, or permitted external origins. External availability can change.
- Browser assertions reject cross-origin requests, application API calls, non-GET requests, unexpected error responses, and page errors. Only sample data from `ui/src/demo.ts` enters the interactive experience. The full dashboard loads on its own route. The public site uses no analytics, third-party fonts, backend, personal configuration, or marketing cookies.
- The product and website use a single local site appearance key. Private art feedback lives separately in the local review origin. Generated builds, gallery contents, personal decisions, and local databases stay out of Git. Only the website distribution is eligible for Pages.
- Blood 0.0.29, six Blood tests, isolated HTTP, CLI, MCP scope, transactional queue and crash checks, the running UI verifier at three desktop sizes, and the English guard passed. Windows had reserved the initial HTTP port. A free port resolved the fixture startup failure. No new Blood defect was identified and no external issue was filed.
- PR #3 changes the dashboard fixture and product measurement report independently. Revalidate after integration of either branch. Review the provisional mark, physical-device accessibility, host crawler rules, and a future Clinical release before changing the download path.
