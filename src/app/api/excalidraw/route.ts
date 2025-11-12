import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const files = await db.excalidrawFile.findMany({
      orderBy: {
        updatedAt: 'desc'
      }
    });

    return NextResponse.json(files);
  } catch (error) {
    console.error('Error fetching excalidraw files:', error);
    return NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, data, thumbnail, isPublic } = body;

    if (!title || !data) {
      return NextResponse.json(
        { error: 'Title and data are required' },
        { status: 400 }
      );
    }

    const newFile = await db.excalidrawFile.create({
      data: {
        title,
        description: description || null,
        data,
        thumbnail: thumbnail || null,
        isPublic: isPublic || false
      }
    });

    return NextResponse.json(newFile, { status: 201 });
  } catch (error) {
    console.error('Error creating excalidraw file:', error);
    return NextResponse.json(
      { error: 'Failed to create file' },
      { status: 500 }
    );
  }
}