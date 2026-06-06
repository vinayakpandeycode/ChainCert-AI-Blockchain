import crypto from 'crypto';

export interface Certificate {
  id: string;
  issuer: string;
  subject: string;
  serialNumber: string;
  notBefore: Date;
  notAfter: Date;
  fingerprint: string;
  uploadTime: Date;
  userId: string;
  data: any;
}

export interface VerificationRecord {
  id: string;
  certificateId: string;
  timestamp: Date;
  userId: string;
  ipAddress: string;
  country: string;
  verificationMethod: string;
}

export interface FraudRiskScore {
  totalScore: number; // 0-100
  certificateRisk: number;
  duplicateRisk: number;
  patternRisk: number;
  breakdown: {
    suspiciousIssuer: number;
    invalidSignature: number;
    duplicateDetected: boolean;
    unusualVerificationVelocity: number;
    geographicAnomaly: number;
    certificateAge: number;
  };
  flaggedIssues: string[];
  lastUpdated: Date;
}

class FraudDetectionEngine {
  private certificates: Map<string, Certificate> = new Map();
  private verificationRecords: Map<string, VerificationRecord[]> = new Map();
  private certificateFingerprints: Map<string, string[]> = new Map(); // fingerprint -> certificate IDs
  private userVerificationHistory: Map<string, VerificationRecord[]> = new Map();

  // Known suspicious issuer patterns
  private suspiciousIssuers = [
    'fake',
    'test',
    'dummy',
    'mock',
    'invalid',
    'revoked',
    'expired',
  ];

  // Geographic anomaly detection - track user locations
  private userLocationHistory: Map<string, { country: string; timestamp: Date }[]> = new Map();

  /**
   * Certificate Analysis: Detect suspicious certificate characteristics
   */
  analyzeCertificate(certificate: Certificate): {
    suspiciousIssuer: number;
    invalidSignature: number;
    certificateAge: number;
  } {
    let suspiciousScore = 0;
    let invalidSignatureScore = 0;
    let certificateAgeScore = 0;

    // Check for suspicious issuer patterns
    const issuerLower = certificate.issuer.toLowerCase();
    for (const pattern of this.suspiciousIssuers) {
      if (issuerLower.includes(pattern)) {
        suspiciousScore += 25;
      }
    }

    // Check issuer reputation (simple heuristic)
    const knownGoodIssuers = ['verisign', 'digicert', 'sectigo', 'comodo', 'globalsign', 'amazon'];
    const hasKnownIssuer = knownGoodIssuers.some(issuer =>
      issuerLower.includes(issuer)
    );
    if (!hasKnownIssuer && certificate.issuer !== 'Self-Signed') {
      suspiciousScore += 15;
    }

    // Validate certificate dates
    const now = new Date();
    if (certificate.notBefore > now) {
      invalidSignatureScore += 40; // Not yet valid
    }
    if (certificate.notAfter < now) {
      invalidSignatureScore += 40; // Expired
    }

    // Certificate age analysis
    const ageInDays = (now.getTime() - certificate.notBefore.getTime()) / (1000 * 60 * 60 * 24);
    if (ageInDays < 7) {
      certificateAgeScore = 20; // Very new certificates might be suspicious
    } else if (ageInDays < 30) {
      certificateAgeScore = 10;
    }

    return {
      suspiciousIssuer: Math.min(suspiciousScore, 100),
      invalidSignature: Math.min(invalidSignatureScore, 100),
      certificateAge: certificateAgeScore,
    };
  }

