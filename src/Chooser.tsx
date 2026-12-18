import { useState } from 'react'
import { ArrowLeft, Check, PawPrint, Sparkles } from 'lucide-react'
import { breedIds, breeds, type Breed } from './breeds'
import { createProfile, type Profile, validName } from './save'
import { personalityQuestions, recommendBreed } from './quiz'
import { Panel } from './Panels'

interface Props {
  profile: Profile | null
  done: (p: Profile) => void
  close: () => void
}

export function Chooser({ profile, done, close }: Props) {
  const [chosen, select] = useState<Breed>(profile?.breed ?? 'corgi')
  const [name, rename] = useState(profile?.name ?? '')
  const [answers, answer] = useState<number[] | null>(null)
  const [suggested, suggest] = useState<Breed | null>(null)
  const [error, setError] = useState(false)
  if (answers) {
    const current = personalityQuestions[answers.length]
    const pick = (i: number) => {
      const next = [...answers, i]
      if (next.length === personalityQuestions.length) {
        const best = recommendBreed(next)
        select(best)
        suggest(best)
        answer(null)
      } else answer(next)
    }
    return (
      <Panel key="quiz" variant="compact survey" title="Jaki z ciebie pies?" close={() => answer(null)}>
        <div className="progress">
          Pytanie {answers.length + 1} z {personalityQuestions.length}
          <progress value={answers.length + 1} max={personalityQuestions.length} />
        </div>
        <h3 aria-live="polite">{current.prompt}</h3>
        <div className="options">
          {current.options.map((option, i) => (
            <button className="secondary" key={i} onClick={() => pick(i)}>
              {option}
            </button>
          ))}
        </div>
        <button
          className="text-button"
          onClick={() => answer(answers.length ? answers.slice(0, -1) : null)}
        >
          <ArrowLeft size={18} />
          Wstecz
        </button>
        <p className="small">To zabawa. Ostateczny wybór należy do ciebie.</p>
      </Panel>
    )
  }
  return (
    <Panel
      key="chooser"
      variant="chooser"
      title={profile ? 'Zmień postać' : 'Wybierz postać'}
      close={close}
    >
      {suggested ? (
        <p className="suggestion" role="status">
          <Sparkles /> Pasuje do ciebie {breeds[suggested].name} · {breeds[suggested].title}
        </p>
      ) : (
        <button className="quiz-link" onClick={() => answer([])}>
          <Sparkles size={20} /> Jaki z ciebie pies? Zrób quiz
        </button>
      )}
      <div className="breeds">
        {breedIds.map((id) => (
          <button key={id} aria-pressed={id === chosen} onClick={() => select(id)}>
            <img alt="" src={'/dogs/' + id + '.webp'} />
            {id === chosen && <Check size={19} />}
            <span>{breeds[id].name}</span>
          </button>
        ))}
      </div>
      <div className="archetype">
        {breeds[chosen].name} · {breeds[chosen].title}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const nickname = name.normalize().trim()
          if (!validName(nickname)) {
            setError(true)
            return
          }
          done(profile ? { ...profile, breed: chosen, name: nickname } : createProfile(nickname, chosen))
        }}
      >
        <label htmlFor="nickname">Pseudonim</label>
        <div className="row">
          <input
            id="nickname"
            autoComplete="off"
            maxLength={14}
            placeholder="np. Łatka"
            value={name}
            onChange={(e) => {
              rename(e.target.value)
              setError(false)
            }}
            aria-invalid={error}
            aria-describedby={error ? 'name-error' : undefined}
          />
          <button className="primary">
            <PawPrint fill="currentColor" />
            {profile ? 'Zapisz' : 'Wejdź do gry'}
          </button>
        </div>
        {error && (
          <p id="name-error" className="danger" role="alert">
            Zacznij od litery lub cyfry. Użyj do 14 znaków. Możesz dodać spację, „-” lub „_”.
          </p>
        )}
      </form>
      {!profile && <p className="small">18+ · Grasz solo. Profil zapisuje się w tej przeglądarce.</p>}
    </Panel>
  )
}
