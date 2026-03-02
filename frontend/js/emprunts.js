// Script pour la page de gestion des emprunts

let allEmprunts = [];
let utilisateurs = [];
let livres = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
});

async function loadData() {
    try {
        const [empruntsResponse, utilisateursResponse, livresResponse] = await Promise.all([
            API.getEmprunts(),
            API.getUtilisateurs(),
            API.getLivres()
        ]);

        allEmprunts = empruntsResponse.data || [];
        utilisateurs = utilisateursResponse.data || [];
        livres = livresResponse.data || [];

        populateFormSelects();
        displayEmprunts(allEmprunts);
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        showNotification('Erreur lors du chargement des données', 'error');
    }
}

function populateFormSelects() {
    const utilisateurSelect = document.getElementById('emprunt-utilisateur');
    const livreSelect = document.getElementById('emprunt-livre');

    // Filtrer les utilisateurs actifs
    const utilisateursActifs = utilisateurs.filter(u => u.statut === 'actif');
    utilisateursActifs.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = `${user.prenom} ${user.nom} (${user.numero_carte})`;
        utilisateurSelect.appendChild(option);
    });

    // Filtrer les livres disponibles
    const livresDisponibles = livres.filter(l => l.nombre_disponibles > 0);
    livresDisponibles.forEach(livre => {
        const option = document.createElement('option');
        option.value = livre.id;
        option.textContent = `${livre.titre} - ${livre.auteur_nom} (${livre.nombre_disponibles} dispo.)`;
        livreSelect.appendChild(option);
    });
}

function applyFilters() {
    const statut = document.getElementById('filter-statut').value;

    let filteredEmprunts = allEmprunts;

    if (statut) {
        filteredEmprunts = filteredEmprunts.filter(emprunt => emprunt.statut === statut);
    }

    displayEmprunts(filteredEmprunts);
}

