# PickyGraph

Beautiful, fast, and opinionated graph/profile web app built with Next.js + TypeScript.  
PickyGraph provides user authentication, profile management, content pages (blog, docs, community), and utilities like image crop, PDF/ZIP export and QR codes — backed by a small, portable database client layer.

Built for demos, prototypes, and small production deployments with Vercel/Turso (libSQL). Ideal if you want a modern Next.js App Router starter with auth, account flows, and polished UI components.

---

Badges
- Next 16 · React 19 · TypeScript

Screenshot
![PickyGraph](pickygraph.png)

## Highlights / Features
- Next.js (App Router) + TypeScript: modern file-based routing in src/app
- Authentication flows (login, register, verify-email, complete-profile)
- Dashboard and public pages (blog, docs, community)
- Email handling (nodemailer), JWT-based tokens, and OAuth-ready hooks
- Database access via libSQL / Turso client (src/lib/turso.ts, @libsql/client)
- Utility integrations: image cropping, QR code generation, HTML → PDF export
- Small component library and layout system (src/components/*.tsx)
- Theme, modal, and auth contexts for easy state management (src/context)

---

## Quick start (development)

1. Clone
```bash
git clone https://github.com/rfxvsl-lab/pickygraph.git
cd pickygraph
