// 1. Retrouver les éléments de la page et charger les deux fichiers.
function id(nom) {
    return document.getElementById(nom);
}

let sports = [];
let heures = [];
let sport;
let choix = [];
const cle = "sportreserve-2026-12-14";

async function lire(nom) {
    const reponse = await fetch("data/" + nom + ".json");
    if (!reponse.ok) throw new Error(nom);
    return reponse.json();
}

async function demarrer() {
    try {
        sports = await lire("equipements");
        heures = await lire("creneaux");
        afficher();
    } catch {
        id("message-erreur").textContent = "Chargement impossible. Vérifiez les fichiers JSON et ouvrez le site avec Live Server.";
    }
}

// 2. Une carte par équipement du type choisi.
function afficher() {
    const filtre = id("filtre-type").value;
    const liste = id("liste-equipements");
    liste.replaceChildren();
    for (const s of sports) {
        if (filtre === "tous" || filtre === s.type) {
            const carte = document.createElement("article");
            carte.className = "carte";
            // Seules des données du catalogue fourni sont insérées ici.
            carte.innerHTML = `
                <strong>${s.type}</strong>
                <h3>${s.nom}</h3>
                <p>${s.adresse} · ${s.capacite} places</p>
                <p>Particulier ${s.tarif_particulier} €/h<br>Association ${s.tarif_association} €/h</p>
                <button>Voir le planning</button>`;
            carte.querySelector("button").onclick = () => ouvrir(s);
            liste.append(carte);
        }
    }
}

id("filtre-type").onchange = afficher;
demarrer();

// 3. Planning et formulaire. La page conserve les cartes au-dessus.
const zone = document.createElement("section");
document.querySelector("main").append(zone);

function ouvrir(s) {
    sport = s;
    choix = [];
    id("liste-equipements").before(id("message-erreur"));
    id("message-erreur").textContent = "";
    zone.innerHTML = `
        <h2 tabindex="-1" id="titre">${s.nom}</h2>
        <p>14 au 20 décembre 2026 · Choisissez 1 à 3 heures consécutives le même jour. Cliquez à nouveau pour retirer une heure.</p>
        <div class="grille" tabindex="0" role="region" aria-label="Planning à faire défiler">
            <table id="planning" aria-label="Disponibilités de la semaine"></table>
        </div>
        <form id="reservation">
            <h2>Votre réservation</h2>
            <label>Demandeur
                <select id="type">
                    <option value="particulier">Particulier</option>
                    <option value="association">Association</option>
                </select>
            </label>
            <p id="prix" role="status"></p>
            <label>Nom <input id="nom" autocomplete="name" required pattern=".*\\S.*" title="Indiquez votre nom"></label>
            <label>Email <input id="email" type="email" autocomplete="email" required></label>
            <label>Téléphone (10 chiffres)
                <input id="tel" type="tel" autocomplete="tel" required pattern="[0-9]{10}" title="Saisissez 10 chiffres sans espaces">
            </label>
            <label>Participants (1 à ${s.capacite})
                <input id="nombre" type="number" min="1" max="${s.capacite}" required>
            </label>
            <button>Confirmer la réservation</button>
        </form>
        <p id="bilan" tabindex="-1" role="status"></p>`;
    id("type").onchange = calculer;
    id("reservation").onsubmit = confirmer;
    zone.querySelector(".grille").after(id("message-erreur"));
    actualiser();
    if (!id("titre")) return;
    id("titre").focus();
    zone.scrollIntoView();
}

