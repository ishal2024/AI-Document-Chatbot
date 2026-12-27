import {  NavLink } from "react-router-dom";
import { ArrowLeft, FileText, Sparkles } from "lucide-react";


export default function Login() {
  const handleGoogleLogin = (e) => {
    e.preventDefault();
    window.location.href = `${import.meta.env.VITE_BACKEND_URL}/auth/google`;
  };

  return (
    <div className="relative isolate flex min-h-screen min-h-dvh w-full flex-col overflow-hidden bg-gradient-to-br from-indigo-50 via-purple-50 to-sky-100 font-sans text-slate-800">
      {/* Ambient Soft Lavender, Indigo & Light Blue Background Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-purple-300/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-28 h-[28rem] w-[28rem] rounded-full bg-sky-300/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-indigo-300/30 blur-3xl"
      />

      <NavLink
        to="/"
        className="group relative m-4 mb-0 inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-white/90 bg-white/70 px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-white hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 sm:m-7 sm:mb-0"
      >
        <ArrowLeft aria-hidden="true" size={17} className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1" />
        Home
      </NavLink>

      <main className="relative flex flex-1 items-center justify-center px-4 pt-8 pb-20 sm:pb-24">
        <section
          aria-labelledby="login-heading"
          className="w-full max-w-[420px] rounded-[28px] border border-white bg-white/85 px-5 py-9 text-center shadow-[0_24px_70px_-20px_rgba(79,70,229,0.22)] backdrop-blur-2xl sm:px-10 sm:py-11"
        >
          <div aria-hidden="true" className="relative mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-500 to-sky-400 text-white shadow-lg shadow-indigo-500/25">
            <FileText size={28} strokeWidth={1.7} />
            <span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-white text-violet-600 shadow-sm">
              <Sparkles size={14} />
            </span>
          </div>

          <h1 id="login-heading" className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-[34px]">
            Welcome back
          </h1>
          <p className="mx-auto mt-3 max-w-[17rem] text-balance text-sm leading-6 text-slate-600">
            Sign in to ChatPdf to ask questions about your PDFs or pick up a previous chat.
          </p>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="mt-7 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border border-indigo-200 bg-white px-3 py-3 text-sm font-semibold text-slate-800 shadow-[0_4px_14px_rgba(79,70,229,0.09)] transition hover:border-indigo-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 active:bg-indigo-50 sm:text-base"
          >
            <svg
              className="h-5 w-5 shrink-0"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continue with Google
          </button>

          <p className="mt-6 text-sm text-slate-600">
            Don&apos;t have an account?{" "}
            <NavLink
              to="/signup"
              className="inline-block rounded font-semibold text-indigo-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
            >
              Sign up
            </NavLink>
          </p>
        </section>
      </main>
    </div>
  );
}
