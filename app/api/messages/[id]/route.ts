import dbConnect from '@lib/dbConnect';
import MessageSchema from '@models/MessageSchema';
import { NextRequest, NextResponse } from 'next/server';


export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  const { status, readAt } = await req.json();
const { id } = await params;
  try {
    const message = await MessageSchema.findByIdAndUpdate(
      id,
      { status, readAt },
      { new: true }
    );

    if (!message) {
      return NextResponse.json(
        { error: 'Message not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(message);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update message' },
      { status: 500 }
    );
  }
}