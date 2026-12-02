/**
 * De behandeling van een dossier met een eigen proces (OA-ontwerp woo).
 * De eerste soort is het Woo-verzoek; andere soorten (bezwaar, klacht …)
 * krijgen later hun eigen stappen en termijnen in PROCEDURES.
 *
 * Termijnen van het Woo-verzoek (Wet open overheid, artikel 4.4):
 * - beslissen binnen vier weken, gerekend vanaf de dag na ontvangst;
 * - verdagen met ten hoogste twee weken (omvang of gecompliceerdheid),
 *   te melden binnen de eerste vier weken;
 * - opgeschort zolang een derde-belanghebbende om een zienswijze is gevraagd
 *   (van de dag na de mededeling tot en met de dag van de zienswijze of het
 *   einde van de gestelde termijn).
 * Eindigt een termijn op een zaterdag, zondag of algemeen erkende feestdag,
 * dan loopt hij door tot en met de eerstvolgende werkdag (Algemene
 * termijnenwet, artikel 1 en 3).
 */

import type { PiiSoort } from "./index.js";
import type { Zoekslag } from "./zoeken.js";

export const PROCEDURESOORTEN = ["woo-verzoek"] as const;
export type Proceduresoort = (typeof PROCEDURESOORTEN)[number];

export interface Stap {
  id: string;
  naam: string;
  uitleg: string;
}

export interface Proceduredefinitie {
  soort: Proceduresoort;
  naam: string;
  /** De soort dossier (DOSSIERSOORTEN) waarbij deze procedure hoort. */
  dossiersoort: string;
  stappen: Stap[];
  /** Taken die bij deze procedure horen, in deze volgorde in de keuzelijst. */
  taken: Taaksoort[];
}

export const TAAKSOORTEN = ["vergaren", "metadateren", "anonimiseren", "bevestigen", "toestemming", "zienswijze", "overig"] as const;
export type Taaksoort = (typeof TAAKSOORTEN)[number];

export const TAAKNAAM: Record<Taaksoort, string> = {
  vergaren: "Informatie vergaren",
  metadateren: "Metadateren",
  anonimiseren: "Anonimiseren",
  bevestigen: "Anonimisering bevestigen",
  toestemming: "Toestemming geven",
  zienswijze: "Zienswijze vragen",
  overig: "Overige taak",
};

export const TAAKUITLEG: Record<Taaksoort, string> = {
  vergaren: "Zoek de documenten die onder het verzoek vallen en zet ze in het dossier.",
  metadateren: "Vul de metadata van de stukken in het dossier aan.",
  anonimiseren: "Maak een concept van de anonimisering, met per passage de Woo-grond.",
  bevestigen: "Controleer de geanonimiseerde stukken en bevestig ze.",
  toestemming: "Geef toestemming om je document in het dossier op te nemen.",
  zienswijze: "Vraag een derde-belanghebbende om een zienswijze (de termijn staat dan stil).",
  overig: "",
};

export const TAAKSTATUSSEN = ["open", "bezig", "afgerond", "geweigerd", "vervallen"] as const;
export type Taakstatus = (typeof TAAKSTATUSSEN)[number];
export const TAAKSTATUSNAAM: Record<Taakstatus, string> = { open: "Open", bezig: "Bezig", afgerond: "Afgerond", geweigerd: "Geweigerd", vervallen: "Vervallen" };

export const PROCEDURES: Record<Proceduresoort, Proceduredefinitie> = {
  "woo-verzoek": {
    soort: "woo-verzoek",
    naam: "Woo-verzoek",
    dossiersoort: "Woo-dossier",
    stappen: [
      { id: "ontvangen", naam: "Ontvangen", uitleg: "Het verzoek is binnen; de termijn loopt vanaf de dag erna." },
      { id: "vergaren", naam: "Informatie vergaren", uitleg: "De coördinator vraagt de afdelingen de documenten aan te leveren." },
      { id: "beoordelen", naam: "Beoordelen", uitleg: "Metadateren en anonimiseren, met per passage de Woo-grond." },
      { id: "zienswijze", naam: "Zienswijzen", uitleg: "Derde-belanghebbenden geven hun zienswijze; de termijn staat zolang stil." },
      { id: "besluit", naam: "Besluit", uitleg: "Het besluit op het verzoek, met de inventarislijst." },
      { id: "openbaarmaken", naam: "Openbaarmaken", uitleg: "De stukken worden openbaar gemaakt." },
      { id: "afgerond", naam: "Afgerond", uitleg: "De behandeling is klaar." },
    ],
    taken: ["vergaren", "metadateren", "anonimiseren", "bevestigen", "toestemming", "zienswijze", "overig"],
  },
};

