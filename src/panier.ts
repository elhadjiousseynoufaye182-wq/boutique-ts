import type { LignePanier, Produit } from "./types.ts";

export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  return panier.find((l) => l.produit.id === idProduit)?.quantite ?? 0;
}

export function changerQuantite(panier: LignePanier[], idProduit: number, ecart: number): LignePanier[] {
  return panier
    .map((l) =>
      l.produit.id === idProduit
        ? { ...l, quantite: Math.min(l.quantite + ecart, l.produit.stock) }
        : l
    )
    .filter((l) => l.quantite > 0);
}

export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  const quantite = quantiteDans(panier, produit.id);
  if (quantite >= produit.stock) return panier;
  if (quantite === 0) return [...panier, { produit, quantite: 1 }];
  return changerQuantite(panier, produit.id, 1);
}

export function retirerDuPanier(panier: LignePanier[], idProduit: number): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== idProduit);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((somme, ligne) => somme + ligne.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce((somme, ligne) => somme + ligne.produit.prix * ligne.quantite, 0);
}