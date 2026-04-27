import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    // Get the authorization header from request
    const authHeader = request.headers.get('authorization');

    const response = await fetch(`${BACKEND_URL}/api/cv-analysis/upload`, {
      method: 'POST',
      headers: authHeader ? {
        'Authorization': authHeader,
      } : {},
      body: formData, // Pass FormData directly
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.detail || 'CV yükleme başarısız' },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('CV upload error:', error);
    return NextResponse.json(
      { error: 'CV yükleme sırasında bir hata oluştu' },
      { status: 500 }
    );
  }
}