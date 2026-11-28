import { AboutHero } from "@/components/about/about-hero";
import { AboutInnovationsSection } from "@/components/about/about-innovations-section";
import { AboutMethodologySection } from "@/components/about/about-methodology-section";
import { AboutMissionSection } from "@/components/about/about-mission-section";
import { AboutWhatWeAimSection } from "@/components/about/about-what-we-aim-section";
import { JsonLd } from "@/components/json-ld";
import { ORGANIZATION_ID, SITE_URL, pageMetadata } from "@/lib/site-metadata";

const aboutDescription =
  "A FloLabs company focused on innovation in AI and robotics. FloLabs Innovations Group is an incubator launching innovative projects in AI and Robotics.";

export const metadata = pageMetadata({
  title: "About Us: AI and Robotics Incubator",
  description: aboutDescription,
  path: "/about",
});

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  url: `${SITE_URL}/about`,
  name: "About FloLabs International",
  description: aboutDescription,
  about: { "@id": ORGANIZATION_ID },
  isPartOf: { "@id": `${SITE_URL}/#website` },
};

export default function AboutPage() {
  return (
    <div className="relative">
      <JsonLd data={aboutJsonLd} />
      <div
        aria-hidden
        className="projects-scene-bg pointer-events-none fixed inset-0 -z-10"
      />
      <AboutHero />
      <AboutInnovationsSection />
      <AboutWhatWeAimSection />
      <AboutMissionSection />
      <AboutMethodologySection />
    </div>
  );
}