export function stapNaam(soort: Proceduresoort, stap: string): string {
  return PROCEDURES[soort]?.stappen.find((s) => s.id === stap)?.naam ?? stap;
}

// ---------------------------------------------------------------------------
// Datums (yyyy-mm-dd, zonder tijdzone)
// ---------------------------------------------------------------------------

const DAG = 86_400_000;

function utc(d: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) throw new Error(`Geen datum: ${d}`);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function datum(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}

export function plusDagen(d: string, n: number): string {
  return datum(utc(d) + n * DAG);
}

/** Aantal dagen van a tot b (b − a). */
export function dagenTussen(a: string, b: string): number {
  return Math.round((utc(b) - utc(a)) / DAG);
}

/** Eerste Paasdag (Gregoriaans, anonieme algoritme). */
function pasen(jaar: number): string {
  const a = jaar % 19;
  const b = Math.floor(jaar / 100);
  const c = jaar % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const maand = Math.floor((h + l - 7 * m + 114) / 31);
  const dag = ((h + l - 7 * m + 114) % 31) + 1;
  return `${jaar}-${String(maand).padStart(2, "0")}-${String(dag).padStart(2, "0")}`;
}

/**
 * De algemeen erkende feestdagen van de Algemene termijnenwet (artikel 3):
 * Nieuwjaarsdag, tweede Paas- en Pinksterdag, beide Kerstdagen,
 * Hemelvaartsdag, Koningsdag en 5 mei.
 */
export function feestdagen(jaar: number): Set<string> {
  const p = pasen(jaar);
  const koning = new Date(Date.UTC(jaar, 3, 27)).getUTCDay() === 0 ? `${jaar}-04-26` : `${jaar}-04-27`;
  return new Set([`${jaar}-01-01`, plusDagen(p, 1), plusDagen(p, 39), plusDagen(p, 50), koning, `${jaar}-05-05`, `${jaar}-12-25`, `${jaar}-12-26`]);
}

export function isWerkdag(d: string): boolean {
  const w = new Date(utc(d)).getUTCDay();
  return w !== 0 && w !== 6 && !feestdagen(Number(d.slice(0, 4))).has(d);
}

/** De dag zelf als het een werkdag is, anders de eerstvolgende werkdag (Algemene termijnenwet). */
export function werkdagOfVolgende(d: string): string {
  let x = d;
  while (!isWerkdag(x)) x = plusDagen(x, 1);
  return x;
}

// ---------------------------------------------------------------------------
// De termijn van een Woo-verzoek
// ---------------------------------------------------------------------------

export interface Opschorting {
  /** De eerste dag dat de termijn stilstaat (de dag na de mededeling aan de verzoeker). */
  van: string;
  /** De laatste dag dat hij stilstaat (de dag van de zienswijze, of het einde van de gestelde termijn); leeg zolang hij loopt. */
  tot?: string | null;
  reden?: string;
}

export interface WooGegevens {
  ontvangen: string;
  verdaagd?: boolean;
  opschortingen?: Opschorting[];
  /** De datum van het besluit, als dat er is. */
  besloten?: string | null;
}

export type Termijnstand = "op-tijd" | "let-op" | "te-laat" | "opgeschort" | "besloten";

