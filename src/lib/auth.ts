import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Admin Login",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const adminUsername = process.env.ADMIN_USERNAME || "admin";
        const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        if (credentials.username !== adminUsername) {
          return null;
        }

        // Support both plain-text and bcrypt-hashed passwords
        let passwordValid = false;
        if (adminPassword.startsWith("$2a$") || adminPassword.startsWith("$2b$")) {
          passwordValid = await bcrypt.compare(credentials.password, adminPassword);
        } else {
          passwordValid = credentials.password === adminPassword;
        }

        if (!passwordValid) {
          return null;
        }

        return {
          id: "1",
          name: "Admin",
          email: "admin@portfolio.local",
        };
      },
    }),
  ],
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = "admin";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as Record<string, unknown>).role = token.role;
      }
      return session;
    },
  },
};
