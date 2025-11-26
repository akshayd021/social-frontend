import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import api from "../../utils/api";

import FollowingModal from "../../components/FollowingModal";
import FollowersModal from "../../components/FollowersModal";
import { useSelector } from "react-redux";

export default function Profile() {
  const router = useRouter();
  const { username } = router.query;
  const me = useSelector((s) => s.auth.user);

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("posts");

  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);

  useEffect(() => {
    if (username) loadProfile();
  }, [username]);

  const loadProfile = async () => {
    const res = await api.get(`/api/users/username/${username}`);
    setProfile(res.data.user);

    const postRes = await api.get(`/api/posts?user=${res.data.user._id}`);
    setPosts(postRes.data.posts || []);

    // Load saved posts only if viewing own profile
    if (me?._id === res.data.user._id) {
      const savedRes = await api.get("/api/users/me/saved");
      setSavedPosts(savedRes.data.posts || []);
    }
  };

  const toggleFollow = async () => {
    const is = profile.isFollowing;
    setProfile((p) => ({
      ...p,
      isFollowing: !is,
      followersCount: p.followersCount + (is ? -1 : 1),
    }));

    try {
      await api.post(`/api/users/${profile._id}/follow`);
    } catch {
      setProfile((p) => ({ ...p, isFollowing: is }));
    }
  };

  if (!profile) return <div className="p-6">Loading...</div>;

  const isSelf = me && me._id === profile._id;

  return (
    <div className="max-w-3xl mx-auto p-4 pb-10 pt-20">
      {/* TOP: PROFILE HEADER */}
      <div className="bg-white p-4 rounded shadow-soft flex items-center">
        <div className="w-20 h-20 rounded-full mr-4">
          <img
            src={profile.avatar || "/default-avatar.png"}
            alt="Avatar"
            className="w-full h-full object-cover rounded-full"
          />
        </div>

        <div>
          <div className="font-bold text-lg text-black">{profile.username}</div>
          <div className="text-sm text-gray-500">{profile.bio}</div>

          <div className="flex gap-4 text-sm mt-2">
            <span
              className="cursor-pointer"
              onClick={() => setShowFollowers(true)}
            >
              {profile.followersCount} followers
            </span>

            <span
              className="cursor-pointer"
              onClick={() => setShowFollowing(true)}
            >
              {profile.followingCount} following
            </span>
          </div>

          {!isSelf && (
            <button
              onClick={toggleFollow}
              className={`px-3 py-1 mt-3 rounded ${
                profile.isFollowing ? "bg-gray-200" : "bg-brand text-white"
              }`}
            >
              {profile.isFollowing ? "Unfollow" : "Follow"}
            </button>
          )}

          {isSelf && (
            <button
              onClick={() => router.push("/profile/edit")}
              className="px-3 py-1 mt-3 bg-gray-100 rounded"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* TABS */}
      <div className="flex justify-center mt-6 mb-4 gap-6">
        <button
          onClick={() => setActiveTab("posts")}
          className={`pb-1 border-b-2 ${
            activeTab === "posts"
              ? "border-brand text-brand"
              : "border-transparent text-gray-500"
          }`}
        >
          Posts
        </button>

        {isSelf && (
          <button
            onClick={() => setActiveTab("saved")}
            className={`pb-1 border-b-2 ${
              activeTab === "saved"
                ? "border-brand text-brand"
                : "border-transparent text-gray-500"
            }`}
          >
            Saved
          </button>
        )}
      </div>

      {/* POSTS GRID */}
      {activeTab === "posts" && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
          {posts.map((p) => (
            <div
              key={p._id}
              onClick={() => router.push("/post/" + p._id)}
              className="relative h-40 bg-gray-200 rounded cursor-pointer overflow-hidden"
            >
              {p.media?.[0] && (
                <img
                  src={p.media[0].url}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* SAVED POSTS GRID */}
      {activeTab === "saved" && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
          {savedPosts.length === 0 ? (
            <div className="text-center text-gray-500 col-span-full">
              No saved posts yet.
            </div>
          ) : (
            savedPosts.map((p) => (
              <div
                key={p._id}
                onClick={() => router.push("/post/" + p._id)}
                className="relative h-40 bg-gray-200 rounded cursor-pointer overflow-hidden"
              >
                {p.media?.[0] && (
                  <img
                    src={p.media[0].url}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Followers modal */}
      {showFollowers && (
        <FollowersModal
          userId={profile._id}
          onClose={() => setShowFollowers(false)}
        />
      )}

      {/* Following modal */}
      {showFollowing && (
        <FollowingModal
          userId={profile._id}
          onClose={() => setShowFollowing(false)}
        />
      )}
    </div>
  );
}
