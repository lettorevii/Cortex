import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authHeader = request.headers.get('authorization');

    const response = await fetch(`${BACKEND_URL}/api/cv-analysis/analyses/${id}`, {
      method: 'GET',
      headers: authHeader ? {
        'Authorization': authHeader,
      } : {},
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.detail || 'Analiz bulunamadı' },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('CV analysis fetch error:', error);
    return NextResponse.json(
      { error: 'Analiz alınırken bir hata oluştu' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authHeader = request.headers.get('authorization');

    const response = await fetch(`${BACKEND_URL}/api/cv-analysis/analyses/${id}`, {
      method: 'DELETE',
      headers: authHeader ? {
        'Authorization': authHeader,
      } : {},
    });

    if (!response.ok) {
      const data = await response.json();
      return NextResponse.json(
        { error: data.detail || 'Silme işlemi başarısız' },
        { status: response.status }
      );
    }

    return NextResponse.json({ message: 'Analiz başarıyla silindi' });
  } catch (error) {
    console.error('CV analysis delete error:', error);
    return NextResponse.json(
      { error: 'Analiz silinirken bir hata oluştu' },
      { status: 500 }
    );
  }
}
