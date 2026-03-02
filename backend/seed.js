const { sequelize, User, Incident } = require('./models');
const bcrypt = require('bcryptjs');

const seed = async () => {
    try {
        await sequelize.sync({ force: true });
        console.log('Database synced!');

        // Create Users
        const admin = await User.create({
            name: 'Campus Admin',
            email: 'admin@campus.com',
            password_hash: await bcrypt.hash('admin123', 10),
            role: 'admin'
        });

        const users = await User.bulkCreate([
            { name: 'Dr. Sarah Smith (HOD CSE)', email: 'sarah.smith@campus.com', password_hash: await bcrypt.hash('password', 10), role: 'user' },
            { name: 'Rajesh Kumar (Chief Security)', email: 'rajesh.sec@campus.com', password_hash: await bcrypt.hash('password', 10), role: 'user' },
            { name: 'Priya Sharma (Student)', email: 'priya.s@student.campus.com', password_hash: await bcrypt.hash('password', 10), role: 'user' },
            { name: 'Mike Ross (Lab Assistant)', email: 'mike.ross@campus.com', password_hash: await bcrypt.hash('password', 10), role: 'user' }
        ]);

        const [sarah, rajesh, priya, mike] = users;

        // Create Incidents
        const incidents = [
            {
                title: 'Library Fire Alarm',
                description: 'Fire alarm triggered in the main library section A.',
                category: 'Fire Emergency',
                latitude: 18.1135,
                longitude: 83.3951,
                status: 'pending',
                priority: 'high',
                created_by: rajesh.id
            },
            {
                title: 'Main Gate Security Breach',
                description: 'Unidentified vehicle attempted to enter without pass.',
                category: 'Security',
                latitude: 18.1136,
                longitude: 83.3953,
                status: 'in_progress',
                priority: 'high',
                created_by: rajesh.id
            },
            {
                title: 'Cafeteria Medical Emergency',
                description: 'Student fainted due to dehydration.',
                category: 'Medical Emergency',
                latitude: 18.1137,
                longitude: 83.3954,
                status: 'pending',
                priority: 'high',
                created_by: priya.id
            },
            {
                title: 'AC Leaking in Lab 2',
                description: 'Air conditioner is dripping water near the computers.',
                category: 'Maintenance',
                latitude: 18.1138,
                longitude: 83.3958,
                status: 'pending',
                priority: 'medium',
                created_by: mike.id
            },
            {
                title: 'Lost ID Card Found',
                description: 'Student ID card found near the sports complex.',
                category: 'Lost and Found',
                latitude: 18.1139,
                longitude: 83.3959,
                status: 'resolved',
                priority: 'low',
                created_by: sarah.id
            }
        ];

        await Incident.bulkCreate(incidents);
        console.log('Sample incidents created');

        process.exit();
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
};

seed();
