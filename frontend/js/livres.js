// Script pour la page de gestion des livres

let allLivres = [];
let categories = [];
let auteurs = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
});

async function loadData() {
    try {
        const [livresResponse, categoriesResponse, auteursResponse] = await Promise.all([
            API.getLivres(),
            API.getCategories(),
            API.getAuteurs()
        ]);

        allLivres = livresResponse.data || [];
        categories = categoriesResponse.data || [];
        auteurs = auteursResponse.data || [];

        populateFilters();
        populateFormSelects();
        displayLivres(allLivres);
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        showNotification('Erreur lors du chargement des données', 'error');
    }
}

function populateFilters() {
    const categorieSelect = document.getElementById('filter-categorie');
    const auteurSelect = document.getElementById('filter-auteur');

    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.nom;
        categorieSelect.appendChild(option);
    });

    auteurs.forEach(auteur => {
        const option = document.createElement('option');
        option.value = auteur.id;
        option.textContent = `${auteur.prenom} ${auteur.nom}`;
        auteurSelect.appendChild(option);
    });
}

function populateFormSelects() {
    const categorieSelect = document.getElementById('livre-categorie');
    const auteurSelect = document.getElementById('livre-auteur');

    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.nom;
        categorieSelect.appendChild(option);
    });

    auteurs.forEach(auteur => {
        const option = document.createElement('option');
        option.value = auteur.id;
        option.textContent = `${auteur.prenom} ${auteur.nom}`;
        auteurSelect.appendChild(option);
    });
}

function applyFilters() {
    const categorieId = document.getElementById('filter-categorie').value;
    const auteurId = document.getElementById('filter-auteur').value;
    const disponibilite = document.getElementById('filter-disponibilite').value;

    let filteredLivres = allLivres;

    if (categorieId) {
        filteredLivres = filteredLivres.filter(livre => livre.categorie_id == categorieId);
    }

    if (auteurId) {
        filteredLivres = filteredLivres.filter(livre => livre.auteur_id == auteurId);
    }

    if (disponibilite === 'disponible') {
        filteredLivres = filteredLivres.filter(livre => livre.nombre_disponibles > 0);
    } else if (disponibilite === 'indisponible') {
        filteredLivres = filteredLivres.filter(livre => livre.nombre_disponibles === 0);
    }

    displayLivres(filteredLivres);
}

