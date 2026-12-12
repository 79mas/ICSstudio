# ICS Studio 2.1 – optional AI (development candidate)

## Implemented
BYOK adapters for Gemini, OpenAI and Claude; experimental direct localhost Ollama. The existing Google Calendar and People authorization remains independent. Users can use the basic application without AI or login. Source extraction remains local until the user explicitly confirms AI analysis. Only the text field is sent; file/URL extraction can first populate that field. AI returns one event, with warnings and field-level review. It does not send invitations or save calendars.

## Required before release
1. Deploy the independent Worker: from repository root run `npx wrangler deploy --config ai-worker/wrangler.jsonc` using the owner's Cloudflare account. Set ALLOWED_ORIGINS to the exact production origin(s). No publisher AI key is required.
2. Configure public endpoint in ai-config.js (HTTPS .../analyze). Do not commit any private API key. Configure edge rate limiting, traffic protections and check provider data processing/privacy policies. CORS is not authentication and is not sufficient abuse prevention. Verify the privacy page owner contact is accurate.
3. Run `node --test tests/*.test.cjs tests/*.test.mjs` and manual browser tests: source analysis in LT/EN, timed/all-day event, missing dates, cancelled request, invalid API key, unsupported time zone, field selection, validation rollback, export and Google save without automatic invitations.
4. Test each real provider with an authorized personal key and selected supported model; free quotas and prices depend on provider. Gemini/OpenAI default model IDs are editable examples; Claude and Ollama require a model ID. Check localhost CORS/browser policy for Ollama. Do not release until verified.
5. Sign in with ChatGPT is intentionally disabled, pending hosted-app approval and actual OAuth integration; ChatGPT subscription and standard OpenAI API billing are distinct. No automatic Gemini subscription transfer from Google login. Gmail import and persistent account preferences are not implemented.

Tests use synthetic data, not live model outputs. No provider keys are persisted by this module. Provider and relay infrastructure policies still apply. API keys pass through the relay; never enable request-body logging. Existing Google integration code, config.js and engine are unchanged.
