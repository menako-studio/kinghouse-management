import { 
  Wifi, 
  Waves, 
  Sparkles, 
  UtensilsCrossed, 
  Speaker, 
  Flame, 
  Droplets, 
  Car, 
  Wind, 
  ShieldCheck, 
  Coffee, 
  HeartPulse, 
  Compass, 
  Wine, 
  Zap, 
  Plane, 
  Sun,
  Leaf,
  CheckCircle2
} from "lucide-react"
import { VillaAmenity } from "@/lib/types"
import { contentTranslator } from "@/lib/i18n/content"
import type { SiteLocale } from "@/lib/i18n/site"

interface AmenitiesGridProps {
  amenities: VillaAmenity[]
}

const ICON_MAP: Record<string, React.ElementType> = {
  Wifi,
  Waves,
  Sparkles,
  UtensilsCrossed,
  Speaker,
  Flame,
  Droplets,
  Car,
  Wind,
  ShieldCheck,
  Coffee,
  HeartPulse,
  Compass,
  Wine,
  Zap,
  Plane,
  Sun,
  Leaf,
}

export function AmenitiesGrid({ amenities, locale }: AmenitiesGridProps & { locale: SiteLocale }) {
  const tc = contentTranslator(locale)
  return (
    <section className="vd-sec">
      <h2>{tc("What this place offers.")}</h2>
      <ul className="vd-am">
        {amenities.map((amenity, index) => {
          const IconComponent = ICON_MAP[amenity.icon] || CheckCircle2
          return (
            <li key={index}>
              <IconComponent className="vd-i" aria-hidden="true" />
              {tc(amenity.name)}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
