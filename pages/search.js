// pages/search.js
import { useState, useEffect, useCallback } from "react";
import api from "../utils/api";
import { useRouter } from "next/router";
import UserListItem from "../components/UserListItem";
import PostCard from "../components/PostCard";

export default function Search() {
  const [q, setQ] = useState("");
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  // Debounce: wait 300ms after user stops typing
  useEffect(() => {
    if (!q || q.trim().length === 0) {
      setUsers([]);
      setPosts([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    const tid = setTimeout(() => {
      (async () => {
        try {
          const res = await api.get(`/api/search?q=${encodeURIComponent(q)}`);
          setUsers(res.data.users || []);
          setPosts(res.data.posts || []);
        } catch (err) {
          console.error("search error", err);
          setError(err?.response?.data?.message || "Search failed");
          setUsers([]);
          setPosts([]);
        } finally {
          setLoading(false);
        }
      })();
    }, 300);

    return () => clearTimeout(tid);
  }, [q]);

  const onSubmit = useCallback(
    (e) => {
      e?.preventDefault();
      // immediate search (no extra wait)
      if (!q || q.trim().length === 0) return;
      (async () => {
        setLoading(true);
        setError(null);
        try {
          const res = await api.get(`/api/search?q=${encodeURIComponent(q)}`);
          setUsers(res.data.users || []);
          setPosts(res.data.posts || []);
        } catch (err) {
          setError(err?.response?.data?.message || "Search failed");
          setUsers([]);
          setPosts([]);
        } finally {
          setLoading(false);
        }
      })();
    },
    [q]
  );

  return (
    <div className="max-w-6xl mx-auto p-4 pt-20">
      <h1 className="text-2xl font-bold mb-4">Search</h1>

      <form onSubmit={onSubmit} className="flex gap-2 mb-6">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search username, name, or prompts..."
          className="flex-1 p-2 border rounded bg-transparent text-white"
          aria-label="Search"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-brand text-white rounded"
          aria-label="Search button"
        >
          Search
        </button>
      </form>

      {loading && <div className="text-gray-500 mb-4">Searching...</div>}
      {error && <div className="text-red-600 mb-4">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* USERS */}
        <div className="md:col-span-1">
          <h2 className="text-lg font-semibold mb-3">Users</h2>
          {users.length === 0 ? (
            <div className="text-gray-500">No users found</div>
          ) : (
            <div className="space-y-2">
              {users.map((u) => (
                <UserListItem key={u._id || u.id || u.username} user={u} />
              ))}
            </div>
          )}
        </div>

        {/* POSTS */}
        <div className="md:col-span-2">
          <h2 className="text-lg font-semibold mb-3">Posts</h2>

          {posts.length === 0 ? (
            <div className="text-gray-500">No posts found</div>
          ) : (
            <div className="space-y-4">
              {/* Use your PostCard for full preview. If PostCard is heavy and you need a compact view,
                  you can replace with a small tile grid. */}
              {posts.map((p) => (
                <PostCard key={p._id || p.id} post={p} onUpdate={() => {}} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
