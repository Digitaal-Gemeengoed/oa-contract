# Wijzigingen

## 0.19.0 — 2026-12-02

- Woo, fase 3 (OA-ontwerp woo): zoeken zoals de demo.
  - De zoektaal: `parseerZoekvraag` met woorden, `"zin"`, `-uitsluiten` en `naam:`, `door:`, `soort:`, `dossier:`, plus `indexTekst` en `pastBij`.
  - `Zoekvraag` kent nu doel, behandeling, filters en sorteren; `Zoekresultaat` en `Zoekantwoord` kennen titel, formaat, map/dossier, gewijzigd (door), bescherming, de Woo-stand en facetten.
  - Treffers van de schijven en uit een centrale index (`SchijfTreffer`, `CentraalTreffer`).
  - Verwijzingen (`WooVerwijzing`: een vaste versie; opgenomen, wacht op de eigenaar, bezwaar) en de zoekslag (`Zoekslag`).
  - `zoektermenUit`, en de zoekslagen in de inventarislijst.
  - LEES `zoekenCentraal`, `wooZoekslagen`; VASTLEG `wooVerwijzingen`, `wooVerwijzing`, `wooZoekslag`.

## 0.18.0 — 2026-12-02

- Woo, fase 2 (OA-ontwerp woo): de weigeringsgronden (`WOO_GRONDEN`: art. 5.1 lid 1 a–e, lid 2 a–i, lid 5 en art. 5.2) met een voorstel per soort persoonsgegeven (`WOO_GROND_VOOR_SOORT`). De beoordeling per stuk (`WooStuk`, `WooStukInvoer`, `WooDossierStuk`: openbaar, deels openbaar, niet openbaar, reeds openbaar), passages met plaatshouder en grond (`wooLabel`: "[PERSOON 1 · 5.1.2.e]"), keuzes en toevoegingen van de behandelaar.
- De inventarislijst: `maakInventaris`, `inventarisCsv`, `inventarisHtml`, `grondenVan`.
- LEES `wooStukken`, `wooInventaris`; VASTLEG `wooStuk`, `wooStukBevestigen`.

## 0.17.0 — 2026-12-02

- Woo-verzoeken (OA-ontwerp woo, fase 1): procedures (nu `woo-verzoek`, bij een `Woo-dossier`) met stappen en taaksoorten, taken, werkgroepen en het logboek van een behandeling.
- `wooTermijn`: de beslistermijn (vier weken vanaf de dag na ontvangst, verdagen met twee, opschorten voor zienswijzen, door naar de eerstvolgende werkdag volgens de Algemene termijnenwet) met de stand en een uitleg. Met `feestdagen`, `isWerkdag`, `werkdagOfVolgende`.
- LEES/VASTLEG: procedures, procedure, procedureVan (een stuk vindt de behandeling van zijn dossier), taken, werkgroepen, medewerkers; procedures, procedureActie, taken, taak.
- Bewaarinstelling `wooToestemmingEigenaar` (standaard uit), voor fase 3.

## 0.16.3 — 2026-12-01

- Dossier versie 2 (`OBJECTTYPE_DOSSIER_V2`) met het verplichte veld `soort` (`DOSSIERSOORTEN`: projectdossier, objectdossier, personeelsdossier, Woo-dossier, overig dossier), zoals in de demo; dossiers van versie 1 blijven geldig.
- `Informatieobject.laatsteWijziging` (`op`, `door`): de laatste vastlegging.

## 0.16.2 — 2026-12-01

- Aggregaties (map, dossier, zaak): standaardobjecttypen `OBJECTTYPE_MAP_V1`, `OBJECTTYPE_DOSSIER_V1`, `OBJECTTYPE_ZAAK_V1` (`AGGREGATIETYPEN`; `x-oa-aggregatie` in het schema; status lopend of afgesloten), `aggregatieVan(schema)` en `vertrouwelijkGenoeg()`.
- `Informatieobject`: `aggregatie`, `onderdeelVan` (de keten), `afwijking`, `geerfd` (classificatie, minimale vertrouwelijkheid, voorstellen) en `aantalOnderdelen`; `legalHold.van` bij een legal hold van de aggregatie. Nieuwe typen `AggregatieVerwijzing`, `Geerfd`, `AggregatieOnderdeel`, `BestandInMap`, `MapVanBestand`.
- Gebeurtenissen `relatie.onderdeel-van`, `relatie.losgemaakt`, `classificatie.afgeweken`, `classificatie.gevolgd`; routes `LEES.onderdelen`, `VASTLEG.onderdeelVan`, `VASTLEG.classificatieVolgen`.
- Adapter (optioneel): `isMap()`, `mapInhoud()` en `mapVanBestand()`. Ontwerp: `oa-uitrol/docs/ontwerp/aggregaties.md`.

