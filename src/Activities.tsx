import { useState } from 'react'
import { Bone, Orbit, Star } from 'lucide-react'
import { Panel } from './Panels'
import { clues, titles } from './locations'
import { BONE_REWARD } from './economy'
import { npcSprite } from './appearance'

interface HuntProps {
  mode: 'hunt' | 'won' | 'replay'
  found: number | null
  rewarded: boolean
  start: () => void
  cancel: () => void
  close: () => void
}
export function Hunt({ mode, found, rewarded, start, cancel, close }: HuntProps) {
  const done = mode !== 'hunt'
  return (
    <Panel title="Bone Hunt" close={close} variant="hunt">
      <div className="hunt-guide">
        <img className="portrait" src={npcSprite('mochi').url} alt="Mochi · NPC" />
        <strong>Mochi · NPC</strong>
        <div className="bone-track" aria-hidden="true">
          {clues.map((point, i) => (
            <Bone key={point.x} size={36} fill={done || i < (found ?? 0) ? '#ffcd46' : 'none'} />
          ))}
        </div>
      </div>
      <div className="hunt-instructions">
        {done ? (
          <>
            <h3>Wszystkie kości odnalezione!</h3>
            <p>Trzy na trzy. Nikt nie musi wiedzieć, że zapomniałem, gdzie je schowałem.</p>
            <p className="record">
              {mode === 'won' ? '+' + BONE_REWARD + ' monet' : 'Nagroda już odebrana'}
            </p>
          </>
        ) : (
          <>
            <p>
              {found === null
                ? 'Schowałem trzy kości w parku. Podążaj za wskazówkami. Kiedy wyczujesz trop, dotknij kości albo naciśnij E.'
                : clues[found].hint}
            </p>
            <p className="small">
              {rewarded
                ? 'Nagroda już odebrana. Teraz szukamy dla zabawy.'
                : 'Za pierwsze trzy kości dostaniesz ' + BONE_REWARD + ' monet. Bez limitu czasu.'}
            </p>
          </>
        )}
        {found === null ? (
          <button className="primary" onClick={start}>
            {done ? 'Szukaj ponownie' : 'Rozpocznij poszukiwania'}
          </button>
        ) : (
          <>
            <button className="primary" onClick={close}>
              Szukaj dalej · {found}/{clues.length}
            </button>
            <button className="text-button" onClick={cancel}>
              Przerwij poszukiwania
            </button>
          </>
        )}
      </div>
    </Panel>
  )
}

const objects = [
  {
    name: 'Saturn',
    key: 'saturn',
    text: 'Pierścienie jak na mojej zawieszce! Saturn ma mniejszą średnią gęstość niż woda.',
  },
  {
    name: 'Mars',
    key: 'mars',
    text: 'Mars jest czerwony za sprawą utlenionego żelaza w pyle. Mój rower też nabiera marsjańskich barw.',
  },
  {
    name: 'Jowisz',
    key: 'jupiter',
    text: 'Największa planeta Układu Słonecznego. A na obrót wokół własnej osi wystarcza jej około dziesięciu godzin!',
  },
]

const stars = [
  [39, 42],
  [94, 44],
  [131, 68],
  [184, 74],
  [203, 123],
  [280, 111],
  [302, 50],
]

function Stars({ connected, paper = false }: { connected: boolean; paper?: boolean }) {
  return (
    <svg viewBox="0 0 360 160" aria-label="Siedem gwiazd" role="img">
      {connected && (
        <polyline
          points={[...stars, stars[3]].map((p) => p.join(',')).join(' ')}
          fill="none"
          stroke="#85c6f7"
          strokeWidth="2"
        />
      )}
      {stars.map(([x, y]) =>
        paper ? (
          <circle key={x} cx={x} cy={y} r={6} fill="#894325" />
        ) : (
          <Star key={x} x={x - 8} y={y - 8} width={16} height={16} color="#ffe29a" fill="#fff3cd" />
        ),
      )}
    </svg>
  )
}

type DiscoveryId = 'table' | 'sofa' | 'kick' | 'chart' | 'model' | 'telescope'
export function Discovery({
  id,
  close,
  quiz,
}: {
  id: DiscoveryId
  close: () => void
  quiz: () => void
}) {
  const [step, advance] = useState(0)
  const planet = objects[step % objects.length]
  const next = () => advance(step + 1)
  if (id === 'kick')
    return (
      <Panel title="Piłka w parku" variant="pastime" close={close}>
        <div className="field">
          <i key={step} />
        </div>
        <p aria-live="polite">
          {(step + 1) % 2
            ? 'Piłka przeskoczyła przeszkodę! Mochi udaje, że wcale nie patrzy.'
            : 'Odbiła się od płotka i wróciła pod łapy.'}
        </p>
        <button className="primary" onClick={next}>
          Kopnij jeszcze raz
        </button>
      </Panel>
    )
  if (id === 'sofa' || id === 'table')
    return (
      <Panel title={titles[id]} variant="pastime" close={close}>
        <div className={'cozy ' + id}>
          {id === 'table' && step > 0 && (
            <div className="napkin">
              <Stars connected={false} paper />
            </div>
          )}
        </div>
        <p aria-live="polite">
          {id === 'table'
            ? step
              ? 'Na odwrocie serwetki widać siedem kropek. Ostatnia to okruszek. Kenzo nazywa ten rysunek Wielkim Wozem.'
              : 'Obok wazonu leży serwetka z rysunkiem i podpisem Kenza.'
            : step
              ? 'Przeciągasz się. Za oknem słychać wróble i cichy stuk filiżanek.'
              : 'Na miękkiej kanapie jest wolne miejsce w słońcu. Możesz zostać tu, ile chcesz.'}
        </p>
        <button className="primary" onClick={step ? close : next}>
          {step ? 'Wróć do kawiarni' : id === 'table' ? 'Odwróć serwetkę' : 'Rozsiądź się wygodnie'}
        </button>
      </Panel>
    )
  const chart = id === 'chart'
  const model = id === 'model'
  return (
    <Panel variant="sky" title={titles[id]} close={close}>
      <div className="night" key={step}>
        {chart ? (
          <Stars connected={step > 0} />
        ) : model ? (
          <div className="orrery" aria-hidden="true">
            <div className="sun" />
            {objects.map((o) => (
              <div key={o.key} className={'orbit orbit-' + o.key} data-focus={o === planet}>
                <div className={'planet ' + o.key} />
              </div>
            ))}
          </div>
        ) : (
          <div className={'planet ' + planet.key} />
        )}
      </div>
      <div aria-live="polite">
        <h3>{chart ? (step ? 'Wielki Wóz' : 'Szkic Kenza') : planet.name}</h3>
        <p>
          {chart
            ? step
              ? 'Siedem gwiazd. Biscuit ułożył je z ciastek, ale kiedy przyszedł Kenzo, jedna zniknęła.'
              : 'Czy poznajesz układ gwiazd z serwetki w kawiarni?'
            : planet.text}
        </p>
      </div>
      <button className="primary" onClick={() => (chart ? advance(step ? 0 : 1) : next())}>
        {chart ? (step ? 'Ukryj linie' : 'Połącz gwiazdy') : model ? 'Obróć model' : 'Następna planeta'}
      </button>
      <button className="text-button" onClick={quiz}>
        <Orbit />
        Zagraj w AstroQuiz
      </button>
    </Panel>
  )
}
