'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Subject = {
  id: number;
  subject_name: string;
  subject_code: string;
};

type TeacherSuccess = {
  name: string;
  email: string;
};

const inputClassName =
  'w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#f97316] focus:ring-4 focus:ring-orange-100';

function TeacherField({
  label,
  name,
  type = 'text',
  placeholder,
  min,
  step,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  min?: number;
  step?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold text-neutral-800">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        required
        min={min}
        step={step}
        className={inputClassName}
      />
    </div>
  );
}

export default function TeacherRegistrationPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<number[]>([]);
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(true);
  const [subjectError, setSubjectError] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<TeacherSuccess | null>(null);

  useEffect(() => {
    fetch('/api/subjects')
      .then(async (response) => {
        const data = await response.json() as Subject[] | { message?: string };
        if (!response.ok || !Array.isArray(data)) {
          throw new Error(!Array.isArray(data) ? data.message || 'Unable to load subjects.' : 'Unable to load subjects.');
        }
        return data;
      })
      .then((data) => setSubjects(data))
      .catch((loadError: unknown) => {
        setSubjectError(loadError instanceof Error ? loadError.message : 'Unable to load subjects.');
      })
      .finally(() => setIsLoadingSubjects(false));
  }, []);

  function toggleSubject(subjectId: number) {
    setSelectedSubjectIds((current) =>
      current.includes(subjectId)
        ? current.filter((id) => id !== subjectId)
        : [...current, subjectId]
    );
  }

  async function handleRegistration(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      full_name: values.get('full_name'),
      email: values.get('email'),
      password: values.get('password'),
      qualification: values.get('qualification'),
      age: values.get('age'),
      address: values.get('address'),
      class_schedule: values.get('class_schedule'),
      fees: values.get('fees'),
      phone: values.get('phone'),
      subject_ids: selectedSubjectIds,
    };

    try {
      const response = await fetch('/api/register-teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json() as {
        message?: string;
        teacher?: { full_name: string; email: string };
      };

      if (!response.ok || !data.teacher) {
        setError(data.message || 'Unable to complete teacher registration.');
        return;
      }

      setSuccess({ name: data.teacher.full_name, email: data.teacher.email });
      form.reset();
      setSelectedSubjectIds([]);
    } catch {
      setError('Unable to connect right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fff7ed] px-4 py-8 text-[#171717] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <Link href="/login" className="mb-8 inline-flex items-center gap-3 font-black tracking-tight">
          <span className="grid size-10 place-items-center rounded-xl bg-[#f97316] text-lg text-white">L</span>
          LEARNSPACE
        </Link>

        <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_70px_-35px_rgba(124,45,18,0.3)] lg:grid-cols-[0.72fr_1.28fr]">
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#1f2937] p-10 text-white lg:flex">
            <div className="absolute -right-24 top-28 size-72 rounded-full border-[44px] border-[#f97316]/20" />
            <div className="relative">
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-orange-300">Teach with us</span>
              <h1 className="mt-5 text-4xl font-black leading-tight">Inspire the next generation.</h1>
              <p className="mt-5 leading-7 text-white/65">
                Join our teaching community and bring your expertise to students ready to learn.
              </p>
            </div>
            <div className="relative rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="font-bold">Create your teacher profile</p>
              <p className="mt-2 text-sm leading-6 text-white/55">Share your qualifications, subjects, availability, and expected fees.</p>
            </div>
          </aside>

          <section className="p-6 sm:p-10 lg:p-12">
            {success ? (
              <div className="flex min-h-[560px] flex-col justify-center">
                <span className="mb-6 grid size-14 place-items-center rounded-2xl bg-orange-100 text-2xl font-black text-[#f97316]" aria-hidden="true">✓</span>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f97316]">Application received</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight">Welcome, {success.name}.</h2>
                <p className="mt-3 max-w-md leading-7 text-neutral-600">
                  Your teacher account is ready. Sign in with {success.email} to open your dashboard.
                </p>
                <Link href="/login" className="mt-7 inline-flex w-fit items-center gap-2 rounded-xl bg-[#f97316] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600">
                  Continue to sign in <span aria-hidden="true">→</span>
                </Link>
              </div>
            ) : (
              <>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f97316]">Teacher registration</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight">Create your teaching profile</h2>
                <p className="mt-2 text-sm leading-6 text-neutral-500">
                  Complete your profile so students can find your classes.
                </p>

                {error && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}

                <form onSubmit={handleRegistration} className="mt-7 space-y-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TeacherField label="Full name" name="full_name" placeholder="Your full name" />
                    <TeacherField label="Email address" name="email" type="email" placeholder="you@example.com" />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="password" className="mb-2 block text-sm font-semibold text-neutral-800">Password</label>
                      <input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" placeholder="At least 8 characters" className={inputClassName} />
                    </div>
                    <TeacherField label="Qualification" name="qualification" placeholder="e.g. BSc, PGDE" />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <label className="text-sm font-semibold text-neutral-800">Subject(s) you teach</label>
                      <span className="text-xs text-neutral-500">{selectedSubjectIds.length} selected</span>
                    </div>
                    {isLoadingSubjects ? (
                      <p className="rounded-xl bg-neutral-50 px-4 py-4 text-sm text-neutral-500">Loading subjects…</p>
                    ) : subjectError ? (
                      <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{subjectError}</p>
                    ) : subjects.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 px-4 py-4 text-sm text-neutral-500">No subjects are available yet. Ask an administrator to add subjects before registering.</p>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {subjects.map((subject) => {
                          const checked = selectedSubjectIds.includes(subject.id);
                          return (
                            <label key={subject.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${checked ? 'border-orange-300 bg-orange-50' : 'border-neutral-200 hover:border-orange-200'}`}>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSubject(subject.id)}
                                className="size-4 accent-[#f97316]"
                              />
                              <span className="min-w-0">
                                <span className="block truncate font-semibold">{subject.subject_name}</span>
                                <span className="mt-0.5 block text-xs text-neutral-500">{subject.subject_code}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <TeacherField label="Age" name="age" type="number" placeholder="18 or above" min={18} />
                    <TeacherField label="Phone number" name="phone" type="tel" placeholder="+94 77 123 4567" />
                  </div>

                  <TeacherField label="Address" name="address" placeholder="Street address and city" />

                  <div>
                    <label htmlFor="class_schedule" className="mb-2 block text-sm font-semibold text-neutral-800">Class schedule availability</label>
                    <textarea
                      id="class_schedule"
                      name="class_schedule"
                      required
                      rows={3}
                      placeholder="e.g. Monday 4:00–6:00 PM, Wednesday 3:00–5:00 PM"
                      className={`${inputClassName} resize-y`}
                    />
                    <p className="mt-1.5 text-xs text-neutral-500">Share the days and times you are available to teach.</p>
                  </div>

                  <TeacherField label="Expected fee (LKR)" name="fees" type="number" placeholder="e.g. 2500" min={0} step="0.01" />

                  <button
                    type="submit"
                    disabled={isSubmitting || isLoadingSubjects || subjects.length === 0 || selectedSubjectIds.length === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f97316] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? 'Creating your account…' : 'Register as Teacher'}
                    {!isSubmitting && <span aria-hidden="true">→</span>}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-neutral-600">
                  Already registered? <Link href="/login" className="font-bold text-[#ea580c] hover:underline">Sign in</Link>
                </p>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
