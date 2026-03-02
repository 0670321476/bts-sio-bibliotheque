const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// GET /api/utilisateurs - Récupérer tous les utilisateurs
router.get('/', async (req, res) => {
    try {
        const { type_utilisateur, statut } = req.query;

        let query = 'SELECT * FROM utilisateurs WHERE 1=1';
        const params = [];

        if (type_utilisateur) {
            query += ' AND type_utilisateur = ?';
            params.push(type_utilisateur);
        }

        if (statut) {
            query += ' AND statut = ?';
            params.push(statut);
        }

        query += ' ORDER BY nom, prenom';

        const [rows] = await pool.query(query, params);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des utilisateurs'
        });
    }
});

// GET /api/utilisateurs/:id - Récupérer un utilisateur par ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM utilisateurs WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Utilisateur non trouvé'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'utilisateur:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération de l\'utilisateur'
        });
    }
});

// GET /api/utilisateurs/:id/emprunts - Emprunts d'un utilisateur
router.get('/:id/emprunts', async (req, res) => {
    try {
        const { id } = req.params;
        const { statut } = req.query;

        let query = `
            SELECT
                e.*,
                l.titre AS livre_titre,
                l.isbn,
                CONCAT(a.prenom, ' ', a.nom) AS auteur_nom,
                DATEDIFF(CURRENT_DATE, e.date_retour_prevue) AS jours_retard
            FROM emprunts e
            JOIN livres l ON e.livre_id = l.id
            JOIN auteurs a ON l.auteur_id = a.id
            WHERE e.utilisateur_id = ?
        `;

        const params = [id];

        if (statut) {
            query += ' AND e.statut = ?';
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

// GET /api/utilisateurs/:id/reservations - Réservations d'un utilisateur
router.get('/:id/reservations', async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.query(`
            SELECT
                r.*,
                l.titre AS livre_titre,
                l.isbn,
                CONCAT(a.prenom, ' ', a.nom) AS auteur_nom
            FROM reservations r
            JOIN livres l ON r.livre_id = l.id
            JOIN auteurs a ON l.auteur_id = a.id
            WHERE r.utilisateur_id = ?
            ORDER BY r.date_reservation DESC
        `, [id]);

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

// POST /api/utilisateurs - Créer un nouvel utilisateur
router.post('/', async (req, res) => {
    try {
        const { numero_carte, nom, prenom, email, telephone, adresse, type_utilisateur } = req.body;

        if (!numero_carte || !nom || !prenom || !email) {
            return res.status(400).json({
                success: false,
                error: 'numero_carte, nom, prenom et email sont obligatoires'
            });
        }

        const [result] = await pool.query(`
            INSERT INTO utilisateurs (numero_carte, nom, prenom, email, telephone, adresse, type_utilisateur)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [numero_carte, nom, prenom, email, telephone, adresse, type_utilisateur || 'etudiant']);

        const [newUser] = await pool.query('SELECT * FROM utilisateurs WHERE id = ?', [result.insertId]);

        res.status(201).json({
            success: true,
            message: 'Utilisateur créé avec succès',
            data: newUser[0]
        });
    } catch (error) {
        console.error('Erreur lors de la création de l\'utilisateur:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                success: false,
                error: 'Ce numéro de carte ou cet email existe déjà'
            });
        }
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la création de l\'utilisateur'
        });
    }
});

// PUT /api/utilisateurs/:id - Mettre à jour un utilisateur
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nom, prenom, email, telephone, adresse, type_utilisateur, statut } = req.body;

        const [result] = await pool.query(`
            UPDATE utilisateurs
            SET nom = COALESCE(?, nom),
                prenom = COALESCE(?, prenom),
                email = COALESCE(?, email),
                telephone = COALESCE(?, telephone),
                adresse = COALESCE(?, adresse),
                type_utilisateur = COALESCE(?, type_utilisateur),
                statut = COALESCE(?, statut)
            WHERE id = ?
        `, [nom, prenom, email, telephone, adresse, type_utilisateur, statut, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Utilisateur non trouvé'
            });
        }

        const [updatedUser] = await pool.query('SELECT * FROM utilisateurs WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Utilisateur mis à jour avec succès',
            data: updatedUser[0]
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la mise à jour de l\'utilisateur'
        });
    }
});

module.exports = router;
