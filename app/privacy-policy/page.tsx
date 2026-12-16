import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Background from "@/components/Background";
import { CONTACT_ISSUES_URL, SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy, Cookie Disclosure, Google AdSense notice, and browser-sandbox data handling practices for ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
  robots: { index: true, follow: true },
};

export default function PrivacyPolicyPage() {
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-emerald-500/20 text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Privacy &amp; Compliance
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-400">
            Last updated: December 16, 2026 · Website: {SITE_URL}
          </p>
        </div>

        <article className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6 text-sm text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">1. Overview</h2>
            <p>
              {SITE_NAME} (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) provides free browser-based developer utilities, motion tools, AI video creation, AI image generation, and text assistants at{" "}
              <span className="text-cyan-300">{SITE_URL}</span>. Your privacy is important to us, and we design our tools to require zero account registration or login.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">2. Client-Side Sandboxes &amp; AI Inference Requests</h2>
            <p>
              Core utilities such as JSON formatting, Base64/URL/HTML encoding, hashing, password/UUID generation, word counting, PDF processing, and image compression execute strictly locally inside your browser with zero file uploads to our servers.
            </p>
            <p>
              When you explicitly trigger an interactive AI tool (such as DeepSeek R1 &amp; Qwen Coder, AI Chat Assistant, AI Hinglish Writer, AI Image Studio, or neural storyboard generation), your submitted prompt is transmitted directly over HTTPS to public third-party inference providers so a response or image can be returned to your browser. Please do not submit confidential passwords, private keys, or sensitive personal data into AI prompt boxes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">3. Local Storage &amp; Essential Browser Data</h2>
            <p>
              We use browser <code className="px-1.5 py-0.5 rounded bg-white/10 text-xs">localStorage</code> solely on your device to remember your favorite tools, recently opened tools, and display theme preferences. You can clear this data at any time through your browser settings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">4. Advertising Partners &amp; Google AdSense Cookies</h2>
            <p>
              To keep all tools 100% free without logins or paywalls, {SITE_NAME} may partner with third-party advertising networks including Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites on the internet.
            </p>
            <p>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to our site and/or other sites on the Internet. Users may opt out of personalized advertising by visiting{" "}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
              >
                Google Ads Settings
              </a>
              , or by visiting{" "}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
              >
                aboutads.info
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">5. Third-Party Links &amp; External Platforms</h2>
            <p>
              Our website links to external GitHub repositories, open-source documentation, and third-party AI platforms. We are not responsible for the privacy practices or content of external websites.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">6. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy or data practices, please reach out via our{" "}
              <Link href="/contact/" className="text-cyan-400 hover:underline">
                Contact page
              </Link>{" "}
              or open a public inquiry at{" "}
              <a
                href={CONTACT_ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
              >
                GitHub Issues
              </a>
              .
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
