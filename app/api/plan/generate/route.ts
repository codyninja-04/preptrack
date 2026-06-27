import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';
import { getUserStats } from '@/lib/stats';
import { generateStudyPlan } from '@/lib/claude/generate-study-plan';

// POST /api/plan/generate — build a fresh study plan from the user's real stats,
// mark any previous plan as not current, and store the new one.
export async function POST() {
  const session = await getSessionContext();
  if (!session?.profile) {
    return NextResponse.json({ error: 'Finish onboarding first' }, { status: 400 });
  }

  const stats = await getUserStats(session.userId, session.profile);

  let markdown: string;
  try {
    markdown = await generateStudyPlan({
      targetCompanies: session.profile.target_companies ?? [],
      experienceLevel: session.profile.experience_level ?? 'entry',
      primaryLanguage: session.profile.primary_language,
      weeksAvailable: session.profile.weeks_available,
      studyHoursPerDay: session.profile.study_hours_per_day,
      topicCoverage: stats.topicCoverage,
      totalProblems: stats.totalProblems,
      weakTopics: stats.weakTopics,
    });
  } catch (err) {
    console.error('Plan generation failed', err);
    return NextResponse.json({ error: 'Could not generate the plan, try again' }, { status: 502 });
  }

  const supabase = createClient();

  // Only one current plan at a time, retire the rest for history.
  await supabase
    .from('study_plans')
    .update({ is_current: false })
    .eq('user_id', session.userId)
    .eq('is_current', true);

  const { data, error } = await supabase
    .from('study_plans')
    .insert({
      user_id: session.userId,
      plan_markdown: markdown,
      weeks: session.profile.weeks_available,
      target_companies: session.profile.target_companies ?? [],
      is_current: true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ plan: data });
}
