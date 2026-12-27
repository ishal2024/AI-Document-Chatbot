import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import { ChevronRight, FileText, Loader2, LogOut, Menu, Settings, Sparkles, User, X } from "lucide-react";
import api from "../../axios";
import { clearUserData } from "../../Redux/userSlicer";

const Header = ({ onOpenSidebar, sidebarOpen = false }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch()

  const handleSignOut = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      const response = await api.get(
        "/auth/logout",
        {
          withCredentials: true,
        }
      );

      if (response.data.success === false) {
        return alert(response.data.message || "Logout failed.");
      }
      dispatch(clearUserData())
      navigate("/login", { replace: true });

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to logout. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const userInfo = useSelector((state) => state.user.userInfo);

  return (
    <>
      <header className="relative w-full shrink-0 border-b border-[#A78BFA]/25 bg-gradient-to-r from-[#F5F3FF]/95 via-white/90 to-sky-50/90 backdrop-blur-md">
        <div className="mx-auto grid grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_auto_1fr] lg:flex h-16 sm:h-[72px] max-w-6xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          <button type="button" onClick={onOpenSidebar} aria-label="Open chat sidebar"
            aria-expanded={sidebarOpen} aria-controls="chat-sidebar"
            className="grid size-10 place-items-center rounded-xl text-indigo-600 hover:bg-indigo-100 lg:hidden">
            <Menu size={22} />
          </button>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `group inline-flex items-center gap-2.5 sm:gap-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6366F1]/40 ${isActive ? "[&>div]:ring-2 [&>div]:ring-indigo-200 [&>div]:ring-offset-2" : ""
              }`
            }
          >
            <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#6366F1] via-[#A78BFA] to-[#38BDF8] text-white shadow-md shadow-[#6366F1]/25 transition-transform duration-200 group-hover:scale-105">
              <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full bg-white text-[#6366F1] shadow-sm">
                <Sparkles className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
              </span>
            </div>

            <span className="text-lg sm:text-xl font-bold tracking-tight text-[#1E293B]">
              Chat
              <span className="bg-gradient-to-r from-[#6366F1] via-[#A78BFA] to-[#38BDF8] bg-clip-text text-transparent">
                Pdf
              </span>
            </span>
          </NavLink>

          {/* Right: Auth Actions or User Profile Trigger */}
          <div className="flex items-center justify-self-end gap-1 sm:gap-3">
            {!userInfo ? (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `inline-flex items-center justify-center whitespace-nowrap rounded-lg sm:rounded-xl border px-2.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200 ${isActive
                      ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                      : "border-indigo-200/80 bg-white/90 text-indigo-600"
                    }`
                  }
                >
                  Log in
                </NavLink>

                <NavLink
                  to="/signup"
                  className={({ isActive }) =>
                    `inline-flex items-center justify-center whitespace-nowrap rounded-lg sm:rounded-xl bg-gradient-to-r from-[#6366F1] via-[#7C7CF8] to-[#38BDF8] px-3 py-2 sm:px-4.5 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/30 focus:outline-none focus:ring-2 focus:ring-indigo-300 ${isActive ? "ring-2 ring-indigo-300 ring-offset-2" : ""
                    }`
                  }
                >
                  Sign up
                </NavLink>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label="Open account drawer"
                aria-expanded={isDrawerOpen}
                className="group relative rounded-full p-0.5 bg-gradient-to-tr from-[#6366F1] via-[#A78BFA] to-[#38BDF8] shadow-md shadow-[#6366F1]/20 transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-[#6366F1]/30 focus:outline-none focus:ring-4 focus:ring-[#6366F1]/20 cursor-pointer"
              >
                <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center overflow-hidden rounded-full bg-[#F5F3FF]">
                  {userInfo?.profilePicture && !imgError ? (
                    <img
                      src={userInfo?.profilePicture}
                      alt={userInfo?.name}
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-5 w-5 text-[#6366F1]" />
                  )}
                </div>
              </button>
            )}
          </div>
        </div>
      </header >

      {/* Account Drawer Backdrop */}
      < div
        onClick={() => setIsDrawerOpen(false)}
        aria-hidden="true"
      className = {`fixed inset-0 z-40 bg-[#1E293B]/25 backdrop-blur-[2px] transition-opacity duration-300 ${isDrawerOpen
        ? "opacity-100 pointer-events-auto"
        : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Slide-Over Account Drawer */}
      <aside
        aria-label="Account menu"
        aria-hidden={!isDrawerOpen}
        className={`fixed top-0 right-0 z-50 flex h-full w-[85vw] max-w-xs sm:max-w-sm flex-col justify-between border-l border-[#A78BFA]/25 bg-white/95 backdrop-blur-2xl shadow-[-20px_0_60px_-15px_rgba(99,102,241,0.22)] transition-transform duration-300 ease-out ${isDrawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div>
          {/* Drawer Top Bar */}
          <div className="flex items-center justify-between border-b border-[#A78BFA]/20 bg-gradient-to-r from-[#F5F3FF]/80 to-sky-50/70 px-5 py-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#6366F1]" />
              <span className="text-sm font-semibold tracking-tight text-[#1E293B]">
                Account
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              aria-label="Close account drawer"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#A78BFA]/25 bg-white/80 text-slate-500 transition-all duration-200 hover:border-[#6366F1]/40 hover:bg-[#F5F3FF] hover:text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/30 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* User Profile Card */}
          <div className="p-5">
            <div className="rounded-2xl border border-[#A78BFA]/25 bg-gradient-to-br from-[#F5F3FF] via-white to-sky-50/80 p-4 shadow-sm">
              <div className="flex items-center gap-3.5">
                <div className="shrink-0 rounded-full p-0.5 bg-gradient-to-tr from-[#6366F1] via-[#A78BFA] to-[#38BDF8] shadow-sm">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white">
                    {userInfo?.profilePicture && !imgError ? (
                      <img
                        src={userInfo?.profilePicture}
                        alt={userInfo?.name}
                        onError={() => setImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-6 w-6 text-[#6366F1]" />
                    )}
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-[#1E293B]">
                    {userInfo?.name}
                  </p>
                  <p className="truncate text-xs sm:text-sm text-slate-500">
                    {userInfo?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Drawer Menu Options */}
            <nav className="mt-5 space-y-2" aria-label="Account options">
              <NavLink
                to="/account"
                onClick={() => setIsDrawerOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-2xl border px-3.5 py-3 text-sm font-semibold transition-all duration-200 hover:border-[#A78BFA]/30 hover:bg-[#F5F3FF]/80 ${isActive ? "bg-[#F5F3FF] text-indigo-700 border-[#6366F1]/50" : "border-transparent text-[#1E293B]"
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#6366F1] border border-[#A78BFA]/25 transition-colors duration-200 group-hover:bg-white">
                    <Settings className="h-4 w-4" />
                  </span>
                  My Account
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#6366F1]" />
              </NavLink>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={isLoggingOut}
                className="group flex w-full items-center justify-between rounded-2xl border border-transparent px-3.5 py-3 text-sm font-semibold text-[#1E293B] transition-all duration-200 hover:border-rose-200/80 hover:bg-rose-50/70 hover:text-rose-600 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500 border border-rose-100 transition-colors duration-200 group-hover:bg-white">
                    {isLoggingOut ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="h-4 w-4" />
                    )}
                  </span>

                  {isLoggingOut ? "Signing out..." : "Sign out"}
                </span>
              </button>
            </nav>
          </div>
        </div>

        {/* Subtle Drawer Footer */}
        <div className="border-t border-[#A78BFA]/20 bg-[#F5F3FF]/50 px-5 py-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FileText className="h-3.5 w-3.5 text-[#6366F1]" />
            <span>ChatPdf AI Workspace</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Header;