function actualiser() {
    // Seuls les identifiants sont enregistrés, jamais les coordonnées.
    let reserves;
    try {
        reserves = JSON.parse(localStorage.getItem(cle) || "[]");
        if (!Array.isArray(reserves)) throw new Error();
    } catch {
        id("liste-equipements").before(id("message-erreur"));
        zone.textContent = "Stockage local inaccessible. Vérifiez les paramètres du navigateur.";
        return;
    }
    const table = id("planning");
    table.innerHTML = "<thead><tr><th>Heure</th><th>Lun 14</th><th>Mar 15</th><th>Mer 16</th><th>Jeu 17</th><th>Ven 18</th><th>Sam 19</th><th>Dim 20</th></tr></thead><tbody></tbody>";
    const semaine = heures.filter(c => c.equipement_id === sport.id);
    for (let h = 8; h < 22; h++) {
        const ligne = table.tBodies[0].insertRow();
        ligne.innerHTML = '<th scope="row">' + h + ' h</th>';
        for (let j = 14; j <= 20; j++) {
            const caseHoraire = ligne.insertCell();
            const c = semaine.find(x => x.date === "2026-12-" + j && parseInt(x.heure_debut) === h);
            if (!c) {
                caseHoraire.textContent = "Fermé";
            } else if (c.etat !== "libre" || reserves.includes(c.id)) {
                caseHoraire.textContent = "Réservé";
            } else {
                const bouton = document.createElement("button");
                bouton.id = "h" + c.id;
                bouton.textContent = "Libre";
                bouton.setAttribute("aria-label", "Libre le " + j + " décembre à " + h + " h");
                bouton.setAttribute("aria-pressed", "false");
                bouton.onclick = () => selectionner(c);
                caseHoraire.append(bouton);
            }
        }
    }
    calculer();
}

// 4. Tester la nouvelle sélection avant de la valider.
function selectionner(c) {
    let suite = choix.filter(x => x !== c);
    if (!choix.includes(c)) suite.push(c);
    suite.sort((a,b) => a.heure_debut.localeCompare(b.heure_debut));
    const message = id("message-erreur");
    message.textContent = "";
    if (suite.length > 3) {
        message.textContent = "Maximum de 3 heures.";
    }
    for (let i = 1; i < suite.length; i++) {
        const avant = suite[i-1];
        if (avant.date !== suite[i].date || avant.heure_fin !== suite[i].heure_debut) {
            message.textContent = "Choisissez des heures qui se suivent le même jour.";
        }
    }
    if (message.textContent) return;
    choix = suite;
    const bouton = id("h" + c.id);
    bouton.setAttribute("aria-pressed", choix.includes(c));
    bouton.textContent = choix.includes(c) ? "✓ Choisi" : "Libre";
    calculer();
}

function calculer() {
    let tarif = sport.tarif_particulier;
    if (id("type").value === "association") tarif = sport.tarif_association;
    let texte = "Aucun créneau choisi";
    if (choix.length) {
        texte = choix[0].date.slice(-2) + " décembre, " + choix[0].heure_debut + " – " + choix[choix.length-1].heure_fin;
    }
    id("prix").textContent = texte + " · " + choix.length + " h × " + tarif + " € = " + choix.length * tarif + " €";
}

// 5. Le navigateur vérifie les champs avant cet événement.
function confirmer(event) {
    event.preventDefault();
    const bilan = id("bilan");
    if (!choix.length) {
        bilan.textContent = "Sélectionnez une heure libre avant de confirmer.";
        bilan.focus();
        return;
    }
    try {
        const reserves = JSON.parse(localStorage.getItem(cle) || "[]");
        if (choix.some(c => reserves.includes(c.id))) {
            bilan.textContent = "Ce créneau vient d’être réservé. Refaites votre sélection.";
        } else {
            for (const c of choix) reserves.push(c.id);
            localStorage.setItem(cle, JSON.stringify(reserves));
            bilan.textContent = "Réservation confirmée pour " + id("nom").value + " · " + sport.nom + " · " + id("type").value + " · " + id("nombre").value + " participant(s) · " + id("prix").textContent;
            event.target.reset();
        }
        choix = [];
        actualiser();
    } catch {
        bilan.textContent = "Enregistrement impossible. Vérifiez le stockage du navigateur.";
    }
    bilan.focus();
}
