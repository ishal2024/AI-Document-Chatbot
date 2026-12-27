import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Copy, Sparkles, User, Volume2 } from "lucide-react";
import MessageInput from "./MessageInput";

const TOKEN_LIMIT = 10000;

function BotIcon() {
  return (
    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-500 to-sky-400 text-white shadow-sm">
      <Bot className="h-4 w-4" />
    </div>
  );
}

function TokenBalance({ used }) {
  const left = Math.max(0, TOKEN_LIMIT - used);
  const percent = (left / TOKEN_LIMIT) * 100;
  const color = percent <= 20 ? "text-red-600" : percent <= 50 ? "text-amber-600" : "text-emerald-600";

  return (
    <div className="shrink-0 text-right" title={used.toLocaleString("en-IN") + " tokens used"}>
      <p className="text-xs font-semibold text-slate-600">
        <span className={"font-bold tabular-nums " + color}>{left.toLocaleString("en-IN")}</span>
        {" "}tokens left
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className={"h-full rounded-full bg-current transition-all " + color}
          style={{ width: percent + "%" }} />
      </div>
    </div>
  );
}

function Reply({ content, animate }) {
  const [visible, setVisible] = useState(animate ? 0 : content.length);

  useEffect(() => {
    if (!animate) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setVisible(content.length);
      return;
    }
    // Reveal words in small batches so long answers finish within a few seconds.
    const parts = content.match(/\s+|\S+\s*/gu) ?? [];
    const batch = Math.max(1, Math.ceil(parts.length / 150));
    let index = 0;
    let length = 0;
    const timer = setInterval(() => {
      for (let i = 0; i < batch && index < parts.length; i++) {
        length += parts[index++].length;
      }
      setVisible(length);
      if (index >= parts.length) clearInterval(timer);
    }, 32);
    return () => clearInterval(timer);
  }, [animate, content]);

  const typing = animate && visible < content.length;

  return (
    <div className="min-w-0 max-w-[88%]">
      <div className="whitespace-pre-wrap rounded-2xl rounded-tl-md border border-violet-100 bg-white px-4 py-3 text-[15px] font-medium leading-7 text-slate-800 shadow-sm [overflow-wrap:anywhere]">
        {typing ? content.slice(0, visible) : content}
        {typing && <span aria-hidden="true" className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-indigo-500 align-middle" />}
      </div>
      {!typing && (
        <div className="mt-1.5 flex items-center gap-1 pl-1">
          <button type="button" title="Copy response" aria-label="Copy response"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-violet-50 hover:text-indigo-600">
            <Copy className="h-3.5 w-3.5" /> Copy
          </button>
          <button type="button" title="Read aloud" aria-label="Read aloud"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-violet-50 hover:text-indigo-600">
            <Volume2 className="h-3.5 w-3.5" /> Read aloud
          </button>
        </div>
      )}
    </div>
  );
}

function ErrorNotice({ children }) {
  return (
    <div role="alert" className="flex min-w-0 items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-700">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      <span className="[overflow-wrap:anywhere]">{children}</span>
    </div>
  );
}

// totalTokenUsage is the saved usage for the supplied chatHistory snapshot.
const Chat = ({ chatHistory, chatId, totalTokenUsage = 0 }) => {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setMessages(chatHistory ?? []);
  }, [chatHistory]);

  const scrollRef = useRef(null);
  const listRef = useRef(null);
  const followBottom = useRef(true);

  useLayoutEffect(() => {
    const box = scrollRef.current;
    followBottom.current = true;
    box.scrollTop = box.scrollHeight;
  }, [messages, isGenerating, error]);

  useLayoutEffect(() => {
    const box = scrollRef.current;
    const observer = new ResizeObserver(() => {
      if (followBottom.current) box.scrollTop = box.scrollHeight;
    });
    observer.observe(listRef.current);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // MessageInput appends new messages after the saved history.
  const historyLength = chatHistory?.length ?? 0;
  const used = messages.slice(historyLength).reduce(
    (sum, msg) => sum + (msg.isError ? 0 : Number(msg.totalTokens ?? 0)),
    Number(totalTokenUsage)
  );

  return (
    <section aria-label="AI PDF Conversation"
      className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-gradient-to-b from-violet-50/60 via-white/80 to-white">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-violet-100 bg-white/90 px-3 py-3 backdrop-blur-md sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <BotIcon />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate text-sm font-bold text-slate-800">ChatPdf Assistant</h2>
              <Sparkles className="hidden h-3.5 w-3.5 shrink-0 text-indigo-500 sm:block" />
            </div>
            <p className="hidden truncate text-xs text-slate-500 sm:block">Instant answers from your document</p>
          </div>
        </div>
        <TokenBalance used={used} />
      </header>

      <div ref={scrollRef}
        onScroll={({ currentTarget: box }) => {
          followBottom.current = box.scrollHeight - box.clientHeight - box.scrollTop < 48;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5 sm:px-6">
        <div ref={listRef} className="mx-auto max-w-2xl space-y-5">
          {messages.map((msg, index) => {
            const key = msg._id ?? chatId + "-" + index;
            if (msg.role === "user") {
              return (
                <div key={key} className="flex items-end justify-end gap-2.5">
                  <div className="max-w-[84%] whitespace-pre-wrap rounded-2xl rounded-br-md border border-indigo-200/70 bg-indigo-50 px-4 py-3 text-[15px] font-medium leading-7 text-slate-900 shadow-sm [overflow-wrap:anywhere] sm:max-w-[78%]">
                    {msg.content}
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-violet-200 bg-white text-indigo-600 shadow-sm">
                    <User className="h-4 w-4" />
                  </div>
                </div>
              );
            }

            return (
              <div key={key} className="flex items-start gap-2.5">
                <BotIcon />
                {msg.isError ? (
                  <ErrorNotice>{msg.content}</ErrorNotice>
                ) : (
                  <Reply content={msg.content ?? ""}
                    animate={index >= historyLength && index === messages.length - 1} />
                )}
              </div>
            );
          })}

          {isGenerating && (
            <div role="status" className="flex items-start gap-2.5">
              <BotIcon />
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-violet-100 bg-white px-4 py-4 shadow-sm">
                <span className="sr-only">Generating response</span>
                {[0, 150, 300].map((delay) => (
                  <span key={delay} style={{ animationDelay: delay + "ms" }}
                    className="h-2 w-2 rounded-full bg-indigo-500 motion-safe:animate-bounce" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {error != null && (
        <div className="shrink-0 px-4 pb-2 sm:px-6">
          <ErrorNotice>{error.message ?? String(error)}</ErrorNotice>
        </div>
      )}

      <MessageInput
        chatId={chatId}
        totalTokenUsage={totalTokenUsage}
        setMessages={setMessages}
        isGenerating={isGenerating}
        setIsGenerating={setIsGenerating}
        error={error}
        setError={setError}
      />
    </section>
  );
};

export default Chat;
