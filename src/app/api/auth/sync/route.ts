import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { createServerSupabase } from '@/lib/supabase';

// POST /api/auth/sync — Sync Clerk user to Supabase profile
export async function POST() {
  console.log('[SYNC] ========= Sync API called =========');

  try {
    const { userId } = await auth();
    console.log('[SYNC] Clerk userId:', userId);

    if (!userId) {
      console.log('[SYNC] No userId - returning 401');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await currentUser();
    console.log('[SYNC] Clerk user:', user?.firstName, user?.lastName, user?.emailAddresses?.[0]?.emailAddress);

    if (!user) {
      console.log('[SYNC] No user object - returning 404');
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const supabase = createServerSupabase();

    // Check if profile already exists
    const { data: existingProfile, error: selectError } = await supabase
      .from('profiles')
      .select('id, is_onboarded')
      .eq('clerk_id', userId)
      .single();

    console.log('[SYNC] Existing profile check:', { existingProfile, selectError: selectError?.message });

    if (existingProfile) {
      console.log('[SYNC] Profile already exists, returning');
      return NextResponse.json({
        profile: existingProfile,
        isNew: false,
      });
    }

    // Create new profile from Clerk user data
    const profileData = {
      clerk_id: userId,
      full_name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Developer',
      username: user.username || null,
      email: user.emailAddresses?.[0]?.emailAddress || null,
      avatar_url: user.imageUrl || null,
      is_onboarded: false,
    };
    console.log('[SYNC] Inserting new profile:', profileData);

    const { data: newProfile, error } = await supabase
      .from('profiles')
      .insert(profileData)
      .select()
      .single();

    if (error) {
      console.error('[SYNC] ERROR inserting profile:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    console.log('[SYNC] ✅ Profile created successfully:', newProfile?.id);
    return NextResponse.json({
      profile: newProfile,
      isNew: true,
    });
  } catch (err) {
    console.error('[SYNC] UNEXPECTED ERROR:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