## 0.16.1 — 2026-12-01

- Bewaren en vernietigen: gebeurtenistypen `object.vernietigd`, `versie.vernietigd`, `object.overgebracht`, `legalhold.gezet`/`legalhold.opgeheven`, `vernietigingslijst.*` en `gemeente.instellingen-gewijzigd`.
- `Informatieobject.vernietigd` (datum, wijze: persoonlijk, vernietiging of overbrenging, met archiefdienst en kenmerk) en `legalHold`; `Versie.vernietigd`.
- Nieuw: `Vernietigingslijst`, `Vernietigingsregel`, `Bewaarinstellingen` en `STANDAARD_BEWAARINSTELLINGEN`; `VASTLEG.vernietigen`, `versieVernietigen` en `legalHold`.
- Adapter: `verwijderKopie()` (optioneel) haalt een kopie van een vernietigd stuk van deze plek weg, alleen op verzoek van de gebruiker. Ontwerp: `oa-uitrol/docs/ontwerp/vernietigen.md`.

## 0.16.0 — 2026-11-25

- Adapter: `toonPiiOriginelen(waarden)`, `verbergPiiOriginelen()` en `piiOriginelenZichtbaar()` (optioneel). De werkomgeving toont de originele waarden tijdelijk op de plaats van de plaatshouders, met het document op alleen-lezen: opslaan, exporteren en afdrukken zijn dan niet mogelijk. Alleen voor een opgeslagen, ongewijzigd document. Ontwerp: `oa-uitrol/docs/ontwerp/anonimiseren-in-het-document.md`.

## 0.15.0 — 2026-11-23

**Archiefregeling 2026** (Stcrt. 2026, 40895). Ontwerp: `oa-uitrol/docs/ontwerp/archiefregeling-2026.md`.
- Nieuwe rollen: `taak` (art. 2.5) en `openbaarheid`, `beperkingsgrond`, `beperkingstermijn`, `beperkingEinddatum` (art. 2.12).
- Catalogus: MDTO (beperkingGebruik met termijn, activiteit als taak), RGBZ (aanvullingen) en TMLO (openbaarheid, context.activiteit). In MDTO en TMLO staan datum en auteur nu standaard aan.
- `archiefwet.ts`: de dertien gronden uit artikel 7.2 Archiefwet 2026 met hun maximale termijn (art. 7.4), `beperkingsgrond()`, `einddatumBeperking()`; waardelijsten `archiefwet-openbaarheid` en `archiefwet-beperkingsgrond`.
- Schema: velden die alleen bij "beperkt openbaar" gelden (`x-oa-toon-als`, `x-oa-verplicht-als`) en de maximale duur per grond (`allOf`). `ontbrekendeVelden()` telt de voorwaardelijk verplichte mee.
- Modelcontrole: waarschuwingen als een model geen veld heeft voor datum, auteur, taak of zaak, dossier of zaak, of openbaarheid.
- `Werkomgeving.versie` en `.platform`; `Omgeving`, `Integriteitscontrole`, `Versie.omgeving`, `Versie.integriteit`, `Weergave.profiel`; gebeurtenis `integriteit.afwijking`.

## 0.14.0 — 2026-11-23

**Meer gemeenten in één inrichting.** Ontwerp: `oa-uitrol/docs/multi-tenant.md`.
- `WieBenIk.gemeenteNaam` (zoals "Gemeente Haarlem") en `WieBenIk.gemeenten`: alle gemeenten waar de gebruiker bij hoort.
- `gemeentenUitToken()`: de thuisgemeente en de gemeenten uit een token van Keycloak (claim `organization` van Keycloak Organizations, met terugval op de claim `gemeente`). Integratielaag en beheerportaal lezen het token zo op dezelfde manier.
- `GemeenteRef`, `GEMEENTE_ID` en `gemeenteNaamUitId()`.
- `Informatieobject.gemeenteNaam`: de uitgever bij openbaarmaking.

## 0.13.0 — 2026-11-20

