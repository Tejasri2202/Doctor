import { NextResponse } from 'next/server';
import MessageSchema from '@models/MessageSchema';
import dbConnect from '@lib/dbConnect';

export async function GET(req: Request) {
  await dbConnect();
  
  const { searchParams } = new URL(req.url);
  const user1 = searchParams.get('user1');
  const user2 = searchParams.get('user2');

  const messages = await MessageSchema.find({
    $or: [
      { senderId: user1, receiverId: user2 },
      { senderId: user2, receiverId: user1 }
    ]
  }).sort({ timestamp: 1 });

  return NextResponse.json(messages);
}