/**
 * Rate Limiter - Ensures exactly 1 request per second
 * Queue-based implementation with no external dependencies
 */

const config = require('../config');

class RateLimiter {
    constructor(minDelayMs = config.rateLimit.minDelayMs) {
        this.minDelayMs = minDelayMs;
        this.lastRequestTime = 0;
        this.queue = [];
        this.isProcessing = false;
    }

    /**
     * Executes a function with rate limiting
     * @param {Function} fn - Async function to execute
     * @returns {Promise} Result of the function
     */
    async execute(fn) {
        return new Promise((resolve, reject) => {
            // Add to queue
            this.queue.push({ fn, resolve, reject });

            // Start processing if not already running
            if (!this.isProcessing) {
                this.processQueue();
            }
        });
    }


    // Processes the queue with rate limiting

    async processQueue() {
        if (this.queue.length === 0) {
            this.isProcessing = false;
            return;
        }

        this.isProcessing = true;
        const { fn, resolve, reject } = this.queue.shift();

        try {
            // Calculate delay needed to maintain rate limit
            const now = Date.now();
            const timeSinceLastRequest = now - this.lastRequestTime;
            const delay = Math.max(0, this.minDelayMs - timeSinceLastRequest);

            // Wait if necessary
            if (delay > 0) {
                await this.sleep(delay);
            }

            // Execute the function
            this.lastRequestTime = Date.now();
            const result = await fn();
            resolve(result);
        } catch (error) {
            reject(error);
        }

        // Process next item in queue
        this.processQueue();
    }

    // ms to sleep
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }


    //Get current queue length

    getQueueLength() {
        return this.queue.length;
    }
}

module.exports = RateLimiter;
