
import "./style.css";
import { formatPrix } from "./outils.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);

  if (!element) {
    throw new Error(
      `Élément ${selecteur} introuvable : vérifiez index.html`
    );
  }

  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
console.log(zoneCatalogue);
console.log(listePanier);
console.log(zoneTotal);
console.log(compteur);
console.log(champRecherche);
console.log(filtreCategorie);
console.log(formatPrix(62000));