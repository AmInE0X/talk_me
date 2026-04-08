# TalkMe - Premium Real-Time Chat App

TalkMe is a modern, high-performance real-time chat application built with **Nuxt 3**, **Supabase**, and **Nuxt UI**. It features a clean, premium interface with real-time messaging capabilities and secure authentication.

## ✨ Features

- **Real-Time Messaging**: Instant message delivery powered by Supabase Realtime.
- **Dynamic Rooms**: Join and interact across different chat channels.
- **Secure Authentication**: Integrated Supabase Auth (Email/Password & Social support).
- **Premium UI**: Built with Nuxt UI and Tailwind CSS for a sleek, responsive design.
- **TypeScript First**: Fully typed for a better developer experience.

## 🛠️ Tech Stack

- **Framework**: [Nuxt 3](https://nuxt.com/)
- **Backend/Database**: [Supabase](https://supabase.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Nuxt UI](https://ui.nuxt.com/)
- **Input Validation**: [Zod](https://zod.dev/)
- **Package Manager**: [pnpm](https://pnpm.io/)

## 🚀 Getting Started

### Prerequisites

- Node.js (Latest LTS)
- pnpm installed (`npm install -g pnpm`)
- A Supabase account and project

### Installation

1. Clone the repository:
   ```bash
   cd chat0
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Configure environment variables:
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_KEY=your_supabase_anon_key
   ```

### Development Server

Start the development server on `http://localhost:3000`:

```bash
pnpm dev
```

## 🏗️ Production

Build the application for production:

```bash
pnpm build
```

Locally preview the production build:

```bash
pnpm preview
```

## 🔒 Security & RLS

TalkMe leverages **Supabase Row Level Security (RLS)** to ensure data integrity and user privacy.

### Key Policies:
- **Authenticated Access**: Only logged-in users can participate in chat rooms.
- **Message Ownership**: When inserting messages into the `messages` table, the `user_id` column **must match** the authenticated user's ID (`auth.uid()`). This prevents users from impersonating others.
- **Real-Time Security**: Subscription channels are secured to ensure only authorized users receive message updates.

## 📄 License

This project is licensed under the MIT License.
