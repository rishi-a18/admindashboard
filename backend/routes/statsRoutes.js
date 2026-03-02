const express = require('express');
const router = express.Router();
const { Incident } = require('../models');

router.get('/', async (req, res) => {
    try {
        const total = await Incident.count();
        const pending = await Incident.count({ where: { status: 'pending' } });
        const in_progress = await Incident.count({ where: { status: 'in_progress' } });
        const resolved = await Incident.count({ where: { status: 'resolved' } });

        res.json({ total, pending, in_progress, resolved });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
