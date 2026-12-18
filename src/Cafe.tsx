import { useRef, useState } from 'react'
import { Backpack, Bone, Coffee, Coins, Star } from 'lucide-react'
import { npcSprite } from './appearance'
import { buy, consume, productIds, products, type ProductId } from './economy'
import { Panel } from './Panels'
import type { Profile } from './save'
import './cafe.css'

interface Props {
  profile: Profile
  save: (profile: Profile) => void
  close: () => void
  bag?: boolean
}

const icons = { cookie: Star, coffee: Coffee, treat: Bone }
const reactions: Record<ProductId, string> = {
  cookie: 'Chrup! Na nosie zostaje okruszek gwiazdki.',
  coffee: 'Ostatni łyk i masz wąsy z pianki!',
  treat: 'Dwa kęsy i po smakołyku. Ogon sam merda!',
}

export function Cafe({ profile, save, close, bag = false }: Props) {
  const { inventory, balance, lastOrder, rewards } = profile
  const [notice, setNotice] = useState('')
  const last = useRef({ action: '', time: 0 })
  const empty = productIds.every((id) => !inventory[id])
  const greeting = lastOrder
    ? 'Pamiętam twoje zamówienie! ' + products[lastOrder].name + ', prawda?'
    : profile.met.includes('biscuit')
      ? 'Dobrze cię widzieć! Który przysmak dziś wybierasz?'
      : 'Czujesz cynamon? Gwiazdki właśnie wyszły z pieca!'
  const packed = empty ? 'Plecak jest pusty. Zajrzyj do kawiarni Biscuita.' : 'Na co masz ochotę?'

  function act(id: ProductId, action: 'buy' | 'use') {
    const now = performance.now()
    // Touch and keyboard activations can both arrive with a click count of zero.
    const key = action + id
    if (key === last.current.action && now - last.current.time < 500) return
    const next = action === 'buy' ? buy(profile, id) : consume(profile, id)
    if (next === profile) return
    last.current = { action: key, time: now }
    save(next)
    setNotice(action === 'buy' ? products[id].name + ' już w plecaku!' : reactions[id])
  }

  return (
    <Panel title={bag ? 'Plecak' : 'Kawiarnia Biscuita'} variant="cafe" close={close}>
      <div className="cafe-note">
        {bag ? <Backpack size={36} /> : <img src={npcSprite('biscuit').url} alt="" />}
        <div>
          {!bag && <strong>Biscuit · NPC</strong>}
          <div role="status">
            <span key={balance}>{notice || (bag ? packed : greeting)}</span>
          </div>
        </div>
        <span className="cafe-coins" aria-label={'Monety: ' + balance}>
          <Coins size={21} fill="#ffcd3c" /> {balance}
        </span>
      </div>
      <ul
        className="cafe-items"
        onKeyDown={(e) => {
          if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault()
        }}
      >
        {productIds.map((id) => {
          const Icon = icons[id]
          const { name, price } = products[id]
          const count = inventory[id]
          return (
            <li key={id}>
              <span className={'cafe-icon ' + id} key={count}>
                <Icon size={28} />
              </span>
              <div className="cafe-label">
                <strong>{name}</strong>
                <span id={'in-bag-' + id}>
                  W plecaku ·{' '}
                  <b key={count} data-count={id}>
                    {count}
                  </b>
                </span>
              </div>
              {!bag && (
                <button
                  className="primary"
                  aria-label={'Kup · ' + name}
                  aria-description={price + ' monet'}
                  data-buy={id}
                  disabled={balance < price}
                  onClick={() => act(id, 'buy')}
                >
                  Kup <Coins fill="#ffdd65" size={18} /> {price}
                </button>
              )}
              <button
                className="secondary"
                aria-label={'Użyj · ' + name}
                aria-describedby={'in-bag-' + id}
                data-use={id}
                disabled={!count}
                onClick={() => act(id, 'use')}
              >
                Użyj
              </button>
            </li>
          )
        })}
      </ul>
      {!bag && (!rewards.astro || !rewards.bones) && (
        <p className="small">
          Zdobądź monety{' '}
          {rewards.astro ? 'w Bone Hunt' : rewards.bones ? 'w AstroQuizie' : 'w AstroQuizie i Bone Hunt'}
          .
        </p>
      )}
    </Panel>
  )
}
