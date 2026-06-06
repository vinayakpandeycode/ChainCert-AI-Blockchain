'use client';

import React, { useState } from 'react';
import { Upload, AlertCircle, CheckCircle, Loader, FileText, Image, X } from 'lucide-react';

interface AnalysisResult {
  certificateId: string;
  fingerprint: string;
  riskScore: any;
}

export function CertificateUploadAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [fileValidationError, setFileValidationError] = useState<string | null>(null);
  const [issuer, setIssuer] = useState('');
  const [subject, setSubject] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [notBefore, setNotBefore] = useState('');
  const [notAfter, setNotAfter] = useState('');
  const [country, setCountry] = useState('US');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ALLOWED_FORMATS = {
    pdf: 'application/pdf',
    png: 'image/png',
    svg: 'image/svg+xml',
  };

  const getFileTypeIcon = (file: File) => {
    if (file.type === 'application/pdf') {
      return <FileText className="w-6 h-6 text-red-500" />;
    } else if (file.type.startsWith('image/')) {
      return <Image className="w-6 h-6 text-blue-500" />;
    }
    return <FileText className="w-6 h-6 text-gray-500" />;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const selectedFile = files[0];
      const fileExt = selectedFile.name.split('.').pop()?.toLowerCase();
      
      // Validate file type
      const allowedExtensions = ['pdf', 'png', 'svg'];
      if (!allowedExtensions.includes(fileExt || '')) {
        setFileValidationError(
          `Invalid file format. Allowed formats: PDF, PNG, SVG. You selected: ${fileExt?.toUpperCase() || 'Unknown'}`
        );
        setFile(null);
        setFilePreview(null);
        return;
      }

      // Validate file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setFileValidationError('File size exceeds 10MB limit');
        setFile(null);
        setFilePreview(null);
        return;
      }

      setFileValidationError(null);
      setFile(selectedFile);

      // Generate file preview
      generateFilePreview(selectedFile);
    }
  };

  const generateFilePreview = (file: File) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      if (file.type === 'image/svg+xml' || file.type === 'image/png') {
        setFilePreview(event.target?.result as string);
      } else if (file.type === 'application/pdf') {
        // For PDF, show a placeholder
        setFilePreview(`data:application/pdf;base64,${btoa('PDF Document')}`);
      }
    };

    if (file.type === 'image/svg+xml' || file.type === 'image/png') {
      reader.readAsDataURL(file);
    }
  };

  const clearFile = () => {
    setFile(null);
    setFilePreview(null);
    setFileValidationError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (fileValidationError) {
      setError('Please fix file validation errors before submitting');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const userId = `user-${Math.random().toString(36).substr(2, 9)}`;
      const ipAddress = '192.168.1.1'; // In production, get from request headers

      // If file is uploaded, extract data from file name or pass file metadata
      const fileData = file ? {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        uploadTime: new Date().toISOString(),
      } : {
        uploadTime: new Date().toISOString(),
      };

      const response = await fetch('/api/analyze-certificate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          issuer,
          subject,
          serialNumber,
          notBefore,
          notAfter,
          userId,
          country,
          ipAddress,
          verificationMethod: 'upload',
          certificateData: fileData,
        }),
      });

      if (!response.ok) throw new Error('Failed to analyze certificate');
      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error('Error analyzing certificate:', err);
      setError('Failed to analyze certificate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-destructive';
    if (score >= 60) return 'text-orange-500';
    if (score >= 40) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getRiskBgColor = (score: number) => {
    if (score >= 80) return 'bg-red-900/20 border-red-900/30';
    if (score >= 60) return 'bg-orange-900/20 border-orange-900/30';
    if (score >= 40) return 'bg-yellow-900/20 border-yellow-900/30';
    return 'bg-green-900/20 border-green-900/30';
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-6">
          Analyze Certificate for Fraud
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Certificate File (PDF, PNG, or SVG)
            </label>
            {!file ? (
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition cursor-pointer">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  id="cert-file"
                  accept=".pdf,.png,.svg"
                />
                <label
                  htmlFor="cert-file"
                  className="flex flex-col items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-8 h-8 text-muted-foreground" />
                  <span className="text-sm text-card-foreground">
                    Click to upload certificate
                  </span>
                  <span className="text-xs text-muted-foreground">
                    PDF, PNG, or SVG (Max 10MB)
                  </span>
                </label>
              </div>
            ) : (
              <div className="bg-background border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1">
                    {getFileTypeIcon(file)}
                    <div className="text-left min-w-0">
                      <p className="text-sm font-medium text-card-foreground truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={clearFile}
                    className="text-muted-foreground hover:text-card-foreground transition p-1"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* File Preview */}
                {filePreview && (
                  <div className="mb-4 rounded border border-border p-2 bg-card">
                    {file.type === 'image/png' || file.type === 'image/svg+xml' ? (
                      <img
                        src={filePreview}
                        alt="Certificate preview"
                        className="max-h-48 mx-auto object-contain"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-32 text-muted-foreground">
                        <FileText className="w-12 h-12 opacity-50" />
                        <span className="ml-2">PDF Document</span>
                      </div>
                    )}
                  </div>
                )}

                {/* File validation error */}
                {fileValidationError && (
                  <div className="flex gap-2 items-center text-destructive text-xs bg-red-900/20 p-2 rounded border border-red-900/30">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {fileValidationError}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Certificate Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Issuer
              </label>
              <input
                type="text"
                value={issuer}
                onChange={e => setIssuer(e.target.value)}
                placeholder="e.g., DigiCert Inc"
                className="w-full bg-background border border-border rounded px-3 py-2 text-card-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g., example.com"
                className="w-full bg-background border border-border rounded px-3 py-2 text-card-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Serial Number
              </label>
              <input
                type="text"
                value={serialNumber}
                onChange={e => setSerialNumber(e.target.value)}
                placeholder="e.g., 123ABC456DEF"
                className="w-full bg-background border border-border rounded px-3 py-2 text-card-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Country
              </label>
              <select
                value={country}
                onChange={e => setCountry(e.target.value)}
                className="w-full bg-background border border-border rounded px-3 py-2 text-card-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>US</option>
                <option>GB</option>
                <option>DE</option>
                <option>FR</option>
                <option>JP</option>
                <option>CN</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Not Before
              </label>
              <input
                type="datetime-local"
                value={notBefore}
                onChange={e => setNotBefore(e.target.value)}
                className="w-full bg-background border border-border rounded px-3 py-2 text-card-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Not After
              </label>
              <input
                type="datetime-local"
                value={notAfter}
                onChange={e => setNotAfter(e.target.value)}
                className="w-full bg-background border border-border rounded px-3 py-2 text-card-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !issuer || !subject}
            className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-semibold py-2 px-4 rounded transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Analyze Certificate'
            )}
          </button>
        </form>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-900/20 border border-red-900/30 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-destructive">Error</p>
            <p className="text-sm text-muted-foreground mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className={`border rounded-lg p-6 ${getRiskBgColor(result.overallScore)}`}>
          <div className="flex items-start gap-3 mb-4">
            {result.overallScore >= 60 ? (
              <AlertCircle className={`w-6 h-6 flex-shrink-0 ${getRiskColor(result.overallScore)}`} />
            ) : (
              <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
            )}
            <div className="flex-1">
              <h4 className="font-semibold text-card-foreground text-lg mb-2">
                Analysis Complete
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Certificate ID: {result.certificateId}
              </p>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-card-foreground">Overall Risk Score:</span>
                  <span className={`text-2xl font-bold ${getRiskColor(result.overallScore)}`}>
                    {result.overallScore}/100
                  </span>
                </div>
              </div>
            </div>
          </div>

          {result.flags && result.flags.length > 0 && (
            <div className="bg-background/50 rounded p-3 border border-border">
              <p className="text-xs font-semibold text-card-foreground mb-2">Flagged Issues:</p>
              <ul className="space-y-1">
                {result.flags.map((issue: string, idx: number) => (
                  <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    {issue}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
