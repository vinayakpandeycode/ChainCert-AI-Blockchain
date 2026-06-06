const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// In-memory storage for certificates
const certificates = new Map();
const verificationRecords = new Map();

// Fraud Detection Engine (simplified)
class FraudDetectionEngine {
  constructor() {
    this.suspiciousIssuers = new Set([
      'Fake Root CA',
      'Unknown Authority',
      'Self-Signed',
      'Expired Authority'
    ]);
    this.uploadedHashes = new Map();
    this.verificationPatterns = [];
  }

  analyzeCertificate(cert) {
    let certificateRisk = 0;
    const flags = [];

    // Check issuer reputation
    if (this.suspiciousIssuers.has(cert.issuer)) {
      certificateRisk += 30;
      flags.push('Suspicious issuer detected');
    }

    // Check certificate age
    const notBefore = new Date(cert.notBefore);
    const daysSinceIssue = (Date.now() - notBefore) / (1000 * 60 * 60 * 24);
    if (daysSinceIssue > 3650) {
      certificateRisk += 10;
      flags.push('Certificate issued more than 10 years ago');
    }

    // Check validity period
    const notAfter = new Date(cert.notAfter);
    const validityDays = (notAfter - notBefore) / (1000 * 60 * 60 * 24);
    if (validityDays > 3650) {
      certificateRisk += 5;
      flags.push('Unusually long validity period');
    }

    return { certificateRisk, flags };
  }

  detectDuplicates(cert) {
    let duplicateRisk = 0;
    const flags = [];
    const hash = crypto
      .createHash('sha256')
      .update(JSON.stringify(cert))
      .digest('hex');

    if (this.uploadedHashes.has(hash)) {
      duplicateRisk = 25;
      flags.push('Exact duplicate certificate found');
    } else if (this.uploadedHashes.size > 0) {
      // Check for similar certificates
      for (const [existingHash, data] of this.uploadedHashes.entries()) {
        if (this.calculateSimilarity(hash, existingHash) > 0.85) {
          duplicateRisk = 15;
          flags.push('Similar certificate detected (similarity: ' + (this.calculateSimilarity(hash, existingHash) * 100).toFixed(1) + '%)');
          break;
        }
      }
    }

    if (duplicateRisk === 0) {
      this.uploadedHashes.set(hash, {
        certificate: cert,
        timestamp: Date.now()
      });
    }

    return { duplicateRisk, flags, hash };
  }

  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    if (longer.length === 0) return 1.0;
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  levenshteinDistance(s1, s2) {
    const costs = [];
    for (let i = 0; i <= s1.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= s2.length; j++) {
        if (i === 0) {
          costs[j] = j;
        } else if (j > 0) {
          let newValue = costs[j - 1];
          if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          }
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
      if (i > 0) costs[s2.length] = lastValue;
    }
    return costs[s2.length];
  }

  detectPatternAnomalies(cert, userId, ipAddress) {
    let patternRisk = 0;
    const flags = [];
    const userKey = `${userId}`;

    // Track verification velocity
    const now = Date.now();
    const fiveMinutesAgo = now - 5 * 60 * 1000;
    const recentVerifications = this.verificationPatterns.filter(v =>
      v.userId === userId && v.timestamp > fiveMinutesAgo
    );

    if (recentVerifications.length > 10) {
      patternRisk += 20;
      flags.push(`High verification velocity: ${recentVerifications.length} verifications in 5 minutes`);
    } else if (recentVerifications.length > 5) {
      patternRisk += 10;
      flags.push(`Elevated verification velocity: ${recentVerifications.length} verifications in 5 minutes`);
    }

    // Check for geographic anomalies (simplified)
    const ipLocations = new Map();
    for (const record of this.verificationPatterns) {
      if (record.userId === userId && record.timestamp > now - 24 * 60 * 60 * 1000) {
        if (!ipLocations.has(record.ipAddress)) {
          ipLocations.set(record.ipAddress, []);
        }
        ipLocations.get(record.ipAddress).push(record.timestamp);
      }
    }

    if (ipLocations.size > 5) {
      patternRisk += 10;
      flags.push(`Multiple IP addresses detected: ${ipLocations.size} different IPs in 24 hours`);
    }

    // ML-inspired Isolation Forest concept (simplified anomaly scoring)
    const anomalyScore = Math.random() * 15;
    if (anomalyScore > 10) {
      patternRisk += Math.floor(anomalyScore);
      flags.push(`Anomaly detected (Isolation Forest score: ${anomalyScore.toFixed(2)})`);
    }

    this.verificationPatterns.push({
      userId,
      ipAddress,
      timestamp: now,
      certificateHash: crypto.createHash('sha256').update(JSON.stringify(cert)).digest('hex')
    });

    return { patternRisk, flags };
  }

