'use client';

import Link from 'next/link';
import { ArrowRight, Shield, TrendingUp, Zap, BarChart3 } from 'lucide-react';

export default function Page() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-background">
      {/* Navigation */}
      <nav className="border-b border-border/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-card-foreground">ChainCert AI</span>
          </div>
          <Link
            href="/fraud-dashboard"
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition"
          >
            Go to Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-20">
          <h1 className="text-5xl md:text-6xl font-bold text-card-foreground mb-6 leading-tight">
            AI-Powered Certificate Fraud Detection
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Detect suspicious certificates, duplicate uploads, and unusual verification patterns using machine learning-based anomaly detection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/fraud-dashboard"
              className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold transition flex items-center justify-center gap-2"
            >
              Launch Dashboard <ArrowRight className="w-5 h-5" />
            </Link>
            <button className="px-8 py-3 border border-border text-card-foreground rounded-lg hover:bg-card/50 font-semibold transition">
              Learn More
            </button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
            <Shield className="w-12 h-12 text-primary mb-4" />
            <h3 className="text-lg font-semibold text-card-foreground mb-2">
              Certificate Analysis
            </h3>
            <p className="text-muted-foreground">
              Identify suspicious issuers, invalid signatures, and forged certificates in real-time.
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
            <TrendingUp className="w-12 h-12 text-accent mb-4" />
            <h3 className="text-lg font-semibold text-card-foreground mb-2">
              Duplicate Detection
            </h3>
            <p className="text-muted-foreground">
              SHA-256 fingerprinting to catch identical or similar certificate uploads instantly.
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
            <Zap className="w-12 h-12 text-orange-500 mb-4" />
            <h3 className="text-lg font-semibold text-card-foreground mb-2">
              Pattern Anomalies
            </h3>
            <p className="text-muted-foreground">
              ML-powered detection of unusual verification velocities and geographic patterns.
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
            <BarChart3 className="w-12 h-12 text-yellow-500 mb-4" />
            <h3 className="text-lg font-semibold text-card-foreground mb-2">
              Risk Scoring
            </h3>
            <p className="text-muted-foreground">
              Comprehensive 0-100 risk scores combining certificate, duplicate, and pattern analysis.
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
            <TrendingUp className="w-12 h-12 text-green-500 mb-4" />
            <h3 className="text-lg font-semibold text-card-foreground mb-2">
              Real-time Dashboard
            </h3>
            <p className="text-muted-foreground">
              Live monitoring of fraud risk scores and detection trends across all certificates.
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
            <Shield className="w-12 h-12 text-blue-500 mb-4" />
            <h3 className="text-lg font-semibold text-card-foreground mb-2">
              ML Analytics
            </h3>
            <p className="text-muted-foreground">
              Statistical anomaly detection using Isolation Forest and behavioral analysis.
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-card border border-border rounded-lg p-12 mb-20">
          <h2 className="text-3xl font-bold text-card-foreground mb-12 text-center">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="font-semibold text-card-foreground mb-2">Upload Certificate</h3>
              <p className="text-muted-foreground text-sm">
                Submit certificate details or file for analysis.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="font-semibold text-card-foreground mb-2">Analyze with AI</h3>
              <p className="text-muted-foreground text-sm">
                ML engine evaluates certificate and verification patterns.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="font-semibold text-card-foreground mb-2">Get Risk Score</h3>
              <p className="text-muted-foreground text-sm">
                Receive detailed fraud risk assessment and recommendations.
              </p>
            </div>
          </div>
        </div>

        {/* Risk Scoring Breakdown */}
        <div className="bg-card border border-border rounded-lg p-12 mb-20">
          <h2 className="text-3xl font-bold text-card-foreground mb-8 text-center">
            Risk Scoring Model
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl font-bold text-primary">30%</span>
                <span className="text-card-foreground font-semibold">Certificate Risk</span>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Issuer reputation</li>
                <li>• Validity dates</li>
                <li>• Certificate age</li>
              </ul>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl font-bold text-accent">25%</span>
                <span className="text-card-foreground font-semibold">Duplicate Risk</span>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Fingerprint matching</li>
                <li>• Previous uploads</li>
                <li>• Serial number tracking</li>
              </ul>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl font-bold text-yellow-500">45%</span>
                <span className="text-card-foreground font-semibold">Pattern Risk</span>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Verification velocity</li>
                <li>• Geographic anomalies</li>
                <li>• Behavioral patterns</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-card-foreground mb-4">
            Ready to detect fraud?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Access the full fraud detection dashboard with real-time risk scoring and ML analytics.
          </p>
          <Link
            href="/fraud-dashboard"
            className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold transition inline-flex items-center gap-2"
          >
            Open Dashboard <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border/30 mt-20 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground text-sm">
          <p>ChainCert AI - Advanced Certificate Fraud Detection System</p>
        </div>
      </footer>
    </main>
  );
}
