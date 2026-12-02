import type { Rol } from "./metadatamodellen.js";
import type { Bewaren, Classificatie } from "./classificatie.js";
import type { Bescherming, Facet, WooVerwijzingStatus, Zoekdoel, Zoeksortering } from "./zoeken.js";
/**
 * Het contract van de Office Assistent.
 *
 * De afspraak tussen werkomgeving (via de adapter), assistentkern,
 * integratielaag en platform. De kern kent dit contract en kent geen
 * werkomgevingen. Het contract kent inhoud en een aanduiding van het
 * formaat, verder niets.
 */

export const CONTRACT_VERSIE = "0.2.0";

// ---------------------------------------------------------------------------
// Inhoud
// ---------------------------------------------------------------------------

export type Formaat = "html" | "tekst" | "docx" | "xlsx" | "pptx" | "odt" | "ods" | "odp" | "pdf" | "eml";

/**
 * De html van een tekstverwerker volgt de opmaakprofielen: Kop 1 tot en met 6
 * worden <h1> tot en met <h6>. Een regel met het opmaakprofiel Titel wordt
 * <h1 data-oa-stijl="titel">: voor de structuur een kop 1, maar herkenbaar
 * als de titel van het document. Een adapter die zo'n element terugzet,
 * gebruikt weer het opmaakprofiel Titel.
 */
export const TITEL_ATTRIBUUT = "data-oa-stijl";
export const TITEL_WAARDE = "titel";

export interface Inhoud {
  formaat: Formaat;
  mediaType: string;
  /** "tekst" voor html en platte tekst, "base64" voor binaire formaten. */
  codering: "tekst" | "base64";
  data: string;
}

// ---------------------------------------------------------------------------
// Vermogens van een werkomgeving
// ---------------------------------------------------------------------------

/** De drie basisvermogens die elke adapter moet leveren. */
export const BASISVERMOGENS = ["inhoud-opleveren", "inhoud-vervangen", "tonen"] as const;

/** Optionele vermogens: zonder deze valt een functie zichtbaar terug. */
export const OPTIONELE_VERMOGENS = [
  "segment-vervangen",
  "in-beeld-melden",
  "plek-tonen",
  "opslaan-melden",
  "afdruk-schrijven",
  /** Het bestand zelf opleveren (docx, odt …), naast de html waarmee de assistent werkt. */
  "bestand-opleveren",
  /** Tekst in het hele document vervangen door andere tekst (anonimiseren bij de bron). */
  "tekst-vervangen",
  /** De tekst lezen die de medewerker in het document heeft geselecteerd. */
  "selectie-lezen",
  /**
   * Plaatshouders als gemarkeerd element in het document zetten, per plek
   * terugzetten en de plekken teruglezen (anonimiseren in het document).
   */
  "pii-markeren",
  /** Melden dat de medewerker in het document op een plaatshouder klikt. */
  "pii-klik",
  /** Een documenteigenschap schrijven die de medewerker ziet (bv. Versie). */
  "eigenschap-schrijven",
  /** De documenteigenschappen lezen: titel, auteur, trefwoorden … en de eigen eigenschappen. */
  "eigenschappen-lezen",
  /** Een standaardeigenschap schrijven (titel, onderwerp, trefwoorden, auteur …). */
  "standaardeigenschap-schrijven",
] as const;

/**
 * De standaardeigenschappen van een document, die elk programma kent en die
 * meegaan naar PDF/A (XMP) en zoekmachines. In Word: Bestand → Info →
 * Eigenschappen; in LibreOffice: Bestand → Eigenschappen → Beschrijving.
 * Niet elke werkomgeving kent ze allemaal (Word heeft geen taal en status
 * via Office.js, LibreOffice geen categorie en status): wat ontbreekt, slaat
 * de adapter over.
 */
export const STANDAARDEIGENSCHAPPEN = ["titel", "onderwerp", "trefwoorden", "auteur", "omschrijving", "categorie", "status", "taal"] as const;
export type Standaardeigenschap = (typeof STANDAARDEIGENSCHAPPEN)[number];

export interface Documenteigenschappen {
  standaard: Partial<Record<Standaardeigenschap, string>>;
  /** Eigen (aangepaste) eigenschappen, zoals Identificatie en Versie. */
  eigen: Record<string, string>;
}

export type Basisvermogen = (typeof BASISVERMOGENS)[number];
export type OptioneelVermogen = (typeof OPTIONELE_VERMOGENS)[number];
export type Vermogen = Basisvermogen | OptioneelVermogen;

export interface Werkomgeving {
  id: string;
  naam: string;
  vermogens: Vermogen[];
  /** De versie van het programma, zoals "16.0.18129" of "LibreOffice 24.2.7.2" (Archiefregeling 2026, art. 2.8). */
  versie?: string;
  /** Het besturingssysteem of platform, zoals "Win32", "Mac" of "Linux x86_64". */
  platform?: string;
}

/**
 * Waarmee een versie is gemaakt en vastgelegd (Archiefregeling 2026, art. 2.8
 * onder a: hardware, besturingsprogrammatuur en toepassingsprogrammatuur).
 * De werkomgeving meldt de assistent; het platform vult zichzelf aan.
 */
export interface Omgeving {
  werkomgeving?: Pick<Werkomgeving, "id" | "naam" | "versie" | "platform">;
  /** De browser of webview waarin het paneel draaide (user agent). */
  browser?: string;
  /** Het platform dat de versie vastlegde, en de omgeving waarop het draaide. */
  platform?: { naam: string; versie: string; runtime: string; os: string };
}

/** De laatste integriteitscontrole van een versie (Archiefregeling 2026, art. 2.8 onder b). */
export interface Integriteitscontrole {
  gecontroleerd: string;
  /** ok: de inhoud klopt met de vastgelegde sha256; afwijkend: niet; onleesbaar: niet te lezen of te ontsleutelen. */
  resultaat: "ok" | "afwijkend" | "onleesbaar";
}

/** Een plek in het document, zoals de adapter die begrijpt. */
export interface Plek {
  /** Pad naar een element, bv. "body/1/3" (kindindices vanaf body). */
  pad: string;
  /** Leesbare omschrijving, bv. "Afbeelding in alinea 4". */
  beschrijving: string;
  /**
   * Tekst om de plek op te zoeken, als er geen pad is (pad leeg): bij een
   * bevinding uit het bestand in plaats van uit de html.
   */
  fragment?: string;
}

/** Wat een melding in de werkomgeving zegt. */
export interface Melding {
  soort: "info" | "succes" | "waarschuwing" | "fout";
  tekst: string;
}

/**
 * De adapter: de dunne schakel tussen één werkomgeving en de assistent.
 * Levert de inhoud, neemt haar terug en zegt wat de omgeving kan.
 * Heeft geen sleutels, geen tokens en geen gegevens.
 */
export interface Adapter {
  werkomgeving(): Werkomgeving;

  // Basisvermogens
  leverInhoud(): Promise<Inhoud>;
  vervangInhoud(inhoud: Inhoud): Promise<void>;
  toon(melding: Melding): void;

