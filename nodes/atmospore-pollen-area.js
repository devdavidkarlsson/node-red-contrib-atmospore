'use strict';

module.exports = function(RED) {
    function AtmosporePollenAreaNode(config) {
        RED.nodes.createNode(this, config);
        const node = this;
        node.configNode = RED.nodes.getNode(config.configNode);
        node.forecastDays = config.forecastDays || 1;
        node.species = config.species || 'all';
        node.radius = config.radius || 25000;

        if (!node.configNode || !node.configNode.api) {
            node.error('No valid Atmospore config node');
            node.status({ fill: 'red', shape: 'ring', text: 'no config' });
            return;
        }

        node.on('input', async function(msg, send, done) {
            const lat = msg.lat || node.configNode.defaultLat;
            const lon = msg.lon || node.configNode.defaultLon;
            if (!lat || !lon) { done(new Error('Latitude and longitude are required (set in config node or msg.lat / msg.lon)')); return; }

            try {
                node.status({ fill: 'blue', shape: 'dot', text: 'fetching...' });
                const data = await node.configNode.api.getPollenArea({
                    lat, lon,
                    dt: msg.dt,
                    forecastDays: msg.forecastDays || node.forecastDays,
                    species: msg.species || node.species,
                    radius: msg.radius || node.radius,
                });
                msg.payload = data;
                node.status({ fill: 'green', shape: 'dot', text: 'ok' });
                send(msg);
                done();
            } catch (err) {
                node.status({ fill: 'red', shape: 'ring', text: err.message });
                done(err);
            }
        });
    }

    RED.nodes.registerType('atmospore-pollen-area', AtmosporePollenAreaNode);
};
