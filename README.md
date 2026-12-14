# ICS Studio 2.6

LT / EN kalendoriaus įvykių generatorius: tamsi tema, oranžinis akcentas, GitHub Pages.

## Paleidimas

Publikuokite šio aplanko turinį per GitHub Pages. Vietinei peržiūrai naudokite `python3 -m http.server 8080` ir atverkite `http://localhost:8080`. `.ics` generavimui nereikia npm ar serverio API. Google ir nuorodų analizė reikalauja atskiro konfigūravimo. Eksperimentinė AI analizė naudoja tiesiogines užklausas ir vartotojo bandomąjį API raktą; papildomas AI serveris nereikalingas. Žr. [AI_INTEGRATION.md](AI_INTEGRATION.md).

Visa diegimo instrukcija: **DIEGIMAS.md**. Pakeitimai ir ribos: **ATNAUJINIMAS.md**.

## Galimybės

- Pradžia artimiausią kitą pilną valandą; susieta pradžia, trukmė ir rankiniu būdu keičiama pabaiga.
- Keli priminimai pagrindinėje formoje. Minutės, valandos, faktinės ir kalendorinės dienos.
- Vasaros / žiemos laikas, neegzistuojančios ir pasikartojančios valandos, mėnesių ir keliamųjų metų taisyklės.
- Baigtinės serijos iki 5 metų ir 1000 įvykių, konkrečių datų išimtys, patikros lentelė.
- LT / EN informacijos ištraukimas be AI: tekstas, TXT, MD, CSV, HTML, JSON, DOCX, tekstinis PDF, viešos leistų domenų nuorodos.
- Privaloma duomenų patikra prieš eksportą ir priminimas patikrinti rezultatą kalendoriuje.
- Google Calendar: nuosavi kalendoriai, persidengimų patikra, sukūrimas / atnaujinimas, kvietimai tik po patvirtinimo.
- Google People: vardų ir el. paštų paieška kontaktuose, pasirinkimas į dalyvių sąrašą.
- `.icsstudio` juodraščiai su stabiliu UID ir versija. Atsisiųskite juodraštį po Google įrašymo.

## Failai

| Failas | Paskirtis |
|---|---|
| index.html / styles.css | Sąsaja ir tema |
| app.js | Formos elgsena, kalbos, patikra |
| engine.js | Laikas, pasikartojimai, ICS ir Google formatas |
| extract.js / files.js | Taisyklių analizatorius ir dokumentų skaitytuvai |
| google.js | OAuth, Calendar ir People API |
| config.js | Viešas Google kliento ID, skaitytuvo adresas |
| privacy.html | Privatumo tekstas; prieš publikavimą įrašyti savininko kontaktus |
| url-reader/ | Atskirai diegiamas Cloudflare Worker |
| tests/ | Automatinės logikos ir API imitavimo patikros |

## Patikra

Reikia Node.js 22 arba naujesnio. `node --test tests/*.test.cjs tests/*.test.mjs`.

Google testai naudoja imituotus atsakymus. Jie nesiunčia kvietimų. Tikras OAuth ir API įrašymas turi būti išbandytas su jūsų projektu. PDF/DOCX skaitytuvams ir Google bibliotekai reikia interneto. Naršyklės IANA laiko juostų duomenys turi būti atnaujinti.

## 2.2
OpenRouter PKCE, built-in browser AI when supported, advanced BYOK, installable PWA. No new server. See AI_INTEGRATION.md for limits and manual QA.

## 2.2.1
Ordered workflow: optional integrations, source and analysis, event data, calendar/attendees, final preview, review and save. Mobile navigation goes to integrations and final review; save buttons no longer live above the form.

## 2.2.2
Optional manual API key retention (one request / window session / remember on device), default AI and model preferences. Device keys are unencrypted and require explicit consent. See AI_INTEGRATION.md.

## 2.3
Dedicated mobile/PWA navigation: Event, Drafts, Settings and separate Review screen. Compact accordion sections, connection status, single analysis action using selected provider (no silent fallback). Existing file/URL readers still populate text and show their rule-based results; AI can analyze that text on request. Drafts remain local downloadable files, not a new database. Desktop workflow and existing Google save/export handlers retained. Native invalid fields reopen their mobile section. Test at widths 360–720px, with Google connected/disconnected, AI modes, draft open/save, review and native validation, keyboard and standalone install. Browser/device QA pending.

## 2.3.1
PWA update check on return/online, manual check and consent before activating a waiting worker. Network-first fresh app navigation (including version-only query) with offline shell fallback. API credentials are not removed during updates. URL reader unavailable state is displayed until a real endpoint is configured; paste source text as fallback.

## 2.4
Gemini URL context with confirmed retrieval; Google account hint (not persistent token); home navigation and LT/EN settings. Dark theme only. Live integration tests pending.

## 2.5
Separate desktop connection/settings view, date/time format preferences, repeat by duration/count/date, Google color, contact permission guidance, URL quote corroboration, clear event and back to top. Period ends before the calendar anniversary (inclusive last day); max 5 years/1000 events. URL quotations are model-reported, not independently verified. Live API and phone QA pending.

Verification: fixture-based recurrence, quote/time, UTC, color and mock Google contact checks; prior engine scenarios re-executed with a lightweight JS assertion harness, not a full Node/real-browser run. 2.5 had pending live account/device tests; since 2.6 only the AI and URL features carry experimental labels.

## 2.6
Only AI and link analysis are experimental. Shared source control, explicit local/AI analysis, file read separate from analysis, settings-only Google authorization, custom time picker and confirmed reminder list. LT/EN complete date and explicit time range recognition. URL metadata is not proof: where an independently readable page provides one clear date and range, compare it; otherwise show a source quotation, unselected time proposals and manual correction. Review before export. Live provider and real-device QA still required.

Missing or unconfirmed temporal data require a separate confirmation in final review, persisted in drafts as a requirement (not as a checked box). Explicit complete source-text date/range can correct a conflicting model proposal. A structured-only URL timestamp does not count as independently verified visible local time.
