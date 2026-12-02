import { test } from "node:test";
import assert from "node:assert/strict";
import { feestdagen, isWerkdag, werkdagOfVolgende, wooTermijn, PROCEDURES, TAAKSOORTEN, TAAKNAAM, vandaagInNederland } from "../dist/index.js";

test("feestdagen van de Algemene termijnenwet", () => {
  const f = feestdagen(2027);
  // Pasen 2027: 28 maart. Tweede Paasdag 29 maart, Hemelvaart 6 mei, tweede Pinksterdag 17 mei.
  for (const d of ["2027-01-01", "2027-03-29", "2027-04-27", "2027-05-05", "2027-05-06", "2027-05-17", "2027-12-25", "2027-12-26"]) assert.ok(f.has(d), d);
  assert.ok(!f.has("2027-03-26"), "Goede Vrijdag is geen erkende feestdag");
  // Koningsdag op zondag: dan 26 april (2025: 27 april was een zondag).
  assert.ok(feestdagen(2025).has("2025-04-26"));
  assert.ok(!isWerkdag("2026-12-05"), "zaterdag");
  assert.equal(werkdagOfVolgende("2026-12-25"), "2026-12-28");
});

test("Woo: vier weken vanaf de dag na ontvangst", () => {
  // Uit een uitspraak: ingediend 2 juli 2024, uiterlijk 30 juli 2024.
  const t = wooTermijn({ ontvangen: "2024-07-02" }, "2024-07-10");
  assert.equal(t.start, "2024-07-03");
  assert.equal(t.uiterlijk, "2024-07-30");
  assert.equal(t.verdagenTot, "2024-07-30");
  assert.equal(t.kanVerdagen, true);
  assert.equal(t.stand, "op-tijd");
  assert.equal(t.dagenOver, 20);
  assert.match(t.uitleg, /Uiterlijk beslissen op 30 juli 2024 \(nog 20 dagen\)\. Verdagen kan tot en met 30 juli 2024\./);
});

test("Woo: valt het einde op een weekend of feestdag, dan de volgende werkdag", () => {
  // 28 november 2026 + 28 = 26 december 2026 (Tweede Kerstdag, zaterdag) → maandag 28 december.
  assert.equal(wooTermijn({ ontvangen: "2026-11-28" }, "2026-12-01").uiterlijk, "2026-12-28");
});

test("Woo: verdagen, opschorten, let op, te laat, besloten", () => {
  const v = wooTermijn({ ontvangen: "2024-07-02", verdaagd: true }, "2024-08-08");
  assert.equal(v.uiterlijk, "2024-08-13");
  assert.equal(v.kanVerdagen, false);
  assert.equal(v.stand, "let-op");
  // Opgeschort van 13 t/m 28 augustus: 16 dagen erbij.
  const o = wooTermijn({ ontvangen: "2024-07-02", opschortingen: [{ van: "2024-07-13", tot: "2024-07-28" }] }, "2024-07-20");
  assert.equal(o.opgeschorteDagen, 16);
  assert.equal(o.uiterlijk, "2024-08-15");
  const loopt = wooTermijn({ ontvangen: "2024-07-02", opschortingen: [{ van: "2024-07-13" }] }, "2024-07-20");
  assert.equal(loopt.stand, "opgeschort");
  assert.equal(loopt.opgeschorteDagen, 8);
  const laat = wooTermijn({ ontvangen: "2024-07-02" }, "2024-08-02");
  assert.equal(laat.stand, "te-laat");
  assert.equal(laat.dagenOver, -3);
  assert.equal(laat.kanVerdagen, false);
  const b = wooTermijn({ ontvangen: "2024-07-02", besloten: "2024-07-29" }, "2024-09-01");
  assert.equal(b.stand, "besloten");
  assert.match(b.uitleg, /binnen de termijn/);
});

