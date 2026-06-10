'use client';

import Link from 'next/link';
import { Shield, Lock, FileCheck, Brain, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center">
          <h1 className="text-6xl font-bold mb-6">
            ChainCert AI
          </h1>

          <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-10">
            AI Powered Blockchain Certificate Verification Platform
            for Universities, Recruiters and Students.
          </p>

          <div className="flex justify-center gap-4">
            <Link href="/signup">
              <button className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold">
                Get Started
              </button>
            </Link>

            <Link href="/signin">
              <button className="border border-gray-700 px-6 py-3 rounded-lg font-semibold">
                Sign In
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-4xl font-bold text-center mb-12">
          Core Features
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="border border-gray-800 rounded-xl p-6">
            <Shield className="w-10 h-10 text-blue-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              Blockchain Security
            </h3>
            <p className="text-gray-400">
              Certificates stored securely using blockchain.
            </p>
          </div>

          <div className="border border-gray-800 rounded-xl p-6">
            <FileCheck className="w-10 h-10 text-green-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              Certificate Verification
            </h3>
            <p className="text-gray-400">
              Instant certificate authenticity checking.
            </p>
          </div>

          <div className="border border-gray-800 rounded-xl p-6">
            <Brain className="w-10 h-10 text-purple-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              AI Fraud Detection
            </h3>
            <p className="text-gray-400">
              Detect fake and suspicious certificates.
            </p>
          </div>

          <div className="border border-gray-800 rounded-xl p-6">
            <Lock className="w-10 h-10 text-red-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              Secure QR Verification
            </h3>
            <p className="text-gray-400">
              Verify certificates using QR codes.
            </p>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center mb-12">
          How It Works
        </h2>

        <div className="grid md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="text-5xl font-bold text-blue-500 mb-3">
              1
            </div>
            <p>Upload Certificate</p>
          </div>

          <div className="text-center">
            <div className="text-5xl font-bold text-green-500 mb-3">
              2
            </div>
            <p>Generate SHA-256 Hash</p>
          </div>

          <div className="text-center">
            <div className="text-5xl font-bold text-purple-500 mb-3">
              3
            </div>
            <p>Store on Blockchain</p>
          </div>

          <div className="text-center">
            <div className="text-5xl font-bold text-red-500 mb-3">
              4
            </div>
            <p>Verify via QR Code</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="border border-gray-800 rounded-2xl p-12 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Verify Certificates?
          </h2>

          <p className="text-gray-400 mb-8">
            Join ChainCert AI and eliminate certificate fraud.
          </p>

          <Link href="/signup">
            <button className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-lg font-semibold inline-flex items-center gap-2">
              Start Now
              <ArrowRight size={18} />
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 text-center text-gray-500">
        © 2026 ChainCert AI | Blockchain Powered Certificate Verification
      </footer>
    </main>
  );
}