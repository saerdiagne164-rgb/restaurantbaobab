/* Navbar, footer et bouton WhatsApp communs aux pages publiques */
(() => {
  const liens = [["index.html", "Accueil"], ["about.html", "À propos"], ["services.html", "Services"], ["menu.html", "Menu"],
    ["reservation.html", "Réservation"], ["realisations.html", "Réalisations"], ["actualites.html", "Actualités"], ["contact.html", "Contact"]];
  const page = location.pathname.split("/").pop() || "index.html";
  const urlAdmin = `${BASE ? "" : "pages/"}admin/login.html`;
  const reseaux = [["facebook", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"]]
    .filter(([c]) => /^https:\/\//.test(CONFIG[c]))
    .map(([c, n]) => `<a class="me-3 fs-4" href="${echapper(CONFIG[c])}" target="_blank" rel="noopener" aria-label="${n}"><i class="bi bi-${c}"></i></a>`).join("");

  document.getElementById("entete").innerHTML = `
  <a class="visually-hidden-focusable" href="${location.pathname}${location.search}#contenu">Aller au contenu</a>
  <nav class="navbar navbar-expand-xl sticky-top barre" aria-label="Navigation principale"><div class="container">
    <a class="navbar-brand d-flex align-items-center gap-2" href="${pageUrl("index.html")}"><img src="${BASE}assets/images/logo-baobab.svg" width="44" height="44" alt="Logo Le Baobab">${echapper(CONFIG.nom)}</a>
    <a class="btn btn-outline-dark position-relative ms-auto me-2 order-xl-3" href="${pageUrl("panier.html")}" aria-label="Voir le panier"><i class="bi bi-cart3" aria-hidden="true"></i> <span class="compteur-panier badge text-bg-danger">0</span></a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav" aria-controls="nav" aria-expanded="false" aria-label="Ouvrir le menu"><span class="navbar-toggler-icon"></span></button>
    <div class="collapse navbar-collapse order-xl-2" id="nav">
      <ul class="navbar-nav mx-auto">${liens.map(([u, t]) => `<li class="nav-item"><a class="nav-link${u === page ? " active" : ""}" ${u === page ? 'aria-current="page"' : ""} href="${pageUrl(u)}">${t}</a></li>`).join("")}</ul>
      <a class="btn btn-niam me-xl-2 mb-2 mb-xl-0" href="${pageUrl("menu.html")}">Commander maintenant</a>
    </div>
  </div></nav>`;

  document.getElementById("pied").innerHTML = `
  <footer class="pied pt-5 pb-3 mt-5"><div class="container"><div class="row g-4">
    <div class="col-md-4"><h2 class="h4">${echapper(CONFIG.nom)}</h2><p>${echapper(CONFIG.slogan)}</p>${reseaux}</div>
    <div class="col-6 col-md-4"><h2 class="h6">Navigation</h2><ul class="list-unstyled">${liens.map(([u, t]) => `<li><a href="${pageUrl(u)}">${t}</a></li>`).join("")}</ul></div>
    <div class="col-6 col-md-4"><h2 class="h6">Nous trouver</h2><p>${echapper(CONFIG.adresse)}<br>${echapper(CONFIG.telephone)}<br>${echapper(CONFIG.email)}<br>${echapper(CONFIG.horaires)}</p></div>
  </div><hr><p class="small mb-0">© ${new Date().getFullYear()} ${echapper(CONFIG.nom)} · <a href="${pageUrl("mentions-legales.html")}">Mentions légales</a> · <a href="${urlAdmin}">Administration</a></p></div></footer>
  <button type="button" class="bouton-whatsapp" aria-label="Écrire sur WhatsApp"><i class="bi bi-whatsapp" aria-hidden="true"></i></button>`;
  document.querySelector(".bouton-whatsapp").onclick = () => ouvrirWhatsApp(`Bonjour ${CONFIG.nom}, j'aimerais avoir un renseignement.`);
  Panier.badge();
})();
