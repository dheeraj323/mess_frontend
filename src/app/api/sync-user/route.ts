import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('[API Backend] User data received from frontend:', body);

    // Backend endpoint logic to process / persist user data
    return NextResponse.json({
      success: true,
      message: 'User data transferred to backend successfully',
      data: body,
    });
  } catch (error) {
    console.error('[API Backend] Error processing user data transfer:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to process user data transfer' },
      { status: 500 }
    );
  }
}
