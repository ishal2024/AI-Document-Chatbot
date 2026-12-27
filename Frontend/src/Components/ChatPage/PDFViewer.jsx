import React, { useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Search,
  Download,
  Printer,
  Maximize2,
  Minimize2,
  PanelLeft,
  MoreVertical,
  X,
  ChevronUp,
  ChevronDown,
  Loader2,
  AlertCircle,
  RefreshCw,
  MoveHorizontal,
  Frame,
} from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const SAMPLE_PDF_URL =
  "https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf";

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const PDFViewer = ({
  fileUrl = SAMPLE_PDF_URL,
  fileName = "Research_Paper_Sample.pdf",
}) => {
  const viewerRef = useRef(null);
  const viewportRef = useRef(null);
  const overflowRef = useRef(null);

  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [zoom, setZoom] = useState(1);
  const [fitMode, setFitMode] = useState("width"); // "width" | "page" | "custom"
  const [rotation, setRotation] = useState(0);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [pageTexts, setPageTexts] = useState([]);
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showOverflowMenu, setShowOverflowMenu] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [pageSize, setPageSize] = useState({ width: 612, height: 792 });

  // Track viewport size for Fit Width / Fit Page and responsive toolbar
  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setContainerSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Sync fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Close overflow menu on outside click
  useEffect(() => {
    if (!showOverflowMenu) return;
    const handleClickOutside = (event) => {
      if (overflowRef.current && !overflowRef.current.contains(event.target)) {
        setShowOverflowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showOverflowMenu]);

  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  const handleDocumentLoadSuccess = async (pdf) => {
    setLoadError(false);
    setNumPages(pdf.numPages);
    setCurrentPage(1);

    try {
      const extracted = [];
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        const text = content.items.map((item) => item.str).join(" ");
        extracted.push({ pageNumber: pageNum, text });
      }
      setPageTexts(extracted);
    } catch {
      setPageTexts([]);
    }
  };

  const handlePageLoadSuccess = (page) => {
    setPageSize({
      width: page.originalWidth || 612,
      height: page.originalHeight || 792,
    });
  };

  const effectiveScale = useMemo(() => {
    const isRotated = rotation % 180 !== 0;
    const baseWidth = isRotated ? pageSize.height : pageSize.width;
    const baseHeight = isRotated ? pageSize.width : pageSize.height;

    if (fitMode === "width" && containerSize.width > 0) {
      const availableWidth = Math.max(containerSize.width - 40, 220);
      return Number((availableWidth / baseWidth).toFixed(2));
    }

    if (
      fitMode === "page" &&
      containerSize.width > 0 &&
      containerSize.height > 0
    ) {
      const availableWidth = Math.max(containerSize.width - 40, 220);
      const availableHeight = Math.max(containerSize.height - 40, 220);
      return Number(
        Math.min(
          availableWidth / baseWidth,
          availableHeight / baseHeight
        ).toFixed(2)
      );
    }

    return zoom;
  }, [fitMode, zoom, rotation, pageSize, containerSize]);

  // Search matches across pages
  const searchMatches = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed || pageTexts.length === 0) return [];

    const regex = new RegExp(escapeRegExp(trimmed), "gi");
    const matches = [];

    pageTexts.forEach(({ pageNumber, text }) => {
      let match;
      let occurrence = 0;
      while ((match = regex.exec(text)) !== null) {
        matches.push({ pageNumber, occurrence });
        occurrence += 1;
        if (match.index === regex.lastIndex) regex.lastIndex += 1;
      }
    });

    return matches;
  }, [searchQuery, pageTexts]);

  useEffect(() => {
    setActiveMatchIndex(0);
    if (searchMatches.length > 0) {
      setCurrentPage(searchMatches[0].pageNumber);
    }
  }, [searchMatches]);

  const handleStepMatch = (direction) => {
    if (searchMatches.length === 0) return;
    const nextIndex =
      (activeMatchIndex + direction + searchMatches.length) %
      searchMatches.length;
    setActiveMatchIndex(nextIndex);
    setCurrentPage(searchMatches[nextIndex].pageNumber);
  };

  const textRenderer = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return undefined;
    const regex = new RegExp(`(${escapeRegExp(trimmed)})`, "gi");

    return ({ str }) => {
      const parts = str.split(regex);
      if (parts.length <= 1) return str;
      return parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark
            key={idx}
            className="rounded-sm bg-[#A78BFA]/40 px-0.5 text-[#1E293B]"
          >
            {part}
          </mark>
        ) : (
          part
        )
      );
    };
  }, [searchQuery]);

  const goToPage = (target) => {
    if (!numPages) return;
    const clamped = Math.max(1, Math.min(numPages, target));
    setCurrentPage(clamped);
  };

  const handlePageSubmit = (e) => {
    e.preventDefault();
    const parsed = parseInt(pageInput, 10);
    if (!Number.isNaN(parsed)) {
      goToPage(parsed);
    } else {
      setPageInput(String(currentPage));
    }
  };

  const handleZoomIn = () => {
    setFitMode("custom");
    setZoom(Number(Math.min(2.5, effectiveScale + 0.15).toFixed(2)));
  };

  const handleZoomOut = () => {
    setFitMode("custom");
    setZoom(Number(Math.max(0.5, effectiveScale - 0.15).toFixed(2)));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = fileName;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open(fileUrl, "_blank", "noopener,noreferrer");
    if (printWindow) {
      printWindow.addEventListener("load", () => {
        try {
          printWindow.print();
        } catch {
          // Cross-origin PDFs open cleanly in the browser print-ready tab
        }
      });
    } else {
      window.print();
    }
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await viewerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in embedded iframes
    }
  };

  const showCompactToolbar = containerSize.width > 0 && containerSize.width < 760;

  return (
    <section
      ref={viewerRef}
      aria-label="PDF Viewer"
      className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white/75 backdrop-blur-xl"
    >
      {/* Top Toolbar */}
      <div className="relative z-20 flex h-13 shrink-0 items-center justify-between gap-2 border-b border-[#A78BFA]/20 bg-white/90 px-3 py-2 backdrop-blur-md">
        {/* Left: Thumbnail Toggle + Filename */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowThumbnails((prev) => !prev)}
            title={showThumbnails ? "Hide page thumbnails" : "Show page thumbnails"}
            aria-label="Toggle page thumbnails"
            aria-pressed={showThumbnails}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 cursor-pointer ${
              showThumbnails
                ? "border-[#6366F1]/40 bg-[#F5F3FF] text-[#6366F1]"
                : "border-transparent text-slate-600 hover:bg-[#F5F3FF] hover:text-[#6366F1]"
            }`}
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#6366F1]">
              <FileText className="h-3.5 w-3.5" />
            </span>
            <span
              title={fileName}
              className="truncate max-w-[110px] sm:max-w-[170px] text-xs sm:text-sm font-semibold text-[#1E293B]"
            >
              {fileName}
            </span>
          </div>
        </div>

        {/* Center: Page Navigation & Zoom */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Page Navigation */}
          <div className="flex items-center rounded-xl border border-[#A78BFA]/25 bg-[#F5F3FF]/60 p-0.5">
            <button
              type="button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1 || !numPages}
              title="Previous page"
              aria-label="Previous page"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#1E293B] transition-colors hover:bg-white hover:text-[#6366F1] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <form
              onSubmit={handlePageSubmit}
              className="flex items-center gap-1 px-1.5 text-xs font-medium text-[#1E293B]"
            >
              <input
                type="text"
                inputMode="numeric"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={handlePageSubmit}
                title="Jump to page"
                aria-label="Current page number"
                className="w-8 rounded-md border border-[#A78BFA]/30 bg-white px-1 py-0.5 text-center text-xs font-semibold text-[#1E293B] focus:border-[#6366F1] focus:outline-none"
              />
              <span className="text-slate-400">/</span>
              <span className="min-w-[1.25rem] text-slate-600">
                {numPages || "-"}
              </span>
            </form>

            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= numPages || !numPages}
              title="Next page"
              aria-label="Next page"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#1E293B] transition-colors hover:bg-white hover:text-[#6366F1] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="hidden sm:flex items-center rounded-xl border border-[#A78BFA]/25 bg-[#F5F3FF]/60 p-0.5">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={effectiveScale <= 0.5}
              title="Zoom out"
              aria-label="Zoom out"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#1E293B] transition-colors hover:bg-white hover:text-[#6366F1] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[2.75rem] text-center text-xs font-semibold text-[#1E293B]">
              {Math.round(effectiveScale * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={effectiveScale >= 2.5}
              title="Zoom in"
              aria-label="Zoom in"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#1E293B] transition-colors hover:bg-white hover:text-[#6366F1] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Secondary Tools (Inline on wide panes, Overflow Menu on compact panes) */}
        <div className="flex items-center gap-1">
          {!showCompactToolbar ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFitMode("width")}
                title="Fit to width"
                aria-label="Fit to width"
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  fitMode === "width"
                    ? "bg-[#F5F3FF] text-[#6366F1]"
                    : "text-slate-600 hover:bg-[#F5F3FF] hover:text-[#6366F1]"
                }`}
              >
                <MoveHorizontal className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setFitMode("page")}
                title="Fit to page"
                aria-label="Fit to page"
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  fitMode === "page"
                    ? "bg-[#F5F3FF] text-[#6366F1]"
                    : "text-slate-600 hover:bg-[#F5F3FF] hover:text-[#6366F1]"
                }`}
              >
                <Frame className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleRotate}
                title="Rotate PDF"
                aria-label="Rotate PDF"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
              >
                <RotateCw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowSearch((prev) => !prev)}
                title="Search PDF text"
                aria-label="Search PDF text"
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  showSearch
                    ? "bg-[#F5F3FF] text-[#6366F1]"
                    : "text-slate-600 hover:bg-[#F5F3FF] hover:text-[#6366F1]"
                }`}
              >
                <Search className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleDownload}
                title="Download PDF"
                aria-label="Download PDF"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
              >
                <Download className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handlePrint}
                title="Print PDF"
                aria-label="Print PDF"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            </div>
          ) : (
            <div ref={overflowRef} className="relative flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowSearch((prev) => !prev)}
                title="Search PDF text"
                aria-label="Search PDF text"
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  showSearch
                    ? "bg-[#F5F3FF] text-[#6366F1]"
                    : "text-slate-600 hover:bg-[#F5F3FF] hover:text-[#6366F1]"
                }`}
              >
                <Search className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowOverflowMenu((prev) => !prev)}
                title="More PDF tools"
                aria-label="More PDF tools"
                aria-expanded={showOverflowMenu}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              {showOverflowMenu && (
                <div className="absolute right-0 top-[calc(100%+0.5rem)] z-40 w-48 rounded-2xl border border-[#A78BFA]/30 bg-white/95 p-1.5 shadow-xl shadow-[#6366F1]/15 backdrop-blur-xl">
                  <div className="flex sm:hidden items-center justify-between px-2 py-1.5 border-b border-[#A78BFA]/15 mb-1">
                    <button
                      type="button"
                      onClick={handleZoomOut}
                      className="rounded-lg p-1.5 hover:bg-[#F5F3FF] text-[#1E293B] cursor-pointer"
                      aria-label="Zoom out"
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-xs font-semibold text-[#1E293B]">
                      {Math.round(effectiveScale * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={handleZoomIn}
                      className="rounded-lg p-1.5 hover:bg-[#F5F3FF] text-[#1E293B] cursor-pointer"
                      aria-label="Zoom in"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setFitMode("width");
                      setShowOverflowMenu(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#1E293B] hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
                  >
                    <MoveHorizontal className="h-3.5 w-3.5 text-[#6366F1]" />
                    <span>Fit to width</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFitMode("page");
                      setShowOverflowMenu(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#1E293B] hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
                  >
                    <Frame className="h-3.5 w-3.5 text-[#6366F1]" />
                    <span>Fit to page</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleRotate();
                      setShowOverflowMenu(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#1E293B] hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
                  >
                    <RotateCw className="h-3.5 w-3.5 text-[#A78BFA]" />
                    <span>Rotate 90°</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleDownload();
                      setShowOverflowMenu(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#1E293B] hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <span>Download PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handlePrint();
                      setShowOverflowMenu(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#1E293B] hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5 text-slate-500" />
                    <span>Print PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleToggleFullscreen();
                      setShowOverflowMenu(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#1E293B] hover:bg-[#F5F3FF] hover:text-[#6366F1] cursor-pointer"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-3.5 w-3.5 text-slate-500" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5 text-slate-500" />
                    )}
                    <span>{isFullscreen ? "Exit fullscreen" : "Fullscreen"}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Search Bar */}
      {showSearch && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#A78BFA]/20 bg-[#F5F3FF]/85 px-3 py-2">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#A78BFA]/35 bg-white px-2.5 py-1.5 shadow-xs focus-within:border-[#6366F1]">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#6366F1]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search text in PDF..."
              aria-label="Search text in PDF"
              className="w-full bg-transparent text-xs sm:text-sm text-[#1E293B] placeholder-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <span className="shrink-0 text-[11px] font-medium text-slate-500">
                {searchMatches.length > 0
                  ? `${activeMatchIndex + 1} / ${searchMatches.length}`
                  : "0 matches"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleStepMatch(-1)}
              disabled={searchMatches.length === 0}
              title="Previous match"
              aria-label="Previous match"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#A78BFA]/25 bg-white text-[#1E293B] hover:text-[#6366F1] disabled:opacity-40 cursor-pointer"
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleStepMatch(1)}
              disabled={searchMatches.length === 0}
              title="Next match"
              aria-label="Next match"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#A78BFA]/25 bg-white text-[#1E293B] hover:text-[#6366F1] disabled:opacity-40 cursor-pointer"
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowSearch(false);
                setSearchQuery("");
              }}
              title="Close search"
              aria-label="Close search"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-[#1E293B] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Viewer Body: Collapsible Thumbnails + Scrollable Document Area */}
      <Document
        key={reloadKey}
        file={fileUrl}
        onLoadSuccess={handleDocumentLoadSuccess}
        onLoadError={() => setLoadError(true)}
        loading={null}
        error={null}
        className="flex flex-1 min-h-0 overflow-hidden"
      >
        {/* Collapsible Thumbnail Rail */}
        {showThumbnails && numPages > 0 && !loadError && (
          <aside
            aria-label="PDF page thumbnails"
            className="w-32 sm:w-40 shrink-0 overflow-y-auto border-r border-[#A78BFA]/20 bg-[#F5F3FF]/50 p-2.5 space-y-2.5"
          >
            {Array.from({ length: numPages }, (_, index) => {
              const pageNumber = index + 1;
              const isSelected = currentPage === pageNumber;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => goToPage(pageNumber)}
                  className={`group flex w-full flex-col items-center rounded-xl border p-1.5 transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? "border-[#6366F1] bg-white shadow-sm ring-2 ring-[#6366F1]/20"
                      : "border-[#A78BFA]/20 bg-white/70 hover:border-[#A78BFA] hover:bg-white"
                  }`}
                >
                  <div className="overflow-hidden rounded-lg border border-slate-100 bg-white">
                    <Page
                      pageNumber={pageNumber}
                      width={96}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      loading={
                        <div className="h-28 w-24 animate-pulse bg-[#F5F3FF]" />
                      }
                    />
                  </div>
                  <span
                    className={`mt-1.5 text-[11px] font-semibold ${
                      isSelected ? "text-[#6366F1]" : "text-slate-500"
                    }`}
                  >
                    Page {pageNumber}
                  </span>
                </button>
              );
            })}
          </aside>
        )}

        {/* Independently Scrollable PDF Viewport */}
        <div
          ref={viewportRef}
          className="relative flex-1 min-w-0 min-h-0 overflow-auto bg-[#F5F3FF]/45 p-4 sm:p-6"
        >
          {loadError ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center px-4">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-500">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-[#1E293B]">
                Unable to load PDF
              </h3>
              <p className="mt-1 max-w-xs text-xs sm:text-sm text-slate-500">
                Check your connection or ensure the PDF source is accessible.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoadError(false);
                  setReloadKey((k) => k + 1);
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#6366F1] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#5558E6] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : !numPages ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#A78BFA]/30 bg-white text-[#6366F1] shadow-sm">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
              <p className="text-sm font-semibold text-[#1E293B]">
                Loading PDF document...
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Preparing pages and searchable text layer
              </p>
            </div>
          ) : (
            <div className="mx-auto flex w-fit flex-col items-center">
              <div className="overflow-hidden rounded-2xl border border-[#A78BFA]/25 bg-white shadow-[0_14px_40px_-14px_rgba(99,102,241,0.2)]">
                <Page
                  pageNumber={currentPage}
                  scale={effectiveScale}
                  rotate={rotation}
                  onLoadSuccess={handlePageLoadSuccess}
                  customTextRenderer={textRenderer}
                  loading={
                    <div className="flex h-[540px] w-[380px] items-center justify-center bg-white">
                      <Loader2 className="h-6 w-6 animate-spin text-[#6366F1]" />
                    </div>
                  }
                />
              </div>
            </div>
          )}
        </div>
      </Document>
    </section>
  );
};

export default React.memo(PDFViewer);