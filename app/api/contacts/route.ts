import dbConnect from '@lib/dbConnect';
import Doctor from '@models/DoctorSchema';
import { on } from 'events';
import { NextResponse } from 'next/server';


export async function GET() {
  await dbConnect();

  try {
    const doctors = await Doctor.find({}, 'id firstName lastName specialty image').lean();

    const formattedDoctors = doctors.map((doc) => ({
      id: doc.id,
      name: `${doc.firstName} ${doc.lastName}`,
      specialty: doc.specialty || '',
      image: doc.image || '',
      online: true,
    }));

    return NextResponse.json(formattedDoctors);
  } catch (error) {
    console.error('Error fetching doctors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch doctors' },
      { status: 500 }
    );
  }
}
