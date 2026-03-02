const axios = require('axios');
const fs = require('fs');

const API_URL = 'http://localhost:5000/api';
const LOG_FILE = 'test_output.txt';

function log(msg) {
    console.log(msg);
    fs.appendFileSync(LOG_FILE, msg + '\n');
}

async function testStatusUpdate() {
    try {
        fs.writeFileSync(LOG_FILE, 'Starting test...\n');
        log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@campus.com',
            password: 'admin123'
        });
        const token = loginRes.data.token;
        log('Login successful. Token obtained.');

        log('Fetching incidents...');
        const incidentsRes = await axios.get(`${API_URL}/incidents`);
        const incidents = incidentsRes.data;
        if (incidents.length === 0) {
            log('No incidents found.');
            return;
        }
        const incident = incidents[0];
        log(`Testing with incident ID: ${incident.id}, Current Status: ${incident.status}`);

        const newStatus = incident.status === 'pending' ? 'in_progress' : 'pending';
        log(`Attempting to update status to: ${newStatus}`);

        try {
            const updateRes = await axios.patch(
                `${API_URL}/incidents/${incident.id}/status`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            log(`Update successful! Response status: ${updateRes.status}`);
            log('Response data:', JSON.stringify(updateRes.data, null, 2));
        } catch (patchError) {
            log('PATCH Request Failed!');
            if (patchError.response) {
                log(`Status: ${patchError.response.status}`);
                log(`Data: ${JSON.stringify(patchError.response.data, null, 2)}`);
            } else {
                log(`Error: ${patchError.message}`);
            }
        }

    } catch (error) {
        log('Test Failed!');
        log(error.message);
    }
}

testStatusUpdate();
