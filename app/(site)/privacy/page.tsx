import { Metadata } from "next"
import { LegalPage } from "@/components/content/legal-page"
import { SITE_CONFIG, DEFAULT_OG_IMAGES } from "@/lib/constants"

export const metadata: Metadata = {
  title: {
    absolute: "Privacy Policy | Kinghouse Management Indonesia",
  },
  description:
    "Learn how Kinghouse Management collects, utilizes, and protects guest, property owner, and visitor personal data under Indonesian UU PDP.",
  alternates: { canonical: `${SITE_CONFIG.baseUrl}/privacy` },
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title: "Privacy Policy | Kinghouse Management Indonesia",
    description:
      "Learn how Kinghouse Management collects, utilizes, and protects guest and property owner personal data.",
    url: `${SITE_CONFIG.baseUrl}/privacy`,
    type: "website",
  },
}

const SECTIONS = [
  {
    title: "Overview and commitment to privacy",
    body: (
      <>
        <p>
          <strong>PT Kreasi Usman Gosse</strong> doing business as <strong>Kinghouse Management</strong> (&ldquo;Kinghouse&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is dedicated to protecting your personal data. This Privacy Policy details how we collect, process, store, and safeguard information obtained through <strong>kinghousemanagement.com</strong>, our direct reservation channels, WhatsApp concierge, and property management onboarding, in strict compliance with Indonesian Law No. 27 of 2022 on Personal Data Protection (UU PDP).
        </p>
      </>
    ),
  },
  {
    title: "Information we collect",
    body: (
      <>
        <p>Depending on whether you are a guest, property owner, or web visitor, we may collect:</p>
        <ul>
          <li>
            <strong>Guest Data:</strong> Full name, email address, telephone/WhatsApp number, national identity card (KTP) or passport for check-in verification, arrival times, and special concierge requests.
          </li>
          <li>
            <strong>Property Owner Data:</strong> Proof of property ownership, bank account details for revenue disbursements, utility accounts, and property inventory specifications.
          </li>
          <li>
            <strong>Technical &amp; Analytics Data:</strong> IP address, device type, browser metadata, approximate geographic location, and navigational interactions collected via privacy-conscious analytics (Google Analytics 4).
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Purpose of data processing",
    body: (
      <>
        <p>Your personal data is strictly utilized for legitimate hospitality and business purposes:</p>
        <ul>
          <li>To confirm reservations, generate smart-keypad access PINs, and provide 24/7 on-stay concierge assistance.</li>
          <li>To execute owner revenue disbursements, calculate net yield splits, and issue transparent monthly statements.</li>
          <li>To ensure community safety, verify guest identity, and comply with local Indonesian residential neighborhood reporting (RT/RW) where mandated by law.</li>
          <li>To improve site performance, analyze booking demand across Jabodetabek, and deliver tailored promotional offers (with opt-out options).</li>
        </ul>
      </>
    ),
  },
  {
    title: "Data sharing and third-party disclosures",
    body: (
      <>
        <p>We do not sell, rent, or trade your personal data. Data is shared solely with trusted parties under strict confidentiality agreements:</p>
        <ul>
          <li>
            <strong>Operational Partners:</strong> On-site property managers, vetted housekeeping supervisors, and emergency maintenance technicians strictly on a need-to-know basis.
          </li>
          <li>
            <strong>OTA Platforms:</strong> Airbnb, Booking.com, or VRBO for automated calendar availability synchronization.
          </li>
          <li>
            <strong>Financial Institutions:</strong> Licensed payment gateways and Indonesian banks to securely process transactions and payouts.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Security measures and data retention",
    body: (
      <>
        <p>
          We implement industry-standard administrative, physical, and technical safeguards — including HTTPS SSL/TLS encryption, restricted access controls, and encrypted database storage — to protect against unauthorized access, loss, or alteration. We retain personal data only as long as necessary to fulfill the reservation, accounting, and legal requirements.
        </p>
      </>
    ),
  },
  {
    title: "Your rights under UU PDP",
    body: (
      <>
        <p>Under Indonesian law, you maintain the right to:</p>
        <ul>
          <li>Request access to the personal data we hold about you.</li>
          <li>Request rectification of incomplete, inaccurate, or outdated information.</li>
          <li>Request the deletion or destruction of your personal data when no longer legally required.</li>
          <li>Withdraw consent for marketing communications at any time.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Cookies and tracking technologies",
    body: (
      <>
        <p>
          Our platform utilizes essential cookies to remember currency preferences (IDR, USD, EUR, etc.), language settings, and anonymous telemetry. You may disable cookies in your web browser settings; however, certain interactive booking features may be impaired.
        </p>
      </>
    ),
  },
  {
    title: "Contact our Data Protection Officer (DPO)",
    body: (
      <>
        <p>To exercise your privacy rights or submit questions regarding data handling, please contact:</p>
        <address>
          Kinghouse Data Privacy Desk<br />
          PT Kreasi Usman Gosse<br />
          Email: info@kinghousemanagement.com<br />
          Phone / WhatsApp: +62 821 2393 3218<br />
          Address: 18 Office Park Building 21th Floor Unit C. Jl. TB Simatupang Kav. 18, Jakarta Selatan, 12520, Indonesia
        </address>
      </>
    ),
  },
]

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="1 September 2026"
      sections={SECTIONS}
      otherHref="/terms"
      otherLabel="Terms and conditions"
    />
  )
}
