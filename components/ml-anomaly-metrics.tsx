'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, BarChart3, AlertTriangle } from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
} from 'recharts';

interface MLMetrics {
  totalCertificates: number;
  statisticalMetrics: {
    mean: number;
    stdDev: number;
    variance: number;
  };
  anomalyCount: number;
  detectionBreakdown: {
    certificateIssues: number;
    duplicates: number;
    verificationVelocity: number;
    geographicAnomalies: number;
  };
  percentileRanges: {
    p25: number;
    p50: number;
    p75: number;
  };
}

export function MLAnomalyMetrics() {
  const [metrics, setMetrics] = useState<MLMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMLMetrics();
  }, []);

  const fetchMLMetrics = async () => {
    try {
      const response = await fetch('/api/ml-metrics');
      if (!response.ok) throw new Error('Failed to fetch ML metrics');
      const data = await response.json();
      setMetrics(data);
    } catch (err) {
      console.error('Error fetching ML metrics:', err);
      // Mock data for demo
      setMetrics({
        totalCertificates: 256,
        statisticalMetrics: {
          mean: 35.2,
          stdDev: 28.5,
          variance: 812.25,
        },
        anomalyCount: 12,
        detectionBreakdown: {
          certificateIssues: 45,
          duplicates: 38,
          verificationVelocity: 52,
          geographicAnomalies: 28,
        },
        percentileRanges: {
          p25: 15,
          p50: 32,
          p75: 58,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-card-foreground">Loading ML metrics...</div>
      </div>
    );
  }

  if (!metrics) return null;

  // Generate simulated distribution data
  const distributionData = Array.from({ length: 10 }, (_, i) => ({
    score: i * 10,
    count: Math.floor(Math.random() * 30 + 10),
  }));

  // Generate anomaly timeline data
  const timelineData = Array.from({ length: 12 }, (_, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
    anomalies: Math.floor(Math.random() * 15 + 2),
    normal: Math.floor(Math.random() * 40 + 20),
  }));

  return (
    <div className="space-y-6">
      {/* Statistical Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-muted-foreground text-sm font-medium mb-2">Mean Score</p>
          <p className="text-3xl font-bold text-primary">
            {(metrics?.statisticalMetrics?.mean ?? 0).toFixed(1)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">Average risk across all certs</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-muted-foreground text-sm font-medium mb-2">Std Deviation</p>
          <p className="text-3xl font-bold text-accent">
            {(metrics?.statisticalMetrics?.stdDev ?? 0).toFixed(1)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">Score distribution spread</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-muted-foreground text-sm font-medium mb-2">Detected Anomalies</p>
          <p className="text-3xl font-bold text-destructive">{metrics?.anomalyCount ?? 0}</p>
          <p className="text-xs text-muted-foreground mt-2">
            {(((metrics?.anomalyCount ?? 0) / (metrics?.totalCertificates ?? 1)) * 100).toFixed(1)}% of total
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-muted-foreground text-sm font-medium mb-2">Total Analyzed</p>
          <p className="text-3xl font-bold text-primary">
            {metrics?.totalCertificates ?? 0}
          </p>
          <p className="text-xs text-muted-foreground mt-2">Certificates processed</p>
        </div>
      </div>

      {/* Percentile Analysis */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Risk Score Percentiles
        </h3>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-card-foreground">25th Percentile (P25)</span>
              <span className="text-sm font-semibold text-primary">
                {metrics?.percentileRanges?.p25 ?? 0}
              </span>
            </div>
            <div className="w-full bg-background rounded-full h-3">
              <div
                className="bg-green-500 h-3 rounded-full"
                style={{ width: `${metrics?.percentileRanges?.p25 ?? 0}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">25% of certificates below this score</p>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-card-foreground">50th Percentile (Median)</span>
              <span className="text-sm font-semibold text-primary">
                {metrics?.percentileRanges?.p50 ?? 0}
              </span>
            </div>
            <div className="w-full bg-background rounded-full h-3">
              <div
                className="bg-yellow-500 h-3 rounded-full"
                style={{ width: `${metrics?.percentileRanges?.p50 ?? 0}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Median risk score</p>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-card-foreground">75th Percentile (P75)</span>
              <span className="text-sm font-semibold text-orange-500">
                {metrics?.percentileRanges?.p75 ?? 0}
              </span>
            </div>
            <div className="w-full bg-background rounded-full h-3">
              <div
                className="bg-orange-500 h-3 rounded-full"
                style={{ width: `${metrics?.percentileRanges?.p75 ?? 0}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">75% of certificates below this score</p>
          </div>
        </div>
      </div>

      {/* Detection Breakdown */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Detection Breakdown (ML-Based)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-background/50 rounded p-4 border border-border">
            <p className="text-sm text-muted-foreground mb-3">Certificate Issues</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-destructive">
                {metrics?.detectionBreakdown?.certificateIssues ?? 0}
              </span>
              <span className="text-sm text-muted-foreground">
                ({(((metrics?.detectionBreakdown?.certificateIssues ?? 0) / (metrics?.totalCertificates ?? 1)) * 100).toFixed(1)}%)
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Suspicious issuers detected</p>
          </div>

          <div className="bg-background/50 rounded p-4 border border-border">
            <p className="text-sm text-muted-foreground mb-3">Duplicate Uploads</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-orange-500">
                {metrics?.detectionBreakdown?.duplicates ?? 0}
              </span>
              <span className="text-sm text-muted-foreground">
                ({(((metrics?.detectionBreakdown?.duplicates ?? 0) / (metrics?.totalCertificates ?? 1)) * 100).toFixed(1)}%)
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Duplicate certificate fingerprints</p>
          </div>

          <div className="bg-background/50 rounded p-4 border border-border">
            <p className="text-sm text-muted-foreground mb-3">Verification Velocity</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-yellow-500">
                {metrics?.detectionBreakdown?.verificationVelocity ?? 0}
              </span>
              <span className="text-sm text-muted-foreground">
                ({(((metrics?.detectionBreakdown?.verificationVelocity ?? 0) / (metrics?.totalCertificates ?? 1)) * 100).toFixed(1)}%)
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Unusual verification patterns</p>
          </div>

          <div className="bg-background/50 rounded p-4 border border-border">
            <p className="text-sm text-muted-foreground mb-3">Geographic Anomalies</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-blue-500">
                {metrics?.detectionBreakdown?.geographicAnomalies ?? 0}
              </span>
              <span className="text-sm text-muted-foreground">
                ({(((metrics?.detectionBreakdown?.geographicAnomalies ?? 0) / (metrics?.totalCertificates ?? 1)) * 100).toFixed(1)}%)
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Geographic anomalies detected</p>
          </div>
        </div>
      </div>

      {/* Score Distribution Chart */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">
          Risk Score Distribution
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={distributionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="score" stroke="rgba(255,255,255,0.5)" />
            <YAxis stroke="rgba(255,255,255,0.5)" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(0,0,0,0.8)',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            />
            <Area
              type="monotone"
              dataKey="count"
              fill="rgba(99, 102, 241, 0.2)"
              stroke="rgb(99, 102, 241)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Anomaly Timeline */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Anomaly Detection Timeline
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={timelineData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
            <YAxis stroke="rgba(255,255,255,0.5)" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(0,0,0,0.8)',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            />
            <Line
              type="monotone"
              dataKey="anomalies"
              stroke="rgb(239, 68, 68)"
              strokeWidth={2}
              name="Anomalies"
              isAnimationActive={true}
            />
            <Line
              type="monotone"
              dataKey="normal"
              stroke="rgb(34, 197, 94)"
              strokeWidth={2}
              name="Normal"
              isAnimationActive={true}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
