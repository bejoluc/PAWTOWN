import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Footprints, House, MessageCircle, Orbit, Trash2, X } from 'lucide-react'
import type { Preferences } from './save'

export function IconButton({
  label,
  action,
  children,
}: {
  label: string
  action: () => void
  children: ReactNode
}) {
  return (
    <button className="round" type="button" aria-label={label} title={label} onClick={action}>
      {children}
    </button>
  )
}

export function Panel({
  title,
  close,
  children,
  variant = '',
}: {
  title: string
  close: () => void
  children: ReactNode
  variant?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    // Close before React detaches the node so native focus restoration can run.
    return () => {
      dialog.close()
      queueMicrotask(() => {
        if (document.activeElement === document.body && !document.querySelector('dialog[open]')) {
          const fallback =
            document.querySelector<HTMLElement>('.prompt') ??
            document.querySelector<HTMLElement>('.avatar,.play')
          fallback?.focus({ preventScroll: true })
        }
      })
    }
  }, [])
  return (
    <dialog
      className={variant}
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <header>
        <h2>{title}</h2>
        <IconButton label="Zamknij" action={close}>
          <X />
        </IconButton>
      </header>
      {children}
    </dialog>
  )
}

export function Help({ close }: { close: () => void }) {
  return (
    <Panel close={close} title="Jak grać?">
      <div className="tip">
        <Footprints />
        <div>
          <strong>Ruszaj na spacer</strong>
          <p>
            Dotknij miejsca na mapie albo kliknij je myszą. Możesz też chodzić strzałkami lub klawiszami
            WASD. Gwiazdki wskazują obiekty do obejrzenia.
          </p>
        </div>
      </div>
      <div className="tip">
        <MessageCircle />
        <div>
          <strong>Poznaj mieszkańców</strong>
          <p>
            Wybierz psa z oznaczeniem NPC, by do niego podejść i porozmawiać. Z bliska działa też klawisz
            E. Esc zamyka okno.
          </p>
        </div>
      </div>
      <div className="tip">
        <Orbit />
        <div>
          <strong>Zagraj w AstroQuiz</strong>
          <p>
            Znajdź Kenza przy obserwatorium. Za pierwsze 4 poprawne odpowiedzi w jednej rundzie
            dostaniesz 20 monet.
          </p>
        </div>
      </div>
      <p className="small">
        W profilu w lewym górnym rogu znajdziesz listę mieszkańców. Postęp zostaje w tej przeglądarce.
      </p>
      <button className="primary" onClick={close}>
        Rozumiem
      </button>
    </Panel>
  )
}

interface SettingsProps {
  preferences: Preferences
  update: (p: Preferences) => void
  canReset: boolean
  reset: () => void
  home?: () => void
  close: () => void
  invalid: boolean
  offline: boolean
}

export function SettingsPanel({
  preferences,
  update,
  canReset,
  reset,
  home,
  close,
  invalid,
  offline,
}: SettingsProps) {
  const [confirm, setConfirm] = useState(false)
  return (
    <Panel close={close} title="Ustawienia">
      <label className="setting">
        Efekty dźwiękowe
        <input
          type="checkbox"
          checked={preferences.sound}
          onChange={(e) => update({ ...preferences, sound: e.target.checked })}
        />
      </label>
      <label className="setting">
        Ogranicz animacje
        <input
          type="checkbox"
          checked={preferences.reduced}
          onChange={(e) => update({ ...preferences, reduced: e.target.checked })}
        />
      </label>
      <p className="small">
        {invalid
          ? 'Zapis ma błędny format. Aby włączyć zapisywanie, usuń uszkodzony profil. Stracisz też postęp sesji tymczasowej.'
          : offline
            ? 'Brak dostępu do pamięci przeglądarki. Zapis lub usunięcie profilu może być niemożliwe.'
            : 'Profil i wyniki zapisują się automatycznie w tej przeglądarce.'}
      </p>
      {home && (
        <button className="secondary" onClick={home}>
          <House /> Ekran startowy
        </button>
      )}
      {canReset &&
        (!confirm ? (
          <button className="text-button danger" onClick={() => setConfirm(true)}>
            <Trash2 size={17} />
            Usuń lokalny profil
          </button>
        ) : (
          <>
            <p role="alert">
              Usunąć profil, spotkania, rekord i monety z tej przeglądarki? Tej czynności nie da się
              cofnąć.
            </p>
            <div className="row">
              <button className="secondary" onClick={() => setConfirm(false)}>
                Anuluj
              </button>
              <button className="secondary danger" onClick={reset}>
                Usuń profil
              </button>
            </div>
          </>
        ))}
    </Panel>
  )
}
