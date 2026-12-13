'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const invalidCredentials =
  'Invalid credentials. Please register if you are a new student.';

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(response.status === 401 ? invalidCredentials : data.message || 'Unable to sign in.');
        return;
      }

      const destinations: Record<string, string> = {
        admin: '/admin_dashboard',
        student: '/student-dashboard',
        teacher: '/teacher-dashboard',
        cashier: '/cashier_dashboard',
      };
      const destination = destinations[data.role];
      if (!destination) {
        setError('This account does not have a supported portal role.');
        return;
      }

      router.replace(destination);
    } catch {
      setError('Unable to connect right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fff7ed] text-[#171717]">
      <div className="mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-5 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-12">
        <section className="hidden overflow-hidden rounded-[2rem] bg-[#171717] p-12 text-white lg:flex lg:min-h-[650px] lg:flex-col lg:justify-between">
          <Link href="/" className="flex items-center gap-3 text-lg font-black tracking-tight">
            <span className="grid size-11 place-items-center rounded-2xl bg-[#f97316] text-xl text-white">L</span>
            LEARNSPACE
          </Link>
          <div className="relative">
            <div className="absolute -right-2 -top-20 size-48 rounded-full bg-[#f97316]/20 blur-2xl" />
            <svg viewBox="0 0 360 260" className="mb-9 w-full max-w-sm" role="img" aria-label="Illustration of books and a graduation cap">
              <rect x="34" y="188" width="270" height="18" rx="9" fill="#F97316" />
              <rect x="61" y="149" width="67" height="39" rx="5" fill="#fff" />
              <rect x="135" y="132" width="73" height="56" rx="5" fill="#fed7aa" />
              <rect x="215" y="158" width="62" height="30" rx="5" fill="#fff" />
              <path d="M92 101 180 65l88 36-88 36-88-36Z" fill="#F97316" />
              <path d="M127 116v37c31 20 74 20 106 0v-37l-53 22-53-22Z" fill="#fff" />
              <path d="M267 102v42" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
              <circle cx="267" cy="151" r="8" fill="#F97316" />
              <path d="M58 67c11-18 25-26 42-26M275 52c10 5 18 13 23 24" stroke="#fed7aa" strokeWidth="5" strokeLinecap="round" />
            </svg>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.24em] text-[#fb923c]">Your next chapter starts here</p>
            <h1 className="max-w-lg text-4xl font-black leading-tight xl:text-5xl">
              Learn with purpose. Grow with confidence.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-white/65">
              One home for your classes, learning resources, and progress.
            </p>
          </div>
          <p className="text-sm text-white/45">A brighter way to keep learning.</p>
        </section>

        <section className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-10 inline-flex items-center gap-3 font-black tracking-tight lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-[#f97316] text-lg text-white">L</span>
            LEARNSPACE
          </Link>
          <div className="rounded-[2rem] border border-orange-100 bg-white p-7 shadow-[0_24px_70px_-35px_rgba(124,45,18,0.3)] sm:p-10">
            <div className="mb-8">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#f97316]">Welcome back</p>
              <h2 className="text-3xl font-black tracking-tight">Sign in to your portal</h2>
              <p className="mt-2 text-sm leading-6 text-neutral-500">
                Use your student ID or email address to continue.
              </p>
            </div>

            {error && (
              <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </p>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="identifier" className="mb-2 block text-sm font-semibold">Student ID or Email</label>
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="e.g. STU-AB12CD34 or you@example.com"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-neutral-400 focus:border-[#f97316] focus:ring-4 focus:ring-orange-100"
                />
              </div>
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-neutral-400 focus:border-[#f97316] focus:ring-4 focus:ring-orange-100"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f97316] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting ? 'Signing in…' : 'Sign in'}
                {!isSubmitting && <span aria-hidden="true">→</span>}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4 text-xs font-medium uppercase tracking-widest text-neutral-400">
              <span className="h-px flex-1 bg-neutral-100" />
              New to Learnspace?
              <span className="h-px flex-1 bg-neutral-100" />
            </div>
            <Link
              href="/register"
              className="flex w-full items-center justify-center rounded-xl border border-neutral-900 px-5 py-3.5 text-sm font-bold text-neutral-900 transition hover:bg-neutral-900 hover:text-white"
            >
              Register as Student
            </Link>
            <p className="mt-4 text-center text-sm text-neutral-500">
              Teaching with us?{' '}
              <Link href="/register-teacher" className="font-bold text-[#ea580c] hover:underline">
                Register as Teacher
              </Link>
            </p>
          </div>
          <p className="mt-6 text-center text-xs text-neutral-500">
            By signing in, you agree to use your student portal responsibly.
          </p>
        </section>
      </div>
    </main>
  );
}