export interface WooTermijn {
  /** De dag waarop de termijn begint te lopen (de dag na ontvangst). */
  start: string;
  /** Uiterlijk beslissen op (met verdaging en opschorting, en de Algemene termijnenwet). */
  uiterlijk: string;
  /** Tot en met deze dag kan de beslissing nog worden verdaagd (de oorspronkelijke vier weken). */
  verdagenTot: string;
  /** Kan er vandaag nog worden verdaagd? */
  kanVerdagen: boolean;
  /** Dagen die de termijn heeft stilgestaan (afgelopen opschortingen; een lopende telt tot en met vandaag). */
  opgeschorteDagen: number;
  /** Kalenderdagen tot de uiterste datum (negatief: zoveel dagen te laat). */
  dagenOver: number;
  stand: Termijnstand;
  /** Eén zin voor de medewerker. */
  uitleg: string;
}

/** Vanaf hoeveel dagen voor de uiterste datum de termijn op "let op" staat. */
export const LET_OP_DAGEN = 7;

function lang(d: string): string {
  const [j, m, dag] = d.split("-").map(Number) as [number, number, number];
  const maanden = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
  return `${dag} ${maanden[m - 1]} ${j}`;
}

export function wooTermijn(g: WooGegevens, vandaag: string): WooTermijn {
  const start = plusDagen(g.ontvangen, 1);
  // Vier weken vanaf de dag na ontvangst: de laatste dag is ontvangen + 28.
  const vierWeken = plusDagen(g.ontvangen, 28);
  const verdagenTot = werkdagOfVolgende(vierWeken);
  let opgeschort = 0;
  let loopt = false;
  for (const o of g.opschortingen ?? []) {
    const tot = o.tot ?? (dagenTussen(o.van, vandaag) >= 0 ? vandaag : null);
    if (!o.tot && dagenTussen(o.van, vandaag) >= 0) loopt = true;
    if (tot && dagenTussen(o.van, tot) >= 0) opgeschort += dagenTussen(o.van, tot) + 1;
  }
  const uiterlijk = werkdagOfVolgende(plusDagen(vierWeken, (g.verdaagd ? 14 : 0) + opgeschort));
  const dagenOver = dagenTussen(vandaag, uiterlijk);
  const kanVerdagen = !g.verdaagd && !g.besloten && dagenTussen(vandaag, verdagenTot) >= 0;
  let stand: Termijnstand;
  let uitleg: string;
  if (g.besloten) {
    stand = "besloten";
    const te = dagenTussen(uiterlijk, g.besloten);
    uitleg = te > 0 ? `Besloten op ${lang(g.besloten)}, ${te} ${te === 1 ? "dag" : "dagen"} na de termijn.` : `Besloten op ${lang(g.besloten)}, binnen de termijn.`;
  } else if (loopt) {
    stand = "opgeschort";
    uitleg = `De termijn staat stil voor een zienswijze. Zonder verdere opschorting: uiterlijk ${lang(uiterlijk)}.`;
  } else if (dagenOver < 0) {
    stand = "te-laat";
    uitleg = `De termijn is verstreken op ${lang(uiterlijk)} (${-dagenOver} ${dagenOver === -1 ? "dag" : "dagen"} geleden). De verzoeker kan de gemeente in gebreke stellen.`;
  } else {
    stand = dagenOver <= LET_OP_DAGEN ? "let-op" : "op-tijd";
    uitleg = `Uiterlijk beslissen op ${lang(uiterlijk)} (nog ${dagenOver} ${dagenOver === 1 ? "dag" : "dagen"}).${kanVerdagen ? ` Verdagen kan tot en met ${lang(verdagenTot)}.` : ""}`;
  }
  return { start, uiterlijk, verdagenTot, kanVerdagen, opgeschorteDagen: opgeschort, dagenOver, stand, uitleg };
}

/** Vandaag in Nederland (yyyy-mm-dd). */
export function vandaagInNederland(nu: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Amsterdam" }).format(nu);
}

// ---------------------------------------------------------------------------
// Wat het platform geeft
// ---------------------------------------------------------------------------

export interface Persoonsverwijzing {
  sub: string;
  naam?: string;
}

