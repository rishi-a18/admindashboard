const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const StatusHistory = sequelize.define('StatusHistory', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        incident_id: {
            type: DataTypes.UUID,
            allowNull: false
        },
        old_status: {
            type: DataTypes.STRING
        },
        new_status: {
            type: DataTypes.STRING,
            allowNull: false
        },
        changed_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        changed_by: {
            type: DataTypes.UUID
        }
    });
    return StatusHistory;
};
