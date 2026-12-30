import React, { useEffect, useRef, useState } from "react";
import { FileText, MessageSquare, GripVertical } from "lucide-react";
import Chat from "./Chat";
import api from "../../axios";
import { useParams } from "react-router-dom";
import DocumentViewer from "./DocumentViewer/DocumentViewer";

const ChatPage = () => {
  const containerRef = useRef(null);
  const [activeTab, setActiveTab] = useState("chat"); // "pdf" | "chat" (mobile)
  const [leftWidthPercent, setLeftWidthPercent] = useState(52);
  const [isDragging, setIsDragging] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  // To enable page citation
  const [currentPage, setCurrentPage] = useState(1);

  // Sync desktop breakpoint for split-pane sizing
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateMatch = () => setIsDesktop(mediaQuery.matches);
    updateMatch();

    mediaQuery.addEventListener("change", updateMatch);
    return () => mediaQuery.removeEventListener("change", updateMatch);
  }, []);

  // Draggable split-pane divider on desktop
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (event) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;

      const offsetX = event.clientX - rect.left;
      const nextPercent = (offsetX / rect.width) * 100;
      const clamped = Math.max(32, Math.min(68, nextPercent));
      setLeftWidthPercent(clamped);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  const { chatId } = useParams();

  const [chat, setChat] = useState([]);
  const [messages, setMessages] = useState([]);

  const fetchChatDetails = async () => {
    try {
      console.log("fetch function is callig ")
      const response = await api.get(`/chat/${chatId}`);

      if (response.data.success) {
        const { chat, messages } = response.data.data;


        setChat(chat);
        setMessages(messages);
      }
    } catch (error) {
      console.log(error)
      console.log(
        error.response?.data?.message || "Failed to fetch chat details"
      );
    }
  };

  useEffect(() => {
    fetchChatDetails();
  }, [chatId]);


  return (
    <div
      ref={containerRef}
      className={`flex flex-1 min-h-0 min-w-0 w-full flex-col overflow-hidden bg-[#F5F3FF] text-[#1E293B] lg:flex-row ${isDragging ? "select-none cursor-col-resize" : ""
        }`}
    >
      {/* Mobile Tab Switcher */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#A78BFA]/20 bg-white/85 px-4 py-2.5 backdrop-blur-md lg:hidden">

        {/* Document Name */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-100">
            <FileText className="h-4.5 w-4.5 text-[#6366F1]" />
          </div>

          <span
            title={chat?.documentName}
            className="truncate text-sm font-semibold text-[#1E293B]"
          >
            {chat?.documentName}
          </span>
        </div>

        {/* Tab Switcher */}
        <div className="flex shrink-0 items-center gap-1 rounded-xl border border-[#A78BFA]/20 bg-[#F5F3FF] p-1">
          <button
            type="button"
            onClick={() => setActiveTab("pdf")}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 ${activeTab === "pdf"
                ? "bg-white text-[#6366F1] shadow-sm"
                : "text-slate-500 hover:bg-white/50 hover:text-[#6366F1]"
              }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("chat")}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 ${activeTab === "chat"
                ? "bg-white text-[#6366F1] shadow-sm"
                : "text-slate-500 hover:bg-white/50 hover:text-[#6366F1]"
              }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">AI Chat</span>
          </button>
        </div>

      </div>

      {/* Left Section: PDF Viewer */}
      <div
        style={isDesktop ? { width: `${leftWidthPercent}%` } : undefined}
        className={`min-h-0 min-w-0 flex-1 lg:flex-none overflow-hidden ${activeTab === "pdf" ? "flex" : "hidden lg:flex"
          }`}
      >
        <DocumentViewer fileUrl={chat?.documentUrl} fileName={chat?.documentName} currentPage={currentPage}
  setCurrentPage={setCurrentPage} />
      </div>

      {/* Desktop Draggable Resizer Divider */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize PDF viewer and AI chat panels"
        onMouseDown={() => setIsDragging(true)}
        className="group relative hidden lg:flex w-2 shrink-0 cursor-col-resize items-center justify-center border-x border-[#A78BFA]/20 bg-[#F5F3FF]/80 transition-colors hover:bg-[#6366F1]/15"
      >
        <div
          className={`flex h-10 w-4 items-center justify-center rounded-full border border-[#A78BFA]/35 bg-white shadow-xs transition-colors group-hover:border-[#6366F1]/60 ${isDragging ? "border-[#6366F1] bg-[#F5F3FF]" : ""
            }`}
        >
          <GripVertical className="h-3.5 w-3.5 text-[#A78BFA] group-hover:text-[#6366F1]" />
        </div>
      </div>

      {/* Right Section: AI Conversation */}
      <div
        className={`min-h-0 min-w-0 flex-1 overflow-hidden ${activeTab === "chat" ? "flex" : "hidden lg:flex"
          }`}
      >
        <Chat chatHistory={messages} chatId={chat?._id} totalTokenUsage={chat?.totalTokenUsage} setCurrentPage={setCurrentPage} setActiveTab={setActiveTab} />
      </div>
    </div>
  );
};

export default ChatPage;