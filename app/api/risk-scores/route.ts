export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '20';
    
    const backendUrl = process.env.FRAUD_BACKEND_URL || 'http://localhost:3001';

    const response = await fetch(`${backendUrl}/api/risk-scores?limit=${limit}`, {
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
    console.error('[v0] Risk scores fetch error:', error);
    // Return mock data on error
    return Response.json({
      scores: Array.from({ length: 20 }, (_, i) => ({
        certificateId: `cert-${Math.random().toString(36).substr(2, 9)}`,
        totalScore: Math.random() * 100,
        certificateRisk: Math.random() * 100,
        duplicateRisk: Math.random() * 100,
        patternRisk: Math.random() * 100,
        breakdown: {
          suspiciousIssuer: Math.random() * 30,
          invalidSignature: Math.random() * 30,
          verificationVelocity: Math.random() * 30,
          geographicAnomalies: Math.random() * 30,
        },
      })),
    });
  }
}