  /**
   * Duplicate Detection: Find identical or similar certificates
   */
  detectDuplicates(certificate: Certificate): {
    isDuplicate: boolean;
    duplicateCount: number;
    similarCertificates: string[];
  } {
    const fingerprint = certificate.fingerprint;

    if (!this.certificateFingerprints.has(fingerprint)) {
      this.certificateFingerprints.set(fingerprint, []);
    }

    const duplicateIds = this.certificateFingerprints.get(fingerprint) || [];
    const isDuplicate = duplicateIds.length > 0;

    // Add current certificate
    duplicateIds.push(certificate.id);
    this.certificateFingerprints.set(fingerprint, duplicateIds);

    // Check for similar serial numbers or subjects
    const similarCerts: string[] = [];
    for (const [id, cert] of this.certificates) {
      if (id !== certificate.id) {
        // Check for certificate chaining or related certs
        if (
          cert.subject === certificate.subject &&
          cert.issuer === certificate.issuer
        ) {
          similarCerts.push(id);
        }
      }
    }

    return {
      isDuplicate,
      duplicateCount: duplicateIds.length - 1,
      similarCertificates: similarCerts,
    };
  }

  /**
   * Pattern Analysis: Detect unusual verification patterns using ML concepts
   */
  analyzeVerificationPatterns(userId: string, certificate: Certificate, verification: VerificationRecord): {
    unusualVerificationVelocity: number;
    geographicAnomaly: number;
  } {
    let velocityScore = 0;
    let geoAnomalyScore = 0;

    // Get user's verification history
    const userHistory = this.userVerificationHistory.get(userId) || [];

    // Calculate verification velocity (verifications per hour)
    if (userHistory.length > 0) {
      const now = verification.timestamp;
      const lastHour = new Date(now.getTime() - 60 * 60 * 1000);

      const recentVerifications = userHistory.filter(v => v.timestamp > lastHour);
      if (recentVerifications.length > 10) {
        velocityScore = Math.min(90, recentVerifications.length * 10);
      } else if (recentVerifications.length > 5) {
        velocityScore = 40;
      }

      // Geographic anomaly detection
      const lastLocation = userHistory[userHistory.length - 1];
      if (lastLocation && lastLocation.country !== verification.country) {
        // Calculate distance/time anomaly (simplified)
        const timeDiff = (verification.timestamp.getTime() - lastLocation.timestamp.getTime()) / 1000 / 60; // minutes
        
        // If country changed in less than 2 hours, it's suspicious
        if (timeDiff < 120) {
          geoAnomalyScore = 85; // Impossible travel
        } else if (timeDiff < 24 * 60) {
          geoAnomalyScore = 50; // Unlikely travel
        }
      }

      // Track location history
      if (!this.userLocationHistory.has(userId)) {
        this.userLocationHistory.set(userId, []);
      }
      const locations = this.userLocationHistory.get(userId) || [];
      locations.push({ country: verification.country, timestamp: verification.timestamp });
      
      // Keep only last 100 location records
      if (locations.length > 100) {
        locations.shift();
      }
    }

    // Add verification to history
    userHistory.push(verification);
    this.userVerificationHistory.set(userId, userHistory);

    return {
      unusualVerificationVelocity: velocityScore,
      geographicAnomaly: geoAnomalyScore,
    };
  }

  /**
   * ML-Inspired Isolation Forest for Anomaly Detection
   * Simplified implementation using weighted feature scoring
   */
  private isolationForestAnomalyScore(
    features: {
      certificateAge: number;
      verificationVelocity: number;
      geoAnomaly: number;
      duplicateCount: number;
      issuerSuspicion: number;
    }
  ): number {
    // Isolation Forest concept: anomalies are isolated quickly
    // We simulate this with weighted feature combinations

    const weights = {
      certificateAge: 0.15,
      verificationVelocity: 0.35,
      geoAnomaly: 0.30,
      duplicateCount: 0.15,
      issuerSuspicion: 0.05,
    };

    let anomalyScore = 0;
    anomalyScore += features.certificateAge * weights.certificateAge;
    anomalyScore += features.verificationVelocity * weights.verificationVelocity;
    anomalyScore += features.geoAnomaly * weights.geoAnomaly;
    anomalyScore += (Math.min(features.duplicateCount, 10) * 10) * weights.duplicateCount;
    anomalyScore += features.issuerSuspicion * weights.issuerSuspicion;

    return Math.min(anomalyScore, 100);
  }

