/**
 * Generate serial numbers for devices
 */

/**
 * Generates a clean list of device serial numbers.
 * This function creates numbered IDs like:
 * SN-000, SN-001, SN-002, ...
 * @param {number} count - Total number of serial numbers to generate.
 * @param {string} prefix - Text placed before each number (e.g., "SN-").
 * @param {number} startIndex - The number to start counting from.
 * @returns {string[]} An array of formatted serial numbers.

 */
const config = require('../config');


function generateSerials(
    count = config.devices.count,
    prefix = config.devices.prefix,
    startIndex = config.devices.startIndex
) {
    const serials = [];

    for (let i = startIndex; i < startIndex + count; i++) {
        // Pad with zeros to ensure consistent format (e.g., SN-000, SN-001, ...)
        const paddedNumber = String(i).padStart(3, '0');
        serials.push(`${prefix}${paddedNumber}`);
    }

    return serials;
}

module.exports = { generateSerials };
