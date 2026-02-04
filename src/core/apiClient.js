
// API Client for EnergyGrid API
//Handles HTTP requests with retry logic and security headers


const http = require('http');
const config = require('../config');
const { generateSecurityHeaders } = require('../utils/signRequest');

class ApiClient {
    constructor() {
        this.baseUrl = config.api.baseUrl;
        this.endpoint = config.api.endpoint;
        this.retryConfig = config.retry;
    }

    // serialNumbers - Array of serial numbers to query
    // returns API response data
    async queryDevices(serialNumbers) {
        let lastError;

        for (let attempt = 1; attempt <= this.retryConfig.maxAttempts; attempt++) {
            try {
                const result = await this.makeRequest(serialNumbers);
                return result;
            } catch (error) {
                lastError = error;

                // Don't retry on validation errors (400, 401)
                // if rate;limiter is not the isssue
                if (error.statusCode === 400 || error.statusCode === 401) {
                    throw error;
                }

                // Retry on 429 or network errors
                if (attempt < this.retryConfig.maxAttempts) {
                    const delay = this.calculateBackoff(attempt);
                    console.log(` Attempt ${attempt} failed: ${error.message}. Retrying in ${delay}mili seconds`);
                    await this.sleep(delay);
                }
            }
        }

        throw new Error(`Failed after ${this.retryConfig.maxAttempts} attempts: ${lastError.message}`);
    }

    // serialNumbers - Array of serial numbers
    // returns Parsed response data
    makeRequest(serialNumbers) {
        return new Promise((resolve, reject) => {
            const securityHeaders = generateSecurityHeaders(this.endpoint);
            const postData = JSON.stringify({ sn_list: serialNumbers });

            const options = {
                hostname: 'localhost',
                port: 3000,
                path: this.endpoint,
                method: 'POST',
                // all  the headers for validating request
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(postData),
                    'timestamp': securityHeaders.timestamp,
                    'signature': securityHeaders.signature,
                },
            };

            const req = http.request(options, (res) => {
                let data = '';

                res.on('data', (chunk) => {
                    data += chunk;
                });

                res.on('end', () => {
                    try {
                        const parsed = JSON.parse(data);

                        if (res.statusCode === 200) {
                            resolve(parsed);
                        } else {
                            const error = new Error(parsed.error || `HTTP ${res.statusCode}`);
                            error.statusCode = res.statusCode;
                            error.response = parsed;
                            reject(error);
                        }
                    } catch (parseError) {
                        reject(new Error(`Failed to parse response: ${parseError.message}`));
                    }
                });
            });

            req.on('error', (error) => {
                reject(new Error(`Network error: ${error.message}`));
            });

            req.write(postData);
            req.end();
        });
    }

    // attempt - no of tries
    //return delay in ms
    calculateBackoff(attempt) {
        const delay = this.retryConfig.initialDelayMs * Math.pow(this.retryConfig.backoffMultiplier, attempt - 1);
        return Math.min(delay, this.retryConfig.maxDelayMs);
    }

    // ms for sleep
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = ApiClient;
