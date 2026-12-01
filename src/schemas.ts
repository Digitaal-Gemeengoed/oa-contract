/**
 * JSON Schema's die bij het contract horen. Het platform valideert ermee;
 * het paneel bouwt er zijn invoervelden uit op.
 */

export const INHOUD_SCHEMA = {
  $id: "https://oa.example/contract/inhoud.json",
  type: "object",
  required: ["formaat", "mediaType", "codering", "data"],
  additionalProperties: false,
  properties: {
    formaat: { enum: ["html", "tekst", "docx", "xlsx", "pptx", "odt", "ods", "odp", "pdf", "eml"] },
    mediaType: { type: "string", minLength: 3 },
    codering: { enum: ["tekst", "base64"] },
    data: { type: "string" },
  },
} as const;

/** Informatiecategorieën uit artikel 3.3 van de Woo. */
export const WOO_INFORMATIECATEGORIEEN = [
  "wetten en algemeen verbindende voorschriften",
  "overige besluiten van algemene strekking",
  "ontwerpen van regelgeving met adviesaanvraag",
  "organisatie en werkwijze",
  "bereikbaarheidsgegevens",
  "bij vertegenwoordigende organen ingekomen stukken",
  "vergaderstukken Staten-Generaal",
  "vergaderstukken decentrale overheden",
  "agenda's en besluitenlijsten bestuurscolleges",
  "adviezen",
  "convenanten",
  "jaarplannen en jaarverslagen",
  "subsidieverplichtingen anders dan met beschikking",
  "Woo-verzoeken en -besluiten",
  "onderzoeksrapporten",
  "beschikkingen",
  "klachtoordelen",
] as const;

export const VERTROUWELIJKHEID = ["openbaar", "intern", "vertrouwelijk"] as const;

/**
 * Objecttype "document", versie 1. Een bewust kleine deelverzameling van
 * MDTO: genoeg om metadateren te laten zien, niet de volledige standaard.
 * In het beheerportaal kunnen gemeenten nieuwe versies publiceren.
 */
export const OBJECTTYPE_DOCUMENT_V1 = {
  naam: "document",
  versie: 1,
  titel: "Document",
  status: "actief",
  vervaldatum: null,
  schema: {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    type: "object",
    required: ["naam", "informatiecategorie", "vertrouwelijkheid"],
    additionalProperties: false,
    properties: {
      naam: {
        type: "string",
        minLength: 3,
        maxLength: 200,
        title: "Naam",
        description: "De naam van het stuk zoals een lezer die verwacht (MDTO: naam).",
        "x-mdto": "naam",
      },
      omschrijving: {
        type: "string",
        maxLength: 2000,
        title: "Omschrijving",
        description: "Waar het stuk over gaat, in één of twee zinnen (MDTO: omschrijving).",
        "x-mdto": "omschrijving",
      },
      informatiecategorie: {
        enum: [...WOO_INFORMATIECATEGORIEEN],
        title: "Informatiecategorie (Woo)",
        description: "De categorie uit artikel 3.3 van de Woo.",
        "x-mdto": "classificatie",
      },
      vertrouwelijkheid: {
        enum: [...VERTROUWELIJKHEID],
        title: "Vertrouwelijkheid",
        "x-mdto": "beperkingGebruik",
      },
      taal: {
        type: "string",
        pattern: "^[a-z]{2}$",
        default: "nl",
        title: "Taal",
        "x-mdto": "taal",
      },
      dossier: {
        type: "string",
        maxLength: 200,
        title: "Dossier",
        description: "Identificatie of naam van het dossier, als het stuk erbij hoort.",
        "x-mdto": "isOnderdeelVan",
      },
      zaak: {
        type: "string",
        maxLength: 100,
        title: "Zaak",
        description: "Zaaknummer, als het stuk bij een zaak hoort.",
      },
    },
  },
} as const;

// ---------------------------------------------------------------------------
// Aggregaties: map, dossier en zaak (OA-ontwerp aggregaties)
// ---------------------------------------------------------------------------

/** De statussen van een aggregatie. Bij "afgesloten" gaat de bewaartermijn van de stukken erin in. */
export const AGGREGATIESTATUSSEN = ["lopend", "afgesloten"] as const;

