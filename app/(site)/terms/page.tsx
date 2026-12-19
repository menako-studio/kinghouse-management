import { Metadata } from "next"
import { LegalPage } from "@/components/content/legal-page"
import { SITE_CONFIG, DEFAULT_OG_IMAGES } from "@/lib/constants"

export const metadata: Metadata = {
  title: {
    absolute: "Terms & Conditions | Kinghouse Management",
  },
  description:
    "Official Terms and Conditions governing guest reservations, property asset management, and concierge services provided by Kinghouse Management.",
  alternates: { canonical: `${SITE_CONFIG.baseUrl}/terms` },
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title: "Terms & Conditions | Kinghouse Management",
    description:
      "Official Terms and Conditions governing guest reservations, property asset management, and concierge services provided by Kinghouse Management.",
    url: `${SITE_CONFIG.baseUrl}/terms`,
    type: "website",
  },
}

const SECTIONS = [
  {
    title: "Acceptance of terms and scope of services",
    body: (
      <>
        <p>
          These Terms and Conditions (&ldquo;Terms&rdquo;) constitute a legally binding agreement between you (&ldquo;Guest&rdquo;, &ldquo;Owner&rdquo;, or &ldquo;User&rdquo;) and <strong>PT Kreasi Usman Gosse</strong> operating as <strong>Kinghouse Hospitality & Property Management</strong> (&ldquo;Kinghouse&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;). By accessing our website, booking a stay, reserving an event venue, or entering into an asset management agreement, you expressly agree to abide by these Terms.
        </p>
      </>
    ),
  },
  {
    title: "Guest reservations and payment policies",
    body: (
      <>
        <ul>
          <li>
            <strong>Booking Confirmation:</strong> Reservations made directly through Kinghouse require full payment or an agreed deposit before confirmation vouchers and smart keypad access codes are issued.
          </li>
          <li>
            <strong>Third-Party Portals (Airbnb, Booking.com):</strong> Bookings made through external online travel agencies remain subject to their respective terms alongside Kinghouse house rules.
          </li>
          <li>
            <strong>Check-in and Check-out:</strong> Check-in commences at 14:00 (2:00 PM) Western Indonesia Time (WIB) and check-out is strictly at 12:00 PM (noon). Early arrivals or late departures are subject to availability and supplementary fees.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "House rules, maximum capacity and security deposits",
    body: (
      <>
        <p>
          To preserve residential tranquility and comply with local regulations (RT/RW) across Jakarta Selatan, Tangerang, Jakarta Barat, and Bekasi:
        </p>
        <ul>
          <li>
            <strong>Quiet Hours:</strong> Quiet hours are observed between 22:00 (10:00 PM) and 07:00 (7:00 AM). Amplified music, excessive outdoor noise, and unauthorized commercial filming are prohibited without prior written permit.
          </li>
          <li>
            <strong>Maximum Occupancy:</strong> The number of occupants must not exceed the stated capacity in your booking voucher. Unregistered overnight visitors are strictly disallowed.
          </li>
          <li>
            <strong>Security Deposit & Damage:</strong> A refundable security deposit may be required upon check-in. The guest assumes financial responsibility for any damage, loss of keys, or required specialized restorative cleaning caused during their tenure.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Cancellation, alterations and refunds",
    body: (
      <>
        <p>
          Direct booking cancellations initiated 14 days or more prior to the scheduled check-in date qualify for a 100% refund (less transaction processing fees). Cancellations between 7 and 13 days prior qualify for a 50% refund. Cancellations made fewer than 7 days prior to check-in, as well as no-shows, are non-refundable.
        </p>
      </>
    ),
  },
  {
    title: "Property owner asset management provisions",
    body: (
      <>
        <p>
          For property owners entrusting estates or apartments to Kinghouse:
        </p>
        <ul>
          <li>
            <strong>Management Commission:</strong> Kinghouse deducts an agreed management commission (for Full Management: 23% for apartments, 15–18% for villas and homes with 6+ bedrooms) from gross booking revenue, as defined in the bespoke Asset Management Schedule.
          </li>
          <li>
            <strong>Monthly Statements & Disbursements:</strong> Revenue statements and disbursements are issued on or before the 5th of every calendar month following audited ledger reconciliation.
          </li>
          <li>
            <strong>Property Maintenance:</strong> Regular routine maintenance below pre-approved thresholds is executed promptly to safeguard guest satisfaction and protect long-term asset value.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Limitation of liability and force majeure",
    body: (
      <>
        <p>
          Kinghouse Hospitality Management shall not be held liable for personal injury, theft, loss of personal effects, or disruptions caused by events beyond reasonable control (including acts of nature, municipal utility interruptions, government restrictions, or force majeure). Guests are encouraged to maintain comprehensive travel and personal property insurance.
        </p>
      </>
    ),
  },
  {
    title: "Governing law and dispute resolution",
    body: (
      <>
        <p>
          These Terms shall be interpreted, construed, and enforced in accordance with the laws of the Republic of Indonesia. Any disputes arising from or in connection with these Terms shall first be attempted to be resolved amicably, failing which they shall be submitted to the exclusive jurisdiction of the District Court of South Jakarta (Pengadilan Negeri Jakarta Selatan).
        </p>
      </>
    ),
  },
  {
    title: "Contact and legal notices",
    body: (
      <>
        <p>If you have questions regarding these Terms &amp; Conditions or require formal legal correspondence, please contact:</p>
        <address>
          PT Kreasi Usman Gosse / Kinghouse Management<br />
          Legal &amp; Compliance Department<br />
          Email: info@kinghousemanagement.com<br />
          WhatsApp Hotline: +62 821 2393 3218<br />
          Address: 18 Office Park Building 21th Floor Unit C. Jl. TB Simatupang Kav. 18, Jakarta Selatan, 12520, Indonesia
        </address>
      </>
    ),
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and conditions"
      updated="1 September 2026"
      sections={SECTIONS}
      otherHref="/privacy"
      otherLabel="Privacy policy"
    />
  )
}