export interface Procedure {
  id: string;
  soort: Proceduresoort;
  /** Het dossier (een aggregatie) waarin de stukken staan. */
  dossier: string;
  dossierTitel?: string;
  kenmerk?: string | null;
  onderwerp?: string | null;
  ontvangen: string;
  stap: string;
  verdaagd: boolean;
  verdaagdReden?: string | null;
  opschortingen: Opschorting[];
  besloten?: string | null;
  afgerond?: string | null;
  coordinator?: Persoonsverwijzing | null;
  behandelaar?: Persoonsverwijzing | null;
  aangemaakt: string;
  aangemaaktDoor: Persoonsverwijzing;
  termijn: WooTermijn;
  /** Hoeveel taken open of bezig zijn, en hoeveel klaar. */
  takenOpen: number;
  takenKlaar: number;
}

export interface Taak {
  id: string;
  procedure?: string | null;
  /** Het dossier of bestand waarover de taak gaat. */
  object?: string | null;
  objectTitel?: string | null;
  soort: Taaksoort;
  titel: string;
  toelichting?: string | null;
  aan: { soort: "medewerker" | "werkgroep"; id: string; naam?: string };
  deadline?: string | null;
  status: Taakstatus;
  aangemaakt: string;
  aangemaaktDoor: Persoonsverwijzing;
  afgehandeld?: string | null;
  afgehandeldDoor?: Persoonsverwijzing | null;
  uitkomst?: string | null;
  /** Gezet in de lijst "voor mij": de procedure (soort, kenmerk) en de uiterste datum. */
  procedureKenmerk?: string | null;
  procedureUiterlijk?: string | null;
}

export interface Werkgroep {
  id: string;
  naam: string;
  omschrijving?: string | null;
  leden: Persoonsverwijzing[];
}

export interface Procedurelog {
  op: string;
  door: Persoonsverwijzing;
  soort: string;
  tekst: string;
}

export interface ProcedureDetail extends Procedure {
  taken: Taak[];
  logboek: Procedurelog[];
}

// ---------------------------------------------------------------------------
// Openbaarmaking: beoordeling per stuk, weigeringsgronden, inventarislijst
// (OA-ontwerp woo, fase 2)
// ---------------------------------------------------------------------------

/**
 * De weigeringsgronden van de Woo: artikel 5.1 lid 1 (absoluut), lid 2
 * (relatief, met belangenafweging), lid 5 (onevenredige benadeling) en
 * artikel 5.2 (persoonlijke beleidsopvattingen). De code is zoals in de
 * praktijk bij een gelakte passage: 5.1.2.e = artikel 5.1, tweede lid, onder e.
 */
export interface WooGrond {
  code: string;
  /** Kort, voor in een keuzelijst. */
  naam: string;
  omschrijving: string;
  absoluut: boolean;
}

