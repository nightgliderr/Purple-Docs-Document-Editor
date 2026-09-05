import { internalAction } from "./_generated/server";
import { v } from "convex/values";
import { Resend as ResendAPI } from "resend";

export const sendWelcomeEmail = internalAction({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const resend = new ResendAPI(process.env.AUTH_RESEND_KEY);
    const displayName = args.name ? args.name : "there";

    await resend.emails.send({
      from: "FreeDocs <onboarding@resend.dev>",
      to: [args.email],
      subject: "Welcome to FreeDocs! 🎉",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 460px; margin: 0 auto; padding: 24px; background-color: #faf5ff; border-radius: 8px; border: 1px solid #e9d5ff;">
          <h2 style="color: #9333ea; margin-top: 0; font-size: 20px;">Welcome, ${displayName}!</h2>
          <p style="color: #4b5563; font-size: 14px; line-height: 1.5;">
            We're thrilled to have you on board. Your account is all set up, and you can now start creating and collaborating on documents.
          </p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="http://localhost:3000" style="background-color: #9333ea; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 14px;">Open Docs</a>
          </div>
          <p style="color: #6b7280; font-size: 12px; line-height: 1.4;">
            If you didn't create an account, you can safely ignore this email.
          </p>
        </div>
      `,
    });
  },
});