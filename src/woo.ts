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
