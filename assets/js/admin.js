/* ADMINISTRATION DE DÉMONSTRATION
   Aucune sécurité réelle : une vraie administration exige un serveur (PHP + MySQL). */
const PAGE = document.body.dataset.page;
const STATUTS = ["En attente", "Confirmée", "En préparation", "En livraison", "Terminée", "Annulée"];
const STATUTS_RESA = ["En attente", "Confirmée", "Refusée", "Terminée", "Annulée"];
const session = {
  ok: () => { try { return sessionStorage.getItem("nn_admin") === "1"; } catch (e) { return false; } },
  ouvrir: () => sessionStorage.setItem("nn_admin", "1"),
  fermer: () => sessionStorage.removeItem("nn_admin")
};
const commandes = () => Stockage.lire("nn_commandes", []);
const reservations = () => Stockage.lire("nn_reservations", []);
const $ = id => document.getElementById(id);
const options = (liste, choisi) => liste.map(s => `<option${s === choisi ? " selected" : ""}>${echapper(s)}</option>`).join("");
const vide = n => `<tr><td colspan="${n}" class="text-center text-secondary py-4">Aucune donnée pour le moment.</td></tr>`;

function telecharger(nom, contenu) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([contenu], { type: "text/javascript" }));
  a.download = nom; a.click(); URL.revokeObjectURL(a.href);
  toast(`${nom} téléchargé : remplacez le fichier du site pour publier.`);
}
/* Image réduite avant stockage */
function reduireImage(fichier) {
  return new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"), r = Math.min(1, 600 / img.width);
      c.width = img.width * r; c.height = img.height * r;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); ok(c.toDataURL("image/jpeg", .8));
    };
    img.onerror = ko; img.src = URL.createObjectURL(fichier);
  });
}
/* Clients regroupés par numéro de téléphone */
function clients() {
  const m = new Map();
  [...commandes(), ...reservations()].forEach(x => {
    const cle = x.telephone.replace(/\D/g, "").slice(-9);
    const c = m.get(cle) || { nom: x.nom, telephone: x.telephone, email: "", commandes: [] };
    if (x.email) c.email = x.email;
    if (x.numero) c.commandes.push(x);
    m.set(cle, c);
  });
  return [...m.values()];
}

