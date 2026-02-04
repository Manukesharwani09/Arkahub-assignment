/**
 * Batch Processor - Splits serial numbers into batches and coordinates API calls
 */

const config = require('../config');
const RateLimiter = require('./rateLimiter');
const ApiClient = require('./apiClient');

class BatchProcessor {
    constructor() {
        this.batchSize = config.batch.size;
        this.rateLimiter = new RateLimiter();
        this.apiClient = new ApiClient();
    }

    /**
     * Split array into batches
     * @param {Array} array - Array to split
     * @param {number} size - Batch size
     * @returns {Array[]} Array of batches
     */
    createBatches(array, size = this.batchSize) {
        const batches = [];
        for (let i = 0; i < array.length; i += size) {
            batches.push(array.slice(i, i + size));
        }
        return batches;
    }

    /**
     * Process all batches with rate limiting
     * @param {string[]} serialNumbers - All serial numbers to process
     * @returns {Promise<Object[]>} Array of all device data
     */
    async processAll(serialNumbers) {
        const batches = this.createBatches(serialNumbers);
        const totalBatches = batches.length;
        const allResults = [];

        console.log(`\n Processing ${serialNumbers.length} devices in ${totalBatches} batches...\n`);

        for (let i = 0; i < batches.length; i++) {
            const batch = batches[i];
            const batchNumber = i + 1;

            try {
                // Use rate limiter to ensure 1 req/sec
                const result = await this.rateLimiter.execute(async () => {
                    console.log(`[${batchNumber}/${totalBatches}] Fetching batch (${batch.length} devices)...`);
                    return await this.apiClient.queryDevices(batch);
                });

                // Collect results
                if (result && result.data) {
                    allResults.push(...result.data);
                    console.log(` Batch ${batchNumber} completed (${result.data.length} devices received)`);
                }
            } catch (error) {
                console.error(` Batch ${batchNumber} failed: ${error.message}`);
                // Continue processing other batches even if one fails
            }
        }

        console.log(`\n Processing complete! Fetched ${allResults.length}/${serialNumbers.length} devices\n`);
        return allResults;
    }
}

module.exports = BatchProcessor;
