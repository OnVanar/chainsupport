# ChainSupport standalone design QA

- Source visual: `/Users/claude-agent/.buzz/.scratch/chainsupport-designs/option-2.png`
- Source viewport: 1488 × 1058
- Implementation capture: `chainsupport-standalone-v1.png`
- Combined comparison: `chainsupport-standalone-comparison-v1.png`
- Runtime: standalone Next.js app on port 3101

## Comparison

The selected verified-journey composition is preserved: editorial navigation, live-status rail, condensed display hero, four-stage journey, wallet-location decision, verification ledger, and safety footer. The standalone build deliberately removes unsupported source identities from the concept and exposes only the verified `onvanar.com` and Telegram announcement archive identifiers.

## Findings and fixes

- [P0, fixed] Dev-origin blocking prevented React hydration when browser QA used `127.0.0.1`. Added the explicit development origin; hydrated interactions now execute.
- [P1, fixed] The human-support flow initially existed only as a visual escape hatch in the reference. The standalone implementation now prepares and optionally delivers a real support case through a server-side HTTPS webhook adapter.
- [P1, fixed] The support form could not claim delivery honestly without configuration. Unconfigured deployments now return and display “Case prepared locally”; configured successful webhook delivery displays “Case delivered.”
- [P1, fixed] A labelled wallet secret could reach the support adapter. The API now rejects labelled seed, recovery, mnemonic, private, or secret material before delivery.
- [P2, fixed] Axe reported an ARIA attribute on the header landmark as incomplete. Removed the prohibited attribute.
- No open P0, P1, or P2 findings remain for the initial journey and support-case flow.

## Functional evidence

- Exchange selection enables Continue.
- Continue opens the support handoff with an exchange-specific grounded message.
- Submitting without a webhook produces a real case reference and explicitly states that it was prepared locally.
- Unit/API suite: 6 tests passed.
- TypeScript: passed.
- Next.js production build: passed.
- Browser runtime errors: none.
- axe-core WCAG 2 A/AA: 0 violations, 0 incomplete, 20 passes.

final result: passed
