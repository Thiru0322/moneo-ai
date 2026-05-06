# Moneo AI API Contracts

All authenticated endpoints accept `Authorization: Bearer <moneo-jwt>`. In development, `x-dev-user-id` can be used for local seed users.

## Auth

`POST /api/auth/session`

Request:

```json
{
  "firebaseIdToken": "firebase-google-token"
}
```

Response:

```json
{
  "token": "moneo-session-jwt",
  "user": {
    "id": "user-id",
    "email": "kavya@moneo.dev",
    "name": "Kavya Rao",
    "gmailConnected": true,
    "smsEnabled": true,
    "onboardingCompleted": true
  }
}
```

## Onboarding

- `GET /api/onboarding/status`
- `POST /api/onboarding/gmail/connect`
- `GET /api/onboarding/gmail/callback`
- `POST /api/onboarding/sms/complete`

Gmail requests only `https://www.googleapis.com/auth/gmail.readonly`.

## Transactions

- `GET /api/transactions`
- `POST /api/transactions/sms/import`

SMS import request:

```json
{
  "messages": [
    {
      "sender": "HDFCBK",
      "body": "Rs.740.00 spent at SWIGGY via card ending 1234",
      "receivedAt": "2026-05-06T09:30:00.000Z"
    }
  ]
}
```

Normalized transaction response:

```json
{
  "id": "txn-id",
  "amount": 740,
  "merchant": "SWIGGY",
  "category": "food",
  "source": "sms",
  "timestamp": "2026-05-06T09:30:00.000Z",
  "recurring": false,
  "confidence": 0.86,
  "direction": "debit"
}
```

## Intelligence

- `GET /api/dashboard/feed`
- `GET /api/insights`
- `POST /api/insights/refresh`
- `GET /api/insights/:id`
- `GET /api/score`
- `GET /api/weekly-summary`
- `POST /api/chat`

## Notifications and Analytics

- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `POST /api/analytics/events`

Tracked MVP events include onboarding start/completion, Gmail connect clicks, insight views, notification opens, weekly summary views, screen views, and chat sends.
