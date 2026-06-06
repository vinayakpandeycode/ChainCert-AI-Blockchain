# AI Fraud Detection Engine for ChainCert AI

A comprehensive machine learning-powered fraud detection system for identifying suspicious certificates, duplicate uploads, and unusual verification patterns.

## Overview

This system provides real-time certificate fraud detection using:

1. **Certificate Analysis** - Detects suspicious issuers, invalid signatures, and forged certificates
2. **Duplicate Detection** - SHA-256 fingerprinting to identify identical certificate uploads
3. **Pattern Analysis** - ML-based anomaly detection for unusual verification behavior
4. **Risk Scoring** - Combined 0-100 score with weighted component breakdown (Certificate 30%, Duplicates 25%, Patterns 45%)

## Architecture

### Backend (Express + Node.js)
- **Port**: 3001
- **Language**: TypeScript
- **Framework**: Express.js
- **Components**:
  - `backend/fraud-detector.ts` - Core ML fraud detection engine
  - `backend/server.ts` - Express API server

### Frontend (Next.js 16)
- **Port**: 3000
- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS with dark theme
- **Components**:
  - Dashboard Overview with KPI cards and charts
  - Risk Score Grid with detailed breakdowns
  - Certificate Upload Analyzer
  - ML Anomaly Metrics and Analytics

## Installation & Setup

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)

### Step 1: Install Dependencies

```bash
cd /vercel/share/v0-project
pnpm install
```

### Step 2: Start Backend Server

In a new terminal:

```bash
cd /vercel/share/v0-project/backend
pnpm dev
```

The backend will start on `http://localhost:3001`

### Step 3: Start Frontend Dev Server

In another terminal:

```bash
cd /vercel/share/v0-project
pnpm dev
```

The frontend will start on `http://localhost:3000`

### Step 4: Access the Application

- **Landing Page**: http://localhost:3000
- **Dashboard**: http://localhost:3000/fraud-dashboard

## API Endpoints

### POST `/api/analyze-certificate`
Analyze a certificate for fraud

**Request Body:**
```json
{
  "issuer": "DigiCert Inc",
  "subject": "example.com",
  "serialNumber": "123ABC456DEF",
  "notBefore": "2024-01-01T00:00:00Z",
  "notAfter": "2025-01-01T00:00:00Z",
  "userId": "user-123",
  "country": "US",
  "ipAddress": "192.168.1.1",
  "verificationMethod": "upload",
  "certificateData": { /* certificate details */ }
}
```

**Response:**
```json
{
  "certificateId": "uuid",
  "fingerprint": "sha256-hash",
  "riskScore": {
    "totalScore": 35,
    "certificateRisk": 20,
    "duplicateRisk": 15,
    "patternRisk": 40,
    "breakdown": { /* detailed metrics */ },
    "flaggedIssues": []
  }
}
```

### GET `/api/dashboard`
Get fraud dashboard summary data

**Response:**
```json
{
  "summary": {
    "totalCertificates": 256,
    "highRiskCount": 12,
    "mediumRiskCount": 38,
    "averageRiskScore": 32
  },
  "riskDistribution": { /* distribution data */ },
  "totalAnalyzed": 256,
  "recentlyAnalyzed": [ /* recent scores */ ]
}
```

### GET `/api/risk-scores?minRisk=40&maxRisk=100&limit=50`
Get filtered risk scores

### GET `/api/ml-metrics`
Get ML-based anomaly detection metrics

### POST `/api/report-fraud`
Report fraudulent certificate

## ML Algorithms Used

### 1. Isolation Forest (Pattern Anomaly Detection)
- Weighted feature scoring for anomaly isolation
- Features: Certificate age, verification velocity, geographic anomaly, duplicate count, issuer suspicion
- Weights: Velocity (35%), Geographic (30%), Certificate Age (15%), Duplicates (15%), Issuer (5%)

### 2. Statistical Analysis
- Mean and standard deviation of risk scores
- Percentile-based distribution (P25, P50, P75)
- Z-score based anomaly detection (>2σ from mean)

### 3. Behavioral Pattern Detection
- Verification velocity analysis (verifications per hour)
- Geographic anomaly detection (impossible travel detection)
- Temporal pattern analysis

