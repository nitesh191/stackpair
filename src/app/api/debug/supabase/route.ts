import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';

// GET /api/debug/supabase — Test Supabase connectivity
export async function GET() {
  console.log('[DEBUG] Testing Supabase connection...');
  console.log('[DEBUG] URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  console.log('[DEBUG] Has anon key:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  console.log('[DEBUG] Has service role key:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);

  const supabase = createServerSupabase();

  // Test 1: Check if profiles table exists
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id')
    .limit(1);

  console.log('[DEBUG] Profiles table test:', { data: profiles, error: profilesError?.message });

  // Test 2: Check if skills table exists and has data
  const { data: skills, error: skillsError, count } = await supabase
    .from('skills')
    .select('*', { count: 'exact', head: true });

  console.log('[DEBUG] Skills table test:', { count, error: skillsError?.message });

  return NextResponse.json({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    hasAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    hasServiceRoleKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    profilesTable: {
      exists: !profilesError,
      error: profilesError?.message || null,
      rowCount: profiles?.length || 0,
    },
    skillsTable: {
      exists: !skillsError,
      error: skillsError?.message || null,
      count: count || 0,
    },
  });
}
