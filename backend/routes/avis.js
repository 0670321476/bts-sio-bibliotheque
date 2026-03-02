const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// GET /api/avis/livre/:livreId - Avis d'un livre
router.get('/livre/:livreId', async (req, res) => {
    try {
        const { livreId } = req.params;

        const [rows] = await pool.query(`
            SELECT
                a.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
                u.numero_carte
            FROM avis a
            JOIN utilisateurs u ON a.utilisateur_id = u.id
            WHERE a.livre_id = ?
            ORDER BY a.date_avis DESC
        `, [livreId]);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des avis:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la récupération des avis'
        });
    }
});

// POST /api/avis - Créer un nouvel avis
router.post('/', async (req, res) => {
    try {
        const { livre_id, utilisateur_id, note, commentaire } = req.body;

        if (!livre_id || !utilisateur_id || !note) {
            return res.status(400).json({
                success: false,
                error: 'livre_id, utilisateur_id et note sont obligatoires'
            });
        }

        if (note < 1 || note > 5) {
            return res.status(400).json({
                success: false,
                error: 'La note doit être entre 1 et 5'
            });
        }

        const [result] = await pool.query(`
            INSERT INTO avis (livre_id, utilisateur_id, note, commentaire)
            VALUES (?, ?, ?, ?)
        `, [livre_id, utilisateur_id, note, commentaire]);

        const [newAvis] = await pool.query(`
            SELECT
                a.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom
            FROM avis a
            JOIN utilisateurs u ON a.utilisateur_id = u.id
            WHERE a.id = ?
        `, [result.insertId]);

        res.status(201).json({
            success: true,
            message: 'Avis créé avec succès',
            data: newAvis[0]
        });
    } catch (error) {
        console.error('Erreur lors de la création de l\'avis:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                success: false,
                error: 'Vous avez déjà donné votre avis sur ce livre'
            });
        }
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la création de l\'avis'
        });
    }
});

// PUT /api/avis/:id - Mettre à jour un avis
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { note, commentaire } = req.body;

        const [result] = await pool.query(`
            UPDATE avis
            SET note = COALESCE(?, note),
                commentaire = COALESCE(?, commentaire)
            WHERE id = ?
        `, [note, commentaire, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Avis non trouvé'
            });
        }

        const [updatedAvis] = await pool.query(`
            SELECT
                a.*,
                CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom
            FROM avis a
            JOIN utilisateurs u ON a.utilisateur_id = u.id
            WHERE a.id = ?
        `, [id]);

        res.json({
            success: true,
            message: 'Avis mis à jour avec succès',
            data: updatedAvis[0]
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'avis:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la mise à jour de l\'avis'
        });
    }
});

// DELETE /api/avis/:id - Supprimer un avis
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM avis WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Avis non trouvé'
            });
        }

        res.json({
            success: true,
            message: 'Avis supprimé avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la suppression de l\'avis:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la suppression de l\'avis'
        });
    }
});

module.exports = router;
