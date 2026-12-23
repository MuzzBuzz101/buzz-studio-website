"use client";

import { useState } from "react";
import { ArrowUpRight, Mail, MessageCircle, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { InstagramIcon, LinkedInIcon } from "@/components/ui/brand-icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { inquiryTypes, siteConfig } from "@/data/site";

const quickLinks: {
  label: string;
  detail?: string;
  href: string;
  icon: React.ElementType;
}[] = [
  { label: "Email", href: `mailto:${siteConfig.email}`, icon: Mail },
  {
    label: "WhatsApp",
    detail: siteConfig.phone,
    href: siteConfig.whatsapp,
    icon: MessageCircle,
  },
  {
    label: "WhatsApp",
    detail: siteConfig.phone2,
    href: siteConfig.whatsapp2,
    icon: MessageCircle,
  },
  { label: "Text", detail: siteConfig.phone, href: siteConfig.sms, icon: Smartphone },
  { label: "Text", detail: siteConfig.phone2, href: siteConfig.sms2, icon: Smartphone },
  { label: "Instagram", href: siteConfig.socials[0].href, icon: InstagramIcon },
  { label: "LinkedIn", href: siteConfig.socials[1].href, icon: LinkedInIcon },
];

const lengthUnits = [
  { value: "seconds", label: "Seconds" },
  { value: "minutes", label: "Minutes" },
  { value: "hours", label: "Hours" },
];

export function ContactSection() {
  const [lengthUnit, setLengthUnit] = useState("minutes");
  const [projectType, setProjectType] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const durationRaw = form.get("duration");
    const duration =
      durationRaw != null && String(durationRaw).trim()
        ? `${String(durationRaw).trim()} ${lengthUnit}`
        : undefined;
    const message = String(form.get("message") || "").trim();

    setStatus("submitting");
    setErrorMessage(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          projectType,
          inquiryType: projectType,
          duration,
          videoLength: duration,
          message,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not send inquiry.");
      }

      setStatus("success");
      formEl.reset();
      setProjectType(undefined);
      setLengthUnit("minutes");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Could not send inquiry. Please try again or email us directly."
      );
      // Do not auto-open mailto — orders must land in /admin when the API works.
    }
  };

  return (
    <section id="contact" className="relative border-t border-white/10 py-28 md:py-40">
      <div className="container">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
          <Reveal>
            <p className="text-xs uppercase tracking-widest2 text-obsidian-400">
              Inquiries &amp; Bookings
            </p>
            <h2 className="mt-6 font-display text-fluid-xl leading-[1.05] text-white">
              Let&rsquo;s make
              <br />
              something <span className="text-gradient-silver italic">unforgettable.</span>
            </h2>
            <p className="mt-8 max-w-md text-obsidian-300">
              Currently booking commercial retainers, music video, and photography projects for{" "}
              {new Date().getFullYear() + 1}. Working with clients worldwide.
            </p>

            <div className="mt-12 flex flex-col gap-3">
              {quickLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  data-cursor="hover"
                  className="group flex items-center justify-between border-b border-white/10 py-4 text-obsidian-200 transition-colors duration-300 hover:border-white/30 hover:text-white"
                >
                  <span className="flex items-center gap-3">
                    <link.icon className="h-4 w-4" />
                    {link.label}
                    {link.detail ? (
                      <span className="text-sm tabular-nums text-obsidian-400">
                        {link.detail}
                      </span>
                    ) : null}
                  </span>
                  <ArrowUpRight className="h-4 w-4 -translate-y-0.5 translate-x-0 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={100}>
            {status === "success" ? (
              <div className="glass rounded-2xl p-6 md:p-10">
                <p className="text-xs uppercase tracking-widest2 text-obsidian-400">
                  Inquiry received
                </p>
                <h3 className="mt-4 font-display text-3xl text-white">
                  Thank you — we&rsquo;ll be in touch.
                </h3>
                <p className="mt-4 max-w-md text-sm text-obsidian-300">
                  Your project details were sent to the studio. For anything urgent, reach out
                  via WhatsApp or email.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-8"
                  onClick={() => setStatus("idle")}
                >
                  Send another inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 md:p-10">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="flex flex-col gap-2 sm:col-span-1">
                    <label htmlFor="name" className="text-xs uppercase tracking-widest2 text-obsidian-400">
                      Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      required
                      placeholder="Your full name"
                      className="h-14 rounded-lg border border-white/15 bg-white/[0.02] px-4 text-sm text-white placeholder:text-obsidian-500 focus:outline-none focus:ring-1 focus:ring-white/40"
                    />
                  </div>
                  <div className="flex flex-col gap-2 sm:col-span-1">
                    <label htmlFor="email" className="text-xs uppercase tracking-widest2 text-obsidian-400">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="you@company.com"
                      className="h-14 rounded-lg border border-white/15 bg-white/[0.02] px-4 text-sm text-white placeholder:text-obsidian-500 focus:outline-none focus:ring-1 focus:ring-white/40"
                    />
                  </div>
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <label className="text-xs uppercase tracking-widest2 text-obsidian-400">
                      Project Type
                    </label>
                    <Select value={projectType} onValueChange={setProjectType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a project type" />
                      </SelectTrigger>
                      <SelectContent>
                        {inquiryTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <label htmlFor="duration" className="text-xs uppercase tracking-widest2 text-obsidian-400">
                      Estimated Video Length
                    </label>
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(8.5rem,0.6fr)] gap-3">
                      <input
                        id="duration"
                        name="duration"
                        type="number"
                        min={0.1}
                        step="any"
                        inputMode="decimal"
                        placeholder={lengthUnit === "seconds" ? "e.g. 30" : "e.g. 3"}
                        className="h-14 min-w-0 rounded-lg border border-white/15 bg-white/[0.02] px-4 text-sm text-white placeholder:text-obsidian-500 focus:outline-none focus:ring-1 focus:ring-white/40"
                      />
                      <Select value={lengthUnit} onValueChange={setLengthUnit}>
                        <SelectTrigger aria-label="Unit for the video length">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {lengthUnits.map((unit) => (
                            <SelectItem key={unit.value} value={unit.value}>
                              {unit.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <label htmlFor="message" className="text-xs uppercase tracking-widest2 text-obsidian-400">
                      Project Details
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={4}
                      placeholder="Tell us about your timeline, deliverables, and vision."
                      className="resize-none rounded-lg border border-white/15 bg-white/[0.02] px-4 py-3 text-sm text-white placeholder:text-obsidian-500 focus:outline-none focus:ring-1 focus:ring-white/40"
                    />
                  </div>
                </div>

                {status === "error" && errorMessage ? (
                  <p className="mt-4 text-sm text-red-300" role="alert">
                    {errorMessage}{" "}
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="underline underline-offset-2 hover:text-white"
                    >
                      Email us instead
                    </a>
                    .
                  </p>
                ) : null}

                <Button
                  type="submit"
                  size="lg"
                  className="mt-8 w-full sm:w-auto"
                  disabled={status === "submitting"}
                >
                  {status === "submitting" ? "Sending…" : "Send Inquiry"}
                </Button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