  // Optionele vermogens; afwezig = niet aanwezig in deze werkomgeving
  vervangSegment?(plek: Plek, html: string): Promise<void>;
  toonPlek?(plek: Plek): void;
  bijInBeeld?(terugroep: (plekken: string[]) => void): () => void;
  bijOpslaan?(terugroep: () => void): () => void;
  /** Schrijft de identificatie in het bestand, zodat het herkenbaar blijft buiten het platform. */
  schrijfAfdruk?(afdruk: Afdruk): Promise<void>;
  leesAfdruk?(): Promise<Afdruk | null>;
  /**
   * Dit exemplaar verwijderen (een bestand in de verkenner): het stuk is in
   * het platform vernietigd of overgebracht, en deze kopie hoort er niet meer.
   */
  verwijderKopie?(): Promise<void>;
  /**
   * De werkomgeving is een map (de verkenner): het paneel toont dan de
   * aggregatie (map, dossier of zaak) in plaats van een stuk.
   */
  isMap?(): boolean;
  /** Bij een map: de bestanden en mappen erin, met hun identificatie als ze in het platform staan. */
  mapInhoud?(): Promise<BestandInMap[]>;
  /** Bij een bestand: de dichtstbijzijnde geregistreerde map waar het in staat. */
  mapVanBestand?(): Promise<MapVanBestand | null>;
  /**
   * Het bestand zoals de werkomgeving het bewaart (docx, odt …), base64. Het
   * platform legt dat vast als de versie; de html uit leverInhoud gaat mee
   * als weergave. Zonder dit vermogen is de html zelf de versie.
   *
   * Met voorkeur "ooxml" liever docx, xlsx of pptx (voor de
   * toegankelijkheidscontrole van het bestand); kan de werkomgeving dat
   * niet, dan het gewone formaat.
   */
  leverBestand?(voorkeur?: "ooxml"): Promise<Inhoud>;
  /**
   * Vervangt overal in het document (ook in tabellen, op elk blad of elke
   * dia) de tekst `van` door `naar`, als heel woord en hoofdlettergevoelig.
   * Geeft het aantal vervangingen terug. De opmaak blijft zoveel als de
   * werkomgeving toelaat.
   */
  vervangTekst?(paren: { van: string; naar: string }[]): Promise<number>;
  /** De geselecteerde tekst in het document; leeg als er niets is geselecteerd. */
  leesSelectie?(): Promise<string>;

  // --- Anonimiseren in het document ("pii-markeren", "pii-klik") ---------

  /**
   * Vervangt elke waarde (als heel woord) door zijn plaatshouder, als
   * gemarkeerd element in het document: gekleurd naar het PPL-niveau en,
   * zolang `voorvertoning`, gestippeld. Geeft de nieuwe plekken terug.
   */
  markeerPii?(markeringen: PiiMarkering[]): Promise<PiiPlek[]>;
  /** Alle plaatshouders die nu in het document staan, in de volgorde van het document. */
  leesPiiPlekken?(): Promise<PiiPlek[]>;
  /** Zet op deze plekken de oorspronkelijke tekst terug (en haalt de markering weg). */
  herstelPii?(plekken: { plek: string; waarde: string }[]): Promise<void>;
  /** Na bevestigen: de markering is geen voorvertoning meer. */
  zetPiiDefinitief?(): Promise<void>;
  /**
   * Een andere kleur (niveau) voor alle plekken van een plaatshouder, na een
   * andere grondslag. Zonder deze functie zet de kern de plekken terug en
   * markeert ze opnieuw.
   */
  herkleurPii?(plaatshouder: string, ppl: Ppl): Promise<void>;
  toonPiiPlek?(plek: string): void;
  /**
   * Tijdelijk de originele waarden in de tekst in plaats van de plaatshouders
   * (alleen voor wie het niveau heeft). Het document gaat op alleen-lezen en
   * kan zo niet worden opgeslagen, geëxporteerd of afgedrukt; de werkomgeving
   * weigert in die tijd ook alles wat de inhoud leest of wijzigt. Alleen voor
   * een opgeslagen, ongewijzigd document. Geeft het aantal plekken.
   */
  toonPiiOriginelen?(waarden: { plaatshouder: string; waarde: string }[]): Promise<number>;
  /** De plaatshouders terug en het document weer bewerkbaar. */
  verbergPiiOriginelen?(): Promise<void>;
  /** Staan de originelen nu in de tekst (bijvoorbeeld na het heropenen van het paneel)? */
  piiOriginelenZichtbaar?(): Promise<boolean>;
  /** Meldt een klik op een plaatshouder in het document; geeft een functie om te stoppen. */
  bijPiiKlik?(terugroep: (plek: PiiPlek) => void): () => void;
  /** Een documenteigenschap die de medewerker in het bestand ziet ("eigenschap-schrijven"). */
  schrijfDocumenteigenschap?(naam: string, waarde: string): Promise<void>;
  /** Alle documenteigenschappen ("eigenschappen-lezen"). */
  leesEigenschappen?(): Promise<Documenteigenschappen>;
  /** Eén standaardeigenschap ("standaardeigenschap-schrijven"); leeg maakt haar leeg. */
  schrijfStandaardeigenschap?(naam: Standaardeigenschap, waarde: string): Promise<void>;
}

/** Wat de werkomgeving in het document zet. */
export interface PiiMarkering {
  van: string;
  plaatshouder: string;
  /** Bepaalt de kleur: 1 art. 6, 2 art. 9, 3 art. 10. */
  ppl: Ppl;
  voorvertoning: boolean;
}

/** Eén plek in het document waar een plaatshouder staat. */
export interface PiiPlek {
  /** Kenmerk van deze plek in het document (uniek binnen het document). */
  plek: string;
  plaatshouder: string;
  voorvertoning: boolean;
}

export function heeftVermogen(w: Werkomgeving, v: Vermogen): boolean {
  return w.vermogens.includes(v);
}

/** Toets of een adapter de basisvermogens levert. */
export function voldoetAanContract(w: Werkomgeving): { voldoet: boolean; ontbreekt: Basisvermogen[] } {
  const ontbreekt = BASISVERMOGENS.filter((v) => !w.vermogens.includes(v));
  return { voldoet: ontbreekt.length === 0, ontbreekt };
}

// ---------------------------------------------------------------------------
// Afdruk: wat het bestand van het platform meedraagt
// ---------------------------------------------------------------------------

export interface Afdruk {
  identificatie: string;
  versie: number;
  objecttype: string;
  /**
   * De versie van het objecttype (het metadatamodel) waarmee het stuk is
   * vastgelegd, en de naam van dat model. Zo blijft ook buiten het platform
   * zichtbaar welke velden voor dit bestand gelden.
   */
  objecttypeVersie?: number;
  model?: string;
}

// ---------------------------------------------------------------------------
// Bevindingen (signaleren beslist niets en legt niets vast)
// ---------------------------------------------------------------------------

export type Module =
  | "metadateren"
  | "toegankelijkheid"
  | "persoonsgegevens"
  | "classificeren"
  | "waarmerken"
  | "workflow";

