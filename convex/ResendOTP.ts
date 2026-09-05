import Resend from "@auth/core/providers/resend";
import { Resend as ResendAPI } from "resend";
import { RandomReader, generateRandomString } from "@oslojs/crypto/random";
 
export const ResendOTP = Resend({
  id: "resend-otp",
  apiKey: process.env.AUTH_RESEND_KEY,
  async generateVerificationToken() {
    const random: RandomReader = {
      read(bytes) {
        crypto.getRandomValues(bytes);
      },
    };
 
    const alphabet = "0123456789";
    const length = 8;
    return generateRandomString(random, alphabet, length);
  },
  async sendVerificationRequest({ identifier: email, provider, token }) {
    const resend = new ResendAPI(provider.apiKey);
    const { error } = await resend.emails.send({
      from: "FreeDocs <onboarding@resend.dev>",
      to: [email],
      subject: `FreeDocs Verficication Code`,
      text: `Your verficication code is: ${token}. This code will expire shortly. `,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 460px; margin: 0 auto; padding: 24px; background-color: #faf5ff; border-radius: 8px; border: 1px solid #e9d5ff;">
          <h2 style="color: #9333ea; margin-top: 0; font-size: 20px;">Welcome to Docs</h2>
          <p style="color: #4b5563; font-size: 14px; line-height: 1.5;">
            Please use the verification code below to sign in to your account:
          </p>
          <div style="background-color: #ffffff; border: 1px solid #d8b4fe; border-radius: 6px; padding: 16px; text-align: center; margin: 20px 0;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #7e22ce;">${token}</span>
          </div>
          <p style="color: #6b7280; font-size: 12px; line-height: 1.4;">
            If you didn't request this code, you can safely ignore this email.
          </p>
        </div>
      `,
    });
 
    if (error) {
      throw new Error("Failed to send verification email");
    }
  },
});