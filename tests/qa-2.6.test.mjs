import {test} from 'node:test';
import assert from 'node:assert/strict';
import X from '../extract.js';
import {verifyUrlTimes,independentUrlTimes} from '../ai-core.mjs';
test('document headings and explicit full schedule',()=>{const f=X.extract('BANDOMOJI PROGRAMA / NE REALUS RENGINYS\nQA · Kūrybinės dirbtuvės\n2027-01-23\n10:00–13:15 (Europe/Vilnius)\n10:00 Pristatymas\n10:30 Užduotis\n12:00 Aptarimas\n13:15 Pabaiga',2026).fields;assert.equal(f.title,'QA · Kūrybinės dirbtuvės');assert.equal(f.startTime,'10:00');assert.equal(f.endTime,'13:15');});
test('day month year is not month 20',()=>{const f=X.extract('TEST INVITATION / FICTIONAL EVENT\nQA · Planning workshop\nDate: Tuesday, 26 January 2027\nTime: 16:45–18:15',2026).fields;assert.equal(f.startDate,'2027-01-26');assert.equal(f.title,'QA · Planning workshop');});
test('word date and PM range',()=>{assert.equal(X.sourceTemporal('Šeštadienis, gruodžio 12, 2026 12:00').startDate,'2026-12-12');assert.equal(X.sourceTemporal('28 January 2027 9:15 PM–10:00 PM').endTime,'22:00');});
test('matching hallucinated quote is unverified until real page read',()=>{const r=verifyUrlTimes({fields:{startDate:'2026-12-15',startTime:'08:00',endTime:'09:30'},warnings:[]},'2026-12-15 08:00–09:30');assert.equal(r.timeVerified,false);const v=independentUrlTimes(r,'<p>2026-12-15 18:00–19:30</p>');assert.equal(v.fields.startTime,'18:00');assert.equal(v.timeVerified,true);});
