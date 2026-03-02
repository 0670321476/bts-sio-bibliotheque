// Module API pour les appels au backend

class API {
    // Méthode générique pour les appels API
    static async request(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `Erreur HTTP ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('Erreur API:', error);
            throw error;
        }
    }

    // ===== LIVRES =====
    static async getLivres() {
        return await this.request(API_ENDPOINTS.livres);
    }

    static async getLivre(id) {
        return await this.request(`${API_ENDPOINTS.livres}/${id}`);
    }

    static async createLivre(livre) {
        return await this.request(API_ENDPOINTS.livres, {
            method: 'POST',
            body: JSON.stringify(livre)
        });
    }

    static async updateLivre(id, livre) {
        return await this.request(`${API_ENDPOINTS.livres}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(livre)
        });
    }

    static async deleteLivre(id) {
        return await this.request(`${API_ENDPOINTS.livres}/${id}`, {
            method: 'DELETE'
        });
    }

    // ===== UTILISATEURS =====
    static async getUtilisateurs() {
        return await this.request(API_ENDPOINTS.utilisateurs);
    }

    static async getUtilisateur(id) {
        return await this.request(`${API_ENDPOINTS.utilisateurs}/${id}`);
    }

    static async getUtilisateurEmprunts(id, statut = null) {
        const url = statut
            ? `${API_ENDPOINTS.utilisateurs}/${id}/emprunts?statut=${statut}`
            : `${API_ENDPOINTS.utilisateurs}/${id}/emprunts`;
        return await this.request(url);
    }

    static async createUtilisateur(utilisateur) {
        return await this.request(API_ENDPOINTS.utilisateurs, {
            method: 'POST',
            body: JSON.stringify(utilisateur)
        });
    }

    static async updateUtilisateur(id, utilisateur) {
        return await this.request(`${API_ENDPOINTS.utilisateurs}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(utilisateur)
        });
    }

    // ===== EMPRUNTS =====
    static async getEmprunts(statut = null) {
        const url = statut
            ? `${API_ENDPOINTS.emprunts}?statut=${statut}`
            : API_ENDPOINTS.emprunts;
        return await this.request(url);
    }

    static async getEmprunt(id) {
        return await this.request(`${API_ENDPOINTS.emprunts}/${id}`);
    }

    static async createEmprunt(emprunt) {
        return await this.request(API_ENDPOINTS.emprunts, {
            method: 'POST',
            body: JSON.stringify(emprunt)
        });
    }

    static async retournerLivre(empruntId) {
        return await this.request(`${API_ENDPOINTS.emprunts}/${empruntId}/retour`, {
            method: 'PUT'
        });
    }

    static async getEmpruntsEnRetard() {
        return await this.request(`${API_ENDPOINTS.emprunts}/retard/list`);
    }

    // ===== RÉSERVATIONS =====
    static async getReservations(statut = null) {
        const url = statut
            ? `${API_ENDPOINTS.reservations}?statut=${statut}`
            : API_ENDPOINTS.reservations;
        return await this.request(url);
    }

    static async createReservation(reservation) {
        return await this.request(API_ENDPOINTS.reservations, {
            method: 'POST',
            body: JSON.stringify(reservation)
        });
    }

    static async updateReservation(id, statut) {
        return await this.request(`${API_ENDPOINTS.reservations}/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ statut })
        });
    }

    static async deleteReservation(id) {
        return await this.request(`${API_ENDPOINTS.reservations}/${id}`, {
            method: 'DELETE'
        });
    }

    // ===== AVIS =====
    static async getAvisLivre(livreId) {
        return await this.request(`${API_ENDPOINTS.avis}/livre/${livreId}`);
    }

    static async createAvis(avis) {
        return await this.request(API_ENDPOINTS.avis, {
            method: 'POST',
            body: JSON.stringify(avis)
        });
    }

    static async updateAvis(id, avis) {
        return await this.request(`${API_ENDPOINTS.avis}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(avis)
        });
    }

    static async deleteAvis(id) {
        return await this.request(`${API_ENDPOINTS.avis}/${id}`, {
            method: 'DELETE'
        });
    }

    // ===== CATÉGORIES =====
    static async getCategories() {
        return await this.request(API_ENDPOINTS.categories);
    }

    static async createCategorie(categorie) {
        return await this.request(API_ENDPOINTS.categories, {
            method: 'POST',
            body: JSON.stringify(categorie)
        });
    }

    // ===== AUTEURS =====
    static async getAuteurs() {
        return await this.request(API_ENDPOINTS.auteurs);
    }

    static async createAuteur(auteur) {
        return await this.request(API_ENDPOINTS.auteurs, {
            method: 'POST',
            body: JSON.stringify(auteur)
        });
    }

    // ===== SANTÉ DE L'API =====
    static async checkHealth() {
        try {
            const response = await this.request(API_ENDPOINTS.health);
            return response.status === 'OK';
        } catch {
            return false;
        }
    }
}

// Fonctions utilitaires
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
}

function formatDateTime(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR');
}

function getStatutBadgeClass(statut) {
    const classes = {
        'actif': 'badge-success',
        'suspendu': 'badge-warning',
        'inactif': 'badge-danger',
        'en_cours': 'badge-info',
        'en_retard': 'badge-danger',
        'retourne': 'badge-success',
        'en_attente': 'badge-warning',
        'disponible': 'badge-success',
        'annulee': 'badge-danger',
        'recuperee': 'badge-info'
    };
    return classes[statut] || 'badge-secondary';
}

function getStatutLabel(statut) {
    const labels = {
        'actif': 'Actif',
        'suspendu': 'Suspendu',
        'inactif': 'Inactif',
        'en_cours': 'En cours',
        'en_retard': 'En retard',
        'retourne': 'Retourné',
        'en_attente': 'En attente',
        'disponible': 'Disponible',
        'annulee': 'Annulée',
        'recuperee': 'Récupérée',
        'etudiant': 'Étudiant',
        'personnel': 'Personnel',
        'externe': 'Externe'
    };
    return labels[statut] || statut;
}
