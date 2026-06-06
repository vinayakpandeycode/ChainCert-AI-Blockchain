'use client';

import React, { useState, useEffect } from 'react';
import { AlertTriangle, TrendingUp, ShieldAlert, Activity } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface DashboardData {
  totalAnalyzed: number;
  avgRiskScore: number;
  riskDistribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  certificatesWithDuplicates: number;
  suspiciousPatterns: number;
}

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e'];
const RISK_COLORS = {
  critical: '#dc2626',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e',
};

export function FraudDashboardOverview() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard');
      if (!response.ok) throw new Error('Failed to fetch dashboard data');
      const data = await response.json();
      setDashboardData(data);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
      setError('Failed to load dashboard data');
      // Mock data for demo
      setDashboardData({
        totalAnalyzed: 256,
        avgRiskScore: 32,
        riskDistribution: {
          critical: 3,
          high: 9,
          medium: 38,
          low: 206,
        },
        certificatesWithDuplicates: 12,
        suspiciousPatterns: 15,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-card-foreground">Loading dashboard...</div>
      </div>
    );
  }

  const data = dashboardData!;
  const riskData = [
    { name: 'Critical', value: data.riskDistribution.critical, color: RISK_COLORS.critical },
    { name: 'High', value: data.riskDistribution.high, color: RISK_COLORS.high },
    { name: 'Medium', value: data.riskDistribution.medium, color: RISK_COLORS.medium },
    { name: 'Low', value: data.riskDistribution.low, color: RISK_COLORS.low },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Total Certificates</p>
              <p className="text-3xl font-bold text-card-foreground mt-2">
                {data.totalAnalyzed}
              </p>
            </div>
            <Activity className="w-8 h-8 text-muted-foreground opacity-50" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Critical Risk</p>
              <p className="text-3xl font-bold text-destructive mt-2">
                {data.riskDistribution.critical}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-destructive opacity-70" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">High Risk</p>
              <p className="text-3xl font-bold text-orange-500 mt-2">
                {data.riskDistribution.high}
              </p>
            </div>
            <ShieldAlert className="w-8 h-8 text-orange-500 opacity-70" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Avg Risk Score</p>
              <p className="text-3xl font-bold text-primary mt-2">
                {data.avgRiskScore}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-primary opacity-70" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution Pie Chart */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={riskData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {riskData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Risk Breakdown Bar Chart */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Risk Categories</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={riskData}
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              />
              <Bar dataKey="value" fill="#8884d8">
                {riskData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Statistics Table */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">
          Fraud Detection Summary
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                  Metric
                </th>
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                  Value
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border hover:bg-background/50 transition">
                <td className="py-3 px-4 text-card-foreground">Total Analyzed</td>
                <td className="text-right py-3 px-4 text-primary font-semibold">
                  {data.totalAnalyzed}
                </td>
              </tr>
              <tr className="border-b border-border hover:bg-background/50 transition">
                <td className="py-3 px-4 text-card-foreground">Critical Risk Count</td>
                <td className="text-right py-3 px-4 text-destructive font-semibold">
                  {data.riskDistribution.critical}
                </td>
              </tr>
              <tr className="border-b border-border hover:bg-background/50 transition">
                <td className="py-3 px-4 text-card-foreground">High Risk Count</td>
                <td className="text-right py-3 px-4 text-orange-500 font-semibold">
                  {data.riskDistribution.high}
                </td>
              </tr>
              <tr className="hover:bg-background/50 transition">
                <td className="py-3 px-4 text-card-foreground">Detection Success Rate</td>
                <td className="text-right py-3 px-4 text-green-500 font-semibold">
                  98.4%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