function displayLivres(livres) {
    const container = document.getElementById('livres-container');

    if (livres.length === 0) {
        container.innerHTML = '<p class="no-data">Aucun livre trouvé.</p>';
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Titre</th>
                    <th>Auteur</th>
                    <th>Catégorie</th>
                    <th>Année</th>
                    <th>Disponibilité</th>
                    <th>Note</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${livres.map(livre => `
                    <tr>
                        <td><strong>${livre.titre}</strong></td>
                        <td>${livre.auteur_nom}</td>
                        <td>${livre.categorie_nom}</td>
                        <td>${livre.annee_publication || '-'}</td>
                        <td>
                            <span class="badge ${livre.nombre_disponibles > 0 ? 'badge-success' : 'badge-danger'}">
                                ${livre.nombre_disponibles}/${livre.nombre_exemplaires}
                            </span>
                        </td>
                        <td>
                            ${livre.note_moyenne > 0
                                ? `<span class="rating">${'★'.repeat(Math.round(livre.note_moyenne))}${'☆'.repeat(5 - Math.round(livre.note_moyenne))}</span>`
                                : '-'
                            }
                        </td>
                        <td>
                            <div class="btn-group">
                                <button class="btn btn-small btn-secondary" onclick="viewLivre(${livre.id})">Voir</button>
                                <button class="btn btn-small btn-primary" onclick="editLivre(${livre.id})">Modifier</button>
                                <button class="btn btn-small btn-danger" onclick="deleteLivre(${livre.id})">Supprimer</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function openAddLivreModal() {
    document.getElementById('modal-title').textContent = 'Ajouter un livre';
    document.getElementById('livre-form').reset();
    document.getElementById('livre-id').value = '';
    document.getElementById('livre-modal').classList.add('active');
}

function closeLivreModal() {
    document.getElementById('livre-modal').classList.remove('active');
}

async function editLivre(id) {
    try {
        const response = await API.getLivre(id);
        const livre = response.data;

        document.getElementById('modal-title').textContent = 'Modifier un livre';
        document.getElementById('livre-id').value = livre.id;
        document.getElementById('livre-titre').value = livre.titre;
        document.getElementById('livre-isbn').value = livre.isbn || '';
        document.getElementById('livre-annee').value = livre.annee_publication || '';
        document.getElementById('livre-auteur').value = livre.auteur_id;
        document.getElementById('livre-categorie').value = livre.categorie_id;
        document.getElementById('livre-resume').value = livre.resume || '';
        document.getElementById('livre-exemplaires').value = livre.nombre_exemplaires;
        document.getElementById('livre-image').value = livre.image_url || '';

        document.getElementById('livre-modal').classList.add('active');
    } catch (error) {
        console.error('Erreur lors du chargement du livre:', error);
        showNotification('Erreur lors du chargement du livre', 'error');
    }
}

async function saveLivre(event) {
    event.preventDefault();

    const id = document.getElementById('livre-id').value;
    const livre = {
        titre: document.getElementById('livre-titre').value,
        isbn: document.getElementById('livre-isbn').value || null,
        annee_publication: document.getElementById('livre-annee').value || null,
        auteur_id: parseInt(document.getElementById('livre-auteur').value),
        categorie_id: parseInt(document.getElementById('livre-categorie').value),
        resume: document.getElementById('livre-resume').value || null,
        nombre_exemplaires: parseInt(document.getElementById('livre-exemplaires').value),
        image_url: document.getElementById('livre-image').value || null
    };

    try {
        if (id) {
            await API.updateLivre(id, livre);
            showNotification('Livre modifié avec succès', 'success');
        } else {
            await API.createLivre(livre);
            showNotification('Livre ajouté avec succès', 'success');
        }

        closeLivreModal();
        await loadData();
    } catch (error) {
        console.error('Erreur lors de l\'enregistrement:', error);
        showNotification(error.message || 'Erreur lors de l\'enregistrement', 'error');
    }
}

async function deleteLivre(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce livre ?')) {
        return;
    }

    try {
        await API.deleteLivre(id);
        showNotification('Livre supprimé avec succès', 'success');
        await loadData();
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showNotification(error.message || 'Erreur lors de la suppression', 'error');
    }
}

async function viewLivre(id) {
    try {
        const [livreResponse, avisResponse] = await Promise.all([
            API.getLivre(id),
            API.getAvisLivre(id)
        ]);

        const livre = livreResponse.data;
        const avis = avisResponse.data || [];

        const detailsContent = document.getElementById('details-content');
        detailsContent.innerHTML = `
            <div class="book-details">
                <h3>${livre.titre}</h3>
                <p><strong>Auteur:</strong> ${livre.auteur_nom}</p>
                <p><strong>Catégorie:</strong> ${livre.categorie_nom}</p>
                <p><strong>ISBN:</strong> ${livre.isbn || '-'}</p>
                <p><strong>Année de publication:</strong> ${livre.annee_publication || '-'}</p>
                <p><strong>Disponibilité:</strong> ${livre.nombre_disponibles}/${livre.nombre_exemplaires} exemplaires</p>

                ${livre.resume ? `<p><strong>Résumé:</strong><br>${livre.resume}</p>` : ''}

                <hr style="margin: 1.5rem 0;">

                <h4>Avis des lecteurs (${avis.length})</h4>
                ${avis.length > 0
                    ? `
                        <div style="margin-top: 1rem;">
                            ${avis.map(av => `
                                <div style="padding: 1rem; background: #f8f9fa; border-radius: 4px; margin-bottom: 1rem;">
                                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                        <strong>${av.utilisateur_nom}</strong>
                                        <span class="rating">${'★'.repeat(av.note)}${'☆'.repeat(5 - av.note)}</span>
                                    </div>
                                    ${av.commentaire ? `<p>${av.commentaire}</p>` : ''}
                                    <small style="color: #6c757d;">${formatDate(av.date_avis)}</small>
                                </div>
                            `).join('')}
                        </div>
                    `
                    : '<p class="no-data">Aucun avis pour ce livre.</p>'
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
    const livreModal = document.getElementById('livre-modal');
    const detailsModal = document.getElementById('details-modal');

    if (event.target === livreModal) {
        closeLivreModal();
    }
    if (event.target === detailsModal) {
        closeDetailsModal();
    }
}
