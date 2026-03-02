// Script pour la page d'accueil

document.addEventListener('DOMContentLoaded', async () => {
    await checkAPIStatus();
    await loadStats();
    await loadTopLivres();
    await loadRecentEmprunts();
});

async function checkAPIStatus() {
    const statusElement = document.getElementById('api-status');
    try {
        const isHealthy = await API.checkHealth();
        if (isHealthy) {
            statusElement.textContent = 'En ligne';
            statusElement.style.color = '#27ae60';
        } else {
            statusElement.textContent = 'Hors ligne';
            statusElement.style.color = '#e74c3c';
        }
    } catch (error) {
        statusElement.textContent = 'Erreur de connexion';
        statusElement.style.color = '#e74c3c';
    }
}

async function loadStats() {
    try {
        const [livres, utilisateurs, emprunts, empruntsRetard] = await Promise.all([
            API.getLivres(),
            API.getUtilisateurs(),
            API.getEmprunts('en_cours'),
            API.getEmpruntsEnRetard()
        ]);

        document.getElementById('total-livres').textContent = livres.count || 0;
        document.getElementById('total-utilisateurs').textContent = utilisateurs.count || 0;
        document.getElementById('emprunts-actifs').textContent = emprunts.count || 0;
        document.getElementById('emprunts-retard').textContent = empruntsRetard.count || 0;
    } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error);
        showNotification('Erreur lors du chargement des statistiques', 'error');
    }
}

async function loadTopLivres() {
    const container = document.getElementById('top-livres');
    try {
        const response = await API.getLivres();
        const livres = response.data || [];

        // Trier par note moyenne et prendre les 6 premiers
        const topLivres = livres
            .filter(livre => livre.note_moyenne > 0)
            .sort((a, b) => b.note_moyenne - a.note_moyenne)
            .slice(0, 6);

        if (topLivres.length === 0) {
            container.innerHTML = '<p class="no-data">Aucun livre noté pour le moment.</p>';
            return;
        }

        container.innerHTML = topLivres.map(livre => `
            <div class="book-card">
                <div class="book-card-header">
                    <h3>${livre.titre}</h3>
                    <div class="rating">
                        ${'★'.repeat(Math.round(livre.note_moyenne))}${'☆'.repeat(5 - Math.round(livre.note_moyenne))}
                        <span class="rating-value">${parseFloat(livre.note_moyenne).toFixed(1)}</span>
                    </div>
                </div>
                <p class="book-author">Par ${livre.auteur_nom}</p>
                <p class="book-category">${livre.categorie_nom}</p>
                <div class="book-info">
                    <span class="badge ${livre.nombre_disponibles > 0 ? 'badge-success' : 'badge-danger'}">
                        ${livre.nombre_disponibles}/${livre.nombre_exemplaires} disponible(s)
                    </span>
                    <span class="badge badge-info">${livre.nombre_avis} avis</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Erreur lors du chargement des livres:', error);
        container.innerHTML = '<p class="error">Erreur lors du chargement des livres.</p>';
    }
}

async function loadRecentEmprunts() {
    const container = document.getElementById('recent-emprunts');
    try {
        const response = await API.getEmprunts();
        const emprunts = response.data || [];

        // Prendre les 5 emprunts les plus récents
        const recentEmprunts = emprunts.slice(0, 5);

        if (recentEmprunts.length === 0) {
            container.innerHTML = '<p class="no-data">Aucun emprunt enregistré.</p>';
            return;
        }

        container.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Utilisateur</th>
                        <th>Livre</th>
                        <th>Date d'emprunt</th>
                        <th>Retour prévu</th>
                        <th>Statut</th>
                    </tr>
                </thead>
                <tbody>
                    ${recentEmprunts.map(emprunt => `
                        <tr>
                            <td>${emprunt.utilisateur_nom}</td>
                            <td>${emprunt.livre_titre}</td>
                            <td>${formatDate(emprunt.date_emprunt)}</td>
                            <td>${formatDate(emprunt.date_retour_prevue)}</td>
                            <td>
                                <span class="badge ${getStatutBadgeClass(emprunt.statut)}">
                                    ${getStatutLabel(emprunt.statut)}
                                </span>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Erreur lors du chargement des emprunts:', error);
        container.innerHTML = '<p class="error">Erreur lors du chargement des emprunts.</p>';
    }
}
