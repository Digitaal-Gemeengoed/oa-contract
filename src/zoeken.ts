/**
 * Zoeken (OA-ontwerp woo, fase 3), zoals de zoekpagina in de XENA-demo:
 * zoeken om te bewerken of voor een Woo-verzoek, in het register (en de
 * zoekindex), op de eigen schijven en, als de gemeente die heeft, in een
 * centrale zoekindex (Apache OpenSearch of Apache Solr).
 *
 * Een Woo-dossier bevat verwijzingen naar een vaste versie, geen kopieën:
 * elk stuk blijft op zijn eigen plek, in zijn eigen dossier of zaak.
 */

export const ZOEKDOELEN = ["bewerken", "woo"] as const;
export type Zoekdoel = (typeof ZOEKDOELEN)[number];
export const ZOEKDOELNAAM: Record<Zoekdoel, string> = { bewerken: "Zoeken om te bewerken", woo: "Zoeken voor een Woo-verzoek" };

export const ZOEKSORTERINGEN = ["relevantie", "gewijzigd", "naam"] as const;
export type Zoeksortering = (typeof ZOEKSORTERINGEN)[number];
export const ZOEKSORTERINGNAAM: Record<Zoeksortering, string> = { relevantie: "Relevantie", gewijzigd: "Laatst gewijzigd", naam: "Naam" };

export const BESCHERMINGEN = ["legal-hold", "bewaartermijn", "woo", "versleuteld"] as const;
export type Bescherming = (typeof BESCHERMINGEN)[number];
export const BESCHERMINGNAAM: Record<Bescherming, string> = {
  "legal-hold": "Legal hold",
  bewaartermijn: "Onder bewaartermijn",
  woo: "Vastgezet voor Woo",
  versleuteld: "Versleuteld",
};

/** De velden van de zoektaal (naam:, door:, soort:, dossier:), zoals in de demo. */
export const ZOEKVELDEN = { naam: "naam", name: "naam", door: "door", by: "door", soort: "soort", type: "soort", dossier: "dossier" } as const;
export type Zoekveld = (typeof ZOEKVELDEN)[keyof typeof ZOEKVELDEN];

export interface Zoekdelen {
  /** Woorden en zinnen ("tussen aanhalingstekens") die erin moeten staan. */
  woorden: string[];
  /** -woord: mag er niet in staan. */
  uitsluiten: string[];
  /** naam:… door:… soort:… dossier:… (met - ervoor: juist niet). */
  velden: { veld: Zoekveld; waarde: string; niet: boolean }[];
}

/**
 * De zoektaal: woorden, "een zin", -uitsluiten en velden (naam:, door:,
 * soort:, dossier:). Alles in kleine letters; een onbekend veld is een woord.
 */
export function parseerZoekvraag(q: string): Zoekdelen {
  const uit: Zoekdelen = { woorden: [], uitsluiten: [], velden: [] };
  const re = /(-?)(?:([A-Za-z]+):)?(?:"([^"]*)"|(\S+))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(q ?? ""))) {
    const waarde = (m[3] !== undefined ? m[3] : m[4]!).replace(/"/g, "").toLowerCase().trim();
    if (!waarde) continue;
    const veld = m[2] ? (ZOEKVELDEN as Record<string, Zoekveld>)[m[2].toLowerCase()] : undefined;
    if (veld) uit.velden.push({ veld, waarde, niet: m[1] === "-" });
    else (m[1] === "-" ? uit.uitsluiten : uit.woorden).push(m[2] ? `${m[2].toLowerCase()}:${waarde}` : waarde);
  }
  return uit;
}

/** De tekst voor een zoekindex: alleen de woorden en zinnen (velden en uitsluitingen past het register toe). */
export function indexTekst(d: Zoekdelen): string {
  return d.woorden.map((w) => (/\s/.test(w) ? `"${w}"` : w)).join(" ");
}

/** Past een tekst (naam, kenmerken, inhoud) bij de woorden en uitsluitingen? */
export function pastBij(d: Pick<Zoekdelen, "woorden" | "uitsluiten">, tekst: string): boolean {
  const t = tekst.toLowerCase();
  return d.woorden.every((w) => t.includes(w)) && !d.uitsluiten.some((w) => t.includes(w));
}

