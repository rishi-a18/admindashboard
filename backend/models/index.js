const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = process.env.DATABASE_URL
    ? new Sequelize(process.env.DATABASE_URL, {
        dialect: 'postgres',
        logging: false,
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false
            }
        }
    })
    : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
        host: process.env.DB_HOST,
        dialect: 'postgres',
        logging: false
    });

const User = require('./User')(sequelize);
const Incident = require('./Incident')(sequelize);
const StatusHistory = require('./StatusHistory')(sequelize);

// Associations
User.hasMany(Incident, { foreignKey: 'created_by' });
Incident.belongsTo(User, { foreignKey: 'created_by' });

Incident.hasMany(StatusHistory, { foreignKey: 'incident_id' });
StatusHistory.belongsTo(Incident, { foreignKey: 'incident_id' });

User.hasMany(StatusHistory, { foreignKey: 'changed_by' });
StatusHistory.belongsTo(User, { foreignKey: 'changed_by' });

module.exports = { sequelize, User, Incident, StatusHistory };
