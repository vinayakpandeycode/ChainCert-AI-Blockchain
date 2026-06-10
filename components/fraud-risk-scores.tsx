'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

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
  lastUpdated: string;
}

function RiskScoreCard({ score }: { score: RiskScoreDetail }) {
  const totalScore = Number(score?.totalScore ?? 0);

  const getRiskLevel = (risk: number) => {
    if (risk >= 80)
      return {
        level: 'Critical',
        color: 'text-red-500',
        bg: 'bg-red-500/10',
      };

    if (risk >= 60)
      return {
        level: 'High',
        color: 'text-orange-500',
        bg: 'bg-orange-500/10',
      };

    if (risk >= 40)
      return {
        level: 'Medium',
        color: 'text-yellow-500',
        bg: 'bg-yellow-500/10',
      };

    return {
      level: 'Low',
      color: 'text-green-500',
      bg: 'bg-green-500/10',
    };
  };

  const risk = getRiskLevel(totalScore);

  return (
    <div className={`border rounded-lg p-5 ${risk.bg}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm text-gray-500">
            {score.certificateId}
          </p>

          <h3 className={`text-3xl font-bold ${risk.color}`}>
            {totalScore.toFixed(0)}
          </h3>

          <p className={`font-medium ${risk.color}`}>
            {risk.level}
          </p>
        </div>

        {totalScore >= 60 ? (
          <AlertCircle className={`w-7 h-7 ${risk.color}`} />
        ) : (
          <CheckCircle className="w-7 h-7 text-green-500" />
        )}
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Certificate Risk</span>
            <span>
              {Number(score.certificateRisk ?? 0).toFixed(0)}%
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded h-2">
            <div
              className="bg-blue-500 h-2 rounded"
              style={{
                width: `${Number(score.certificateRisk ?? 0)}%`,
              }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Duplicate Risk</span>
            <span>
              {Number(score.duplicateRisk ?? 0).toFixed(0)}%
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded h-2">
            <div
              className="bg-orange-500 h-2 rounded"
              style={{
                width: `${Number(score.duplicateRisk ?? 0)}%`,
              }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Pattern Risk</span>
            <span>
              {Number(score.patternRisk ?? 0).toFixed(0)}%
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded h-2">
            <div
              className="bg-yellow-500 h-2 rounded"
              style={{
                width: `${Number(score.patternRisk ?? 0)}%`,
              }}
            />
          </div>
        </div>
      </div>

      {score.flaggedIssues?.length > 0 && (
        <div className="mt-4 border rounded p-3">
          <h4 className="font-semibold text-sm mb-2">
            Flagged Issues
          </h4>

          <ul className="space-y-1 text-sm">
            {score.flaggedIssues.map((issue, index) => (
              <li key={index}>• {issue}</li>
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

  useEffect(() => {
    setTimeout(() => {
      setScores([
        {
          certificateId: 'CERT-001',
          totalScore: 85,
          certificateRisk: 90,
          duplicateRisk: 80,
          patternRisk: 75,
          breakdown: {
            suspiciousIssuer: 90,
            invalidSignature: 75,
            duplicateDetected: true,
            unusualVerificationVelocity: 60,
            geographicAnomaly: 70,
            certificateAge: 20,
          },
          flaggedIssues: [
            'Suspicious issuer detected',
            'Duplicate certificate found',
          ],
          lastUpdated: new Date().toISOString(),
        },
        {
          certificateId: 'CERT-002',
          totalScore: 45,
          certificateRisk: 40,
          duplicateRisk: 50,
          patternRisk: 45,
          breakdown: {
            suspiciousIssuer: 30,
            invalidSignature: 20,
            duplicateDetected: false,
            unusualVerificationVelocity: 40,
            geographicAnomaly: 35,
            certificateAge: 15,
          },
          flaggedIssues: ['Minor anomaly detected'],
          lastUpdated: new Date().toISOString(),
        },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return (
      <div className="text-center py-10">
        Loading Risk Scores...
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {scores.map((score) => (
        <RiskScoreCard
          key={score.certificateId}
          score={score}
        />
      ))}
    </div>
  );
}