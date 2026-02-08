import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getTenantFilter } from "@/lib/tenant";
import { invitationEmailTemplate } from "@/lib/email/templates";
import nodemailer from "nodemailer";
import crypto from "crypto";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const role = (session.user as unknown as { role: string }).role;
    if (!["ADMIN", "SUPERVISOR"].includes(role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const tenantFilter = getTenantFilter(session);
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const invitations = await prisma.invitation.findMany({
      where: {
        ...tenantFilter,
        ...(status ? { status: status as "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED" } : {}),
      },
      include: {
        company: { select: { id: true, name: true } },
        property: { select: { id: true, name: true } },
        inviter: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(invitations);
  } catch (error) {
    console.error("Failed to fetch invitations:", error);
    return NextResponse.json(
      { error: "Failed to fetch invitations" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as unknown as {
      id: string;
      name: string;
      role: string;
      companyId: string | null;
    };

    if (!["ADMIN", "SUPERVISOR"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { email, role, companyId, propertyId } = body;

    if (!email || !role) {
      return NextResponse.json(
        { error: "Email and role are required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email) || email.length > 255) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate role
    const validRoles = ["GUARD", "PROPERTY_ADMIN", "SUPERVISOR"];
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { error: `Invalid role. Must be one of: ${validRoles.join(", ")}` },
        { status: 400 }
      );
    }

    // Check if user with this email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 }
      );
    }

    // Check for existing pending invitation for this email
    const existingInvitation = await prisma.invitation.findFirst({
      where: {
        email,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
    });
    if (existingInvitation) {
      return NextResponse.json(
        { error: "A pending invitation already exists for this email" },
        { status: 409 }
      );
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    // Look up company and property names for the email
    let companyName: string | undefined;
    let propertyName: string | undefined;

    if (companyId) {
      const company = await prisma.company.findUnique({
        where: { id: companyId },
        select: { name: true },
      });
      companyName = company?.name ?? undefined;
    }

    if (propertyId) {
      const property = await prisma.property.findUnique({
        where: { id: propertyId },
        select: { name: true },
      });
      propertyName = property?.name ?? undefined;
    }

    // Create invitation record
    const invitation = await prisma.invitation.create({
      data: {
        email,
        role: role as "GUARD" | "PROPERTY_ADMIN" | "SUPERVISOR",
        token,
        expiresAt,
        inviter: { connect: { id: user.id } },
        ...(companyId ? { company: { connect: { id: companyId } } } : {}),
        ...(propertyId ? { property: { connect: { id: propertyId } } } : {}),
      },
      include: {
        company: { select: { id: true, name: true } },
        property: { select: { id: true, name: true } },
        inviter: { select: { id: true, name: true, email: true } },
      },
    });

    // Send invitation email
    const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const acceptUrl = `${baseUrl}/accept-invitation/${token}`;

    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || "587"),
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const html = invitationEmailTemplate({
        recipientEmail: email,
        inviterName: user.name || "An administrator",
        role,
        companyName,
        propertyName,
        acceptUrl,
        expiresAt: expiresAt.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || "noreply@guardpro.com",
        to: email,
        subject: `You're invited to join GuardPro as ${role.replace(/_/g, " ")}`,
        html,
      });
    } catch (emailError) {
      console.error("Failed to send invitation email:", emailError);
      // Invitation is created even if email fails — admin can resend or share the link
    }

    return NextResponse.json(invitation, { status: 201 });
  } catch (error) {
    console.error("Failed to create invitation:", error);
    return NextResponse.json(
      { error: "Failed to create invitation" },
      { status: 500 }
    );
  }
}