### 4. Fingerprint-Based Duplicate Detection
- SHA-256 hashing of certificate data
- Exact match detection
- Similar certificate identification

## Risk Scoring Model

### Component Weights
- **Certificate Risk (30%)**
  - Suspicious issuer patterns (0-100)
  - Invalid signature/dates (0-100)
  - Certificate age analysis (0-50)

- **Duplicate Risk (25%)**
  - Exact fingerprint match (0-100)
  - Similar certificate detection (0-50)
  - Previous upload count (multiplier: 0-200%)

- **Pattern Risk (45%)**
  - Verification velocity anomaly (0-100)
  - Geographic anomaly (0-100)
  - Behavioral pattern deviation (0-100)

### Risk Levels
- **Critical**: 80-100 (Immediate action required)
- **High**: 60-79 (Review recommended)
- **Medium**: 40-59 (Monitor closely)
- **Low**: 0-39 (Generally safe)

## Dashboard Features

### Overview Tab
- KPI cards (Total, Critical, High, Average Score)
- Risk distribution pie chart
- Risk categories bar chart
- Fraud detection summary table

### Upload & Analyze Tab
- Certificate file upload
- Manual certificate details entry
- Real-time risk scoring
- Detailed issue flagging

### Risk Scores Tab
- Grid of risk score cards
- Filterable by risk level
- Detailed breakdown per certificate
- Flagged issues display

### ML Analytics Tab
- Statistical metrics (mean, std dev, variance)
- Detected anomalies count
- Detection breakdown (issues, duplicates, velocity, geography)
- Risk score distribution chart
- Anomaly timeline

## Configuration

Create a `.env.local` file in the project root:

```env
BACKEND_PORT=3001
NODE_ENV=development
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

## Development

### Adding New Detection Rules

Edit `backend/fraud-detector.ts`:

```typescript
// Add to suspiciousIssuers array
private suspiciousIssuers = [
  'fake',
  'test',
  'your-new-pattern',
  // ...
];

// Modify scoring in analyzeCertificate()
// Add custom logic for new detection patterns
```

### Modifying Risk Weights

In `backend/fraud-detector.ts`, update the weights in `isolationForestAnomalyScore()`:

```typescript
const weights = {
  certificateAge: 0.15,      // Adjust weights
  verificationVelocity: 0.35,
  geoAnomaly: 0.30,
  duplicateCount: 0.15,
  issuerSuspicion: 0.05,
};
```

### Adding UI Components

Create new components in `components/`:

```typescript
// components/my-component.tsx
'use client';

export function MyComponent() {
  // Use React hooks and API calls
  return <div>My Component</div>;
}
```

## Performance Optimization

- In-memory storage (replace with database in production)
- Caching with 5-minute TTL recommended
- Batch processing for high volume
- Consider Redis for distributed systems

## Security Considerations

- Validate all certificate data on backend
- Implement rate limiting on API endpoints
- Add authentication/authorization
- Use HTTPS in production
- Sanitize user inputs
- Log all fraud reports for audit trail

## Future Enhancements

1. **Database Integration**
   - PostgreSQL/MongoDB for persistent storage
   - Historical trend analysis

2. **Advanced ML Models**
   - Deep Learning for pattern recognition
   - Neural networks for complex relationships
   - Real ML model training pipeline

3. **Real-time Monitoring**
   - WebSocket updates
   - Alert system
   - Slack/Email notifications

4. **Integration**
   - Certificate Authority APIs
   - OCSP responder integration
   - CRL checking

## Troubleshooting

### Backend won't start
- Check port 3001 is available
- Run `pnpm install` in backend directory
- Check Node.js version (require 18+)

### Frontend can't connect to backend
- Verify backend is running on 3001
- Check CORS settings in server.ts
- Verify `NEXT_PUBLIC_BACKEND_URL` is correct

### No data in dashboard
- Backend needs to be running
- Submit a certificate first via Upload tab
- Check browser console for errors

## License

MIT

## Support

For issues or questions, refer to the fraud detection documentation or check the implementation files in `backend/` and `components/`.
