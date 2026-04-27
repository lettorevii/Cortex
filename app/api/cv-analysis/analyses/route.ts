import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '1';
    const pageSize = searchParams.get('page_size') || '10';

    const authHeader = request.headers.get('authorization');

    const response = await fetch(
      `${BACKEND_URL}/api/cv-analysis/analyses?page=${page}&page_size=${pageSize}`,
      {
        method: 'GET',
        headers: authHeader ? {
          'Authorization': authHeader,
        } : {},
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: errorData.detail || 'Analizler yüklenirken hata oluştu' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('CV analyses fetch error:', error);
    return NextResponse.json(
      { error: 'Analizler alınırken bir hata oluştu' },
      { status: 500 }
    );
  }
}
