// pages/index.js
import { useEffect, useState } from "react";
import api, { setAuthToken } from "../utils/api";
import PostCard from "../components/PostCard";
import { useDispatch, useSelector } from "react-redux";
import { fetchUser, loadTokenFromStorage } from "../store/authSlice";
import { useRouter } from "next/router";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const router = useRouter();

  // load token once on mount
  useEffect(() => {
    dispatch(loadTokenFromStorage());
  }, [dispatch]);

  useEffect(() => {
    if (token) {
      dispatch(fetchUser());
    }
  }, [token, dispatch]);

  useEffect(() => {
    if (typeof window !== "undefined" && token === null) {
      router.push("/login");
    }
  }, [token, router]);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/posts?all=true");
      const p = res.data.posts || [];
      setPosts(p);
    } catch (e) {
      console.error("fetch posts", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 pt-20">
      <h1 className="text-2xl font-bold mb-4">Home — All Users' Posts</h1>
      {loading ? (
        <div className="text-gray-500">Loading posts...</div>
      ) : (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="text-gray-500">No posts yet</div>
          ) : (
            posts.map((p) => (
              <PostCard key={p._id} post={p} onUpdate={fetchPosts} />
            ))
          )}
        </div>
      )}
    </div>
  );
}
