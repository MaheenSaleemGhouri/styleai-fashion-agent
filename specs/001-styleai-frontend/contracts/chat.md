# Contract: `POST /api/chat` (streaming)

**Feature**: 001-styleai-frontend
**Handler**: `app/api/chat/route.ts`
**Runtime**: Node.js (Vercel Fluid Compute)

## Purpose

Multi-turn styling chat. Streams assistant tokens as they arrive from OpenAI.

## Request

`Content-Type: application/json`

```ts
interface ChatRequest {
  messages: Array<{
    role: 'user' | 'assistant'
    content: string
  }>
}
```

### Validation

- `messages` is a non-empty array.
- Last message's role MUST be `'user'`.
- Each `content` length > 0 and ≤ 4000 chars.
- 400 on violation: `{ "error": "invalid_input", "reason": "<msg>" }`.

## Response — success (200)

- `Content-Type: text/plain; charset=utf-8`
- `Transfer-Encoding: chunked`
- Body: raw UTF-8 text chunks — each chunk is a delta from the OpenAI stream concatenated
  into the response body. Client reads via `response.body.getReader()` and appends chunks
  to the currently-streaming assistant message.
- No SSE framing; no JSON wrapper per chunk. Keeps client parsing trivial.

### Headers

- `Cache-Control: no-store`
- `X-Accel-Buffering: no` (disables proxy buffering)

## Response — error

Errors before streaming begins return a JSON body:

| Status | Body | When |
|--------|------|------|
| 400 | `{ "error": "invalid_input", "reason": "<msg>" }` | Validation failure |
| 429 | `{ "error": "rate_limited" }` | OpenAI rate limit |
| 502 | `{ "error": "upstream_failed" }` | OpenAI non-retryable error |
| 500 | `{ "error": "internal" }` | Unexpected |

Errors **mid-stream** close the stream cleanly; the client treats a truncated stream as
"response ended early" (matches the Edge Cases section of the spec).

## OpenAI call

- Model: `gpt-4o`
- `stream: true`
- `temperature: 0.7`
- System prompt: "You are StyleAI, a friendly, concise personal fashion stylist. Answer
  user questions about outfits, styling, fit, and color theory. Keep replies to 2–4
  short paragraphs unless the user asks for more detail. Never mention that you are an AI."
- `messages`: the validated client-sent array, prepended with the system prompt.

## Timeouts

- Connection-idle timeout: 60 s.
- Overall function timeout: 120 s (still well under the 300 s platform default).