const aggregatieVelden = {
  naam: { type: "string", minLength: 2, maxLength: 200, title: "Naam", description: "De naam zoals een lezer die verwacht (MDTO: naam).", "x-mdto": "naam", "x-oa-rol": "titel" },
  omschrijving: { type: "string", maxLength: 2000, title: "Omschrijving", description: "Waar het over gaat, in één of twee zinnen.", "x-mdto": "omschrijving", "x-oa-rol": "omschrijving" },
  informatiecategorie: {
    enum: [...WOO_INFORMATIECATEGORIEEN],
    title: "Informatiecategorie (Woo)",
    description: "Voorstel voor de stukken erin.",
    "x-mdto": "classificatie",
    "x-oa-rol": "informatiecategorie",
  },
  vertrouwelijkheid: {
    enum: [...VERTROUWELIJKHEID],
    title: "Vertrouwelijkheid",
    description: "Ten minste deze vertrouwelijkheid geldt ook voor de stukken erin.",
    "x-mdto": "beperkingGebruik",
    "x-oa-rol": "vertrouwelijkheid",
  },
  taak: { type: "string", maxLength: 200, title: "Taak", description: "Uit hoofde van welke taak (Archiefregeling 2026, art. 2.5). Voorstel voor de stukken erin.", "x-mdto": "activiteit", "x-oa-rol": "taak" },
  status: {
    enum: [...AGGREGATIESTATUSSEN],
    default: "lopend",
    title: "Status",
    description: "Bij afgesloten gaat de bewaartermijn van de stukken in.",
    "x-oa-rol": "status",
  },
} as const;

function aggregatietype<N extends string>(naam: N, titel: string, niveau: "map" | "dossier" | "zaak", extra: Record<string, unknown>, verplicht: string[]) {
  return {
    naam,
    versie: 1,
    titel,
    status: "actief",
    vervaldatum: null,
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      type: "object",
      "x-oa-aggregatie": niveau,
      "x-mdto-aggregatieniveau": niveau === "map" ? "Archiefstuk-ordening" : "Dossier",
      required: ["naam", "vertrouwelijkheid", ...verplicht],
      additionalProperties: false,
      properties: { naam: aggregatieVelden.naam, ...extra, omschrijving: aggregatieVelden.omschrijving, informatiecategorie: aggregatieVelden.informatiecategorie, vertrouwelijkheid: aggregatieVelden.vertrouwelijkheid, taak: aggregatieVelden.taak, status: aggregatieVelden.status },
    },
  } as const;
}

/** Een map: ordening zonder eigen archiefbetekenis, maar wel met kenmerken voor wat erin staat. */
export const OBJECTTYPE_MAP_V1 = aggregatietype("map", "Map", "map", {}, []);

/** Een dossier (MDTO aggregatieniveau Dossier). */
export const OBJECTTYPE_DOSSIER_V1 = aggregatietype(
  "dossier",
  "Dossier",
  "dossier",
  { kenmerk: { type: "string", maxLength: 100, title: "Dossierkenmerk", description: "Het kenmerk van het dossier, als het er een heeft.", "x-mdto": "identificatie", "x-oa-rol": "dossier" } },
  [],
);

/**
 * Een zaak. De zaak zelf woont in het zaaksysteem (ZGW Zaken-API); hier
 * staan het zaaknummer en eventueel de verwijzing, geen zaakgegevens.
 */
export const OBJECTTYPE_ZAAK_V1 = aggregatietype(
  "zaak",
  "Zaak",
  "zaak",
  {
    zaaknummer: { type: "string", minLength: 1, maxLength: 100, title: "Zaaknummer", description: "De identificatie van de zaak in het zaaksysteem.", "x-oa-rol": "zaak" },
    zaakUrl: { type: "string", maxLength: 500, pattern: "^https://", title: "Zaak in het zaaksysteem", description: "De URL van de zaak in de Zaken-API (optioneel)." },
  },
  ["zaaknummer"],
);

/** De soorten dossier, zoals in de demo; elk met een eigen pictogram in de verkenner. */
export const DOSSIERSOORTEN = ["projectdossier", "objectdossier", "personeelsdossier", "Woo-dossier", "overig dossier"] as const;

/** Dossier, versie 2: met de soort (voor het pictogram, en om op te zoeken). Dossiers van versie 1 blijven geldig. */
export const OBJECTTYPE_DOSSIER_V2 = (() => {
  const v1 = aggregatietype(
    "dossier",
    "Dossier",
    "dossier",
    {
      soort: { enum: [...DOSSIERSOORTEN], title: "Soort dossier", description: "Bijvoorbeeld een projectdossier of een personeelsdossier." },
      kenmerk: { type: "string", maxLength: 100, title: "Dossierkenmerk", description: "Het kenmerk van het dossier, als het er een heeft.", "x-mdto": "identificatie", "x-oa-rol": "dossier" },
    },
    ["soort"],
  );
  return { ...v1, versie: 2 } as const;
})();

export const AGGREGATIETYPEN = [OBJECTTYPE_MAP_V1, OBJECTTYPE_DOSSIER_V1, OBJECTTYPE_DOSSIER_V2, OBJECTTYPE_ZAAK_V1] as const;
