// Data Aggregator - Aggregates and formats device data


const fs = require('fs');
const path = require('path');
const config = require('../config');

class Aggregator {
    // Aggregate device data and generate statistics
    // deviceData - Array of device objects
    // returns Aggregated data with statistics
    aggregate(deviceData) {
        const aggregated = {
            metadata: {
                totalDevices: deviceData.length,
                timestamp: new Date().toISOString(),
                generatedBy: 'EnergyGrid Data Aggregator Client',
            },
            statistics: this.calculateStatistics(deviceData),
            devices: deviceData,
        };

        return aggregated;
    }

    // Calculate statistics from device data
    // deviceData - Array of device objects
    // returns Statistics object
    calculateStatistics(deviceData) {
        const stats = {
            total: deviceData.length,
            online: 0,
            offline: 0,
            totalPowerKW: 0,
            averagePowerKW: 0,
        };

        deviceData.forEach(device => {
            if (device.status === 'Online') {
                stats.online++;
            } else if (device.status === 'Offline') {
                stats.offline++;
            }

            // Parse power value 
            const powerValue = parseFloat(device.power);
            if (!isNaN(powerValue)) {
                stats.totalPowerKW += powerValue;
            }
        });

        stats.averagePowerKW = stats.total > 0
            ? (stats.totalPowerKW / stats.total).toFixed(2)
            : 0;
        stats.totalPowerKW = stats.totalPowerKW.toFixed(2);

        return stats;
    }

    // Save aggregated data to file
    // data - Aggregated data object
    // filename - Output filename
    saveToFile(data, filename = config.output.filename) {
        const outputPath = path.join(process.cwd(), filename);
        const jsonString = config.output.prettyPrint
            ? JSON.stringify(data, null, 2)
            : JSON.stringify(data);

        fs.writeFileSync(outputPath, jsonString, 'utf8');
        console.log(`💾 Data saved to: ${outputPath}`);
    }

    // Display summary statistics
    // stats - Statistics object
    displaySummary(stats) {
        console.log('Summary Statistics:');
        console.log(`   Total Devices:    ${stats.total}`);
        console.log(`   Online:           ${stats.online}`);
        console.log(`   Offline:          ${stats.offline}`);
        console.log(`   Total Power:      ${stats.totalPowerKW} kW`);
        console.log(`   Average Power:    ${stats.averagePowerKW} kW`);
    }
}

module.exports = Aggregator;
