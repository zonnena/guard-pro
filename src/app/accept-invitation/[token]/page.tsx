import { prisma } from "@/lib/db";
import { Shield, AlertCircle, Clock, CheckCircle2 } from "lucide-react";
import AcceptInvitationForm from "./AcceptInvitationForm";

export const metadata = {
  title: "Accept Invitation | GuardPro",
};

export default async function AcceptInvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: {
      company: { select: { name: true } },
      property: { select: { name: true } },
      inviter: { select: { name: true } },
    },
  });

  // Invalid token
  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
        <div className="w-full max-w-md text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-600 shadow-lg shadow-red-600/30 mb-4">
            <AlertCircle className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Invalid Invitation
          </h1>
          <p className="text-slate-400 mb-6">
            This invitation link is invalid or does not exist. Please check with
            your administrator for a new invitation.
          </p>
          <a
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium text-sm hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  // Already accepted
  if (invitation.status === "ACCEPTED") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
        <div className="w-full max-w-md text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-green-600 shadow-lg shadow-green-600/30 mb-4">
            <CheckCircle2 className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Already Accepted
          </h1>
          <p className="text-slate-400 mb-6">
            This invitation has already been accepted. You can sign in with your
            credentials.
          </p>
          <a
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium text-sm hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  // Expired or revoked
  if (
    invitation.status === "REVOKED" ||
    invitation.status === "EXPIRED" ||
    invitation.expiresAt < new Date()
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
        <div className="w-full max-w-md text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-yellow-600 shadow-lg shadow-yellow-600/30 mb-4">
            <Clock className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Invitation {invitation.status === "REVOKED" ? "Revoked" : "Expired"}
          </h1>
          <p className="text-slate-400 mb-6">
            This invitation is no longer valid. Please contact your
            administrator for a new invitation.
          </p>
          <a
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium text-sm hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  // Valid pending invitation — show the accept form
  const roleLabel = invitation.role.replace(/_/g, " ");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30 mb-4">
            <Shield className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            GuardPro
          </h1>
          <p className="text-slate-400 mt-1">
            Security patrol management system
          </p>
        </div>

        {/* Invitation Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-800">
              Accept Your Invitation
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              You have been invited to join as{" "}
              <span className="font-medium text-blue-600">{roleLabel}</span>
              {invitation.company?.name && (
                <>
                  {" "}
                  at{" "}
                  <span className="font-medium text-slate-700">
                    {invitation.company.name}
                  </span>
                </>
              )}
              {invitation.property?.name && (
                <>
                  {" "}
                  &mdash;{" "}
                  <span className="font-medium text-slate-700">
                    {invitation.property.name}
                  </span>
                </>
              )}
              .
            </p>
          </div>

          {/* Invitation details */}
          <div className="mb-6 p-3 rounded-lg bg-blue-50 border border-blue-200">
            <div className="flex items-center gap-2 text-sm text-blue-700">
              <span className="font-medium">Email:</span>
              <span>{invitation.email}</span>
            </div>
            {invitation.inviter?.name && (
              <div className="flex items-center gap-2 text-sm text-blue-700 mt-1">
                <span className="font-medium">Invited by:</span>
                <span>{invitation.inviter.name}</span>
              </div>
            )}
          </div>

          <AcceptInvitationForm token={token} email={invitation.email} />
        </div>

        {/* Footer Link */}
        <div className="mt-6 text-center">
          <a
            href="/login"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Already have an account? Sign in
          </a>
        </div>
      </div>
    </div>
  );
}
