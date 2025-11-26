import { useState, useEffect, useRef } from "react";
import api from "../utils/api";
import CommentList from "./CommentList";
import { useRouter } from "next/router";
import ImageSlider from "./ImageSlider";
import FloatingHeart from "./FloatingHeart";
import { motion, AnimatePresence } from "framer-motion";
import { FaRegHeart, FaHeart, FaRegBookmark, FaBookmark } from "react-icons/fa";
import { FaRegCommentDots } from "react-icons/fa6";
import { FiBookmark, FiShare2, FiTrash2 } from "react-icons/fi";
import { useSelector } from "react-redux";

export default function PostCard({ post, onUpdate }) {
  const router = useRouter();
  const user = useSelector((s) => s.auth.user);

  const [likes, setLikes] = useState(post.likesCount || 0);
  const [liked, setLiked] = useState(false);
  const [likers, setLikers] = useState([]);
  const [showLikers, setShowLikers] = useState(false);

  const [saved, setSaved] = useState(false);

  const [showHeart, setShowHeart] = useState(false);
  const [heartPos, setHeartPos] = useState({ x: "50%", y: "50%" });

  const lastTap = useRef(0);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/api/likes/posts/${post._id}/likes`);
        setLikes(res.data.likesCount || 0);
        setLikers(res.data.likers || []);
        if (user) {
          setLiked((res.data.likers || []).some((u) => u._id === user._id));
        }

        setSaved(post.savedBy?.includes(user?._id));
      } catch (e) {}
    })();
  }, [post._id, user]);

  // LIKE function
  const toggleLike = async () => {
    if (!user) return router.push("/login");

    const res = await api.post(`/api/likes/posts/${post._id}/like`);

    if (res.data.success) {
      setLikes(res.data.likesCount);
      setLikers(res.data.likers);
      setLiked(res.data.action === "liked");
    }
  };

  // DOUBLE TAP = ALWAYS LIKE (never unlike)
  const doubleTap = async (e) => {
    const now = Date.now();

    if (now - lastTap.current < 300) {
      // Always LIKE
      if (!liked) {
        const rect = e.currentTarget.getBoundingClientRect();
        toggleLike(); // ensure it's liked

        setHeartPos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });

        setShowHeart(true);
        setTimeout(() => setShowHeart(false), 900);
      }
    }

    lastTap.current = now;
  };
  const deletePost = async () => {
    if (!confirm("Delete this post?")) return;
    await api.delete(`/api/posts/${post._id}`);
    if (onUpdate) onUpdate();
  };

  const save = async () => {
    const original = saved;
    console.log("save", saved);

    setSaved(!original);
    try {
      await api.post(`/api/posts/${post._id}/save`);
    } catch {
      setSaved(original);
    }
  };

  const share = async () => {
    const url = window.location.origin + "/post/" + post._id;

    // Native mobile share
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Check this post",
          text: "Have a look at this post!",
          url,
        });
        return;
      } catch (e) {
        console.log("Share canceled", e);
      }
    }

    // fallback
    await navigator.clipboard.writeText(url);
    alert("Link copied to clipboard!");
  };

  const likeText = () => {
    if (likers.length === 0) return "0 likes";
    if (likers.length === 1) return `Liked by ${likers[0].username}`;
    return `Liked by ${likers[0].username} and ${likers.length - 1} others`;
  };

  const isMine = user && post.author?._id === user._id;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white p-4 rounded shadow-soft"
      >
        {/* HEADER */}
        <div className="flex items-center gap-3 mb-3">
          <img
            src={post.author?.avatar || "/default-avatar.png"}
            className="w-10 h-10 rounded-full cursor-pointer"
            onClick={() => router.push("/profile/" + post.author?.username)}
          />
          <div>
            <div
              className="font-semibold text-brand cursor-pointer"
              onClick={() => router.push("/profile/" + post.author?.username)}
            >
              {post.author?.username}
            </div>
            <div className="text-sm text-gray-500">
              {new Date(post.createdAt).toLocaleString()}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 h-[60vh]">
          <div className="md:col-span-3 bg-gray-400 rounded overflow-hidden flex items-center justify-center relative">
            <div
              onClick={doubleTap}
              onDoubleClick={doubleTap}
              className="w-full h-full"
            >
              <ImageSlider media={post.media || []} />
              {showHeart && <FloatingHeart x={heartPos.x} y={heartPos.y} />}
            </div>
          </div>

          <div className="md:col-span-3 bg-white h-full flex flex-col rounded shadow-sm">
            <div className="flex-1 overflow-y-auto p-3">
              <CommentList postId={post._id} />
            </div>
          </div>
        </div>

        <div className="mt-3 text-gray-800">{post.text}</div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center space-x-5">
            <button
              onClick={() => toggleLike()}
              className="flex items-center gap-1 text-gray-700 hover:text-red-500"
            >
              {liked ? (
                <motion.span animate={{ scale: [1, 1.3, 1] }}>
                  <FaHeart className="text-red-500 text-xl" />
                </motion.span>
              ) : (
                <FaRegHeart className="text-xl" />
              )}
              {likes > 0 && <span className="text-sm">{likes}</span>}
            </button>

            <button
              onClick={() => router.push("/post/" + post._id)}
              className="flex items-center gap-1 text-gray-700 hover:text-blue-500"
            >
              <FaRegCommentDots className="text-xl" />
            </button>

            <button
              onClick={share}
              className="flex items-center gap-1 text-gray-700 hover:text-green-500"
            >
              <FiShare2 className="text-xl" />
            </button>

            {isMine && (
              <button
                onClick={deletePost}
                className="flex items-center gap-1 text-red-500"
              >
                <FiTrash2 className="text-xl" />
              </button>
            )}
          </div>

          <button
            onClick={save}
            className={`text-xl ${
              saved ? "text-yellow-600" : "text-gray-600 hover:text-yellow-600"
            }`}
          >
            {!saved ? <FaRegBookmark /> : <FaBookmark />}
          </button>
        </div>

        <div
          className="mt-3 text-sm font-medium cursor-pointer"
          onClick={() => setShowLikers(true)}
        >
          {likeText()}
        </div>
      </motion.div>

      <AnimatePresence>
        {showLikers && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center"
          >
            <div className="bg-white p-4 rounded shadow max-w-sm w-full relative">
              <h3 className="font-semibold text-lg mb-3">Liked by</h3>

              <div className="space-y-3 max-h-72 overflow-y-auto">
                {likers?.map((u) => (
                  <div key={u._id} className="flex items-center gap-3">
                    <img
                      src={u.avatar || "/default-avatar.png"}
                      className="w-10 h-10 rounded-full"
                    />
                    <div className="font-medium">{u.username}</div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowLikers(false)}
                className="absolute top-3 right-3 text-xl"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
