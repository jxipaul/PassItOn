<div align="center">

# PassItOn

### Someone's clutter is someone else's find.

List it. Claim it. Pass it on.

<p>
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-green?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
</p>

<p>
  <img src="https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square" alt="MIT License" />
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square" alt="PRs Welcome" />
</p>

</div>

---

**PassItOn** is a community marketplace for giving things away instead of throwing them out. Donors post items — free or cheap — with photos and video. Recipients browse, claim, and coordinate pickup over WhatsApp or the built-in chat. No middleman, no shipping, no waste.

## Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Contributing](#-contributing)
- [License](#-license)

---

## Features

### For Donors
| | |
|---|---|
| **List anything** | Photos, video, description, category, and a price — or `$0` |
| **Dashboard at a glance** | Active, claimed, and closed items in one view |
| **Full control** | Mark claimed, close, or delete listings anytime |
| **Order inbox** | Review and confirm incoming claims |

### For Recipients
| | |
|---|---|
| **Browse & filter** | Search by keyword or category |
| **Rich item pages** | Photo galleries, video previews, full details |
| **Persistent cart** | Quantities saved across sessions |
| **One-tap claim** | Pre-filled WhatsApp message sent straight to the donor |
| **Donor profiles** | See their other listings and track record |

### Messaging
Real-time in-app chat between donors and recipients, with a **floating chatbox** available on every page and user search to find anyone on the platform.

### Everything Else
- Dark mode / light mode with system detection
- JWT auth + bcrypt password hashing
- Fully responsive, mobile-first design
- Role-based dashboards for donors and recipients

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 14](https://nextjs.org/) (App Router) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS 3](https://tailwindcss.com/) |
| **UI Components** | [Radix UI](https://www.radix-ui.com/) + [shadcn/ui](https://ui.shadcn.com/) |
| **Database** | [MongoDB](https://www.mongodb.com/) (Atlas or local) |
| **Auth** | JWT ([jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)) + [bcryptjs](https://github.com/dcodeIO/bcrypt.js) |
| **Icons** | [Lucide React](https://lucide.dev/) |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18.17
- **npm** (comes with Node.js)
- **MongoDB** — [Atlas free tier](https://www.mongodb.com/cloud/atlas) or a local instance

### 1. Clone it

```bash
git clone https://github.com/<your-username>/PassItOn.git
cd PassItOn
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the project root:

```env
# Required — MongoDB connection string
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?appName=Cluster0

# Required — Secret key for JWT signing (generate one with: openssl rand -base64 32)
JWT_SECRET=your-secret-key-here
```

### 4. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and you're in.

### 5. Ship it

```bash
npm run build
npm start
```

---

## Project Structure

```
PassItOn/
├── app/
│   ├── api/                    # API routes (REST)
│   │   ├── auth/               #   Login, register, logout
│   │   ├── chats/              #   Chat CRUD + messages
│   │   ├── donor/              #   Donor items & orders
│   │   ├── items/              #   Item CRUD
│   │   ├── orders/             #   Order management
│   │   └── users/              #   User search & profiles
│   ├── auth/                   # Login / Sign Up page
│   ├── chats/                  # Chat list & conversation pages
│   ├── donor/                  # Donor dashboard, add item, orders
│   ├── items/[id]/             # Item detail page
│   ├── profile/[userId]/       # User profile page
│   ├── recipient/              # Recipient dashboard & orders
│   ├── layout.tsx              # Root layout (theme + chatbox)
│   └── page.tsx                # Landing page
├── components/
│   ├── ui/                     # shadcn/ui primitives
│   ├── auth-guard.tsx          # Protected route wrapper
│   ├── floating-chatbox.tsx    # Global floating chat widget
│   ├── home-button.tsx         # Navigation home button
│   └── theme-toggle.tsx        # Dark/light mode toggle
├── lib/
│   ├── auth.ts                 # JWT + bcrypt auth utilities
│   ├── mongodb.ts              # MongoDB connection singleton
│   ├── image-upload.ts         # Base64 conversion + helpers
│   └── utils.ts                # General utilities
├── .env.local                  # Environment variables (not committed)
├── next.config.mjs             # Next.js configuration
├── tailwind.config.ts          # Tailwind CSS configuration
└── package.json
```

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/api/auth/register` | — | Register a new user |
| `POST` | `/api/auth/login` | — | Login with email/password |
| `POST` | `/api/auth/logout` | ✓ | Logout |
| `GET` | `/api/items` | — | List all available items |
| `POST` | `/api/items` | ✓ | Create a new item listing |
| `GET` | `/api/items/[id]` | — | Get item details |
| `PATCH` | `/api/items/[id]` | ✓ | Update item status |
| `DELETE` | `/api/items/[id]` | ✓ | Delete an item |
| `GET` | `/api/donor/items` | ✓ | Get donor's own items |
| `GET` | `/api/donor/orders` | ✓ | Get donor's incoming orders |
| `GET` | `/api/orders` | ✓ | Get recipient's orders |
| `POST` | `/api/orders` | ✓ | Create an order |
| `PATCH` | `/api/orders/[id]/confirm` | ✓ | Confirm an order |
| `GET` | `/api/chats` | ✓ | List user's chats |
| `POST` | `/api/chats` | ✓ | Start a new chat |
| `GET` | `/api/chats/[chatId]/messages` | ✓ | Get chat messages |
| `POST` | `/api/chats/[chatId]/messages` | ✓ | Send a message |
| `GET` | `/api/users` | ✓ | Search users |
| `GET` | `/api/users/[userId]` | ✓ | Get user profile |

---

## Contributing

Found a bug? Have an idea? PRs are genuinely welcome.

1. Fork the repo
2. Create a branch — `git checkout -b feature/amazing-feature`
3. Commit — `git commit -m 'Add amazing feature'`
4. Push — `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## License

Open source under the [MIT License](LICENSE).

<div align="center">

**PassItOn** — sharing is caring. 💚

</div>
