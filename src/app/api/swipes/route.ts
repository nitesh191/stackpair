import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createServerSupabase } from '@/lib/supabase';

// POST /api/swipes — record a swipe + optionally send friend request
export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { swiped_id, direction } = await request.json();

  if (!swiped_id || !direction || !['left', 'right'].includes(direction)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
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

  // Record the swipe
  const { error: swipeError } = await supabase.from('swipes').insert({
    swiper_id: myProfile.id,
    swiped_id,
    direction,
  });

  if (swipeError) {
    return NextResponse.json({ error: swipeError.message }, { status: 500 });
  }

  // If right swipe, create friend request
  if (direction === 'right') {
    const { error: requestError } = await supabase.from('friend_requests').insert({
      sender_id: myProfile.id,
      receiver_id: swiped_id,
      status: 'pending',
    });

    if (requestError && !requestError.message.includes('duplicate')) {
      return NextResponse.json({ error: requestError.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Swiped right, friend request sent' });
  }

  return NextResponse.json({ message: 'Swiped left' });
}