export const WOO_GRONDEN: WooGrond[] = [
  { code: "5.1.1.a", naam: "Eenheid van de Kroon", omschrijving: "De eenheid van de Kroon in gevaar brengen.", absoluut: true },
  { code: "5.1.1.b", naam: "Veiligheid van de Staat", omschrijving: "De veiligheid van de Staat schaden.", absoluut: true },
  { code: "5.1.1.c", naam: "Vertrouwelijke bedrijfsgegevens", omschrijving: "Bedrijfs- en fabricagegegevens die vertrouwelijk aan de overheid zijn meegedeeld.", absoluut: true },
  { code: "5.1.1.d", naam: "Bijzondere persoonsgegevens", omschrijving: "Bijzondere persoonsgegevens of persoonsgegevens van strafrechtelijke aard (AVG art. 9 en 10).", absoluut: true },
  { code: "5.1.1.e", naam: "Identificatienummers", omschrijving: "Nummers die bij wet zijn voorgeschreven om personen te identificeren, zoals het BSN.", absoluut: true },
  { code: "5.1.2.a", naam: "Internationale betrekkingen", omschrijving: "De betrekkingen van Nederland met andere landen, staten en internationale organisaties.", absoluut: false },
  { code: "5.1.2.b", naam: "Economische of financiële belangen", omschrijving: "De economische of financiële belangen van de Staat, andere publiekrechtelijke lichamen of bestuursorganen.", absoluut: false },
  { code: "5.1.2.c", naam: "Opsporing en vervolging", omschrijving: "De opsporing en vervolging van strafbare feiten.", absoluut: false },
  { code: "5.1.2.d", naam: "Inspectie, controle en toezicht", omschrijving: "De inspectie, controle en het toezicht door bestuursorganen.", absoluut: false },
  { code: "5.1.2.e", naam: "Persoonlijke levenssfeer", omschrijving: "De eerbiediging van de persoonlijke levenssfeer.", absoluut: false },
  { code: "5.1.2.f", naam: "Concurrentiegevoelige gegevens", omschrijving: "Andere concurrentiegevoelige bedrijfs- en fabricagegegevens.", absoluut: false },
  { code: "5.1.2.g", naam: "Milieu", omschrijving: "De bescherming van het milieu waarop de informatie betrekking heeft.", absoluut: false },
  { code: "5.1.2.h", naam: "Beveiliging", omschrijving: "De beveiliging van personen en bedrijven en het voorkomen van sabotage.", absoluut: false },
  { code: "5.1.2.i", naam: "Goed functioneren", omschrijving: "Het goed functioneren van de Staat, andere publiekrechtelijke lichamen of bestuursorganen.", absoluut: false },
  { code: "5.1.5", naam: "Onevenredige benadeling", omschrijving: "In uitzonderlijke gevallen: onevenredige benadeling van een ander belang (niet voor milieu-informatie).", absoluut: false },
  { code: "5.2.1", naam: "Persoonlijke beleidsopvattingen", omschrijving: "Persoonlijke beleidsopvattingen in stukken voor intern beraad (niet: feiten, prognoses, beleidsalternatieven).", absoluut: false },
];
export const WOO_GROND = Object.fromEntries(WOO_GRONDEN.map((g) => [g.code, g])) as Record<string, WooGrond>;
export const isWooGrond = (code: unknown): code is string => typeof code === "string" && code in WOO_GROND;

/**
 * Het voorstel van de assistent per soort persoonsgegeven; null = in een
 * Woo-besluit gewoonlijk niet gelakt (een organisatie, een bedrag, een datum)
 * en dus niet standaard. De behandelaar beslist per passage.
 */
export const WOO_GROND_VOOR_SOORT: Record<PiiSoort, string | null> = {
  naam: "5.1.2.e",
  adres: "5.1.2.e",
  plaats: null,
  organisatie: null,
  datum: null,
  geboortedatum: "5.1.2.e",
  bsn: "5.1.1.e",
  iban: "5.1.2.e",
  bedrag: null,
  telefoon: "5.1.2.e",
  "e-mail": "5.1.2.e",
  kenteken: "5.1.2.e",
  zaaknummer: null,
  identiteitsbewijs: "5.1.1.e",
  rijbewijs: "5.1.1.e",
  "kvk-nummer": null,
  "btw-nummer": null,
  "ip-adres": "5.1.2.e",
  gezondheid: "5.1.1.d",
  religie: "5.1.1.d",
  etniciteit: "5.1.1.d",
  biometrie: "5.1.1.d",
  strafrechtelijk: "5.1.1.d",
  overig: "5.1.2.e",
};

export const WOO_BEOORDELINGEN = ["openbaar", "deels-openbaar", "niet-openbaar", "reeds-openbaar"] as const;
export type WooBeoordeling = (typeof WOO_BEOORDELINGEN)[number];
export const WOO_BEOORDELINGNAAM: Record<WooBeoordeling, string> = {
  openbaar: "Openbaar",
  "deels-openbaar": "Deels openbaar",
  "niet-openbaar": "Niet openbaar",
  "reeds-openbaar": "Reeds openbaar",
};

/** Een gelakte passage: welke plaatshouder, welke soort, welke grond, hoe vaak. */
export interface WooPassage {
  /** Zoals in de tekst, zonder de grond: "PERSOON 1". */
  plaatshouder: string;
  soort: PiiSoort;
  grond: string;
  aantal: number;
}

