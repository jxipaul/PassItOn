<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-green?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
</p>

<h1 align="center">🎁 PassItOn</h1>

<p align="center">
  <strong>Share what you don't need. Get what you do.</strong>
</p>

<p align="center">
  PassItOn is a community-driven platform that connects people who want to give away items with those who need them.
  <br />
  Donors list items for free (or a small price), recipients browse and claim them — coordinated through WhatsApp and in-app messaging.
</p>

---

## ✨ Features

### 🎁 For Donors
- **List items** with photos, video, description, category, and price (or free)
- **Dashboard** with stats — active, claimed, and closed items at a glance
- **Manage listings** — mark as claimed, close, or delete items
- **Order management** — view and confirm incoming orders

### 🛒 For Recipients
- **Browse available items** with search and category filters
- **Item detail pages** with photo galleries and video previews
- **Shopping cart** with quantity management, persisted across sessions
- **Claim via WhatsApp** — sends a pre-formatted order message to the donor
- **Donor profiles** — view a donor's other listings and reputation

### 💬 Messaging
- **In-app real-time chat** between donors and recipients
- **Floating chatbox** — always accessible from any page
- **User search** — find and message any registered user

### 🌗 General
- **Dark mode / light mode** toggle with system preference detection
- **JWT authentication** with bcrypt password hashing
- **Responsive design** — works on mobile and desktop
- **Role-based access** — separate dashboards and permissions for donors vs. recipients

---

## 🛠 Tech Stack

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

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.17
- **npm** (comes with Node.js)
- **MongoDB** — [Atlas (cloud, free tier)](https://www.mongodb.com/cloud/atlas) or a local instance

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/PassItOn.git
cd PassItOn
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
# Required — MongoDB connection string
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?appName=Cluster0

# Required — Secret key for JWT signing (generate one with: openssl rand -base64 32)
JWT_SECRET=your-secret-key-here
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for production

```bash
npm run build
npm start
```

---

## 📁 Project Structure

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

## 📋 API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | ✗ | Register a new user |
| `POST` | `/api/auth/login` | ✗ | Login with email/password |
| `POST` | `/api/auth/logout` | ✓ | Logout |
| `GET` | `/api/items` | ✗ | List all available items |
| `POST` | `/api/items` | ✓ | Create a new item listing |
| `GET` | `/api/items/[id]` | ✗ | Get item details |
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

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  <strong>PassItOn</strong> — Sharing is caring. Give what you don't need to those who do. 💚
</p>
