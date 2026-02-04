//Request signing utility for API authentication


const crypto = require('crypto');
const config = require('../config');
//Generates security headers for API requests
//Signature format: MD5(URL + Token + timestamp)

/**
 * @param {string} url - The API endpoint URL
 * @returns {Object} Object containing timestamp and signature headers
 */
function generateSecurityHeaders(url = config.api.endpoint) {
    const timestamp = Date.now().toString();
    const token = config.api.token;

    // Create signature: MD5(URL + Token + timestamp)
    const signatureInput = url + token + timestamp;
    const signature = crypto
        .createHash('md5')
        .update(signatureInput)
        .digest('hex');

    return {
        timestamp,
        signature,
    };
}

module.exports = { generateSecurityHeaders };
