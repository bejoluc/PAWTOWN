import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Check, Coins, Footprints, MessageCircle, Orbit, Pencil, Star, Sparkles } from 'lucide-react'
import { breeds } from './breeds'
import { coins, type Preferences, type Profile } from './save'
import { getDialogue, npcInfo, type Topic } from './dialogue'
import { plaza, landmarks, landmarkIds, type LandmarkId } from './plaza'
import { npcSprite } from './appearance'
import { astroQuestions } from './quiz'
import { npcIds, World, type NpcId } from './world'
import { runScene, type Controls } from './scene'
import { Panel } from './Panels'
import { Astro } from './Astro'
import { playChime } from './audio'

interface Props {
  profile: Profile
  paused: boolean
  preferences: Preferences
  save: (p: Profile) => void
  edit: () => void
  home: () => void
}

type WindowView = 'profile' | 'astro' | NpcId | null

export default function Town({ profile, paused, preferences, save, edit, home }: Props) {
  const [controls] = useState<Controls>(() => ({
    world: new World(plaza),
    paused: false,
    reduced: preferences.reduced,
    breed: profile.breed,
  }))
  const [view, setView] = useState<WindowView>(null)
  const [place, inspect] = useState<LandmarkId | null>(null)
  const [topic, setTopic] = useState<Topic>('hello')
  const [nearby, proximity] = useState<NpcId | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const host = useRef<HTMLDivElement>(null)
  const tags = useRef<HTMLDivElement>(null)
  const money = coins(profile)
  const resident = view && view !== 'profile' && view !== 'astro' ? view : null
  const info = resident ? npcInfo[resident] : null

  useLayoutEffect(() => {
    controls.paused = paused || view !== null || place !== null
    controls.reduced = preferences.reduced
    controls.breed = profile.breed
  }, [controls, paused, view, place, preferences.reduced, profile.breed])

  useEffect(
    () =>
      runScene(host.current!, tags.current!, controls, {
        arrive: setView,
        proximity,
        ready: () => setStatus('ready'),
        failed: () => setStatus('failed'),
      }),
    [controls],
  )

  function close() {
    if (resident && !profile.met.includes(resident))
      save({ ...profile, met: [...profile.met, resident] })
    setView(null)
    setTopic('hello')
  }
  function visit(id: NpcId) {
    inspect(null)
    setView(null)
    controls.world.approach(id)
  }
  return (
    <div className="town">
      <div className="stage" ref={host} aria-label="Plac PawTown" />
      <div ref={tags} className="tags">
        {landmarkIds.map((id) => (
          <button
            key={id}
            className="landmark"
            data-place={id}
            title={landmarks[id].title}
            aria-label={landmarks[id].title}
            onClick={() => inspect(id)}
          >
            <Sparkles fill="#ffdb4b" />
          </button>
        ))}
        <span data-dog="player" title={profile.name}>
          {profile.name}
        </span>
        {npcIds.map((id) => (
          <button
            key={id}
            data-dog={id}
            aria-label={'Rozmowa · ' + npcInfo[id].name + ' (NPC)'}
            onClick={() => visit(id)}
          >
            {npcInfo[id].name}
            <small>NPC</small>
          </button>
        ))}
      </div>
      {status === 'ready' && (
        <>
          <div className="stats">
            <button className="avatar" aria-label="Mój profil" onClick={() => setView('profile')}>
              <img alt="" src={'/dogs/' + profile.breed + '.webp'} />
            </button>
            <span className="balance" aria-label={'Monety: ' + money}>
              <Coins size={23} fill="#ffce46" />
              {money}
            </span>
          </div>
          {nearby ? (
            <button className="prompt primary" onClick={() => visit(nearby)}>
              <MessageCircle />
              {npcInfo[nearby].name}
              <kbd>E</kbd>
            </button>
          ) : !profile.met.includes('kenzo') ? (
            <button className="prompt primary" onClick={() => visit('kenzo')}>
              <Footprints /> Poznaj Kenza
            </button>
          ) : null}
        </>
      )}
      {status === 'loading' && <div className="loading">W drodze na plac…</div>}
      {status === 'failed' && (
        <Panel title="Brakuje grafiki" close={home}>
          <p>Nie udało się wczytać mapy lub postaci. Wróć do menu i spróbuj ponownie.</p>
          <button className="primary" onClick={home}>
            Wróć do menu
          </button>
        </Panel>
      )}
      {place && (
        <Panel title={landmarks[place].title} close={() => inspect(null)}>
          <p>{landmarks[place].body}</p>
          <button className="primary" onClick={() => visit(place)}>
            <Footprints />
            Odwiedź · {npcInfo[place].name}
          </button>
          <button className="text-button" onClick={() => inspect(null)}>
            Wróć na plac
          </button>
        </Panel>
      )}
      {view === 'profile' && (
        <Panel title="Mój profil" close={close}>
          <div className="identity">
            <img alt="" src={'/dogs/' + profile.breed + '.webp'} />
            <div>
              <h3>{profile.name}</h3>
              {breeds[profile.breed].name} · {breeds[profile.breed].title}
            </div>
          </div>
          <button
            className="text-button"
            onClick={() => {
              close()
              edit()
            }}
          >
            <Pencil size={16} />
            Zmień postać
          </button>
          <p className="record">
            <Star fill="#ffce46" /> AstroQuiz ·{' '}
            {profile.best === null
              ? 'Brak wyniku'
              : 'Rekord ' + profile.best + ' / ' + astroQuestions.length}
          </p>
          <h3>
            Mieszkańcy · {profile.met.length} / {npcIds.length}
          </h3>
          <div className="options">
            {npcIds.map((id) => (
              <button key={id} className="secondary" onClick={() => visit(id)}>
                <Footprints size={18} />
                Odwiedź · {npcInfo[id].name} {profile.met.includes(id) && <Check aria-label="Poznany" />}
              </button>
            ))}
          </div>
        </Panel>
      )}
      {resident && info && (
        <Panel variant="conversation" title={info.name + ' · NPC'} close={close}>
          <div className="speech">
            <img src={npcSprite(resident).url} alt="" />
            <div>
              <strong>{info.role}</strong>
              <p aria-live="polite">
                {getDialogue(resident, profile.met.includes(resident), money > 0, topic)}
              </p>
            </div>
          </div>
          <div className="responses">
            {resident === 'kenzo' && (
              <button
                className="primary"
                onClick={() => {
                  close()
                  setView('astro')
                }}
              >
                <Orbit />
                Zagraj w AstroQuiz
              </button>
            )}
            <button
              className="secondary"
              aria-pressed={topic === 'story'}
              onClick={() => setTopic('story')}
            >
              {info.storyLabel}
            </button>
            <button className="secondary" aria-pressed={topic === 'tip'} onClick={() => setTopic('tip')}>
              {info.tipLabel}
            </button>
          </div>
          <button className="text-button" onClick={close}>
            Do zobaczenia!
          </button>
        </Panel>
      )}
      {view === 'astro' && (
        <Astro
          rewarded={money > 0}
          close={close}
          complete={(score) => {
            save({ ...profile, best: Math.max(profile.best ?? 0, score) })
            if (preferences.sound) playChime([523, 659, 784, 1047])
          }}
        />
      )}
    </div>
  )
}
