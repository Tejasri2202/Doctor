import dbConnect from '@lib/dbConnect';
import Doctor from '@models/DoctorSchema';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    await dbConnect();

    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    const id = pathParts[pathParts.length - 1];

    if (!id) {
      return NextResponse.json(
        { error: 'Doctor ID is required' },
        { status: 400 }
      );
    }

    // Find doctor by custom `id` field
    const doctor = await Doctor.findOne({ id });

    if (!doctor) {
      return NextResponse.json(
        { error: 'Doctor not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(doctor);
  } catch (error) {
    console.error('Error fetching doctor:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
