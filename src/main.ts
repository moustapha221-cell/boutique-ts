
import "./style.css";
import { formatPrix } from "./outils.ts";
import type { Produit } from "./types.ts";
import { catalogue } from "./catalogue.ts";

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

// Création d'une carte produit
function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else {
    bouton.textContent = "Ajouter au panier";
  }

  carte.append(titre, prix, bouton);

  return carte;
}

// Affichage du catalogue
function afficherCatalogue(): void {
  zoneCatalogue.replaceChildren(
    ...catalogue.map(creerCarte)
  );
}

// Afficher les produits
afficherCatalogue();

// Ces éléments seront utilisés dans les prochaines étapes.
console.log(listePanier);
console.log(zoneTotal);
console.log(compteur);
console.log(champRecherche);
console.log(filtreCategorie);
