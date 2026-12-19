// pups.ts — laadt alle data van pups.pupvanh.com op één plek.
// Data zelf: src/data/pups/ (teksten, designs, producten, fotos)
import tekstenData from '../data/pups/teksten.json';
import designsData from '../data/pups/designs.json';
import productenData from '../data/pups/producten.json';
import fotosData from '../data/pups/fotos.json';

export const designs = designsData.designs;
export const producten = productenData.producten;
export const fotos = fotosData;

// {designs} en {producten} in de teksten → het echte aantal
const aantallen: Record<string, number> = { designs: designs.length, producten: producten.length };
function vul(tekst: string) {
  return tekst.replace(/\{(\w+)\}/g, (m, k) => (k in aantallen ? String(aantallen[k]) : m));
}
function vulAlles(d: Record<string, string>) {
  return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, vul(v)]));
}

export const teksten = { nl: vulAlles(tekstenData.nl), en: vulAlles(tekstenData.en) };

/** Tekst in de standaardtaal (nl) voor in de HTML; de taalknop wisselt in de browser. */
export function t(sleutel: string): string {
  const v = teksten.nl[sleutel];
  if (v === undefined) throw new Error(`Pups: tekst "${sleutel}" ontbreekt in src/data/pups/teksten.json`);
  return v;
}
