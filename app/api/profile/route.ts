import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { ExperienceLevel } from '@/lib/types';

// POST /api/profile — create or update the signed-in user's profile. Used by
// both onboarding and settings, so every field is optional on the way in.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const body = (await request.json()) as {
    target_companies?: string[];
    primary_language?: string;
    experience_level?: ExperienceLevel;
    target_role?: string;
    weeks_available?: number;
    study_hours_per_day?: number;
    onboarding_complete?: boolean;
  };

  const { data, error } = await supabase
    .from('user_profiles')
    .upsert(
      {
        user_id: user.id,
        updated_at: new Date().toISOString(),
        ...(body.target_companies !== undefined && { target_companies: body.target_companies }),
        ...(body.primary_language !== undefined && { primary_language: body.primary_language }),
        ...(body.experience_level !== undefined && { experience_level: body.experience_level }),
        ...(body.target_role !== undefined && { target_role: body.target_role }),
        ...(body.weeks_available !== undefined && { weeks_available: body.weeks_available }),
        ...(body.study_hours_per_day !== undefined && {
          study_hours_per_day: body.study_hours_per_day,
        }),
        ...(body.onboarding_complete !== undefined && {
          onboarding_complete: body.onboarding_complete,
        }),
      },
      { onConflict: 'user_id' }
    )
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ profile: data });
}
