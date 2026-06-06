'use client';

import React, { useState } from 'react';
import { BarChart3, Upload, TrendingUp, Shield } from 'lucide-react';
import { FraudDashboardOverview } from '@/components/fraud-dashboard-overview';
import { FraudRiskScoresGrid } from '@/components/fraud-risk-scores';
import { CertificateUploadAnalyzer } from '@/components/certificate-upload-analyzer';
import { MLAnomalyMetrics } from '@/components/ml-anomaly-metrics';

type TabType = 'overview' | 'upload' | 'scores' | 'ml-metrics';

const tabs: Array<{ id: TabType; label: string; icon: any }> = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'upload', label: 'Upload & Analyze', icon: Upload },
  { id: 'scores', label: 'Risk Scores', icon: TrendingUp },
  { id: 'ml-metrics', label: 'ML Analytics', icon: Shield },
];

export default function FraudDetectionDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-card-foreground">
              AI Fraud Detection Engine
            </h1>
          </div>
          <p className="text-muted-foreground">
            Real-time certificate fraud detection with ML-powered anomaly detection
          </p>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-border sticky top-0 z-10 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map(tab => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-card-foreground'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && <FraudDashboardOverview />}
        {activeTab === 'upload' && <CertificateUploadAnalyzer />}
        {activeTab === 'scores' && <FraudRiskScoresGrid />}
        {activeTab === 'ml-metrics' && <MLAnomalyMetrics />}
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-muted-foreground mb-6">
            <div>
              <h4 className="font-semibold text-card-foreground mb-2">Detection Methods</h4>
              <ul className="space-y-1">
                <li>• Certificate analysis</li>
                <li>• Duplicate detection</li>
                <li>• Pattern anomalies</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-card-foreground mb-2">ML Techniques</h4>
              <ul className="space-y-1">
                <li>• Isolation Forest</li>
                <li>• Behavioral analysis</li>
                <li>• Geographic anomalies</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-card-foreground mb-2">Risk Scoring</h4>
              <ul className="space-y-1">
                <li>• Certificate: 30%</li>
                <li>• Duplicates: 25%</li>
                <li>• Patterns: 45%</li>
              </ul>
            </div>
          </div>
          <div className="pt-6 border-t border-border text-center text-xs text-muted-foreground">
            <p>ChainCert AI - Fraud Detection Engine | Real-time Certificate Verification</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
