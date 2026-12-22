import { Hero } from "@/components/sections/hero";
import { SelectedWorks } from "@/components/sections/selected-works";
import { MotionStillsSection } from "@/components/sections/motion-stills-section";
import { PipelineSection } from "@/components/sections/pipeline-section";
import { AboutSection } from "@/components/sections/about-section";
import { ProposalProcess } from "@/components/sections/proposal-process";
import { RetainerSection } from "@/components/sections/retainer-section";
import { ClientsTicker } from "@/components/sections/clients-ticker";
import { ContactSection } from "@/components/sections/contact-section";
import { getFeaturedProjects, projects } from "@/data/projects";
import type { Metadata } from "next";
import { heroPoster, heroVideo, siteConfig } from "@/data/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Tells Google what the business is, where it is and how to reach it. */
const businessData = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: siteConfig.fullName,
  description: siteConfig.description,
  url: siteConfig.url,
  image: `${siteConfig.url}/images/og.jpg`,
  email: siteConfig.email,
  telephone: siteConfig.phoneE164,
  founder: { "@type": "Person", name: siteConfig.ownerName },
  address: { "@type": "PostalAddress", addressLocality: "Lefke", addressCountry: "CY" },
  areaServed: "Cyprus",
  sameAs: siteConfig.socials.map((social) => social.href),
};

export default function Home() {
  const featuredProjects = getFeaturedProjects().slice(0, 6);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businessData) }}
      />
      <Hero videoSrc={heroVideo} poster={heroPoster} />
      <SelectedWorks projects={featuredProjects} />
      <MotionStillsSection projects={projects} />
      <PipelineSection />
      <AboutSection />
      <ProposalProcess />
      <RetainerSection />
      <ClientsTicker />
      <ContactSection />
    </>
  );
}
