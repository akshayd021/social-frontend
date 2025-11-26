import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/router";
import api from "../../utils/api";
import CommentList from "../../components/CommentList";
import { useSelector } from "react-redux";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { FiBookmark, FiShare2, FiTrash2 } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import ImageSlider from "../../components/ImageSlider";
import FloatingHeart from "../../components/FloatingHeart";
import PostSkeleton from "../../components/PostSkeleton";

export default function PostPage() {
  const router = useRouter();
  const { id } = router.query;
  const user = useSelector((s) => s.auth.user);

  const [post, setPost] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);

  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likers, setLikers] = useState([]);
  const [showLikers, setShowLikers] = useState(false);

  const [saved, setSaved] = useState(false);

  const [showHeart, setShowHeart] = useState(false);
  const [heartPos, setHeartPos] = useState({ x: "50%", y: "50%" });
  const imgAreaRef = useRef();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) load();
  }, [id]);

  const load = async () => {
    setLoading(true);
    const res = await api.get(`/api/posts/${id}`);
    setPost(res.data.post);
    setIsFollowing(res.data.isFollowing);
    const likeRes = await api.get(`/api/likes/posts/${id}/likes`);

    // remove duplicates
    const unique = [];
    const map = {};
    for (const u of likeRes.data.likers) {
      if (!map[u._id]) {
        unique.push(u);
        map[u._id] = true;
      }
    }

    setLikers(unique);
    setLikes(unique.length);
    setLiked(unique.some((u) => u._id === user?._id));
    setSaved(res.data.post.savedBy?.includes(user?._id));

    setLoading(false);
  };

  const likeText = () => {
    if (likers.length === 0) return "0 likes";
    if (likers.length === 1) return `Liked by ${likers[0].username}`;
    return `Liked by ${likers[0].username} and ${likers.length - 1} others`;
  };

  const toggleLike = async (opts = {}) => {
    if (!user) return router.push("/login");
    try {
      const res = await api.post(`/api/likes/posts/${post._id}/like`);

      let unique = [];
      const map = {};
      for (const u of res.data.likers) {
        if (!map[u._id]) {
          unique.push(u);
          map[u._id] = true;
        }
      }

      setLikers(unique);
      setLikes(unique.length);
      setLiked(res.data.action === "liked");

      if (opts.showFloating) {
        const rect = imgAreaRef.current?.getBoundingClientRect();
        if (rect) {
          setHeartPos({
            x: rect.left + opts.x + "px",
            y: rect.top + opts.y + "px",
          });
        }
        setShowHeart(true);
        setTimeout(() => setShowHeart(false), 900);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Double tap handler
  const lastTap = useRef(0);
  const handleTap = (e) => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      const rect = imgAreaRef.current.getBoundingClientRect();
      toggleLike({
        showFloating: true,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    lastTap.current = now;
  };

  const toggleSave = async () => {
    if (!user) return router.push("/login");
    const orig = saved;
    setSaved(!orig);
    try {
      await api.post(`/api/posts/${post._id}/save`);
    } catch {
      setSaved(orig);
    }
  };

  const toggleFollow = async () => {
    if (!user) return router.push("/login");
    const orig = isFollowing;
    setIsFollowing(!orig);
    try {
      await api.post(`/api/users/${post.author._id}/follow`);
    } catch {
      setIsFollowing(orig);
    }
  };

  const deletePost = async () => {
    if (!confirm("Delete this post?")) return;
    await api.delete(`/api/posts/${post._id}`);
    router.push("/feed");
  };

  if (loading) return <PostSkeleton />;

  return (
    <div className="max-w-6xl mx-auto p-4 py-24">
      {/* LIKER MODAL */}
      <AnimatePresence>
        {showLikers && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center"
          >
            <div className="bg-white p-4 rounded shadow max-w-sm w-full relative">
              <h2 className="font-semibold text-lg mb-3">Liked by</h2>

              <div className="max-h-64 overflow-y-auto space-y-3">
                {likers.map((u) => (
                  <div key={u._id} className="flex items-center gap-3">
                    <img
                      src={u.avatar || "/default-avatar.png"}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="font-medium">{u.username}</div>
                  </div>
                ))}
              </div>

              <button
                className="absolute top-3 right-3 text-xl"
                onClick={() => setShowLikers(false)}
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 h-full max-h-[70vh]">
        {/* LEFT SIDE (Image) */}
        <div
          className="md:col-span-3 max-h-[85vh] bg-black rounded overflow-hidden flex items-center justify-center relative"
          ref={imgAreaRef}
          onDoubleClick={handleTap}
          onClick={handleTap}
        >
          <ImageSlider media={post.media || []} />
          {showHeart && <FloatingHeart x={heartPos.x} y={heartPos.y} />}
        </div>

        {/* RIGHT SIDE (Comments + actions) */}
        <div className="md:col-span-2 bg-white rounded shadow flex flex-col">
          {/* header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-3">
              <img
                src={post.author.avatar || "/default-avatar.png"}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <div
                  className="font-semibold cursor-pointer text-brand"
                  onClick={() =>
                    router.push("/profile/" + post.author.username)
                  }
                >
                  {post.author.username}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(post.createdAt).toLocaleString()}
                </div>
              </div>
            </div>

            {user && user._id === post.author._id ? (
              <button
                onClick={deletePost}
                className="text-red-500 flex items-center gap-1"
              >
                <FiTrash2 /> Delete
              </button>
            ) : (
              user && (
                <button
                  onClick={toggleFollow}
                  className={`px-3 py-1 rounded ${
                    isFollowing ? "bg-gray-200" : "bg-brand text-white"
                  }`}
                >
                  {isFollowing ? "Unfollow" : "Follow"}
                </button>
              )
            )}
          </div>

          {/* CAPTION */}
          <div className="p-4 text-gray-700 border-b text-base">
            {post.text}
          </div>

          {/* ACTIONS */}
          <div className="px-4 py-2 flex items-center gap-1 border-b">
            <button
              onClick={() => toggleLike()}
              className="flex items-center gap-1"
            >
              {liked ? (
                <motion.span animate={{ scale: [1, 1.35, 1] }}>
                  <FaHeart className="text-red-500 text-2xl" />
                </motion.span>
              ) : (
                <FaRegHeart className="text-2xl" />
              )}
              {likers?.length > 0 && (
                <span className="ml-1 text-sm">{likes}</span>
              )}
            </button>

            <span
              className="cursor-pointer text-sm font-medium"
              onClick={() => setShowLikers(true)}
            >
              {likeText()}
            </span>

            <button onClick={toggleSave} className="ml-2">
              <FiBookmark
                className={`text-xl ${
                  saved ? "text-blue-600" : "text-gray-600"
                }`}
              />
            </button>

            <button
              className="ml-auto"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert("Link copied");
              }}
            >
              <FiShare2 className="text-xl" />
            </button>
          </div>

          {/* COMMENTS */}
          <div className="flex-1 overflow-hidden p-2">
            <CommentList postId={post._id} />
          </div>
        </div>
      </div>
    </div>
  );
}
