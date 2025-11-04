
import { NextResponse } from 'next/server';

export function middleware(request) {
  // Removed server-side protection to allow client-side auth handling
  // Protection is now handled in the dashboard component via useRedirectIfLoggedOut hook
}
