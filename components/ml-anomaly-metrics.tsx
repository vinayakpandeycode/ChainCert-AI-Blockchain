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
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/ml-metrics');

      if (!response.ok) {
        throw new Error('Failed to fetch metrics');
      }

      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error(error);

      // Demo Data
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
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="text-center py-10">
        No ML metrics available
      </div>
    );
  }

  const distributionData = [
    { score: 0, count: 12 },
    { score: 10, count: 18 },
    { score: 20, count: 25 },
    { score: 30, count: 32 },
    { score: 40, count: 28 },
    { score: 50, count: 22 },
    { score: 60, count: 18 },
    { score: 70, count: 12 },
    { score: 80, count: 8 },
    { score: 90, count: 4 },
  ];

  const timelineData = [
    { month: 'Jan', anomalies: 4, normal: 28 },
    { month: 'Feb', anomalies: 5, normal: 32 },
    { month: 'Mar', anomalies: 6, normal: 30 },
    { month: 'Apr', anomalies: 8, normal: 35 },
    { month: 'May', anomalies: 7, normal: 38 },
    { month: 'Jun', anomalies: 5, normal: 40 },
    { month: 'Jul', anomalies: 9, normal: 42 },
    { month: 'Aug', anomalies: 6, normal: 39 },
    { month: 'Sep', anomalies: 4, normal: 44 },
    { month: 'Oct', anomalies: 3, normal: 46 },
    { month: 'Nov', anomalies: 5, normal: 48 },
    { month: 'Dec', anomalies: 2, normal: 50 },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-card border rounded-lg p-6">
          <p className="text-sm text-muted-foreground mb-2">
            Mean Score
          </p>

          <p className="text-3xl font-bold text-blue-500">
            {(metrics.statisticalMetrics.mean ?? 0).toFixed(1)}
          </p>
        </div>

        <div className="bg-card border rounded-lg p-6">
          <p className="text-sm text-muted-foreground mb-2">
            Std Deviation
          </p>

          <p className="text-3xl font-bold text-purple-500">
            {(metrics.statisticalMetrics.stdDev ?? 0).toFixed(1)}
          </p>
        </div>

        <div className="bg-card border rounded-lg p-6">
          <p className="text-sm text-muted-foreground mb-2">
            Detected Anomalies
          </p>

          <p className="text-3xl font-bold text-red-500">
            {metrics.anomalyCount}
          </p>
        </div>

        <div className="bg-card border rounded-lg p-6">
          <p className="text-sm text-muted-foreground mb-2">
            Total Certificates
          </p>

          <p className="text-3xl font-bold text-green-500">
            {metrics.totalCertificates}
          </p>
        </div>
      </div>

      {/* Percentiles */}
      <div className="bg-card border rounded-lg p-6">
        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Risk Score Percentiles
        </h3>

        <div className="space-y-4">
          {[
            { label: 'P25', value: metrics.percentileRanges.p25, color: 'bg-green-500' },
            { label: 'P50', value: metrics.percentileRanges.p50, color: 'bg-yellow-500' },
            { label: 'P75', value: metrics.percentileRanges.p75, color: 'bg-orange-500' },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between mb-1">
                <span>{item.label}</span>
                <span>{item.value}</span>
              </div>

              <div className="w-full bg-gray-200 rounded h-3">
                <div
                  className={`${item.color} h-3 rounded`}
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Distribution Chart */}
      <div className="bg-card border rounded-lg p-6">
        <h3 className="font-semibold text-lg mb-4">
          Risk Distribution
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={distributionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="score" />
            <YAxis />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#3b82f6"
              fill="#93c5fd"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Timeline */}
      <div className="bg-card border rounded-lg p-6">
        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Anomaly Timeline
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={timelineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />

            <Line
              type="monotone"
              dataKey="anomalies"
              stroke="#ef4444"
              strokeWidth={2}
            />

            <Line
              type="monotone"
              dataKey="normal"
              stroke="#22c55e"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Detection Breakdown */}
      <div className="bg-card border rounded-lg p-6">
        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Detection Breakdown
        </h3>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="border rounded p-4">
            Certificate Issues:
            <span className="font-bold ml-2">
              {metrics.detectionBreakdown.certificateIssues}
            </span>
          </div>

          <div className="border rounded p-4">
            Duplicates:
            <span className="font-bold ml-2">
              {metrics.detectionBreakdown.duplicates}
            </span>
          </div>

          <div className="border rounded p-4">
            Verification Velocity:
            <span className="font-bold ml-2">
              {metrics.detectionBreakdown.verificationVelocity}
            </span>
          </div>

          <div className="border rounded p-4">
            Geographic Anomalies:
            <span className="font-bold ml-2">
              {metrics.detectionBreakdown.geographicAnomalies}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}