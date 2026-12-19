// Sehr kleiner Router über die Adresse nach dem #-Zeichen (funktioniert überall, auch offline).
import { useSyncExternalStore } from 'react'

function abonniere(f: () => void) {
  window.addEventListener('hashchange', f)
  return () => window.removeEventListener('hashchange', f)
}

export function usePfad(): string[] {
  const hash = useSyncExternalStore(abonniere, () => window.location.hash)
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean)
}

export function geheZu(pfad: string) {
  window.location.hash = pfad.startsWith('/') ? pfad : '/' + pfad
  window.scrollTo(0, 0)
}
