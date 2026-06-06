'use client';

import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';

interface RiskScoreDetail {
  certificateId: string;
  totalScore: number;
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

export function RiskScoreCard({ score }: { score: RiskScoreDetail }) {
  const getRiskLevel = (score: number) => {
    if (score >= 80) return { level: 'Critical', color: 'text-destructive', bgColor: 'bg-red-900/20' };
    if (score >= 60) return { level: 'High', color: 'text-orange-500', bgColor: 'bg-orange-900/20' };
    if (score >= 40) return { level: 'Medium', color: 'text-yellow-500', bgColor: 'bg-yellow-900/20' };
    return { level: 'Low', color: 'text-green-500', bgColor: 'bg-green-900/20' };
  };

  const riskLevel = getRiskLevel(score.totalScore);

  return (
    <div className={`border border-border rounded-lg p-6 ${riskLevel.bgColor}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Certificate Risk Score</p>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-bold ${riskLevel.color}`}>
              {score.totalScore.toFixed(0)}
            </span>
            <span className={`text-sm font-semibold ${riskLevel.color}`}>
              {riskLevel.level}
            </span>
          </div>
        </div>
        {score.totalScore >= 60 ? (
          <AlertCircle className={`w-8 h-8 ${riskLevel.color}`} />
        ) : (
          <CheckCircle className="w-8 h-8 text-green-500" />
        )}
      </div>

      {/* Risk Components Breakdown */}
      <div className="space-y-3 mb-4">
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-card-foreground">Certificate Risk</span>
            <span className="text-sm font-semibold text-primary">
              {score.certificateRisk.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-background rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all"
              style={{ width: `${score.certificateRisk}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-card-foreground">Duplicate Risk</span>
            <span className="text-sm font-semibold text-orange-500">
              {score.duplicateRisk.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-background rounded-full h-2">
            <div
              className="bg-orange-500 h-2 rounded-full transition-all"
              style={{ width: `${score.duplicateRisk}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-card-foreground">Pattern Risk</span>
            <span className="text-sm font-semibold text-yellow-500">
              {score.patternRisk.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-background rounded-full h-2">
            <div
              className="bg-yellow-500 h-2 rounded-full transition-all"
              style={{ width: `${score.patternRisk}%` }}
            />
          </div>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="space-y-2 text-sm mb-4">
        <div className="flex justify-between text-muted-foreground">
          <span>Suspicious Issuer:</span>
          <span className="text-card-foreground font-medium">
            {score.breakdown.suspiciousIssuer.toFixed(0)}
          </span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Invalid Signature:</span>
          <span className="text-card-foreground font-medium">
            {score.breakdown.invalidSignature.toFixed(0)}
          </span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Verification Velocity:</span>
          <span className="text-card-foreground font-medium">
            {score.breakdown.unusualVerificationVelocity.toFixed(0)}
          </span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Geographic Anomaly:</span>
          <span className="text-card-foreground font-medium">
            {score.breakdown.geographicAnomaly.toFixed(0)}
          </span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Certificate Age:</span>
          <span className="text-card-foreground font-medium">
            {score.breakdown.certificateAge.toFixed(0)}
          </span>
        </div>
      </div>

      {/* Flagged Issues */}
      {score.flaggedIssues.length > 0 && (
        <div className="bg-background/50 rounded p-3 border border-border">
          <p className="text-xs font-semibold text-card-foreground mb-2 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            Flagged Issues
          </p>
          <ul className="space-y-1">
            {score.flaggedIssues.map((issue, idx) => (
              <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="text-destructive mt-1">•</span>
                {issue}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function FraudRiskScoresGrid() {
  const [scores, setScores] = useState<RiskScoreDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium'>('all');

  useEffect(() => {
    fetchRiskScores();
  }, []);

  const fetchRiskScores = async () => {
    try {
      const response = await fetch('/api/risk-scores?limit=20');
      if (!response.ok) throw new Error('Failed to fetch risk scores');
      const data = await response.json();
      setScores(data.scores);
    } catch (err) {
      console.error('Error fetching risk scores:', err);
      // Mock data for demo
      setScores(
        Array.from({ length: 6 }, (_, i) => ({
          certificateId: `cert-${i + 1}`,
          totalScore: Math.random() * 100,
          certificateRisk: Math.random() * 100,
          duplicateRisk: Math.random() * 100,
          patternRisk: Math.random() * 100,
          breakdown: {
            suspiciousIssuer: Math.random() * 100,
            invalidSignature: Math.random() * 100,
            duplicateDetected: Math.random() > 0.7,
            unusualVerificationVelocity: Math.random() * 100,
            geographicAnomaly: Math.random() * 100,
            certificateAge: Math.random() * 50,
          },
          flaggedIssues: [
            'Suspicious issuer detected',
            'Geographic anomaly detected',
          ].filter(() => Math.random() > 0.5),
          lastUpdated: new Date(),
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  const filtered = (scores || []).filter(s => {
    if (filter === 'critical') return s.totalScore >= 80;
    if (filter === 'high') return s.totalScore >= 60 && s.totalScore < 80;
    if (filter === 'medium') return s.totalScore >= 40 && s.totalScore < 60;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {['all', 'critical', 'high', 'medium'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === f
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border border-border text-card-foreground hover:bg-background'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-card-foreground">Loading risk scores...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(score => (
            <RiskScoreCard key={score.certificateId} score={score} />
          ))}
        </div>
      )}

      {filtered.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No certificates found in this risk category</p>
        </div>
      )}
    </div>
  );
}
