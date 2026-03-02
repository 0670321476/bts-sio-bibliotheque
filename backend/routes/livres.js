const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// GET /api/livres - Récupérer tous les livres
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT * FROM v_livres_complets
            ORDER BY titre
        `);
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des livres:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des livres'
        });
    }
});

// GET /api/livres/:id - Récupérer un livre par ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(`
            SELECT * FROM v_livres_complets WHERE id = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Livre non trouvé'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du livre:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération du livre'
        });
    }
});

// GET /api/livres/categorie/:categorieId - Livres par catégorie
router.get('/categorie/:categorieId', async (req, res) => {
    try {
        const { categorieId } = req.params;
        const [rows] = await pool.query(`
            SELECT * FROM v_livres_complets
            WHERE categorie_id = ?
            ORDER BY titre
        `, [categorieId]);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des livres:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des livres'
        });
    }
});

// GET /api/livres/auteur/:auteurId - Livres par auteur
router.get('/auteur/:auteurId', async (req, res) => {
    try {
        const { auteurId } = req.params;
        const [rows] = await pool.query(`
            SELECT * FROM v_livres_complets
            WHERE auteur_id = ?
            ORDER BY annee_publication DESC
        `, [auteurId]);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des livres:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des livres'
        });
    }
});

// POST /api/livres - Créer un nouveau livre
router.post('/', async (req, res) => {
    try {
        const { isbn, titre, auteur_id, categorie_id, annee_publication, resume, nombre_exemplaires } = req.body;

        if (!titre || !auteur_id || !categorie_id) {
            return res.status(400).json({
                success: false,
                error: 'Titre, auteur et catégorie sont obligatoires'
            });
        }

        const [result] = await pool.query(`
            INSERT INTO livres (isbn, titre, auteur_id, categorie_id, annee_publication, resume, nombre_exemplaires, nombre_disponibles)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [isbn, titre, auteur_id, categorie_id, annee_publication, resume, nombre_exemplaires || 1, nombre_exemplaires || 1]);

        const [newLivre] = await pool.query(`
            SELECT * FROM v_livres_complets WHERE id = ?
        `, [result.insertId]);

        res.status(201).json({
            success: true,
            message: 'Livre créé avec succès',
            data: newLivre[0]
        });
    } catch (error) {
        console.error('Erreur lors de la création du livre:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la création du livre'
        });
    }
});

// PUT /api/livres/:id - Mettre à jour un livre
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { isbn, titre, auteur_id, categorie_id, annee_publication, resume, nombre_exemplaires } = req.body;

        const [result] = await pool.query(`
            UPDATE livres
            SET isbn = COALESCE(?, isbn),
                titre = COALESCE(?, titre),
                auteur_id = COALESCE(?, auteur_id),
                categorie_id = COALESCE(?, categorie_id),
                annee_publication = COALESCE(?, annee_publication),
                resume = COALESCE(?, resume),
                nombre_exemplaires = COALESCE(?, nombre_exemplaires)
            WHERE id = ?
        `, [isbn, titre, auteur_id, categorie_id, annee_publication, resume, nombre_exemplaires, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Livre non trouvé'
            });
        }

        const [updatedLivre] = await pool.query(`
            SELECT * FROM v_livres_complets WHERE id = ?
        `, [id]);

        res.json({
            success: true,
            message: 'Livre mis à jour avec succès',
            data: updatedLivre[0]
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du livre:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la mise à jour du livre'
        });
    }
});

// DELETE /api/livres/:id - Supprimer un livre
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM livres WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Livre non trouvé'
            });
        }

        res.json({
            success: true,
            message: 'Livre supprimé avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la suppression du livre:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la suppression du livre'
        });
    }
});

module.exports = router;
