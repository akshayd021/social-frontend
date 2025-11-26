import { useEffect, useState, useRef } from "react";
import api from "../utils/api";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { FiSmile, FiSend } from "react-icons/fi";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import EmojiPicker from "emoji-picker-react";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import { useRouter } from "next/router";

const CommentSchema = Yup.object().shape({
  text: Yup.string().required("Required"),
});

let socket;

export default function CommentList({ postId }) {
  const user = useSelector((s) => s.auth.user);
  const [comments, setComments] = useState([]); // tree: top-level comments have replies array
  const [loading, setLoading] = useState(true);
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef(null);
  const router = useRouter();

  // socket setup
  useEffect(() => {
    if (!postId) return;
    if (!socket)
      socket = io(
        process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:8000"
      );
    socket.emit("join-post", postId);

    socket.on("new-comment", (c) => {
      // server sends populated comment with author
      setComments((prev) => {
        // If it's a reply, attach under parent; else unshift as top-level
        const copy = JSON.parse(JSON.stringify(prev));
        const isReply = !!c.parent;
        if (!isReply) {
          return [{ ...c, replies: [] }, ...copy];
        } else {
          // find parent in tree (first-level)
          const found = copy.find((item) => item._id === c.parent);
          if (found) {
            found.replies = found.replies || [];
            found.replies.push({ ...c, replies: [] });
            return [...copy];
          } else {
            // parent might be a reply's reply; simply reload for safety
            return copy;
          }
        }
      });
    });

    socket.on("comment-like", (data) => {
      // data: { commentId, likesCount, likedBy }
      setComments((prev) => {
        const copy = JSON.parse(JSON.stringify(prev));
        function walk(list) {
          for (const item of list) {
            if (item._id === data.commentId) {
              item.likesCount = data.likesCount;
              item.likedBy = data.likedBy;
            }
            if (item.replies && item.replies.length) walk(item.replies);
          }
        }
        walk(copy);
        return copy;
      });
    });

    socket.on("comment-deleted", ({ commentId }) => {
      setComments((prev) => {
        const copy = JSON.parse(JSON.stringify(prev));
        function remove(list) {
          return list.filter((item) => {
            if (item._id === commentId) return false;
            if (item.replies && item.replies.length)
              item.replies = remove(item.replies);
            return true;
          });
        }
        return remove(copy);
      });
    });

    return () => {
      socket.emit("leave-post", postId);
      socket.off("new-comment");
      socket.off("comment-like");
      socket.off("comment-deleted");
    };
  }, [postId]);

  // fetch comments (tree)
  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/comments/${postId}`);
      // backend already returned tree: top-level with replies array
      setComments(res.data.comments || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (postId) fetchComments();
  }, [postId]);

  // close emoji on outside
  useEffect(() => {
    function clickOutside(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowPicker(false);
      }
    }
    if (showPicker) document.addEventListener("mousedown", clickOutside);
    return () => document.removeEventListener("mousedown", clickOutside);
  }, [showPicker]);

  // add comment or reply
  const createComment = async ({ text, parent }, resetForm) => {
    try {
      const res = await api.post(`/api/comments/${postId}`, { text, parent });
      // server emits new-comment to room; we can rely on socket to add. But also add immediately for snappy UI:
      if (res?.data?.comment) {
        const c = res.data.comment;
        if (!parent) setComments((prev) => [{ ...c, replies: [] }, ...prev]);
        else {
          setComments((prev) => {
            const copy = JSON.parse(JSON.stringify(prev));
            const parentItem = copy.find((item) => item._id === parent);
            if (parentItem) {
              parentItem.replies = parentItem.replies || [];
              parentItem.replies.push({ ...c, replies: [] });
              return copy;
            }
            return copy;
          });
        }
      }
      if (resetForm) resetForm();
    } catch (e) {
      alert("Failed to post comment");
      console.error(e);
    }
  };

  // edit comment
  const editComment = async (id, text) => {
    try {
      const res = await api.put(`/api/comments/${id}`, { text });
      setComments((prev) => {
        const copy = JSON.parse(JSON.stringify(prev));
        function walk(list) {
          list.forEach((item) => {
            if (item._id === id) item.text = text;
            if (item.replies?.length) walk(item.replies);
          });
        }
        walk(copy);
        return copy;
      });
    } catch {
      alert("Edit failed");
    }
  };

  // delete comment
  const deleteComment = async (id) => {
    if (!confirm("Delete comment?")) return;
    try {
      await api.delete(`/api/comments/${id}`);
      setComments((prev) => {
        function remove(list) {
          return list.filter((item) => {
            if (item._id === id) return false;
            if (item.replies && item.replies.length)
              item.replies = remove(item.replies);
            return true;
          });
        }
        return remove(prev);
      });
    } catch {
      alert("Delete failed");
    }
  };

  const toggleLike = async (commentId) => {
    // optimistic UI update
    setComments((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));

      function walk(list) {
        for (const item of list) {
          if (item._id === commentId) {
            const me = user?._id;
            const liked = item.likedBy?.includes(me);

            if (liked) {
              item.likedBy = item.likedBy.filter((id) => id !== me);
              item.likesCount = Math.max(0, (item.likesCount || 1) - 1);
            } else {
              item.likedBy = [...(item.likedBy || []), me];
              item.likesCount = (item.likesCount || 0) + 1;
            }
          }

          if (item.replies?.length) walk(item.replies);
        }
      }

      walk(copy);
      return copy;
    });

    // server update
    try {
      const res = await api.post(`/api/comments/${commentId}/like`);

      // merge authoritative server result
      setComments((prev) => {
        const copy = JSON.parse(JSON.stringify(prev));

        function walk(list) {
          for (const item of list) {
            if (item._id === commentId) {
              // 🔥 FINAL CORRECT UPDATE
              item.likesCount = res.data.likesCount;
              item.likedBy = res.data.likedByUsers.map((u) => u._id);
              item.likedByUsers = res.data.likedByUsers;
            }
            if (item.replies?.length) walk(item.replies);
          }
        }

        walk(copy);
        return copy;
      });
    } catch (e) {
      console.error("like failed", e);
      // fallback → reload clean server state
      fetchComments();
    }
  };

  // render a comment node (and its replies)
  const CommentNode = ({ c, depth = 0 }) => {
    const [showReplies, setShowReplies] = useState(depth === 0 ? false : true);
    const [replying, setReplying] = useState(false);
    const [showReplyPicker, setShowReplyPicker] = useState(false);
    const replyPickerRef = useRef(null);

    const [showLikersModal, setShowLikersModal] = useState(false);

    // auto-close reply emoji picker
    useEffect(() => {
      function clickOutside(e) {
        if (
          replyPickerRef.current &&
          !replyPickerRef.current.contains(e.target)
        ) {
          setShowReplyPicker(false);
        }
      }
      if (showReplyPicker) document.addEventListener("mousedown", clickOutside);
      return () => document.removeEventListener("mousedown", clickOutside);
    }, [showReplyPicker]);

    const meLiked = c.likedBy?.includes(user?._id);

    return (
      <div className="space-y-2">
        {/* ---- COMMENT BOX ---- */}
        <div className="flex items-start gap-3 p-2 bg-white rounded border">
          <img
            src={c.author?.avatar || "/default-avatar.png"}
            className="w-9 h-9 rounded-full object-cover cursor-pointer"
            onClick={() => router.push(`/profile/${c.author?.username}`)}
          />

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span
                className="font-semibold cursor-pointer"
                onClick={() => router.push(`/profile/${c.author?.username}`)}
              >
                {c.author?.username}
              </span>
              <span className="text-gray-700">{c.text}</span>
            </div>

            {/* ---- ACTIONS ROW ---- */}
            <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
              {/* LIKE */}
              <button
                onClick={() => toggleLike(c._id)}
                className="flex items-center gap-1"
              >
                {meLiked ? (
                  <FaHeart className="text-red-500 text-sm" />
                ) : (
                  <FaRegHeart className="text-sm" />
                )}
              </button>

              {/* LIKE COUNT → OPEN MODAL */}
              {c.likesCount > 0 && (
                <button
                  onClick={() => setShowLikersModal(true)}
                  className="text-xs underline"
                >
                  {c.likesCount} likes
                </button>
              )}

              {/* REPLY BUTTON */}
              <button onClick={() => setReplying((r) => !r)}>Reply</button>

              {/* EDIT / DELETE */}
              {c.author?._id === user?._id && (
                <>
                  <button
                    onClick={() => {
                      const t = prompt("Edit comment", c.text);
                      if (t) editComment(c._id, t);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteComment(c._id)}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>

            {/* ---- REPLY BOX ---- */}
            {replying && (
              <div className="mt-2">
                <Formik
                  initialValues={{ text: "" }}
                  validationSchema={CommentSchema}
                  onSubmit={async (values, { resetForm }) => {
                    await createComment(
                      { text: values.text, parent: c._id },
                      resetForm
                    );
                    setReplying(false);
                  }}
                >
                  {({ values, setFieldValue }) => (
                    <Form className="flex items-center gap-2">
                      <div className="relative">
                        <FiSmile
                          className="text-xl text-gray-500 cursor-pointer"
                          onClick={() => setShowReplyPicker((s) => !s)}
                        />

                        {showReplyPicker && (
                          <div
                            ref={replyPickerRef}
                            className="absolute bottom-10 left-0 z-50 bg-white shadow-lg rounded"
                          >
                            <EmojiPicker
                              onEmojiClick={(e) =>
                                setFieldValue("text", values.text + e.emoji)
                              }
                            />
                          </div>
                        )}
                      </div>

                      <Field
                        name="text"
                        placeholder="Write a reply..."
                        className="flex-1 p-2 border rounded"
                      />

                      <button
                        type="submit"
                        className="px-3 py-1 bg-brand text-white rounded"
                      >
                        Reply
                      </button>
                    </Form>
                  )}
                </Formik>
              </div>
            )}
          </div>
        </div>

        {/* ---- LIKERS MODAL ---- */}
        {showLikersModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white w-72 rounded p-4 relative shadow-lg">
              <h2 className="font-semibold mb-3">Liked by</h2>

              <div className="max-h-64 overflow-y-auto space-y-2">
                {c.likedByUsers && c.likedByUsers.length > 0 ? (
                  c.likedByUsers.map((u) => (
                    <div key={u._id} className="flex items-center gap-2">
                      <img
                        src={u.avatar || "/default-avatar.png"}
                        className="w-9 h-9 rounded-full"
                      />
                      <div>
                        <div className="font-medium">{u.username}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">No likes yet</div>
                )}
              </div>

              <button
                onClick={() => setShowLikersModal(false)}
                className="absolute top-2 right-3 text-lg"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* ---- REPLIES LIST ---- */}
        {c.replies?.length > 0 && (
          <div className="ml-6 mt-2">
            <button
              className="text-xs text-gray-500 mb-2"
              onClick={() => setShowReplies((s) => !s)}
            >
              {showReplies
                ? `Hide replies (${c.replies.length})`
                : `View replies (${c.replies.length})`}
            </button>

            {showReplies &&
              c.replies.map((r) => (
                <div key={r._id} className="ml-3">
                  <CommentNode c={r} depth={depth + 1} />
                </div>
              ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* header */}
      <div className="pb-2">
        <div className="text-sm font-semibold text-gray-700">Comments</div>
      </div>

      <div className="flex-1  space-y-3 pr-1">
        {loading ? (
          <div className="text-gray-400 text-sm">Loading...</div>
        ) : comments.length === 0 ? (
          <div className="text-gray-400 text-sm">No comments yet</div>
        ) : (
          comments.map((c) => <CommentNode key={c._id} c={c} />)
        )}
      </div>

      {/* input area for new top-level comment */}
      <div className="pt-2 border-t">
        <Formik
          initialValues={{ text: "" }}
          validationSchema={CommentSchema}
          onSubmit={async (values, { resetForm }) => {
            await createComment({ text: values.text, parent: null }, resetForm);
          }}
        >
          {({ values, setFieldValue }) => (
            <Form className="flex items-center gap-2">
              <div className="relative">
                <FiSmile
                  className="text-2xl text-gray-500 cursor-pointer"
                  onClick={() => setShowPicker((s) => !s)}
                />
                {showPicker && (
                  <div
                    ref={pickerRef}
                    className="absolute bottom-10 left-0 z-50 bg-white shadow-lg rounded"
                  >
                    <EmojiPicker
                      onEmojiClick={(e) =>
                        setFieldValue("text", values.text + e.emoji)
                      }
                    />
                  </div>
                )}
              </div>

              <Field
                name="text"
                placeholder="Add a comment..."
                className="flex-1 p-2 border rounded bg-transparent"
              />

              <button type="submit" className="p-2">
                <FiSend className="text-2xl text-brand" />
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
