const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// GET /api/reservations - Récupérer toutes les réservations
router.get('/', async (req, res) => {
    try {
        const { statut } = req.query;

        let query = `
            SELECT
                r.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
                u.numero_carte,
                l.titre AS livre_titre,
                l.isbn,
                CONCAT(a.prenom, ' ', a.nom) AS auteur_nom
            FROM reservations r
            JOIN utilisateurs u ON r.utilisateur_id = u.id
            JOIN livres l ON r.livre_id = l.id
            JOIN auteurs a ON l.auteur_id = a.id
        `;

        const params = [];
        if (statut) {
            query += ' WHERE r.statut = ?';
            params.push(statut);
        }

        query += ' ORDER BY r.date_reservation DESC';

        const [rows] = await pool.query(query, params);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des réservations:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des réservations'
        });
    }
});

// GET /api/reservations/:id - Récupérer une réservation par ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(`
            SELECT
                r.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
                u.email,
                l.titre AS livre_titre,
                CONCAT(a.prenom, ' ', a.nom) AS auteur_nom
            FROM reservations r
            JOIN utilisateurs u ON r.utilisateur_id = u.id
            JOIN livres l ON r.livre_id = l.id
            JOIN auteurs a ON l.auteur_id = a.id
            WHERE r.id = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Réservation non trouvée'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la réservation:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération de la réservation'
        });
    }
});

// POST /api/reservations - Créer une nouvelle réservation
router.post('/', async (req, res) => {
    try {
        const { livre_id, utilisateur_id, jours_expiration = 7 } = req.body;

        if (!livre_id || !utilisateur_id) {
            return res.status(400).json({
                success: false,
                error: 'livre_id et utilisateur_id sont obligatoires'
            });
        }

        const [result] = await pool.query(`
            INSERT INTO reservations (livre_id, utilisateur_id, date_expiration)
            VALUES (?, ?, DATE_ADD(CURRENT_DATE, INTERVAL ? DAY))
        `, [livre_id, utilisateur_id, jours_expiration]);

        const [newReservation] = await pool.query(`
            SELECT
                r.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
                l.titre AS livre_titre,
                CONCAT(a.prenom, ' ', a.nom) AS auteur_nom
            FROM reservations r
            JOIN utilisateurs u ON r.utilisateur_id = u.id
            JOIN livres l ON r.livre_id = l.id
            JOIN auteurs a ON l.auteur_id = a.id
            WHERE r.id = ?
        `, [result.insertId]);

        res.status(201).json({
            success: true,
            message: 'Réservation créée avec succès',
            data: newReservation[0]
        });
    } catch (error) {
        console.error('Erreur lors de la création de la réservation:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la création de la réservation'
        });
    }
});

// PUT /api/reservations/:id - Mettre à jour une réservation
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { statut } = req.body;

        if (!statut) {
            return res.status(400).json({
                success: false,
                error: 'Le statut est obligatoire'
            });
        }

        const [result] = await pool.query(`
            UPDATE reservations
            SET statut = ?
            WHERE id = ?
        `, [statut, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Réservation non trouvée'
            });
        }

        const [updatedReservation] = await pool.query(`
            SELECT
                r.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
                l.titre AS livre_titre
            FROM reservations r
            JOIN utilisateurs u ON r.utilisateur_id = u.id
            JOIN livres l ON r.livre_id = l.id
            WHERE r.id = ?
        `, [id]);

        res.json({
            success: true,
            message: 'Réservation mise à jour avec succès',
            data: updatedReservation[0]
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de la réservation:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la mise à jour de la réservation'
        });
    }
});

// DELETE /api/reservations/:id - Supprimer une réservation
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM reservations WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Réservation non trouvée'
            });
        }

        res.json({
            success: true,
            message: 'Réservation supprimée avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la suppression de la réservation:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la suppression de la réservation'
        });
    }
});

module.exports = router;
