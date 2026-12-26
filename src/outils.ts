import type { Produit, Tri, LignePanier } from "./types.ts";

const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function trierProduits(
  produits: Produit[],
  tri: Tri
): Produit[] {
  switch (tri) {
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);

    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);

    case "nom":
      return produits.toSorted((a, b) =>
        a.nom.localeCompare(b.nom, "fr")
      );

    case "aucun":
    default:
      return produits.toSorted((a, b) => a.id - b.id);
  }
}

export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}
export function panierVersTexte(
  panier: LignePanier[]
): string {
  const donnees = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite
  }));

  return JSON.stringify(donnees);
}

export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[]
): LignePanier[] {
  if (texte === null) {
    return [];
  }

  try {
    const donnees: unknown = JSON.parse(texte);

    if (!Array.isArray(donnees)) {
      return [];
    }

    const panier: LignePanier[] = [];

    for (const element of donnees) {
      if (
        typeof element !== "object" ||
        element === null ||
        !("id" in element) ||
        !("quantite" in element)
      ) {
        continue;
      }

      const id = element.id;
      const quantite = element.quantite;

      if (
        typeof id !== "number" ||
        !Number.isInteger(id) ||
        typeof quantite !== "number" ||
        !Number.isInteger(quantite) ||
        quantite <= 0
      ) {
        continue;
      }

      const produit = catalogue.find(
        (article) => article.id === id
      );

      if (!produit || produit.stock <= 0) {
        continue;
      }

      const quantiteFinale = Math.min(
        quantite,
        produit.stock
      );

      const ligneExistante = panier.find(
        (ligne) => ligne.produit.id === id
      );

      if (ligneExistante) {
        ligneExistante.quantite = Math.min(
          ligneExistante.quantite + quantiteFinale,
          produit.stock
        );
      } else {
        panier.push({
          produit,
          quantite: quantiteFinale
        });
      }
    }

    return panier;
  } catch {
    return [];
  }
}