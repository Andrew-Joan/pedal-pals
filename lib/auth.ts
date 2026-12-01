import NextAuth, { CredentialsSignin } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";

class EmailNotVerifiedError extends CredentialsSignin {
  code = "email-not-verified";
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),

  providers: [
    Google,

    Credentials({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const email = credentials.email;
        const password = credentials.password;

        // Validate input
        if (
          typeof email !== "string" ||
          typeof password !== "string" ||
          !email.trim() ||
          !password
        ) {
          return null;
        }

        // Find user
        const user = await prisma.user.findUnique({
          where: {
            email: email.trim().toLowerCase(),
          },
        });

        // User doesn't exist or doesn't have a password
        if (!user || !user.passwordHash) {
          return null;
        }

        // Check email verification
        if (!user.emailVerified) {
          throw new EmailNotVerifiedError();
        }

        // Compare submitted password with stored hash
        const isPasswordValid = await compare(password, user.passwordHash);

        if (!isPasswordValid) {
          return null;
        }

        // Authentication successful
        return {
          id: user.id,
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  callbacks: {
    // Store additional user information inside the JWT
    async jwt({ token, user }) {
      // This runs when the user first signs in
      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: {
            id: user.id,
          },
          select: {
            role: true,
          },
        });

        token.role = dbUser?.role ?? "CUSTOMER";
      }

      return token;
    },

    // Expose selected JWT information through the session
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        session.user.role =
          typeof token.role === "string" ? token.role : "CUSTOMER";
      }

      return session;
    },
  },
});