**Documenteigenschappen en het opmaakprofiel Titel.**
- `TITEL_ATTRIBUUT` en `TITEL_WAARDE`: een regel met het opmaakprofiel Titel staat in de html als `<h1 data-oa-stijl="titel">`.
- `STANDAARDEIGENSCHAPPEN` (titel, onderwerp, trefwoorden, auteur, omschrijving, categorie, status, taal), `Standaardeigenschap` en `Documenteigenschappen` (standaard en eigen).
- Optionele vermogens `eigenschappen-lezen` en `standaardeigenschap-schrijven`, met `Adapter.leesEigenschappen()` en `Adapter.schrijfStandaardeigenschap()`.
- `Voorstel.eigenschap`: een herstel dat een documenteigenschap zet in plaats van de tekst te wijzigen.
- `EIGENSCHAP_VAN_ROL`: welke standaardeigenschap bij een rol uit het metadatamodel hoort.

## 0.12.0 — 2026-11-20

**Het classificatiemodel reageert op de status.**
- `ClassificatiemodelConfig` krijgt `classificerenVerplichtBij` (een stuk krijgt die status alleen als het geclassificeerd is), `doorgevenBij` (die status gaat naar alle stukken in dezelfde zaak of, zonder zaak, hetzelfde dossier) en `statusKlassen` (per status de namen van klassen die de assistent voorstelt, zoals Afgebroken bij "geannuleerd"; vertrekpunt `STATUSKLASSEN_OPZET`).
- `ClassificatieAttribuut.verplichtBij`: verplicht zodra het stuk een van die statussen heeft of krijgt.
- `ontbreektVoorStatus()`, `klassenBijStatus()` en `attribuutVerplicht()`.
- De controle toetst de nieuwe statussen tegen het metadatamodel en de namen tegen de selectielijst, en waarschuwt bij doorgeven bij een status die niet vergrendelt.
- `Informatieobject.doorgegeven`: in het antwoord op het vastleggen van metadata, hoeveel andere stukken de status ook kregen.

## 0.11.0 — 2026-11-19

**Standaardattributen.** Attributen met een vaste betekenis, bij elke gemeente hetzelfde, zodat de assistent er iets mee kan.
- `STANDAARDATTRIBUTEN`: persoonsgegevens (AVG), beschikbaarheid, integriteit en vertrouwelijkheid (BIV, BIO), juridische bewaarplicht, openbaarheidsbeperking, hotspot en vitale informatie. Elk met groep, label, soort, keuzes, hulptekst, toelichting en bron.
- `ClassificatieAttribuut.standaard` en `.koppeling`: de gemeente zet een standaardattribuut aan (`nieuwStandaardAttribuut`) en past label, keuzes, hulptekst en verplicht aan; sleutel en soort liggen vast. De koppeling zegt welke keuze bij welke betekenis hoort ("de assistent vond een BSN" → "Met BSN").
- Getoetst: vaste sleutel en soort, een koppeling naar een keuze die niet (meer) bestaat (fout) of ontbreekt (waarschuwing), en een eigen attribuut met de sleutel van een standaardattribuut (fout).
- `attribuutGeldt`: de openbaarheidsbeperking geldt alleen bij blijvend bewaren. `voorstelPersoonsgegevens`: de keuze bij wat de herkenning van persoonsgegevens vond (BSN, andere gegevens, niets). `standaardVan`.

## 0.10.0 — 2026-11-19

**Categorieën en toetsvragen voor ondersteunende stukken.**
- `Ondersteunend` kent `categorieen` (`{ code, naam, voorbeelden, bewaartermijn }`, zoals "O3 Tussenversie, 6 maanden") en `toetsvragen`: vragen waarop het antwoord nee moet zijn, anders is het stuk niet ondersteunend. `bewaartermijn` op het hoogste niveau is nu alleen nodig zonder categorieën.
- Met categorieën is het resultaat `ondersteunend.<code>` (`ondersteunend.O3`); zonder blijft het `ondersteunend`. `isOndersteunend()`, `ondersteunendeKlassen()`; `ondersteunendResultaat(o, resultaat?)` zoekt de klasse op.
- `OPZET_ONDERSTEUNEND`: vijf categorieën (O1 Geen archiefbescheiden, O2 Kopie of dubbel, O3 Tussenversie, O4 Werkaantekening of hulpbestand, O5 Logistiek en routine) en vijf toetsvragen, naar de Archiefwet, de Handreiking Selectielijst 2020 en de Australische Normal Administrative Practice. Een vertrekpunt; de gemeente stelt termijnen en grondslag vast.
- Getoetst: code (hoofdletter, hoogstens zes tekens, uniek), naam, voorbeelden en termijn per categorie; hoogstens 12 categorieën en 10 toetsvragen. Een waarschuwing zonder toetsvragen.
- `Classificatie.toetsvragenBevestigd`: de medewerker bevestigde dat geen toetsvraag geldt.
- `bepaalBewaren` rekent met de termijn van de categorie; de uitleg volgt de vorm van de selectielijstklassen ("Vernietigen na 19-5-2027: 6 maanden na het classificeren (grondslag).").

