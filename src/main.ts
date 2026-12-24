import "./style.css";
import { formatPrix } from "./outils.ts";
import type { Produit, LignePanier } from "./types.ts";
import { catalogue } from "./catalogue.ts";

import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  totalPanier
} from "./panier.ts";

// Récupération des éléments HTML
function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);

  if (!element) {
    throw new Error(
      `Élément ${selecteur} introuvable : vérifiez index.html`
    );
  }

  return element;
}

// Sélecteurs HTML
const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");

const messagePanierVide = trouver<HTMLParagraphElement>(
  "#message-panier-vide"
);

const boutonViderPanier = trouver<HTMLButtonElement>(
  "#vider-panier"
);

// État du panier
let panier: LignePanier[] = [];

// Recherche et filtrage des produits
function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  return catalogue.filter((produit) => {
    const correspondCategorie =
      categorie === "toutes" ||
      produit.categorie === categorie;

    const correspondRecherche =
      produit.nom.toLowerCase().includes(recherche);

    return correspondCategorie && correspondRecherche;
  });
}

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

    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
    });
  }

  carte.append(titre, prix, bouton);

  return carte;
}

// Affichage du catalogue
function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    zoneCatalogue.textContent =
      "Aucun produit ne correspond à votre recherche.";
    return;
  }

  zoneCatalogue.replaceChildren(
    ...produits.map(creerCarte)
  );
}

// Création d'une ligne du panier
function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const element = document.createElement("li");

  element.textContent =
    `${ligne.quantite} x ${ligne.produit.nom} : ` +
    formatPrix(ligne.produit.prix * ligne.quantite);

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Retirer";

  bouton.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });

  element.append(bouton);

  return element;
}

// Affichage du panier
function afficherPanier(): void {
  listePanier.replaceChildren(
    ...panier.map(creerLignePanier)
  );

  zoneTotal.textContent = formatPrix(totalPanier(panier));

  compteur.textContent = String(nombreArticles(panier));

  // Afficher le message uniquement si le panier est vide
  messagePanierVide.hidden = panier.length > 0;

  // Désactiver le bouton si le panier est vide
  boutonViderPanier.disabled = panier.length === 0;
}

// Événement de recherche
champRecherche.addEventListener("input", () => {
  afficherCatalogue();
});

// Événement de filtrage
filtreCategorie.addEventListener("change", () => {
  afficherCatalogue();
});
// Vider complètement le panier
boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm(
    "Voulez-vous vraiment vider votre panier ?"
  );

  if (confirmation) {
    panier = [];
    afficherPanier();
  }
});

// Affichage initial
afficherCatalogue();
afficherPanier();