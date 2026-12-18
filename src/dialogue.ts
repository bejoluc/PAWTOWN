import type { Breed } from './breeds'
import type { LocationId } from './locations'
import type { Profile, RememberedTopic } from './save'
import type { NpcId } from './world'

interface NpcInfo {
  name: string
  role: string
  breed: Breed
  storyLabel: string
  tipLabel: string
}

export const npcInfo: Record<NpcId, NpcInfo> = {
  kenzo: {
    name: 'Kenzo',
    role: 'Astronom',
    breed: 'husky',
    storyLabel: 'Dlaczego Saturn?',
    tipLabel: 'Kogo tu poznać?',
  },
  biscuit: {
    name: 'Biscuit',
    role: 'Gospodarz kawiarni',
    breed: 'golden',
    storyLabel: 'Skąd ta kawiarnia?',
    tipLabel: 'Co polecasz?',
  },
  mochi: {
    name: 'Mochi',
    role: 'Bywalec parku',
    breed: 'shiba',
    storyLabel: 'Wolisz być sam?',
    tipLabel: 'Gdzie jest cicho?',
  },
}

export type Topic = 'hello' | 'unknown' | RememberedTopic
export const messageLimit = 160

export function familiarity(id: NpcId, profile: Profile) {
  const sharedActivity =
    (id === 'kenzo' && profile.rewards.astro) ||
    (id === 'mochi' && profile.rewards.bones) ||
    (id === 'biscuit' && profile.lastOrder !== null)
  if (sharedActivity) return 'Przyjaciel'
  if (profile.met.includes(id) || profile.topics[id]) return 'Znajomy'
  return 'Nowa znajomość'
}

// Only the intent leaves this function. Neither the provider nor the save receives the message.
export function recognize(message: string, previous?: RememberedTopic): Topic | null {
  if (message.length > messageLimit || !message.trim()) return null
  const text = message
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ł', 'l')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  if (/\b(ostatni temat|wrocmy|o czym|rozmawialismy|poprzedni temat|jeszcze raz|kontynuuj)\b/.test(text))
    return previous ?? 'unknown'
  if (/\b(lubisz|hobby|pasj\w*|interesuj\w*|zainteresowan\w*|ulubion\w*|co kochasz)\b/.test(text))
    return 'interests'
  if (/\b(histori\w*|skad|dlaczego|saturn\w*|wolisz byc sam)\b/.test(text)) return 'story'
  if (/\b(poleca\w*|radzisz|rade|wskazowk\w*|porad\w*|kogo|cicho|pomoc)\b/.test(text)) return 'tip'
  if (
    /\b(co (tu |tutaj )?(moge|mozna|robic|robimy|zrobic)|aktywnosc\w*|zagra\w*|zabawa|quiz\w*|astroquiz\w*|bone hunt|kosc\w*|monet\w*|kupic|menu|atrakcj\w*)\b/.test(
      text,
    )
  )
    return 'activity'
  if (
    /\b(gdzie|tutaj|miejsc\w*|okolic\w*|lokacj\w*|plac\w*|park\w*|kawiarn\w*|obserwatori\w*)\b/.test(
      text,
    )
  )
    return 'place'
  if (/\bopowiedz\b/.test(text)) return 'story'
  if (
    /\b(czesc|hej|siema|dzien dobry|witaj|halo|co slychac|co u ciebie|pamietasz|zamow\w*|kim jestes)\b/.test(
      text,
    )
  )
    return 'hello'
  return 'unknown'
}

interface Visit {
  readonly location?: LocationId
  readonly lastOrder?: string
  readonly foundBones?: boolean
  readonly returningToTopic?: boolean
}

export interface DialogueContext extends Visit {
  readonly id: NpcId
  readonly seen: boolean
  readonly rewarded: boolean
  readonly topic: Topic
}

export interface AIProvider {
  reply(context: DialogueContext): string | Promise<string>
}

type Script = Record<Exclude<Topic, 'place'> | 'returning' | 'more', string> & {
  place: Record<LocationId, string>
}

