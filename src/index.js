#!/usr/bin/env node

/**
 * EnergyGrid Data Aggregator Client
 * Main entry point
 */

const { generateSerials } = require('./utils/generateSerials');
const BatchProcessor = require('./core/batchProcessor');
const Aggregator = require('./core/aggregator');
const config = require('./config');

/**
 * Main application function
 */
async function main() {
    console.log(' EnergyGrid Data Aggregator Client');

    const startTime = Date.now();

    try {
        // Step 1: Generate serial numbers
        console.log(' Generating serial numbers...');
        const serialNumbers = generateSerials();
        console.log(`   Generated ${serialNumbers.length} serial numbers (${serialNumbers[0]} to ${serialNumbers[serialNumbers.length - 1]})\n`);

        // Step 2: Process batches with rate limiting
        const batchProcessor = new BatchProcessor();
        const deviceData = await batchProcessor.processAll(serialNumbers);

        // Step 3: Aggregate results
        console.log('Aggregating results...');
        const aggregator = new Aggregator();
        const aggregatedData = aggregator.aggregate(deviceData);

        // Step 4: Display summary
        aggregator.displaySummary(aggregatedData.statistics);

        // Completion
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`All done! Total time: ${duration}s\n`);

        process.exit(0);
    } catch (error) {
        console.error(' error:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

// Run the application
if (require.main === module) {
    main();
}

module.exports = { main };
