import { useLayoutEffect, useRef, useState } from 'react'
import { npcSprite } from './appearance'
import { Check, Orbit, Star, X } from 'lucide-react'
import { Panel } from './Panels'
import { drawAstroRound, ASTRO_PASS_SCORE, ASTRO_REWARD, finishAstroQuiz } from './quiz'

interface Props {
  rewarded: boolean
  close: () => void
  complete: (score: number) => void
}
export function Astro({ rewarded, close, complete }: Props) {
  const [round, setRound] = useState(() => drawAstroRound())
  const [answers, update] = useState<number[]>([])
  const [picked, pick] = useState<number | null>(null)
  const [result, show] = useState<ReturnType<typeof finishAstroQuiz> | null>(null)
  const total = round.length
  const current = round[answers.length]
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    // The Next button disappears between rounds. Keep keyboard navigation inside the quiz.
    heading.current?.focus()
  }, [current, result])
  const score = answers.filter((value, i) => value === round[i].correct).length
  function advance() {
    if (picked === null) return
    const next = [...answers, picked]
    if (next.length === total) {
      const result = finishAstroQuiz(round, next, rewarded)
      show(result)
      complete(result.score)
    } else {
      update(next)
      pick(null)
    }
  }
  return (
    <Panel title="AstroQuiz" variant="astro" close={close}>
      {result ? (
        <div className="result">
          <img src={npcSprite('kenzo').url} className="portrait" alt="Kenzo" />
          <h3 ref={heading} tabIndex={-1}>
            Wynik {result.score} / {total}
          </h3>
          <p>
            {result.score >= ASTRO_PASS_SCORE
              ? 'Mamy nową gwiazdę na placu!'
              : 'Jeszcze jedna orbita? Tym razem spróbujmy razem.'}
          </p>
          <strong>
            {result.coinsEarned
              ? '+' + result.coinsEarned + ' monet'
              : rewarded
                ? 'Nagroda już odebrana'
                : 'Do nagrody brakuje ' + (ASTRO_PASS_SCORE - result.score) + ' pkt.'}
          </strong>
          <button className="primary" onClick={close}>
            Zakończ quiz
          </button>
          <button
            className="text-button"
            onClick={() => {
              setRound(drawAstroRound(round))
              show(null)
              update([])
              pick(null)
            }}
          >
            Zagraj ponownie
          </button>
        </div>
      ) : (
        <>
          <div className="progress">
            <Orbit /> {current.difficulty} · {answers.length + 1} / {total}
            <span>
              <Star fill="#ffc530" size={18} /> {score + Number(picked === current.correct)} pkt
            </span>
          </div>
          <h3 ref={heading} tabIndex={-1}>
            {current.prompt}
          </h3>
          <div className="options">
            {current.options.map((option, i) => {
              const verdict =
                picked === null
                  ? ''
                  : i === current.correct
                    ? 'correct'
                    : i === picked
                      ? 'incorrect'
                      : ''
              return (
                <button
                  key={i}
                  className={'secondary ' + verdict}
                  onClick={() => {
                    if (picked === null) pick(i)
                  }}
                  aria-disabled={picked !== null}
                  tabIndex={picked !== null ? -1 : 0}
                >
                  {option}
                  {verdict === 'correct' ? <Check /> : verdict ? <X /> : null}
                </button>
              )
            })}
          </div>
          {picked === null ? (
            <p className="small">
              {rewarded
                ? 'Gramy o rekord. Nagroda już odebrana.'
                : 'Zdobądź co najmniej ' +
                  ASTRO_PASS_SCORE +
                  ' pkt. Za pierwszy sukces otrzymasz ' +
                  ASTRO_REWARD +
                  ' monet.'}
            </p>
          ) : (
            <>
              <div className="tip feedback" role="status">
                <img src={npcSprite('kenzo').url} alt="Kenzo" />
                <div>
                  <strong>
                    {picked === current.correct
                      ? 'Zgadza się!'
                      : 'Prawidłowa odpowiedź to „' + current.options[current.correct] + '”.'}
                  </strong>
                  <p>{current.comment}</p>
                </div>
              </div>
              <button className="primary" onClick={advance}>
                {answers.length + 1 === total ? 'Zobacz wynik' : 'Dalej'}
              </button>
            </>
          )}
        </>
      )}
    </Panel>
  )
}
