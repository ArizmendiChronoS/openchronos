# AI backend architecture

## Current state

The browser prototype is static and never makes an automatic AI request. Local planning remains available independently. The server-side module `server/ai-demo.js` supports a fixed fictional dataset only. It requires explicit consent, validates source references and limits output to one or two suggestions. Its OpenAI Responses API implementation has been exercised with mocked responses, not a live API.

The backend is not a network service and is not deployed. No API credentials are included. Any future credentials must remain exclusively in an authorized server-side environment, never in the repository or browser. The adapter requests `store: false`; this does not establish zero data retention.

## Proposed production boundary

Browser -> authenticated application backend -> provider adapter -> model response validation -> human review.

Before deployment:
- Establish authentication, access control, rate limits and request budgets.
- Use explicit, revocable consent and minimize data sent to the provider.
- Define retention, deletion and audit practices; assess provider privacy terms.
- Treat source text and AI responses as untrusted data, never as executable instructions.
- Preserve provenance and flag uncertainty; do not let AI edit records or take external actions without user approval.
- Evaluate factual grounding, unsafe suggestions, failure handling and accessibility.
- Do not connect sensitive real data until the appropriate safeguards have been tested.

The fixed fictional demo is a development experiment, not a security-reviewed production integration or clinical tool.

Reference: https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses
