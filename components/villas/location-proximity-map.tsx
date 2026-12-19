import { Compass, Coffee, MapPin, Plane, ShoppingBag, TrainFront, Utensils, Waves } from "lucide-react"
import { NearbySpot } from "@/lib/types"
import { contentTranslator } from "@/lib/i18n/content"
import type { SiteLocale } from "@/lib/i18n/site"

interface LocationProximityMapProps {
  location: string
  area: string
  nearbySpots: NearbySpot[]
  locale: SiteLocale
}

const SPOT_ICONS: Record<string, React.ElementType> = {
  beach: Waves,
  cafe: Coffee,
  dining: Utensils,
  airport: Plane,
  landmark: Compass,
  mall: ShoppingBag,
  transport: TrainFront,
}

/** Where the villa is: the area only (the address goes out after booking) and the travel time to nearby places. */
export function LocationProximityMap({ location, area, nearbySpots, locale }: LocationProximityMapProps) {
  const tc = contentTranslator(locale)
  return (
    <section className="vd-sec">
      <h2>{tc("Where you will be.")}</h2>
      <p className="vd-p">
        {tc("{location}. The exact address is sent once your booking is confirmed, to protect guests' privacy.", {
          location: tc(location),
        })}
      </p>
      <div className="vd-loc">
        <div className="vd-map" role="img" aria-label={tc("Approximate area, {area}", { area })}>
          <i />
          <span>{tc("Approximate area, {area}", { area })}</span>
        </div>
        {nearbySpots.length > 0 && (
          <ul className="vd-near">
            {nearbySpots.map((spot, idx) => {
              const SpotIcon = SPOT_ICONS[spot.category] || MapPin
              return (
                <li key={idx}>
                  <SpotIcon className="vd-i" aria-hidden="true" />
                  <span className="n">{tc(spot.name)}</span>
                  <span className="vd-km">
                    {spot.distance}
                    <small>{tc(spot.travelTime)}</small>
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
