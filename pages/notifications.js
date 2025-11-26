import { useEffect, useState } from "react";
import api from "../utils/api";
import { useRouter } from "next/router";

export default function Notifications() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await api.get("/api/notifications");

      // unread first then read
      const sorted = res.data.notifications.sort((a, b) => {
        if (a.read === b.read)
          return new Date(b.createdAt) - new Date(a.createdAt);
        return a.read ? 1 : -1;
      });

      setNotes(sorted);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await api.post("/api/notifications/read", { id });
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.log(err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.post("/api/notifications/read-all");
      setNotes((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.log(err);
    }
  };

  const clearAll = async () => {
    if (!confirm("Clear all notifications?")) return;

    try {
      await api.delete("/api/notifications/clear-all");
      setNotes([]);
    } catch (err) {
      console.log(err);
    }
  };

  const messageText = (n) => {
    switch (n.type) {
      case "follow":
        return `${n.actor.username} started following you`;
      case "like":
        return `${n.actor.username} liked your post`;
      case "comment":
        return `${n.actor.username} commented on your post`;
      default:
        return n.body || "New notification";
    }
  };

  if (loading) return <div className="p-6 text-center">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto p-4 py-20">
      {/* HEADER + BUTTONS */}
      <div className="flex justify-between mb-4">
        <h1 className="text-xl font-bold">Notifications</h1>

        <div className="flex gap-2">
          <button
            className="px-3 py-1 bg-brand text-white rounded"
            onClick={markAllRead}
          >
            Mark All Read
          </button>

          <button
            className="px-3 py-1 bg-red-500 text-white rounded"
            onClick={clearAll}
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {notes.map((n) => (
          <div
            key={n._id}
            className={`p-4 rounded shadow-soft flex items-center justify-between ${
              n.read ? "bg-gray-100" : "bg-white"
            }`}
          >
            {/* LEFT SIDE */}
            <div
              className="flex items-center gap-3 cursor-pointer"
              onClick={() =>
                n.type === "follow"
                  ? router.push("/profile/" + n.actor.username)
                  : n.post
                  ? router.push("/post/" + n.post._id)
                  : null
              }
            >
              <img
                src={n.actor.avatar || "/default-avatar.png"}
                className="w-12 h-12 rounded-full object-cover"
              />

              <div>
                <div
                  className={`font-semibold ${
                    n.read ? "text-gray-500" : "text-black"
                  }`}
                >
                  {messageText(n)}
                </div>
                <div className="text-xs text-gray-400">
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
            </div>

            {/* THUMBNAIL */}
            {n.post?.thumbnail && (
              <img
                src={n.post.thumbnail}
                className="w-12 h-12 rounded object-cover cursor-pointer"
                onClick={() => router.push("/post/" + n.post._id)}
              />
            )}

            {/* MARK READ */}
            {!n.read && (
              <button
                className="ml-2 px-3 py-1 text-sm bg-brand text-white rounded"
                onClick={() => markRead(n._id)}
              >
                Mark Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
