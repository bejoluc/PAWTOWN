import { useEffect, useRef, useState } from 'react'
import { Bone, Coffee, Orbit, RotateCcw, Send } from 'lucide-react'
import { npcSprite } from './appearance'
import { getDialogue, messageLimit, npcInfo, recognize, type Topic } from './dialogue'
import { products } from './economy'
import type { LocationId } from './locations'
import { Panel } from './Panels'
import type { Profile, RememberedTopic } from './save'
import type { NpcId } from './world'
import './conversation.css'

interface Props {
  id: NpcId
  profile: Profile
  location: LocationId
  close: () => void
  action: () => void
  remember: (topic: RememberedTopic) => void
}

export function Conversation({ id, profile, location, close, action, remember }: Props) {
  const info = npcInfo[id]
  const [lastVisit] = useState(profile.topics[id])
  const previous = lastVisit ?? profile.topics[id]
  const [draft, setDraft] = useState('')
  const [cooldown, setCooldown] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  function answer(topic: Topic, question = '') {
    const reply = getDialogue(id, profile.met.includes(id), profile.rewards.astro, topic, {
      location,
      returningToTopic: topic === previous,
      lastOrder: profile.lastOrder ? products[profile.lastOrder].name : undefined,
      foundBones: profile.rewards.bones,
    })
    return { question, topic, reply }
  }
  const [turn, setTurn] = useState(() => answer('hello'))

  function ask(topic: Topic, question?: string) {
    setTurn(answer(topic, question))
    if (topic !== 'hello' && topic !== 'unknown' && topic !== profile.topics[id]) remember(topic)
  }

  useEffect(() => {
    if (!cooldown) return
    const timer = window.setTimeout(() => setCooldown(false), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  return (
    <Panel variant="conversation" title={info.name + ' · NPC'} close={close}>
      <div className="speech">
        <img src={npcSprite(id).url} alt="" />
        <div>
          <strong>{info.role}</strong>
          <span className="script-note"> · Dialog oskryptowany</span>
          {turn.question && (
            <p className="player-line" dir="auto">
              „{turn.question}”
            </p>
          )}
          <p aria-live="polite">{turn.reply}</p>
        </div>
      </div>
      <div className="responses">
        <button className="primary" onClick={action}>
          {id === 'kenzo' && (
            <>
              <Orbit /> Zagraj w AstroQuiz
            </>
          )}
          {id === 'biscuit' && (
            <>
              <Coffee />
              {location === 'cafe' ? 'Zobacz menu' : 'Idź do kawiarni'}
            </>
          )}
          {id === 'mochi' && (
            <>
              <Bone /> Bone Hunt
            </>
          )}
        </button>
        <button className="secondary" aria-pressed={turn.topic === 'story'} onClick={() => ask('story')}>
          {info.storyLabel}
        </button>
        <button className="secondary" aria-pressed={turn.topic === 'tip'} onClick={() => ask('tip')}>
          {info.tipLabel}
        </button>
      </div>
      <form
        className="chat"
        onSubmit={(event) => {
          event.preventDefault()
          const topic = recognize(draft, previous)
          if (!topic || cooldown) return
          ask(topic, draft.trim())
          setDraft('')
          setCooldown(true)
          input.current?.focus()
        }}
      >
        <input
          ref={input}
          aria-label="Napisz do NPC"
          placeholder="Zapytaj np. „Co lubisz?”"
          enterKeyHint="send"
          autoComplete="off"
          spellCheck={false}
          maxLength={messageLimit}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.repeat))
              event.preventDefault()
          }}
        />
        <button
          type="submit"
          className="secondary"
          aria-label="Wyślij"
          disabled={cooldown || !draft.trim()}
        >
          <Send size={18} /> <span>Wyślij</span>
        </button>
      </form>
      <div className="chat-actions">
        {previous && (
          <button className="text-button" onClick={() => ask(previous)}>
            <RotateCcw size={15} /> Wróć do tematu
          </button>
        )}
        <button className="text-button" onClick={close}>
          Do zobaczenia!
        </button>
      </div>
    </Panel>
  )
}
