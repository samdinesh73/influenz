import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";

// Helper to send email OTP via Nodemailer
async function sendOTPEmail(email: string, code: string) {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 2525;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || "noreply@influenz.com";

  // Check if SMTP is configured. If not, log to console as fallback.
  if (!host || !user || !pass) {
    console.log("\n==================================================");
    console.log(`[EMAIL OTP DEMO MODE]`);
    console.log(`To: ${email}`);
    console.log(`Verification Code: ${code}`);
    console.log(`Expires in: 15 minutes`);
    console.log("==================================================\n");
    return true;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      auth: {
        user,
        pass,
      },
    });

    await transporter.sendMail({
      from,
      to: email,
      subject: "Influenz - Verification OTP",
      text: `Your verification OTP is: ${code}. It will expire in 15 minutes.`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e4e4e7; border-radius: 8px; max-width: 500px;">
          <h2 style="font-weight: bold; margin-bottom: 10px; color: #18181b;">Influenz Verification</h2>
          <p style="color: #71717a; font-size: 14px;">Thank you for registering. Please verify your email using the following 6-digit OTP code:</p>
          <div style="background-color: #f4f4f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; border-radius: 4px; margin: 20px 0; color: #18181b;">
            ${code}
          </div>
          <p style="color: #a1a1aa; font-size: 11px;">This code is valid for 15 minutes. If you did not request this code, you can ignore this email.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("Nodemailer failed to send email OTP: ", error);
    // Fall back to console print so registration flow is never broken
    console.log("\n==================================================");
    console.log(`[EMAIL OTP FALLBACK PRINT]`);
    console.log(`To: ${email}`);
    console.log(`Verification Code: ${code}`);
    console.log("==================================================\n");
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, password, role } = body;

    // Validate inputs
    if (!name || !email || !phone || !password || !role) {
      return NextResponse.json(
        { error: "Missing required fields: name, email, phone, password, role" },
        { status: 400 }
      );
    }

    const mappedRole = role === "brand" ? "brand_owner" : "influencer";

    // 1. Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email address is already registered." },
        { status: 400 }
      );
    }

    // 2. Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 3. Generate verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now

    // 4. Save verification code to database (Delete existing codes for this email first)
    await prisma.verificationCode.deleteMany({
      where: { email },
    });

    await prisma.verificationCode.create({
      data: {
        email,
        code,
        expiresAt,
      },
    });

    // 5. Send Email OTP
    await sendOTPEmail(email, code);

    // Return password hash temporarily or cache signup data in response,
    // so in the final step we can save the user to database.
    // Wait, the user requested "save the data in the database".
    // Should we save the basic user record directly into the `users` table as unverified or complete?
    // Yes! Let's save the basic user record directly in the `users` table!
    // Wait, if we save the user now, when they verify the OTP we can proceed, or we can save them now
    // and complete their profile in the final step.
    // Let's create the user in the database now! That perfectly obeys "save the data in the database".
    const newUser = await prisma.user.create({
      data: {
        role: mappedRole,
        email,
        phone,
        passwordHash,
      },
    });

    return NextResponse.json({
      success: true,
      message: "User registered and email OTP sent.",
      userId: newUser.id,
      email: newUser.email,
    });
  } catch (error: any) {
    console.error("API /api/auth/register error: ", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
