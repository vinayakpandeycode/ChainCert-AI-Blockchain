export async function GET() {
  return Response.json({
    totalAnalyzed: 1245,
    avgRiskScore: 67.5,

    riskDistribution: {
      critical: 42,
      high: 128,
      medium: 356,
      low: 719,
    },

    certificatesWithDuplicates: 87,
    suspiciousPatterns: 54,

    recentActivity: [
      {
        id: 1,
        certificateId: "CERT-001",
        riskScore: 92,
        status: "Critical",
      },
      {
        id: 2,
        certificateId: "CERT-002",
        riskScore: 75,
        status: "High",
      },
      {
        id: 3,
        certificateId: "CERT-003",
        riskScore: 48,
        status: "Medium",
      },
    ],
  });
}