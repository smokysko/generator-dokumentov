import React, { useEffect, useRef, useState } from 'react';
import { getLang, persistLang, type Lang } from './tools-i18n';

/* Interaktívny generátor dokumentov: dokument je priamo editovateľný hárok,
   polia sú contentEditable spany v texte (klikni a píš). Hodnoty sa držia v
   ref-e (nie state), aby písanie nespôsobovalo re-render a stratu kurzora.
   PDF = tlač prehliadača (@media print skryje všetko okrem hárka), zachová
   slovenskú diakritiku aj presnú typografiu. Dokumenty sú po slovensky. */

type DocId = 'splnomocnenie' | 'kupna-zmluva-auto' | 'najomna-zmluva';

const DOCS: Array<{ id: DocId; sk: string; en: string }> = [
  { id: 'splnomocnenie', sk: 'Splnomocnenie', en: 'Power of attorney' },
  { id: 'kupna-zmluva-auto', sk: 'Kúpna zmluva, auto', en: 'Car purchase contract' },
  { id: 'najomna-zmluva', sk: 'Nájomná zmluva, byt', en: 'Apartment lease' },
];

const todaySk = () => new Date().toLocaleDateString('sk-SK');

/* per-document value stores survive template switches */
const STORES: Record<DocId, Record<string, string>> = {
  'splnomocnenie': {}, 'kupna-zmluva-auto': {}, 'najomna-zmluva': {},
};

const Field: React.FC<{ store: Record<string, string>; k: string; ph: string; w?: number; center?: boolean }> = ({ store, k, ph, w, center }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ref.current && ref.current.innerText !== (store[k] || '')) ref.current.innerText = store[k] || '';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <span
      ref={ref}
      className={`dg-field ${center ? 'c' : ''}`}
      data-ph={ph}
      style={w ? { minWidth: w } : undefined}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onInput={(e) => { store[k] = (e.currentTarget as HTMLElement).innerText.replace(/\n/g, ' '); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); } }}
    />
  );
};

/* ---------- osoba (meno, nar., bytom, OP), opakovaný blok ---------- */
const Osoba: React.FC<{ store: Record<string, string>; p: string }> = ({ store, p }) => (
  <p className="dg-osoba">
    <Field store={store} k={`${p}.meno`} ph="meno a priezvisko" w={230} />, narodený/á <Field store={store} k={`${p}.nar`} ph="dátum narodenia" w={110} />,<br />
    trvale bytom <Field store={store} k={`${p}.adresa`} ph="ulica, mesto" w={280} />, číslo OP: <Field store={store} k={`${p}.op`} ph="číslo OP" w={100} />
  </p>
);

const Splnomocnenie: React.FC<{ s: Record<string, string> }> = ({ s }) => (
  <>
    <h1 className="dg-title">SPLNOMOCNENIE</h1>
    <p className="dg-sec">Splnomocniteľ</p>
    <Osoba store={s} p="splnomocnitel" />
    <p>týmto splnomocňujem</p>
    <p className="dg-sec">Splnomocnenca</p>
    <Osoba store={s} p="splnomocnenec" />
    <p>
      aby ma zastupoval/a a vykonával/a v mojom mene všetky právne úkony vo veci:{' '}
      <Field store={s} k="rozsah" ph="rozsah splnomocnenia (napr. prepis vozidla EČV ... na dopravnom inšpektoráte)" w={420} />.
    </p>
    <p>
      Toto splnomocnenie sa udeľuje na dobu <Field store={s} k="doba" ph="určitú do ... / neurčitú" w={200} /> a
      splnomocnenec je oprávnený konať v uvedenom rozsahu samostatne.
    </p>
    <p className="dg-place">
      V <Field store={s} k="mesto" ph="mesto" w={130} />, dňa <Field store={s} k="datum" ph={todaySk()} w={110} />
    </p>
    <div className="dg-signs">
      <div><span className="ln" /><span>splnomocniteľ<br />(úradne osvedčený podpis)</span></div>
      <div><span className="ln" /><span>splnomocnenec<br />(splnomocnenie prijímam)</span></div>
    </div>
  </>
);

