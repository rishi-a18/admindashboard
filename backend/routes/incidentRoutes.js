const express = require('express');
const router = express.Router();
const { Incident, StatusHistory, User } = require('../models');
const auth = require('../middleware/authMiddleware');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Create Incident (Protected)
router.post('/', auth, upload.array('images', 5), async (req, res) => {
    console.log('[POST] /api/incidents - Create request received');
    try {
        const imagePaths = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];
        const incidentData = {
            ...req.body,
            images: imagePaths,
            created_by: req.user.id
        };
        const incident = await Incident.create(incidentData);

        // Emit socket event for real-time update
        const io = req.app.get('socketio');
        if (io) {
            console.log('Emitting newIncident event for incident:', incident.id);
            io.emit('newIncident', incident);
        } else {
            console.error('Socket.io instance not found in req.app');
        }

        res.json(incident);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Get All Incidents (Filters)
router.get('/', async (req, res) => {
    try {
        const { status, priority, category, startDate, endDate } = req.query;
        let where = {};

        if (status) where.status = status;
        if (priority) where.priority = priority;
        if (category) where.category = category;
        if (startDate && endDate) {
            where.reported_at = { [Op.between]: [new Date(startDate), new Date(endDate)] };
        }

        const incidents = await Incident.findAll({ where, include: User });
        res.json(incidents);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Single Incident
router.get('/:id', async (req, res) => {
    try {
        const incident = await Incident.findByPk(req.params.id, {
            include: [StatusHistory, User]
        });
        if (!incident) return res.status(404).json({ error: 'Incident not found' });
        res.json(incident);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Status
router.patch('/:id/status', auth, async (req, res) => {
    console.log(`[PATCH] Status update for ${req.params.id} -> ${req.body.status}`);
    console.log('User:', req.user);
    try {
        const { status } = req.body;
        const incident = await Incident.findByPk(req.params.id);

        if (!incident) {
            console.error('Incident not found');
            return res.status(404).json({ error: 'Incident not found' });
        }

        const oldStatus = incident.status;
        incident.status = status;
        await incident.save();

        console.log('Incident saved. Creating history...');
        await StatusHistory.create({
            incident_id: incident.id,
            old_status: oldStatus,
            new_status: status,
            changed_by: req.user.id
        });
        console.log('History created.');

        res.json(incident);
    } catch (err) {
        console.error('Error updating status:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
