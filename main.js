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