function displayEmprunts(emprunts) {
    const container = document.getElementById('emprunts-container');

    if (emprunts.length === 0) {
        container.innerHTML = '<p class="no-data">Aucun emprunt trouvé.</p>';
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Utilisateur</th>
                    <th>Livre</th>
                    <th>Date emprunt</th>
                    <th>Retour prévu</th>
                    <th>Retour effectif</th>
                    <th>Statut</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${emprunts.map(emprunt => {
                    const joursRetard = emprunt.statut === 'en_retard'
                        ? Math.floor((new Date() - new Date(emprunt.date_retour_prevue)) / (1000 * 60 * 60 * 24))
                        : 0;

                    return `
                        <tr>
                            <td>${emprunt.id}</td>
                            <td>${emprunt.utilisateur_nom}<br><small>${emprunt.numero_carte}</small></td>
                            <td><strong>${emprunt.livre_titre}</strong><br><small>${emprunt.auteur_nom}</small></td>
                            <td>${formatDate(emprunt.date_emprunt)}</td>
                            <td>${formatDate(emprunt.date_retour_prevue)}</td>
                            <td>${emprunt.date_retour_effective ? formatDate(emprunt.date_retour_effective) : '-'}</td>
                            <td>
                                <span class="badge ${getStatutBadgeClass(emprunt.statut)}">
                                    ${getStatutLabel(emprunt.statut)}
                                </span>
                                ${emprunt.statut === 'en_retard' ? `<br><small style="color: #e74c3c;">+${joursRetard} jour(s)</small>` : ''}
                            </td>
                            <td>
                                <div class="btn-group">
                                    <button class="btn btn-small btn-secondary" onclick="viewEmprunt(${emprunt.id})">Voir</button>
                                    ${emprunt.statut !== 'retourne'
                                        ? `<button class="btn btn-small btn-success" onclick="retournerLivre(${emprunt.id})">Retour</button>`
                                        : ''
                                    }
                                </div>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

function openAddEmpruntModal() {
    document.getElementById('emprunt-form').reset();
    document.getElementById('emprunt-duree').value = CONFIG.dureeEmpruntDefaut;
    document.getElementById('emprunt-modal').classList.add('active');
}

function closeEmpruntModal() {
    document.getElementById('emprunt-modal').classList.remove('active');
}

async function saveEmprunt(event) {
    event.preventDefault();

    const emprunt = {
        livre_id: parseInt(document.getElementById('emprunt-livre').value),
        utilisateur_id: parseInt(document.getElementById('emprunt-utilisateur').value),
        duree_jours: parseInt(document.getElementById('emprunt-duree').value)
    };

    try {
        await API.createEmprunt(emprunt);
        showNotification('Emprunt créé avec succès', 'success');
        closeEmpruntModal();
        await loadData();
    } catch (error) {
        console.error('Erreur lors de la création:', error);
        showNotification(error.message || 'Erreur lors de la création de l\'emprunt', 'error');
    }
}

async function retournerLivre(empruntId) {
    if (!confirm('Confirmer le retour de ce livre ?')) {
        return;
    }

    try {
        await API.retournerLivre(empruntId);
        showNotification('Livre retourné avec succès', 'success');
        await loadData();
    } catch (error) {
        console.error('Erreur lors du retour:', error);
        showNotification(error.message || 'Erreur lors du retour du livre', 'error');
    }
}

async function viewEmprunt(id) {
    try {
        const response = await API.getEmprunt(id);
        const emprunt = response.data;

        const joursRetard = emprunt.statut === 'en_retard'
            ? Math.floor((new Date() - new Date(emprunt.date_retour_prevue)) / (1000 * 60 * 60 * 24))
            : 0;

        const detailsContent = document.getElementById('details-content');
        detailsContent.innerHTML = `
            <div class="emprunt-details">
                <h3>Emprunt #${emprunt.id}</h3>

                <div style="margin-top: 1.5rem;">
                    <h4>Utilisateur</h4>
                    <p><strong>${emprunt.utilisateur_nom}</strong></p>
                    <p>Numéro de carte: ${emprunt.numero_carte}</p>
                    <p>Email: ${emprunt.email}</p>
                </div>

                <div style="margin-top: 1.5rem;">
                    <h4>Livre</h4>
                    <p><strong>${emprunt.livre_titre}</strong></p>
                    <p>Auteur: ${emprunt.auteur_nom}</p>
                    <p>ISBN: ${emprunt.isbn || '-'}</p>
                </div>

                <div style="margin-top: 1.5rem;">
                    <h4>Informations sur l'emprunt</h4>
                    <p><strong>Date d'emprunt:</strong> ${formatDate(emprunt.date_emprunt)}</p>
                    <p><strong>Date de retour prévue:</strong> ${formatDate(emprunt.date_retour_prevue)}</p>
                    <p><strong>Date de retour effective:</strong> ${emprunt.date_retour_effective ? formatDate(emprunt.date_retour_effective) : 'Non retourné'}</p>
                    <p><strong>Statut:</strong>
                        <span class="badge ${getStatutBadgeClass(emprunt.statut)}">
                            ${getStatutLabel(emprunt.statut)}
                        </span>
                    </p>
                    ${emprunt.statut === 'en_retard'
                        ? `<p style="color: #e74c3c;"><strong>Retard de ${joursRetard} jour(s)</strong></p>`
                        : ''
                    }
                    ${emprunt.commentaire ? `<p><strong>Commentaire:</strong><br>${emprunt.commentaire}</p>` : ''}
                </div>

                ${emprunt.statut !== 'retourne'
                    ? `
                        <div style="margin-top: 2rem;">
                            <button class="btn btn-success" onclick="retournerLivre(${emprunt.id}); closeDetailsModal();">
                                Marquer comme retourné
                            </button>
                        </div>
                    `
                    : ''
                }
            </div>
        `;

        document.getElementById('details-modal').classList.add('active');
    } catch (error) {
        console.error('Erreur lors du chargement des détails:', error);
        showNotification('Erreur lors du chargement des détails', 'error');
    }
}

function closeDetailsModal() {
    document.getElementById('details-modal').classList.remove('active');
}

// Fermer les modales en cliquant en dehors
window.onclick = function(event) {
    const empruntModal = document.getElementById('emprunt-modal');
    const detailsModal = document.getElementById('details-modal');

    if (event.target === empruntModal) {
        closeEmpruntModal();
    }
    if (event.target === detailsModal) {
        closeDetailsModal();
    }
}
