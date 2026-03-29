# IT Portfolio — Personal CV Website with Built-in CMS

A modern, professional portfolio website for an IT Support Specialist / Helpdesk / IT Administrator. Built with Next.js, TypeScript, and Tailwind CSS. Includes a built-in mini CMS — edit all content directly from the browser after logging in as admin.

## Features

- **Professional dark theme** — clean, technical aesthetic
- **Fully editable via browser** — inline edit mode after admin login
- **Image uploads** — profile photo and section images via admin panel
- **Mobile-first responsive** — works great on all devices
- **One-page layout** — smooth scroll navigation with sticky navbar
- **SEO basics** — meta tags, Open Graph, semantic HTML
- **No database required** — content stored in JSON file

### Public Website Sections
1. Hero / landing with profile photo
2. About me
3. Skills (3 categories: Support, Administration, Networking)
4. Technologies & tools
5. Work experience (timeline)
6. Selected projects & achievements
7. Certificates & training
8. Contact & CV download
9. Footer

### Admin Capabilities
- Inline text editing on the page
- Add/remove list items (skills, experience, technologies, certificates, achievements)
- Reorder experience entries
- Upload/replace images
- Edit links and contact info
- Save/cancel with feedback messages

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example env file:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXTAUTH_SECRET=your-random-secret-here
NEXTAUTH_URL=http://localhost:3000
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password
```

Generate a secure secret:

```bash
openssl rand -base64 32
```

### 3. Run locally

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) for the public site.

### 4. Admin login

Go to [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

Use the credentials from your `.env.local` file (default: `admin` / `admin123`).

After login, you'll see an admin bar at the top. Click **"Edit Page"** to enter edit mode.

### 5. Editing content

In edit mode:
- Click any text to edit it inline
- Use **+ Add** buttons to add new items
- Hover over items to see **delete** (×) buttons
- Use **↑↓ arrows** on experience entries to reorder
- Click **"Change Image"** on hover over image areas
- Set CV URL in the Contact section
- Click **"Save Changes"** to persist or **"Cancel"** to discard

### 6. Image uploads

In edit mode, hover over the profile photo or any image area and click **"Change Image"**. Supported formats: JPEG, PNG, WebP, GIF. Max size: 5MB. Images are saved to `public/uploads/`.

## Project Structure

```
├── data/
│   └── content.json          # All site content (editable via CMS)
├── public/
│   ├── uploads/               # Uploaded images
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout with session provider
│   │   ├── page.tsx           # Main page (server component, loads content)
│   │   ├── globals.css        # Global styles
│   │   ├── admin/login/       # Admin login page
│   │   └── api/
│   │       ├── auth/          # NextAuth API routes
│   │       ├── content/       # Content CRUD API
│   │       └── upload/        # Image upload API
│   ├── components/
│   │   ├── PortfolioClient.tsx   # Client-side portfolio wrapper
│   │   ├── admin/
│   │   │   ├── AdminContext.tsx   # Edit mode state & API calls
│   │   │   ├── AdminBar.tsx      # Top admin toolbar
│   │   │   ├── EditableText.tsx  # Inline text editing component
│   │   │   └── ImageUpload.tsx   # Image upload with preview
│   │   ├── sections/             # All page sections
│   │   ├── providers/            # Session provider
│   │   └── ui/                   # Toast notifications
│   ├── lib/
│   │   ├── auth.ts            # NextAuth configuration
│   │   └── content.ts         # Content read/write helpers
│   └── types/
│       └── content.ts         # TypeScript interfaces
├── .env.example
├── next.config.ts
└── package.json
```

## Architecture

### Content Storage
Content is stored in `data/content.json`. The API routes read and write this file. No database needed — simple, portable, and easy to back up.

### Authentication
Uses NextAuth.js with a credentials provider. Admin username and password are set via environment variables. Supports both plain-text and bcrypt-hashed passwords. Sessions use JWT tokens (24h expiry).

### Editing System
The admin editing system uses React context (`AdminContext`) to manage edit mode state. When edit mode is active, all `EditableText` components switch from display to input mode. Changes are held in state until "Save Changes" is clicked, which sends the full content to the API.

### Security
- Admin routes are protected by NextAuth session checks
- API routes verify session before allowing writes
- File uploads validate type and size
- Edit buttons and admin UI are completely hidden from unauthenticated users

## Deployment

### Vercel (recommended)
1. Push to GitHub
2. Import project in Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

**Note:** On Vercel, the JSON file storage is read-only after deployment. For persistent editing on Vercel, you would need to switch to a database (e.g., Vercel Postgres, PlanetScale). The current file-based approach works on VPS/Docker deployments.

### VPS / Docker
Works out of the box. The `data/content.json` and `public/uploads/` directories are writable.

```bash
npm run build
npm start
```

### Using bcrypt password
For production, hash your password:

```bash
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('your-password', 10).then(h => console.log(h))"
```

Set the hash as `ADMIN_PASSWORD` in your env.

## Future Extensions

- **Database backend** — switch from JSON file to PostgreSQL/SQLite for multi-instance deployment
- **Language switch (PL/EN)** — add i18n with separate content per locale
- **Rich text editor** — replace plain text inputs with a WYSIWYG editor
- **Image optimization** — integrate with Next.js Image optimization pipeline
- **Contact form** — add a form that sends emails via an API
- **Analytics** — add Plausible or Umami for privacy-friendly analytics
- **PDF CV generation** — auto-generate CV from site content
- **Dark/light theme toggle** — add theme switching for visitors

## Tech Stack

- **Next.js 16** — React framework with App Router
- **TypeScript** — type safety
- **Tailwind CSS** — utility-first styling
- **NextAuth.js** — authentication
- **bcryptjs** — password hashing support
