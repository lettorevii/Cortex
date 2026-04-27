import { NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000"

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get job_id from query params
    const searchParams = request.nextUrl.searchParams
    const jobId = searchParams.get("job_id")

    if (!jobId) {
      return NextResponse.json({ error: "job_id is required" }, { status: 400 })
    }

    const response = await fetch(`${BACKEND_URL}/api/job-matching/match/export-csv?job_id=${jobId}`, {
      method: "GET",
      headers: {
        "Authorization": token,
      },
    })

    if (!response.ok) {
      const errorData = await response.json()
      return NextResponse.json(errorData, { status: response.status })
    }

    // Get the CSV blob
    const blob = await response.blob()

    // Return as streaming response
    return new NextResponse(blob, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": response.headers.get("Content-Disposition") || "attachment; filename=eslesme_raporu.csv",
      },
    })
  } catch (error) {
    console.error("CSV export error:", error)
    return NextResponse.json(
      { error: "CSV export failed", detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
