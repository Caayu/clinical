# Clinical Engineering on the web

The owner retains all art decisions. The provisional Wave C from [the product system](../docs/DESIGN.md) remains the navigation mark and favicon. The red curve is an illustration with a link to an example checkpoint. The separate CPU graph uses the synthetic fixture’s actual five-second samples.

## Proposals

Compared at 1440 × 900 and 390 × 844 before selecting a working direction. All three local routes remain in the review gallery.

| Direction | What stands out | Clarity and limits | Build cost |
| --- | --- | --- | --- |
| A · Clinical Precision | A large wordmark faces a family of 52 displaced vector strokes. Red carries the eye from the operation marker to the example. | The two-line promise and product category read together. The original tight tracking and smaller preview made desktop Vitals harder to read. | Medium. Custom geometry and separate mobile composition. |
| B · Blood Lineage | Condensed OpenMono fills a dark opening. A recovery command is the illustration. | Strong language identity and terminal context. The command and large name delay the dashboard and crowd smaller screens. | Low. Text and local type. |
| C · The Living Dashboard | A compact header introduces a nearly full-width workspace and a sample inspector below. | Fastest access to product detail on desktop. Mobile requires a separate Vitals crop. Less identifiable without the signature signal. | Medium. Browser captures and synthetic state checks. |

The recommendation uses A with the earlier product reveal from C and a dark engineering section from B. The second pass opened the wordmark tracking from −0.079em to −0.052em, tightened desktop vertical spacing, enlarged the graph annotations on narrow screens, and turned the illustrated signal into a checkpoint link. The site keeps a natural scroll. The first appearance and trace reveal use finite CSS animations. IntersectionObserver limits the latter to the viewport. Reduced motion removes both. CSS and native events covered the interaction needs without adding a motion runtime.

## System

| Role | Day Shift | Night Shift |
| --- | --- | --- |
| Paper / layer | #FFFFFF / #F4F6F8 | #090909 / #131211 |
| Type / secondary | #17191D / #505965 | #E3E1DD / #B6B1A9 |
| Signature / interaction | #D71935 / #BF1430 | #FF5265 / #FF6575 |
| Granted / waiting | #046E59 / #915000 | #80CEAB / #D1BC8C |

The [app tokens](../ui/src/tokens.css) and [shift overrides](../ui/src/clinical.css) supply the palette, small radii, tabular figures, and short feedback timing. The site caps the reading grid at 1960 px. Inter carries editorial headlines and prose. OpenMono Kinky sets evidence, commands, and units. The condensed face identifies instrumentation and the engineering chapter. Licensed WOFF2 files are local. The build reduces OpenMono to Latin and technical symbols with HarfBuzz via subset-font and preserves license metadata and both OFL notices. Every state includes text or a control state. Color alone never decides the exercise.

## Research and tools

The [Anthropic frontend design guide](https://github.com/anthropics/skills/tree/main/skills/frontend-design) informed the subject-specific opening and three-pass comparison. The [Vercel skill](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) and [interface guidelines](https://vercel.com/design/guidelines) informed focus, hit areas, numeric alignment, input behavior, and motion. The [Playwright visual comparison](https://playwright.dev/docs/test-snapshots) and [accessibility](https://playwright.dev/docs/accessibility-testing) guides informed isolated screenshots and axe checks. Existing CLI and repository tooling were sufficient. No browser extensions were installed.

| Reference | Observed technique and application |
| --- | --- |
| [Blood](https://blood-lang.org/) | Chrome inspection at 1440 px measured a 1296 px main area, OpenMono Kinky at 15.44/25.48 px, condensed headings near 20/25 px, and 160 ms feedback. Switching the terminal tab, viewing the benchmark rows and code-linked illustration, then inspecting the 390 px layout informed the command rows, lookup table, and selectable architecture. |
| [Linear](https://linear.app/) | Large product surfaces and disciplined negative space informed the full-width Vitals view. |
| [Raycast](https://www.raycast.com/) | Short, directly operable examples informed the queue exercise and keyboard entry. |
| [Vercel](https://vercel.com/) | Restrained dividers and explicit documentation paths informed the navigation. |
| [Resend](https://resend.com/) | A direct developer description and quick code access informed the copyable commands. |
| [Stripe](https://stripe.com/) | Sequential explanation of system behavior informed queue state changes. |
| [Warp](https://www.warp.dev/) | Terminal workflows informed the contextual handoff. |
| [Zed](https://zed.dev/) | Code with source paths informed the live excerpts. |
| [Bun](https://bun.sh/) | Version context near installation informed the candidate label. |
| [Rust](https://rust-lang.org/) | Separate learning, tooling, and community paths informed the documentation index. |
| [Apple Developer](https://developer.apple.com/) | Distinct chapter scales informed the change of pace at the engineering section. |

[Philips Horizon Trends](https://www.usa.philips.com/healthcare/product/HCNOCTN172/horizont-trends) and [GE CARESCAPE](https://www.gehealthcare.com/en/products/patient-monitoring/patient-monitors/carescape-platform) informed adjacent values and separate channels. [Tektronix](https://www.tek.com/en/documents/primer/setting-and-using-oscilloscope) informed the measurement grid. [NanoDrop](https://www.thermofisher.com/TFS-Assets/MSD/manuals/nanodrop-qc-user-guide-EN.pdf) informed the companion data table. [Grafana](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-tooltips/) informed the shared time cursor. The subject is software activity. All measurements and units on this site describe computers or explicitly simulated work.
