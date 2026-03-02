const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// GET /api/categories - Récupérer toutes les catégories
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                c.*,
                COUNT(l.id) AS nombre_livres
            FROM categories c
            LEFT JOIN livres l ON c.id = l.categorie_id
            GROUP BY c.id
            ORDER BY c.nom
        `);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des catégories:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des catégories'
        });
    }
});

// GET /api/categories/:id - Récupérer une catégorie par ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Catégorie non trouvée'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la catégorie:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération de la catégorie'
        });
    }
});

// POST /api/categories - Créer une nouvelle catégorie
router.post('/', async (req, res) => {
    try {
        const { nom, description } = req.body;

        if (!nom) {
            return res.status(400).json({
                success: false,
                error: 'Le nom est obligatoire'
            });
        }

        const [result] = await pool.query(`
            INSERT INTO categories (nom, description)
            VALUES (?, ?)
        `, [nom, description]);

        const [newCategory] = await pool.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);

        res.status(201).json({
            success: true,
            message: 'Catégorie créée avec succès',
            data: newCategory[0]
        });
    } catch (error) {
        console.error('Erreur lors de la création de la catégorie:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                success: false,
                error: 'Cette catégorie existe déjà'
            });
        }
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la création de la catégorie'
        });
    }
});

module.exports = router;