export interface Voorstel {
  beschrijving: string;
  /** Vervangende html voor het element op de plek, als herstel automatisch kan. */
  vervanging?: string;
  /** Het voorstel vraagt invoer van de medewerker, bv. een alternatieve tekst. */
  vraag?: { label: string; veld: string };
  /**
   * Het herstel schrijft een documenteigenschap in plaats van de inhoud te
   * wijzigen. Zonder waarde komt die uit het antwoord op de vraag.
   */
  eigenschap?: { naam: Standaardeigenschap; waarde?: string };
}

export interface Bevinding {
  id: string;
  module: Module;
  ernst: "fout" | "waarschuwing" | "advies";
  /** Norm of regel, bv. "WCAG 2.2 1.1.1" of "MDTO naam". */
  regel: string;
  melding: string;
  plek?: Plek;
  voorstel?: Voorstel;
  /** Waar de bevinding vandaan komt: de html van de werkomgeving (standaard) of het bestand zelf. */
  bron?: "inhoud" | "bestand";
}

// ---------------------------------------------------------------------------
// Informatieobjecten en objecttypen (platform)
// ---------------------------------------------------------------------------

export interface ObjecttypeVerwijzing {
  naam: string;
  versie: number;
}

/**
 * Een weergave van een versie: dezelfde inhoud in een andere vorm, zoals de
 * html waarmee de assistent werkt naast het originele docx-bestand (MDTO:
 * een bestand dat een representatie is van een ander bestand).
 */
export interface Weergave {
  formaat: Formaat;
  mediaType: string;
  grootte: number;
  sha256: string;
  /**
   * "weergave" (standaard): dezelfde inhoud in een andere vorm.
   * "geanonimiseerd": de weergave met persoonsgegevens afgeschermd, door een
   * medewerker bevestigd. Het origineel blijft ongewijzigd. Een versie kan
   * meer dan één geanonimiseerde weergave hebben (correcties); de hoogste
   * `volgnummer` geldt.
   */
  soort?: "weergave" | "geanonimiseerd";
  volgnummer?: number;
  /** Bij een duurzame weergave: het profiel, zoals "PDF/A-2b, PDF/UA-1" (Archiefregeling 2026, art. 2.9). */
  profiel?: string;
}

export interface Versie {
  nummer: number;
  sha256: string;
  grootte: number;
  mediaType: string;
  formaat: Formaat;
  vastgelegd: string;
  door: string;
  /** Andere vormen van deze versie; de versie zelf is het origineel. */
  weergaven?: Weergave[];
  /** Hoe de versie ontstond; ontbreekt = gewoon. */
  soort?: "gewoon" | "anonimisering" | "terugzetting";
  /** Bij anonimisering of terugzetting: de versie waar het van uitging. */
  bronversie?: number;
  /** Het niveau dat nodig is om deze versie te lezen (bevat persoonsgegevens); ontbreekt = 0. */
  ppl?: Ppl;
  /** Alleen nog voor informatiebeheer (rol beheerder). */
  beperkt?: boolean;
  /** Waarmee de versie is gemaakt (art. 2.8 Archiefregeling 2026). */
  omgeving?: Omgeving;
  /** De laatste integriteitscontrole; ontbreekt = nog niet gecontroleerd. */
  integriteit?: Integriteitscontrole;
  /**
   * Deze versie is vernietigd (alleen bij een persoonlijk stuk): inhoud,
   * weergaven en controlegetal zijn weg; nummer en tijdstip blijven.
   */
  vernietigd?: string;
}

/**
 * Zakelijk: een archiefstuk, met metadata volgens het objecttype, in het
 * archief en de zoekindex. Persoonlijk: buiten het archief en de Woo, geen
 * metadata, alleen zichtbaar voor wie het vastlegde. De medewerker kiest.
 */
export type Aard = "zakelijk" | "persoonlijk";

export interface Informatieobject {
  identificatie: string;
  /** Ontbreekt bij een platform zonder dit onderscheid: dan zakelijk. */
  aard?: Aard;
  gemeente: string;
  /** De naam van de gemeente, zoals "Gemeente Haarlem": de uitgever bij openbaarmaking. */
  gemeenteNaam?: string;
  objecttype: ObjecttypeVerwijzing;
  metadata: Record<string, unknown>;
  versies: Versie[];
  aangemaakt: string;
  aangemaaktDoor: string;
  /** De inhoud is versleuteld met een eigen sleutel per object (OA-ADR-008). */
  versleuteld?: boolean;
  /** Tijdstip waarop de sleutel is vernietigd; de inhoud is dan onleesbaar, de registratie blijft. */
  onleesbaarGemaakt?: string | null;
  /**
   * Het stuk is vernietigd of overgebracht: van het stuk is alleen de
   * identificatie over (en deze markering). Inhoud, versies, metadata en de
   * details in het logboek zijn weg.
   */
  vernietigd?: Vernietiging | null;
  /**
   * Legal hold: niet vernietigen en niet onleesbaar maken, ook niet na de
   * bewaartermijn. Met van: geërfd van die aggregatie (dit stuk zelf heeft er geen).
   */
  legalHold?: { sinds: string; van?: AggregatieVerwijzing } | null;
  /** Dit object is een aggregatie (map, dossier of zaak), zonder eigen inhoud. */
  aggregatie?: Aggregatieniveau | null;
  /** De aggregaties waar dit object in zit, de dichtstbijzijnde eerst. */
  onderdeelVan?: AggregatieVerwijzing[];
  /** Het stuk volgt de classificatie van zijn aggregatie niet: eigen classificatie, met de reden. */
  afwijking?: { reden: string; door: string; op: string } | null;
  /** Wat van de aggregatie komt: bepalend (classificatie, legal hold, minimale vertrouwelijkheid) of als voorstel. */
  geerfd?: Geerfd | null;
  /** Bij een aggregatie: hoeveel objecten er direct in zitten. */
  aantalOnderdelen?: number;
  /** De laatste vastlegging (gebeurtenis) bij dit object: wanneer en door wie. */
  laatsteWijziging?: { op: string; door: string | null } | null;
  /** De status uit de metadata (rol status), als het model die heeft. */
  status?: string | null;
  /** Per status de dag waarop het stuk die status voor het eerst kreeg. */
  statusdata?: Record<string, string>;
  classificatie?: Classificatie | null;
  /** Wat er met het stuk gebeurt en wanneer, uit de classificatie. */
  bewaren?: Bewaren | null;
  /** Vergrendeld: geen nieuwe versies meer, alleen wijzigingsvoorstellen. */
  vergrendeld?: { status: string } | null;
  /** Openstaande wijzigingsvoorstellen. */
  voorstellen?: number;
  /**
   * Alleen in het antwoord op het vastleggen van metadata: zoveel andere
   * stukken in dezelfde zaak of hetzelfde dossier kregen dezelfde status.
   */
  doorgegeven?: { status: string; aantal: number; rol: "zaak" | "dossier"; waarde: string };
}

