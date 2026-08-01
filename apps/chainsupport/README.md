# ChainSupport

Standalone VANRY migration support and escalation app. It does not require or import Vanar Agentic Organisations.

## Run

```bash
pnpm --filter @vanar/chainsupport dev
```

## Support delivery

Set `SUPPORT_WEBHOOK_URL` to an HTTPS endpoint that accepts support case JSON. If it is absent, the app produces a local case reference and copyable case packet without claiming the case was delivered.

The endpoint must accept:

```json
{
  "caseId": "CS-...",
  "holdingLocation": "self-custody",
  "topic": "migration-status",
  "message": "...",
  "createdAt": "..."
}
```

The UI never asks for or sends wallet secrets.
