# Generátor dokumentov ✍️

Bezplatný interaktívny generátor dokumentov. Vyberieš si vzor, klikneš na ktorékoľvek podčiarknuté pole priamo v dokumente a píšeš. Hotový dokument stiahneš ako PDF. Polia, ktoré nevyplníš, sa vytlačia ako čiary na ručné doplnenie.

**▶ Živá ukážka: [mokanmart.in/generator-dokumentov](https://mokanmart.in/generator-dokumentov)**

![Generátor dokumentov](docs/screenshot.png)

## Dostupné vzory

* splnomocnenie
* kúpna zmluva na motorové vozidlo (podľa § 588 Občianskeho zákonníka)
* nájomná zmluva na byt (podľa § 663 Občianskeho zákonníka)

## Ako to funguje

Polia sú editovateľné `contentEditable` prvky priamo v texte dokumentu. Hodnoty sa držia v refoch, nie v state, takže písanie nikdy nespôsobí prekreslenie a nestratí kurzor. Každý vzor má vlastné úložisko hodnôt, ktoré prežije prepnutie medzi vzormi.

PDF sa nevytvára cez pdf-lib, ale cez tlač prehliadača (`window.print()` s CSS pravidlami `@media print`). Dôvod je, že tak sa zachová slovenská diakritika aj presná typografia hárku, čo štandardné fonty v pdf-lib nezvládnu. Logika je v súbore [`src/GeneratorDokumentov.tsx`](src/GeneratorDokumentov.tsx).

Celé to beží v prehliadači, žiadny dokument sa neodosiela na server.

## Technológie

* React 18, TypeScript, Vite, žiadne ďalšie závislosti
* dvojjazyčné rozhranie (SK/EN), samotné dokumenty sú po slovensky

## Spustenie

```bash
npm install
npm run dev
```

## Licencia

MIT © [Martin Mokaň](https://mokanmart.in), fullstack vývojár. Ďalšie bezplatné nástroje nájdeš na [mokanmart.in](https://mokanmart.in/#tools).

> Vzory slúžia na bežné použitie a nie sú právnym poradenstvom. Pri zložitejších prípadoch sa poraď s advokátom.