## 0.9.0 — 2026-11-19

- **Zoektermen** in het classificatiemodel (`zoektermen: { resultaat, termen }[]`): woorden van de gemeente bij een klasse. Getoetst (bestaand resultaat, 2 tot 40 tekens, hoogstens 20 per klasse; een waarschuwing bij een uitgezet resultaat). `resultatenInGebruik` geeft ze mee als `zoektermen`.
- **Ondersteunende stukken** (`ondersteunend: { omschrijving, bewaartermijn, grondslag }`): stukken zonder archiefwaarde, geen klasse uit de selectielijst. Getoetst; zonder grondslag een fout. `ONDERSTEUNEND` en `ondersteunendResultaat`. `bepaalBewaren` rekent de termijn vanaf het classificeren (`start: "classificatie"`).
- Type `ZaakClassificatie` en `LEES.zaakclassificatie`: hoe andere stukken in dezelfde zaak of hetzelfde dossier zijn geclassificeerd (klassen en aantallen).

## 0.8.2 — 2026-11-19

- Gebeurtenissen `objecttype.ingetrokken` en `classificatiemodel.ingetrokken`: een geplande versie van het metadatamodel of het classificatiemodel (met een ingangsdatum in de toekomst) is ingetrokken en gaat nooit in.

## 0.8.1 — 2026-11-10

**Woo: "geen categorie" als keuze.** Niet elk stuk valt in een informatiecategorie van artikel 3.3 Woo (een gespreksverslag met een inwoner bijvoorbeeld); het valt wel onder de Woo en blijft opvraagbaar.
- `VeldKeuze.geenCategorie`: bij het veld met de rol informatiecategorie komt de waarde `GEEN_WOO_CATEGORIE` ("geen categorie (niet actief openbaar)") in de keuzelijst, met uitleg in de hulptekst. Zo is ook dat een vastgelegde keuze in plaats van een vergeten veld. De lijst van TOOI zelf blijft ongewijzigd.
- Nieuwe modellen (`standaardConfig`) bieden het aan. `controleerConfig` waarschuwt als de categorie verplicht is zonder deze keuze, en geeft een fout als de keuze bij een ander veld staat.

## 0.8.0 — 2026-11-10

**Classificeren, bewaren en vergrendelen** (`classificatie.ts`).

- De **Selectielijst gemeenten en intergemeentelijke organen 2020** als aparte ingang (`@digitaalgemeengoed/oa-contract/selectielijst`): 29 procestypen en 344 resultaten, met waardering, procestermijn en bewaartermijn. Gegenereerd door `scripts/selectielijst-2020.py` uit de gegevens van VNG-Realisatie/VNG-referentielijsten (EUPL). De lijst zit niet in het paneel; het paneel haalt op wat het nodig heeft.
- `ClassificatiemodelConfig`: naam, selectielijst, uitgezette resultaten, gemotiveerde afwijkingen, eigen attributen, `vergrendelBij` (ten minste één status) en `termijnStartBij`. `controleerClassificatiemodel` toetst dat, ook tegen de statussen van het metadatamodel.
- `bepaalBewaren`: waardering, bewaartermijn, brondatum en archiefactiedatum, met een uitleg in gewone taal. De termijn gaat in op de dag waarop het stuk de startstatus kreeg; bij een procestermijn "bestaansduur van het procesobject" op een datum die de medewerker invult. `telOp` en `duurInWoorden` voor ISO 8601-duren.
- `Wijzigingsvoorstel`; `Actor.vrijgever`; het object heeft `status`, `statusdata`, `classificatie`, `bewaren`, `vergrendeld` en `voorstellen`. Nieuwe gebeurtenissen: classificatiemodel.gepubliceerd, classificatie.vastgelegd, voorstel.ingediend, voorstel.goedgekeurd, voorstel.afgewezen.
- Nieuwe ingangen: `LEES.classificatie`, `LEES.classificatiemodel`, `LEES.voorstellen`, `LEES.voorstelWeergave`, `VASTLEG.classificatie`, `VASTLEG.voorstel`, `VASTLEG.beoordeling`.

