/* Formulaires de réservation et de contact */
const resa = document.getElementById("formReservation");
if (resa) {
  const d = new Date();
  resa.date.min = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  resa.addEventListener("submit", e => {
    e.preventDefault();
    const choisi = new Date(`${resa.date.value}T${resa.heure.value}`);
    resa.heure.setCustomValidity(resa.date.value && resa.heure.value && choisi < new Date() ? "Heure passée" : "");
    if (!validerFormulaire(resa)) return;
    const r = { id: Date.now(), nom: resa.nom.value.trim(), telephone: resa.telephone.value.trim(), email: resa.email.value.trim(),
      date: resa.date.value, heure: resa.heure.value, personnes: Number(resa.personnes.value), message: resa.message.value.trim(), statut: "En attente" };
    Stockage.ecrire("nn_reservations", [r, ...Stockage.lire("nn_reservations", [])]);
    afficherConfirmation(document.getElementById("confirmation"), "Demande de réservation préparée",
      `Réservation - ${CONFIG.nom}\nNom : ${r.nom}\nTéléphone : ${r.telephone}\nE-mail : ${r.email}\nDate : ${dateFr(r.date)} à ${r.heure}\nPersonnes : ${r.personnes}${r.message ? "\nMessage : " + r.message : ""}`);
  });
}
const contact = document.getElementById("formContact");
if (contact) {
  contact.addEventListener("submit", e => {
    e.preventDefault();
    if (!validerFormulaire(contact)) return;
    afficherConfirmation(document.getElementById("confirmation"), "Message préparé",
      `Message - ${contact.sujet.value.trim()}\nDe : ${contact.nom.value.trim()} (${contact.email.value.trim()})\n\n${contact.message.value.trim()}`);
  });
}