/**
 * Een keuze van de behandelaar per passage, die de herkenning overstijgt:
 * een andere grond, of niet lakken (null). Sleutel: de plaatshouder.
 */
export type WooKeuzes = Record<string, string | null>;

/** Iets wat de herkenning miste, overal in het stuk te lakken. */
export interface WooExtra {
  tekst: string;
  grond: string;
}

/** Het label in de tekst: de plaatshouder met de grond. */
export const wooLabel = (plaatshouder: string, grond: string) => `[${plaatshouder} · ${grond}]`;

/** De beoordeling van één stuk voor de openbaarmaking. */
export interface WooStuk {
  procedure: string;
  object: string;
  objectTitel?: string | null;
  /** De versie die is beoordeeld. */
  versie: number;
  /** Is het stuk sindsdien gewijzigd (een nieuwere versie)? Dan opnieuw beoordelen. */
  verouderd?: boolean;
  beoordeling: WooBeoordeling;
  status: "concept" | "bevestigd";
  passages: WooPassage[];
  keuzes: WooKeuzes;
  extra: WooExtra[];
  /** Bij niet of reeds openbaar: de gronden of waar het al staat. */
  gronden: string[];
  toelichting?: string | null;
  beoordeeld: string;
  beoordeeldDoor: Persoonsverwijzing;
  bevestigd?: string | null;
  bevestigdDoor?: Persoonsverwijzing | null;
}

/** Een stuk in het Woo-dossier (ook in een map daarin), met zijn beoordeling. */
export interface WooDossierStuk {
  object: string;
  titel: string;
  datum?: string | null;
  formaat?: string | null;
  /** De laatste versie. */
  versie: number;
  /** Verplichte metadatavelden die nog leeg zijn. */
  ontbreekt: string[];
  /** Heeft de beoordeelde (of vastgezette) versie een gelakte (geanonimiseerde) weergave? */
  geanonimiseerd: boolean;
  beoordeling?: WooStuk | null;
  /** In de map van het dossier, of opgenomen via een verwijzing naar een vaste versie (fase 3). */
  via?: "dossier" | "verwijzing";
  /** Bij een verwijzing: de laatste versie van het stuk, als die nieuwer is dan de vastgezette. */
  nieuwereVersie?: number | null;
}

/** Wat het paneel bij een concept meegeeft. */
export interface WooStukInvoer {
  versie: number;
  beoordeling: WooBeoordeling;
  passages?: WooPassage[];
  keuzes?: WooKeuzes;
  extra?: WooExtra[];
  gronden?: string[];
  toelichting?: string | null;
}

/** Alle gronden die bij een stuk zijn toegepast, op volgorde van de wet. */
export function grondenVan(s: Pick<WooStuk, "beoordeling" | "passages" | "gronden">): string[] {
  const set = new Set<string>(s.gronden);
  if (s.beoordeling === "deels-openbaar") for (const p of s.passages) set.add(p.grond);
  const volgorde = WOO_GRONDEN.map((g) => g.code);
  return [...set].filter(isWooGrond).sort((a, b) => volgorde.indexOf(a) - volgorde.indexOf(b));
}

export interface InventarisRegel {
  nummer: number;
  object: string;
  titel: string;
  datum?: string | null;
  beoordeling: WooBeoordeling | "niet-beoordeeld";
  gronden: string[];
  toelichting?: string | null;
  status: WooStuk["status"] | "niet-beoordeeld";
}

/** De inventarislijst: één regel per stuk in het dossier, op datum en titel. */
export function maakInventaris(stukken: { object: string; titel: string; datum?: string | null }[], beoordelingen: WooStuk[]): InventarisRegel[] {
  const per = new Map(beoordelingen.map((b) => [b.object, b]));
  return [...stukken]
    .sort((a, b) => (a.datum ?? "").localeCompare(b.datum ?? "") || a.titel.localeCompare(b.titel, "nl"))
    .map((s, i) => {
      const b = per.get(s.object);
      return {
        nummer: i + 1,
        object: s.object,
        titel: s.titel,
        datum: s.datum ?? null,
        beoordeling: b?.beoordeling ?? "niet-beoordeeld",
        gronden: b ? grondenVan(b) : [],
        toelichting: b?.toelichting ?? null,
        status: b?.status ?? "niet-beoordeeld",
      };
    });
}