export const AGGREGATIENIVEAUS = ["map", "dossier", "zaak"] as const;
export type Aggregatieniveau = (typeof AGGREGATIENIVEAUS)[number];

export interface AggregatieVerwijzing {
  identificatie: string;
  niveau: Aggregatieniveau;
  titel?: string | null;
}

/**
 * Wat een stuk van zijn aggregatie erft (OA-ontwerp aggregaties). Bepalend:
 * de classificatie en de bewaartermijn (tenzij het stuk met een reden afwijkt),
 * een legal hold en de minimale vertrouwelijkheid. Voorstel: beschrijvende
 * velden die het stuk zelf nog niet heeft (veldnaam in het schema van het stuk → waarde).
 */
export interface Geerfd {
  classificatie?: AggregatieVerwijzing;
  vertrouwelijkheid?: { minimum: string; van: AggregatieVerwijzing };
  voorstel?: Record<string, string>;
  van: AggregatieVerwijzing;
}

/** Een object in een aggregatie, zoals de inhoud van een aggregatie het toont. */
export interface AggregatieOnderdeel {
  identificatie: string;
  objecttype: string;
  titel: string | null;
  aggregatie?: Aggregatieniveau | null;
  /** Het stuk wijkt af van de classificatie van de aggregatie. */
  afwijking?: boolean;
  vernietigd?: string | null;
  /** Het formaat van de laatste versie (docx, pdf …), als het een stuk met inhoud is. */
  formaat?: string | null;
}

/** De aggregatie die een stuk in de verkenner omsluit (de dichtstbijzijnde map met een afdruk). */
export interface MapVanBestand {
  identificatie: string;
  naam: string;
}

/** Een bestand in een map, zoals de verkenner het ziet. */
export interface BestandInMap {
  naam: string;
  /** De identificatie uit de afdruk, als het bestand in het platform staat. */
  identificatie?: string;
  map?: boolean;
}

export interface Vernietiging {
  op: string;
  /** persoonlijk: door de maker; vernietiging: via een vernietigingslijst; overbrenging: naar een archiefdienst. */
  soort: "persoonlijk" | "vernietiging" | "overbrenging";
  /** Bij overbrenging: waarheen, en het kenmerk daar. */
  archiefdienst?: string;
  kenmerk?: string;
  /** De vernietigingslijst (verklaring van vernietiging of overbrenging). */
  lijst?: string;
}

/**
 * Een lijst van zakelijke stukken om te vernietigen (bewaartermijn verstreken,
 * waardering vernietigen) of over te brengen (blijvend bewaren). Opgesteld en
 * goedgekeurd door informatiebeheer; na uitvoeren is ze de verklaring van
 * vernietiging (of overbrenging): per stuk identificatie, objecttype, klasse
 * en datum, zonder titel of inhoud.
 */
export interface Vernietigingslijst {
  id: string;
  soort: "vernietiging" | "overbrenging";
  status: "concept" | "goedgekeurd" | "afgewezen" | "uitgevoerd";
  toelichting?: string | null;
  opgesteld: string;
  opgesteldDoor: { sub: string; naam?: string };
  beoordeeld?: string | null;
  beoordeeldDoor?: { sub: string; naam?: string } | null;
  beoordeling?: string | null;
  uitgevoerd?: string | null;
  archiefdienst?: string | null;
  kenmerk?: string | null;
  regels: Vernietigingsregel[];
}

export interface Vernietigingsregel {
  object: string;
  objecttype: string;
  /** Tot het uitvoeren: om het stuk te herkennen. Daarna weg. */
  titel?: string | null;
  resultaat: string;
  klasse: string;
  waardering: string;
  archiefactiedatum?: string | null;
  /** Na uitvoeren: vernietigd (of overgebracht), of overgeslagen met de reden. */
  uitkomst?: "vernietigd" | "overgebracht" | "overgeslagen" | null;
  reden?: string | null;
  op?: string | null;
}

/** Instellingen per gemeente voor bewaren en vernietigen (beheerportaal). */
export interface Bewaarinstellingen {
  /** De maker mag een persoonlijk stuk vernietigen. */
  persoonlijkVernietigen: boolean;
  /** De maker mag één versie van een persoonlijk stuk vernietigen. */
  persoonlijkeVersieVernietigen: boolean;
  /** Een vernietigingslijst keurt een ander goed dan wie haar opstelde. */
  vierOgen: boolean;
  /** De bewaartermijn en legal hold ook in de opslag zetten (S3 Object Lock). */
  bewaartermijnInOpslag: boolean;
  /**
   * Woo: vóór een stuk in een Woo-dossier komt, de eigenaar (de maker) om
   * toestemming vragen, met een taak (OA-ontwerp woo, fase 3).
   */
  wooToestemmingEigenaar: boolean;
}

export const STANDAARD_BEWAARINSTELLINGEN: Bewaarinstellingen = {
  persoonlijkVernietigen: true,
  persoonlijkeVersieVernietigen: true,
  vierOgen: true,
  bewaartermijnInOpslag: true,
  wooToestemmingEigenaar: false,
};

/** Een wijziging aan een vergrendeld stuk, ter beoordeling door een vrijgever. */
export interface Wijzigingsvoorstel {
  id: string;
  object: string;
  /** Titel van het stuk (rol titel), om het in een lijst te herkennen. */
  titel?: string;
  /** De versie waarop het voorstel voortbouwt. */
  bronversie: number;
  reden: string;
  door: { sub: string; naam?: string };
  ingediend: string;
  status: "open" | "goedgekeurd" | "afgewezen";
  formaat: string;
  beoordeling?: { door: { sub: string; naam?: string }; op: string; toelichting?: string; versie?: number };
}

export type ObjecttypeStatus = "concept" | "actief" | "uitgefaseerd";

export interface Objecttype {
  naam: string;
  versie: number;
  titel: string;
  /** JSON Schema (draft 2020-12) voor de metadata. */
  schema: Record<string, unknown>;
  status: ObjecttypeStatus;
  vervaldatum?: string | null;
}

// ---------------------------------------------------------------------------
// Gebeurtenissen: elke vastlegging is een gebeurtenis
// ---------------------------------------------------------------------------

