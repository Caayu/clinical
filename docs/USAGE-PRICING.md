# Pricing, charges and thresholds

These are separate questions. A report can supply an actual per-event charge with `actual` and `currency` (USD or BRL). A catalog can price matching activity in USD as an API equivalent. The user can record a manual monthly subscription. None establishes a plan balance, an invoice or the marginal cost of a subscription request.

## Catalog v1

Initial standard text rates, USD per million tokens, reviewed on 2027-01-01. The catalog uses the review date as the first eligible date. It makes no claim about earlier rates. These are versioned local rows, never refreshed over the network.

| Provider / exact model | Input | Cache read | 5 min / 1 hr write | Output | Bounds |
|---|---:|---:|---:|---:|---|
| [OpenAI gpt-5.4](https://developers.openai.com/api/docs/models/gpt-5.4) | 2.50 | 0.25 | unavailable | 15 | Up to 272,000 input tokens |
| [Anthropic claude-sonnet-4-6](https://platform.claude.com/docs/en/about-claude/pricing) | 3 | 0.30 | 3.75 / 6 | 15 | Standard text only |

Choose the latest effective date at or before the event, then the highest eligible input tier. Price uncached input, reads, applicable writes and output separately. A missing necessary rate, input count or cache split can leave the estimate unavailable. Savings are the hypothetical read count times the difference between full input and read rates. A price is attached to the projected fact. Inspect it before relying on a partial aggregate. Fees for tools, media, discounts, taxes, residency and batch or priority service are outside this contract.

Add a new version using `clinical usage rate rate.json`. Use the exact provider and model, HTTPS provenance, a verification date and an effective date. The following example uses fictional numbers for a fixture.

```json
{"provider":"Example","model":"Sample","input":2,"output":4,"read":0.2,"short":2.5,"long":4,"tier":0,"max":128000,"currency":"USD","verified":"2027-01-01","since":"2027-01-01","url":"https://example.org/pricing"}
```

An existing version is immutable. Run `clinical usage rebuild` after a catalog update to reprice retained events. Back up first. A cumulative observation can span multiple requests. Context-tier estimates for those reports are approximate.

## Local reminders

Use the Overview settings or `clinical usage policy policy.json` to replace the local policy. `clinical usage budget` reads it. Example values below are fictional.

```json
{"daily":100000,"weekly":500000,"monthly":2000000,"project":"Atlas","projectLimit":50000,"operation":"ATLAS-021","operationLimit":25000,"estimate":25,"spike":100,"repeat":80000,"cache":20,"output":30000,"retry":5,"offline":20,"cooldown":30,"subscription":"Example plan","monthlyFee":100,"currency":"BRL","fx":5,"fxSource":"Manual example","fxDate":"2027-01-01"}
```

Cooldown and offline values use minutes. Spike is growth in percent relative to yesterday. Cache is a minimum read share in percent. Repeat is a heuristic read volume threshold. Operation and project reminders depend on loaded ranks and current filters. Offline uses the latest file update across sources. All reminders run in the visible dashboard, with no background OS notification or intervention. A manual exchange rate needs provenance and date. USD and BRL amounts remain separate without an explicit conversion.