## 0.7.0 — 2026-11-10

**Versies en naam van het metadatamodel.**

- `MetadatamodelConfig.naam`: de naam die de gemeente het model geeft (hoogstens 80 tekens). Leeg: de naam van het basismodel. Een andere naam is ook een nieuwe versie.
- `modelnaam(config)` en `modelVan(objecttype)`: naam en versie zoals medewerkers die zien ("RGBZ Haarlem", 4). Een schema zonder keuze heet "Standaardmodel".
- `Afdruk` heeft `objecttypeVersie` en `model`: het bestand weet met welk model het is vastgelegd.
- Nieuwe rol `status` (RGBZ: status). Een ouder schema krijgt een rol die later in de catalogus kwam via het element uit het basismodel.

## 0.6.0 — 2026-11-09

**Meting bij het anonimiseren** (`meting.ts`), voor de kwaliteit in het beheerportaal (Anonimiseren → Kwaliteit):

- `AnonimiseringsMeting` en `MetingItem`: per gegeven de soort, de bron (patroon, model, medewerker), de zekerheid, de uitkomst (bevestigd, gelaten, toegevoegd), de reden bij *Laat staan*, of de soort standaard wordt geanonimiseerd, een gewijzigde grondslag, de vorm, de lengte, een signaalwoord en het aantal plekken. **Nooit de waarde.**
- `vormVan`: de vorm van een waarde: cijfers worden `9`, hoofdletters `A`, kleine letters `a`; reeksen samengevoegd, spaties en leestekens blijven ("06-51209934" → `9-9`). `lengteVan`: kort, middel of lang.
- `regexUitVorm`: een begin voor een patroon (`9-9` → `\d+-\d+`).
- `SIGNAALWOORDEN` en `signaalVoor`: alleen woorden van een vaste lijst ("telefoon", "geboren", "burgemeester", …) die vlak voor een gegeven staan; nooit vrije tekst.
- `LAAT_STAAN_REDENEN`: geen persoonsgegeven, mag openbaar, verkeerde soort.

## 0.5.0 — 2026-11-09

**Metadatamodellen** (`metadatamodellen.ts`), voor de pagina Metadatamodel in het beheerportaal:

- `METADATAMODELLEN`: catalogi van MDTO 1.0, RGBZ 2.0 (ZGW Documenten-API) en TMLO 1.2: per veld de sleutel, het element in het model, label, uitleg, soort (tekst, lange tekst, datum, keuze, getal), waardelijst en of het model het verplicht noemt. Velden die geen element van het model zijn maar nodig voor de Woo of het zaakgericht werken, staan erbij als aanvulling.
- `WAARDELIJSTEN`, waaronder de Woo-informatiecategorieën uit TOOI, de vertrouwelijkheidaanduiding en status uit RGBZ, waardering en openbaarheid uit MDTO, en talen (ISO 639-1 en 639-2).
- `ROLLEN` (titel, omschrijving, informatiecategorie, vertrouwelijkheid, taal, zaak, dossier, auteur, datum, trefwoorden): wat een veld betekent voor de assistent, ongeacht het model.
- `MetadatamodelConfig` (de keuze van een gemeente, met eigen velden), `standaardConfig`, `controleerConfig` (fouten en waarschuwingen), `actieveVelden`, `schemaUitConfig` (JSON Schema met `x-mdto`/`x-rgbz`/`x-tmlo`, `x-oa-rol`, `x-oa-model` en de keuze zelf in `x-oa-config`), `configUitSchema`, `rollenVan` en `rolWaarden` (ook voor de oude versie 1).
- `Zoekresultaat.kern`: de waarden per rol. `LEES.objecttype(naam, versie?)`.

## 0.4.2 — 2026-11-09

De grondslag van een persoonsgegeven, begrijpelijk en aan te passen:

- `PII_CATEGORIE[c].uitleg`: wat onder de categorie valt en wat de AVG ervan zegt, in gewone taal. `grondslagLabel(c)`: "AVG art. 9 · bijzondere persoonsgegevens".
- `PiiInvoer.categorie` (optioneel): een andere categorie dan die van de soort.
- Route `VASTLEG.piiCategorie` en gebeurtenis `pii.categorie-gewijzigd`: een voorvertoning in een andere categorie zetten.
- Optioneel `Adapter.herkleurPii(plaatshouder, ppl)`.

