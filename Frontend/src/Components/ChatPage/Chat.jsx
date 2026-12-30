import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Copy, Sparkles, User, Check, Square, FileText, Volume2 } from "lucide-react";
import MessageInput from "./MessageInput";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";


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


function Reply({ content = "", animate , setCurrentPage , setActiveTab }) {
  const [visible, setVisible] = useState(
    animate ? 0 : content.length
  );

  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const responseRef = useRef(null);
  const copyTimer = useRef(null);

  useEffect(() => {
    if (
      !animate ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      setVisible(content.length);
      return;
    }

    setVisible(0);

    const parts = content.match(/\s+|\S+\s*/gu) ?? [];
    const batch = Math.max(1, Math.ceil(parts.length / 150));

    let index = 0;
    let length = 0;

    const timer = setInterval(() => {
      for (let i = 0; i < batch && index < parts.length; i++) {
        length += parts[index++].length;
      }

      setVisible(length);

      if (index >= parts.length) {
        clearInterval(timer);
      }
    }, 32);

    return () => clearInterval(timer);
  }, [animate, content]);

  useEffect(() => {
    return () => clearTimeout(copyTimer.current);
  }, []);

  const typing = animate && visible < content.length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);

      setCopied(true);

      clearTimeout(copyTimer.current);

      copyTimer.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const handleReadAloud = () => {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    if (speaking) {
      setSpeaking(false);
      return;
    }

    const text = responseRef.current?.innerText || content;

    const speech = new SpeechSynthesisUtterance(text);

    speech.rate = 1;

    speech.onend = () => setSpeaking(false);
    speech.onerror = () => setSpeaking(false);

    setSpeaking(true);

    window.speechSynthesis.speak(speech);
  };

  return (
    <div className="min-w-0 max-w-[95%] sm:max-w-[88%]">
      <div
        className="rounded-2xl rounded-tl-md border border-violet-100
        bg-white px-4 py-3.5 sm:px-5 sm:py-4 text-[15px]
        leading-7 text-slate-700 shadow-sm
        [overflow-wrap:anywhere]"
      >
        <div
          ref={responseRef}
          className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              // Main heading
              h1: ({ children }) => (
                <h1 className="mt-6 mb-3 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  {children}
                </h1>
              ),

              // Section heading
              h2: ({ children }) => (
                <h2 className="mt-6 mb-3 text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                  {children}
                </h2>
              ),

              // Subheading
              h3: ({ children }) => (
                <h3 className="mt-5 mb-2 text-base sm:text-lg font-semibold text-slate-900">
                  {children}
                </h3>
              ),

              h4: ({ children }) => (
                <h4 className="mt-4 mb-2 text-[15px] font-semibold text-slate-800">
                  {children}
                </h4>
              ),

              // Paragraph
              p: ({ children }) => (
                <p className="mb-3 leading-7 text-slate-700">
                  {children}
                </p>
              ),

              // Bold text
              strong: ({ children }) => (
                <strong className="font-semibold text-slate-900">
                  {children}
                </strong>
              ),

              // Italic text
              em: ({ children }) => (
                <em className="italic text-slate-700">
                  {children}
                </em>
              ),

              // Unordered list
              ul: ({ children }) => (
                <ul
                  className="my-3 list-disc space-y-1.5 pl-5
                  marker:text-indigo-500
                  [&_ul]:my-1.5 [&_ol]:my-1.5"
                >
                  {children}
                </ul>
              ),

              // Ordered list
              ol: ({ children, start }) => (
                <ol
                  start={start}
                  className="my-3 list-decimal space-y-2 pl-6
                  marker:font-semibold marker:text-indigo-600"
                >
                  {children}
                </ol>
              ),

              // List item
              li: ({ children }) => (
                <li className="pl-1 leading-7 text-slate-700 [&>p]:mb-1">
                  {children}
                </li>
              ),

              // Horizontal divider
              hr: () => (
                <hr className="my-5 border-0 border-t border-slate-200" />
              ),

              // Blockquote
              blockquote: ({ children }) => (
                <blockquote
                  className="my-4 rounded-r-xl border-l-4
                  border-indigo-400 bg-indigo-50/70
                  px-4 py-3 text-slate-700
                  [&>p]:mb-0"
                >
                  {children}
                </blockquote>
              ),

              // Code block
              pre: ({ children }) => (
                <pre
                  className="my-4 max-w-full overflow-x-auto
                  rounded-xl bg-[#1E293B] px-4 py-4
                  text-[13px] leading-6 text-slate-100
                  shadow-sm whitespace-pre
                  [&_code]:bg-transparent
                  [&_code]:p-0
                  [&_code]:text-inherit
                  [&_code]:border-0"
                >
                  {children}
                </pre>
              ),

              // Inline code
              code: ({ children, className }) => (
                <code
                  className={`rounded-md border border-indigo-100
                  bg-indigo-50 px-1.5 py-0.5 font-mono
                  text-[13px] text-indigo-700 ${className || ""}`}
                >
                  {children}
                </code>
              ),

              // Responsive table
              table: ({ children }) => (
                <div
                  className="my-4 max-w-full overflow-x-auto
                  rounded-xl border border-slate-200"
                >
                  <table className="w-full border-collapse text-left text-sm">
                    {children}
                  </table>
                </div>
              ),

              thead: ({ children }) => (
                <thead className="bg-indigo-50">
                  {children}
                </thead>
              ),

              tbody: ({ children }) => (
                <tbody className="divide-y divide-slate-100">
                  {children}
                </tbody>
              ),

              tr: ({ children }) => (
                <tr className="transition-colors hover:bg-indigo-50/40">
                  {children}
                </tr>
              ),

              th: ({ children }) => (
                <th
                  className="border-b border-indigo-100
                  px-4 py-3 font-semibold text-indigo-900
                  whitespace-nowrap"
                >
                  {children}
                </th>
              ),

              td: ({ children }) => (
                <td className="min-w-28 px-4 py-3 align-top text-slate-700">
                  {children}
                </td>
              ),

              // Page citations
              a: ({ href, children }) => {
                const match = href?.match(/^#page-(\d+)$/);

                if (match && Number(match[1]) > 0) {
                  const pageNumber = Number(match[1]);

                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentPage(pageNumber)
                        setActiveTab("pdf")
                      }}
                      title={`Go to page ${pageNumber}`}
                      className="mx-0.5 inline-flex items-center
                      gap-1 rounded-md border border-indigo-200/70
                      bg-indigo-50 px-2 py-0.5 align-middle
                      text-xs font-semibold text-indigo-600
                      transition-all duration-200
                      enabled:cursor-pointer
                      enabled:hover:border-indigo-300
                      enabled:hover:bg-indigo-100
                      enabled:hover:text-indigo-700"
                    >
                      <FileText className="h-3 w-3" />

                      Page {pageNumber}
                    </button>
                  );
                }

                return <span>{children}</span>;
              },

              // Prevent external image loading
              img: () => null,
            }}
          >
            {typing ? content.slice(0, visible) : content}
          </ReactMarkdown>
        </div>

        {/* Typing indicator */}
        {typing && (
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-4 w-0.5
            animate-pulse rounded-full bg-indigo-500 align-middle"
          />
        )}
      </div>

      {/* Response actions */}
      {!typing && (
        <div className="mt-1.5 flex items-center gap-1 pl-1">
          <button
            type="button"
            onClick={handleCopy}
            title="Copy response"
            aria-label="Copy response"
            className="inline-flex cursor-pointer items-center
            gap-1 rounded-lg px-2 py-1 text-xs font-medium
            text-slate-500 transition-colors
            hover:bg-violet-50 hover:text-indigo-600"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReadAloud}
            title={speaking ? "Stop reading" : "Read aloud"}
            aria-label={speaking ? "Stop reading" : "Read aloud"}
            className="inline-flex cursor-pointer items-center
            gap-1 rounded-lg px-2 py-1 text-xs font-medium
            text-slate-500 transition-colors
            hover:bg-violet-50 hover:text-indigo-600"
          >
            {speaking ? (
              <>
                <Square className="h-3.5 w-3.5" />
                Stop
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                Read aloud
              </>
            )}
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
const Chat = ({ chatHistory, chatId, totalTokenUsage = 0 , setCurrentPage , setActiveTab }) => {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [animatedMessageId, setAnimatedMessageId] = useState(null);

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
                  <Reply
                    content={msg.content}
                    animate={animatedMessageId === msg._id}
                    setCurrentPage={setCurrentPage}
                    setActiveTab={setActiveTab}
                  />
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
        setAnimatedMessageId={setAnimatedMessageId}
        error={error}
        setError={setError}
      />
    </section>
  );
};

export default Chat;
