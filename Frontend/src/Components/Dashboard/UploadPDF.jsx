import React, { useRef, useState } from "react";
import {
  Upload,
  FileText,
  Sparkles,
  CheckCircle2,
  Trash2,
  AlertCircle,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../axios";
import { useDispatch, useSelector } from "react-redux";
import { setUpdateChatHistory } from "../../Redux/userSlicer";
import { extractPdfText } from "./extractPdfText";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const UploadPDF = () => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const dispatch = useDispatch()
  const userInfo = useSelector((state) => state.user.userInfo)

  const formatFileSize = (bytes) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleFileValidation = (file) => {
    if (!file) return;

    if (file.type !== "application/pdf") {
    setErrorMessage("Only PDF files are supported.");
    setSelectedFile(null);
    return false;
  }


    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage("File exceeds the maximum limit of 10 MB.");
      setSelectedFile(null);
      return false;
    }

    setErrorMessage("");
    setSelectedFile(file);
    return true
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files?.[0];
    handleFileValidation(droppedFile);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    handleFileValidation(file);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setErrorMessage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const navigate = useNavigate();



 const createChat = async () => {
  const file = fileInputRef.current?.files?.[0];

  if (!file || isCreating) return;

  try {
    setIsCreating(true);
    setErrorMessage(null);

    if (handleFileValidation(file) === false) return;

    // Extract native and image text on frontend
    const pages = await extractPdfText(file);

    // Check whether PDF contains readable text
    const hasText = pages.some((page) => page.text.trim());

    if (!hasText) {
      setErrorMessage("No readable text found in this PDF.");
      return;
    }

    const formData = new FormData();

    // Original PDF for Cloudinary
    formData.append("document", file);

    // Extracted text for embeddings
    formData.append(
      "pages",
      JSON.stringify(
        pages.map(({ pageNumber, text }) => ({
          pageNumber,
          text,
        }))
      )
    );

    const response = await api.post("/chat/create", formData);

    if (response.data.success) {
      const { chat } = response.data.data;

      dispatch(setUpdateChatHistory(chat));

      navigate(`/chat/${chat._id}`);
    } else {
      setErrorMessage(
        response.data.message || "Failed to create chat."
      );
    }
  } catch (error) {
    setErrorMessage(
      error.response?.data?.message ||
      "Unable to process PDF. Please try again."
    );

    console.log(error);
  } finally {
    setIsCreating(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }
};

  return (
    <div className="flex min-h-full w-full items-center justify-center px-4 py-10 sm:px-8 lg:px-12">
      <div className="w-full max-w-2xl">
        {/* Heading & Short Description */}
        <div className="text-center">
          <div className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#A78BFA]/35 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#6366F1] shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI PDF Assistant</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#1E293B]">
            Chat with your PDF
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base leading-relaxed text-slate-600">
            Upload a PDF to summarize key points, extract insights, and
            ask questions with instant AI answers.
          </p>
        </div>

        {/* Upload Dropzone Card */}
        <div className="mt-8 rounded-3xl border border-white/80 bg-white/85 p-5 sm:p-7 shadow-[0_20px_50px_-15px_rgba(99,102,241,0.14)] backdrop-blur-xl">
          {errorMessage && (
            <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-xs sm:text-sm font-medium text-rose-600">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 sm:py-14 text-center transition-all duration-200 ${isDragging
              ? "border-[#6366F1] bg-[#F5F3FF] scale-[1.01] shadow-inner"
              : selectedFile
                ? "border-[#38BDF8]/70 bg-gradient-to-b from-[#F5F3FF]/60 to-sky-50/50"
                : "border-[#A78BFA]/50 bg-[#F5F3FF]/40 hover:border-[#6366F1]/70 hover:bg-[#F5F3FF]/75"
              }`}
          >
            {!selectedFile ? (
              <>
                <div
                  className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A78BFA]/30 bg-white text-[#6366F1] shadow-sm transition-transform duration-200 ${isDragging ? "scale-110" : "group-hover:-translate-y-0.5"
                    }`}
                >
                  <Upload className="h-6 w-6" />
                </div>

                <p className="text-base sm:text-lg font-semibold text-[#1E293B]">
                  {isDragging
                    ? "Drop your PDF file here"
                    : "Drag & drop your PDF here"}
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
                  or browse directly from your device
                </p>

                <button
                  type="button"
                  onClick={() => {
                    if (userInfo === null) {
                      setErrorMessage("Please log in to upload a PDF.");
                      return;
                    }

                    fileInputRef.current?.click();
                  }}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] via-[#7C7CF8] to-[#38BDF8] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#6366F1]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#6366F1]/30 focus:outline-none focus:ring-4 focus:ring-[#6366F1]/20 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  <span>Upload PDF</span>
                </button>
              </>
            ) : (
              /* Selected File Preview State */
              <div className="w-full max-w-md">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#38BDF8] border border-[#38BDF8]/30 shadow-sm">
                  <CheckCircle2 className="h-6 w-6" />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#A78BFA]/30 bg-white p-3.5 text-left shadow-sm">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#6366F1]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1E293B]">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(selectedFile.size)} 
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleClearFile}
                    aria-label="Remove selected file"
                    className="shrink-0 rounded-xl p-2 text-slate-400 transition-colors duration-150 hover:bg-rose-50 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-xl border border-[#A78BFA]/35 bg-white px-4 py-2.5 text-sm font-semibold text-[#1E293B] transition-colors duration-200 hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
                  >
                    Change file
                  </button>
                  <button
                    type="button"
                    onClick={createChat}
                    disabled={isCreating}
                    className="inline-flex min-w-[165px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] via-[#7C7CF8] to-[#38BDF8] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#6366F1]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#6366F1]/30 cursor-pointer disabled:cursor-not-allowed disabled:opacity-75 disabled:translate-y-0 disabled:shadow-none"
                  >
                    {isCreating ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        <span>Creating Chat...</span>
                      </>
                    ) : (
                      <>
                        <span>Start Chatting</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>



          {/* File Format & Max Size Info */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-[#6366F1]" />
              Supported formats: <strong className="font-semibold text-[#1E293B]">PDF</strong>
            </span>
            <span>
              Maximum file size: <strong className="font-semibold text-[#1E293B]">10 MB</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadPDF;