/* Fonctions communes à toutes les pages (chargé après config.js) */
const BASE = document.body.dataset.base || "";
const pageUrl = page => page === "index.html" ? (BASE ? "../index.html" : "index.html") : `${BASE ? "" : "pages/"}${page}`;

/* ---------- Stockage local (navigateur) ---------- */
const Stockage = {
  lire(cle, defaut) {
    try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; }
    catch (e) { return defaut; }
  },
  ecrire(cle, valeur) {
    try { localStorage.setItem(cle, JSON.stringify(valeur)); return true; }
    catch (e) { toast("Enregistrement impossible sur ce navigateur.", "danger"); return false; }
  }
};
/* Réglages modifiés dans l'administration de démonstration (ce navigateur uniquement) */
Object.assign(CONFIG, Stockage.lire("nn_config", {}));

const getProduits = () => Stockage.lire("nn_produits", typeof PRODUITS_DEFAUT !== "undefined" ? PRODUITS_DEFAUT : []);
const getCategories = () => Stockage.lire("nn_categories", typeof CATEGORIES_DEFAUT !== "undefined" ? CATEGORIES_DEFAUT : []);

/* ---------- Utilitaires ---------- */
const echapper = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fcfa = n => new Intl.NumberFormat("fr-FR").format(n) + " FCFA";
const dateFr = d => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const urlImage = src => /^(data:|https?:)/.test(src) ? src : encodeURI(BASE + src);

function toast(message, type = "success") {
  let zone = document.getElementById("zoneToasts");
  if (!zone) {
    zone = document.createElement("div");
    zone.id = "zoneToasts";
    zone.className = "toast-container position-fixed top-0 end-0 p-3";
    document.body.appendChild(zone);
  }
  const el = document.createElement("div");
  el.className = `toast align-items-center text-bg-${type} border-0`;
  el.setAttribute("role", "status");
  el.innerHTML = `<div class="d-flex"><div class="toast-body">${echapper(message)}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Fermer"></button></div>`;
  zone.appendChild(el);
  el.addEventListener("hidden.bs.toast", () => el.remove());
  new bootstrap.Toast(el, { delay: 3000 }).show();
}

/* ---------- Panier ---------- */
const Panier = {
  lignes() {
    const produits = getProduits();
    // On ne garde que les produits existants et disponibles ; le prix vient toujours du catalogue
    return Stockage.lire("nn_panier", []).map(l => {
      const p = produits.find(x => x.id === l.id && x.disponible);
      return p ? { ...p, quantite: l.quantite } : null;
    }).filter(Boolean);
  },
  sauver(lignes) {
    Stockage.ecrire("nn_panier", lignes.map(({ id, quantite }) => ({ id, quantite })));
    this.badge();
  },
  ajouter(id) {
    const lignes = Stockage.lire("nn_panier", []);
    const l = lignes.find(x => x.id === id);
    if (l) l.quantite = Math.min(l.quantite + 1, 99); else lignes.push({ id, quantite: 1 });
    this.sauver(lignes);
    const p = getProduits().find(x => x.id === id);
    toast(`${p.nom} ajouté au panier`);
  },
  quantite(id, q) {
    const lignes = Stockage.lire("nn_panier", []);
    const l = lignes.find(x => x.id === id);
    if (l) l.quantite = Math.max(1, Math.min(99, q));
    this.sauver(lignes);
  },
  retirer(id) { this.sauver(Stockage.lire("nn_panier", []).filter(x => x.id !== id)); },
  vider() { this.sauver([]); },
  total() { return this.lignes().reduce((s, l) => s + l.prix * l.quantite, 0); },
  badge() {
    const n = this.lignes().reduce((s, l) => s + l.quantite, 0);
    document.querySelectorAll(".compteur-panier").forEach(e => e.textContent = n);
  }
};

/* ---------- WhatsApp ---------- */
const whatsappConfigure = () => /^\d{8,15}$/.test(CONFIG.whatsapp);
function ouvrirWhatsApp(texte) {
  if (!whatsappConfigure()) {
    toast("Numéro WhatsApp non configuré (assets/js/config.js).", "warning");
    return false;
  }
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texte)}`, "_blank", "noopener");
  return true;
}
/* Affiche le message préparé après un formulaire */
function afficherConfirmation(zone, titre, texte) {
  const ouvert = ouvrirWhatsApp(texte);
  zone.innerHTML = `<div class="alert alert-${ouvert ? "success" : "warning"}">
    <h2 class="h5">${echapper(titre)}</h2>
    <p>${ouvert ? "Appuyez sur <strong>Envoyer</strong> dans WhatsApp : la demande n'est transmise qu'à ce moment-là."
                : "Le numéro WhatsApp du restaurant n'est pas encore configuré : <strong>rien n'a été transmis</strong>. Voici le message préparé :"}</p>
    <pre class="apercu">${echapper(texte)}</pre>
    <button type="button" class="btn btn-outline-dark btn-sm btn-copier">Copier le message</button></div>`;
  zone.querySelector(".btn-copier").onclick = () => navigator.clipboard.writeText(texte)
    .then(() => toast("Message copié")).catch(() => toast("Copie impossible", "danger"));
  zone.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ---------- Validation des formulaires ---------- */
function validerFormulaire(form) {
  form.querySelectorAll("input[type=tel]").forEach(i => {
    const ok = /^\+?[\d\s.-]{9,18}$/.test(i.value.trim());
    i.setCustomValidity(ok ? "" : "Numéro invalide");
  });
  form.querySelectorAll("[required]:not([type=tel])").forEach(i => {
    if (i.type !== "checkbox") i.setCustomValidity(i.value && !i.value.trim() ? "Champ vide" : "");
  });
  form.classList.add("was-validated");
  if (form.website && form.website.value) return false; // champ piège anti-robots
  const ok = form.checkValidity();
  if (!ok) { toast("Vérifiez les champs en rouge.", "danger"); form.querySelector(":invalid").focus(); }
  return ok;
}