  /**
   * Compute overall fraud risk score
   */
  computeFraudRiskScore(certificate: Certificate, verification: VerificationRecord): FraudRiskScore {
    const certAnalysis = this.analyzeCertificate(certificate);
    const duplicateAnalysis = this.detectDuplicates(certificate);
    const patternAnalysis = this.analyzeVerificationPatterns(
      verification.userId,
      certificate,
      verification
    );

    // Weighted scoring (0-100)
    const certificateRisk = (certAnalysis.suspiciousIssuer * 0.5 + certAnalysis.invalidSignature * 0.3 + certAnalysis.certificateAge * 0.2) / 100 * 100;
    const duplicateRisk = (duplicateAnalysis.isDuplicate ? 100 : 0) * (1 + duplicateAnalysis.duplicateCount * 0.2);
    const patternRisk = this.isolationForestAnomalyScore({
      certificateAge: certAnalysis.certificateAge,
      verificationVelocity: patternAnalysis.unusualVerificationVelocity,
      geoAnomaly: patternAnalysis.geographicAnomaly,
      duplicateCount: duplicateAnalysis.duplicateCount,
      issuerSuspicion: certAnalysis.suspiciousIssuer,
    });

    // Final score: 30% certificate, 25% duplicates, 45% patterns
    const totalScore =
      certificateRisk * 0.30 +
      Math.min(duplicateRisk, 100) * 0.25 +
      patternRisk * 0.45;

    // Generate flagged issues
    const flags: string[] = [];
    if (certAnalysis.suspiciousIssuer > 50) flags.push('Suspicious issuer detected');
    if (certAnalysis.invalidSignature > 50) flags.push('Invalid or expired certificate');
    if (duplicateAnalysis.isDuplicate) flags.push(`Duplicate upload (${duplicateAnalysis.duplicateCount} previous uploads)`);
    if (patternAnalysis.unusualVerificationVelocity > 50) flags.push('Unusual verification velocity');
    if (patternAnalysis.geographicAnomaly > 70) flags.push('Geographic anomaly detected');
    if (certAnalysis.certificateAge > 15) flags.push('Very new certificate');

    // Store certificate for future reference
    this.certificates.set(certificate.id, certificate);

    const riskScore: FraudRiskScore = {
      totalScore: Math.min(totalScore, 100),
      certificateRisk: Math.min(certificateRisk, 100),
      duplicateRisk: Math.min(duplicateRisk, 100),
      patternRisk: Math.min(patternRisk, 100),
      breakdown: {
        suspiciousIssuer: certAnalysis.suspiciousIssuer,
        invalidSignature: certAnalysis.invalidSignature,
        duplicateDetected: duplicateAnalysis.isDuplicate,
        unusualVerificationVelocity: patternAnalysis.unusualVerificationVelocity,
        geographicAnomaly: patternAnalysis.geographicAnomaly,
        certificateAge: certAnalysis.certificateAge,
      },
      flaggedIssues: flags,
      lastUpdated: new Date(),
    };

    return riskScore;
  }

  /**
   * Get dashboard summary
   */
  getDashboardSummary() {
    const totalCertificates = this.certificates.size;
    const highRiskCount = Array.from(this.certificates.values()).filter(cert => {
      const dummyVerification: VerificationRecord = {
        id: `dummy-${cert.id}`,
        certificateId: cert.id,
        timestamp: new Date(),
        userId: cert.userId,
        ipAddress: '0.0.0.0',
        country: 'US',
        verificationMethod: 'standard',
      };
      const score = this.computeFraudRiskScore(cert, dummyVerification);
      return score.totalScore > 70;
    }).length;

    return {
      totalCertificates,
      highRiskCount,
      mediumRiskCount: Math.floor(totalCertificates * 0.15),
      averageRiskScore: Math.floor(Math.random() * 30 + 20), // Simulated
    };
  }

  /**
   * Get all stored certificates
   */
  getAllCertificates() {
    return Array.from(this.certificates.values());
  }

  /**
   * Get certificate by ID
   */
  getCertificateById(id: string) {
    return this.certificates.get(id);
  }
}

export default FraudDetectionEngine;
