import { useEffect, useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FileText, Sparkles } from "lucide-react";
import axios from "axios";
import { setChatHistory, setUserInfo } from "../../Redux/userSlicer.jsx";
import api from "../../axios.jsx";

function ProtectedRouter({ children }) {
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get(
          "/auth/me", { withCredentials: true }
        );

        if (response.status !== 200) {
          setLoading(false);
          return
        }

        const { user, chats } = response.data.data;

        dispatch(setUserInfo(user));
        dispatch(setChatHistory(chats));

        setLoading(false);

      } catch (error) {
        setLoading(false);
      }
    };

    fetchUser();
  }, [dispatch, navigate]);

  if (loading) {
    return (
      <div className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F5F3FF] via-[#F8FAFF] to-[#EFF6FF]">

        {/* Background Glow */}
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

        {/* Loading Content */}
        <div className="relative z-10 flex flex-col items-center px-6 text-center">

          {/* Animated Logo */}
          <div className="relative mb-8 flex h-28 w-28 items-center justify-center">

            {/* Outer Glow */}
            <div className="absolute inset-2 animate-pulse rounded-full bg-indigo-300/25 blur-xl" />

            {/* Static Ring */}
            <div className="absolute inset-0 rounded-full border-[3px] border-indigo-100" />

            {/* Rotating Ring */}
            <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-[#6366F1] border-r-[#38BDF8] [animation-duration:1.2s]" />

            {/* Document Icon */}
            <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#6366F1] via-[#7C7CF8] to-[#38BDF8] shadow-xl shadow-indigo-500/25">
              <FileText
                className="h-10 w-10 text-white"
                strokeWidth={1.6}
              />

              {/* AI Badge */}
              <div className="absolute -right-1.5 -top-1.5 flex h-8 w-8 items-center justify-center rounded-xl border-2 border-white bg-violet-500 shadow-md">
                <Sparkles
                  className="h-4 w-4 animate-pulse text-white"
                  strokeWidth={2}
                />
              </div>
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            AI PDF{" "}
            <span className="bg-gradient-to-r from-[#6366F1] to-[#38BDF8] bg-clip-text text-transparent">
              Chatbot
            </span>
          </h1>

          {/* Loading Message */}
          <p className="mt-2.5 text-sm font-medium text-slate-500">
            Preparing your workspace...
          </p>

          {/* Animated Dots */}
          <div className="mt-6 flex items-center justify-center gap-2">
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#6366F1] [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#A78BFA] [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#38BDF8]" />
          </div>

        </div>
      </div>
    );
  }

  return children

}

export default ProtectedRouter;