export async function GET() {
  try {
    const backendUrl = process.env.FRAUD_BACKEND_URL || 'http://localhost:3001';

    const response = await fetch(`${backendUrl}/api/dashboard`, {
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
    console.error('[v0] Dashboard fetch error:', error);
    // Return mock data on error for graceful degradation
    return Response.json({
      totalAnalyzed: 0,
      avgRiskScore: 0,
      riskDistribution: { critical: 0, high: 0, medium: 0, low: 0 },
      certificatesWithDuplicates: 0,
      suspiciousPatterns: 0,
    });
  }
}
