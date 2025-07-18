import { NextResponse } from 'next/server';
import dbConnect from '@lib/dbConnect';
import Doctor from '@models/DoctorSchema';

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    // Find doctor by email
    const doctor = await Doctor.findOne({ email }).select('+password');

    // If no doctor found or password doesn't match, return generic error
    if (!doctor || !(await doctor.comparePassword(password))) {
      return NextResponse.json(
        { success: false, error: 'Email or password is incorrect.' },
        { status: 401 }
      );
    }

    // Success: return minimal user info
    return NextResponse.json({
      success: true,
      doctor:doctor
      // user: {
      //   id: doctor.id,
      //   name: `${doctor.firstName} ${doctor.lastName}`,
      //   email: doctor.email,
      //   gender: doctor.gender,
      //   planType: doctor.planType,
      //   specialty: doctor.specialty || null,
      // },
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error.' },
      { status: 500 }
    );
  }
}