export const GEBEURTENISTYPEN = [
  "object.aangemaakt",
  "metadata.vastgelegd",
  "versie.vastgelegd",
  "binding.vastgelegd",
  "weergave.toegevoegd",
  "versie.gewaarmerkt",
  "object.onleesbaar-gemaakt",
  "aard.gewijzigd",
  "anonimisering.vastgelegd",
  "pii.geregistreerd",
  "pii.ingezien",
  "pii.vernietigd",
  "pii.teruggezet",
  "pii.categorie-gewijzigd",
  "versie.teruggezet",
  "objecttype.gepubliceerd",
  "delegatie.verleend",
  "delegatie.ingetrokken",
  "classificatiemodel.gepubliceerd",
  // Een geplande versie (ingang in de toekomst) die nooit ingaat.
  "objecttype.ingetrokken",
  "classificatiemodel.ingetrokken",
  "classificatie.vastgelegd",
  "voorstel.ingediend",
  "voorstel.goedgekeurd",
  "voorstel.afgewezen",
  // Archiefregeling 2026, art. 2.8 en 7.1: een integriteitscontrole die niet klopt (mogelijk een te melden incident).
  "integriteit.afwijking",
  // Vernietigen (OA-ontwerp vernietigen): een persoonlijk stuk door de maker, een zakelijk via een vernietigingslijst.
  "object.vernietigd",
  "versie.vernietigd",
  "object.overgebracht",
  "legalhold.gezet",
  // Aggregaties: een stuk in of uit een map, dossier of zaak; afwijken van de classificatie ervan.
  "relatie.onderdeel-van",
  "relatie.losgemaakt",
  "classificatie.afgeweken",
  "classificatie.gevolgd",
  "legalhold.opgeheven",
  "vernietigingslijst.opgesteld",
  "vernietigingslijst.goedgekeurd",
  "vernietigingslijst.afgewezen",
  "vernietigingslijst.uitgevoerd",
  "gemeente.instellingen-gewijzigd",
] as const;

export type Gebeurtenistype = (typeof GEBEURTENISTYPEN)[number];

export interface Actor {
  /** Onderwerp uit het token (Keycloak sub). */
  sub: string;
  naam?: string;
  /**
   * Hoeveel persoonsgegevens deze medewerker mag inzien (PPL): 0 geen,
   * 1 gewone (AVG art. 6), 2 ook bijzondere (art. 9), 3 ook strafrechtelijke
   * (art. 10). Uit de rollen ppl-1, ppl-2, ppl-3.
   */
  niveau?: Ppl;
  /** Gezet als een leverancier namens de gemeente handelt. */
  namens?: string;
  /** Informatiebeheer (rol beheerder): mag beperkte versies lezen. */
  beheerder?: boolean;
  /**
   * Rol vrijgever: mag een vergrendeld stuk vrijgeven (de status wijzigen) en
   * wijzigingsvoorstellen beoordelen, niet die van zichzelf.
   */
  vrijgever?: boolean;
}

