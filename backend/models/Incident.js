const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Incident = sequelize.define('Incident', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT
        },
        category: {
            type: DataTypes.STRING,
            allowNull: false
        },
        latitude: {
            type: DataTypes.DECIMAL(10, 6),
            allowNull: false
        },
        longitude: {
            type: DataTypes.DECIMAL(10, 6),
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('pending', 'in_progress', 'resolved'),
            defaultValue: 'pending'
        },
        priority: {
            type: DataTypes.ENUM('high', 'medium', 'low'),
            defaultValue: 'medium',
            allowNull: false
        },
        reported_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        created_by: {
            type: DataTypes.UUID,
            // FK logic in index.js
        },
        images: {
            type: DataTypes.JSON, // Use JSON to store array of strings (image paths)
            defaultValue: []
        }
    });
    return Incident;
};
