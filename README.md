Social Frontend (Final)

Setup:
1. Copy .env.local.example -> .env.local and set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_SOCKET_URL
2. npm install
3. npm run dev

Notes:
- All navigation uses router.push (no <a> tags) to avoid anchor issues.
- All API calls use axios via utils/api.js which attaches JWT automatically.
- Endpoints used must exist on backend: /api/auth, /api/users, /api/posts, /api/comments, /api/notifications, /api/search
