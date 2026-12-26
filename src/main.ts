import "./style.css";

import {
  formatPrix,
  trierProduits,
  estTri,
  panierVersTexte,
  texteVersPanier
} from "./outils.ts";

import type { Produit, LignePanier, Tri } from "./types.ts";

import { catalogue } from "./catalogue.ts";
import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  quantiteDans,
  changerQuantite,
  resumeCommande,
  codeValide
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
const selectTri = trouver<HTMLSelectElement>("#tri");

const messagePanierVide = trouver<HTMLParagraphElement>(
  "#message-panier-vide"
);
const boutonViderPanier = trouver<HTMLButtonElement>(
  "#vider-panier"
);

const formulairePromo = trouver<HTMLFormElement>("#form-promo");
const champCodePromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");

const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
// État du panier
let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem("boutique-panier"),
  catalogue
);

// Recherche et filtrage des produits
function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  const valeurTri = selectTri.value;

  const produitsFiltres = catalogue.filter((produit) => {
    const correspondCategorie =
      categorie === "toutes" ||
      produit.categorie === categorie;

    const correspondRecherche =
      produit.nom.toLowerCase().includes(recherche);

    return correspondCategorie && correspondRecherche;
  });

  const tri: Tri = estTri(valeurTri) ? valeurTri : "aucun";

  return trierProduits(produitsFiltres, tri);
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

  const stock = document.createElement("p");
  const quantite = quantiteDans(panier, produit.id);
  const reste = produit.stock - quantite;

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    if (reste <= 3) {
      stock.textContent = `Plus que ${reste} disponible(s)`;
    } else {
      stock.textContent = `En stock : ${reste}`;
    }

    bouton.textContent = "Ajouter au panier";

bouton.addEventListener("click", () => {
  panier = ajouterAuPanier(panier, produit);
  afficherCatalogue();
  afficherPanier();
});

}

  carte.append(titre, prix, stock, bouton);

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

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "−";

  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherCatalogue();
    afficherPanier();
  });

  const quantite = document.createElement("span");
  quantite.textContent = String(ligne.quantite);

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;

  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherCatalogue();
    afficherPanier();
  });

  const description = document.createElement("span");
  description.textContent =
    ` ${ligne.produit.nom} : ` +
    formatPrix(ligne.produit.prix * ligne.quantite);

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";

  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherCatalogue();
    afficherPanier();
  });

  element.append(
    boutonMoins,
    quantite,
    boutonPlus,
    description,
    boutonRetirer
  );

  return element;
}


// Affichage du panier
function afficherPanier(): void {
    localStorage.setItem(
  "boutique-panier",
  panierVersTexte(panier)
);
  listePanier.replaceChildren(
    ...panier.map(creerLignePanier)
  );

 const resume = resumeCommande(
  panier,
  champCodePromo.value
);

zoneSousTotal.textContent = formatPrix(resume.sousTotal);

zoneRemise.textContent = formatPrix(resume.remise);

zoneLivraison.textContent =
  resume.livraison === 0 && panier.length > 0
    ? "Offerte"
    : formatPrix(resume.livraison);

zoneTotal.textContent = formatPrix(resume.total);

  compteur.textContent = String(nombreArticles(panier));

  // Afficher le message uniquement si le panier est vide
  messagePanierVide.hidden = panier.length > 0;

  // Désactiver le bouton si le panier est vide
  boutonViderPanier.disabled = panier.length === 0;
  }
  // Événement du code promo
formulairePromo.addEventListener("submit", (evenement) => {
  evenement.preventDefault();

  const code = champCodePromo.value;

  if (codeValide(code)) {
    messagePromo.textContent =
      "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});


// Événement de recherche
champRecherche.addEventListener("input", () => {
  afficherCatalogue();
});

// Événement de filtrage
filtreCategorie.addEventListener("change", () => {
  afficherCatalogue();
});
// Événement de tri
selectTri.addEventListener("change", () => {
  afficherCatalogue();
});
// Vider complètement le panier
boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm(
    "Voulez-vous vraiment vider votre panier ?"
  );

  if (confirmation) {
    panier = [];
     afficherCatalogue();
    afficherPanier();
  }
});

// Affichage initial
afficherCatalogue();
afficherPanier();