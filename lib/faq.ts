// FAQ content shared by /faq, /id/faq and their FAQPage structured data.
import { HelpCircle, ShieldCheck, Home, Key } from "lucide-react"

export interface FaqItem {
  question: string
  answer: string
}

export interface FaqCategory {
  id: string
  title: string
  icon: typeof HelpCircle
  items: FaqItem[]
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "guests",
    title: "Guest stays and booking",
    icon: Key,
    items: [
      {
        question: "How do check-in and check-out work at Kinghouse properties?",
        answer:
          "Standard check-in is at 14:00 and check-out is at 12:00 noon. Kinghouse properties use a smart keypad for self check-in or a dedicated butler meet-and-greet. 24 hours before you arrive you receive the access codes and a local arrival guide.",
      },
      {
        question: "Can I host private events or garden weddings?",
        answer:
          "Yes. Selected estates such as Versatile House in Jagakarsa are set up for private garden weddings, birthdays and corporate retreats of up to 150 guests. Event bookings are coordinated in advance with our events concierge for noise permits and layout.",
      },
      {
        question: "What is the cancellation policy for guest bookings?",
        answer:
          "Direct bookings are refunded 100% if cancelled at least 14 days before check-in, and 50% if cancelled up to 7 days before. Bookings made on Airbnb follow the policy shown on that listing.",
      },
      {
        question: "Are pets allowed at Kinghouse villas?",
        answer:
          "It depends on the property. Standalone estates with enclosed gardens, such as Versatile House, allow well-behaved small to medium pets with prior notice and a standard sanitation deposit. High-rise apartments in Palmerah and Cikarang follow the building's pet rules.",
      },
    ],
  },
  {
    id: "owners",
    title: "Property owner management",
    icon: Home,
    items: [
      {
        question: "How does Kinghouse calculate owner revenue and management fees?",
        answer:
          "Full Management costs 23% of rental revenue for apartments and 15 to 18% for villas and homes with 6 or more bedrooms; the final rate is agreed per property. Co-Hosting and HK on Demand are quoted per property. Owners receive a transparent monthly statement with no hidden markups.",
      },
      {
        question: "When and how are monthly owner payouts disbursed?",
        answer:
          "Statements and payouts are sent on the 5th business day of each month by Indonesian bank transfer (BCA, Mandiri, BNI, BRI) or international wire, with a downloadable CSV or PDF ledger of gross bookings, cleaning fees and net yield.",
      },
      {
        question: "What dynamic pricing strategy does Kinghouse employ?",
        answer:
          "Our revenue desk uses market occupancy signals, seasonal concert and expo demand in Jakarta, weekday against weekend demand and competitor benchmarks to set nightly rates, and adjusts them as the calendar fills.",
      },
      {
        question: "How does Kinghouse vet incoming guests to safeguard my property?",
        answer:
          "Every prospective guest goes through ID verification, a check of their Airbnb review history and a party-risk assessment. On standalone villas a security deposit is held and noise thresholds are enforced.",
      },
    ],
  },
  {
    id: "operations",
    title: "Safety, cleaning and housekeeping",
    icon: ShieldCheck,
    items: [
      {
        question: "What are Kinghouse's linen and hygiene standards?",
        answer:
          "We use hotel-grade white cotton linen of 300+ thread count, sanitised duvets and sealed guest amenities. Every turnover follows a 48-point deep-cleaning checklist and is inspected by a supervisor before the guest arrives.",
      },
      {
        question: "What happens if a guest damages something in my villa?",
        answer:
          "Damage is photographed at the same-day check-out inspection. The cost is taken from the guest's security deposit or claimed through Airbnb AirCover. Our on-call technician repairs or replaces the item straight away.",
      },
    ],
  },
]