export interface Gebeurtenis {
  id: string;
  volgnummer: number;
  type: Gebeurtenistype;
  gemeente: string;
  objectId: string | null;
  actor: Actor;
  tijdstip: string;
  gegevens: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// De twee ingangen van de integratielaag
// ---------------------------------------------------------------------------

/** Snelle, lezende vragen: committen nooit. */
export const LEES = {
  toegankelijkheid: "/api/lees/toegankelijkheid",
  /** Persoonsgegevens vinden; leest alleen. */
  anonimiseren: "/api/lees/anonimiseren",
  /** De gekozen treffers afschermen in de html; leest alleen, legt niets vast. */
  anonimiserenToepassen: "/api/lees/anonimiseren/toepassen",
  /** Het register van persoonsgegevens van een stuk, zonder waarden. */
  pii: (id: string) => `/api/lees/objecten/${encodeURIComponent(id)}/pii`,
  object: (id: string) => `/api/lees/objecten/${encodeURIComponent(id)}`,
  objecttype: (naam: string, versie?: number) => `/api/lees/objecttypen/${encodeURIComponent(naam)}${versie ? `?versie=${versie}` : ""}`,
  objecttypen: "/api/lees/objecttypen",
  /** Het classificatiemodel van de gemeente, met de resultaten uit de selectielijst die zij gebruikt. */
  classificatie: "/api/lees/classificatie",
  /** Alleen het model, zonder de selectielijst (licht, voor het opstarten). */
  classificatiemodel: "/api/lees/classificatie?alleenModel=1",
  /** Hoe andere stukken in dezelfde zaak (of hetzelfde dossier) zijn geclassificeerd: alleen klassen en aantallen. */
  zaakclassificatie: (id: string) => `/api/lees/objecten/${encodeURIComponent(id)}/zaakclassificatie`,
  /** Wijzigingsvoorstellen: open, of van één stuk (?object=…). */
  voorstellen: (object?: string) => `/api/lees/voorstellen${object ? `?object=${encodeURIComponent(object)}` : ""}`,
  /** Het voorgestelde document als html (om te beoordelen). */
  voorstelWeergave: (id: string) => `/api/lees/voorstellen/${encodeURIComponent(id)}/weergave`,
  gebeurtenissen: (id: string) => `/api/lees/objecten/${encodeURIComponent(id)}/gebeurtenissen`,
  /** De objecten die direct in een aggregatie (map, dossier, zaak) zitten. */
  onderdelen: (id: string) => `/api/lees/objecten/${encodeURIComponent(id)}/onderdelen`,
  wieBenIk: "/api/lees/wie-ben-ik",
  /** De inhoud van een versie: het origineel. */
  inhoud: (id: string, nummer: number) => `/api/lees/objecten/${encodeURIComponent(id)}/versies/${nummer}/inhoud`,
  /** Een weergave van een versie, bijvoorbeeld de html. */
  weergave: (id: string, nummer: number, formaat: Formaat) => `/api/lees/objecten/${encodeURIComponent(id)}/versies/${nummer}/weergaven/${formaat}`,
  /** Procedures (Woo-verzoeken): open, of alle (?status=alle). */
  procedures: (status?: "open" | "alle") => `/api/lees/procedures${status ? `?status=${status}` : ""}`,
  procedure: (id: string) => `/api/lees/procedures/${encodeURIComponent(id)}`,
  /** De procedure van een dossier, of van het dossier waarin een stuk staat (null als er geen is). */
  procedureVan: (object: string) => `/api/lees/objecten/${encodeURIComponent(object)}/procedure`,
  wooStukken: (procedure: string) => `/api/lees/procedures/${encodeURIComponent(procedure)}/stukken`,
  wooInventaris: (procedure: string, formaat: "csv" | "html") => `/api/lees/procedures/${encodeURIComponent(procedure)}/inventaris?formaat=${formaat}`,
  /** Taken voor mij (ook via een werkgroep), of van één object (?object=…). */
  taken: (object?: string) => `/api/lees/taken${object ? `?object=${encodeURIComponent(object)}` : ""}`,
  werkgroepen: "/api/lees/werkgroepen",
  /** Medewerkers die de assistent hebben gebruikt (om een taak aan toe te wijzen). */
  medewerkers: "/api/lees/medewerkers",
  /** Zoeken in de index van de eigen gemeente; elk resultaat is bevestigd in het register. */
  zoeken: (vraag: Zoekvraag) => `/api/lees/zoeken?${zoekparameters(vraag)}`,
  /** De centrale zoekindex van de gemeente (OpenSearch, Solr), via de integratielaag. */
  zoekenCentraal: (tekst: string, aantal = 20) => `/api/lees/zoeken/centraal?${new URLSearchParams({ tekst, aantal: String(aantal) })}`,
  wooZoekslagen: (procedure: string) => `/api/lees/procedures/${encodeURIComponent(procedure)}/zoekslagen`,
} as const;

/** Vastleggen: elke aanroep levert een gebeurtenis op. */
export const VASTLEG = {
  objecten: "/api/vastleg/objecten",
  metadata: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/metadata`,
  versies: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/versies`,
  /** Sleutel vernietigen: alleen voor de rol beheerder, met een reden. */
  onleesbaar: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/onleesbaar`,
  /** Een persoonlijk stuk vernietigen, door de maker: alle versies, de metadata en de details in het logboek. */
  vernietigen: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/vernietigen`,
  /** Eén versie van een persoonlijk stuk vernietigen, door de maker. */
  versieVernietigen: (id: string, nummer: number) => `/api/vastleg/objecten/${encodeURIComponent(id)}/versies/${nummer}/vernietigen`,
  /** Legal hold zetten of opheffen (rol beheerder). */
  legalHold: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/legal-hold`,
  /** Persoonsgegevens versleuteld registreren; geeft de plaatshouders terug. */
  pii: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/pii`,
  /** Originele waarden inzien (binnen het eigen PPL-niveau); wordt vastgelegd als gebeurtenis. */
  piiOnthul: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/pii/onthul`,
  /** Voorvertoningen die de medewerker laat staan, uit het register halen. */
  piiVervallen: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/pii/vervallen`,
  /** Een voorvertoning in een andere AVG-categorie (grondslag) zetten; wordt vastgelegd. */
  piiCategorie: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/pii/categorie`,
  /**
   * Bevestigen: de voorvertoningen worden definitief en het geanonimiseerde
   * document wordt een nieuwe versie (soort anonimisering, bron = het origineel).
   */
  piiBevestig: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/pii/bevestig`,
  /** Bevestigde gegevens terugzetten in het document: geeft de waarden (binnen het eigen niveau). */
  piiTerugzetten: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/pii/terugzetten`,
  /** Een eerdere versie terugzetten als nieuwe versie (PPL 3 en een reden). */
  versieTerugzetten: (id: string, nummer: number) => `/api/vastleg/objecten/${encodeURIComponent(id)}/versies/${nummer}/terugzetten`,
  /** De sleutel van één categorie vernietigen (beheerder): die gegevens zijn daarna onleesbaar. */
  piiVernietig: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/pii/vernietig`,
  /** Een geanonimiseerde weergave bij een versie vastleggen. */
  anonimisering: (id: string, nummer: number) => `/api/vastleg/objecten/${encodeURIComponent(id)}/versies/${nummer}/anonimisering`,
  /** Zakelijk of persoonlijk wijzigen (in het prototype: alleen persoonlijk naar zakelijk). */
  aard: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/aard`,
  /** De classificatie van een stuk vastleggen (klasse uit de selectielijst en eigen attributen). */
  classificatie: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/classificatie`,
  /** Een procedure starten bij een dossier (Woo-verzoek). */
  procedures: "/api/vastleg/procedures",
  /** Iets aan een procedure doen: stap, verdagen, opschorten, hervatten, besluit, afronden, wijzigen. */
  procedureActie: (id: string, actie: "stap" | "verdagen" | "opschorten" | "hervatten" | "besluit" | "afronden" | "wijzigen") =>
    `/api/vastleg/procedures/${encodeURIComponent(id)}/${actie}`,
  taken: "/api/vastleg/taken",
  /** De status van een taak (bezig, afgerond, geweigerd, vervallen), met een uitkomst. */
  taak: (id: string) => `/api/vastleg/taken/${encodeURIComponent(id)}`,
  wooStuk: (procedure: string, object: string) => `/api/vastleg/procedures/${encodeURIComponent(procedure)}/stukken/${encodeURIComponent(object)}`,
  wooVerwijzingen: (procedure: string) => `/api/vastleg/procedures/${encodeURIComponent(procedure)}/verwijzingen`,
  wooVerwijzing: (procedure: string, object: string, actie: "intrekken" | "opnemen") =>
    `/api/vastleg/procedures/${encodeURIComponent(procedure)}/verwijzingen/${encodeURIComponent(object)}/${actie}`,
  wooZoekslag: (procedure: string) => `/api/vastleg/procedures/${encodeURIComponent(procedure)}/zoekslagen`,
  wooStukBevestigen: (procedure: string, object: string) => `/api/vastleg/procedures/${encodeURIComponent(procedure)}/stukken/${encodeURIComponent(object)}/bevestigen`,
  /** Een object in een aggregatie zetten ({ aggregatie: id }) of eruit halen ({ aggregatie: null }). */
  onderdeelVan: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/onderdeel-van`,
  /** Weer de classificatie van de aggregatie volgen (de afwijking opheffen). */
  classificatieVolgen: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/classificatie/volgen`,
  /** Een wijzigingsvoorstel indienen voor een vergrendeld stuk. */
  voorstel: (id: string) => `/api/vastleg/objecten/${encodeURIComponent(id)}/voorstellen`,
  /** Een voorstel goedkeuren (wordt een nieuwe versie) of afwijzen; alleen een vrijgever, niet de indiener. */
  beoordeling: (voorstel: string) => `/api/vastleg/voorstellen/${encodeURIComponent(voorstel)}/beoordeling`,
} as const;

// ---------------------------------------------------------------------------
// Zoeken (OA-ADR-007): de index is nooit de bron van waarheid
// ---------------------------------------------------------------------------

export interface Zoekvraag {
  /** De zoekvraag, met de zoektaal van parseerZoekvraag ("zin", -uitsluiten, naam:, door:, soort:, dossier:). */
  tekst: string;
  informatiecategorie?: string;
  vertrouwelijkheid?: string;
  objecttype?: string;
  /** Aantal resultaten, 1 tot 100. */
  aantal?: number;
  /** Waarvoor: om te bewerken, of voor een Woo-verzoek (dan alleen zakelijk, en per stuk of het al is opgenomen). */
  doel?: Zoekdoel;
  /** Bij doel woo: de behandeling, om te tonen wat al is opgenomen. */
  procedure?: string;
  /** Filters (OA-ontwerp woo, fase 3). */
  formaat?: string;
  classificatie?: string;
  bescherming?: Bescherming;
  sorteren?: Zoeksortering;
}

export function zoekparameters(v: Zoekvraag): string {
  const p = new URLSearchParams({ tekst: v.tekst });
  for (const k of ["informatiecategorie", "vertrouwelijkheid", "objecttype", "doel", "procedure", "formaat", "classificatie", "bescherming", "sorteren"] as const) {
    const w = v[k];
    if (w) p.set(k, w);
  }
  if (v.aantal) p.set("aantal", String(v.aantal));
  return p.toString();
}

export interface Zoekresultaat {
  identificatie: string;
  objecttype: ObjecttypeVerwijzing;
  /** Metadata uit het register, niet uit de index. */
  metadata: Record<string, unknown>;
  /** De waarden per rol (titel, informatiecategorie …), ongeacht het metadatamodel. */
  kern?: Partial<Record<Rol, string>>;
  versie: number | null;
  /** Fragmenten uit de index, met <mark> om de treffers. */
  fragmenten: string[];
  score: number;
  /** Vanaf fase 3 van het Woo-ontwerp: wat de lijst toont. */
  titel?: string;
  formaat?: string | null;
  aggregatie?: Aggregatieniveau | null;
  gewijzigd?: string | null;
  gewijzigdDoor?: string | null;
  /** De map, het dossier of de zaak waar het in zit. */
  in?: AggregatieVerwijzing | null;
  classificatie?: string | null;
  /** Legal hold, onder bewaartermijn, vastgezet voor een Woo-verzoek, versleuteld. */
  bescherming?: Bescherming[];
  /** Waar in de index of het register gevonden: inhoud, of alleen naam en kenmerken. */
  gevondenIn?: "inhoud" | "kenmerken";
  /** Bij doel woo met een behandeling: is het al opgenomen (en hoe)? */
  woo?: { status: WooVerwijzingStatus | "in-dossier"; versie?: number } | null;
}

export interface Zoekantwoord {
  resultaten: Zoekresultaat[];
  /** Treffers in de index die het register niet bevestigde (verwijderd, onleesbaar, andere gemeente). */
  nietBevestigd: number;
  /** Aantallen per filterwaarde over de resultaten. */
  facetten?: Facet[];
  /** Is de inhoud doorzocht (zoekindex), of alleen naam en kenmerken in het register? */
  inhoudDoorzocht?: boolean;
}

export interface OnleesbaarMaken {
  reden: string;
}

export interface ToegankelijkheidVraag {
  inhoud: Inhoud;
  taal?: string;
  /**
   * Het bestand zelf (docx, xlsx of pptx), voor de controles die in de html
   * niet te zien zijn: titel en taal, contrast, leesvolgorde, alt-tekst van
   * grafieken … Zonder bestand alleen de controle van de html.
   */
  bestand?: Inhoud;
}
export interface ToegankelijkheidAntwoord {
  bevindingen: Bevinding[];
  gecontroleerd: string[];
}

/** Soorten persoonsgegevens die de assistent herkent. */
export type PiiSoort =
  | "naam"
  | "adres"
  | "plaats"
  | "organisatie"
  | "datum"
  | "bsn"
  | "iban"
  | "telefoon"
  | "e-mail"
  | "kenteken"
  | "zaaknummer"
  | "identiteitsbewijs"
  | "rijbewijs"
  | "kvk-nummer"
  | "btw-nummer"
  | "ip-adres"
  | "geboortedatum"
  | "bedrag"
  | "gezondheid"
  | "religie"
  | "etniciteit"
  | "biometrie"
  | "strafrechtelijk"
  | "overig";

/** PPL: welk niveau van persoonsgegevens iemand mag zien (0 tot 3). */
export type Ppl = 0 | 1 | 2 | 3;

/**
 * AVG-categorie van een persoonsgegeven, met een eigen sleutel per document:
 * c1 gewone persoonsgegevens (art. 6), AES-256-GCM;
 * c2 bijzondere persoonsgegevens (art. 9), ChaCha20-Poly1305;
 * c3 strafrechtelijke gegevens (art. 10), RSA-OAEP met een certificaat.
 */
export type PiiCategorie = "c1" | "c2" | "c3";

export const PII_CATEGORIE: Record<
  PiiCategorie,
  {
    artikel: number;
    ppl: Ppl;
    algoritme: string;
    omschrijving: string;
    /** Voor het paneel: wat er onder valt en wat de AVG ervan zegt, in gewone taal. */
    uitleg: string;
  }
> = {
  c1: {
    artikel: 6,
    ppl: 1,
    algoritme: "AES-256-GCM",
    omschrijving: "gewone persoonsgegevens",
    uitleg:
      "Gegevens die iemand herkenbaar maken, zoals naam, adres, telefoonnummer, e-mailadres of BSN. De gemeente mag ze gebruiken als daar een grondslag voor is, meestal een wettelijke plicht of een publieke taak.",
  },
  c2: {
    artikel: 9,
    ppl: 2,
    algoritme: "ChaCha20-Poly1305",
    omschrijving: "bijzondere persoonsgegevens",
    uitleg:
      "Gevoelige gegevens: gezondheid, religie of levensovertuiging, ras of etnische afkomst, politieke opvattingen, vakbondslidmaatschap, seksueel leven of geaardheid, genetische en biometrische gegevens. Gebruiken is verboden, tenzij de wet een uitzondering maakt. Daarom strenger beschermd.",
  },
  c3: {
    artikel: 10,
    ppl: 3,
    algoritme: "RSA-OAEP",
    omschrijving: "strafrechtelijke gegevens",
    uitleg:
      "Gegevens over strafbare feiten, verdenkingen en veroordelingen. Alleen onder toezicht van de overheid of als de wet het toestaat. Het strengst beschermd.",
  },
};

/** "AVG art. 9 · bijzondere persoonsgegevens" */
export function grondslagLabel(c: PiiCategorie): string {
  return `AVG art. ${PII_CATEGORIE[c].artikel} · ${PII_CATEGORIE[c].omschrijving}`;
}

/** Per soort: de plaatshouder in het document en de AVG-categorie. */
export const PII_SOORT: Record<PiiSoort, { plaatshouder: string; categorie: PiiCategorie }> = {
  naam: { plaatshouder: "PERSOON", categorie: "c1" },
  adres: { plaatshouder: "ADRES", categorie: "c1" },
  plaats: { plaatshouder: "PLAATS", categorie: "c1" },
  organisatie: { plaatshouder: "ORGANISATIE", categorie: "c1" },
  datum: { plaatshouder: "DATUM", categorie: "c1" },
  bsn: { plaatshouder: "BSN", categorie: "c1" },
  iban: { plaatshouder: "IBAN", categorie: "c1" },
  telefoon: { plaatshouder: "TELEFOON", categorie: "c1" },
  "e-mail": { plaatshouder: "E-MAIL", categorie: "c1" },
  kenteken: { plaatshouder: "KENTEKEN", categorie: "c1" },
  zaaknummer: { plaatshouder: "ZAAKNUMMER", categorie: "c1" },
  identiteitsbewijs: { plaatshouder: "DOCUMENTNUMMER", categorie: "c1" },
  rijbewijs: { plaatshouder: "RIJBEWIJS", categorie: "c1" },
  "kvk-nummer": { plaatshouder: "KVK", categorie: "c1" },
  "btw-nummer": { plaatshouder: "BTW", categorie: "c1" },
  "ip-adres": { plaatshouder: "IP-ADRES", categorie: "c1" },
  geboortedatum: { plaatshouder: "GEBOORTEDATUM", categorie: "c1" },
  bedrag: { plaatshouder: "BEDRAG", categorie: "c1" },
  gezondheid: { plaatshouder: "GEZONDHEID", categorie: "c2" },
  religie: { plaatshouder: "RELIGIE", categorie: "c2" },
  etniciteit: { plaatshouder: "ETNICITEIT", categorie: "c2" },
  biometrie: { plaatshouder: "BIOMETRIE", categorie: "c2" },
  strafrechtelijk: { plaatshouder: "STRAFRECHTELIJK", categorie: "c3" },
  overig: { plaatshouder: "OVERIG", categorie: "c1" },
};

/** Een persoonsgegeven om te registreren: de waarde gaat versleuteld het register in. */
export interface PiiInvoer {
  soort: PiiSoort;
  waarde: string;
  bron: "model" | "patroon" | "medewerker";
  /** Een andere AVG-categorie dan die van de soort (de medewerker beslist). */
  categorie?: PiiCategorie;
}

/** Een regel in het register; de waarde zelf alleen na inzien (`PiiOnthuld`). */
export interface PiiRegistratie {
  plaatshouder: string;
  soort: PiiSoort;
  categorie: PiiCategorie;
  algoritme: string;
  /** Naam van de sleutel (per document per categorie), bv. doc-1a2b3-c1. */
  sleutel: string;
  bron: PiiInvoer["bron"];
  /** De eerste versie waarin de plaatshouder staat. */
  versie: number;
  vastgelegd: string;
  door: string;
  /** De sleutel van deze categorie is vernietigd: de waarde is onleesbaar. */
  vernietigd?: boolean;
  /** Voorvertoning (nog niet bevestigd) of bevestigd; ontbreekt = bevestigd. */
  status?: "voorvertoning" | "bevestigd";
}

export interface PiiRegister {
  registraties: PiiRegistratie[];
  /** Versies tot en met deze bevatten de gegevens nog leesbaar; alleen PPL 3 mag ze lezen. */
  metGegevensTot?: number;
  /** Het niveau van wie vraagt. */
  niveau: Ppl;
}

export interface PiiOnthuld {
  plaatshouder: string;
  waarde: string;
}

/**
 * Een gevonden persoonsgegeven. `begin` en `eind` tellen in de platte tekst
 * die het antwoord meegeeft (`AnonimiseerAntwoord.tekst`).
 */
export interface Treffer {
  id: string;
  soort: PiiSoort;
  tekst: string;
  begin: number;
  eind: number;
  /** Zekerheid van de herkenning, 0 tot 1. Door de medewerker toegevoegd: 1. */
  score: number;
  bron: "model" | "patroon" | "medewerker";
  plek?: Plek;
}

export interface AnonimiseerVraag {
  inhoud: Inhoud;
}
export interface AnonimiseerAntwoord {
  /** De platte tekst van het stuk; blokken gescheiden door een lege regel. */
  tekst: string;
  /** Waar elk blok (alinea, cel, kop) in de tekst staat, en waar in het stuk. */
  blokken: { begin: number; eind: number; plek: Plek }[];
  treffers: Treffer[];
  /** Soorten die standaard worden afgeschermd. */
  standaard: PiiSoort[];
  /** Welke herkenning is gebruikt, bv. "OpenAnonymiser (Presidio, spaCy nl_core_news_lg)". */
  motor: string;
}
export interface ToepassenVraag {
  inhoud: Inhoud;
  treffers: { begin: number; eind: number; soort: PiiSoort }[];
}
export interface ToepassenAntwoord {
  /** De html met de treffers afgeschermd. */
  inhoud: Inhoud;
  /** Aantal afgeschermde gegevens per soort; geen waarden. */
  overzicht: Partial<Record<PiiSoort, number>>;
}

export interface ObjectAanmaken {
  objecttype: string;
  metadata: Record<string, unknown>;
  inhoud?: Inhoud;
}

export interface MetadataVastleggen {
  metadata: Record<string, unknown>;
  /** Het versienummer van het object dat de medewerker zag; voorkomt overschrijven. */
  verwachteVolgnummer?: number;
}

export interface WieBenIk {
  sub: string;
  naam: string;
  /** De thuisgemeente: voor die gemeente werkt de assistent. */
  gemeente: string;
  /** De naam van de thuisgemeente, zoals "Gemeente Haarlem" (uit Keycloak). */
  gemeenteNaam?: string;
  /** Alle gemeenten waar de gebruiker bij hoort (organisaties in Keycloak); bij een GR soms meer dan één. */
  gemeenten?: GemeenteRef[];
  rollen: string[];
  /** PPL-niveau, zie Actor.niveau. */
  niveau?: Ppl;
  namens?: string;
}

/** Een gemeente in een inrichting: id (zoals "haarlem") en naam. */
export interface GemeenteRef {
  id: string;
  naam: string;
}

export const GEMEENTE_ID = /^[a-z0-9-]{2,40}$/;

/** "haarlem" → "Gemeente Haarlem", als Keycloak geen naam geeft. */
export const gemeenteNaamUitId = (id: string): string =>
  `Gemeente ${id.split("-").map((d) => (d ? d[0]!.toUpperCase() + d.slice(1) : d)).join("-")}`;

/**
 * De gemeenten uit een token van Keycloak. De claim "organization" (Keycloak
 * Organizations, scope organization:*) is een object met per gemeente de
 * attributen, of een lijst van aliassen; de thuisgemeente staat in de claim
 * "gemeente" (attribuut van de gebruiker). Zonder organisaties geldt alleen
 * de claim "gemeente" (zo werkten inrichtingen van vóór de organisaties).
 *
 * Regels: met precies één organisatie is dat de thuisgemeente; met meer moet
 * de claim "gemeente" er een van zijn. Anders geen thuisgemeente (null).
 */
export function gemeentenUitToken(p: Record<string, unknown>): { thuis: GemeenteRef | null; gemeenten: GemeenteRef[] } {
  const org = p.organization;
  const gemeenten: GemeenteRef[] = [];
  const voeg = (id: string, naam?: unknown) => {
    if (!GEMEENTE_ID.test(id) || gemeenten.some((g) => g.id === id)) return;
    const n = Array.isArray(naam) ? naam[0] : naam;
    gemeenten.push({ id, naam: typeof n === "string" && n.trim() ? n.trim() : gemeenteNaamUitId(id) });
  };
  if (Array.isArray(org)) {
    for (const o of org) {
      if (typeof o === "string") voeg(o);
      else if (o && typeof o === "object") for (const [id, a] of Object.entries(o)) voeg(id, (a as Record<string, unknown> | null)?.naam);
    }
  } else if (org && typeof org === "object") {
    for (const [id, a] of Object.entries(org)) voeg(id, (a as Record<string, unknown> | null)?.naam);
  }
  const claim = typeof p.gemeente === "string" ? p.gemeente : "";
  if (!gemeenten.length) {
    return GEMEENTE_ID.test(claim) ? { thuis: { id: claim, naam: gemeenteNaamUitId(claim) }, gemeenten: [] } : { thuis: null, gemeenten };
  }
  const thuis = gemeenten.length === 1 ? gemeenten[0]! : gemeenten.find((g) => g.id === claim) ?? null;
  return { thuis, gemeenten };
}

/** Foutantwoord van integratielaag en platform. */
export interface Fout {
  fout: string;
  melding: string;
  details?: unknown;
}

export * from "./schemas.js";
export * from "./metadatamodellen.js";
export * from "./archiefwet.js";
export * from "./classificatie.js";
export * from "./meting.js";
export * from "./woo.js";
export * from "./zoeken.js";
