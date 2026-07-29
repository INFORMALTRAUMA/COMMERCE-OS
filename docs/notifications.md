# Notifications

Multi-channel notifications owned by `features/notifications`. Business logic dispatches **events**; channel adapters deliver them.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Email notifications | Resend provider + console fallback |
| In-app notifications | `Notification` rows + centres |
| Notification preferences | Extended `CustomerPreference` |
| Order notifications | Placed / paid / shipped / completed / cancelled |
| Marketing notifications | Opt-in blast from admin centre |
| Admin notifications | Owners/managers + `orderNotifyEmail` |
| Notification centre | `/account/notifications`, `/admin/notifications` |
| Future SMS / WhatsApp | Stub `MessageChannelProvider`s — swap without changing services |

## Architecture

```
Order / marketing / admin event
  → notifyOrderEvent / notifyMarketingPromo
      → enqueueNotification → dispatchNotification
          → preference filter
          → Notification + NotificationDelivery rows
          → resolveChannelProvider(channel).send(...)
```

| Channel | Provider today | Swap later |
|---------|----------------|------------|
| Email | `resend` or `console` | Same `MessageChannelProvider` |
| In-app | Persistence only | — |
| SMS | `sms_stub` | Twilio etc. |
| WhatsApp | `whatsapp_stub` | Meta Cloud API |

Business services **never** import Resend/Twilio/Meta SDKs.

## Preferences

| Flag | Default | Effect |
|------|---------|--------|
| `orderEmails` | true | Order emails |
| `inAppOrders` | true | Order in-app |
| `marketingEmails` | false | Marketing email |
| `inAppMarketing` | true | Marketing in-app |
| `smsUpdates` | false | SMS when provider live |
| `whatsappUpdates` | false | WhatsApp when provider live |
| `adminOrderAlerts` | true | Staff email prefs (with membership alerts) |

## API

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/notifications` | List (+ unread) |
| `PATCH` | `/api/notifications` | Mark read / mark all |

## Config

- `featureFlags.notifications = true`
- `RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFICATION_EMAIL_PROVIDER=auto|resend|console`
- Store Settings: `fromEmail*`, `orderNotifyEmail`

## Out of scope

- Inngest / queue workers (enqueue is async void today)
- Live Twilio / Meta adapters
- Push / browser notifications
- Digests / batching
