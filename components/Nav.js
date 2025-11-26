import { useDispatch, useSelector } from "react-redux";
import { useTheme } from "next-themes";
import { IoMdNotifications } from "react-icons/io";
import { useRouter } from "next/router";
import { useEffect, useState, useRef } from "react";
import api from "../utils/api";
import { logout } from "../store/authSlice";
import { io } from "socket.io-client";
import Notification from "./Notification";

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="px-3 py-1 mr-2 "
    >
      {theme === "dark" ? "🌞" : "🌙"}
    </button>
  );
}

let socket;

export default function Nav() {
  const { token, user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const router = useRouter();

  const [notes, setNotes] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);

  const dropdownRef = useRef(null);

  const loadNotifications = async () => {
    try {
      const res = await api.get("/api/notifications");
      setNotes(res.data.notifications);

      const unreadCount = res.data.notifications.filter((n) => !n.read).length;
      setUnread(unreadCount);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    const handle = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  useEffect(() => {
    if (!token || !user?._id) return;

    if (!socket) socket = io("http://localhost:8000");

    socket.emit("register", user._id);

    socket.on("notification", () => {
      loadNotifications(); // reload on new event
    });

    loadNotifications();
  }, [user, token]);

  const markRead = async (id) => {
    try {
      await api.post("/api/notifications/read", { id });
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnread((prev) => Math.max(0, prev - 1));
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <nav className="shadow-xl fixed top-0 left-0 w-full bg-white z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={() => router.push("/")}
            className="font-bold text-xl text-brand"
          >
            Social
          </button>

          <button
            onClick={() => router.push("/feed")}
            className="ml-4 px-3 py-1 rounded hover:underline"
          >
            Feed
          </button>

          <button
            onClick={() => router.push("/search")}
            className="ml-2 px-3 py-1 rounded hover:underline"
          >
            Search
          </button>
        </div>

        <div className="flex items-center space-x-3">
          {token ? (
            <>
              <button
                onClick={() => router.push("/create-post")}
                className="px-3 py-1 bg-brand text-white rounded"
              >
                New
              </button>

              <button
                onClick={() =>
                  router.push("/profile/" + (user?.username || ""))
                }
                className="px-2 py-1 rounded border"
              >
                {user?.username}
              </button>

              <ThemeToggle />

              <div className="relative" ref={dropdownRef}>
                <div
                  className="relative cursor-pointer"
                  onClick={() => setOpen(!open)}
                >
                  <IoMdNotifications size={26} />

                  {unread > 0 && (
                    <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                      {unread}
                    </span>
                  )}
                </div>

                {open && (
                  <Notification
                    notes={notes}
                    markRead={markRead}
                    setOpen={setOpen}
                  />
                )}
              </div>

              <button
                onClick={() => {
                  dispatch(logout());
                  router.push("/login");
                }}
                className="px-3 py-1 hover:underline hover:text-red-500 rounded"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => router.push("/login")}
                className="px-3 py-1"
              >
                Login
              </button>
              <button
                onClick={() => router.push("/register")}
                className="px-3 py-1"
              >
                Register
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
