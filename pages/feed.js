import { useEffect, useState } from "react";
import api from "../utils/api";
import PostCard from "../components/PostCard";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  useEffect(() => {
    fetch();
  }, []);
  const fetch = async () => {
    try {
      const res = await api.get("/api/posts");
      setPosts(res.data.posts || []);
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <div className="max-w-4xl mx-auto p-4 pt-20">
      <h1 className="text-2xl font-bold mb-4">Your Feed</h1>
      <div className="space-y-4">
        {posts.map((p) => (
          <PostCard key={p._id} post={p} onUpdate={fetch} />
        ))}
      </div>
    </div>
  );
}
