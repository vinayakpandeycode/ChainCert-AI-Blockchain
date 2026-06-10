'use client';

import { useState } from 'react';
import { Upload, BarChart3, Shield, Brain } from 'lucide-react';

import { FraudDashboardOverview } from '@/components/fraud-dashboard-overview';
import CertificateUploadAnalyzer from '@/components/CertificateUploadAnalyzer';
import { FraudRiskScoresGrid } from '@/components/fraud-risk-scores';
import { MLAnomalyMetrics } from '@/components/ml-anomaly-metrics';

type Tab = 'overview' | 'upload' | 'risk' | 'analytics';

export default function FraudDashboardPage() {
  const [tab, setTab] = useState<Tab>('overview');

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto p-6">

        <h1 className="text-4xl font-bold mb-8">
          ChainCert AI Dashboard
        </h1>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => setTab('overview')}
            className="px-4 py-2 border rounded-lg"
          >
            <Shield className="inline mr-2 w-4 h-4" />
            Overview
          </button>

          <button
            onClick={() => setTab('upload')}
            className="px-4 py-2 border rounded-lg"
          >
            <Upload className="inline mr-2 w-4 h-4" />
            Upload Certificate
          </button>

          <button
            onClick={() => setTab('risk')}
            className="px-4 py-2 border rounded-lg"
          >
            <BarChart3 className="inline mr-2 w-4 h-4" />
            Risk Scores
          </button>

          <button
            onClick={() => setTab('analytics')}
            className="px-4 py-2 border rounded-lg"
          >
            <Brain className="inline mr-2 w-4 h-4" />
            ML Analytics
          </button>
        </div>

        {/* Content */}
        {tab === 'overview' && <FraudDashboardOverview />}
        {tab === 'upload' && <CertificateUploadAnalyzer />}
        {tab === 'risk' && <FraudRiskScoresGrid />}
        {tab === 'analytics' && <MLAnomalyMetrics />}
      </div>
    </main>
  );
}