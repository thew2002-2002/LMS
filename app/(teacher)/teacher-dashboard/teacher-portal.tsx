'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type IconName = 'home' | 'calendar' | 'users' | 'tasks' | 'review' | 'video' | 'wallet' | 'logout' | 'arrow' | 'spark' | 'external' | 'clock';

const iconPaths: Record<IconName, string[]> = {
  home: ['M3 10.5 12 3l9 7.5', 'M5.5 9.5V21h13V9.5', 'M9 21v-7h6v7'],
  calendar: ['M7 3v4', 'M17 3v4', 'M4 8h16', 'M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z', 'm8 13 2 2 5-5'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  tasks: ['M9 4h6l1 2h3v15H5V6h3l1-2Z', 'M9 11h6', 'M9 15h6', 'm9 8 1 1 2-2'],
  review: ['M4 4h16v16H4z', 'M8 9h8', 'M8 13h5', 'm8 17 2 2 5-5'],
  video: ['m3 7 11 5-11 5V7Z', 'M14 10l7-4v12l-7-4', 'M3 5h11v14H3z'],
  wallet: ['M4 6.5h15a1 1 0 0 1 1 1V19H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14', 'M20 11h-5a2 2 0 0 0 0 4h5', 'M15.5 13h.01'],
  logout: ['M10 17l5-5-5-5', 'M15 12H3', 'M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7'],
  arrow: ['M5 12h14', 'm13 6 6 6-6 6'],
  spark: ['m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z'],
  external: ['M14 4h6v6', 'm20 4-10 10', 'M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6'],
  clock: ['M12 8v4l3 2', 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z'],
};

function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

type TeacherSubject = { id: number; subject_name: string; subject_code: string };
type TeacherClass = {
  id: number;
  class_date: string;
  start_time: string;
  end_time: string;
  grade: string;
  zoom_link: string | null;
  subject_id: number | null;
  subject_name: string | null;
  subject_code: string | null;
};
type TeacherStudent = {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  grade: string | null;
  subjects: { id: number; name: string; code: string }[];
};
type TeacherAssignment = {
  id: number;
  title: string;
  description: string | null;
  due_date: string | null;
  type: string | null;
};
type TeacherSubmission = {
  id: number;
  assignment_id: number;
  file_url: string | null;
  submitted_at: string | null;
  marks: number | null;
  feedback: string | null;
  assignment_title: string;
  student_name: string;
  student_grade: string | null;
};
type TeacherLecture = {
  id: number;
  title: string;
  lecture_date: string;
  zoom_link: string | null;
  recording_url: string | null;
};
type TeacherPortalData = {
  teacher: {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    address: string | null;
    qualification: string | null;
    classSchedule: string | null;
    fees: number | string | null;
  };
  subjects: TeacherSubject[];
  classes: TeacherClass[];
  students: TeacherStudent[];
  assignments: TeacherAssignment[];
  submissions: TeacherSubmission[];
  lectures: TeacherLecture[];
  salaryHistory: never[];
};

const navItems: { label: string; href: string; icon: IconName }[] = [
  { label: 'Overview', href: '#overview', icon: 'home' },
  { label: 'Lectures & timetable', href: '#lectures', icon: 'calendar' },
  { label: 'My students', href: '#students', icon: 'users' },
  { label: 'Assignments & quizzes', href: '#assignments', icon: 'tasks' },
  { label: 'Evaluate submissions', href: '#submissions', icon: 'review' },
  { label: 'Recordings', href: '#recordings', icon: 'video' },
  { label: 'Salary', href: '#salary', icon: 'wallet' },
];

function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
}

function formatDate(
  value: string | null | undefined,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
): string {
  if (!value) return 'Date to be confirmed';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-LK', options).format(date);
}

function formatTime(value: string): string {
  const [hour, minute] = value.split(':').map(Number);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return value;
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
}

function classIsUpcoming(item: TeacherClass): boolean {
  const timestamp = new Date(`${item.class_date}T${item.start_time}`).getTime();
  return !Number.isNaN(timestamp) && timestamp >= Date.now();
}

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('');
}

function money(value: number | string | null): string {
  const amount = Number(value);
  return value !== null && Number.isFinite(amount)
    ? new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 }).format(amount)
    : 'Not set';
}