const scripts: Record<NpcId, Script> = {
  kenzo: {
    hello:
      'Cześć, jestem Kenzo! Miałem cię oprowadzić, ale zabrałem mapę nieba. Na Saturna trafimy bez problemu. Do kawiarni… już gorzej.',
    returning:
      'O, jesteś! Wpadłem na świetną zagadkę. Zapisałem ją sobie na łapie. A potem przeszedłem przez kałużę.',
    story:
      'Kiedy pierwszy raz zobaczyłem pierścienie Saturna przez teleskop, zaniemówiłem. Mochi do dziś uważa to za największy sukces astronomii.',
    more: 'Od tamtej pory noszę Saturna na szyi. Kiedyś przez godzinę szukałem go w trawie, a on cały czas dyndał mi pod nosem.',
    tip: 'Zajrzyj do kawiarni Biscuita. Tylko nie pytaj go o Wielki Wóz. To był niefortunny zbieg okoliczności i… głodu.',
    interests:
      'Lubię rysować mapy nieba! Wczoraj odkryłem gwiazdozbiór Łapy. Dziś odkryłem, że wystarczy przetrzeć okular.',
    activity:
      'Spróbujesz AstroQuizu? Sześć pytań, cztery trafienia i pierwsza nagroda jest twoja. W obserwatorium możesz też zerknąć przez teleskop.',
    place: {
      plaza:
        'To plac PawTown! Na północnym wschodzie jest moje obserwatorium. Sprawdziłem dwa razy. Za pierwszym dotarłem do kawiarni.',
      cafe: 'Jesteśmy w kawiarni Biscuita. Warto zerknąć na ciastka. Układają się w zadziwiająco znajomy wzór…',
      observatory:
        'Witaj w moim obserwatorium! Tu jest teleskop, tam mapa nieba. A pod mapą… o, moje notatki!',
    },
    unknown: 'Chyba zgubiłem wątek gdzieś za orbitą Saturna. Zapytaj o moje hobby albo o AstroQuiz.',
  },
  biscuit: {
    hello:
      'Cześć, jestem Biscuit! W mojej kawiarni zawsze jest jedno wolne krzesło. Dla kogoś, kto jeszcze nikogo tu nie zna.',
    returning:
      'Jak dobrze cię widzieć! Właśnie liczę, ile ciastek upiec na wieczór. Powiedzmy po dwa na nos i osobną blachę dla Kenza.',
    story:
      'Kiedy tu przyjechałem, znałem tylko przepis na rogaliki. Wystawiłem stolik, ktoś dostawił krzesło i tak jakoś minęło pięć lat.',
    more: 'To pierwsze krzesło przyniósł Mochi. Postawił je w najcichszym kącie i od razu zarezerwował. Na zawsze.',
    tip: 'Kruche gwiazdki! Kenzo ułożył z nich Wielki Wóz, a potem zjadł dyszel. Twierdził, że to zaćmienie. Całkowite.',
    interests:
      'Najbardziej lubię piec o świcie. Wystarczy uchylić okno, a zapach cynamonu budzi cały plac.',
    activity:
      'W kawiarni zamówisz coś przy ladzie albo usiądziesz przy stoliku. Jeśli brakuje ci monet, spróbuj AstroQuizu lub Bone Hunt.',
    place: {
      plaza:
        'Jesteśmy na placu PawTown. Widzisz kawiarnię w lewym górnym rogu? Właśnie tam studzą się moje kruche gwiazdki.',
      cafe: 'To moja kawiarnia. Przy ladzie znajdziesz menu, a przy stolikach zawsze jest miejsce na chwilę odpoczynku.',
      observatory:
        'Jesteśmy w obserwatorium Kenza. Zamiast czytać z gwiazd, wolę czytać przepisy. Ale co za widok!',
    },
    unknown: 'Tego przepisu jeszcze nie znam. Zapytaj o kawiarnię albo o to, co polecam.',
  },
  mochi: {
    hello: 'Mochi. Miło mi. Jeśli masz ochotę pomilczeć, takie rozmowy mogę prowadzić godzinami.',
    returning: 'Znowu ty. Dobrze. Z niektórymi cisza jest trochę niezręczna, a z tobą po prostu cicha.',
    story:
      'Wczoraj Kenzo pokazał mi wschód Księżyca. Powiedział tylko „popatrz”. Idealny wieczór. Nawet w towarzystwie.',
    more: 'Dziś Kenzo przyniósł dwie poduszki na ławkę. Usiadł. Nic nie powiedział. Uczy się.',
    tip: 'Nad stawem, na dole po prawej. Wieczorem widać gwiazdy bez zadzierania głowy. Czasem odpływają, ale to już sprawa kaczek.',
    interests:
      'Lubię długie spacery i szukanie kości. Zwłaszcza tych, które sam schowałem. Pamięć mam krótką. Nos dobry.',
    activity: 'Bone Hunt. Chowam kości w parku, ty szukasz. Podpowiem, gdzie zacząć. Pośpiech zbędny.',
    place: {
      plaza:
        'Plac PawTown. Na dole po lewej mój park. Na dole po prawej staw. Mój też, ale kaczki mają inne zdanie.',
      cafe: 'Kawiarnia Biscuita. Zajmuję stolik w kącie. Możesz się dosiąść.',
      observatory: 'Obserwatorium Kenza. Tu nawet planety krążą po cichu.',
    },
    unknown: 'Nie łapię. Zapytaj o park. Albo o kości.',
  },
}

export class ScriptedDialogProvider implements AIProvider {
  reply(context: DialogueContext): string {
    const { id, seen, rewarded, topic, location = 'plaza' } = context
    const script = scripts[id]
    if (topic === 'place') return script.place[location]
    if (topic === 'story' && context.returningToTopic) return script.more
    if (topic === 'activity' && id === 'kenzo' && rewarded)
      return 'Masz już nagrodę za AstroQuiz, ale możemy spróbować pobić rekord. Tylko znajdę kartki z pytaniami…'
    if (context.foundBones && id === 'mochi' && (topic === 'hello' || topic === 'activity'))
      return 'Dobry nos. Wszystkie kości znalezione. Jeszcze jedna runda Bone Hunt? Tym razem dla zabawy.'
    if (topic !== 'hello') return script[topic]
    if (id === 'biscuit' && context.lastOrder)
      return (
        'Jak miło znów cię widzieć! Na ostatnim rachunku mam „' +
        context.lastOrder +
        '”. Co podać tym razem?'
      )
    if (id === 'kenzo' && rewarded) {
      return 'Brawo za AstroQuiz! Jeszcze jedna runda? Monety były za pierwsze zwycięstwo. Teraz gramy o honor. Głównie mój.'
    }
    return seen ? script.returning : script.hello
  }
}

const provider = new ScriptedDialogProvider()

export function getDialogue(
  id: NpcId,
  seen: boolean,
  rewarded: boolean,
  topic: Topic,
  visit: Visit = {},
): string {
  return provider.reply({
    id,
    seen,
    rewarded: id === 'kenzo' && rewarded,
    topic,
    location: visit.location,
    returningToTopic: visit.returningToTopic,
    lastOrder: id === 'biscuit' ? visit.lastOrder : undefined,
    foundBones: id === 'mochi' && visit.foundBones,
  })
}
