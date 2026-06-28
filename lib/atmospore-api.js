'use strict';

const fetch = require('node-fetch');

const BASE_URL = 'https://pollenapi.com';
const REQUEST_TIMEOUT_MS = 15000;

function today() {
    return new Date().toISOString().slice(0, 10);
}

class AtmosporeAPI {
    constructor(apiKey) {
        this.apiKey = apiKey;
    }

    async _fetch(path, auth = true) {
        const headers = auth ? { 'x-api-key': this.apiKey } : {};
        const response = await fetch(`${BASE_URL}${path}`, {
            timeout: REQUEST_TIMEOUT_MS,
            headers,
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`API error (${response.status}): ${text}`);
        }

        return response.json();
    }

    async getPollen({ lat, lon, dt, forecastDays = 1, species = 'all' } = {}) {
        const params = new URLSearchParams({
            lat, lon,
            dt: dt || today(),
            forecast_days: forecastDays,
            species,
        });
        return this._fetch(`/v1/pollen?${params}`);
    }

    async getPollenArea({ lat, lon, dt, forecastDays = 1, species = 'all', radius = 25000 } = {}) {
        const params = new URLSearchParams({
            lat, lon,
            dt: dt || today(),
            forecast_days: forecastDays,
            species,
            radius,
        });
        return this._fetch(`/v1/pollen-area?${params}`);
    }

    async getPollenTop({ lat, lon, dt, forecastDays = 1 } = {}) {
        const params = new URLSearchParams({
            lat, lon,
            dt: dt || today(),
            forecast_days: forecastDays,
        });
        return this._fetch(`/v1/pollen-top?${params}`);
    }

    async getSpecies() {
        return this._fetch('/v1/species', false);
    }
}

module.exports = AtmosporeAPI;