test("procedure Woo-verzoek: stappen en taken", () => {
  const p = PROCEDURES["woo-verzoek"];
  assert.equal(p.dossiersoort, "Woo-dossier");
  assert.deepEqual(p.stappen.map((s) => s.id), ["ontvangen", "vergaren", "beoordelen", "zienswijze", "besluit", "openbaarmaken", "afgerond"]);
  for (const t of TAAKSOORTEN) assert.ok(TAAKNAAM[t]);
  assert.match(vandaagInNederland(new Date("2026-12-31T23:30:00Z")), /^2027-01-01$/);
});

// --- Openbaarmaking (fase 2) ---------------------------------------------------
import { WOO_GRONDEN, WOO_GROND_VOOR_SOORT, PII_SOORT, isWooGrond, grondenVan, maakInventaris, inventarisCsv, inventarisHtml, wooLabel } from "../dist/index.js";

test("de weigeringsgronden: 5.1 lid 1 a-e, lid 2 a-i, lid 5 en 5.2; voorstellen bestaan", () => {
  assert.equal(WOO_GRONDEN.length, 16);
  assert.equal(WOO_GRONDEN.filter((g) => g.absoluut).length, 5);
  for (const s of Object.keys(PII_SOORT)) assert.ok(s in WOO_GROND_VOOR_SOORT, s);
  for (const g of Object.values(WOO_GROND_VOOR_SOORT)) assert.ok(g === null || isWooGrond(g), String(g));
  assert.equal(WOO_GROND_VOOR_SOORT.bsn, "5.1.1.e");
  assert.equal(WOO_GROND_VOOR_SOORT.gezondheid, "5.1.1.d");
  assert.equal(wooLabel("PERSOON 1", "5.1.2.e"), "[PERSOON 1 · 5.1.2.e]");
});

test("gronden van een stuk: uit de passages (deels openbaar) en de eigen gronden, op volgorde van de wet", () => {
  const passages = [{ plaatshouder: "BSN 1", soort: "bsn", grond: "5.1.1.e", aantal: 1 }, { plaatshouder: "PERSOON 1", soort: "naam", grond: "5.1.2.e", aantal: 3 }];
  assert.deepEqual(grondenVan({ beoordeling: "deels-openbaar", passages, gronden: ["5.2.1", "onzin"] }), ["5.1.1.e", "5.1.2.e", "5.2.1"]);
  assert.deepEqual(grondenVan({ beoordeling: "niet-openbaar", passages, gronden: ["5.1.2.i"] }), ["5.1.2.i"], "niet openbaar: passages tellen niet");
});

test("inventarislijst: op datum, met de niet beoordeelde, als csv en html", () => {
  const stukken = [{ object: "b", titel: "Besluit", datum: "2026-03-01" }, { object: "a", titel: "Aanvraag; met \"puntkomma\"", datum: "2026-01-15" }, { object: "c", titel: "Memo <intern>", datum: null }];
  const beoordeeld = [{ object: "a", beoordeling: "deels-openbaar", status: "bevestigd", passages: [{ plaatshouder: "PERSOON 1", soort: "naam", grond: "5.1.2.e", aantal: 2 }], gronden: [], toelichting: null }];
  const r = maakInventaris(stukken, beoordeeld);
  assert.deepEqual(r.map((x) => [x.nummer, x.object, x.beoordeling]), [[1, "c", "niet-beoordeeld"], [2, "a", "deels-openbaar"], [3, "b", "niet-beoordeeld"]]);
  const csv = inventarisCsv(r);
  assert.ok(csv.startsWith("﻿Nr.;Titel;"));
  assert.ok(csv.includes('"Aanvraag; met ""puntkomma"""'), csv);
  assert.ok(csv.includes(";Deels openbaar;5.1.2.e;"));
  const html = inventarisHtml(r, { titel: "Inventarislijst W-1", kenmerk: "W-1", datum: "2 december 2026" });
  assert.ok(html.includes("Memo &lt;intern&gt;"));
  assert.ok(html.includes("<dt>5.1.2.e</dt>"));
});
