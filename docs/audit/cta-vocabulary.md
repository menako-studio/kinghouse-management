# CTA vocabulary (item 4.3)

Sources: the UI and funnel dictionaries and `tc("…")` call sites on the public site. "Applied" means changed in this
branch; the rest is the proposed single name for the next pass, so a later edit does not reintroduce synonyms.

| Job | Strings found | Decision |
|---|---|---|
| Open the booking channel choice (Airbnb, Agoda, WhatsApp) | "Book Options" (card), "View Multi-Channel Booking Options" (villas list), "Book Direct with Perks" (popup) | **Applied:** "Choose where to book" / "Pilih cara booking" on both cards. It states the result and does not compete with the card link (photo and name go to the villa page). |
| Check dates and price | "Check availability" (booking card, sticky bar), "Check date & price" (`f.evt.cta`), "Check availability & get prices" (`f.ef.submit`) | **Applied:** card, sidebar and sticky bar all use "Check availability" (`f.stay.check`). The two event labels are a different action (they send an enquiry) and keep their longer text. Proposed: rename `f.evt.cta` to "See price list". |
| Ask a human on WhatsApp | "Chat on WhatsApp", "Open WhatsApp Chat", "Ask on WhatsApp", "Inquire This Setup on WhatsApp", "Inquire Custom Stay via WhatsApp", "Message us on WhatsApp" | Proposed: "Ask on WhatsApp" for every secondary link; "Chat on WhatsApp" stays for the floating button's accessible name. |
| Send a form | "Submit Inquiry", "Send a Direct Inquiry", "Send & schedule a call", "ENQUIRE", "Send Another Message" | Proposed: "Send message" for contact, "Request a proposal" for owner forms (matches the owner card "Manage my property"). Drop the UK/US mix ("enquire" vs "inquire"): use "ask" or "request". |
| Browse the list | "View All Villas", "VIEW ALL PROPERTIES", "Explore Properties", "Explore" | Proposed: "See all villas"; keep "Find a stay" for the hero. |
| Home hero | "Find a Stay" / "I Own a Property" (one action, one identity) | **Applied:** "Find a stay" / "Manage my property", both actions. |
| Read more | "READ MORE", "Learn more", "Details" | Proposed: "Learn more" (sentence case) everywhere. |
