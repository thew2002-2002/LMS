'use client';

import Link from 'next/link';
import { useState } from 'react';

type RegistrationSuccess = {
  studentId: string;
};

const inputClassName =
  'w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-neutral-400 focus:border-[#f97316] focus:ring-4 focus:ring-orange-100';

function FormField({
  label,
  name,
  type = 'text',
  placeholder,
  required = true,
  min,
  max,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  min?: number;
  max?: number;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold text-neutral-800">
        {label}{!required && <span className="ml-1 font-normal text-neutral-400">(optional)</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        className={inputClassName}
      />
    </div>
  );
}

export default function RegistrationPage() {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<RegistrationSuccess | null>(null);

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
      address: values.get('address'),
      school: values.get('school'),
      age: values.get('age'),
      grade: values.get('grade'),
      phone: values.get('phone'),
      nic: values.get('nic'),
    };

    try {
      const response = await fetch('/api/register-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to complete registration.');
        return;
      }

      setSuccess({ studentId: data.student.student_id });
      form.reset();
    } catch {
      setError('Unable to connect right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fff7ed] px-4 py-8 text-[#171717] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link href="/login" className="mb-8 inline-flex items-center gap-3 font-black tracking-tight">
          <span className="grid size-10 place-items-center rounded-xl bg-[#f97316] text-lg text-white">L</span>
          LEARNSPACE
        </Link>

        <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_70px_-35px_rgba(124,45,18,0.3)] lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#171717] p-10 text-white lg:flex">
            <div className="absolute -right-20 top-28 size-64 rounded-full border-[36px] border-[#f97316]/20" />
            <div className="relative">
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#fb923c]">Student enrolment</span>
              <h1 className="mt-5 text-4xl font-black leading-tight">Start learning on your terms.</h1>
              <p className="mt-5 max-w-sm leading-7 text-white/65">
                Create your student profile to keep classes, resources, and progress together.
              </p>
            </div>
            <div className="relative rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm font-semibold">Your student ID is generated for you.</p>
              <p className="mt-2 text-sm leading-6 text-white/55">Keep it safe — you can use it or your email address to sign in.</p>
            </div>
          </aside>

          <section className="p-6 sm:p-10 lg:p-12">
            {success ? (
              <div className="flex min-h-[520px] flex-col justify-center">
                <div className="mb-6 grid size-14 place-items-center rounded-2xl bg-orange-100 text-2xl text-[#f97316]" aria-hidden="true">✓</div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f97316]">Registration complete</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight">Welcome to Learnspace.</h2>
                <p className="mt-3 max-w-md leading-7 text-neutral-600">
                  Your student profile is ready. Use this ID or your email address when signing in.
                </p>
                <div className="mt-7 rounded-2xl border border-orange-200 bg-orange-50 p-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-orange-800">Your student ID</p>
                  <p className="mt-2 font-mono text-2xl font-black tracking-wider text-neutral-900">{success.studentId}</p>
                </div>
                <Link
                  href="/login"
                  className="mt-7 inline-flex w-fit items-center gap-2 rounded-xl bg-[#f97316] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600"
                >
                  Continue to sign in <span aria-hidden="true">→</span>
                </Link>
              </div>
            ) : (
              <>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f97316]">Join Learnspace</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight">Create your student account</h2>
                <p className="mt-2 text-sm leading-6 text-neutral-500">
                  Enter your details below. Fields marked optional can be added later.
                </p>

                {error && (
                  <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {error}
                  </p>
                )}

                <form onSubmit={handleRegistration} className="mt-7 space-y-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField label="Full name" name="full_name" placeholder="Your full name" />
                    <FormField label="Email address" name="email" type="email" placeholder="you@example.com" />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField label="Password" name="password" type="password" placeholder="At least 8 characters" min={8} />
                    <div>
                      <label htmlFor="student_id" className="mb-2 block text-sm font-semibold text-neutral-800">Student ID</label>
                      <input
                        id="student_id"
                        value="Auto-generated after registration"
                        disabled
                        className={`${inputClassName} cursor-not-allowed bg-neutral-50 text-neutral-500`}
                      />
                    </div>
                  </div>

                  <FormField label="Address" name="address" placeholder="Street address and city" />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField label="School" name="school" placeholder="School name" />
                    <FormField label="Grade" name="grade" placeholder="e.g. Grade 10" />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField label="Age" name="age" type="number" placeholder="Your age" min={5} max={100} />
                    <FormField label="Phone number" name="phone" type="tel" placeholder="+94 77 123 4567" />
                  </div>

                  <FormField label="NIC" name="nic" placeholder="National identity number" required={false} />

                  <p className="text-xs leading-5 text-neutral-500">
                    Your password is stored securely. Your student ID will be shown after registration.
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f97316] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70"
                  >
                    {isSubmitting ? 'Creating your account…' : 'Create student account'}
                    {!isSubmitting && <span aria-hidden="true">→</span>}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-neutral-600">
                  Already registered?{' '}
                  <Link href="/login" className="font-bold text-[#ea580c] hover:underline">Sign in</Link>
                </p>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
