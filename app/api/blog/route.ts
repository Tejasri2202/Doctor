import { NextResponse } from 'next/server';
import dbConnect from '@lib/dbConnect';
import Doctor from '@models/DoctorSchema';

// Format date as MM/DD/YYYY
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US').format(new Date(date));
};

// POST: Add blog item
export async function POST(req: Request) {
  await dbConnect();

  try {
    const { doctorId,  title, subtitle, tags, readTime } = await req.json();
    
    if (!doctorId || !title || !subtitle || !readTime) {
      return NextResponse.json(
        { success: false, message: 'doctorId, imageUrl, title, subtitle, and readTime are required' },
        { status: 400 }
      );
    }

    const doctor = await Doctor.findOne({ id: doctorId });
    if (!doctor) {
      return NextResponse.json({ success: false, message: 'Doctor not found' }, { status: 404 });
    }

    const newBlog = {
      title,
      subtitle,
      tags: Array.isArray(tags) ? tags : [],
      readTime,
      createdAt: new Date(),
    };

    doctor.blog.push(newBlog);
    await doctor.save();

    return NextResponse.json({ success: true, blog: doctor.blog });
  } catch (error) {
    console.error('Error adding blog item:', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}

// GET: Get all blog items for a doctor (doctorId in body)
export async function GET(req: Request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get('doctorId');

    if (!doctorId) {
      return NextResponse.json(
        { success: false, message: 'doctorId is required in query params' },
        { status: 400 }
      );
    }

    const doctor = await Doctor.findOne({ id: doctorId }).select('blog');
    if (!doctor) {
      return NextResponse.json({ success: false, message: 'Doctor not found' }, { status: 404 });
    }

    const formattedBlog = doctor.blog.map((item: any) => ({
      ...item.toObject(),
      createdAtFormatted: formatDate(item.createdAt),
    }));

    return NextResponse.json({ success: true, blog: formattedBlog });
  } catch (error) {
    console.error('Error fetching gallery:', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
