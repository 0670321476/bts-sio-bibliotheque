const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// GET /api/emprunts - Récupérer tous les emprunts
router.get('/', async (req, res) => {
    try {
        const { statut } = req.query;

        let query = `
            SELECT
                e.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
                u.numero_carte,
                l.titre AS livre_titre,
                l.isbn,
                CONCAT(a.prenom, ' ', a.nom) AS auteur_nom
            FROM emprunts e
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN livres l ON e.livre_id = l.id
            JOIN auteurs a ON l.auteur_id = a.id
        `;

        const params = [];
        if (statut) {
            query += ' WHERE e.statut = ?';
            params.push(statut);
        }

        query += ' ORDER BY e.date_emprunt DESC';

        const [rows] = await pool.query(query, params);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des emprunts:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des emprunts'
        });
    }
});

// GET /api/emprunts/:id - Récupérer un emprunt par ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(`
            SELECT
                e.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
                u.email,
                u.numero_carte,
                l.titre AS livre_titre,
                l.isbn,
                CONCAT(a.prenom, ' ', a.nom) AS auteur_nom
            FROM emprunts e
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN livres l ON e.livre_id = l.id
            JOIN auteurs a ON l.auteur_id = a.id
            WHERE e.id = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Emprunt non trouvé'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'emprunt:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération de l\'emprunt'
        });
    }
});

// POST /api/emprunts - Créer un nouvel emprunt
router.post('/', async (req, res) => {
    try {
        const { livre_id, utilisateur_id, duree_jours = 14 } = req.body;

        if (!livre_id || !utilisateur_id) {
            return res.status(400).json({
                success: false,
                error: 'livre_id et utilisateur_id sont obligatoires'
            });
        }

        // Vérifier la disponibilité du livre
        const [livre] = await pool.query('SELECT nombre_disponibles FROM livres WHERE id = ?', [livre_id]);

        if (livre.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Livre non trouvé'
            });
        }

        if (livre[0].nombre_disponibles <= 0) {
            return res.status(400).json({
                success: false,
                error: 'Aucun exemplaire disponible pour ce livre'
            });
        }

        // Utiliser la procédure stockée
        await pool.query('CALL emprunter_livre(?, ?, ?)', [livre_id, utilisateur_id, duree_jours]);

        // Récupérer le dernier emprunt créé
        const [newEmprunt] = await pool.query(`
            SELECT
                e.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
                u.numero_carte,
                l.titre AS livre_titre,
                CONCAT(a.prenom, ' ', a.nom) AS auteur_nom
            FROM emprunts e
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN livres l ON e.livre_id = l.id
            JOIN auteurs a ON l.auteur_id = a.id
            WHERE e.utilisateur_id = ? AND e.livre_id = ?
            ORDER BY e.id DESC
            LIMIT 1
        `, [utilisateur_id, livre_id]);

        res.status(201).json({
            success: true,
            message: 'Emprunt créé avec succès',
            data: newEmprunt[0]
        });
    } catch (error) {
        console.error('Erreur lors de la création de l\'emprunt:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Erreur lors de la création de l\'emprunt'
        });
    }
});

// PUT /api/emprunts/:id/retour - Retourner un livre
router.put('/:id/retour', async (req, res) => {
    try {
        const { id } = req.params;

        // Utiliser la procédure stockée
        await pool.query('CALL retourner_livre(?)', [id]);

        const [updatedEmprunt] = await pool.query(`
            SELECT
                e.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
                l.titre AS livre_titre
            FROM emprunts e
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN livres l ON e.livre_id = l.id
            WHERE e.id = ?
        `, [id]);

        if (updatedEmprunt.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Emprunt non trouvé'
            });
        }

        res.json({
            success: true,
            message: 'Livre retourné avec succès',
            data: updatedEmprunt[0]
        });
    } catch (error) {
        console.error('Erreur lors du retour du livre:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors du retour du livre'
        });
    }
});

// GET /api/emprunts/retard/list - Emprunts en retard
router.get('/retard/list', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT * FROM v_emprunts_actifs
            WHERE statut = 'en_retard'
            ORDER BY jours_retard DESC
        `);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des emprunts en retard:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des emprunts en retard'
        });
    }
});

module.exports = router;
