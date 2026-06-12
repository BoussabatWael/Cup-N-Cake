import Brand from './Brand'
import LanguageToggle from './LanguageToggle'

/** Shared centered layout for the login / forgot / reset screens. */
export default function AuthShell({ children }) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Soft decorative glows */}
      <div className="pointer-events-none absolute -top-24 -end-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -start-24 h-72 w-72 rounded-full bg-coffee/10 blur-3xl" />

      <div className="absolute top-4 end-4">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-sm relative">
        <div className="flex justify-center mb-8">
          <Brand size="lg" />
        </div>
        <div className="card p-7 animate-pop-in">{children}</div>
      </div>
    </div>
  )
}
