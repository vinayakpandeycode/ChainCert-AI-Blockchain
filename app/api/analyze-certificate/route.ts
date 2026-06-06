export async function POST(request: Request) {
  try {
    const body = await request.json();

    const backendUrl = process.env.FRAUD_BACKEND_URL || 'http://localhost:3001';

    const response = await fetch(`${backendUrl}/api/analyze-certificate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Backend returned status ${response.status}`);
    }

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    console.error('[v0] Fraud analysis error:', error);
    return Response.json(
      { error: 'Failed to analyze certificate', details: String(error) },
      { status: 500 }
    );
  }
}
