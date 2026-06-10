export async function POST(request: Request) {
  try {
    const body = await request.json();

    return Response.json({
      certificateId: crypto.randomUUID(),
      fingerprint: body.fingerprint || 'demo-fingerprint',
      overallScore: 25,
      fraudProbability: 12,
      verificationStatus: 'Verified',
      flags: [],
      recommendations: [
        'Certificate appears valid',
        'No suspicious activity detected',
      ],
    });
  } catch (error) {
    return Response.json(
      { error: 'Analysis failed' },
      { status: 500 }
    );
  }
}