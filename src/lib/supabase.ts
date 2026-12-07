import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { MockPaper, TestAttempt, TopicProgress, UserProfile } from '../types';

// Support both Vite (VITE_*) and Next.js-style (NEXT_PUBLIC_*) env placeholders
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  '';

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project-id');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// --- Local persistence fallback keys (when Supabase is not yet configured) ---
const LS_PROFILE = 'vectorlab_profile_v1';
const LS_PROGRESS = 'vectorlab_progress_v1';
const LS_ATTEMPTS = 'vectorlab_attempts_v1';
const LS_PAPERS = 'vectorlab_papers_v1';

export async function fetchUserProfile(userId: string, email: string): Promise<UserProfile> {
  const defaultProfile: UserProfile = {
    id: userId,
    email,
    fullName: email ? email.split('@')[0] : 'Physics Scholar',
    college: 'National Institute of Technology',
    semesterBranch: 'Sem 1 • B.Tech Engineering',
    studyStreak: 5,
    targetExam: 'Engineering Physics End-Sem',
    targetScore: 92,
  };

  if (supabase && userId !== 'local-demo') {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      return {
        id: data.id,
        email: data.email || email,
        fullName: data.full_name || defaultProfile.fullName,
        college: data.college || defaultProfile.college,
        semesterBranch: data.semester_branch || defaultProfile.semesterBranch,
        studyStreak: data.study_streak ?? 1,
        targetExam: data.target_exam || defaultProfile.targetExam,
        targetScore: data.target_score ?? 90,
      };
    }

    // Create initial profile row if missing
    await supabase.from('profiles').upsert({
      id: userId,
      email,
      full_name: defaultProfile.fullName,
      college: defaultProfile.college,
      semester_branch: defaultProfile.semesterBranch,
      study_streak: 1,
      target_exam: defaultProfile.targetExam,
      target_score: defaultProfile.targetScore,
    });
    return defaultProfile;
  }

  try {
    const raw = localStorage.getItem(LS_PROFILE);
    if (raw) return { ...defaultProfile, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return defaultProfile;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  if (supabase && profile.id !== 'local-demo') {
    const { error } = await supabase.from('profiles').upsert({
      id: profile.id,
      email: profile.email,
      full_name: profile.fullName,
      college: profile.college,
      semester_branch: profile.semesterBranch,
      study_streak: profile.studyStreak,
      target_exam: profile.targetExam,
      target_score: profile.targetScore,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    return;
  }
  localStorage.setItem(LS_PROFILE, JSON.stringify(profile));
}

export async function fetchUserProgress(userId: string): Promise<Record<string, TopicProgress>> {
  if (supabase && userId !== 'local-demo') {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId);

    if (!error && data) {
      const map: Record<string, TopicProgress> = {};
      for (const row of data) {
        map[row.topic_id] = {
          topicId: row.topic_id,
          chapterId: row.chapter_id,
          completed: Boolean(row.completed),
          bookmarked: Boolean(row.bookmarked),
          simulationRuns: row.simulation_runs ?? 0,
        };
      }
      return map;
    }
  }

  try {
    const raw = localStorage.getItem(LS_PROGRESS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {};
}

export async function upsertTopicProgress(userId: string, item: TopicProgress): Promise<void> {
  if (supabase && userId !== 'local-demo') {
    await supabase.from('user_progress').upsert(
      {
        user_id: userId,
        topic_id: item.topicId,
        chapter_id: item.chapterId,
        completed: item.completed,
        bookmarked: item.bookmarked,
        simulation_runs: item.simulationRuns,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,topic_id' }
    );
    return;
  }

  try {
    const raw = localStorage.getItem(LS_PROGRESS);
    const map = raw ? JSON.parse(raw) : {};
    map[item.topicId] = item;
    localStorage.setItem(LS_PROGRESS, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export async function fetchTestAttempts(userId: string): Promise<TestAttempt[]> {
  if (supabase && userId !== 'local-demo') {
    const { data, error } = await supabase
      .from('test_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        paperId: r.paper_id,
        paperTitle: r.paper_title,
        sourceType: r.source_type,
        score: Number(r.score),
        maxScore: Number(r.max_score),
        timeTakenSeconds: r.time_taken_seconds,
        topicAccuracy: r.topic_accuracy || {},
        weakTopics: r.weak_topics || [],
        evaluations: r.answers_snapshot || [],
        createdAt: r.created_at,
      }));
    }
  }

  try {
    const raw = localStorage.getItem(LS_ATTEMPTS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

export async function saveTestAttempt(userId: string, attempt: TestAttempt): Promise<void> {
  if (supabase && userId !== 'local-demo') {
    await supabase.from('test_attempts').insert({
      user_id: userId,
      paper_id: attempt.paperId,
      paper_title: attempt.paperTitle,
      source_type: attempt.sourceType,
      score: attempt.score,
      max_score: attempt.maxScore,
      time_taken_seconds: attempt.timeTakenSeconds,
      topic_accuracy: attempt.topicAccuracy,
      weak_topics: attempt.weakTopics,
      answers_snapshot: attempt.evaluations,
    });
    return;
  }

  try {
    const raw = localStorage.getItem(LS_ATTEMPTS);
    const existing: TestAttempt[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(LS_ATTEMPTS, JSON.stringify([attempt, ...existing]));
  } catch {
    // ignore
  }
}

export async function fetchSavedPapers(userId: string): Promise<MockPaper[]> {
  if (supabase && userId !== 'local-demo') {
    const { data, error } = await supabase
      .from('mock_papers')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        title: r.title,
        sourceType: 'college_mock',
        durationMinutes: r.duration_minutes,
        totalMarks: r.total_marks,
        questions: r.questions,
        createdAt: r.created_at,
      }));
    }
  }

  try {
    const raw = localStorage.getItem(LS_PAPERS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

export async function saveMockPaper(userId: string, paper: MockPaper): Promise<void> {
  if (supabase && userId !== 'local-demo') {
    await supabase.from('mock_papers').insert({
      user_id: userId,
      title: paper.title,
      duration_minutes: paper.durationMinutes,
      total_marks: paper.totalMarks,
      questions: paper.questions,
    });
    return;
  }

  try {
    const raw = localStorage.getItem(LS_PAPERS);
    const existing: MockPaper[] = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((p) => p.id !== paper.id);
    localStorage.setItem(LS_PAPERS, JSON.stringify([paper, ...filtered]));
  } catch {
    // ignore
  }
}
