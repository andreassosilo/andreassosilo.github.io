import { useState } from 'react'
import './night.css'

// Pixel coordinates in berlin.webp. The overlay shares the image's crop and anchor.
const windows = [
  [186, 809],
  [227, 809],
  [331, 799],
  [441, 808],
  [584, 807],
  [717, 795],
  [807, 799],
  [876, 803],
  [1063, 811],
  [1108, 811],
  [1309, 809],
  [1370, 792],
  [1443, 815],
  [1606, 815],
  [1750, 786],
  [1786, 786],
]

const between = (min: number, max: number) => min + Math.random() * (max - min)
const flight = (number: number) => ({
  number,
  style: {
    left: between(52, 94) + '%',
    top: between(2, 14) + '%',
    rotate: between(-31, -15) + 'deg',
    animationDelay: (number ? between(30, 60) : 8) + 's',
  },
})

// Mounted only after hydration when motion is enabled. Keep the sky stable on rerender.
export function NightSky() {
  const [stars] = useState(() =>
    Array.from({ length: 20 }, (_, i) => ({
      left: (i + Math.random()) * 5 + '%',
      top: between(5, 65) + '%',
      animationDuration: between(8, 15) + 's',
      animationDelay: -between(0, 8) + 's',
    })),
  )
  const [meteor, setMeteor] = useState(() => flight(0))
  return (
    <>
      <div className="city-lights">
        <i
          className="beacon"
          style={{ left: (1707 / 1860) * 100 + '%', top: (379 / 846) * 100 + '%' }}
        />
        {windows.map(([x, y], i) => (
          <i
            className="window-light"
            key={x}
            style={{
              left: (x / 1860) * 100 + '%',
              top: (y / 846) * 100 + '%',
              animationDelay: -((i * 13) % 31) + 's',
              animationDuration: 21 + ((i * 7) % 20) + 's',
            }}
          />
        ))}
      </div>
      {stars.map((style, i) => (
        <i key={i} style={style} className="twinkle" />
      ))}
      <i
        className="meteor"
        key={'flight' + meteor.number}
        style={meteor.style}
        onAnimationEnd={() => setMeteor(flight(meteor.number + 1))}
      />
    </>
  )
}
