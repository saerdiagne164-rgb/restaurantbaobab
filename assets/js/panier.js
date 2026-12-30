/* Page panier : quantités, totaux et commande */
const form = document.getElementById("formCommande");
const frais = () => form.type.value === "Livraison" ? CONFIG.fraisLivraison : 0;

function afficherPanier() {
  const lignes = Panier.lignes(), zone = document.getElementById("lignes");
  zone.innerHTML = lignes.length ? lignes.map(l => `
    <div class="card carte mb-3"><div class="card-body d-flex flex-wrap align-items-center gap-3">
      <img src="${echapper(urlImage(l.image))}" alt="${echapper(l.nom)}" class="vignette">
      <div class="flex-grow-1"><h3 class="h6 mb-1">${echapper(l.nom)}</h3><span class="small text-secondary">${fcfa(l.prix)} l'unité</span></div>
      <div class="input-group quantite">
        <button class="btn btn-outline-secondary" data-moins="${l.id}" aria-label="Diminuer">−</button>
        <input class="form-control text-center" type="number" min="1" max="99" value="${l.quantite}" data-qte="${l.id}" aria-label="Quantité de ${echapper(l.nom)}">
        <button class="btn btn-outline-secondary" data-plus="${l.id}" aria-label="Augmenter">+</button>
      </div>
      <strong class="sous-total">${fcfa(l.prix * l.quantite)}</strong>
      <button class="btn btn-outline-danger" data-retirer="${l.id}" aria-label="Supprimer ${echapper(l.nom)}"><i class="bi bi-trash"></i> <span class="d-md-none">Supprimer</span></button>
    </div></div>`).join("")
    : `<div class="text-center py-5"><p>Votre panier est vide.</p><a class="btn btn-niam" href="${pageUrl("menu.html")}">Découvrir notre menu</a></div>`;
  recapitulatif();
}
function recapitulatif() {
  const lignes = Panier.lignes(), total = Panier.total();
  document.getElementById("recap").innerHTML = lignes.map(l =>
    `<li class="d-flex justify-content-between"><span>${l.quantite} × ${echapper(l.nom)}</span><span>${fcfa(l.quantite * l.prix)}</span></li>`).join("") +
    (frais() && lignes.length ? `<li class="d-flex justify-content-between"><span>Livraison</span><span>${fcfa(frais())}</span></li>` : "");
  document.getElementById("total").textContent = fcfa(lignes.length ? total + frais() : 0);
  document.getElementById("confirmer").disabled = !lignes.length;
}

document.getElementById("lignes").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const id = Number(b.dataset.plus || b.dataset.moins || b.dataset.retirer);
  const ligne = Panier.lignes().find(l => l.id === id); if (!ligne) return;
  if (b.dataset.retirer) { Panier.retirer(id); toast(`${ligne.nom} retiré du panier`, "secondary"); }
  else Panier.quantite(id, ligne.quantite + (b.dataset.plus ? 1 : -1));
  afficherPanier();
});
document.getElementById("lignes").addEventListener("change", e => {
  if (e.target.dataset.qte) { Panier.quantite(Number(e.target.dataset.qte), parseInt(e.target.value, 10) || 1); afficherPanier(); }
});

function majType() {
  const livraison = form.type.value === "Livraison";
  document.getElementById("blocAdresse").hidden = !livraison;
  form.adresse.required = livraison;
  recapitulatif();
}
if (!CONFIG.livraison) form.type.querySelector('[value="Livraison"]').remove();
form.type.addEventListener("change", majType);

form.addEventListener("submit", e => {
  e.preventDefault();
  if (!Panier.lignes().length || !validerFormulaire(form)) return;
  const lignes = Panier.lignes(), total = Panier.total() + frais();
  const commande = {
    numero: "NN-" + Date.now().toString().slice(-6), date: new Date().toISOString(), statut: "En attente",
    nom: form.nom.value.trim(), telephone: form.telephone.value.trim(), type: form.type.value,
    adresse: form.type.value === "Livraison" ? form.adresse.value.trim() : "",
    instructions: form.instructions.value.trim(), total,
    produits: lignes.map(l => ({ nom: l.nom, quantite: l.quantite, prix: l.prix }))
  };
  Stockage.ecrire("nn_commandes", [commande, ...Stockage.lire("nn_commandes", [])]);
  const texte = [`Commande ${commande.numero} - ${CONFIG.nom}`, `Nom : ${commande.nom}`, `Téléphone : ${commande.telephone}`,
    `Type : ${commande.type}`, commande.adresse && `Adresse : ${commande.adresse}`, "",
    ...lignes.map(l => `• ${l.quantite} × ${l.nom} : ${fcfa(l.quantite * l.prix)}`),
    frais() ? `• Livraison : ${fcfa(frais())}` : null, `TOTAL : ${fcfa(total)}`,
    commande.instructions && `Instructions : ${commande.instructions}`].filter(x => x !== null && x !== false && x !== undefined).join("\n");
  const zone = document.getElementById("confirmation");
  afficherConfirmation(zone, `Commande ${commande.numero} préparée`, texte);
  zone.insertAdjacentHTML("beforeend", `<button type="button" class="btn btn-niam mb-3" id="vider">J'ai envoyé le message : vider le panier</button>`);
  document.getElementById("vider").onclick = ev => { Panier.vider(); afficherPanier(); ev.target.remove(); toast("Panier vidé"); };
});
majType();
afficherPanier();
