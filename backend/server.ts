import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import crypto from 'crypto';
import FraudDetectionEngine, {
  Certificate,
  VerificationRecord,
  FraudRiskScore,
} from './fraud-detector.js';

const app: Express = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize fraud detection engine
const fraudDetector = new FraudDetectionEngine();

// In-memory storage for risk scores (in production, use database)
const fraudRiskScores: Map<string, FraudRiskScore> = new Map();

/**
 * Helper function to generate certificate fingerprint
 */
function generateFingerprint(certData: any): string {
  const certString = JSON.stringify(certData);
  return crypto.createHash('sha256').update(certString).digest('hex');
}

/**
 * Endpoint: Analyze a certificate for fraud
 * POST /api/analyze-certificate
 */
app.post('/api/analyze-certificate', (req: Request, res: Response) => {
  try {
    const {
      issuer,
      subject,
      serialNumber,
      notBefore,
      notAfter,
      userId,
      certificateData,
      ipAddress,
      country,
      verificationMethod,
    } = req.body;

    // Validate required fields
    if (!issuer || !subject || !userId) {
      return res.status(400).json({
        error: 'Missing required fields: issuer, subject, userId',
      });
    }

    // Create certificate object
    const certificate: Certificate = {
      id: crypto.randomUUID(),
      issuer,
      subject,
      serialNumber: serialNumber || 'unknown',
      notBefore: new Date(notBefore),
      notAfter: new Date(notAfter),
      fingerprint: generateFingerprint(certificateData || { issuer, subject }),
      uploadTime: new Date(),
      userId,
      data: certificateData || {},
    };

    // Create verification record
    const verification: VerificationRecord = {
      id: crypto.randomUUID(),
      certificateId: certificate.id,
      timestamp: new Date(),
      userId,
      ipAddress: ipAddress || '0.0.0.0',
      country: country || 'US',
      verificationMethod: verificationMethod || 'standard',
    };

    // Compute fraud risk score
    const riskScore = fraudDetector.computeFraudRiskScore(certificate, verification);
    fraudRiskScores.set(certificate.id, riskScore);

    res.json({
      certificateId: certificate.id,
      fingerprint: certificate.fingerprint,
      riskScore,
    });
  } catch (error) {
    console.error('Error analyzing certificate:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Endpoint: Get fraud dashboard data
 * GET /api/dashboard
 */
app.get('/api/dashboard', (req: Request, res: Response) => {
  try {
    const summary = fraudDetector.getDashboardSummary();
    const allCerts = fraudDetector.getAllCertificates();

    // Calculate risk distribution
    const riskDistribution = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    fraudRiskScores.forEach(score => {
      if (score.totalScore >= 80) riskDistribution.critical++;
      else if (score.totalScore >= 60) riskDistribution.high++;
      else if (score.totalScore >= 40) riskDistribution.medium++;
      else riskDistribution.low++;
    });

    res.json({
      summary,
      riskDistribution,
      totalAnalyzed: fraudRiskScores.size,
      recentlyAnalyzed: Array.from(fraudRiskScores.values())
        .sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime())
        .slice(0, 10),
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Endpoint: Get fraud risk score for a specific certificate
 * GET /api/risk-score/:certificateId
 */
app.get('/api/risk-score/:certificateId', (req: Request, res: Response) => {
  try {
    const certificateId = req.params.certificateId as string;
    const riskScore = fraudRiskScores.get(certificateId);

    if (!riskScore) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.json(riskScore);
  } catch (error) {
    console.error('Error fetching risk score:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Endpoint: Get all fraud risk scores with filtering
 * GET /api/risk-scores?minRisk=40&maxRisk=100&limit=50
 */
app.get('/api/risk-scores', (req: Request, res: Response) => {
  try {
    const minRisk = parseInt(req.query.minRisk as string) || 0;
    const maxRisk = parseInt(req.query.maxRisk as string) || 100;
    const limit = parseInt(req.query.limit as string) || 50;

    const scores = Array.from(fraudRiskScores.values())
      .filter(s => s.totalScore >= minRisk && s.totalScore <= maxRisk)
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, limit);

    res.json({
      count: scores.length,
      scores,
    });
  } catch (error) {
    console.error('Error fetching risk scores:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Endpoint: Report fraud activity
 * POST /api/report-fraud
 */
app.post('/api/report-fraud', (req: Request, res: Response) => {
  try {
    const { certificateId, reason, reportedBy } = req.body;

    if (!certificateId || !reason) {
      return res.status(400).json({
        error: 'Missing required fields: certificateId, reason',
      });
    }

    // In production, this would save to database and alert admins
    console.log(`[FRAUD ALERT] Certificate ${certificateId} reported by ${reportedBy}: ${reason}`);

    res.json({
      success: true,
      message: 'Fraud report submitted successfully',
      reportId: crypto.randomUUID(),
    });
  } catch (error) {
    console.error('Error reporting fraud:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Endpoint: Get ML anomaly detection metrics
 * GET /api/ml-metrics
 */
app.get('/api/ml-metrics', (req: Request, res: Response) => {
  try {
    const scores = Array.from(fraudRiskScores.values());
    
    // Calculate statistical metrics for ML insights
    const scoreValues = scores.map(s => s.totalScore);
    const mean = scoreValues.reduce((a, b) => a + b, 0) / (scoreValues.length || 1);
    const variance = scoreValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (scoreValues.length || 1);
    const stdDev = Math.sqrt(variance);

    // Count anomalies (scores beyond 2 standard deviations)
    const anomalies = scoreValues.filter(s => Math.abs(s - mean) > 2 * stdDev).length;

    // Breakdown of detection reasons
    const detectionBreakdown = {
      certificateIssues: scores.filter(s => s.breakdown.suspiciousIssuer > 50).length,
      duplicates: scores.filter(s => s.breakdown.duplicateDetected).length,
      verificationVelocity: scores.filter(s => s.breakdown.unusualVerificationVelocity > 50).length,
      geographicAnomalies: scores.filter(s => s.breakdown.geographicAnomaly > 50).length,
    };

    res.json({
      totalCertificates: scores.length,
      statisticalMetrics: {
        mean: parseFloat(mean.toFixed(2)),
        stdDev: parseFloat(stdDev.toFixed(2)),
        variance: parseFloat(variance.toFixed(2)),
      },
      anomalyCount: anomalies,
      detectionBreakdown,
      percentileRanges: {
        p25: parseFloat(scoreValues.sort((a, b) => a - b)[Math.floor(scoreValues.length * 0.25)]?.toFixed(2) || '0'),
        p50: parseFloat(scoreValues[Math.floor(scoreValues.length * 0.5)]?.toFixed(2) || '0'),
        p75: parseFloat(scoreValues[Math.floor(scoreValues.length * 0.75)]?.toFixed(2) || '0'),
      },
    });
  } catch (error) {
    console.error('Error fetching ML metrics:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.listen(port, () => {
  console.log(`Fraud Detection Backend running on http://localhost:${port}`);
});

export default app;
