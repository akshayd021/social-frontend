import { useEffect, useState } from "react";
import api from "../utils/api";
import { useRouter } from "next/router";

export default function FollowingModal({ userId, onClose }) {
  const [users, setUsers] = useState([]);
  const router = useRouter();

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const res = await api.get(`/api/users/${userId}/following`);
    setUsers(res.data.following || []);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
      <div className="bg-white w-80 p-4 rounded shadow">
        <h2 className="text-lg font-bold mb-3">Followings</h2>

        <div className="space-y-2 max-h-60 overflow-y-auto">
          {users?.length > 0 &&
            users?.map((u) => (
              <div
                key={u._id}
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => router.push("/profile/" + u.username)}
              >
                <div className="w-12 h-12 bg-gray-200 rounded-full mr-3">
                  <img
                    src={u.avatar || "/default-avatar.png"}
                    alt="Avatar"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <div>
                  <div className="font-semibold">{u.username}</div>
                  <div className="text-xs text-gray-500">
                    {u.firstName} {u.lastName}
                  </div>
                </div>
              </div>
            ))}
        </div>

        <button
          className="mt-4 px-3 py-1 bg-gray-200 rounded w-full"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}