const pages = {
  login() {
    $("formLogin").onsubmit = e => {
      e.preventDefault();
      if ($("user").value === "admin" && $("pass").value === "demo") { session.ouvrir(); location.href = "dashboard.html"; }
      else toast("Identifiants incorrects", "danger");
    };
  },

  dashboard() {
    const rendre = () => {
      const c = commandes(), finies = c.filter(x => x.statut === "Terminée");
      $("stats").innerHTML = [["Commandes", c.length], ["En attente", c.filter(x => x.statut === "En attente").length], ["Terminées", finies.length],
        ["Chiffre d'affaires", fcfa(finies.reduce((s, x) => s + x.total, 0))], ["Produits", getProduits().length], ["Clients", clients().length]]
        .map(([t, v]) => `<div class="col-6 col-xl-4"><div class="card carte p-3 h-100"><span class="text-secondary">${t}</span><strong class="fs-4">${v}</strong></div></div>`).join("");
      const jours = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d.toDateString(); });
      const duJour = (liste, j) => liste.filter(x => new Date(x.date).toDateString() === j);
      barres("gVentes", jours.map(j => [new Date(j).toLocaleDateString("fr-FR", { weekday: "short" }), duJour(finies, j).reduce((s, x) => s + x.total, 0)]));
      barres("gCommandes", jours.map(j => [new Date(j).toLocaleDateString("fr-FR", { weekday: "short" }), duJour(c, j).length]));
      const top = {};
      c.filter(x => x.statut !== "Annulée").forEach(x => x.produits.forEach(p => top[p.nom] = (top[p.nom] || 0) + p.quantite));
      barres("gTop", Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5));
    };
    function barres(id, data) {
      const max = Math.max(1, ...data.map(d => d[1]));
      $(id).innerHTML = data.length ? `<div class="graphique">${data.map(([l, v]) => `<div><b>${new Intl.NumberFormat("fr-FR").format(v)}</b><span style="height:${v / max * 130}px"></span>${echapper(l)}</div>`).join("")}</div>` : "<p class='text-secondary'>Aucune donnée.</p>";
    }
    $("exemples").onclick = () => {
      if (commandes().length && !confirm("Remplacer les commandes actuelles par des exemples ?")) return;
      const p = getProduits();
      Stockage.ecrire("nn_commandes", [...Array(12)].map((_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (i % 7));
        const a = p[(i * 3) % p.length], b = p[(i * 7 + 9) % p.length], q = 1 + i % 3;
        return { numero: "EX-" + (1000 + i), date: d.toISOString(), statut: STATUTS[i % 3 === 0 ? 0 : 4], nom: `Client exemple ${1 + i % 4}`,
          telephone: `70 000 00 0${1 + i % 4}`, type: "À emporter", total: a.prix * q + b.prix, produits: [{ nom: a.nom, quantite: q, prix: a.prix }, { nom: b.nom, quantite: 1, prix: b.prix }] };
      }));
      rendre(); toast("Données d'exemple chargées");
    };
    $("effacer").onclick = () => {
      if (!confirm("Effacer les commandes et réservations de ce navigateur ?")) return;
      Stockage.ecrire("nn_commandes", []); Stockage.ecrire("nn_reservations", []); rendre(); toast("Données effacées");
    };
    rendre();
  },

  produits() {
    const rendre = () => {
      const cats = getCategories();
      $("pcat").innerHTML = options(cats, $("pcat").value);
      $("listeCat").innerHTML = cats.map((c, i) => `<span class="badge badge-niam fs-6 d-inline-flex align-items-center gap-2">${echapper(c)}
        <button type="button" class="btn btn-sm p-0" data-renommer="${i}" aria-label="Renommer"><i class="bi bi-pencil"></i></button>
        <button type="button" class="btn btn-sm p-0" data-supcat="${i}" aria-label="Supprimer"><i class="bi bi-x-lg"></i></button></span>`).join("");
      $("lignes").innerHTML = getProduits().map(p => `<tr><td><img class="vignette-admin" src="${echapper(urlImage(p.image))}" alt=""></td><td>${echapper(p.nom)}</td><td>${echapper(p.categorie)}</td><td>${fcfa(p.prix)}</td>
        <td><input class="form-check-input" type="checkbox" data-dispo="${p.id}" ${p.disponible ? "checked" : ""} aria-label="Disponibilité de ${echapper(p.nom)}"></td>
        <td class="text-nowrap"><button class="btn btn-sm btn-outline-dark" data-modifier="${p.id}">Modifier</button> <button class="btn btn-sm btn-outline-danger" data-supprimer="${p.id}">Supprimer</button></td></tr>`).join("") || vide(6);
    };
    const sauver = liste => { const ok = Stockage.ecrire("nn_produits", liste); rendre(); return ok; };
    $("formProduit").onsubmit = async e => {
      e.preventDefault();
      const liste = getProduits(), id = Number($("pid").value), ancien = liste.find(p => p.id === id);
      let image = ancien ? ancien.image : "assets/images/logo-baobab.svg";
      try { if ($("pimg").files[0]) image = await reduireImage($("pimg").files[0]); }
      catch (err) { return toast("Image illisible", "danger"); }
      const p = { id: ancien ? id : Math.max(0, ...liste.map(x => x.id)) + 1, nom: $("pnom").value.trim(), categorie: $("pcat").value,
        prix: Number($("pprix").value), description: $("pdesc").value.trim(), image, populaire: $("ppop").checked, disponible: $("pdispo").checked };
      if (sauver(ancien ? liste.map(x => x.id === id ? p : x) : [...liste, p])) { e.target.reset(); toast("Produit enregistré"); }
    };
    $("formProduit").onreset = () => $("pid").value = "";
    $("lignes").onclick = e => {
      const d = e.target.dataset;
      if (d.modifier) {
        const p = getProduits().find(x => x.id === Number(d.modifier));
        $("pid").value = p.id; $("pnom").value = p.nom; $("pcat").value = p.categorie; $("pprix").value = p.prix;
        $("pdesc").value = p.description; $("pdispo").checked = p.disponible; $("ppop").checked = p.populaire;
        scrollTo({ top: 0, behavior: "smooth" });
      }
      if (d.supprimer && confirm("Supprimer ce produit ?")) { sauver(getProduits().filter(x => x.id !== Number(d.supprimer))); toast("Produit supprimé"); }
    };
    $("lignes").onchange = e => {
      const id = Number(e.target.dataset.dispo);
      if (id) { sauver(getProduits().map(p => p.id === id ? { ...p, disponible: e.target.checked } : p)); toast("Disponibilité mise à jour"); }
    };
    $("formCat").onsubmit = e => {
      e.preventDefault();
      const n = $("cnom").value.trim(), cats = getCategories();
      if (!n || cats.includes(n)) return toast("Nom vide ou déjà utilisé", "danger");
      Stockage.ecrire("nn_categories", [...cats, n]); e.target.reset(); rendre(); toast("Catégorie ajoutée");
    };
    $("listeCat").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      const cats = getCategories(), i = Number(b.dataset.renommer ?? b.dataset.supcat), ancien = cats[i];
      if (b.dataset.renommer !== undefined) {
        const n = (prompt("Nouveau nom", ancien) || "").trim();
        if (!n || cats.includes(n)) return;
        cats[i] = n; Stockage.ecrire("nn_categories", cats);
        sauver(getProduits().map(p => p.categorie === ancien ? { ...p, categorie: n } : p)); toast("Catégorie renommée");
      } else {
        if (getProduits().some(p => p.categorie === ancien)) return toast("Catégorie utilisée par des produits", "warning");
        cats.splice(i, 1); Stockage.ecrire("nn_categories", cats); rendre(); toast("Catégorie supprimée");
      }
    };
    $("exporter").onclick = () => telecharger("produits.js",
      `const CATEGORIES_DEFAUT = ${JSON.stringify(getCategories(), null, 2)};\nconst PRODUITS_DEFAUT = ${JSON.stringify(getProduits(), null, 2)};\n`);
    rendre();
  },

  commandes() {
    const rendre = () => $("lignes").innerHTML = commandes().map((c, i) => `<tr><td>${echapper(c.numero)}</td><td>${echapper(c.nom)}<br><small>${echapper(c.type)} ${echapper(c.adresse || "")}</small></td><td>${echapper(c.telephone)}</td>
      <td>${c.produits.map(p => `${p.quantite} × ${echapper(p.nom)}`).join("<br>")}${c.instructions ? `<br><small>${echapper(c.instructions)}</small>` : ""}</td><td class="text-nowrap">${fcfa(c.total)}</td><td>${new Date(c.date).toLocaleString("fr-FR")}</td>
      <td><select class="form-select form-select-sm" data-i="${i}" aria-label="Statut" style="min-width:150px">${options(STATUTS, c.statut)}</select></td></tr>`).join("") || vide(7);
    $("lignes").onchange = e => {
      const l = commandes(); l[e.target.dataset.i].statut = e.target.value;
      Stockage.ecrire("nn_commandes", l); toast("Statut mis à jour");
    };
    rendre();
  },

  reservations() {
    const rendre = () => $("lignes").innerHTML = reservations().map((r, i) => `<tr><td>${echapper(r.nom)}</td><td>${echapper(r.telephone)}<br><small>${echapper(r.email)}</small></td><td>${dateFr(r.date)}<br>${echapper(r.heure)}</td><td>${r.personnes}</td><td>${echapper(r.message)}</td>
      <td><select class="form-select form-select-sm" data-i="${i}" aria-label="Statut" style="min-width:140px">${options(STATUTS_RESA, r.statut)}</select></td>
      <td class="text-nowrap"><button class="btn btn-sm btn-success" data-i="${i}" data-s="Confirmée">Confirmer</button> <button class="btn btn-sm btn-outline-danger" data-i="${i}" data-s="Refusée">Refuser</button></td></tr>`).join("") || vide(7);
    const changer = (i, statut) => { const l = reservations(); l[i].statut = statut; Stockage.ecrire("nn_reservations", l); rendre(); toast(`Réservation : ${statut}`); };
    $("lignes").onchange = e => changer(e.target.dataset.i, e.target.value);
    $("lignes").onclick = e => { if (e.target.dataset.s) changer(e.target.dataset.i, e.target.dataset.s); };
    rendre();
  },

  clients() {
    $("lignes").innerHTML = clients().map(c => `<tr><td>${echapper(c.nom)}</td><td>${echapper(c.telephone)}</td><td>${echapper(c.email || "—")}</td>
      <td>${c.commandes.map(x => `${echapper(x.numero)} : ${fcfa(x.total)} (${echapper(x.statut)})`).join("<br>") || "Aucune commande"}</td></tr>`).join("") || vide(4);
  },

  parametres() {
    const f = $("formParam"), champs = [...f.querySelectorAll("input")];
    champs.forEach(i => i.value = CONFIG[i.name] ?? "");
    const lire = () => Object.fromEntries(champs.map(i => [i.name, i.value.trim()]));
    f.onsubmit = e => {
      e.preventDefault();
      const v = lire();
      if (["facebook", "instagram", "tiktok"].some(k => v[k] && !v[k].startsWith("https://"))) return toast("Les liens doivent commencer par https://", "danger");
      Object.assign(CONFIG, v); if (Stockage.ecrire("nn_config", v)) toast("Paramètres enregistrés (ce navigateur)");
    };
    $("exporter").onclick = () => telecharger("config.js", `const CONFIG = ${JSON.stringify({ ...CONFIG, ...lire() }, null, 2)};\n`);
  }
};

