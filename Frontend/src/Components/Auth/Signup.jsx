import React from "react";
import {
  FileText,
  Sparkles,
  Bot,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Zap,
  FileSearch,
  Upload,
} from "lucide-react";

const Signup = () => {

  const handleGoogleLogin = (e) => {
    e.preventDefault();
  window.location.href = `http://localhost:3000/auth/google`;
};

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F5F3FF] bg-gradient-to-br from-[#F5F3FF] via-indigo-50/90 to-sky-100/80 flex items-center justify-center p-4 sm:p-6 lg:p-10 font-sans text-[#1E293B]">
      {/* Ambient Soft Lavender, Primary Indigo & Accent Sky Blue Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[#A78BFA]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-28 h-[28rem] w-[28rem] rounded-full bg-[#38BDF8]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-[#6366F1]/25 blur-3xl"
      />

      {/* Main Glassmorphic Container */}
      <main className="relative z-10 w-full max-w-5xl rounded-3xl border border-white/75 bg-white/65 backdrop-blur-2xl shadow-[0_24px_70px_-15px_rgba(99,102,241,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Showcase Panel: AI & PDF Visual Experience */}
        <section className="relative lg:col-span-6 bg-gradient-to-br from-[#6366F1]/15 via-[#A78BFA]/15 to-[#38BDF8]/20 p-7 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-indigo-100/80">
          {/* Subtle Decorative Dot Pattern */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30 bg-[radial-gradient(#6366F1_1px,transparent_1px)] [background-size:20px_20px]"
          />

          {/* Top Brand Header */}
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6366F1] via-[#A78BFA] to-[#38BDF8] text-white shadow-lg shadow-[#6366F1]/25">
                <FileText className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#6366F1] shadow-sm">
                  <Sparkles className="h-2.5 w-2.5" />
                </span>
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-[#1E293B]">
                  DocuMind AI
                </span>
                <p className="text-[11px] font-medium text-[#6366F1] tracking-wide uppercase">
                  PDF Intelligence
                </p>
              </div>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#A78BFA]/40 bg-white/85 px-3 py-1 text-xs font-medium text-[#6366F1] shadow-sm backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
              Free to Start
            </span>
          </div>

          {/* Center Visual Preview: Upload PDF & Chat with AI */}
          <div className="relative my-8 lg:my-10 space-y-4">
            {/* Mock PDF Upload & Analysis Card */}
            <div className="rounded-2xl border border-white/85 bg-white/85 p-4 shadow-[0_12px_30px_-10px_rgba(99,102,241,0.16)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5F3FF] to-sky-50 border border-[#A78BFA]/30 text-[#6366F1]">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1E293B]">
                      Research_Paper_Final.pdf
                    </p>
                    <p className="text-xs text-slate-500">
                      Uploaded &amp; indexed • 42 pages ready
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#F5F3FF] px-2.5 py-1 text-[11px] font-semibold text-[#6366F1] border border-[#A78BFA]/35">
                  PDF
                </span>
              </div>

              {/* Stylized Progress / Extraction Bar */}
              <div className="mt-3.5 space-y-2">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5F3FF]">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#6366F1] via-[#A78BFA] to-[#38BDF8]" />
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                  <span>AI knowledge graph built</span>
                  <span className="text-[#6366F1]">100%</span>
                </div>
              </div>
            </div>

            {/* Mock AI Chat Response Card */}
            <div className="ml-4 sm:ml-8 rounded-2xl border border-[#A78BFA]/30 bg-gradient-to-br from-white/95 to-[#F5F3FF]/90 p-4 shadow-[0_16px_36px_-12px_rgba(99,102,241,0.2)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6366F1] mb-2">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>“Extract key conclusions and action items”</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#38BDF8] text-white shadow-sm">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-600">
                  <p>
                    I found{" "}
                    <span className="font-semibold text-[#6366F1]">
                      5 key findings
                    </span>{" "}
                    across pages 8–14, with direct citations and a concise
                    executive overview.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="rounded-md bg-[#F5F3FF] border border-[#A78BFA]/30 px-2 py-0.5 text-[11px] font-medium text-[#6366F1]">
                      Pages 8–14 cited
                    </span>
                    <span className="rounded-md bg-sky-50 border border-[#38BDF8]/35 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                      Instant Summary
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Feature Highlights */}
          <div className="relative grid grid-cols-3 gap-2.5 pt-2">
            <div className="rounded-xl border border-white/75 bg-white/65 p-2.5 text-center backdrop-blur-sm">
              <FileSearch className="mx-auto h-4 w-4 text-[#6366F1] mb-1" />
              <p className="text-[11px] font-semibold text-[#1E293B]">
                Smart Citations
              </p>
            </div>
            <div className="rounded-xl border border-white/75 bg-white/65 p-2.5 text-center backdrop-blur-sm">
              <Zap className="mx-auto h-4 w-4 text-[#A78BFA] mb-1" />
              <p className="text-[11px] font-semibold text-[#1E293B]">
                Fast Summaries
              </p>
            </div>
            <div className="rounded-xl border border-white/75 bg-white/65 p-2.5 text-center backdrop-blur-sm">
              <ShieldCheck className="mx-auto h-4 w-4 text-[#38BDF8] mb-1" />
              <p className="text-[11px] font-semibold text-[#1E293B]">
                Private &amp; Safe
              </p>
            </div>
          </div>
        </section>

        {/* Right Panel: Clean Signup Card */}
        <section className="lg:col-span-6 bg-white/85 backdrop-blur-xl p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="mx-auto w-full max-w-sm">
            {/* Subtle Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/35 bg-gradient-to-r from-[#F5F3FF] via-indigo-50 to-sky-50 px-3.5 py-1.5 text-xs font-semibold text-[#6366F1] mb-6 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#6366F1]" />
              <span>Start in Seconds</span>
            </div>

            {/* Heading & Meaningful Description */}
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
              Create your account
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              Turn lengthy PDFs into interactive conversations. Ask questions,
              extract insights, and get accurate, cited answers in seconds.
            </p>

            {/* Primary Action: Continue with Google Only */}
            <div className="mt-8">
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="group relative flex w-full items-center justify-center gap-3 rounded-2xl border border-[#A78BFA]/40 bg-white px-5 py-3.5 text-sm sm:text-base font-semibold text-[#1E293B] shadow-[0_8px_24px_-6px_rgba(99,102,241,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6366F1]/60 hover:bg-gradient-to-r hover:from-white hover:via-[#F5F3FF]/60 hover:to-sky-50/70 hover:shadow-[0_14px_30px_-8px_rgba(99,102,241,0.24)] focus:outline-none focus:ring-4 focus:ring-[#6366F1]/20 cursor-pointer"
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

                <ArrowRight className="h-4 w-4 text-[#A78BFA] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#6366F1]" />
              </button>
            </div>

            {/* Subtle Divider & Reassurance Note */}
            <div className="mt-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#A78BFA]/45 to-transparent" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Instant setup
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#A78BFA]/45 to-transparent" />
            </div>

            <div className="mt-5 rounded-2xl border border-[#A78BFA]/25 bg-gradient-to-r from-[#F5F3FF]/80 via-indigo-50/50 to-sky-50/70 px-4 py-3 flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#6366F1] shadow-sm">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <p className="text-xs leading-snug text-slate-600">
                No credit card required. Your uploaded PDFs stay encrypted and
                private to your workspace.
              </p>
            </div>

            {/* Login Navigation Link */}
            <p className="mt-8 text-center text-sm text-slate-600">
              Already have an account?{" "}
              <a
                href="/login"
                className="font-semibold text-[#6366F1] underline-offset-4 transition-colors duration-200 hover:text-[#A78BFA] hover:underline"
              >
                Log in
              </a>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Signup;