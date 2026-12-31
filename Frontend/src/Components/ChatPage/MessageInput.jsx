import React, { useEffect, useRef, useState } from "react";
import { LoaderCircle, Mic, MicOff, Send } from "lucide-react";
import api from "../../axios";

const MessageInput = ({ chatId,
  setMessages,
  isGenerating,
  setIsGenerating,
  setAnimatedMessageId,
  totalTokenUsage,
  setError }) => {
  const [value, setValue] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const textareaRef = useRef(null)

  // Auto-resize multiline textarea smoothly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [value]);



  const handleSubmit = async (e) => {
    e.preventDefault();

    const inputText = textareaRef.current.value.trim();

    if (!inputText || isGenerating) return;

    if (inputText.length > 5000) {
      setError({
        errorCode: 400,
        message: "Message cannot exceed 5000 characters.",
      });
      return;
    }

    if (totalTokenUsage >= 10000) {
      setError({
        errorCode: 429,
        message: "You have reached your token limit.",
      });
      return;
    }

    const handleError = (errorCode, message) => {
      if (errorCode === 400 || errorCode === 429) {
        setError({
          errorCode,
          message,
        });
      } else {
        setMessages((prev) => [
          ...prev,
          {
            _id: crypto.randomUUID(),
            role: "assistant",
            content: message,
            isError: true,
            errorCode,
          },
        ]);
      }
    };

    try {
      setIsGenerating(true);
      setError(null);
      textareaRef.current.value = ""

      setMessages((prev) => [
        ...prev,
        {
          _id: crypto.randomUUID(),
          role: "user",
          content: inputText,
        },
      ]);

      const response = await api.post("/message/generate", {
        chatId,
        inputText,
      });

      if (response?.data?.success) {
        const newMessage = response.data.data.message.messages[1];

        setMessages((prev) => [...prev, newMessage]);
        setAnimatedMessageId(newMessage?._id)
      } else {
        handleError(
          response.status,
          response.data.message || "Failed to generate response."
        );
      }
    } catch (error) {
      handleError(
        error.response?.status || 0,
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );

      console.log(error);
    } finally {
      setIsGenerating(false);
      textareaRef.current.value = ""
    }
  };

  const [isListening, setIsListening] = useState(false);
const recognitionRef = useRef(null);

  const handleMicrophone = () => {
  if (isListening) {
    recognitionRef.current?.stop();
    return;
  }

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Speech recognition is not supported in your browser.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognitionRef.current = recognition;

  recognition.lang = "en-IN";
  recognition.continuous = true;
  recognition.interimResults = true;

  const previousText = textareaRef.current.value;

  recognition.onstart = () => {
    setIsListening(true);
  };

  recognition.onresult = (event) => {
    let transcript = "";

    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }

    if (textareaRef.current) {
      textareaRef.current.value =
        previousText + (previousText ? " " : "") + transcript;
    }
  };

  recognition.onerror = (event) => {
    console.error("Microphone error:", event.error);
    setIsListening(false);
  };

  recognition.onend = () => {
    setIsListening(false);
    recognitionRef.current = null;
  };

  recognition.start();
};

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form
  onSubmit={handleSubmit}
  className="shrink-0 border-t border-violet-100 bg-gradient-to-b from-white to-[#F5F3FF]/60 px-3 py-3 backdrop-blur-xl sm:px-5 sm:py-4"
>
  <div
    className={`flex items-end gap-2 rounded-2xl border-[1.5px] px-3 py-2.5 transition-all duration-300 ${
      isGenerating
        ? "border-slate-200 bg-slate-50 opacity-80"
        : isListening
        ? "border-rose-300 bg-rose-50/30 shadow-md shadow-rose-100/60 ring-4 ring-rose-100/50"
        : "border-[#A78BFA]/45 bg-white shadow-md shadow-indigo-100/50 hover:border-[#A78BFA]/80 focus-within:border-[#6366F1] focus-within:shadow-lg focus-within:shadow-indigo-100/70 focus-within:ring-4 focus-within:ring-[#6366F1]/10"
    }`}
  >
    {/* Message Input */}
    <textarea
      ref={textareaRef}
      rows={1}
      disabled={isGenerating}
      onKeyDown={handleKeyDown}
      placeholder={
        isListening
          ? "Listening..."
          : "Ask anything about your PDF..."
      }
      aria-label="Ask anything about your PDF"
      className="max-h-[140px] min-h-[40px] min-w-0 flex-1 resize-none bg-transparent py-2 pl-1 text-[15px] font-medium leading-6 text-slate-800 caret-indigo-600 placeholder:font-normal placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed"
    />

    {/* Input Action Buttons */}
    <div className="flex shrink-0 items-center gap-2">

      {/* Microphone Button */}
      <button
        type="button"
        disabled={isGenerating}
        onClick={handleMicrophone}
        title={isListening ? "Stop listening" : "Voice input"}
        aria-label={isListening ? "Stop listening" : "Voice input"}
        aria-pressed={isListening}
        className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition-all duration-300 active:scale-95 disabled:pointer-events-none disabled:opacity-40 ${
          isListening
            ? "bg-rose-100 text-rose-600 ring-2 ring-rose-200"
            : "border border-violet-100 bg-[#F5F3FF] text-indigo-500 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-100 hover:text-indigo-600 hover:shadow-sm"
        }`}
      >
        {isListening && (
          <span className="absolute inset-0 rounded-xl bg-rose-400/20 motion-safe:animate-ping" />
        )}

        {isListening ? (
          <MicOff className="relative z-10 h-[18px] w-[18px]" />
        ) : (
          <Mic className="h-[18px] w-[18px]" />
        )}
      </button>

      {/* Send Button */}
      <button
        type="submit"
        disabled={isGenerating}
        title={isGenerating ? "Generating response..." : "Send message"}
        aria-label={
          isGenerating ? "Generating response..." : "Send message"
        }
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] via-[#7C6AF8] to-[#38BDF8] text-white shadow-md shadow-indigo-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/35 active:scale-95 disabled:translate-y-0 disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-none"
      >
        {isGenerating ? (
          <LoaderCircle className="h-5 w-5 animate-spin" />
        ) : (
          <Send className="h-[18px] w-[18px]" />
        )}
      </button>
    </div>
  </div>

  {/* Bottom Input Information */}
  <div className="mt-2 flex min-h-5 items-center justify-between gap-2 px-1">
    {isListening ? (
      <div className="flex items-center gap-2 text-xs font-medium text-rose-500">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
        </span>

        Listening... Speak now
      </div>
    ) : (
      <p className="text-[11px] font-medium text-slate-500">
        Press{" "}
        <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-600 shadow-xs">
          Enter
        </kbd>{" "}
        to send
        <span className="hidden sm:inline">
          {" "}· Shift + Enter for a new line
        </span>
      </p>
    )}

    {/* Character Counter */}
    <span
      className={`shrink-0 text-[11px] font-semibold tabular-nums ${
        value.length > 5000
          ? "text-red-500"
          : value.length >= 4500
          ? "text-amber-500"
          : "text-slate-400"
      }`}
    >
      {value.length}/5000
    </span>
  </div>
</form>
  );
};

export default MessageInput;