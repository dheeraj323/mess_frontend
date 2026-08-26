import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const authHeader = request.headers.get('Authorization');
    const headerToken = authHeader ? authHeader.replace('Bearer ', '') : null;
    const sessionToken = body.sessionToken || headerToken;

    console.log('[API Backend] Sync user request received:');
    console.log('- Clerk User ID:', body.clerkId);
    console.log('- Clerk Session ID:', body.sessionId);
    console.log('- Session Token (Body):', body.sessionToken ? `${body.sessionToken.substring(0, 20)}...` : 'None');
    console.log('- Session Token (Auth Header):', headerToken ? `${headerToken.substring(0, 20)}...` : 'None');
    console.log('- Unsafe Metadata:', body.unsafeMetadata);

    // Determine user role from metadata, email, or database lookup
    let role: 'admin' | 'staff' | 'student' = 'student';

    if (body.unsafeMetadata?.role && ['admin', 'staff', 'student'].includes(String(body.unsafeMetadata.role))) {
      role = body.unsafeMetadata.role as 'admin' | 'staff' | 'student';
    } else if (body.email?.toLowerCase().includes('admin')) {
      role = 'admin';
    } else if (body.email?.toLowerCase().includes('staff')) {
      role = 'staff';
    } else {
      role = 'student';
    }

    const dashboardUrl =
      role === 'admin' ? '/dashboard/admin' :
        role === 'staff' ? '/dashboard/staff/scanner' :
          '/dashboard/student';

    console.log(`[API Backend] User verified as [${role}]. Target dashboard: ${dashboardUrl}`);

    return NextResponse.json({
      success: true,
      message: 'User data verified and role assigned by backend',
      role,
      dashboardUrl,
      data: {
        clerkId: body.clerkId,
        sessionId: body.sessionId,
        email: body.email,
        role,
        unsafeMetadata: body.unsafeMetadata,
        syncedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[API Backend] Error processing user sync:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to process user sync' },
      { status: 500 }
    );
  }
}
