import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createServerSupabase } from '@/lib/supabase';

// GET /api/profiles — fetch unswiped profiles
export async function GET(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServerSupabase();

  // Get current user's profile
  const { data: myProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('clerk_id', userId)
    .single();

  if (!myProfile) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
  }

  // Get swiped profile IDs
  const { data: swipedData } = await supabase
    .from('swipes')
    .select('swiped_id')
    .eq('swiper_id', myProfile.id);

  const swipedIds = swipedData?.map((s) => s.swiped_id) || [];
  const excludeIds = [myProfile.id, ...swipedIds];

  // Fetch unswiped profiles
  let query = supabase
    .from('profiles')
    .select(`
      *,
      skills:profile_skills(
        *,
        skill:skills(*)
      )
    `)
    .eq('is_onboarded', true)
    .order('created_at', { ascending: false })
    .limit(20);

  if (excludeIds.length > 0) {
    query = query.not('id', 'in', `(${excludeIds.join(',')})`);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// PUT /api/profiles — update own profile
export async function PUT(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const supabase = createServerSupabase();

  const { data, error } = await supabase
    .from('profiles')
    .update(body)
    .eq('clerk_id', userId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