const csvVeld = (w: string) => (/[;"\n\r]/.test(w) ? `"${w.replace(/"/g, '""')}"` : w);

/** Als CSV (puntkomma, zoals Excel in het Nederlands verwacht), met een BOM. */
export function inventarisCsv(regels: InventarisRegel[]): string {
  const kop = ["Nr.", "Titel", "Datum", "Beoordeling", "Weigeringsgronden", "Toelichting", "Identificatie"];
  const r = regels.map((x) => [String(x.nummer), x.titel, x.datum ?? "", x.beoordeling === "niet-beoordeeld" ? "Niet beoordeeld" : WOO_BEOORDELINGNAAM[x.beoordeling], x.gronden.join(", "), x.toelichting ?? "", x.object]);
  return "\uFEFF" + [kop, ...r].map((rij) => rij.map(csvVeld).join(";")).join("\r\n") + "\r\n";
}

const esc = (w: string) => w.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Als html-document: om af te drukken, als PDF/A vast te leggen en bij het besluit te voegen. */
export function inventarisHtml(regels: InventarisRegel[], kop: { titel: string; kenmerk?: string | null; onderwerp?: string | null; datum: string }, zoekslagen: Zoekslag[] = []): string {
  const gebruikt = WOO_GRONDEN.filter((g) => regels.some((r) => r.gronden.includes(g.code)));
  const rijen = regels
    .map(
      (r) =>
        `<tr><td>${r.nummer}</td><td>${esc(r.titel)}</td><td>${esc(r.datum ?? "")}</td><td>${r.beoordeling === "niet-beoordeeld" ? "<em>niet beoordeeld</em>" : esc(WOO_BEOORDELINGNAAM[r.beoordeling])}</td><td>${esc(r.gronden.join(", "))}</td><td>${esc(r.toelichting ?? "")}</td></tr>`,
    )
    .join("\n");
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><title>${esc(kop.titel)}</title>
<style>body{font-family:sans-serif;font-size:10pt;margin:2cm}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eee}h1{font-size:14pt}dl{display:grid;grid-template-columns:max-content 1fr;gap:2px 12px}dt{font-weight:bold}</style>
</head><body>
<h1>${esc(kop.titel)}</h1>
<p>${kop.kenmerk ? `Kenmerk ${esc(kop.kenmerk)} · ` : ""}${esc(kop.datum)}</p>
${kop.onderwerp ? `<p>${esc(kop.onderwerp)}</p>` : ""}
<table><thead><tr><th>Nr.</th><th>Titel</th><th>Datum</th><th>Beoordeling</th><th>Weigeringsgronden</th><th>Toelichting</th></tr></thead>
<tbody>
${rijen}
</tbody></table>
${gebruikt.length ? `<h2>Toegepaste weigeringsgronden (Wet open overheid)</h2><dl>${gebruikt.map((g) => `<dt>${g.code}</dt><dd>${esc(g.omschrijving)}</dd>`).join("")}</dl>` : ""}
${zoekslagen.length ? `<h2>Zoekslagen</h2><p>Zo is gezocht naar de documenten die onder het verzoek vallen.</p><table><thead><tr><th>Datum</th><th>Zoekvraag</th><th>Filters</th><th>Gezocht in</th><th>Resultaten</th><th>Toegevoegd</th></tr></thead><tbody>${zoekslagen
    .map((z) => `<tr><td>${esc(z.op.slice(0, 10))}</td><td>${esc(z.vraag)}</td><td>${esc(Object.entries(z.filters).map(([k, v]) => `${k}: ${v}`).join(", "))}</td><td>${esc(z.bronnen.join(", "))}</td><td>${z.aantal}</td><td>${z.toegevoegd}</td></tr>`)
    .join("")}</tbody></table>` : ""}
</body></html>
`;
}
