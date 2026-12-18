import { lazy, Suspense, useState } from 'react'
import { version } from '../package.json'
import { npcSprite } from './appearance'
import { BookOpen, CircleHelp, Info, PawPrint, Settings, Volume2, VolumeX } from 'lucide-react'
import { Panel, IconButton, Help, SettingsPanel } from './Panels'
import { Chooser } from './Chooser'
import { playChime } from './audio'
import { persist, profileKey, preferencesKey, readSave, type Profile, type Preferences } from './save'

const Town = lazy(() => import('./Town'))
type Overlay = 'help' | 'settings' | 'choose' | 'about' | null

export function App() {
  const [initial] = useState(readSave)
  const [profile, setProfile] = useState(initial.profile)
  const [preferences, setPreferences] = useState(initial.preferences)
  const [offline, setOffline] = useState(initial.offline)
  const [invalid, setInvalid] = useState(initial.invalid)
  const [playing, setPlaying] = useState(false)
  const [overlay, setOverlay] = useState<Overlay>(null)
  const close = () => setOverlay(null)
  const home = () => {
    setPlaying(false)
    close()
  }
  function save(next: Profile) {
    if (!invalid && !persist(profileKey, next)) setOffline(true)
    setProfile(next)
  }
  function reset() {
    if (!persist(profileKey, null)) {
      setOffline(true)
      return
    }
    setProfile(null)
    setInvalid(false)
    home()
  }
  function changePrefs(next: Preferences) {
    if (!persist(preferencesKey, next)) setOffline(true)
    if (!preferences.sound && next.sound) playChime()
    setPreferences(next)
  }
  const inTown = playing && profile !== null

  return (
    <main
      className={preferences.reduced ? 'reduced' : ''}
      onClickCapture={(e) => {
        if (preferences.sound && (e.target as Element).closest('button')) playChime([587])
      }}
    >
      {inTown ? (
        <Suspense fallback={<div className="loading">W drodze na plac…</div>}>
          <Town
            profile={profile}
            save={save}
            paused={!!overlay}
            preferences={preferences}
            edit={() => setOverlay('choose')}
            home={home}
          />
        </Suspense>
      ) : (
        <div className="home">
          <div className="glints" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <section className="welcome">
            <h1>
              <img className="logo" src="/pawtown.webp" alt="PawTown" />
            </h1>
            <p lang="en">Every dog is its own universe.</p>
            <div className="start-actions">
              <button
                className="play"
                onClick={() => (profile ? setPlaying(true) : setOverlay('choose'))}
              >
                <PawPrint fill="currentColor" />
                {profile ? 'Kontynuuj' : 'Zagraj'}
              </button>
              <button className="how" onClick={() => setOverlay('help')}>
                <BookOpen /> Jak grać?
              </button>
            </div>
          </section>
          <span className="version">v{version}</span>
          <button className="about" onClick={() => setOverlay('about')}>
            <Info size={19} /> O grze
          </button>
        </div>
      )}
      <nav className="tools" aria-label="Opcje gry">
        {inTown && (
          <IconButton label="Jak grać?" action={() => setOverlay('help')}>
            <CircleHelp />
          </IconButton>
        )}
        <IconButton
          label={preferences.sound ? 'Wyłącz dźwięk' : 'Włącz dźwięk'}
          action={() => changePrefs({ ...preferences, sound: !preferences.sound })}
        >
          {preferences.sound ? <Volume2 /> : <VolumeX />}
        </IconButton>
        <IconButton label="Ustawienia" action={() => setOverlay('settings')}>
          <Settings />
        </IconButton>
      </nav>
      {(offline || invalid) && (
        <div className="warning" role="status">
          {invalid
            ? 'Uszkodzony zapis. Gra tymczasowa. Sprawdź ustawienia.'
            : 'Zapis niedostępny. Zmiany tylko w tej sesji.'}
        </div>
      )}
      {overlay === 'help' && <Help close={close} />}
      {overlay === 'settings' && (
        <SettingsPanel
          close={close}
          preferences={preferences}
          update={changePrefs}
          canReset={!!profile || invalid}
          reset={reset}
          home={inTown ? home : undefined}
          offline={offline}
          invalid={invalid}
        />
      )}
      {overlay === 'choose' && (
        <Chooser
          close={close}
          profile={profile}
          done={(next) => {
            save(next)
            close()
            setPlaying(true)
            if (preferences.sound) playChime([523, 659, 784, 1047])
          }}
        />
      )}
      {overlay === 'about' && (
        <Panel title="O PawTown" close={close}>
          <img className="portrait" src={npcSprite('kenzo').url} alt="Kenzo" />
          <p>
            Witaj w miasteczku, gdzie każdy pies to osobny wszechświat. Kenzo czeka na placu z pierwszą
            kosmiczną zagadką.
          </p>
          <p>
            Wersja lokalna {version} dla dorosłych (18+). Grasz solo. Wszyscy mieszkańcy to postacie gry
            z przygotowanymi dialogami.
          </p>
          <p>
            Ilustracje powstały z pomocą OpenAI ImageGen. Krój pisma Nunito, ikony Lucide. Pytania
            AstroQuiz opracowano na podstawie materiałów NASA Science.
          </p>
        </Panel>
      )}
    </main>
  )
}
