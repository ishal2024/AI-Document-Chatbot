import { useRef, useState, useLayoutEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMatch, useNavigate } from "react-router-dom";
import {
  FileText, X, User, Settings, LogOut, ChevronsUpDown,
  MoreHorizontal, Pencil, Trash2, AlertCircle, Loader2, MessageSquareText,
  SquarePen
} from "lucide-react";
import api from "../../axios";
import { removeChatFromHistory, renameChatInHistory } from "../../Redux/userSlicer";


export default function Sidebar({
  isOpen = false, onClose = () => { }
}) {
  const navigate = useNavigate();
  const match = useMatch("/chat/:chatId");
  const currentId = match?.params.chatId
  const userInfo = useSelector(state => state.user.userInfo);
  const chatHistory = useSelector(state => state.user.chatHistory);
  const [account, setAccount] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [selected, setSelected] = useState(null);
  const drawer = useRef(null);
  useLayoutEffect(() => { if (selected) drawer.current.showModal(); }, [selected]);

  function closeSidebar() {
    setAccount(false);
    onClose();
  }

  function openChat(id) {
    navigate("/chat/" + id);
    closeSidebar();
    onSelectChat?.(id);
  }

  console.log(chatHistory)

  return (
    <>
      {isOpen && <div onClick={closeSidebar} aria-hidden="true"
        className="fixed inset-0 z-40 bg-slate-800/30 backdrop-blur-sm lg:hidden" />}
      <aside id="chat-sidebar" aria-label="Chat history and navigation"
        className={`fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-72 max-w-[90vw] shrink-0 flex-col border-r border-violet-300/25 bg-white/95 shadow-xl backdrop-blur-xl transition-transform duration-300 lg:static lg:visible lg:z-auto lg:h-full lg:translate-x-0 lg:shadow-none ${isOpen ? "translate-x-0" : "invisible -translate-x-full"}`}>
          <div className="px-4 pt-4 pb-2">
            <button
              type="button"
              onClick={() => {
                closeSidebar();
                navigate("/");
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] via-[#7C7CF8] to-[#38BDF8] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98]"
            >
              <SquarePen size={18} strokeWidth={2} />
              <span>New Chat</span>
            </button>
          </div>
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Recent Chats</h2>
          <button type="button" onClick={closeSidebar} aria-label="Close sidebar"
            className="rounded-xl bg-violet-50 p-2 text-slate-600 lg:hidden"><X size={18} /></button>
        </div>
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
          {chatHistory?.length === 0 || !userInfo ? (
            <li className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-100 bg-gradient-to-br from-violet-100 to-sky-50 shadow-sm">
                <MessageSquareText
                  size={26}
                  strokeWidth={1.6}
                  className="text-indigo-500"
                />
              </div>

              <h3 className="text-sm font-semibold text-slate-700">
                No chats yet
              </h3>

              <p className="mt-1.5 max-w-[190px] text-xs leading-relaxed text-slate-400">
                Upload a PDF and start your first conversation with AI.
              </p>
            </li>
          ) : (
            chatHistory?.map(chat => {
              const active = currentId === chat._id;

              return (
                <li
                  key={chat._id}
                  className={`flex items-center rounded-xl border ${active
                    ? "border-violet-300/40 bg-violet-50 text-indigo-600 shadow-sm"
                    : "border-transparent text-slate-800 hover:bg-violet-50/70"
                    }`}
                >
                  <button
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => openChat(chat._id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl py-2 pl-3 text-left hover:text-indigo-600"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-500">
                      <FileText size={16} />
                    </span>

                    <span className="truncate text-sm font-medium">
                      {chat.title}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={"Options for " + chat.title}
                    aria-haspopup="dialog"
                    onClick={() => {
                      setAccount(false);
                      setSelected(chat);
                    }}
                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-slate-500 hover:bg-indigo-100 hover:text-indigo-600"
                  >
                    <MoreHorizontal size={19} />
                  </button>
                </li>
              );
            })
          )}
        </ul>
        {userInfo && <div className="relative border-t border-violet-200 bg-violet-50/50 p-3">

          <button type="button" aria-expanded={account}
            className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white">
            <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-indigo-500 ring-2 ring-violet-300">
              {userInfo?.profilePicture && !imgError
                ? <img src={userInfo.profilePicture} alt="" onError={() => setImgError(true)} className="size-full object-cover" />
                : <User size={17} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-slate-800">{userInfo?.name}</span>
              <span className="block text-[11px] text-slate-500">Free Workspace</span>
            </span>
            <ChevronsUpDown size={16} className="text-slate-400" />
          </button>
        </div>}
      </aside>
      <dialog ref={drawer} aria-labelledby="chat-options-title"
        onClose={() => setSelected(null)}
        onClick={event => { if (event.target === event.currentTarget) drawer.current.close(); }}
        className="fixed inset-x-0 bottom-0 top-auto mx-auto mb-0 w-full max-w-md rounded-t-3xl bg-white p-0 text-slate-800 shadow-xl backdrop:bg-slate-900/30 backdrop:backdrop-blur-sm lg:left-0 lg:right-auto lg:ml-3 lg:mb-3 lg:w-72 lg:rounded-2xl">
        {selected && <ChatOptions chat={selected} close={() => { drawer.current?.close(); }}
        />}
      </dialog>
    </>
  );
}

function ChatOptions({ chat, close }) {
  const [mode, setMode] = useState("options");
  const [title, setTitle] = useState(chat.title);
  const [error, setError] = useState(null);
  const titleRef = useRef(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const dispatch = useDispatch();
  const [isRenaming, setIsRenaming] = useState(false);
  const navigate = useNavigate()

  // Rename Chat Function
  const renameChat = async () => {
    if (isRenaming) return;

    try {
      setError(null);

      const newName = titleRef.current.value.trim();

      if (!newName) {
        return setError("Chat title cannot be empty.");
      }

      if (newName === chat.title) {
        return setError("Please enter a different chat title.");
      }

      if (newName.length > 100) {
        return setError("Chat title cannot exceed 100 characters.");
      }

      setIsRenaming(true);

      const response = await api.post(
        "/chat/rename",
        {
          chatId: chat._id,
          newName,
        },
        {
          withCredentials: true,
        }
      );

      if (!response.data.success) {
        return setError(
          response.data.message || "Unable to rename chat."
        );
      }

      dispatch(
        renameChatInHistory({
          chatId: chat._id,
          newName: response.data.chat.title,
        })
      );

      close();

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to rename chat. Please try again."
      );
    } finally {
      setIsRenaming(false);
    }
  };

  const deleteChat = async () => {
    if (isDeleting) return;

    try {
      setIsDeleting(true);
      setError(null);

      const response = await api.delete(
        `/chat/delete/${chat._id}`,
        {
          withCredentials: true,
        }
      );

      if (!response.data.success) {
        return setError(
          response.data.message || "Unable to delete chat."
        );
      }

      close();
      dispatch(removeChatFromHistory(chat?._id))
      navigate('/')

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to delete chat. Please try again."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-5">

      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-violet-100 pb-3">
        <h2
          id="chat-options-title"
          className="truncate text-sm font-semibold text-slate-800"
        >
          {chat.title}
        </h2>

        <button
          type="button"
          onClick={close}
          disabled={isDeleting || isRenaming}
          className="rounded-lg bg-violet-50 p-2 text-slate-500 hover:bg-violet-100 cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3"
        >
          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0 text-rose-500"
          />

          <p className="flex-1 text-xs font-medium text-rose-600">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setError(null)}
            className="cursor-pointer text-rose-400 hover:text-rose-600"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Chat Options */}
      {mode === "options" && (
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setMode("rename")}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 text-sm font-medium text-slate-700 transition-colors hover:bg-violet-50"
          >
            <Pencil size={17} className="text-indigo-500" />
            Rename
          </button>

          <button
            type="button"
            onClick={() => setMode("delete")}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
          >
            <Trash2 size={17} />
            Delete chat
          </button>
        </div>
      )}

      {/* Rename Chat UI */}
      {mode === "rename" && (
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Rename Chat
            </label>

            <input
              type="text"
              autoFocus
              ref={titleRef}
              defaultValue={chat.title}
              disabled={isRenaming}
              placeholder="Enter new chat title"
              className="mt-2 w-full rounded-xl border border-indigo-200 bg-violet-50/30 px-3 py-3 text-sm text-slate-800 outline-none transition-all focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              disabled={isRenaming}
              className="cursor-pointer rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={renameChat}
              disabled={isRenaming}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#7C7CF8] px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isRenaming ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Renaming...</span>
                </>
              ) : (
                <span>Save</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Delete Chat UI */}
      {mode === "delete" && (
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
              <Trash2 size={23} className="text-rose-500" />
            </div>
          </div>

          <div className="text-center">
            <h3 className="text-base font-semibold text-slate-800">
              Delete Chat?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              This will permanently delete this chat and all its
              messages. This action cannot be undone.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={close}
              disabled={isDeleting}
              className="flex-1 cursor-pointer rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={deleteChat}
              disabled={isDeleting}
              className="flex flex-1 items-center justify-center gap-2 cursor-pointer rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-rose-600 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:bg-rose-500"
            >
              {isDeleting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <span>Delete</span>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
