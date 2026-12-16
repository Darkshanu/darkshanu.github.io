import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Mail } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Background from "@/components/Background";
import {
  CONTACT_ISSUES_URL,
  GITHUB_URL,
  SITE_NAME,
  SITE_URL,
} from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Contact & Support",
  description: `Contact ${SITE_NAME} (@Darkshanu) for bug reports, tool requests, sponsorships, advertising inquiries, or policy questions.`,
  alternates: { canonical: `${SITE_URL}/contact/` },
  robots: { index: true, follow: true },
};

export default function ContactPage() {
  return (
    <>
      <Background />
      <Navbar />
      <main className="min-h-screen pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto relative z-10 space-y-8">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to {SITE_NAME}
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-blue-500/20 text-[11px] font-bold text-blue-300 uppercase tracking-wider">
            <Mail className="w-3.5 h-3.5" /> Support &amp; Sponsorships
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Contact &amp; Support
          </h1>
          <p className="text-sm text-slate-400">
            Have a tool suggestion, bug report, partnership inquiry, or AdSense/privacy question?
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
            <h2 className="text-lg font-bold text-white">Bug Reports &amp; Tool Requests</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Open a public issue directly on our GitHub repository. All free AI studios and utilities are actively maintained by @Darkshanu.
            </p>
            <a
              href={CONTACT_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors"
            >
              Open GitHub Issue <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
            <h2 className="text-lg font-bold text-white">Creator Profile &amp; Collaborations</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Connect with @Darkshanu for open-source AI agent skills, MCP integrations, sponsorships, or developer collaborations.
            </p>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass border border-white/15 hover:bg-white/10 text-white text-xs font-bold transition-colors"
            >
              Visit @Darkshanu on GitHub <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/10 text-xs text-slate-400 leading-relaxed">
          For data privacy disclosures and ad-cookie opt-out options, review our{" "}
          <Link href="/privacy-policy/" className="text-cyan-400 hover:underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms/" className="text-cyan-400 hover:underline">
            Terms of Service
          </Link>
          .
        </div>
      </main>
      <Footer />
    </>
  );
}
