import { social } from '../model'
const paths = {
  GitHub:
    'M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.14c-3.21.7-3.88-1.36-3.88-1.36-.53-1.34-1.28-1.69-1.28-1.69-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.02 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.94 10.94 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.27 5.68.42.36.79 1.06.79 2.14v3.15c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .7Z',
  LinkedIn:
    'M20.7 1H3.3A2.3 2.3 0 0 0 1 3.3v17.4A2.3 2.3 0 0 0 3.3 23h17.4a2.3 2.3 0 0 0 2.3-2.3V3.3A2.3 2.3 0 0 0 20.7 1ZM7.64 19.73H4.36V9.12h3.28v10.61ZM6 7.68a1.92 1.92 0 1 1 0-3.84 1.92 1.92 0 0 1 0 3.84Zm13.74 12.05h-3.28v-5.16c0-1.23-.02-2.82-1.72-2.82-1.72 0-1.98 1.34-1.98 2.73v5.25H9.48V9.12h3.15v1.45h.04c.44-.83 1.51-1.71 3.12-1.71 3.33 0 3.95 2.2 3.95 5.06v5.81Z',
}
export function Social({ name, showText = false }: { name: keyof typeof social; showText?: boolean }) {
  return (
    <a
      className={showText ? 'button social' : 'circle social'}
      aria-label={name}
      href={social[name]}
      rel="noopener noreferrer"
      target="_blank"
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        width="23"
        height="23"
        aria-hidden="true"
        fillRule="evenodd"
      >
        <path d={paths[name]} />
      </svg>
      {showText && name}
    </a>
  )
}