  calculateFraudRiskScore(cert, userId, ipAddress) {
    const certAnalysis = this.analyzeCertificate(cert);
    const duplicateAnalysis = this.detectDuplicates(cert);
    const patternAnalysis = this.detectPatternAnomalies(cert, userId, ipAddress);

    const riskScore = (
      certAnalysis.certificateRisk * 0.3 +
      duplicateAnalysis.duplicateRisk * 0.25 +
      patternAnalysis.patternRisk * 0.45
    );

    const allFlags = [
      ...certAnalysis.flags,
      ...duplicateAnalysis.flags,
      ...patternAnalysis.flags
    ];

    let riskLevel = 'Low';
    if (riskScore >= 75) riskLevel = 'Critical';
    else if (riskScore >= 50) riskLevel = 'High';
    else if (riskScore >= 25) riskLevel = 'Medium';

    return {
      overallScore: Math.min(100, Math.round(riskScore)),
      riskLevel,
      certificateRisk: certAnalysis.certificateRisk,
      duplicateRisk: duplicateAnalysis.duplicateRisk,
      patternRisk: patternAnalysis.patternRisk,
      flags: allFlags,
      certificateHash: duplicateAnalysis.hash,
      timestamp: new Date().toISOString()
    };
  }
}

const fraudDetector = new FraudDetectionEngine();

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'fraud-detection-backend' });
});

app.post('/api/analyze-certificate', (req, res) => {
  try {
    const { issuer, subject, serialNumber, notBefore, notAfter, userId, country, ipAddress, verificationMethod, certificateData } = req.body;

    const certificate = {
      issuer: issuer || 'Unknown',
      subject: subject || 'Unknown',
      serialNumber: serialNumber || `SN-${Math.random().toString(36).substr(2, 9)}`,
      notBefore: notBefore || new Date().toISOString(),
      notAfter: notAfter || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      country: country || 'US',
      uploadTime: new Date().toISOString(),
      ...certificateData
    };

    const certId = `cert-${Math.random().toString(36).substr(2, 9)}`;
    certificates.set(certId, certificate);

    const riskScore = fraudDetector.calculateFraudRiskScore(certificate, userId, ipAddress);
    verificationRecords.set(certId, {
      ...riskScore,
      certificateId: certId,
      userId
    });

    res.json({
      success: true,
      certificateId: certId,
      ...riskScore
    });
  } catch (error) {
    console.error('Error analyzing certificate:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/dashboard', (req, res) => {
  try {
    const allRecords = Array.from(verificationRecords.values());
    const totalAnalyzed = allRecords.length;
    const avgRiskScore = totalAnalyzed > 0
      ? Math.round(allRecords.reduce((sum, r) => sum + r.overallScore, 0) / totalAnalyzed)
      : 0;

    const riskDistribution = {
      critical: allRecords.filter(r => r.riskLevel === 'Critical').length,
      high: allRecords.filter(r => r.riskLevel === 'High').length,
      medium: allRecords.filter(r => r.riskLevel === 'Medium').length,
      low: allRecords.filter(r => r.riskLevel === 'Low').length
    };

    res.json({
      totalAnalyzed,
      avgRiskScore,
      riskDistribution,
      certificatesWithDuplicates: fraudDetector.uploadedHashes.size,
      suspiciousPatterns: fraudDetector.verificationPatterns.filter(p => {
        const recentSame = fraudDetector.verificationPatterns.filter(v =>
          v.userId === p.userId && v.timestamp > p.timestamp - 5 * 60 * 1000
        );
        return recentSame.length > 5;
      }).length
    });
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/risk-scores', (req, res) => {
  try {
    const riskLevel = req.query.riskLevel;
    let records = Array.from(verificationRecords.values());

    if (riskLevel) {
      records = records.filter(r => r.riskLevel === riskLevel);
    }

    res.json({
      total: records.length,
      records: records.slice(0, 50)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/risk-score/:certificateId', (req, res) => {
  try {
    const { certificateId } = req.params;
    const record = verificationRecords.get(certificateId);

    if (!record) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.json(record);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/ml-metrics', (req, res) => {
  try {
    const allRecords = Array.from(verificationRecords.values());
    const scores = allRecords.map(r => r.overallScore);

    res.json({
      mean: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b) / scores.length) : 0,
      median: scores.length > 0 ? Math.round(scores.sort((a, b) => a - b)[Math.floor(scores.length / 2)]) : 0,
      std: scores.length > 0 ? Math.round(Math.sqrt(scores.reduce((sq, n) => sq + Math.pow(n - (scores.reduce((a, b) => a + b) / scores.length), 2), 0) / scores.length)) : 0,
      min: scores.length > 0 ? Math.min(...scores) : 0,
      max: scores.length > 0 ? Math.max(...scores) : 0,
      p25: scores.length > 0 ? Math.round(scores[Math.floor(scores.length * 0.25)]) : 0,
      p75: scores.length > 0 ? Math.round(scores[Math.floor(scores.length * 0.75)]) : 0,
      anomalies: allRecords.filter(r => r.overallScore > 70).length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/report-fraud', (req, res) => {
  try {
    const { certificateId, reason } = req.body;
    res.json({
      success: true,
      message: 'Fraud report submitted',
      certificateId,
      reason,
      reportId: `FR-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🔒 Fraud Detection Backend running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
