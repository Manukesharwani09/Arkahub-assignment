# EnergyGrid Data Aggregator Client

A Node.js client that fetches telemetry data from 500 solar inverters while handling strict API rate limits and security requirements.

## Features

- Generates 500 device serial numbers (SN-000 to SN-499)
- Batches requests to handle 10 devices at a time
- Respects 1 request per second rate limit
- Implements MD5 signature authentication
- Handles errors with automatic retries
- Aggregates all data into a single JSON file
- Built with zero external dependencies

## Prerequisites

- Node.js v14 or higher
- The mock API server running on port 3000

## Installation

```bash
cd "Arkahub_Software Engineering Internship_Assignment"
```
## Usage

**Step 1:** Start the mock server in one terminal

```bash
node server.js
```

**Step 2:** Run the client in another terminal

```bash
node src/index.js
```

The client will process all 500 devices and save the results to `output.json`.

## How It Works

### Serial Number Generation
Creates 500 serial numbers with zero-padding: `SN-000`, `SN-001`, ... `SN-499`

### Batching
Splits the 500 devices into 50 batches of 10 devices each, since the API only accepts 10 devices per request.

### Rate Limiting
Uses a queue-based approach to ensure exactly 1 request per second. Each request waits for the previous one to complete before starting.

### Security
Every request includes two headers:
- `timestamp`: Current time in milliseconds
- `signature`: MD5 hash of `URL + Token + timestamp`

This ensures requests are authenticated and haven't been tampered with.

### Error Handling
If a request fails (like getting a 429 rate limit error), the client automatically retries with exponential backoff:
- 1st retry: wait 1 second
- 2nd retry: wait 2 seconds
- 3rd retry: wait 3 seconds
- And so on, up to 5 attempts

## Project Structure

```
src/
├── config.js            
├── index.js               
├── utils/
│   ├── generateSerials.js # Creates serial numbers
│   └── signRequest.js     # Generates MD5 signatures
└── core/
    ├── rateLimiter.js     # Handles rate limiting
    ├── apiClient.js       # Makes HTTP requests
    ├── batchProcessor.js  # Manages batching logic
    └── aggregator.js      # Combines and saves results
```

## Design Decisions

**Why queue-based rate limiting?**
It's the simplest way to guarantee exactly 1 second between requests. Other approaches like token buckets are more complex and weren't needed here.

## Configuration


```javascript
{
  api: {
    baseUrl: 'http://localhost:3000',
    endpoint: '/device/real/query',
    token: 'interview_token_123',
  },
  rateLimit: {
    minDelayMs: 1000,  // 1 request per second
  },
  batch: {
    size: 10,  // Max devices per request
  },
  retry: {
    maxAttempts: 5,
    initialDelayMs: 1000,
  }
}
```