/* Démarrage : garde d'accès puis navigation */
if (PAGE !== "login" && !session.ok()) location.replace("login.html");
else {
  if (PAGE !== "login") {
    const menu = [["dashboard", "speedometer2", "Tableau de bord"], ["produits", "egg-fried", "Produits"], ["commandes", "receipt", "Commandes"],
      ["reservations", "calendar-check", "Réservations"], ["clients", "people", "Clients"], ["parametres", "gear", "Paramètres"]];
    $("barreAdmin").innerHTML = `<nav class="navbar navbar-expand-lg barre-laterale flex-lg-column align-items-stretch p-3" data-bs-theme="dark" aria-label="Administration">
      <a class="navbar-brand text-warning" href="dashboard.html">Le Baobab Admin</a>
      <button class="navbar-toggler align-self-end" data-bs-toggle="collapse" data-bs-target="#navAdmin" aria-label="Ouvrir le menu"><span class="navbar-toggler-icon"></span></button>
      <div class="collapse navbar-collapse flex-lg-column align-items-stretch flex-grow-0" id="navAdmin"><ul class="nav flex-column">
      ${menu.map(([p, i, t]) => `<li><a class="nav-link${p === PAGE ? " active" : ""}" href="${p}.html"><i class="bi bi-${i} me-2"></i>${t}</a></li>`).join("")}
      <li><a class="nav-link" href="../../index.html"><i class="bi bi-house me-2"></i>Voir le site</a></li>
      <li><button class="nav-link" id="deconnexion"><i class="bi bi-box-arrow-right me-2"></i>Déconnexion</button></li></ul></div></nav>`;
    $("deconnexion").onclick = () => { session.fermer(); location.href = "login.html"; };
  }
  pages[PAGE]();
}
