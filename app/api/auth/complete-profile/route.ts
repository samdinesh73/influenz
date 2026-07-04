import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, role, profileData } = body;

    if (!email || !role || !profileData) {
      return NextResponse.json(
        { error: "Missing parameters: email, role, and profileData are required." },
        { status: 400 }
      );
    }

    // 1. Find user in database
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User record not found." },
        { status: 404 }
      );
    }

    const mappedRole = role === "brand" ? "brand_owner" : "influencer";

    // 2. Insert profile details depending on role
    if (mappedRole === "influencer") {
      const {
        username,
        bio,
        country,
        state,
        district,
        city,
        categories,
        languages,
        followers,
        averageReach,
        engagementRate,
        contentType,
        instagramUsername,
        youtubeChannelUrl,
        pricePost,
        priceReel,
        priceStory,
        availabilityCalendar,
        gender,
        age,
        portfolio,
      } = profileData;

      if (!username) {
        return NextResponse.json({ error: "Username is required for creators." }, { status: 400 });
      }

      // Check if username is already taken
      const existingUsername = await prisma.influencer.findUnique({
        where: { username },
      });
      if (existingUsername) {
        return NextResponse.json({ error: "Username @"+username+" is already taken." }, { status: 400 });
      }

      await prisma.influencer.create({
        data: {
          userId: user.id,
          username,
          bio: bio || "",
          country: country || "India",
          state: state || "",
          district: district || "",
          city: city || "",
          categories: categories || [],
          languages: languages || [],
          followers: followers ? Number(followers) : 0,
          averageReach: averageReach ? Number(averageReach) : 0,
          engagementRate: engagementRate ? Number(engagementRate) : 0.00,
          contentType: contentType || [],
          instagramUsername: instagramUsername || "",
          youtubeChannelUrl: youtubeChannelUrl || "",
          pricePost: pricePost ? Number(pricePost) : 0.00,
          priceReel: priceReel ? Number(priceReel) : 0.00,
          priceStory: priceStory ? Number(priceStory) : 0.00,
          availabilityCalendar: availabilityCalendar || {},
          gender: gender || "",
          age: age ? Number(age) : null,
          portfolio: portfolio || {},
        },
      });
    } else {
      // brand_owner
      const {
        companyName,
        logo,
        gst,
        website,
        industry,
        country,
        state,
        district,
        city,
        description,
        marketingBudget,
        preferredCategories,
        targetAudience,
        verificationDocuments,
      } = profileData;

      if (!companyName || !gst || !industry) {
        return NextResponse.json(
          { error: "Company name, GST registration, and industry classification are required for brands." },
          { status: 400 }
        );
      }

      await prisma.brand.create({
        data: {
          userId: user.id,
          companyName,
          logo: logo || "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=100",
          gst,
          website: website || "",
          industry,
          country: country || "India",
          state: state || "",
          district: district || "",
          city: city || "",
          description: description || "",
          marketingBudget: marketingBudget ? Number(marketingBudget) : 0.00,
          preferredCategories: preferredCategories || [],
          targetAudience: targetAudience || "",
          verificationDocuments: verificationDocuments || {},
        },
      });
    }

    // 3. Generate secure JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "super-secret-influenz-key-2026",
      { expiresIn: "7d" }
    );

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: mappedRole === "brand_owner" ? profileData.companyName : (profileData.username || user.email),
      },
    });
  } catch (error: any) {
    console.error("API /api/auth/complete-profile error: ", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