## 0.4.1 — 2026-11-09

Toegankelijkheid van het bestand zelf (oa-wcag), alles optioneel:

- `ToegankelijkheidVraag.bestand`: het bestand (docx, xlsx, pptx) naast de html.
- `Bevinding.bron`: `"inhoud"` (de html) of `"bestand"`.
- `Plek.fragment`: tekst om de plek op te zoeken als er geen pad is.
- `leverBestand(voorkeur?: "ooxml")`: liever docx, xlsx of pptx, als de werkomgeving dat kan.

## 0.4.0 — 2026-11-09

Anonimiseren in het document (zoals de MIRA-demo):

- Vermogens `pii-markeren` (`markeerPii`, `leesPiiPlekken`, `herstelPii`, `zetPiiDefinitief`, `toonPiiPlek`), `pii-klik` (`bijPiiKlik`) en `eigenschap-schrijven` (`schrijfDocumenteigenschap`, voor de eigenschap Versie). Typen `PiiMarkering` en `PiiPlek`.
- `Versie.soort` (gewoon, anonimisering, terugzetting), `bronversie`, `ppl` (het niveau om de versie te lezen) en `beperkt` (alleen informatiebeheer). `Actor.beheerder`. `PiiRegistratie.status` (voorvertoning of bevestigd).
- Routes `VASTLEG.piiVervallen`, `piiBevestig`, `piiTerugzetten`, `versieTerugzetten`; gebeurtenissen `pii.teruggezet` en `versie.teruggezet`.

## 0.3.3 — 2026-11-09

Anonimiseren bij de bron (zoals de MIRA-demo):

- Optionele vermogens `tekst-vervangen` (`Adapter.vervangTekst(paren)`: waarden als heel woord vervangen in het document zelf, geeft het aantal) en `selectie-lezen` (`Adapter.leesSelectie()`).
- Register van persoonsgegevens: `PiiCategorie` (c1 art. 6 AES-256-GCM, c2 art. 9 ChaCha20-Poly1305, c3 art. 10 RSA-OAEP), `PII_CATEGORIE`, `PII_SOORT` (plaatshouder en categorie per soort), `PiiInvoer`, `PiiRegistratie`, `PiiRegister`, `PiiOnthuld`.
- `PiiSoort` uitgebreid: geboortedatum, bedrag, gezondheid, religie, etniciteit, biometrie, strafrechtelijk, overig.
- `Ppl` (0 tot 3) en `niveau` op `Actor` en `WieBenIk`.
- Gebeurtenissen `pii.geregistreerd`, `pii.ingezien`, `pii.vernietigd`; routes `LEES.pii`, `VASTLEG.pii`, `VASTLEG.piiOnthul`, `VASTLEG.piiVernietig`.

## 0.3.2 — 2026-11-09

Anonimiseren: `PiiSoort`, `Treffer`, `AnonimiseerVraag`/`AnonimiseerAntwoord`, `ToepassenVraag`/`ToepassenAntwoord`, `LEES.anonimiseren`, `LEES.anonimiserenToepassen`, `VASTLEG.anonimisering`. `Weergave.soort` ("weergave" of "geanonimiseerd") en `volgnummer`. Gebeurtenis `anonimisering.vastgelegd`.

## 0.3.1 — 2026-11-09

Zakelijk of persoonlijk: type `Aard`, `Informatieobject.aard`, gebeurtenis `aard.gewijzigd` en `VASTLEG.aard`. Alles optioneel: een platform zonder dit onderscheid levert zakelijk.

## 0.3.0 — 2026-11-08

Het origineel bewaren: optioneel vermogen `bestand-opleveren` met `Adapter.leverBestand()`, `Versie.weergaven` (MDTO: representaties), formaten `odt`, `ods`, `odp` en `pdf`, en `LEES.inhoud` en `LEES.weergave`. Contractversie 0.2.0.

## 0.2.0 — 2026-11-07

Zoeken (`LEES.zoeken`, `Zoekvraag`, `Zoekantwoord`), onleesbaar maken (`VASTLEG.onleesbaar`, gebeurtenis `object.onleesbaar-gemaakt`) en de velden `versleuteld` en `onleesbaarGemaakt` op een informatieobject.

## 0.1.0 — 2026-11-07

Fase 1 van het werkende prototype: contract, minimaal platform, integratielaag met twee ingangen, assistentkern, paneel en een demo-werkomgeving met de modules metadateren en toegankelijkheid.
