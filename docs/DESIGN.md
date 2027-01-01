# Clinical Engineering

**CLINICAL** · Monitor the pulse of your development. · Written in Blood.

Day Shift is the default. Night Shift uses the same geometry, focus rules and chart scales. A third mode follows the operating system. The local app remembers preferences per origin. The demonstration resets state on reload.

## Identity under review

| Concept | Construction |
|---|---|
| [A · Wave C](brand/a.svg) | Open circular C, signal entering through the aperture. Provisional dashboard mark. |
| [B · Caliper](brand/b.svg) | A square register, inner measuring arm and independent fiducial. |
| [C · Circulation](brand/c.svg) | Two connected tracks and agent nodes. |
| [D · Wordmark](brand/wordmark.svg) | Custom uppercase strokes and a [compact terminal](brand/d.svg) for small surfaces. |
| [E · Aperture](brand/e.svg) | Three diagonal planes suggesting a scanning aperture. |

See the [light lockup](brand/day.svg), [dark lockup](brand/night.svg), [monochrome mark](brand/monochrome.svg), [Windows icon](media/clinical.ico) and [social card](media/social.png). Keep clear space equal to a quarter of the mark's width. Use the symbol alone below 120 px. Minimum symbol size is 16 px. The review board shows sizes through 512 px. Do not distort the mark or introduce protected medical emblems. The banner line family is static brand artwork, separate from telemetry. The owner alone approves artwork.

## Research and layout

[Philips Horizon Trends](https://www.usa.philips.com/healthcare/product/HCNOCTN172/horizon-trends-trend-measurement-display.html) and [GE CARESCAPE](https://www.gehealthcare.com/en/products/patient-monitoring/patient-monitors/carescape-platform) informed the use of a shared time window, adjacent values and grouped alerts. [Cardiofax](https://eu.nihonkohden.com/products/cardiology/cardiofax-c) informed channel separation and the measurement grid. [Siemens syngo.via](https://www.siemens-healthineers.com/en-us/magnetic-resonance-imaging/advanced-imaging-applications/syngo-via) and [NanoDrop instruments](https://www.thermofisher.com/nanodrop) informed the comparison workspace and precise unit labels. Clinical monitors software only.

The inspected [Blood site](https://blood-lang.org/) used OpenMono Kinky around 15.37 px with 25.35 px line height, condensed headings, a 1296 px reading measure and 160 ms transitions. We keep OpenMono for numbers, labels and evidence. Inter supports the denser navigation. Local [OpenMono](https://github.com/anomalyco/openmono) 1.002 WOFF2 files include the upstream OFL notice.

## Shared tokens

[Geometry and type](../ui/src/tokens.css) and [shift overrides](../ui/src/clinical.css) use a four-pixel step, one-pixel dividers, 4 px corners, responsive gutters and 140 ms feedback. Day Shift uses white, ice #f4f6f8, graphite #17191d, arterial #d71935, deeper red #bf1430, green #046e59 and amber #915000. Night Shift uses #090909, #131211, #e3e1dd, #ff5265 and #d1bc8c. Text and marker shapes reinforce color. Reduced motion suppresses transitions.

CPU and GPU traces use a percentage domain, RAM uses physical capacity. Other channels start at zero with headroom above the visible peak. The grid is a positional aid. Inspect points for measured units. Missing data breaks a line. Empty measurements are labeled. The one-hour timeline connects first and latest reports. Time between them is unverified.

Ctrl+K opens commands. Alt+1 through Alt+0 navigate. Slash focuses a filter. Open a row, chart or alert for context, then expand for investigation. Escape closes inspection. Alt+Left restores context. Arrow keys inspect expanded series. See the [inventory](UX-AUDIT.md) and [review instructions](TESTING.md).

## Agent inspection

The registry pairs primary values with identifiers, units and source labels. The one-hour timeline distinguishes the latest activity marker from heartbeat span. Expand a process branch with the disclosure button. The group total uses available observations once per lifetime. A session inspection preserves separate declared and observed fields. The conflicts view pairs severity with evidence and a reversible next step. Use the inspector and expand action for long labels. Day Shift and Night Shift share behavior and keyboard access. The alpha gallery keeps its own review storage key. New items start pending.
