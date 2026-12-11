import { NextResponse } from 'next/server';

/**
 * CORS helper for Rec'd Club Companion Chrome Extension.
 * Allows requests from Chrome Extension origins, Rec'd Club domains, and local dev.
 */
export function getCorsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin') || '';
  
  // Allow chrome-extension://, localhost, recdclub.in, and Vercel preview domains
  const isAllowed = 
    origin.startsWith('chrome-extension://') ||
    origin.includes('localhost') ||
    origin.includes('127.0.0.1') ||
    origin.endsWith('recdclub.in') ||
    origin.endsWith('.vercel.app');

  const allowedOrigin = isAllowed ? origin : (process.env.EXTENSION_ORIGIN || '*');

  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, apikey',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400',
  };
}

/**
 * Handles CORS OPTIONS preflight requests.
 */
export function handleCorsPreflight(request: Request): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

/**
 * Wraps a JSON response with CORS headers.
 */
export function jsonWithCors(data: any, request: Request, init?: ResponseInit): NextResponse {
  const headers = new Headers(init?.headers);
  const corsHeaders = getCorsHeaders(request);
  
  Object.entries(corsHeaders).forEach(([k, v]) => {
    headers.set(k, v);
  });

  return NextResponse.json(data, {
    ...init,
    headers,
  });
}
