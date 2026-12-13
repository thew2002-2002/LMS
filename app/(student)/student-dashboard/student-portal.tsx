'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type IconName =
  | 'home'
  | 'calendar'
  | 'wallet'
  | 'book'
  | 'layers'
  | 'clipboard'
  | 'users'
  | 'chart'
  | 'check'
  | 'clock'
  | 'external'
  | 'logout'
  | 'arrow'
  | 'spark';

const iconPaths: Record<IconName, string[]> = {
  home: ['M3 10.5 12 3l9 7.5', 'M5.5 9.5V21h13V9.5', 'M9 21v-7h6v7'],
  calendar: ['M7 3v4', 'M17 3v4', 'M4 8h16', 'M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z', 'm8 13 2 2 5-5'],
  wallet: ['M4 6.5h15a1 1 0 0 1 1 1V19H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14', 'M20 11h-5a2 2 0 0 0 0 4h5', 'M15.5 13h.01'],
  book: ['M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z', 'M4 17.5A2.5 2.5 0 0 1 6.5 15H20', 'M8 7h8'],
  layers: ['m12 3 9 5-9 5-9-5 9-5Z', 'm3 12 9 5 9-5', 'm3 16 9 5 9-5'],
  clipboard: ['M9 4h6l1 2h3v15H5V6h3l1-2Z', 'M9 11h6', 'M9 15h6'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  chart: ['M4 19V5', 'M4 19h17', 'm7 15 4-4 3 2 6-7', 'm16 6h4v4'],
  check: ['M20 7 10 17l-5-5', 'M22 12a10 10 0 1 1-5-8.7'],
  clock: ['M12 8v4l3 2', 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z'],
  external: ['M14 4h6v6', 'm20 4-10 10', 'M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6'],
  logout: ['M10 17l5-5-5-5', 'M15 12H3', 'M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7'],
  arrow: ['M5 12h14', 'm13 6 6 6-6 6'],
  spark: ['m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z', 'm19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z'],
};

function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

type Subject = {
  id: number;
  subject_name: string;
  subject_code: string;
  is_enrolled: boolean;
  teacher_name: string | null;
};

type StudentClass = {
  id: number;
  class_date: string;
  start_time: string;
  end_time: string;
  zoom_link: string | null;
  subject_name: string;
  subject_code: string;
  teacher_name: string | null;
};

type TeacherScheduleItem = {
  id: number;
  class_date: string;
  start_time: string;
  end_time: string;
  zoom_link: string | null;
};

type StudentTeacher = {
  subject_id: number;
  subject_name: string;
  subject_code: string;
  teacher_id: number;
  teacher_name: string;
  teacher_email: string;
  teacher_phone: string | null;
  qualification: string | null;
  class_schedule: string | null;
  expected_fee: number | string | null;
  classes: TeacherScheduleItem[];
};

type Payment = {
  id: number;
  amount: number | string;
  payment_date: string | null;
  status: string | null;
  receipt_number: string | null;
  description: string | null;
};

type LearningResource = {
  id: number;
  title: string;
  lecture_date: string | null;
  recording_url: string;
  teacher_name: string;
};

type Assignment = {
  id: number;
  title: string;
  description: string | null;
  due_date: string | null;
  type: string | null;
  submitted: boolean;
};

type StudentPortalData = {
  student: {
    id: number;
    email: string;
    name: string;
    studentId: string | null;
    grade: string | null;
    school: string | null;
  };
  subjects: Subject[];
  teachers: StudentTeacher[];
  classes: StudentClass[];
  payments: Payment[];
  resources: LearningResource[];
  assignments: Assignment[];
  attendance: { total: number; attended: number; percentage: number };
  progress: { total: number; completed: number; percentage: number };
};

const navigation: { label: string; href: string; icon: IconName }[] = [
  { label: 'Overview', href: '#overview', icon: 'home' },
  { label: 'My classes', href: '#classes', icon: 'calendar' },
  { label: 'Timetable', href: '#timetable', icon: 'clock' },
  { label: 'Payments', href: '#payments', icon: 'wallet' },
  { label: 'Resources', href: '#resources', icon: 'book' },
  { label: 'Modules', href: '#modules', icon: 'layers' },
  { label: 'Assignments', href: '#assignments', icon: 'clipboard' },
  { label: 'My teachers', href: '#teachers', icon: 'users' },
  { label: 'Progress', href: '#progress', icon: 'chart' },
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

function formatDate(value: string | null | undefined, options: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
}): string {
  if (!value) return 'Date to be confirmed';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-LK', options).format(date);
}

function formatTime(value: string): string {
  const [hour, minute] = value.split(':').map(Number);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return value;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

function classIsUpcoming(item: StudentClass): boolean {
  const dateTime = new Date(`${item.class_date}T${item.start_time}`).getTime();
  const timestamp = Number.isNaN(dateTime)
    ? new Date(item.class_date).getTime()
    : dateTime;
  return !Number.isNaN(timestamp) && timestamp >= Date.now();
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function SectionHeading({
  eyebrow,
  title,
  href,
  linkText = 'View all',
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-600">{eyebrow}</p>}
        <h2 className="text-xl font-black tracking-tight text-neutral-900">{title}</h2>
      </div>
      {href && (
        <a href={href} className="shrink-0 text-sm font-bold text-orange-600 hover:text-orange-700">
          {linkText} <span aria-hidden="true">→</span>
        </a>
      )}
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 px-5 py-8 text-center">
      <span className="mx-auto mb-3 grid size-11 place-items-center rounded-2xl bg-orange-100 text-orange-600">
        <Icon name="spark" />
      </span>
      <p className="font-bold text-neutral-800">{title}</p>
      <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-neutral-500">{description}</p>
    </div>
  );
}

export default function StudentPortal() {
  const router = useRouter();
  const [portal, setPortal] = useState<StudentPortalData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [registeringSubject, setRegisteringSubject] = useState<number | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const greeting = 'Good Morning';

  const fetchPortal = useCallback(async () => {
    const response = await fetch('/api/student-portal', { cache: 'no-store' });
    const data = await response.json() as StudentPortalData | { message?: string };

    if (response.status === 401) {
      router.replace('/login');
      throw new Error('Please sign in to view your student portal.');
    }

    if (!response.ok) {
      throw new Error('message' in data ? data.message || 'Unable to load your portal.' : 'Unable to load your portal.');
    }

    return data as StudentPortalData;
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
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load your portal.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchPortal]);

  const upcomingClasses = useMemo(
    () => (portal?.classes ?? []).filter(classIsUpcoming).slice(0, 4),
    [portal?.classes]
  );
  const pastClasses = useMemo(
    () => (portal?.classes ?? []).filter((item) => !classIsUpcoming(item)).reverse().slice(0, 2),
    [portal?.classes]
  );
  const registeredSubjectCount = portal?.subjects.filter((subject) => subject.is_enrolled).length ?? 0;
  const availableSubjects = portal?.subjects.filter((subject) => !subject.is_enrolled).slice(0, 4) ?? [];

  async function retryLoadingPortal() {
    setIsLoading(true);
    setError('');
    try {
      setPortal(await fetchPortal());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load your portal.');
    } finally {
      setIsLoading(false);
    }
  }

  async function registerForSubject(subjectId: number) {
    setRegisteringSubject(subjectId);
    setActionMessage('');

    try {
      const response = await fetch('/api/register-course', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject_id: subjectId }),
      });
      const result = await response.json() as { message?: string };

      if (!response.ok) {
        throw new Error(result.message || 'Unable to register for this module.');
      }

      setActionMessage(result.message || 'Module registered successfully.');
      setPortal(await fetchPortal());
    } catch (registrationError) {
      setActionMessage(
        registrationError instanceof Error
          ? registrationError.message
          : 'Unable to register for this module.'
      );
    } finally {
      setRegisteringSubject(null);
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
      <main className="grid min-h-screen place-items-center bg-[#f7f7f6] px-5 text-neutral-600">
        <div className="text-center">
          <span className="mx-auto mb-4 block size-10 animate-spin rounded-full border-4 border-orange-200 border-t-[#f97316]" />
          <p className="text-sm font-semibold">Opening your learning space…</p>
        </div>
      </main>
    );
  }

  if (!portal) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f7f6] px-5">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-black">We couldn&apos;t load your portal</h1>
          <p className="mt-2 text-sm leading-6 text-neutral-500">{error || 'Please try again.'}</p>
          <button onClick={() => void retryLoadingPortal()} className="mt-5 rounded-xl bg-[#f97316] px-5 py-3 text-sm font-bold text-white hover:bg-orange-600">
            Try again
          </button>
        </div>
      </main>
    );
  }

  const attendanceRecorded = portal.attendance.total > 0;
  const progressAvailable = portal.progress.total > 0;

  return (
    <div className="min-h-screen bg-[#f7f7f6] text-neutral-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#171717] px-5 py-6 text-white lg:flex">
        <a href="#overview" className="flex items-center gap-3 px-2 text-base font-black tracking-tight">
          <span className="grid size-10 place-items-center rounded-xl bg-[#f97316] text-lg">L</span>
          LEARNSPACE
        </a>

        <div className="mt-12 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">Student menu</div>
        <nav className="mt-3 space-y-1">
          {navigation.map((item, index) => (
            <a
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                index === 0 ? 'bg-[#f97316] text-white shadow-lg shadow-orange-950/20' : 'text-white/65 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon name={item.icon} className="size-[18px]" />
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="mb-3 grid size-9 place-items-center rounded-xl bg-orange-500/20 text-orange-300">
            <Icon name="spark" className="size-4" />
          </div>
          <p className="text-sm font-bold">Keep it up!</p>
          <p className="mt-1 text-xs leading-5 text-white/55">Every lesson brings you closer to your goals.</p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-neutral-200/80 bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between gap-5 px-4 sm:px-7 lg:px-9">
            <a href="#overview" className="flex items-center gap-2 font-black tracking-tight lg:hidden">
              <span className="grid size-9 place-items-center rounded-xl bg-[#f97316] text-white">L</span>
              LEARNSPACE
            </a>
            <p className="hidden text-sm font-semibold text-neutral-500 lg:block">Student learning portal</p>
            <nav aria-label="Quick navigation" className="hidden items-center gap-4 overflow-x-auto text-xs font-semibold text-neutral-500 md:flex lg:hidden">
              {navigation.slice(0, 5).map((item) => <a key={item.href} href={item.href} className="whitespace-nowrap hover:text-orange-600">{item.label}</a>)}
            </nav>
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold">{portal.student.name}</p>
                <p className="text-xs text-neutral-500">{portal.student.studentId || portal.student.grade || 'Student'}</p>
              </div>
              <span className="grid size-10 place-items-center rounded-full bg-orange-100 text-sm font-black text-orange-700" aria-label={`${portal.student.name} profile`}>
                {initials(portal.student.name)}
              </span>
              <button
                onClick={signOut}
                disabled={isSigningOut}
                className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-xs font-bold text-neutral-600 transition hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-60"
              >
                <Icon name="logout" className="size-4" />
                <span className="hidden sm:inline">{isSigningOut ? 'Signing out…' : 'Sign out'}</span>
              </button>
            </div>
          </div>
          <nav aria-label="Mobile quick navigation" className="flex gap-4 overflow-x-auto border-t border-neutral-100 px-4 py-3 text-xs font-semibold text-neutral-500 md:hidden">
            {navigation.slice(0, 5).map((item) => <a key={item.href} href={item.href} className="whitespace-nowrap hover:text-orange-600">{item.label}</a>)}
          </nav>
        </header>

        <main className="mx-auto max-w-[1500px] space-y-9 px-4 py-7 sm:px-7 sm:py-9 lg:px-9">
          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
          )}

          <section id="overview" className="relative overflow-hidden rounded-[1.75rem] bg-[#171717] px-6 py-8 text-white shadow-xl shadow-neutral-300/40 sm:px-9 sm:py-10">
            <div className="pointer-events-none absolute -right-10 -top-32 size-80 rounded-full border-[48px] border-orange-500/15" />
            <div className="pointer-events-none absolute right-40 top-28 size-24 rounded-full bg-[#f97316]/20 blur-2xl" />
            <div className="relative flex items-center justify-between gap-6">
              <div className="max-w-2xl">
                <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-orange-200">
                  <Icon name="spark" className="size-4" /> Your learning, all in one place
                </p>
                <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                  {greeting} {portal.student.name}!
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
                  Here&apos;s your learning snapshot. Keep showing up, stay curious, and make today count.
                </p>
                <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
                  {portal.student.grade && <span className="rounded-full border border-white/15 bg-white/5 px-3 py-2">{portal.student.grade}</span>}
                  {portal.student.school && <span className="rounded-full border border-white/15 bg-white/5 px-3 py-2">{portal.student.school}</span>}
                  {portal.student.studentId && <span className="rounded-full border border-white/15 bg-white/5 px-3 py-2">ID · {portal.student.studentId}</span>}
                </div>
              </div>
              <svg viewBox="0 0 220 190" className="hidden w-44 shrink-0 md:block lg:w-52" role="img" aria-label="Illustration of books and a graduation cap">
                <circle cx="112" cy="94" r="77" fill="#F97316" opacity=".14" />
                <path d="M37 148h151" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".8" />
                <rect x="57" y="117" width="39" height="31" rx="4" fill="#fff" />
                <rect x="101" y="101" width="44" height="47" rx="4" fill="#fed7aa" />
                <rect x="150" y="124" width="30" height="24" rx="4" fill="#fff" />
                <path d="m76 74 40-20 41 20-41 20-40-20Z" fill="#F97316" />
                <path d="M92 83v18c15 11 34 11 49 0V83l-25 12-24-12Z" fill="#fff" />
                <path d="M157 74v25" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
                <circle cx="157" cy="102" r="4" fill="#F97316" />
              </svg>
            </div>
          </section>

          <section aria-label="Student summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard icon="layers" label="Enrolled modules" value={String(registeredSubjectCount)} caption="Active subjects" />
            <SummaryCard icon="calendar" label="Upcoming classes" value={String(upcomingClasses.length)} caption="On your timetable" />
            <SummaryCard icon="check" label="Attendance" value={attendanceRecorded ? `${portal.attendance.percentage}%` : '—'} caption={attendanceRecorded ? `${portal.attendance.attended} of ${portal.attendance.total} sessions` : 'No records yet'} />
            <SummaryCard icon="chart" label="Assignments done" value={progressAvailable ? `${portal.progress.percentage}%` : '—'} caption={progressAvailable ? `${portal.progress.completed} of ${portal.progress.total} submitted` : 'No assignments yet'} />
          </section>

          <section id="classes" className="grid scroll-mt-24 gap-6 xl:grid-cols-[1.55fr_0.85fr]">
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="Your learning schedule" title="My classes" href="#timetable" linkText="Full timetable" />
              {upcomingClasses.length === 0 && pastClasses.length === 0 ? (
                <EmptyState title="No classes on your list yet" description="Once you register for a module and your teacher schedules a class, it will show up here." />
              ) : (
                <div className="space-y-3">
                  {upcomingClasses.map((item) => <ClassRow key={item.id} item={item} upcoming />)}
                  {pastClasses.map((item) => <ClassRow key={item.id} item={item} upcoming={false} />)}
                </div>
              )}
            </div>

            <div id="progress" className="scroll-mt-24 rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="Your momentum" title="Learning progress" />
              <div className="rounded-2xl bg-[#fff7ed] p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold">Assignment completion</span>
                  <span className="text-xl font-black text-orange-600">{progressAvailable ? `${portal.progress.percentage}%` : '—'}</span>
                </div>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-orange-100">
                  <div className="h-full rounded-full bg-[#f97316] transition-all" style={{ width: `${portal.progress.percentage}%` }} />
                </div>
                <p className="mt-3 text-xs leading-5 text-neutral-600">
                  {progressAvailable
                    ? `${portal.progress.completed} of ${portal.progress.total} assignments submitted`
                    : 'Your progress will appear when assignments are available.'}
                </p>
              </div>
              <div id="attendance" className="mt-4 rounded-2xl border border-neutral-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Attendance</p>
                    <p className="mt-1 text-xs text-neutral-500">{attendanceRecorded ? `${portal.attendance.attended} sessions attended` : 'No attendance recorded yet'}</p>
                  </div>
                  <div className="grid size-14 place-items-center rounded-full border-[5px] border-orange-100 text-sm font-black text-orange-600">
                    {attendanceRecorded ? `${portal.attendance.percentage}%` : '—'}
                  </div>
                </div>
              </div>
              <a href="#assignments" className="mt-4 flex items-center justify-between rounded-2xl bg-neutral-900 p-4 text-white transition hover:bg-neutral-800">
                <span>
                  <span className="block text-sm font-bold">Stay on top of tasks</span>
                  <span className="mt-1 block text-xs text-white/55">{portal.assignments.length} assignments listed</span>
                </span>
                <Icon name="arrow" className="size-5 text-orange-400" />
              </a>
            </div>
          </section>

          <section id="timetable" className="grid scroll-mt-24 gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="Plan ahead" title="Timetable" />
              {upcomingClasses.length === 0 ? (
                <EmptyState title="Your timetable is clear" description="Upcoming classes will appear here as soon as they are scheduled." />
              ) : (
                <div className="space-y-1">
                  {upcomingClasses.slice(0, 4).map((item) => (
                    <div key={item.id} className="flex gap-4 border-b border-neutral-100 py-4 last:border-0">
                      <div className="w-14 shrink-0 text-center">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-orange-600">{formatDate(item.class_date, { weekday: 'short' })}</p>
                        <p className="mt-1 text-lg font-black">{formatDate(item.class_date, { day: 'numeric' })}</p>
                      </div>
                      <div className="min-w-0 flex-1 border-l-2 border-orange-200 pl-4">
                        <p className="truncate text-sm font-bold">{item.subject_name}</p>
                        <p className="mt-1 text-xs text-neutral-500">{formatTime(item.start_time)} – {formatTime(item.end_time)}</p>
                        <p className="mt-1 truncate text-xs text-neutral-400">{item.teacher_name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div id="payments" className="scroll-mt-24 rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="Stay up to date" title="Payments" />
              {portal.payments.length === 0 ? (
                <EmptyState title="No payment history yet" description="Your payment status and receipts will be listed here when available." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[450px] text-left">
                    <thead>
                      <tr className="border-b border-neutral-100 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                        <th className="pb-3 pr-4">Payment</th>
                        <th className="pb-3 pr-4">Date</th>
                        <th className="pb-3 pr-4">Amount</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {portal.payments.map((payment) => (
                        <tr key={payment.id} className="border-b border-neutral-50 last:border-0">
                          <td className="py-4 pr-4">
                            <p className="text-sm font-bold">{payment.description || payment.receipt_number || `Payment #${payment.id}`}</p>
                            {payment.receipt_number && <p className="mt-1 text-xs text-neutral-400">{payment.receipt_number}</p>}
                          </td>
                          <td className="py-4 pr-4 text-xs text-neutral-500">{formatDate(payment.payment_date)}</td>
                          <td className="py-4 pr-4 text-sm font-bold">{formatCurrency(payment.amount)}</td>
                          <td className="py-4"><PaymentStatus status={payment.status || 'Unknown'} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          <section id="teachers" className="grid scroll-mt-24 gap-6 xl:grid-cols-[1.25fr_0.75fr]">
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="Your learning team" title="My teachers" />
              {portal.teachers.length === 0 ? (
                <EmptyState title="Your teachers will appear here" description="Once you enrol in a subject with an assigned teacher, their contact details and class timetable will be available." />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {portal.teachers.map((teacher) => (
                    <article key={`${teacher.subject_id}-${teacher.teacher_id}`} className="rounded-2xl border border-neutral-100 p-4">
                      <div className="flex items-start gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-orange-100 text-sm font-black text-orange-700">{initials(teacher.teacher_name)}</span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold">{teacher.teacher_name}</p>
                          <p className="mt-1 text-xs font-semibold text-orange-700">{teacher.subject_name} · {teacher.subject_code}</p>
                          <p className="mt-1 text-xs text-neutral-500">{teacher.qualification || 'Qualification not provided'}</p>
                        </div>
                      </div>
                      <div className="mt-4 space-y-1.5 border-t border-neutral-100 pt-3 text-xs text-neutral-500">
                        <p className="break-all">{teacher.teacher_email}</p>
                        {teacher.teacher_phone && <p>{teacher.teacher_phone}</p>}
                      </div>
                      {teacher.class_schedule && <p className="mt-3 rounded-xl bg-orange-50 px-3 py-2 text-xs leading-5 text-orange-900"><span className="font-bold">Availability: </span>{teacher.class_schedule}</p>}
                      <div className="mt-3">
                        <p className="mb-2 text-xs font-bold text-neutral-700">Assigned class timetable</p>
                        {teacher.classes.length > 0 ? (
                          <ul className="space-y-2">
                            {teacher.classes.slice(0, 3).map((classItem) => (
                              <li key={classItem.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2 text-xs">
                                <span className="text-neutral-600">{formatDate(classItem.class_date, { weekday: 'short', day: 'numeric', month: 'short' })} · {formatTime(classItem.start_time)}–{formatTime(classItem.end_time)}</span>
                                {safeHttpUrl(classItem.zoom_link) && <a href={safeHttpUrl(classItem.zoom_link)!} target="_blank" rel="noreferrer" className="font-bold text-orange-600 hover:text-orange-700">Zoom</a>}
                              </li>
                            ))}
                          </ul>
                        ) : <p className="text-xs text-neutral-400">No class times scheduled yet.</p>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="Subject fees" title="Fee details" />
              {portal.teachers.length === 0 ? (
                <EmptyState title="Fees are not available yet" description="Expected fees for your enrolled subjects will appear when your teachers have set them." />
              ) : (
                <div className="space-y-3">
                  {portal.teachers.map((teacher) => (
                    <div key={`${teacher.subject_id}-${teacher.teacher_id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-100 p-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{teacher.subject_name}</p>
                        <p className="mt-1 truncate text-xs text-neutral-500">{teacher.teacher_name} · {teacher.subject_code}</p>
                      </div>
                      <p className="shrink-0 text-sm font-black text-neutral-900">{teacher.expected_fee === null ? 'Not set' : formatCurrency(teacher.expected_fee)}</p>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-4 text-xs leading-5 text-neutral-400">These are the expected subject fees provided by your teachers. Payment history is shown in the Payments section.</p>
            </div>
          </section>

          <section id="resources" className="grid scroll-mt-24 gap-6 xl:grid-cols-2">
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="Learn at your pace" title="Tutorials & resources" />
              {portal.resources.length === 0 ? (
                <EmptyState title="Your library is ready" description="Recordings and learning links shared by your teachers will appear here." />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {portal.resources.map((resource) => {
                    const url = safeHttpUrl(resource.recording_url);
                    const isPdf = /\.pdf(?:$|[?#])/i.test(resource.recording_url);
                    return (
                      <article key={resource.id} className="rounded-2xl border border-neutral-100 p-4">
                        <span className="mb-3 grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-600"><Icon name="book" /></span>
                        <p className="line-clamp-2 text-sm font-bold">{resource.title}</p>
                        <p className="mt-1 text-xs text-neutral-500">{resource.teacher_name} · {formatDate(resource.lecture_date)}</p>
                        {url ? (
                          <a href={url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700">
                            {isPdf ? 'Open PDF' : 'Open resource'} <Icon name="external" className="size-3.5" />
                          </a>
                        ) : <p className="mt-4 text-xs font-semibold text-neutral-400">Link unavailable</p>}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <div id="modules" className="scroll-mt-24 rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="Build your course" title="Module registration" />
              {actionMessage && <p role="status" className="mb-4 rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-800">{actionMessage}</p>}
              {availableSubjects.length === 0 ? (
                portal.subjects.length === 0
                  ? <EmptyState title="No modules available yet" description="Your school has not added any modules for registration." />
                  : <EmptyState title="You’re up to date" description="You are registered for all modules currently available." />
              ) : (
                <div className="space-y-3">
                  {availableSubjects.map((subject) => (
                    <div key={subject.id} className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-100 p-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{subject.subject_name}</p>
                        <p className="mt-1 text-xs text-neutral-500">{subject.subject_code}{subject.teacher_name ? ` · ${subject.teacher_name}` : ''}</p>
                      </div>
                      <button
                        onClick={() => void registerForSubject(subject.id)}
                        disabled={registeringSubject !== null}
                        className="shrink-0 rounded-lg bg-[#f97316] px-3 py-2 text-xs font-bold text-white transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-60"
                      >
                        {registeringSubject === subject.id ? 'Adding…' : 'Register'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {portal.subjects.length > 4 && availableSubjects.length > 0 && (
                <p className="mt-3 text-xs text-neutral-500">Showing the first available modules.</p>
              )}
            </div>
          </section>

          <section id="assignments" className="grid scroll-mt-24 gap-6 xl:grid-cols-[1.3fr_0.7fr]">
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="What’s next" title="Quizzes & assignments" />
              {portal.assignments.length === 0 ? (
                <EmptyState title="Nothing due right now" description="New assignments from your teachers will appear here." />
              ) : (
                <div className="space-y-3">
                  {portal.assignments.map((assignment) => (
                    <article key={assignment.id} className="flex items-start gap-4 rounded-2xl border border-neutral-100 p-4">
                      <span className={`mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl ${assignment.submitted ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-600'}`}>
                        <Icon name={assignment.submitted ? 'check' : 'clipboard'} className="size-[18px]" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold">{assignment.title}</p>
                          {assignment.type && <span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-bold uppercase text-neutral-500">{assignment.type}</span>}
                        </div>
                        {assignment.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-neutral-500">{assignment.description}</p>}
                        <p className="mt-2 text-xs text-neutral-500">Due {formatDate(assignment.due_date)}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${assignment.submitted ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
                        {assignment.submitted ? 'Submitted' : 'To do'}
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading eyebrow="Stay curious" title="Quizzes" />
              <div className="rounded-2xl bg-neutral-900 p-5 text-white">
                <span className="grid size-11 place-items-center rounded-xl bg-orange-500/20 text-orange-300"><Icon name="clipboard" /></span>
                <p className="mt-4 font-bold">Quiz schedule</p>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  Quiz schedules will appear here once they are published by your teachers.
                </p>
                <p className="mt-4 border-t border-white/10 pt-3 text-xs font-medium text-white/45">
                  Assignment deadlines are shown in the list beside this panel.
                </p>
              </div>
            </div>
          </section>

          <footer className="flex flex-col justify-between gap-2 border-t border-neutral-200 py-5 text-xs text-neutral-400 sm:flex-row">
            <p>Learnspace Student Portal</p>
            <p>Need help? Contact your school administrator.</p>
          </footer>
        </main>
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  caption,
}: {
  icon: IconName;
  label: string;
  value: string;
  caption: string;
}) {
  return (
    <article className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-neutral-500">{label}</p>
          <p className="mt-2 text-3xl font-black tracking-tight">{value}</p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600">
          <Icon name={icon} />
        </span>
      </div>
      <p className="mt-3 truncate text-xs text-neutral-400">{caption}</p>
    </article>
  );
}

function ClassRow({ item, upcoming }: { item: StudentClass; upcoming: boolean }) {
  const joinUrl = safeHttpUrl(item.zoom_link);

  return (
    <article className="flex flex-wrap items-center gap-4 rounded-2xl border border-neutral-100 p-4 transition hover:border-orange-200">
      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-orange-50 text-center">
        <span className="text-[10px] font-bold uppercase tracking-wide text-orange-700">{formatDate(item.class_date, { month: 'short' })}</span>
        <span className="-mt-1 text-lg font-black text-neutral-900">{formatDate(item.class_date, { day: 'numeric' })}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-bold">{item.subject_name}</p>
          <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${upcoming ? 'bg-green-50 text-green-700' : 'bg-neutral-100 text-neutral-500'}`}>
            {upcoming ? 'Upcoming' : 'Past session'}
          </span>
        </div>
        <p className="mt-1 text-xs text-neutral-500">{formatTime(item.start_time)} – {formatTime(item.end_time)} · {item.teacher_name || 'Teacher to be announced'}</p>
      </div>
      {joinUrl ? (
        <a
          href={joinUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-bold text-neutral-700 transition hover:border-orange-300 hover:text-orange-700"
        >
          {upcoming ? 'Join class' : 'Class link'} <Icon name="external" className="size-3.5" />
        </a>
      ) : (
        <span className="text-xs font-medium text-neutral-400">{upcoming ? 'Link not added' : 'Completed'}</span>
      )}
    </article>
  );
}

function PaymentStatus({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const isPaid = ['paid', 'complete', 'completed', 'success', 'successful'].includes(normalized);
  const isPending = ['pending', 'processing', 'unpaid'].includes(normalized);

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${
      isPaid ? 'bg-green-50 text-green-700' : isPending ? 'bg-orange-50 text-orange-700' : 'bg-red-50 text-red-700'
    }`}>
      {status}
    </span>
  );
}

function formatCurrency(value: number | string): string {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 }).format(amount)
    : String(value);
}
