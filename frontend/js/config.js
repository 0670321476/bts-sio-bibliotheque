// Configuration de l'application
const API_BASE_URL = 'http://localhost:3000/api';

// Configuration des endpoints
const API_ENDPOINTS = {
    livres: `${API_BASE_URL}/livres`,
    utilisateurs: `${API_BASE_URL}/utilisateurs`,
    emprunts: `${API_BASE_URL}/emprunts`,
    reservations: `${API_BASE_URL}/reservations`,
    avis: `${API_BASE_URL}/avis`,
    categories: `${API_BASE_URL}/categories`,
    auteurs: `${API_BASE_URL}/auteurs`,
    health: `${API_BASE_URL}/health`
};

// Configuration générale
const CONFIG = {
    dureeEmpruntDefaut: 14, // jours
    dureeReservationDefaut: 7, // jours
    maxResultatsParPage: 50
};
