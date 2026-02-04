/**
 * Configuration for EnergyGrid Data Aggregator Client
 */

module.exports = {
    // API Configuration
    api: {
        baseUrl: 'http://localhost:3000',
        endpoint: '/device/real/query',
        token: 'interview_token_123',
    },

    // Rate Limiting
    rateLimit: {
        requestsPerSecond: 1,
        minDelayMs: 1000, // Minimum 1000ms between requests
    },

    // Batch Configuration
    batch: {
        size: 10, // Maximum 10 devices per request
    },

    // Serial Number Generation
    devices: {
        count: 500,
        prefix: 'SN-',
        startIndex: 0,
    },

    // Retry Configuration
    retry: {
        maxAttempts: 5,
        initialDelayMs: 1000,
        maxDelayMs: 10000,
        backoffMultiplier: 2,
    },

    // Output Configuration
    output: {
        filename: 'output.json',
        prettyPrint: true,
    },
};
