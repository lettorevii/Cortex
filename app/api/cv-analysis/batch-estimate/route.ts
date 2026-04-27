import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const fileCount = searchParams.get("file_count")

    if (!fileCount) {
      return NextResponse.json({ error: "file_count is required" }, { status: 400 })
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/cv-analysis/batch-estimate?file_count=${fileCount}`,
      {
        method: "POST",
        headers: {
          Authorization: authHeader,
        },
      }
    )

    if (!response.ok) {
      const error = await response.json()
      return NextResponse.json(error, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Batch estimate error:", error)
    return NextResponse.json(
      { error: "Failed to calculate estimate" },
      { status: 500 }
    )
  }
}
