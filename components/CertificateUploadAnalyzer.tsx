import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// Interfaces
export interface AnalysisResult {
  certificateId: string
  fingerprint: string
  overallScore: number
  fraudProbability: number
  verificationStatus: string
  flags: string[]
  recommendations: string[]
}

interface FormState {
  issuer: string
  subject: string
  certificateNumber: string
  issueDate: string
  expiryDate: string
  country: string
  organization: string
}

interface FileDetails {
  file: File
  preview?: string
  name: string
  size: number
  uploadedAt: string
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ACCEPTED_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/svg+xml',
]

function bytesToSize(bytes: number) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

async function computeSHA256(file: File) {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  return hashHex
}

export default function CertificateUploadAnalyzer() {
  const [fileDetails, setFileDetails] = useState<FileDetails | null>(null)
  const [errors, setErrors] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>({
    issuer: '',
    subject: '',
    certificateNumber: '',
    issueDate: '',
    expiryDate: '',
    country: '',
    organization: '',
  })
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [fingerprint, setFingerprint] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    return () => {
      if (fileDetails && fileDetails.preview) URL.revokeObjectURL(fileDetails.preview)
    }
  }, [fileDetails])

  const onFile = useCallback(async (file: File) => {
    setErrors(null)
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrors('Invalid file format. Allowed: PDF, PNG, JPG, JPEG, SVG')
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrors('File size exceeds 10MB limit')
      return
    }

    const uploadedAt = new Date().toISOString()
    let preview: string | undefined
    if (file.type.startsWith('image/')) {
      preview = URL.createObjectURL(file)
    }

    setFileDetails({ file, preview, name: file.name, size: file.size, uploadedAt })

    try {
      const hash = await computeSHA256(file)
      setFingerprint(hash)
    } catch (e) {
      console.error('Fingerprint error', e)
      setErrors('Failed to compute file fingerprint')
    }
  }, [])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFile(e.dataTransfer.files[0])
      e.dataTransfer.clearData()
    }
  }, [onFile])

  const onChooseFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files && e.target.files[0]
    if (f) onFile(f)
  }, [onFile])

  const handleChange = (k: keyof FormState, v: string) => {
    setForm((s) => ({ ...s, [k]: v }))
  }

  const validateForm = () => {
    const required: (keyof FormState)[] = ['issuer', 'subject', 'certificateNumber', 'issueDate', 'expiryDate']
    for (const k of required) {
      if (!form[k]) return `${k} is required`
    }
    // date sanity
    const issue = new Date(form.issueDate)
    const expiry = new Date(form.expiryDate)
    if (issue.toString() === 'Invalid Date' || expiry.toString() === 'Invalid Date') return 'Invalid dates provided'
    return null
  }

  const submitAnalysis = async () => {
    setErrors(null)
    const v = validateForm()
    if (v) {
      setErrors(v)
      return
    }
    if (!fileDetails) {
      setErrors('Please upload a certificate file')
      return
    }

    setLoading(true)
    setAnalysis(null)

    try {
      const payload = {
        ...form,
        fingerprint: fingerprint || null,
      }

      const res = await fetch('/api/analyze-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.error || 'API error')
      }

      const data = await res.json()
      setAnalysis(data as AnalysisResult)
    } catch (err: any) {
      console.error(err)
      setErrors(err?.message || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const downloadReport = () => {
    if (!analysis) return
    const blob = new Blob([JSON.stringify({ analysis, form, file: fileDetails?.name || null }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${analysis.certificateId || 'certificate'}-analysis.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyFingerprint = async () => {
    if (!analysis?.fingerprint && !fingerprint) return
    try {
      await navigator.clipboard.writeText(analysis?.fingerprint || fingerprint || '')
      // lightweight feedback could be implemented
    } catch (e) {
      console.error('copy failed', e)
    }
  }

  const riskCategory = useMemo(() => {
    if (!analysis) return { label: 'N/A', color: 'bg-gray-300' }
    const s = analysis.overallScore
    if (s < 40) return { label: 'Low', color: 'bg-green-500' }
    if (s < 70) return { label: 'Medium', color: 'bg-yellow-500' }
    return { label: 'High', color: 'bg-red-600' }
  }, [analysis])

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white/5 dark:bg-slate-800 shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Certificate Upload & Analyzer</h2>

        <div
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-dashed border-2 border-gray-300 dark:border-slate-700 rounded-md p-4 mb-4 flex flex-col md:flex-row gap-4"
        >
          <div className="flex-1">
            <div className="flex items-center justify-center h-40 bg-gradient-to-br from-slate-50/2 to-transparent rounded-md">
              <div className="text-center">
                <p className="mb-2">Drag & drop certificate here</p>
                <p className="text-sm text-muted-foreground">Or</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 inline-flex items-center px-3 py-1.5 bg-indigo-600 text-white rounded"
                >
                  Choose file
                </button>
                <input ref={fileInputRef} type="file" accept=".pdf,image/*,image/svg+xml" onChange={onChooseFile} className="hidden" />
              </div>
            </div>

            {errors && <div className="mt-3 text-sm text-red-400">{errors}</div>}

            {fileDetails && (
              <div className="mt-3 p-3 bg-white/3 rounded">
                <div className="flex items-center gap-4">
                  {fileDetails.preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={fileDetails.preview} alt="preview" className="w-20 h-20 object-cover rounded" />
                  ) : (
                    <div className="w-20 h-20 flex items-center justify-center bg-gray-200 rounded">PDF</div>
                  )}
                  <div>
                    <div className="font-medium">{fileDetails.name}</div>
                    <div className="text-sm text-muted-foreground">{bytesToSize(fileDetails.size)}</div>
                    <div className="text-sm text-muted-foreground">Uploaded: {new Date(fileDetails.uploadedAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="w-full md:w-80">
            <div className="space-y-2">
              <label className="block text-sm">Issuer Name</label>
              <input className="w-full rounded px-2 py-1 bg-white/5" value={form.issuer} onChange={(e) => handleChange('issuer', e.target.value)} />

              <label className="block text-sm">Subject Name</label>
              <input className="w-full rounded px-2 py-1 bg-white/5" value={form.subject} onChange={(e) => handleChange('subject', e.target.value)} />

              <label className="block text-sm">Certificate Number</label>
              <input className="w-full rounded px-2 py-1 bg-white/5" value={form.certificateNumber} onChange={(e) => handleChange('certificateNumber', e.target.value)} />

              <label className="block text-sm">Issue Date</label>
              <input type="date" className="w-full rounded px-2 py-1 bg-white/5" value={form.issueDate} onChange={(e) => handleChange('issueDate', e.target.value)} />

              <label className="block text-sm">Expiry Date</label>
              <input type="date" className="w-full rounded px-2 py-1 bg-white/5" value={form.expiryDate} onChange={(e) => handleChange('expiryDate', e.target.value)} />

              <label className="block text-sm">Country</label>
              <input className="w-full rounded px-2 py-1 bg-white/5" value={form.country} onChange={(e) => handleChange('country', e.target.value)} />

              <label className="block text-sm">Organization</label>
              <input className="w-full rounded px-2 py-1 bg-white/5" value={form.organization} onChange={(e) => handleChange('organization', e.target.value)} />

              <div className="flex gap-2 mt-2">
                <button onClick={submitAnalysis} disabled={loading} className="px-3 py-1 bg-indigo-600 text-white rounded">
                  {loading ? 'Analyzing...' : 'Analyze'}
                </button>
                <button onClick={() => { setForm({ issuer: '', subject: '', certificateNumber: '', issueDate: '', expiryDate: '', country: '', organization: '' }); setFileDetails(null); setAnalysis(null); setFingerprint(null); setErrors(null); }} className="px-3 py-1 bg-gray-600 text-white rounded">
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Analysis result */}
        {analysis && (
          <div className="mt-4 bg-white/3 rounded p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Certificate ID</div>
                <div className="font-semibold">{analysis.certificateId}</div>

                <div className="text-sm text-muted-foreground mt-2">SHA-256 Fingerprint</div>
                <div className="font-mono text-sm break-words">{analysis.fingerprint}</div>
                <div className="flex gap-2 mt-2">
                  <button onClick={copyFingerprint} className="px-2 py-1 bg-slate-700 rounded text-sm">Copy Fingerprint</button>
                  <button onClick={downloadReport} className="px-2 py-1 bg-slate-700 rounded text-sm">Download Report</button>
                </div>
              </div>

              <div className="w-48">
                <div className="text-sm text-muted-foreground">Verification Status</div>
                <div className="font-semibold mb-2">{analysis.verificationStatus}</div>

                <div className="text-sm text-muted-foreground">Overall Risk Score</div>
                <div className="flex items-center gap-2">
                  <div className="w-full bg-gray-200 rounded h-3 overflow-hidden">
                    <div className={`h-3 ${riskCategory.color}`} style={{ width: `${analysis.overallScore}%` }} />
                  </div>
                  <div className="w-10 text-sm">{analysis.overallScore}</div>
                </div>

                <div className="text-sm text-muted-foreground mt-2">Fraud Probability</div>
                <div className="font-semibold">{analysis.fraudProbability}%</div>

                <div className="mt-3">
                  <img src={`https://chart.googleapis.com/chart?cht=qr&chs=150x150&chl=${encodeURIComponent(analysis.fingerprint)}`} alt="qr" />
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-white/5 rounded">
                <div className="font-semibold mb-2">Flagged Issues</div>
                {analysis.flags.length ? (
                  <ul className="list-disc pl-5">
                    {analysis.flags.map((f) => <li key={f}>{f}</li>)}
                  </ul>
                ) : (
                  <div className="text-sm text-muted-foreground">No issues flagged.</div>
                )}
              </div>

              <div className="p-3 bg-white/5 rounded">
                <div className="font-semibold mb-2">Recommendations</div>
                {analysis.recommendations.length ? (
                  <ul className="list-decimal pl-5">
                    {analysis.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                ) : (
                  <div className="text-sm text-muted-foreground">No recommendations.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