function EmptyState({ title, children }: { title: string; children: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 px-5 py-8 text-center">
      <span className="mx-auto mb-3 grid size-11 place-items-center rounded-2xl bg-orange-100 text-orange-600"><Icon name="spark" /></span>
      <p className="font-bold text-neutral-800">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-neutral-500">{children}</p>
    </div>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-5">
      <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-600">{eyebrow}</p>
      <h2 className="text-xl font-black tracking-tight text-neutral-900">{title}</h2>
    </div>
  );
}

export default function TeacherPortal() {
  const router = useRouter();
  const [portal, setPortal] = useState<TeacherPortalData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [savingSubmission, setSavingSubmission] = useState<number | null>(null);
  const [savingRecording, setSavingRecording] = useState<number | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const fetchPortal = useCallback(async () => {
    const response = await fetch('/api/teacher-portal', { cache: 'no-store' });
    const data = await response.json() as TeacherPortalData | { message?: string };

    if (response.status === 401) {
      router.replace('/login');
      throw new Error('Please sign in as a teacher.');
    }

    if (!response.ok) {
      throw new Error('message' in data ? data.message || 'Unable to load your dashboard.' : 'Unable to load your dashboard.');
    }

    return data as TeacherPortalData;
  }, [router]);

  useEffect(() => {
    let active = true;
    fetchPortal()
      .then((data) => {
        if (active) {
          setPortal(data);
          setError('');
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load your dashboard.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchPortal]);

  const upcomingClasses = useMemo(
    () => (portal?.classes ?? []).filter(classIsUpcoming).slice(0, 5),
    [portal?.classes]
  );
  const pendingSubmissions = portal?.submissions.filter((submission) => submission.marks === null).length ?? 0;

  async function refreshPortal() {
    setPortal(await fetchPortal());
  }

  async function createTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsCreatingTask(true);
    setNotice('');
    setError('');
    const form = event.currentTarget;
    const values = new FormData(form);

    try {
      const response = await fetch('/api/teacher-portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: values.get('title'),
          description: values.get('description'),
          due_date: values.get('due_date'),
          type: values.get('type'),
        }),
      });
      const data = await response.json() as { message?: string };
      if (!response.ok) throw new Error(data.message || 'Unable to create the task.');
      setNotice(data.message || 'Task created successfully.');
      form.reset();
      await refreshPortal();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Unable to create the task.');
    } finally {
      setIsCreatingTask(false);
    }
  }

  async function evaluateSubmission(event: React.FormEvent<HTMLFormElement>, submissionId: number) {
    event.preventDefault();
    setSavingSubmission(submissionId);
    setNotice('');
    const values = new FormData(event.currentTarget);

    try {
      const response = await fetch('/api/teacher-submissions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submission_id: submissionId,
          marks: values.get('marks'),
          feedback: values.get('feedback'),
        }),
      });
      const data = await response.json() as { message?: string };
      if (!response.ok) throw new Error(data.message || 'Unable to save the evaluation.');
      setNotice(data.message || 'Evaluation saved.');
      await refreshPortal();
    } catch (evaluationError) {
      setError(evaluationError instanceof Error ? evaluationError.message : 'Unable to save the evaluation.');
    } finally {
      setSavingSubmission(null);
    }
  }

  async function saveRecording(event: React.FormEvent<HTMLFormElement>, lectureId: number) {
    event.preventDefault();
    setSavingRecording(lectureId);
    setNotice('');
    const values = new FormData(event.currentTarget);

    try {
      const response = await fetch('/api/teacher-recordings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lecture_id: lectureId,
          recording_url: values.get('recording_url'),
        }),
      });
      const data = await response.json() as { message?: string };
      if (!response.ok) throw new Error(data.message || 'Unable to save the recording link.');
      setNotice(data.message || 'Recording link saved.');
      await refreshPortal();
    } catch (recordingError) {
      setError(recordingError instanceof Error ? recordingError.message : 'Unable to save the recording link.');
    } finally {
      setSavingRecording(null);
    }
  }

  async function signOut() {
    setIsSigningOut(true);
    try {
      const response = await fetch('/api/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Unable to sign out. Please try again.');
      router.replace('/login');
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'Unable to sign out.');
      setIsSigningOut(false);
    }
  }

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f7f6] text-neutral-600">
        <div className="text-center">
          <span className="mx-auto mb-4 block size-10 animate-spin rounded-full border-4 border-orange-200 border-t-[#f97316]" />
          <p className="text-sm font-semibold">Loading your teaching dashboard…</p>
        </div>
      </main>
    );
  }

  if (!portal) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f7f6] px-5">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-black">We couldn&apos;t load your dashboard</h1>
          <p className="mt-2 text-sm leading-6 text-neutral-500">{error || 'Please try again.'}</p>
          <button onClick={() => { setIsLoading(true); void refreshPortal().catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : 'Unable to load dashboard.')).finally(() => setIsLoading(false)); }} className="mt-5 rounded-xl bg-[#f97316] px-5 py-3 text-sm font-bold text-white hover:bg-orange-600">
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f6] text-neutral-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#1f2937] px-5 py-6 text-white lg:flex">
        <a href="#overview" className="flex items-center gap-3 px-2 text-base font-black tracking-tight">
          <span className="grid size-10 place-items-center rounded-xl bg-[#f97316] text-lg">L</span>
          LEARNSPACE
        </a>
        <p className="mt-12 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">Teacher workspace</p>
        <nav className="mt-3 space-y-1">
          {navItems.map((item, index) => (
            <a key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${index === 0 ? 'bg-[#f97316] text-white' : 'text-white/65 hover:bg-white/10 hover:text-white'}`}>
              <Icon name={item.icon} className="size-[18px]" />
              {item.label}
            </a>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
          <span className="mb-3 grid size-9 place-items-center rounded-xl bg-orange-500/20 text-orange-300"><Icon name="spark" className="size-4" /></span>
          <p className="text-sm font-bold">Make an impact</p>
          <p className="mt-1 text-xs leading-5 text-white/55">A thoughtful lesson can change a student&apos;s day.</p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-neutral-200/80 bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-9">
            <a href="#overview" className="flex items-center gap-2 font-black tracking-tight lg:hidden">
              <span className="grid size-9 place-items-center rounded-xl bg-[#f97316] text-white">L</span> LEARNSPACE
            </a>
            <p className="hidden text-sm font-semibold text-neutral-500 lg:block">Teacher workspace</p>
            <nav aria-label="Quick navigation" className="hidden items-center gap-4 overflow-x-auto text-xs font-semibold text-neutral-500 md:flex lg:hidden">
              {navItems.slice(0, 4).map((item) => <a key={item.href} href={item.href} className="whitespace-nowrap hover:text-orange-600">{item.label}</a>)}
            </nav>
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold">{portal.teacher.name}</p>
                <p className="text-xs text-neutral-500">{portal.teacher.qualification || 'Teacher'}</p>
              </div>
              <span className="grid size-10 place-items-center rounded-full bg-orange-100 text-sm font-black text-orange-700">{initials(portal.teacher.name)}</span>
              <button onClick={signOut} disabled={isSigningOut} className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-xs font-bold text-neutral-600 transition hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-60">
                <Icon name="logout" className="size-4" /><span className="hidden sm:inline">{isSigningOut ? 'Signing out…' : 'Sign out'}</span>
              </button>
            </div>
          </div>
          <nav aria-label="Mobile quick navigation" className="flex gap-4 overflow-x-auto border-t border-neutral-100 px-4 py-3 text-xs font-semibold text-neutral-500 md:hidden">
            {navItems.slice(0, 5).map((item) => <a key={item.href} href={item.href} className="whitespace-nowrap hover:text-orange-600">{item.label}</a>)}
          </nav>
        </header>

        <main className="mx-auto max-w-[1500px] space-y-8 px-4 py-7 sm:px-7 sm:py-9 lg:px-9">
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          {notice && <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">{notice}</p>}

          <section id="overview" className="relative overflow-hidden rounded-[1.75rem] bg-[#1f2937] px-6 py-8 text-white shadow-xl shadow-neutral-300/40 sm:px-9 sm:py-10">
            <div className="pointer-events-none absolute -right-10 -top-32 size-80 rounded-full border-[48px] border-orange-500/15" />
            <div className="relative flex items-center justify-between gap-6">
              <div className="max-w-2xl">
                <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-orange-200"><Icon name="spark" className="size-4" /> Your teaching workspace</p>
                <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">Welcome, {portal.teacher.name}!</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
                  Manage your classes, support your students, and keep every learning moment on track.
                </p>
                <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
                  {portal.teacher.qualification && <span className="rounded-full border border-white/15 bg-white/5 px-3 py-2">{portal.teacher.qualification}</span>}
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-2">{portal.subjects.length} subject{portal.subjects.length === 1 ? '' : 's'}</span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-2">{portal.teacher.email}</span>
                </div>
              </div>
              <div className="hidden shrink-0 rounded-3xl border border-white/10 bg-white/5 p-6 text-right md:block">
                <p className="text-xs font-bold uppercase tracking-widest text-white/45">Expected fee</p>
                <p className="mt-2 text-2xl font-black text-orange-300">{money(portal.teacher.fees)}</p>
                <p className="mt-1 text-xs text-white/45">As entered in your profile</p>
              </div>
            </div>
          </section>

          <section aria-label="Teacher summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard icon="calendar" label="Upcoming lectures" value={String(upcomingClasses.length)} caption="Classes on your schedule" />
            <SummaryCard icon="users" label="My students" value={String(portal.students.length)} caption="Enrolled in your subjects" />
            <SummaryCard icon="tasks" label="Tasks created" value={String(portal.assignments.length)} caption="Assignments and quizzes" />
            <SummaryCard icon="review" label="To evaluate" value={String(pendingSubmissions)} caption="Student submissions awaiting marks" />
          </section>

          <section id="lectures" className="grid scroll-mt-24 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionTitle eyebrow="Teaching schedule" title="Upcoming lectures" />
              {upcomingClasses.length === 0 ? (
                <EmptyState title="No upcoming classes" >Your scheduled classes and Zoom links will appear here.</EmptyState>
              ) : (
                <div className="space-y-3">
                  {upcomingClasses.map((item) => (
                    <article key={item.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-neutral-100 p-4">
                      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-orange-50 text-center">
                        <span className="text-[10px] font-bold uppercase text-orange-700">{formatDate(item.class_date, { month: 'short' })}</span>
                        <span className="-mt-1 text-lg font-black">{formatDate(item.class_date, { day: 'numeric' })}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{item.subject_name || 'Class'}</p>
                        <p className="mt-1 text-xs text-neutral-500">{formatTime(item.start_time)} – {formatTime(item.end_time)} · {item.grade}</p>
                      </div>
                      {safeHttpUrl(item.zoom_link) ? (
                        <a href={safeHttpUrl(item.zoom_link)!} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-bold text-neutral-700 hover:border-orange-300 hover:text-orange-700">Open Zoom <Icon name="external" className="size-3.5" /></a>
                      ) : <span className="text-xs font-medium text-neutral-400">No Zoom link</span>}
                    </article>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionTitle eyebrow="Your availability" title="Class timetable" />
              {portal.teacher.classSchedule && <p className="mb-4 rounded-xl bg-orange-50 px-4 py-3 text-sm leading-6 text-orange-900"><span className="font-bold">Availability: </span>{portal.teacher.classSchedule}</p>}
              {portal.classes.length === 0 ? (
                <EmptyState title="No classes scheduled yet">Your administrator&apos;s class schedule will be shown here once classes are assigned.</EmptyState>
              ) : (
                <div className="space-y-2">
                  {portal.classes.slice(0, 6).map((item) => (
                    <div key={item.id} className="flex items-center gap-3 rounded-xl border border-neutral-100 px-3 py-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-neutral-100 text-neutral-600"><Icon name="clock" className="size-4" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.subject_name || 'Class'} · {item.grade}</p>
                        <p className="mt-1 text-xs text-neutral-500">{formatDate(item.class_date)} · {formatTime(item.start_time)}–{formatTime(item.end_time)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section id="students" className="scroll-mt-24 rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
            <SectionTitle eyebrow="Your classes" title="My students" />
            {portal.students.length === 0 ? (
              <EmptyState title="No enrolled students yet">Students registered in your subjects will be listed here with their contact details.</EmptyState>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead>
                    <tr className="border-b border-neutral-100 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                      <th className="pb-3 pr-4">Student</th><th className="pb-3 pr-4">Grade</th><th className="pb-3 pr-4">Subject(s)</th><th className="pb-3 pr-4">Email</th><th className="pb-3">Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portal.students.map((student) => (
                      <tr key={student.id} className="border-b border-neutral-50 last:border-0">
                        <td className="py-4 pr-4"><span className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-orange-100 text-xs font-black text-orange-700">{initials(student.full_name)}</span><span className="text-sm font-bold">{student.full_name}</span></span></td>
                        <td className="py-4 pr-4 text-sm text-neutral-600">{student.grade || '—'}</td>
                        <td className="py-4 pr-4"><div className="flex flex-wrap gap-1">{student.subjects.map((subject) => <span key={subject.id} className="rounded-full bg-orange-50 px-2 py-1 text-[10px] font-semibold text-orange-800">{subject.name}</span>)}</div></td>
                        <td className="py-4 pr-4 text-sm text-neutral-600">{student.email}</td>
                        <td className="py-4 text-sm text-neutral-600">{student.phone || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section id="assignments" className="grid scroll-mt-24 gap-6 xl:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionTitle eyebrow="Create learning tasks" title="New assignment or quiz" />
              <form onSubmit={createTask} className="space-y-4">
                <div>
                  <label htmlFor="task_type" className="mb-2 block text-sm font-semibold">Task type</label>
                  <select id="task_type" name="type" className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#f97316] focus:ring-4 focus:ring-orange-100">
                    <option value="assignment">Assignment</option><option value="quiz">Quiz</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="task_title" className="mb-2 block text-sm font-semibold">Title</label>
                  <input id="task_title" name="title" required maxLength={200} placeholder="e.g. Algebra practice" className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-[#f97316] focus:ring-4 focus:ring-orange-100" />
                </div>
                <div>
                  <label htmlFor="task_due_date" className="mb-2 block text-sm font-semibold">Due date and time</label>
                  <input id="task_due_date" name="due_date" type="datetime-local" required className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-[#f97316] focus:ring-4 focus:ring-orange-100" />
                </div>
                <div>
                  <label htmlFor="task_description" className="mb-2 block text-sm font-semibold">Instructions</label>
                  <textarea id="task_description" name="description" rows={4} maxLength={5000} placeholder="Add instructions for your students…" className="w-full resize-y rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-[#f97316] focus:ring-4 focus:ring-orange-100" />
                </div>
                <button type="submit" disabled={isCreatingTask} className="w-full rounded-xl bg-[#f97316] px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-60">
                  {isCreatingTask ? 'Publishing…' : 'Publish task'}
                </button>
              </form>
              <p className="mt-3 text-xs leading-5 text-neutral-500">Tasks are associated with your teacher profile and appear to students enrolled in your subjects.</p>
            </div>

            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionTitle eyebrow="Published tasks" title="Assignments & quizzes" />
              {portal.assignments.length === 0 ? (
                <EmptyState title="No tasks published yet">Create an assignment or quiz to start building your class work list.</EmptyState>
              ) : (
                <div className="space-y-3">
                  {portal.assignments.slice(0, 8).map((assignment) => (
                    <article key={assignment.id} className="flex items-start gap-4 rounded-2xl border border-neutral-100 p-4">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600"><Icon name="tasks" className="size-[18px]" /></span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-bold">{assignment.title}</p><span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-bold uppercase text-neutral-500">{assignment.type || 'assignment'}</span></div>
                        {assignment.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-neutral-500">{assignment.description}</p>}
                        <p className="mt-2 text-xs text-neutral-500">Due {formatDate(assignment.due_date)}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section id="submissions" className="scroll-mt-24 rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
            <SectionTitle eyebrow="Student work" title="Evaluate submissions" />
            {portal.submissions.length === 0 ? (
              <EmptyState title="No submissions to review">Student work submitted for your assignments will appear here.</EmptyState>
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {portal.submissions.map((submission) => {
                  const fileUrl = safeHttpUrl(submission.file_url);
                  return (
                    <article key={submission.id} className="rounded-2xl border border-neutral-100 p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold">{submission.student_name}</p>
                          <p className="mt-1 text-xs text-neutral-500">{submission.student_grade || 'Student'} · {submission.assignment_title}</p>
                          <p className="mt-1 text-xs text-neutral-400">Submitted {formatDate(submission.submitted_at)}</p>
                        </div>
                        {fileUrl ? <a href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700">View work <Icon name="external" className="size-3.5" /></a> : <span className="text-xs text-neutral-400">No file attached</span>}
                      </div>
                      <form onSubmit={(event) => void evaluateSubmission(event, submission.id)} className="mt-4 grid gap-3 sm:grid-cols-[110px_1fr_auto] sm:items-end">
                        <div>
                          <label htmlFor={`marks-${submission.id}`} className="mb-1.5 block text-xs font-semibold">Marks / 100</label>
                          <input id={`marks-${submission.id}`} name="marks" type="number" min={0} max={100} step={1} required defaultValue={submission.marks ?? ''} className="w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#f97316]" />
                        </div>
                        <div>
                          <label htmlFor={`feedback-${submission.id}`} className="mb-1.5 block text-xs font-semibold">Feedback</label>
                          <input id={`feedback-${submission.id}`} name="feedback" maxLength={2000} defaultValue={submission.feedback || ''} placeholder="Add feedback" className="w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#f97316]" />
                        </div>
                        <button type="submit" disabled={savingSubmission === submission.id} className="rounded-lg bg-[#1f2937] px-4 py-2.5 text-xs font-bold text-white hover:bg-neutral-700 disabled:opacity-60">
                          {savingSubmission === submission.id ? 'Saving…' : submission.marks === null ? 'Save marks' : 'Update'}
                        </button>
                      </form>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section id="recordings" className="scroll-mt-24 rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
            <SectionTitle eyebrow="Class library" title="Upload lecture recordings" />
            <p className="mb-5 max-w-3xl text-sm leading-6 text-neutral-500">Add a shareable recording URL for a past lecture. For safety and storage reliability, recordings are linked rather than uploaded directly to this app.</p>
            {portal.lectures.length === 0 ? (
              <EmptyState title="No lectures available">Your scheduled lecture records will appear here so you can attach recording links.</EmptyState>
            ) : (
              <div className="grid gap-3 xl:grid-cols-2">
                {portal.lectures.map((lecture) => (
                  <form key={lecture.id} onSubmit={(event) => void saveRecording(event, lecture.id)} className="rounded-2xl border border-neutral-100 p-4">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div><p className="text-sm font-bold">{lecture.title}</p><p className="mt-1 text-xs text-neutral-500">{formatDate(lecture.lecture_date)}</p></div>
                      {lecture.recording_url && <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold text-green-700">Recording linked</span>}
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input name="recording_url" type="url" required defaultValue={lecture.recording_url || ''} placeholder="https://…" className="min-w-0 flex-1 rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#f97316]" />
                      <button type="submit" disabled={savingRecording === lecture.id} className="rounded-lg bg-[#f97316] px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-60">{savingRecording === lecture.id ? 'Saving…' : 'Save link'}</button>
                    </div>
                  </form>
                ))}
              </div>
            )}
          </section>

          <section id="salary" className="grid scroll-mt-24 gap-6 xl:grid-cols-[0.75fr_1.25fr]">
            <div className="rounded-3xl bg-[#1f2937] p-6 text-white shadow-sm">
              <span className="grid size-11 place-items-center rounded-xl bg-orange-500/20 text-orange-300"><Icon name="wallet" /></span>
              <p className="mt-5 text-sm font-semibold text-white/60">Expected fee</p>
              <p className="mt-1 text-3xl font-black text-orange-300">{money(portal.teacher.fees)}</p>
              <p className="mt-2 text-xs leading-5 text-white/50">Profile rate provided during registration. Confirm billing terms with your administrator.</p>
            </div>
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionTitle eyebrow="Salary & payments" title="Payment history" />
              {portal.salaryHistory.length === 0 ? (
                <EmptyState title="No salary records available">Payroll history has not been added to the current database yet. Your expected fee is shown separately.</EmptyState>
              ) : (
                <EmptyState title="Payment history">Salary records will appear here as they are entered.</EmptyState>
              )}
            </div>
          </section>

          <footer className="flex flex-col justify-between gap-2 border-t border-neutral-200 py-5 text-xs text-neutral-400 sm:flex-row">
            <p>Learnspace Teacher Portal</p><p>Questions about payroll? Contact your institute administrator.</p>
          </footer>
        </main>
      </div>
    </div>
  );
}

function SummaryCard({ icon, label, value, caption }: { icon: IconName; label: string; value: string; caption: string }) {
  return (
    <article className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div><p className="text-xs font-semibold text-neutral-500">{label}</p><p className="mt-2 text-3xl font-black tracking-tight">{value}</p></div>
        <span className="grid size-10 place-items-center rounded-xl bg-orange-50 text-orange-600"><Icon name={icon} /></span>
      </div>
      <p className="mt-3 truncate text-xs text-neutral-400">{caption}</p>
    </article>
  );
}
