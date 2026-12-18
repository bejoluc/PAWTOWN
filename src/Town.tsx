import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import {
  Backpack,
  Bone,
  Check,
  ChevronDown,
  Coffee,
  Coins,
  DoorOpen,
  Footprints,
  MapPin,
  MessageCircle,
  Orbit,
  Pencil,
  Sparkles,
  Star,
  Telescope,
  Armchair,
  Volleyball,
  Map as MapIcon,
} from 'lucide-react'
import { breeds } from './breeds'
import { coins, type Preferences, type Profile } from './save'
import { familiarity, npcInfo } from './dialogue'
import { landmarks } from './plaza'
import { npcSprite } from './appearance'
import { ASTRO_ROUND_SIZE } from './quiz'
import { npcIds, type NpcId } from './world'
import { runScene, type Controls } from './scene'
import { Panel } from './Panels'
import { Astro } from './Astro'
import { Cafe } from './Cafe'
import { Conversation } from './Conversation'
import { Discovery, Hunt } from './Activities'
import { finishQuiz, finishHunt } from './economy'
import { clues, locations, phaseNames, spotIds, titles, type SpotId } from './locations'
import { Walk, type WalkEvent, type Interaction } from './walk'
import { playChime } from './audio'
import './activities.css'

interface Props {
  profile: Profile
  paused: boolean
  preferences: Preferences
  save: (p: Profile) => void
  edit: () => void
  home: () => void
}

type WindowView =
  'profile' | 'astro' | 'bag' | 'guide' | 'hunt' | 'kick' | 'won' | 'replay' | Interaction | null
const icons = {
  cafeDoor: Coffee,
  skyDoor: Telescope,
  ball: Volleyball,
  menu: Coffee,
  table: Sparkles,
  sofa: Armchair,
  telescope: Telescope,
  chart: MapIcon,
  model: Orbit,
  bone: Bone,
  exit: DoorOpen,
}
const hosts = { cafeDoor: 'biscuit', skyDoor: 'kenzo', ball: 'mochi' } as const
const greetings = {
  kenzo: 'Hej! Mam dla ciebie kosmiczną zagadkę.',
  biscuit: 'Czujesz cynamon? Wpadnij na ciastko!',
  mochi: 'Psst. Trzy kości. Szukamy?',
}
function isDog(id: string): id is NpcId {
  return npcIds.some((n) => n === id)
}
function actionName(id: Interaction) {
  if (isDog(id)) return npcInfo[id].name
  if (id === 'cafeDoor') return 'Wejdź do kawiarni'
  if (id === 'skyDoor') return 'Wejdź do obserwatorium'
  return titles[id]
}

