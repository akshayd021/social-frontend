import { useRouter } from "next/router";
import React from "react";

const Notification = ({ notes, markRead, setOpen }) => {
  const router = useRouter();
  return (
    <div>
      <div className="absolute right-0 mt-3 w-80 bg-white rounded-lg shadow-xl border z-50">
        <div className="p-3 font-semibold border-b">Activity</div>

        <div className="max-h-80 overflow-y-auto">
          {notes.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No notifications
            </div>
          ) : (
            notes.map((n) => (
              <div
                key={n._id}
                className={`p-3 flex items-center gap-3 cursor-pointer hover:bg-gray-100 transition ${
                  n.read ? "bg-gray-50" : "bg-white"
                }`}
                onClick={() => {
                  markRead(n._id);

                  if (n.type === "follow") {
                    router.push("/profile/" + n.actor.username);
                  } else if (n.post) {
                    router.push("/post/" + n.post._id);
                  }

                  setOpen(false);
                }}
              >
                <img
                  src={n.actor.avatar || "/default-avatar.png"}
                  className="w-10 h-10 rounded-full object-cover"
                />

                <div className="flex-1">
                  <div className="text-sm font-medium">{n.actor.username}</div>
                  <div className="text-xs text-gray-500">
                    {n.type === "like" && "liked your post"}
                    {n.type === "comment" && "commented on your post"}
                    {n.type === "follow" && "started following you"}
                  </div>
                </div>

                {n.post?.thumbnail && (
                  <img
                    src={n.post.thumbnail}
                    className="w-12 h-12 rounded object-cover"
                  />
                )}
              </div>
            ))
          )}
          <div className="flex justify-between items-center gap-6 px-4 py-3 border-t">
            <button
              className="bg-blue-500 text-white text-xs w-full px-6 py-2 rounded"
              onClick={() => {
                router.push("/notifications");
                setOpen(false);
              }}
            >
              View
            </button>
            <button
              className="bg-gray-300 text-black text-xs px-4 w-full py-2 rounded ml-2"
              onClick={() => {
                setOpen(false);
              }}
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notification;
