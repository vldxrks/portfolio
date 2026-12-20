import { useState } from 'react'
import { strings } from '../i18n/strings'
import { Pause, Play } from 'lucide-react'
import { namedDistricts } from '../data/deliveryAndLocations'
import type { Locale } from '../i18n/locales'

export function DeliveryMarquee({ locale }: { locale: Locale }) {
  const [paused, setPaused] = useState(false)
  const copy = strings[locale]
  const label = copy.marquee
  return (
    <aside className="delivery-marquee" aria-label={label} data-paused={paused}>
      <a href="#delivery" className="marquee-label">{label}</a>
      <div className="marquee-window" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map(group => (
            <div className="marquee-group" key={group}>
              {namedDistricts.map(district => <span key={district.uk}>{district[locale]}</span>)}
            </div>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused}
        aria-label={copy.marqueePause}>
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>
    </aside>
  )
}
