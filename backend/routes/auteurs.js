const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// GET /api/auteurs - Récupérer tous les auteurs
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                a.*,
                COUNT(l.id) AS nombre_livres
            FROM auteurs a
            LEFT JOIN livres l ON a.id = l.auteur_id
            GROUP BY a.id
            ORDER BY a.nom, a.prenom
        `);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des auteurs:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des auteurs'
        });
    }
});

// GET /api/auteurs/:id - Récupérer un auteur par ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM auteurs WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Auteur non trouvé'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'auteur:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération de l\'auteur'
        });
    }
});

// POST /api/auteurs - Créer un nouvel auteur
router.post('/', async (req, res) => {
    try {
        const { nom, prenom, biographie, nationalite, date_naissance } = req.body;

        if (!nom || !prenom) {
            return res.status(400).json({
                success: false,
                error: 'Le nom et le prénom sont obligatoires'
            });
        }

        const [result] = await pool.query(`
            INSERT INTO auteurs (nom, prenom, biographie, nationalite, date_naissance)
            VALUES (?, ?, ?, ?, ?)
        `, [nom, prenom, biographie, nationalite, date_naissance]);

        const [newAuteur] = await pool.query('SELECT * FROM auteurs WHERE id = ?', [result.insertId]);

        res.status(201).json({
            success: true,
            message: 'Auteur créé avec succès',
            data: newAuteur[0]
        });
    } catch (error) {
        console.error('Erreur lors de la création de l\'auteur:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la création de l\'auteur'
        });
    }
});

module.exports = router;
