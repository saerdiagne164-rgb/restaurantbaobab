/* Catalogue : affichage, filtres, recherche, ajout au panier. Utilisé aussi sur l'accueil. */
function carteProduit(p) {
  return `<div class="col-sm-6 col-lg-4 col-xl-3"><article class="card carte h-100">
    <img src="${echapper(urlImage(p.image))}" class="card-img-top" alt="${echapper(p.nom)}" loading="lazy" width="400" height="300">
    <div class="card-body d-flex flex-column">
      <p class="mb-1"><span class="badge badge-niam">${echapper(p.categorie)}</span></p>
      <h3 class="h5">${echapper(p.nom)}</h3>
      <p class="text-secondary small flex-grow-1">${echapper(p.description)}</p>
      <p class="prix">${fcfa(p.prix)} <small>(exemple)</small></p>
      <button class="btn btn-niam" data-ajouter="${p.id}" ${p.disponible ? "" : "disabled"}><i class="bi bi-cart-plus" aria-hidden="true"></i> ${p.disponible ? "Ajouter au panier" : "Indisponible"}</button>
    </div></article></div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-ajouter]");
  if (b) Panier.ajouter(Number(b.dataset.ajouter));
});

/* Accueil */
const populaires = document.getElementById("populaires");
if (populaires) {
  populaires.innerHTML = getProduits().filter(p => p.populaire && p.disponible).slice(0, 4).map(carteProduit).join("");
  document.getElementById("categories").innerHTML = getCategories().map(c => {
    const p = getProduits().find(x => x.categorie === c);
    return `<div class="col-6 col-md-3"><a class="card carte categorie h-100" href="${pageUrl("menu.html")}?categorie=${encodeURIComponent(c)}">
      ${p ? `<img src="${echapper(urlImage(p.image))}" alt="" loading="lazy" class="card-img-top">` : ""}<span class="card-body fw-bold text-center">${echapper(c)}</span></a></div>`;
  }).join("");
}

/* Page menu */
const catalogue = document.getElementById("catalogue");
if (catalogue) {
  const filtres = document.getElementById("filtres"), recherche = document.getElementById("recherche");
  const demandee = new URLSearchParams(location.search).get("categorie");
  let active = getCategories().includes(demandee) ? demandee : "Tous";
  const simplifier = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function afficher() {
    const q = simplifier(recherche.value.trim());
    const liste = getProduits().filter(p =>
      (active === "Tous" || p.categorie === active) && simplifier(p.nom + " " + p.description).includes(q));
    catalogue.innerHTML = liste.map(carteProduit).join("") ||
      `<p class="text-center py-5">Aucun produit ne correspond à votre recherche.</p>`;
    document.getElementById("nbResultats").textContent = `${liste.length} produit(s)`;
    filtres.innerHTML = ["Tous", ...getCategories()].map(c =>
      `<button type="button" class="btn filtre${c === active ? " actif" : ""}" aria-pressed="${c === active}" data-cat="${echapper(c)}">${echapper(c)}</button>`).join("");
  }
  filtres.addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) { active = b.dataset.cat; afficher(); } });
  recherche.addEventListener("input", afficher);
  afficher();
}
