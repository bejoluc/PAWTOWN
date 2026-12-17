import type { Breed } from '../breeds'

// Each answer casts one vote. Every breed appears six times across the quiz.
const rounds: readonly {
  prompt: string
  choices: readonly [string, Breed][]
}[] = [
  {
    prompt: 'Pierwszy dzień w PawTown! Od czego zaczynasz?',
    choices: [
      ['Witam się z sąsiadami.', 'golden'],
      ['Idę ścieżką za ostatnim domem.', 'husky'],
      ['Szukam mapy miasteczka.', 'border'],
      ['Łapię słońce na ławce.', 'pug'],
    ],
  },
  {
    prompt: 'Przy kawiarni gra zespół. Gdzie cię szukać?',
    choices: [
      ['Pod sceną. Tańczę na cztery lewe łapy.', 'corgi'],
      ['Z boku. Mam własną playlistę.', 'shiba'],
      ['Przy wejściu. Czekam na resztę.', 'shepherd'],
      ['Za kulisami. Tam jest ciekawiej.', 'dachshund'],
    ],
  },
  {
    prompt: 'Kenzo zgubił notes. Jak pomagasz?',
    choices: [
      ['Odtwarzam trasę Kenza.', 'border'],
      ['Rozpytuję znajomych.', 'golden'],
      ['Pytam, czy na nim nie siedzi.', 'corgi'],
      ['Zostaję z nim, aż się znajdzie.', 'shepherd'],
    ],
  },
  {
    prompt: 'Zaczyna padać. Masz parasol, ale…',
    choices: [
      ['…wolę schować się pod kocem.', 'pug'],
      ['…zrobię z niego łódkę.', 'dachshund'],
      ['…kałuże same się nie zbadają!', 'husky'],
      ['…lubię samotne spacery w deszczu.', 'shiba'],
    ],
  },
  {
    prompt: 'Co zawsze ląduje w twoim plecaku?',
    choices: [
      ['Latarka na nocne wyprawy.', 'husky'],
      ['Plastry dla całej ekipy.', 'shepherd'],
      ['Słuchawki z wyciszeniem.', 'shiba'],
      ['Smakołyki do podziału.', 'golden'],
    ],
  },
  {
    prompt: 'Biscuit szuka nazwy dla deseru. Twój pomysł?',
    choices: [
      ['Śniadanie o północy', 'dachshund'],
      ['Drzemka pod bezą', 'pug'],
      ['Sernik do kwadratu', 'border'],
      ['Łapamisu', 'corgi'],
    ],
  },
  {
    prompt: 'Masz wielki karton. Co z niego powstanie?',
    choices: [
      ['Kryjówka tylko dla mnie.', 'shiba'],
      ['Kostium tańczącego robota.', 'corgi'],
      ['Tajny tunel pod płotem.', 'dachshund'],
      ['Model rakiety w skali 1 do 20.', 'border'],
    ],
  },
  {
    prompt: 'Ktoś przynosi piłkę do parku. Co robisz?',
    choices: [
      ['Pilnuję, żeby każdy zagrał.', 'shepherd'],
      ['Kibicuję z koca.', 'pug'],
      ['Zwołuję drużynę.', 'golden'],
      ['Gonię za nią aż po horyzont.', 'husky'],
    ],
  },
  {
    prompt: 'W parku stoi tabliczka „Zakaz kopania”. I co teraz?',
    choices: [
      ['A na drugą stronę płotu zakaz sięga?', 'dachshund'],
      ['Ostrzegam ekipę. Może tu są kable?', 'shepherd'],
      ['Stawiam obok „Zakaz zakazów”.', 'corgi'],
      ['Świetnie, wyśpię się w ciszy.', 'pug'],
    ],
  },
  {
    prompt: 'Jakie zdjęcie trafi na twoją pocztówkę?',
    choices: [
      ['Samotny ślad łapy na piasku.', 'shiba'],
      ['Symetria rynku z lotu ptaka.', 'border'],
      ['Widok ze szczytu.', 'husky'],
      ['Cała paczka na pikniku.', 'golden'],
    ],
  },
  {
    prompt: 'O świcie budzi cię kogut. Co robisz?',
    choices: [
      ['Wyję z nim w duecie.', 'corgi'],
      ['Biegnę zobaczyć wschód słońca.', 'husky'],
      ['Nastawiam mu budzik na szesnastą.', 'dachshund'],
      ['Chowam nos pod poduszką.', 'pug'],
    ],
  },
  {
    prompt: 'Za co najbardziej ceni cię twoja paczka?',
    choices: [
      ['Umiem słuchać.', 'golden'],
      ['Mam własne zdanie.', 'shiba'],
      ['Zawsze mam plan B.', 'border'],
      ['Ze mną nikt nie zostaje w tyle.', 'shepherd'],
    ],
  },
]

export const personalityQuestions = rounds.map(({ prompt, choices }) => ({
  prompt,
  options: choices.map(([label]) => label),
}))

export function recommendBreed(answers: readonly number[]): Breed {
  if (!Array.isArray(answers) || answers.length !== rounds.length) {
    throw new RangeError('Expected one answer per personality question')
  }
  const votes = new Map<Breed, number>()
  let winner: Breed | undefined
  let highScore = 0
  for (const [index, round] of rounds.entries()) {
    const answer = answers[index]
    const choice = Number.isInteger(answer) && round.choices[answer]
    if (!choice) throw new RangeError('Invalid personality answer')
    const breed = choice[1]
    const score = (votes.get(breed) ?? 0) + 1
    votes.set(breed, score)
    // Break ties with the most recent vote among the leaders.
    if (score >= highScore) {
      winner = breed
      highScore = score
    }
  }
  if (!winner) throw new RangeError('No personality answers')
  return winner
}
