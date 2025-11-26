// // components/UserListItem.js
// import { useState } from "react";
// import api from "../utils/api";
// import { useRouter } from "next/router";
// import { useSelector } from "react-redux";

// export default function UserListItem({}) {
//   const router = useRouter();
//   const user = useSelector((s) => s.auth.user);
//   const me = user;
//   const [isFollowing, setIsFollowing] = useState(!!user.isFollowing);
//   const [followersCount, setFollowersCount] = useState(
//     user.followersCount || 0
//   );
//   const loadingSelf = me && me._id === (user._id || user.id);

//   const toggleFollow = async () => {
//     if (loadingSelf) return;
//     // optimistic
//     setIsFollowing((prev) => !prev);
//     setFollowersCount((prev) => prev + (isFollowing ? -1 : 1));
//     try {
//       await api.post(`/api/users/${user._id || user.id}/follow`);
//     } catch (err) {
//       // rollback
//       setIsFollowing((prev) => !prev);
//       setFollowersCount((prev) => prev + (isFollowing ? 1 : -1));
//       console.error("follow error", err);
//     }
//   };

//   return (
//     <div className="flex items-center justify-between p-3 bg-white rounded shadow-soft">
//       <div className="flex items-center space-x-3">
//         <div className="w-12 h-12 bg-gray-200 rounded-full" />
//         <div>
//           <div className="font-semibold">{user.username}</div>
//           <div className="text-sm text-gray-500">
//             {(user.firstName || "") + " " + (user.lastName || "")}
//           </div>
//           <div className="text-sm text-gray-400">
//             {followersCount} followers
//           </div>
//         </div>
//       </div>

//       <div className="flex items-center space-x-2">
//         <button
//           onClick={() => router.push("/profile/" + (user.username || user._id))}
//           className="px-3 py-1 rounded border"
//         >
//           View
//         </button>
//         {!loadingSelf && (
//           <button
//             onClick={toggleFollow}
//             className={`px-3 py-1 rounded ${
//               isFollowing ? "bg-gray-100" : "bg-brand text-white"
//             }`}
//           >
//             {isFollowing ? "Following" : "Follow"}
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }

// components/UserListItem.js
import React from "react";
import { useRouter } from "next/router";

export default function UserListItem({ user }) {
  const router = useRouter();

  const handleClick = () => {
    if (!user?.username) return;
    router.push("/profile/" + user.username);
  };

  return (
    <div
      className="flex items-center gap-3 p-2 bg-white rounded shadow-sm hover:shadow-md cursor-pointer"
      onClick={handleClick}
    >
      <img
        src={user.avatar || "/default-avatar.png"}
        alt={user.username || user.name || "avatar"}
        className="w-12 h-12 rounded-full object-cover"
      />
      <div className="flex-1">
        <div className="font-medium text-sm">{user.username || user.name}</div>
        {user.name ? (
          <div className="text-xs text-gray-500">{user.name}</div>
        ) : null}
      </div>
      <div className="text-sm text-gray-600">
        <div>{user.followersCount ?? 0} followers</div>
      </div>
    </div>
  );
}
