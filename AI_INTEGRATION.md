# ICS Studio 2.1 — EKSPERIMENTINĖ / EXPERIMENTAL

AI requests go directly from the browser to the selected provider using personal API credentials. No AI relay, Cloudflare Worker, publisher key or new server is required. Existing Google Calendar, People and local extraction remain independent. The optional pre-existing URL reader is unchanged and may still use Cloudflare.

## Security and limitations
- Experimental only. OpenAI and Google discourage long-lived keys in browsers. Other scripts or extensions can capture them. Use a separate test key with restricted permissions and quotas where supported, revoke after testing and avoid confidential data. The field clears at the start of each confirmed request. No key is written to app storage or committed code. The AI source and key go directly to the provider.
- Fixed HTTPS provider endpoints; no credential cookies or redirects. Anthropic has an explicit browser-access header. CORS, provider restrictions and browser policies may prevent a request; no automatic relay or fallback.
- Gemini and OpenAI model IDs are editable examples; Claude and Ollama require a model ID. Ollama requires loopback access and origin permissions. Sign in with ChatGPT is disabled pending approval. Google login and AI subscription do not automatically fund standard API requests. Gmail import and persistent account preferences are not implemented.
- Review all extracted fields against the source and verify the full event before exporting/saving. AI does not automatically send invitations or save calendars.

## Testing
Serve over HTTP locally with `python3 -m http.server 8080` or GitHub Pages. Run `node --test tests/*.test.cjs tests/*.test.mjs`. Verify real provider calls using restricted test credentials, CORS errors, denied keys, limits, LT/EN, dates, source change/cancellation, field selection, privacy, ICS export and Google save. Verify existing privacy-page contact before publication. Synthetic tests do not establish live API compatibility or semantic quality. Draft development candidate.

## 2.2 experimental
OpenRouter OAuth PKCE popup uses a one-time code fallback for standalone/mobile browser contexts without opener. Key stays in window memory. No extra server. Uses openrouter/auto with structured output and require_parameters; cost and provider depend on account and routing. No silent fallback. Browser Prompt API is feature-detected; Lithuanian not officially supported, model download and hardware requirements apply. PWA manifest, PNG icons, install button, and scoped static offline shell; remote APIs/CDN and OAuth need internet. Test on Android and desktop: install, standalone, offline basic ICS, popup/callback/manual code, disconnect/revoke, cost/permissions, local model availability, LT/EN and export. Live OAuth, model calls and device install are not verified by synthetic tests.
