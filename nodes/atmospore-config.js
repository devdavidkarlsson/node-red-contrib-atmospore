'use strict';

const AtmosporeAPI = require('../lib/atmospore-api');

module.exports = function(RED) {
    // Test the API key without needing a deployed node
    RED.httpAdmin.post('/atmospore/test-key', RED.auth.needsPermission('flows.write'), async (req, res) => {
        const { apiKey } = req.body;
        if (!apiKey) return res.json({ ok: false, error: 'API key is required' });
        const api = new AtmosporeAPI(apiKey);
        try {
            // /v1/species requires no auth — use /v1/pollen with a dummy call to test the key
            // Instead, just validate by calling species (no auth) won't test the key.
            // Use a minimal pollen call to verify auth.
            await api.getPollen({ lat: 59.9, lon: 10.7, forecastDays: 1 });
            res.json({ ok: true });
        } catch (err) {
            res.json({ ok: false, error: err.message });
        }
    });

    // Test via deployed node (key not in browser for existing nodes)
    RED.httpAdmin.get('/atmospore/test-node', RED.auth.needsPermission('flows.read'), async (req, res) => {
        const configNode = RED.nodes.getNode(req.query.configId);
        if (!configNode || !configNode.api) {
            return res.json({ ok: false, error: 'Config node not found or has no API key' });
        }
        try {
            await configNode.api.getPollen({ lat: 59.9, lon: 10.7, forecastDays: 1 });
            res.json({ ok: true });
        } catch (err) {
            res.json({ ok: false, error: err.message });
        }
    });

    function AtmosporeConfigNode(config) {
        RED.nodes.createNode(this, config);
        this.name = config.name;
        this.defaultLat = config.defaultLat;
        this.defaultLon = config.defaultLon;

        const apiKey = this.credentials.apiKey;
        this.api = apiKey ? new AtmosporeAPI(apiKey) : null;
    }

    RED.nodes.registerType('atmospore-config', AtmosporeConfigNode, {
        credentials: {
            apiKey: { type: 'password' },
        },
    });
};
