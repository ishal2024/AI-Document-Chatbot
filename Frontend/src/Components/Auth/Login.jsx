import React, { useState } from "react";
import {
  FileText,
  Sparkles,
  Bot,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Zap,
  FileSearch,
} from "lucide-react";

const Login = () => {


const handleGoogleLogin = () => {
  window.location.href = `${import.meta.env.VITE_BACKEND_URL}/auth/google`;
};

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-indigo-50 via-purple-50 to-sky-100 flex items-center justify-center p-4 sm:p-6 lg:p-10 font-sans text-slate-800">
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

      {/* Main Glassmorphic Container */}
      <main className="relative z-10 w-full max-w-5xl rounded-3xl border border-white/70 bg-white/60 backdrop-blur-2xl shadow-[0_24px_70px_-15px_rgba(79,70,229,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Showcase Panel: AI & PDF Visual Experience */}
        <section className="relative lg:col-span-6 bg-gradient-to-br from-indigo-100/90 via-purple-100/80 to-sky-100/90 p-7 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-indigo-100/80">
          {/* Subtle Decorative Grid Pattern */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:20px_20px]"
          />

          {/* Top Brand Header */}
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 text-white shadow-lg shadow-indigo-500/25">
                <FileText className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm">
                  <Sparkles className="h-2.5 w-2.5" />
                </span>
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-900 via-violet-800 to-sky-800 bg-clip-text text-transparent">
                  DocuMind AI
                </span>
                <p className="text-[11px] font-medium text-indigo-600/80 tracking-wide uppercase">
                  PDF Intelligence
                </p>
              </div>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1 text-xs font-medium text-indigo-700 shadow-sm backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-violet-500" />
              AI Workspace
            </span>
          </div>

          {/* Center Interactive-Style Visual Preview */}
          <div className="relative my-8 lg:my-10 space-y-4">
            {/* Mock PDF Document Card */}
            <div className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-[0_12px_30px_-10px_rgba(99,102,241,0.16)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-50 to-indigo-100 border border-indigo-100 text-indigo-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      Product_Research_2026.pdf
                    </p>
                    <p className="text-xs text-slate-500">
                      24 pages • Ready for AI analysis
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 border border-indigo-100">
                  PDF
                </span>
              </div>

              {/* Stylized Document Lines */}
              <div className="mt-3.5 space-y-2">
                <div className="h-2 w-11/12 rounded-full bg-gradient-to-r from-indigo-100 to-purple-100" />
                <div className="h-2 w-4/5 rounded-full bg-gradient-to-r from-sky-100 to-indigo-100" />
              </div>
            </div>

            {/* Mock AI Conversation Preview */}
            <div className="ml-4 sm:ml-8 rounded-2xl border border-indigo-100/90 bg-gradient-to-br from-white/95 to-indigo-50/80 p-4 shadow-[0_16px_36px_-12px_rgba(79,70,229,0.2)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 mb-2">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>“Summarize the key insights from page 12”</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-sm">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-600">
                  <p>
                    Section 4 highlights a{" "}
                    <span className="font-semibold text-indigo-700">
                      38% faster workflow
                    </span>{" "}
                    using automated citation mapping and instant multi-document
                    synthesis.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="rounded-md bg-purple-100/80 px-2 py-0.5 text-[11px] font-medium text-violet-700">
                      Page 12 cited
                    </span>
                    <span className="rounded-md bg-sky-100/80 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                      Key Takeaways
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Feature Highlights */}
          <div className="relative grid grid-cols-3 gap-2.5 pt-2">
            <div className="rounded-xl border border-white/70 bg-white/60 p-2.5 text-center backdrop-blur-sm">
              <FileSearch className="mx-auto h-4 w-4 text-indigo-600 mb-1" />
              <p className="text-[11px] font-semibold text-slate-700">
                Smart Citations
              </p>
            </div>
            <div className="rounded-xl border border-white/70 bg-white/60 p-2.5 text-center backdrop-blur-sm">
              <Zap className="mx-auto h-4 w-4 text-violet-600 mb-1" />
              <p className="text-[11px] font-semibold text-slate-700">
                Instant Answers
              </p>
            </div>
            <div className="rounded-xl border border-white/70 bg-white/60 p-2.5 text-center backdrop-blur-sm">
              <ShieldCheck className="mx-auto h-4 w-4 text-sky-600 mb-1" />
              <p className="text-[11px] font-semibold text-slate-700">
                Private & Safe
              </p>
            </div>
          </div>
        </section>

        {/* Right Panel: Clean Login Card */}
        <section className="lg:col-span-6 bg-white/80 backdrop-blur-xl p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="mx-auto w-full max-w-sm">
            {/* Subtle Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-gradient-to-r from-indigo-50 via-purple-50 to-sky-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 mb-6 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span>Your AI PDF Companion</span>
            </div>

            {/* Welcoming Heading & Meaningful Description */}
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              Sign in to chat with your PDFs, uncover instant summaries, and
              turn dense documents into clear answers in seconds.
            </p>

            {/* Primary Authentication Action: Google Only */}
            <div className="mt-8">
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="group relative flex w-full items-center justify-center gap-3 rounded-2xl border border-indigo-200/80 bg-white px-5 py-3.5 text-sm sm:text-base font-semibold text-slate-800 shadow-[0_8px_24px_-6px_rgba(79,70,229,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-gradient-to-r hover:from-white hover:via-indigo-50/40 hover:to-sky-50/50 hover:shadow-[0_14px_30px_-8px_rgba(79,70,229,0.22)] focus:outline-none focus:ring-4 focus:ring-indigo-500/20 cursor-pointer"
              >
                {/* Official Google Logo SVG */}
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

                <span>Continue with Google</span>

                <ArrowRight className="h-4 w-4 text-indigo-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-indigo-600" />
              </button>
            </div>

            {/* Subtle Divider & Reassurance Note */}
            <div className="mt-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-indigo-200/70 to-transparent" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                One-click access
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-indigo-200/70 to-transparent" />
            </div>

            <div className="mt-5 rounded-2xl border border-indigo-100/70 bg-gradient-to-r from-indigo-50/60 via-purple-50/50 to-sky-50/60 px-4 py-3 flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <p className="text-xs leading-snug text-slate-600">
                Your uploaded PDFs stay encrypted and private to your personal
                workspace.
              </p>
            </div>

            {/* Sign Up Navigation Link */}
            <p className="mt-8 text-center text-sm text-slate-600">
              Don&apos;t have an account?{" "}
              <a
                href="/signup"
                className="font-semibold text-indigo-600 underline-offset-4 transition-colors duration-200 hover:text-violet-700 hover:underline"
              >
                Sign up
              </a>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Login;