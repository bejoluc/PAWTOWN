import type { Breed } from './breeds'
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

export type Topic = 'hello' | 'story' | 'tip'

export interface DialogueContext {
  readonly id: NpcId
  readonly seen: boolean
  readonly rewarded: boolean
  readonly topic: Topic
}

export interface AIProvider {
  reply(context: DialogueContext): string | Promise<string>
}

type Script = Record<Topic | 'returning', string>

const scripts: Record<NpcId, Script> = {
  kenzo: {
    hello:
      'Cześć, jestem Kenzo! Miałem cię oprowadzić, ale zabrałem mapę nieba. Na Saturna trafimy bez problemu. Do kawiarni… już gorzej.',
    returning:
      'O, jesteś! Wpadłem na świetną zagadkę. Zapisałem ją sobie na łapie. A potem przeszedłem przez kałużę.',
    story:
      'Kiedy pierwszy raz zobaczyłem pierścienie Saturna przez teleskop, zaniemówiłem. Mochi do dziś uważa to za największy sukces astronomii.',
    tip: 'Poszukaj Biscuita przy kawiarni po lewej. Tylko nie pytaj go o Wielki Wóz. To był niefortunny zbieg okoliczności i… głodu.',
  },
  biscuit: {
    hello:
      'Cześć, jestem Biscuit! W mojej kawiarni zawsze jest jedno wolne krzesło. Dla kogoś, kto jeszcze nikogo tu nie zna.',
    returning:
      'Jak dobrze cię widzieć! Właśnie liczę, ile ciastek upiec na wieczór. Powiedzmy po dwa na nos i osobną blachę dla Kenza.',
    story:
      'Kiedy tu przyjechałem, znałem tylko przepis na rogaliki. Wystawiłem stolik, ktoś dostawił krzesło i tak jakoś minęło pięć lat.',
    tip: 'Kruche gwiazdki! Kenzo ułożył z nich Wielki Wóz, a potem zjadł dyszel. Twierdził, że to zaćmienie. Całkowite.',
  },
  mochi: {
    hello: 'Mochi. Miło mi. Jeśli masz ochotę pomilczeć, takie rozmowy mogę prowadzić godzinami.',
    returning: 'Znowu ty. Dobrze. Z niektórymi cisza jest trochę niezręczna, a z tobą po prostu cicha.',
    story:
      'Wczoraj Kenzo pokazał mi wschód Księżyca. Powiedział tylko „popatrz”. Idealny wieczór. Nawet w towarzystwie.',
    tip: 'Nad stawem, na dole po prawej. Wieczorem widać gwiazdy bez zadzierania głowy. Czasem odpływają, ale to już sprawa kaczek.',
  },
}

export class ScriptedDialogProvider implements AIProvider {
  reply({ id, seen, rewarded, topic }: DialogueContext): string {
    const script = scripts[id]
    if (topic !== 'hello') return script[topic]
    if (id === 'kenzo' && rewarded) {
      return 'Brawo za AstroQuiz! Jeszcze jedna runda? Monety były za pierwsze zwycięstwo. Teraz gramy o honor. Głównie mój.'
    }
    return seen ? script.returning : script.hello
  }
}

const provider = new ScriptedDialogProvider()

export function getDialogue(id: NpcId, seen: boolean, rewarded: boolean, topic: Topic): string {
  return provider.reply({ id, seen, rewarded: id === 'kenzo' && rewarded, topic })
}
