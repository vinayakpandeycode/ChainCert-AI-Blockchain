export async function GET() {
  try {
    const backendUrl = process.env.FRAUD_BACKEND_URL || 'http://localhost:3001';

    const response = await fetch(`${backendUrl}/api/ml-metrics`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Backend returned status ${response.status}`);
    }

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    console.error('[v0] ML metrics fetch error:', error);
    // Return mock data on error
    return Response.json({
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
  }
}