export default function Town({ profile, paused, preferences, save, edit, home }: Props) {
  const [controls] = useState<Controls>(() => ({
    walk: new Walk(),
    paused: false,
    reduced: preferences.reduced,
    breed: profile.breed,
  }))
  const { walk } = controls
  const [view, setView] = useState<WindowView>(null)
  const [room, setRoom] = useState(walk.room)
  const [phase, setPhase] = useState(walk.phase)
  const [found, setFound] = useState<number | null>(null)
  const [nearby, proximity] = useState<Interaction | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [greeting, greet] = useState<NpcId | null>(null)
  const greeted = useRef(new Set<NpcId>())
  const host = useRef<HTMLDivElement>(null)
  const tags = useRef<HTMLDivElement>(null)
  const resident = view && isDog(view) ? view : null
  const outside = view === 'cafeDoor' || view === 'skyDoor' || view === 'ball' ? view : null
  const owner = outside ? hosts[outside] : null

  useLayoutEffect(() => {
    controls.paused = paused || view !== null
    controls.reduced = preferences.reduced
    controls.breed = profile.breed
  }, [controls, paused, view, preferences.reduced, profile.breed])

  const onArrival = useEffectEvent((event: WalkEvent) => {
    if (event === 'transition') {
      setRoom(walk.room)
      greet(walk.room.host ?? null)
      if (preferences.sound) playChime([440, 659])
    } else if (event === 'schedule') {
      setPhase(walk.phase)
      greeted.current.clear()
    } else if (event === 'won') {
      setFound(null)
      save(finishHunt(profile))
      setView(profile.rewards.bones ? 'replay' : 'won')
      if (preferences.sound) playChime([523, 659, 784])
    } else if (event === 'bone') {
      setFound(walk.found)
      if (preferences.sound) playChime([784, 1046])
    } else setView(event)
  })
  useEffect(
    () =>
      runScene(host.current!, tags.current!, controls, {
        ready: () => setStatus('ready'),
        failed: () => setStatus('failed'),
        arrive: (id) => onArrival(id),
        proximity: (id) => {
          proximity(id)
          if (id && isDog(id) && !greeted.current.has(id)) {
            greeted.current.add(id)
            greet(id)
          }
        },
      }),
    [controls],
  )
  useEffect(() => {
    if (!greeting) return
    const timeout = setTimeout(() => greet(null), 3400)
    return () => clearTimeout(timeout)
  }, [greeting])

  function close() {
    if (resident && !profile.met.includes(resident))
      save({ ...profile, met: [...profile.met, resident] })
    setView(null)
    greet(null)
  }
  function visit(id: NpcId) {
    close()
    walk.visit(id)
  }
  function select(id: SpotId) {
    close()
    walk.interact(id)
  }
  function startHunt() {
    walk.startHunt()
    setFound(walk.found)
    close()
  }
  function marker(id: SpotId) {
    if (id === 'cafeDoor' || id === 'skyDoor' || id === 'ball') {
      walk.stop()
      setView(id)
    } else select(id)
  }
  return (
    <div className="town" data-room={room.id}>
      <div className="stage" ref={host} aria-label={room.name} />
      <div ref={tags} className="tags">
        {spotIds.map((id) => {
          const Icon = icons[id]
          return (
            <button
              key={id}
              className="landmark"
              data-place={id}
              title={titles[id]}
              aria-label={titles[id]}
              onClick={() => marker(id)}
            >
              <Icon size={22} />
            </button>
          )
        })}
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
            <button
              className="balance"
              aria-label={'Plecak · Monety: ' + coins(profile)}
              onClick={() => setView('bag')}
            >
              <Coins size={23} fill="#ffce46" />
              {coins(profile)}
            </button>
          </div>
          <button
            className="guide"
            aria-label="Przewodnik"
            title="Przewodnik"
            onClick={() => setView('guide')}
          >
            <MapPin size={18} />
            {room.name}
            <small>{phaseNames[phase]}</small>
            <ChevronDown size={16} />
          </button>
          {found !== null && room.id === 'plaza' && (
            <button className="hunt-counter" onClick={() => setView('hunt')}>
              <Bone size={19} />
              <strong>
                {found}/{clues.length}
              </strong>
              <span aria-live="polite">{clues[found].hint}</span>
            </button>
          )}
          {greeting && !view && !paused && found === null && (
            <div className="welcome-npc" aria-live="polite">
              <b>{npcInfo[greeting].name} · NPC</b> {greetings[greeting]}
            </div>
          )}
          {nearby ? (
            <button className="prompt primary" onClick={() => walk.interact(nearby)}>
              {isDog(nearby) ? <MessageCircle /> : <Footprints />}
              {actionName(nearby)}
              <kbd aria-hidden="true">E</kbd>
            </button>
          ) : room.id === 'plaza' && found === null && !profile.met.includes('kenzo') ? (
            <button className="prompt primary" onClick={() => visit('kenzo')}>
              <Footprints /> Poznaj Kenza
            </button>
          ) : null}
          <div key={room.id} className="arrival" aria-hidden="true" />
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
      {view === 'guide' && (
        <Panel title="Przewodnik" close={close} variant="destinations">
          <p>
            {room.name} · {phaseNames[phase]}
          </p>
          <div className="options">
            {room.spots.map(({ id }) => {
              const Icon = icons[id]
              return (
                <button key={id} className="secondary" onClick={() => select(id)}>
                  <Icon />
                  {titles[id]}
                </button>
              )
            })}
            {room.id === 'plaza' && (
              <button className="secondary" onClick={() => setView('hunt')}>
                <Bone />
                Bone Hunt
              </button>
            )}
          </div>
          <button className="primary" onClick={() => setView('profile')}>
            <Footprints />
            Odwiedź mieszkańca
          </button>
          <p className="small">Wybierz cel spaceru. Wskaż inne miejsce na mapie, aby zmienić trasę.</p>
        </Panel>
      )}
      {owner && outside && (
        <Panel variant="compact" title={landmarks[owner].title} close={close}>
          <p>{landmarks[owner].body}</p>
          <div className="options">
            {outside === 'ball' ? (
              <>
                <button className="primary" onClick={() => setView('hunt')}>
                  <Bone />
                  Bone Hunt
                </button>
                <button className="secondary" onClick={() => setView('kick')}>
                  Kopnij piłkę
                </button>
              </>
            ) : (
              <button className="primary" onClick={() => select(outside)}>
                <DoorOpen />
                {actionName(outside)}
              </button>
            )}
            <button className="secondary" onClick={() => visit(owner)}>
              <Footprints />
              Odwiedź · {npcInfo[owner].name}
            </button>
          </div>
          <button className="text-button" onClick={close}>
            Wróć na plac
          </button>
        </Panel>
      )}
      {view === 'profile' && (
        <Panel title="Mój profil" close={close} variant="player-card">
          <div className="identity">
            <img alt="" src={'/dogs/' + profile.breed + '.webp'} />
            <div>
              <h3>{profile.name}</h3>
              {breeds[profile.breed].name} · {breeds[profile.breed].title}
            </div>
          </div>
          <div className="row">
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
            <button className="text-button" onClick={() => setView('bag')}>
              <Backpack size={19} />
              Plecak
            </button>
          </div>
          <p className="record">
            <Star fill="#ffce46" /> AstroQuiz ·{' '}
            {profile.best === null ? 'Brak wyniku' : 'Rekord ' + profile.best + ' / ' + ASTRO_ROUND_SIZE}
          </p>
          <h3>
            Rozmowy · {profile.met.length} / {npcIds.length}
          </h3>
          <div className="options">
            {npcIds.map((id) => (
              <button key={id} className="secondary" onClick={() => visit(id)}>
                <img src={npcSprite(id).url} alt="" />
                <span>
                  <b>Odwiedź · {npcInfo[id].name}</b>{' '}
                  {profile.met.includes(id) && <Check size={15} aria-label="Poznany" />}
                  <small>
                    NPC · {familiarity(id, profile)} · {locations[walk.locationOf(id)].name}
                  </small>
                  <small>{walk.activity(id)}</small>
                </span>
              </button>
            ))}
          </div>
        </Panel>
      )}
      {resident && (
        <Conversation
          id={resident}
          profile={profile}
          location={room.id}
          close={close}
          remember={(topic) => save({ ...profile, topics: { ...profile.topics, [resident]: topic } })}
          action={() => {
            close()
            if (resident === 'kenzo') setView('astro')
            else if (resident === 'mochi') setView('hunt')
            else if (room.id === 'cafe') setView('menu')
            else walk.interact('cafeDoor')
          }}
        />
      )}
      {view === 'astro' && (
        <Astro
          rewarded={profile.rewards.astro}
          close={close}
          complete={(score) => {
            save(finishQuiz(profile, score))
            if (preferences.sound) playChime([523, 659, 784, 1047])
          }}
        />
      )}
      {(view === 'menu' || view === 'bag') && (
        <Cafe bag={view === 'bag'} profile={profile} save={save} close={close} />
      )}
      {(view === 'hunt' || view === 'won' || view === 'replay') && (
        <Hunt
          close={close}
          mode={view}
          found={found}
          rewarded={profile.rewards.bones}
          start={startHunt}
          cancel={() => {
            walk.cancelHunt()
            setFound(null)
            close()
          }}
        />
      )}
      {(view === 'telescope' ||
        view === 'chart' ||
        view === 'model' ||
        view === 'table' ||
        view === 'sofa' ||
        view === 'kick') && <Discovery id={view} close={close} quiz={() => setView('astro')} />}
    </div>
  )
}
