import "./style.css";
import { catalogue } from "./catalogue.ts";
import type { LignePanier, Produit, Tri } from "./types.ts";
import { formatPrix, estTri, trierProduits, panierVersTexte, texteVersPanier } from "./outils.ts";
import {
  ajouterAuPanier,
  changerQuantite,
  quantiteDans,
  retirerDuPanier,
  nombreArticles,
  codeValide,
  resumeCommande,
} from "./panier.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");

const messageVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider");

const choixTri = trouver<HTMLSelectElement>("#tri");

const formPromo = trouver<HTMLFormElement>("#form-promo");
const champCode = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const zoneSousTotal = trouver<HTMLSpanElement>("#sous-total");
const zoneRemise = trouver<HTMLSpanElement>("#remise");
const zoneLivraison = trouver<HTMLSpanElement>("#livraison");

// État de l'application
let codePromo = "";
let tri: Tri = "aucun";
let panier: LignePanier[] = texteVersPanier(localStorage.getItem("boutique-panier"), catalogue);

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const reste = produit.stock - quantiteDans(panier, produit.id);
  const stock = document.createElement("p");
  let texteBouton = "Ajouter au panier";

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    texteBouton = "Épuisé";
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    texteBouton = "Stock atteint";
  } else if (reste <= 3) {
    stock.textContent = `Plus que ${reste} disponible(s)`;
  } else {
    stock.textContent = `En stock : ${reste}`;
  }

  const bouton = creerBouton(texteBouton, () => (panier = ajouterAuPanier(panier, produit)));
  bouton.disabled = reste === 0;

  carte.append(titre, prix, stock, bouton);
  return carte;
}

function creerBouton(texte: string, action: () => void): HTMLButtonElement {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.addEventListener("click", () => {
    action();
    afficherPanier();
  });
  return bouton;
}

function produitsAffiches(): Produit[] {
  const categorie = filtreCategorie.value;
  const texte = champRecherche.value.trim().toLowerCase();

  return catalogue.filter(
    (produit) =>
      (categorie === "toutes" || produit.categorie === categorie) &&
      produit.nom.toLowerCase().includes(texte)
  );
}

function afficherCatalogue(): void {
  const produits = trierProduits(produitsAffiches(), tri);

  if (produits.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }

  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function creerLignePanier({ produit, quantite }: LignePanier): HTMLLIElement {
  const li = document.createElement("li");
  const moins = creerBouton("-", () => (panier = changerQuantite(panier, produit.id, -1)));
  const plus = creerBouton("+", () => (panier = changerQuantite(panier, produit.id, 1)));
  plus.disabled = quantite >= produit.stock;
  const retirer = creerBouton("Retirer", () => (panier = retirerDuPanier(panier, produit.id)));

  li.append(moins, ` ${quantite} `, plus, ` ${produit.nom} : ${formatPrix(produit.prix * quantite)} `, retirer);
  return li;
}

function afficherPanier(): void {
  localStorage.setItem("boutique-panier", panierVersTexte(panier));
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  const resume = resumeCommande(panier, codePromo);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent = resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
  compteur.textContent = String(nombreArticles(panier));
  messageVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;
  afficherCatalogue();
}

boutonVider.addEventListener("click", () => {
  if (confirm("Vider le panier ?")) {
    panier = [];
    afficherPanier();
  }
});

formPromo.addEventListener("submit", (event) => {
  event.preventDefault();
  codePromo = champCode.value;
  messagePromo.textContent = codeValide(codePromo)
    ? "Code TERANGA10 appliqué : 10 % de remise."
    : "Code inconnu.";
  afficherPanier();
});
choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

afficherPanier();