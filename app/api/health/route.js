import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';

export async function GET() {
  try {
    await dbConnect();
    return NextResponse.json({
      status: 'ok',
      message: 'Application and database are reachable.',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json(
      {
        status: 'error',
        message: 'Database connection failed.',
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
