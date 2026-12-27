import React, { useState } from "react";
import {
    User,
    Mail,
    Calendar,
    MessageSquare,
    Zap,
    LogOut,
    AlertTriangle,
    Trash2,
    X,
    Loader2,
} from "lucide-react";
import Header from "./Header";
import { useDispatch, useSelector } from "react-redux";
import api from "../../axios";
import { useNavigate } from "react-router-dom";
import { clearUserData } from "../../Redux/userSlicer";


const Account = () => {
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch()
    const userInfo = useSelector((state) => state.user.userInfo);
    const chatHistory = useSelector((state) => state.user.chatHistory);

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



    const deleteUser = async () => {
        try {
            setIsDeleting(true);

            const response = await api.delete(
                "/auth/delete/user",
                {
                    withCredentials: true,
                }
            );

            if (response.data.success) {
                dispatch(clearUserData())
                navigate("/login", { replace: true });
                setIsDeleteModalOpen(false)
            } else {
                alert(response.data.message || "Failed to delete account.");
            }

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Something went wrong while deleting your account."
            );
        } finally {
            setIsDeleting(false);
            
        }
    };

    return (
        <div className="flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden bg-[#F5F3FF] text-[#1E293B] font-sans">
            <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10 space-y-6">
                {/* 1. Page Heading */}
                <header>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
                        My Account
                    </h1>
                    <p className="mt-1.5 text-sm sm:text-base text-[#64748B]">
                        Manage your profile, usage, and account settings.
                    </p>
                </header>

                {/* 2. Profile Information */}
                <section
                    aria-labelledby="profile-information-heading"
                    className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-7 shadow-sm"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 pb-6 border-b border-[#E2E8F0]">
                        {/* Circular Profile Picture with Subtle Gradient Border */}
                        <div className="w-fit shrink-0 rounded-full p-0.5 bg-gradient-to-tr from-[#6366F1] via-[#A78BFA] to-[#38BDF8] shadow-sm">
                            <div className="h-18 w-18 sm:h-20 sm:w-20 overflow-hidden rounded-full bg-[#F5F3FF] ring-2 ring-[#FFFFFF]">
                                <img
                                    src={userInfo.profilePicture}
                                    alt={userInfo.name}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </div>

                        <div className="min-w-0">
                            <h2
                                id="profile-information-heading"
                                className="text-lg font-semibold text-[#1E293B]"
                            >
                                Profile Information
                            </h2>
                            <p className="mt-1 text-sm text-[#64748B]">
                                Your account details associated with ChatPdf.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F3FF]/50 p-4">
                            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#64748B]">
                                <User className="h-3.5 w-3.5 text-[#6366F1]" />
                                <span>Full Name</span>
                            </div>
                            <p className="mt-2 truncate text-sm sm:text-base font-semibold text-[#1E293B]">
                                {userInfo.name}
                            </p>
                        </div>

                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F3FF]/50 p-4">
                            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#64748B]">
                                <Mail className="h-3.5 w-3.5 text-[#A78BFA]" />
                                <span>Email Address</span>
                            </div>
                            <p className="mt-2 truncate text-sm sm:text-base font-semibold text-[#1E293B]">
                                {userInfo.email}
                            </p>
                        </div>

                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F3FF]/50 p-4 sm:col-span-2 lg:col-span-1">
                            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#64748B]">
                                <Calendar className="h-3.5 w-3.5 text-[#38BDF8]" />
                                <span>Account Created On</span>
                            </div>
                            <p className="mt-2 truncate text-sm sm:text-base font-semibold text-[#1E293B]">
                                {userInfo?.createdAt &&
                                    new Date(userInfo.createdAt).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                    })}
                            </p>
                        </div>
                    </div>
                </section>

                {/* 3. Account Statistics */}
                <section aria-labelledby="account-statistics-heading">
                    <h2
                        id="account-statistics-heading"
                        className="mb-3.5 text-base sm:text-lg font-semibold text-[#1E293B]"
                    >
                        Account Statistics
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Total Chats */}
                        <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-[#64748B]">
                                        Total Chats
                                    </p>
                                    <p className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
                                        {chatHistory.length}
                                    </p>
                                </div>
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6366F1]/10 text-[#6366F1]">
                                    <MessageSquare className="h-6 w-6" />
                                </div>
                            </div>
                        </div>

                        {/* Total Tokens Used */}
                        <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-[#64748B]">
                                        Total Tokens Used
                                    </p>
                                    <p className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
                                        {chatHistory?.reduce(
                                            (total, chat) => total + (chat.totalTokenUsage ?? 0),
                                            0
                                        ) ?? 0}
                                    </p>
                                </div>
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#0284C7]">
                                    <Zap className="h-6 w-6" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 4. Sign Out */}
                <section
                    aria-labelledby="sign-out-heading"
                    className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6 shadow-sm"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#6366F1]">
                                <LogOut className="h-5 w-5" />
                            </div>
                            <div>
                                <h2
                                    id="sign-out-heading"
                                    className="text-base font-semibold text-[#1E293B]"
                                >
                                    Sign Out
                                </h2>
                                <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                                    Sign out of your ChatPdf session on this device. You can log
                                    back in anytime.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleSignOut}
                            disabled={isLoggingOut}
                            className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] via-[#7C7CF8] to-[#38BDF8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#6366F1]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#6366F1]/30 focus:outline-none focus:ring-4 focus:ring-[#6366F1]/20 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed disabled:translate-y-0 disabled:shadow-none"
                        >
                            {isLoggingOut ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Signing out...</span>
                                </>
                            ) : (
                                <>
                                    <LogOut className="h-4 w-4" />
                                    <span>Sign Out</span>
                                </>
                            )}
                        </button>
                    </div>
                </section>

                {/* 5. Danger Zone */}
                <section
                    aria-labelledby="danger-zone-heading"
                    className="rounded-2xl border border-rose-200 bg-rose-50/75 p-5 sm:p-6"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-[#FFFFFF] text-rose-600">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            <div>
                                <h2
                                    id="danger-zone-heading"
                                    className="text-base font-semibold text-rose-900"
                                >
                                    Danger Zone
                                </h2>
                                <p className="mt-1 max-w-xl text-xs sm:text-sm leading-relaxed text-rose-700">
                                    Deleting your account will permanently remove all chats,
                                    uploaded PDFs, and associated data. This action cannot be
                                    undone.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsDeleteModalOpen(true)}
                            className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-rose-700 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-rose-500/25 cursor-pointer"
                        >
                            <Trash2 className="h-4 w-4" />
                            <span>Delete Account</span>
                        </button>
                    </div>
                </section>
            </div>

            {/* Delete Account Confirmation Modal */}
            {isDeleteModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-account-modal-title"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                >
                    {/* Blurred Backdrop */}
                    <div
                        onClick={() => setIsDeleteModalOpen(false)}
                        aria-hidden="true"
                        className="fixed inset-0 bg-[#1E293B]/35 backdrop-blur-xs"
                    />

                    {/* Modal Content */}
                    <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-7 shadow-xl">
                        <button
                            type="button"
                            onClick={() => setIsDeleteModalOpen(false)}
                            disabled={isDeleting}
                            aria-label="Close confirmation modal"
                            className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-xl text-[#64748B] transition-colors hover:bg-[#F5F3FF] hover:text-[#1E293B] cursor-pointer"
                        >
                            <X className="h-4 w-4" />
                        </button>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
                            <AlertTriangle className="h-6 w-6" />
                        </div>

                        <h3
                            id="delete-account-modal-title"
                            className="mt-4 text-lg font-bold text-[#1E293B]"
                        >
                            Delete Account
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                            Are you sure you want to permanently delete your account? All
                            chats, uploaded PDFs, and associated data will be erased forever.
                        </p>

                        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                            <button
                                type="button"
                                onClick={() => setIsDeleteModalOpen(false)}
                                disabled={isDeleting}
                                className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#1E293B] transition-colors hover:bg-[#F5F3FF] cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={deleteUser}
                                disabled={isDeleting}
                                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isDeleting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Deleting Account...</span>
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-4 w-4" />
                                        <span>Delete Account</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Account;