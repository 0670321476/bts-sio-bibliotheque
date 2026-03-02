const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Routes
const livresRoutes = require('./routes/livres');
const utilisateursRoutes = require('./routes/utilisateurs');
const empruntsRoutes = require('./routes/emprunts');
const reservationsRoutes = require('./routes/reservations');
const avisRoutes = require('./routes/avis');
const categoriesRoutes = require('./routes/categories');
const auteursRoutes = require('./routes/auteurs');

app.use('/api/livres', livresRoutes);
app.use('/api/utilisateurs', utilisateursRoutes);
app.use('/api/emprunts', empruntsRoutes);
app.use('/api/reservations', reservationsRoutes);
app.use('/api/avis', avisRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/auteurs', auteursRoutes);

// Route de test
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'API Bibliothèque BTS SIO en ligne',
        timestamp: new Date().toISOString()
    });
});

// Route par défaut
app.get('/', (req, res) => {
    res.json({
        message: 'Bienvenue sur l\'API de gestion de bibliothèque - BTS SIO',
        version: '1.0.0',
        endpoints: {
            livres: '/api/livres',
            utilisateurs: '/api/utilisateurs',
            emprunts: '/api/emprunts',
            reservations: '/api/reservations',
            avis: '/api/avis',
            categories: '/api/categories',
            auteurs: '/api/auteurs',
            health: '/api/health'
        }
    });
});

// Gestion des erreurs 404
app.use((req, res) => {
    res.status(404).json({
        error: 'Route non trouvée',
        path: req.path
    });
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
    console.error('Erreur:', err);
    res.status(err.status || 500).json({
        error: err.message || 'Erreur interne du serveur',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Démarrage du serveur
async function startServer() {
    const dbConnected = await testConnection();

    if (!dbConnected) {
        console.error('Impossible de démarrer le serveur sans connexion à la base de données');
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log(`\n========================================`);
        console.log(`🚀 Serveur démarré sur le port ${PORT}`);
        console.log(`📚 API Bibliothèque BTS SIO`);
        console.log(`🌐 URL: http://localhost:${PORT}`);
        console.log(`========================================\n`);
    });
}

startServer();

module.exports = app;