export interface Facetwaarde {
  waarde: string;
  aantal: number;
}
export interface Facet {
  veld: "formaat" | "objecttype" | "informatiecategorie" | "vertrouwelijkheid" | "classificatie" | "bescherming" | "door";
  naam: string;
  waarden: Facetwaarde[];
}

/** Een bestand op een eigen schijf (de verkenner, Nextcloud), gevonden op naam. */
export interface SchijfTreffer {
  /** Waarmee de werkomgeving het bestand kent (kenmerk van de brug, fileid in Nextcloud). */
  id: string;
  naam: string;
  map: string;
  isMap: boolean;
  formaat?: string | null;
  /** Seconden sinds 1970. */
  gewijzigd?: number;
  /** Staat het in het platform (de afdruk in het bestand)? */
  identificatie?: string | null;
  /** De schijf, zoals de medewerker die kent. */
  schijf?: string;
}

/** Een treffer uit een centrale zoekindex van de gemeente. */
export interface CentraalTreffer {
  bron: string;
  bronNaam: string;
  titel: string;
  url?: string | null;
  fragment?: string | null;
  /** De identificatie in het register, als de bron die kent: dan kan het in een Woo-dossier. */
  identificatie?: string | null;
  gewijzigd?: string | null;
  score: number;
}
export interface CentraalAntwoord {
  treffers: CentraalTreffer[];
  /** Per bron: gelukt, of de fout (een bron die niet antwoordt, houdt de rest niet tegen). */
  bronnen: { id: string; naam: string; aantal: number; fout?: string }[];
}

// ---------------------------------------------------------------------------
// Verwijzingen in een Woo-dossier en de zoekslag
// ---------------------------------------------------------------------------

export const WOO_VERWIJZINGSTATUSSEN = ["opgenomen", "wacht-op-eigenaar", "bezwaar"] as const;
export type WooVerwijzingStatus = (typeof WOO_VERWIJZINGSTATUSSEN)[number];
export const WOO_VERWIJZINGNAAM: Record<WooVerwijzingStatus, string> = {
  opgenomen: "Opgenomen",
  "wacht-op-eigenaar": "Wacht op de eigenaar",
  bezwaar: "Bezwaar van de eigenaar",
};

/** Een stuk dat in het Woo-dossier is opgenomen zonder er te staan: een verwijzing naar een vaste versie. */
export interface WooVerwijzing {
  procedure: string;
  object: string;
  objectTitel?: string | null;
  /** De vastgezette versie. */
  versie: number;
  /** De laatste versie van het stuk, als die nieuwer is. */
  nieuwereVersie?: number | null;
  status: WooVerwijzingStatus;
  toegevoegd: string;
  door: { sub: string; naam?: string };
  /** De eigenaar (maker), als die om toestemming is gevraagd. */
  eigenaar?: { sub: string; naam?: string } | null;
  taak?: string | null;
  /** Wat de eigenaar antwoordde, of waarom toch opgenomen. */
  uitkomst?: string | null;
}

/** Een zoekslag: hoe er is gezocht, om later te kunnen verantwoorden dat de zoektocht volledig was. */
export interface Zoekslag {
  id: string;
  procedure: string;
  vraag: string;
  filters: Record<string, string>;
  /** Waar gezocht: register, schijven, en welke centrale bronnen. */
  bronnen: string[];
  aantal: number;
  toegevoegd: number;
  op: string;
  door: { sub: string; naam?: string };
}

export interface ZoekslagInvoer {
  vraag: string;
  filters?: Record<string, string>;
  bronnen: string[];
  aantal: number;
  toegevoegd?: number;
}

/** De gangbare voorstellen bij een Woo-verzoek: woorden uit het onderwerp (vijf letters of meer), zonder stopwoorden. */
export function zoektermenUit(tekst: string): string[] {
  const stop = new Set(["alle", "documenten", "informatie", "stukken", "verzoek", "woo-verzoek", "woo-dossier", "dossier", "over", "betreffende", "inzake", "omtrent", "waaronder", "bijzonder", "gemeente", "wet", "open", "overheid"]);
  const uit: string[] = [];
  for (const w of (tekst ?? "").split(/[^\p{L}\d-]+/u)) {
    if (w.length < 5 || stop.has(w.toLowerCase())) continue;
    if (!uit.some((x) => x.toLowerCase() === w.toLowerCase())) uit.push(w);
  }
  return uit.slice(0, 10);
}
