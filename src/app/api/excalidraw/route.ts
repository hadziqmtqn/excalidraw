import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const files = await db.excalidrawFile.findMany({
      orderBy: {
        updatedAt: 'desc'
      }
    });

    // Parse JSON data for each file
    const filesWithParsedData = files.map(file => ({
      ...file,
      data: JSON.parse(file.data)
    }));

    return NextResponse.json(filesWithParsedData);
  } catch (error) {
    console.error('Error fetching files:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, data, isPublic } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    // Ensure proper default data structure
    const defaultData = data || {
      elements: [],
      appState: {
        collaborators: [],
        currentItemStrokeColor: "#000000",
        currentItemBackgroundColor: "transparent",
        currentItemFillStyle: "solid",
        currentItemStrokeWidth: 1,
        currentItemStrokeStyle: "solid",
        currentItemRoughness: 0,
        currentItemOpacity: 100,
        viewBackgroundColor: "#ffffff",
        gridSize: null,
        zoom: { value: 1 },
        scrollX: 0,
        scrollY: 0,
      },
      files: {},
      appStateVersion: 1
    };

    const newFile = await db.excalidrawFile.create({
      data: {
        title,
        description: description || null,
        data: JSON.stringify(defaultData),
        thumbnail: null,
        isPublic: isPublic || false,
      },
    });

    // Parse data for response
    const responseFile = {
      ...newFile,
      data: JSON.parse(newFile.data)
    };

    return NextResponse.json(responseFile, { status: 201 });
  } catch (error) {
    console.error('Error creating file:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}