const KupnaZmluva: React.FC<{ s: Record<string, string> }> = ({ s }) => (
  <>
    <h1 className="dg-title">KÚPNA ZMLUVA</h1>
    <p className="dg-subtitle">o prevode vlastníctva motorového vozidla uzavretá podľa § 588 a nasl. Občianskeho zákonníka</p>
    <p className="dg-sec">Predávajúci</p>
    <Osoba store={s} p="predavajuci" />
    <p className="dg-sec">Kupujúci</p>
    <Osoba store={s} p="kupujuci" />

    <p className="dg-cl">Článok I, Predmet zmluvy</p>
    <p>
      Predávajúci je výlučným vlastníkom motorového vozidla značky <Field store={s} k="znacka" ph="značka a model" w={200} />,
      EČV: <Field store={s} k="ecv" ph="EČV" w={90} />, VIN: <Field store={s} k="vin" ph="VIN" w={170} />,
      rok výroby: <Field store={s} k="rok" ph="rok" w={60} />, farba: <Field store={s} k="farba" ph="farba" w={100} />,
      stav tachometra: <Field store={s} k="km" ph="km" w={90} /> km (ďalej len „vozidlo").
      Predávajúci predáva vozidlo kupujúcemu a kupujúci ho za dohodnutú kúpnu cenu kupuje do svojho výlučného vlastníctva.
    </p>

    <p className="dg-cl">Článok II, Kúpna cena</p>
    <p>
      Kúpna cena vozidla je <Field store={s} k="cena" ph="suma" w={100} /> € (slovom{' '}
      <Field store={s} k="cenaSlovom" ph="suma slovom" w={240} />), splatná{' '}
      <Field store={s} k="uhrada" ph="v hotovosti pri podpise zmluvy / prevodom na účet IBAN ..." w={330} />.
    </p>

    <p className="dg-cl">Článok III, Vyhlásenia</p>
    <p>
      Predávajúci vyhlasuje, že na vozidle neviaznu žiadne práva tretích osôb, dlhy ani ťarchy a že kupujúceho
      oboznámil s technickým stavom vozidla, vrátane týchto známych vád:{' '}
      <Field store={s} k="vady" ph="známe vady / bez známych vád" w={300} />.
      Kupujúci vyhlasuje, že sa so stavom vozidla oboznámil obhliadkou a skúšobnou jazdou a v tomto stave ho kupuje.
    </p>

    <p className="dg-cl">Článok IV, Odovzdanie vozidla</p>
    <p>
      Predávajúci odovzdá kupujúcemu vozidlo, osvedčenie o evidencii, {' '}
      <Field store={s} k="kluce" ph="počet" w={50} /> ks kľúčov a ostatné príslušenstvo dňa{' '}
      <Field store={s} k="odovzdanie" ph="dátum" w={110} />. Zmluvné strany sa zaväzujú poskytnúť si súčinnosť pri
      zmene držby vozidla v evidencii vozidiel do 15 dní od podpisu zmluvy.
    </p>

    <p className="dg-cl">Článok V, Záverečné ustanovenia</p>
    <p>
      Zmluva nadobúda platnosť a účinnosť dňom podpisu oboma zmluvnými stranami. Je vyhotovená v dvoch rovnopisoch,
      po jednom pre každú zmluvnú stranu. Zmluvné strany vyhlasujú, že si zmluvu prečítali, jej obsahu porozumeli
      a na znak súhlasu ju vlastnoručne podpisujú.
    </p>
    <p className="dg-place">
      V <Field store={s} k="mesto" ph="mesto" w={130} />, dňa <Field store={s} k="datum" ph={todaySk()} w={110} />
    </p>
    <div className="dg-signs">
      <div><span className="ln" /><span>predávajúci</span></div>
      <div><span className="ln" /><span>kupujúci</span></div>
    </div>
  </>
);

const NajomnaZmluva: React.FC<{ s: Record<string, string> }> = ({ s }) => (
  <>
    <h1 className="dg-title">NÁJOMNÁ ZMLUVA</h1>
    <p className="dg-subtitle">o nájme bytu uzavretá podľa § 663 a nasl. Občianskeho zákonníka</p>
    <p className="dg-sec">Prenajímateľ</p>
    <Osoba store={s} p="prenajimatel" />
    <p className="dg-sec">Nájomca</p>
    <Osoba store={s} p="najomca" />

    <p className="dg-cl">Článok I, Predmet nájmu</p>
    <p>
      Prenajímateľ je vlastníkom bytu č. <Field store={s} k="cislo" ph="č." w={50} /> na{' '}
      <Field store={s} k="poschodie" ph="poschodie" w={80} />. poschodí bytového domu na adrese{' '}
      <Field store={s} k="adresa" ph="ulica, mesto" w={280} />, pozostávajúceho z{' '}
      <Field store={s} k="izby" ph="počet" w={50} /> izieb s príslušenstvom, s podlahovou plochou{' '}
      <Field store={s} k="plocha" ph="m²" w={60} /> m². Prenajímateľ prenecháva byt nájomcovi do užívania na bývanie.
    </p>

    <p className="dg-cl">Článok II, Doba nájmu</p>
    <p>
      Nájom sa uzatvára na dobu <Field store={s} k="doba" ph="určitú / neurčitú" w={140} /> od{' '}
      <Field store={s} k="od" ph="dátum" w={110} /> do <Field store={s} k="do" ph="dátum /," w={110} />.
    </p>

    <p className="dg-cl">Článok III, Nájomné a úhrady</p>
    <p>
      Nájomné je dohodnuté vo výške <Field store={s} k="najomne" ph="suma" w={90} /> € mesačne; úhrady za plnenia
      spojené s užívaním bytu (energie, služby) vo výške <Field store={s} k="energie" ph="suma" w={90} /> € mesačne.
      Nájomné a úhrady sú splatné vždy do <Field store={s} k="splatnost" ph="dňa" w={50} />. dňa príslušného mesiaca
      na účet prenajímateľa IBAN: <Field store={s} k="iban" ph="IBAN" w={230} />.
    </p>

    <p className="dg-cl">Článok IV, Kaucia</p>
    <p>
      Nájomca zložil pri podpise zmluvy peňažnú zábezpeku (kauciu) vo výške{' '}
      <Field store={s} k="kaucia" ph="suma" w={90} /> €, ktorú prenajímateľ vráti do jedného mesiaca po skončení
      nájmu a odovzdaní bytu, po započítaní prípadných pohľadávok voči nájomcovi.
    </p>

    <p className="dg-cl">Článok V, Práva a povinnosti</p>
    <p>
      Nájomca je povinný užívať byt riadne, dodržiavať domový poriadok a bez súhlasu prenajímateľa nevykonávať
      stavebné úpravy ani neprenechať byt do podnájmu. Prenajímateľ je povinný zabezpečiť nájomcovi nerušený výkon
      práv spojených s užívaním bytu. Drobné opravy a bežnú údržbu hradí nájomca.
    </p>

    <p className="dg-cl">Článok VI, Záverečné ustanovenia</p>
    <p>
      Zmluva nadobúda platnosť dňom podpisu oboma zmluvnými stranami. Je vyhotovená v dvoch rovnopisoch, po jednom
      pre každú zmluvnú stranu. Zmluvné strany vyhlasujú, že si zmluvu prečítali, jej obsahu porozumeli a na znak
      súhlasu ju vlastnoručne podpisujú.
    </p>
    <p className="dg-place">
      V <Field store={s} k="mesto" ph="mesto" w={130} />, dňa <Field store={s} k="datum" ph={todaySk()} w={110} />
    </p>
    <div className="dg-signs">
      <div><span className="ln" /><span>prenajímateľ</span></div>
      <div><span className="ln" /><span>nájomca</span></div>
    </div>
  </>
);

export default function GeneratorDokumentov() {
  const [lang, setLang] = useState<Lang>(getLang());
  const t = (sk: string, en: string) => (lang === 'sk' ? sk : en);
  useEffect(() => { persistLang(lang); }, [lang]);

  const [docId, setDocId] = useState<DocId>('splnomocnenie');
  const [resetTick, setResetTick] = useState(0);
  const store = STORES[docId];

  const reset = () => {
    Object.keys(store).forEach((k) => delete store[k]);
    setResetTick((x) => x + 1);
  };

  return (
    <div className="dg-app">
      <header className="dg-top">
        <div className="dg-logo"><span className="sym" aria-hidden="true">✎</span>{t('Generátor dokumentov', 'Document generator')}</div>
        <span className="dg-spacer" />
        <div className="lang-switch">
          <button className={lang === 'sk' ? 'on' : ''} onClick={() => setLang('sk')}>SK</button>
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
        <a className="dg-back" href="/#tools">← {t('Portfólio', 'Portfolio')}</a>
      </header>

      <div className="dg-bar">
        <div className="dg-tabs" role="tablist">
          {DOCS.map((d) => (
            <button key={d.id} role="tab" aria-selected={d.id === docId} className={d.id === docId ? 'on' : ''}
              onClick={() => setDocId(d.id)}>
              {lang === 'sk' ? d.sk : d.en}
            </button>
          ))}
        </div>
        <div className="dg-actions">
          <button className="dg-ghost" onClick={reset}>{t('Vymazať polia', 'Clear fields')}</button>
          <button className="dg-primary" onClick={() => window.print()}>⤓ {t('Stiahnuť PDF / Tlačiť', 'Download PDF / Print')}</button>
        </div>
      </div>

      <p className="dg-hint">
        ✏️ {t('Klikni na ktorékoľvek podčiarknuté pole priamo v dokumente a píš. Prázdne polia sa vytlačia ako čiara na ručné doplnenie.',
             'Click any underlined field right in the document and type. Empty fields print as a blank line to fill in by hand.')}
        {lang === 'en' && <em> (The documents themselves are in Slovak.)</em>}
      </p>

      <div className="dg-sheetwrap">
        <div className="dg-sheet" key={docId + ':' + resetTick}>
          {docId === 'splnomocnenie' && <Splnomocnenie s={store} />}
          {docId === 'kupna-zmluva-auto' && <KupnaZmluva s={store} />}
          {docId === 'najomna-zmluva' && <NajomnaZmluva s={store} />}
        </div>
      </div>

      <p className="dg-disclaimer">
        {t('Vzory slúžia na bežné použitie a nie sú právnym poradenstvom. Pri zložitejších prípadoch sa poraď s advokátom. Dokument sa spracúva výlučne v tvojom prehliadači, nič sa nikam neodosiela.',
           'The templates are for common use and are not legal advice. For complex cases consult a lawyer. The document is processed entirely in your browser, nothing is sent anywhere.')}
      </p>
    </div>
  );
}
