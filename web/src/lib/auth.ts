
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP } from "better-auth/plugins";

import { prisma } from "@/lib/prisma";
import { sendOTPEmail, sendPasswordResetEmail } from "@/lib/email";

export const auth = betterAuth({
  appName: "Panderman",

  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  // NFR-04: timeout 30 menit tanpa aktivitas. Tiap dipakai (maks. sekali per 5 menit) masa berlakunya diperpanjang.
  session: {
    expiresIn: 60 * 30,
    updateAge: 60 * 5,
  },

  emailAndPassword: {
    enabled: true,
    // OTP hanya diminta untuk verifikasi email pertama. Email yang sudah terverifikasi
    // tidak perlu OTP lagi saat login berikutnya.
    requireEmailVerification: true,
    async sendResetPassword({ user, url }) {
      await sendPasswordResetEmail(user.email, url);
    },
  },

  emailVerification: {
    sendOnSignUp: false,
    sendOnSignIn: true,
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
    },
  },

  plugins: [
    emailOTP({
      overrideDefaultEmailVerification: true,
      expiresIn: 5 * 60,
      allowedAttempts: 5,
      async sendVerificationOTP({ email, otp }) {
        await sendOTPEmail(email, otp);
      },
    }),
  ],
});
