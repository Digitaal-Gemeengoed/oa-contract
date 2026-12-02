// Zoeken (OA-ontwerp woo, fase 3): de zoektaal, de voorstellen en de parameters.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseerZoekvraag, indexTekst, pastBij, zoektermenUit, zoekparameters, inventarisHtml } from "../dist/index.js";

test("zoektaal: woorden, zinnen, uitsluiten en velden, zoals in de demo", () => {
  const d = parseerZoekvraag('Houtplein "parkeer druk" -concept soort:pdf door:Fatima -naam:oud Onbekend:x');
  assert.deepEqual(d.woorden, ["houtplein", "parkeer druk", "onbekend:x"]);
  assert.deepEqual(d.uitsluiten, ["concept"]);
  assert.deepEqual(d.velden, [
    { veld: "soort", waarde: "pdf", niet: false },
    { veld: "door", waarde: "fatima", niet: false },
    { veld: "naam", waarde: "oud", niet: true },
  ]);
  assert.equal(indexTekst(d), 'houtplein "parkeer druk" onbekend:x');
  assert.equal(pastBij(d, "Notitie Houtplein over parkeer druk"), false, "onbekend:x ontbreekt");
  assert.equal(pastBij(parseerZoekvraag("houtplein -concept"), "Houtplein definitief"), true);
  assert.equal(pastBij(parseerZoekvraag("houtplein -concept"), "Houtplein concept"), false);
  assert.deepEqual(parseerZoekvraag("").woorden, []);
});

test("voorstellen uit het onderwerp en de parameters van de zoekvraag", () => {
  assert.deepEqual(zoektermenUit("Alle documenten over de herinrichting van het Houtplein, in het bijzonder parkeren en bomen."), ["herinrichting", "Houtplein", "parkeren", "bomen"]);
  const p = new URLSearchParams(zoekparameters({ tekst: "x y", doel: "woo", procedure: "p-1", sorteren: "naam", aantal: 80 }));
  assert.equal(p.get("doel"), "woo");
  assert.equal(p.get("aantal"), "80");
  assert.equal(p.get("formaat"), null);
});

test("de inventarislijst noemt de zoekslagen", () => {
  const html = inventarisHtml([], { titel: "Inventarislijst", datum: "2 december 2026" }, [
    { id: "z", procedure: "p", vraag: "houtplein soort:pdf", filters: { bescherming: "woo" }, bronnen: ["register", "schijven"], aantal: 12, toegevoegd: 3, op: "2026-12-02T10:00:00Z", door: { sub: "a" } },
  ]);
  assert.ok(html.includes("<h2>Zoekslagen</h2>"));
  assert.ok(html.includes("<td>houtplein soort:pdf</td><td>bescherming: woo</td><td>register, schijven</td><td>12</td><td>3</td>"));
});
