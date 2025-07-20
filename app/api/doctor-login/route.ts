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

    // Fetch doctor with password for verification
    const doctor = await Doctor.findOne({ email }).select('+password');

    if (!doctor || !(await doctor.comparePassword(password))) {
      return NextResponse.json(
        { success: false, error: 'Email or password is incorrect.' },
        { status: 401 }
      );
    }

    // Convert to plain object and remove password
    const doctorObj = doctor.toObject();
    delete doctorObj.password;

    return NextResponse.json({
      success: true,
      doctor: doctorObj,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error.' },
      { status: 500 }
    );
  }
}

