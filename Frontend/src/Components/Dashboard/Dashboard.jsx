import React, { useState } from "react";
import { Menu, FileText, Sparkles } from "lucide-react";
import Sidebar from "./Sidebar";
import UploadPDF from "./UploadPDF";

const Dashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeChatId, setActiveChatId] = useState("chat-1");

  const handleNewChat = () => {
    setActiveChatId(null);
  };

  return (
    <div className="flex flex-1 min-h-0 w-full overflow-hidden bg-[#F5F3FF] text-[#1E293B] font-sans">
      {/* Left Sidebar */}
      

      {/* Right Main Content Column */}
      <div className="relative flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden bg-gradient-to-br from-[#F5F3FF] via-white/80 to-sky-50/70">
        {/* Subtle Ambient Background Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-10 h-72 w-72 rounded-full bg-[#A78BFA]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-[#38BDF8]/15 blur-3xl"
        />

        {/* Scrollable Main PDF Upload Area */}
        <main className="relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
          <UploadPDF />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;