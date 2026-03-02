// Script pour la page de gestion des utilisateurs

let allUtilisateurs = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
});

async function loadData() {
    try {
        const response = await API.getUtilisateurs();
        allUtilisateurs = response.data || [];
        displayUtilisateurs(allUtilisateurs);
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        showNotification('Erreur lors du chargement des données', 'error');
    }
}

function applyFilters() {
    const type = document.getElementById('filter-type').value;
    const statut = document.getElementById('filter-statut').value;

    let filteredUtilisateurs = allUtilisateurs;

    if (type) {
        filteredUtilisateurs = filteredUtilisateurs.filter(u => u.type_utilisateur === type);
    }

    if (statut) {
        filteredUtilisateurs = filteredUtilisateurs.filter(u => u.statut === statut);
    }

    displayUtilisateurs(filteredUtilisateurs);
}

function displayUtilisateurs(utilisateurs) {
    const container = document.getElementById('utilisateurs-container');

    if (utilisateurs.length === 0) {
        container.innerHTML = '<p class="no-data">Aucun utilisateur trouvé.</p>';
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Numéro de carte</th>
                    <th>Nom complet</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Type</th>
                    <th>Statut</th>
                    <th>Date d'inscription</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${utilisateurs.map(user => `
                    <tr>
                        <td><strong>${user.numero_carte}</strong></td>
                        <td>${user.prenom} ${user.nom}</td>
                        <td>${user.email}</td>
                        <td>${user.telephone || '-'}</td>
                        <td>
                            <span class="badge badge-info">
                                ${getStatutLabel(user.type_utilisateur)}
                            </span>
                        </td>
                        <td>
                            <span class="badge ${getStatutBadgeClass(user.statut)}">
                                ${getStatutLabel(user.statut)}
                            </span>
                        </td>
                        <td>${formatDate(user.date_inscription)}</td>
                        <td>
                            <div class="btn-group">
                                <button class="btn btn-small btn-secondary" onclick="viewUtilisateur(${user.id})">Voir</button>
                                <button class="btn btn-small btn-primary" onclick="editUtilisateur(${user.id})">Modifier</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function openAddUtilisateurModal() {
    document.getElementById('modal-title').textContent = 'Ajouter un utilisateur';
    document.getElementById('utilisateur-form').reset();
    document.getElementById('utilisateur-id').value = '';
    document.getElementById('statut-group').style.display = 'none';
    document.getElementById('utilisateur-modal').classList.add('active');
}

function closeUtilisateurModal() {
    document.getElementById('utilisateur-modal').classList.remove('active');
}

async function editUtilisateur(id) {
    try {
        const response = await API.getUtilisateur(id);
        const user = response.data;

        document.getElementById('modal-title').textContent = 'Modifier un utilisateur';
        document.getElementById('utilisateur-id').value = user.id;
        document.getElementById('utilisateur-numero-carte').value = user.numero_carte;
        document.getElementById('utilisateur-nom').value = user.nom;
        document.getElementById('utilisateur-prenom').value = user.prenom;
        document.getElementById('utilisateur-email').value = user.email;
        document.getElementById('utilisateur-telephone').value = user.telephone || '';
        document.getElementById('utilisateur-adresse').value = user.adresse || '';
        document.getElementById('utilisateur-type').value = user.type_utilisateur;
        document.getElementById('utilisateur-statut').value = user.statut;

        // Afficher le champ statut en modification
        document.getElementById('statut-group').style.display = 'block';
        // Désactiver le numéro de carte en modification
        document.getElementById('utilisateur-numero-carte').readOnly = true;

        document.getElementById('utilisateur-modal').classList.add('active');
    } catch (error) {
        console.error('Erreur lors du chargement de l\'utilisateur:', error);
        showNotification('Erreur lors du chargement de l\'utilisateur', 'error');
    }
}

async function saveUtilisateur(event) {
    event.preventDefault();

    const id = document.getElementById('utilisateur-id').value;
    const utilisateur = {
        numero_carte: document.getElementById('utilisateur-numero-carte').value,
        nom: document.getElementById('utilisateur-nom').value,
        prenom: document.getElementById('utilisateur-prenom').value,
        email: document.getElementById('utilisateur-email').value,
        telephone: document.getElementById('utilisateur-telephone').value || null,
        adresse: document.getElementById('utilisateur-adresse').value || null,
        type_utilisateur: document.getElementById('utilisateur-type').value
    };

    if (id) {
        utilisateur.statut = document.getElementById('utilisateur-statut').value;
        delete utilisateur.numero_carte; // On ne modifie pas le numéro de carte
    }

    try {
        if (id) {
            await API.updateUtilisateur(id, utilisateur);
            showNotification('Utilisateur modifié avec succès', 'success');
        } else {
            await API.createUtilisateur(utilisateur);
            showNotification('Utilisateur créé avec succès', 'success');
        }

        closeUtilisateurModal();
        document.getElementById('utilisateur-numero-carte').readOnly = false;
        await loadData();
    } catch (error) {
        console.error('Erreur lors de l\'enregistrement:', error);
        showNotification(error.message || 'Erreur lors de l\'enregistrement', 'error');
    }
}

async function viewUtilisateur(id) {
    try {
        const [userResponse, empruntsResponse] = await Promise.all([
            API.getUtilisateur(id),
            API.getUtilisateurEmprunts(id)
        ]);

        const user = userResponse.data;
        const emprunts = empruntsResponse.data || [];

        const empruntsEnCours = emprunts.filter(e => e.statut === 'en_cours' || e.statut === 'en_retard');
        const empruntsRetournes = emprunts.filter(e => e.statut === 'retourne');

        const detailsContent = document.getElementById('details-content');
        detailsContent.innerHTML = `
            <div class="utilisateur-details">
                <h3>${user.prenom} ${user.nom}</h3>

                <div style="margin-top: 1.5rem;">
                    <h4>Informations personnelles</h4>
                    <p><strong>Numéro de carte:</strong> ${user.numero_carte}</p>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Téléphone:</strong> ${user.telephone || '-'}</p>
                    <p><strong>Adresse:</strong> ${user.adresse || '-'}</p>
                    <p><strong>Type:</strong>
                        <span class="badge badge-info">${getStatutLabel(user.type_utilisateur)}</span>
                    </p>
                    <p><strong>Statut:</strong>
                        <span class="badge ${getStatutBadgeClass(user.statut)}">${getStatutLabel(user.statut)}</span>
                    </p>
                    <p><strong>Date d'inscription:</strong> ${formatDate(user.date_inscription)}</p>
                </div>

                <div style="margin-top: 2rem;">
                    <h4>Emprunts en cours (${empruntsEnCours.length})</h4>
                    ${empruntsEnCours.length > 0
                        ? `
                            <table class="data-table" style="margin-top: 1rem;">
                                <thead>
                                    <tr>
                                        <th>Livre</th>
                                        <th>Date emprunt</th>
                                        <th>Retour prévu</th>
                                        <th>Statut</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${empruntsEnCours.map(emp => `
                                        <tr>
                                            <td><strong>${emp.livre_titre}</strong><br><small>${emp.auteur_nom}</small></td>
                                            <td>${formatDate(emp.date_emprunt)}</td>
                                            <td>${formatDate(emp.date_retour_prevue)}</td>
                                            <td>
                                                <span class="badge ${getStatutBadgeClass(emp.statut)}">
                                                    ${getStatutLabel(emp.statut)}
                                                </span>
                                                ${emp.jours_retard > 0 ? `<br><small style="color: #e74c3c;">+${emp.jours_retard} jour(s)</small>` : ''}
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        `
                        : '<p class="no-data">Aucun emprunt en cours.</p>'
                    }
                </div>

                <div style="margin-top: 2rem;">
                    <h4>Historique des emprunts (${empruntsRetournes.length})</h4>
                    ${empruntsRetournes.length > 0
                        ? `
                            <table class="data-table" style="margin-top: 1rem;">
                                <thead>
                                    <tr>
                                        <th>Livre</th>
                                        <th>Date emprunt</th>
                                        <th>Date retour</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${empruntsRetournes.slice(0, 5).map(emp => `
                                        <tr>
                                            <td><strong>${emp.livre_titre}</strong></td>
                                            <td>${formatDate(emp.date_emprunt)}</td>
                                            <td>${formatDate(emp.date_retour_effective)}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                            ${empruntsRetournes.length > 5 ? `<p style="margin-top: 0.5rem; color: #7f8c8d; font-size: 0.9rem;">... et ${empruntsRetournes.length - 5} autre(s) emprunt(s)</p>` : ''}
                        `
                        : '<p class="no-data">Aucun emprunt dans l\'historique.</p>'
                    }
                </div>

                <div style="margin-top: 2rem;">
                    <button class="btn btn-primary" onclick="editUtilisateur(${user.id}); closeDetailsModal();">
                        Modifier l'utilisateur
                    </button>
                </div>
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
    const utilisateurModal = document.getElementById('utilisateur-modal');
    const detailsModal = document.getElementById('details-modal');

    if (event.target === utilisateurModal) {
        closeUtilisateurModal();
    }
    if (event.target === detailsModal) {
        closeDetailsModal();
    }
}
