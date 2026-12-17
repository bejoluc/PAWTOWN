// Fact checks and the source of each answer are recorded in docs/ASTRO_SOURCES.md.
export const ASTRO_PASS_SCORE = 4
export const ASTRO_REWARD = 20

export const astroQuestions: readonly {
  prompt: string
  options: readonly string[]
  correct: number
  difficulty: 'Łatwe' | 'Średnie' | 'Trudne'
  comment: string
}[] = [
  {
    prompt: 'Którą planetę nazywamy Czerwoną Planetą?',
    options: ['Wenus', 'Mars', 'Merkury'],
    correct: 1,
    difficulty: 'Łatwe',
    comment:
      'Mars jest czerwony, bo żelazo w jego pyle rdzewieje. Mój rower też nabiera marsjańskich barw.',
  },
  {
    prompt: 'Która planeta jest największa w Układzie Słonecznym?',
    options: ['Jowisz', 'Saturn', 'Neptun'],
    correct: 0,
    difficulty: 'Łatwe',
    comment: 'Średnica Jowisza to około 11 średnic Ziemi. A pełny obrót zajmuje mu niecałe 10 godzin!',
  },
  {
    prompt: 'Która planeta ma średnią gęstość mniejszą niż woda?',
    options: ['Neptun', 'Ziemia', 'Saturn'],
    correct: 2,
    difficulty: 'Średnie',
    comment: 'Saturn mógłby unosić się na wodzie. Od lat szukam odpowiednio dużej wanny.',
  },
  {
    prompt: 'Która planeta obraca się niemal na boku?',
    options: ['Merkury', 'Uran', 'Mars'],
    correct: 1,
    difficulty: 'Średnie',
    comment:
      'Równik Urana jest prawie prostopadły do płaszczyzny orbity. Wyobraź sobie toczącą się piłkę.',
  },
  {
    prompt: 'Która planeta obraca się wokół własnej osi dłużej, niż okrąża Słońce?',
    options: ['Ziemia', 'Mars', 'Wenus'],
    correct: 2,
    difficulty: 'Trudne',
    comment: 'Wenus obiega Słońce w około 225 ziemskich dni, a obraca się w 243. Dwa razy sprawdzałem.',
  },
  {
    prompt: 'Na którym księżycu pada deszcz z metanu?',
    options: ['Tytan', 'Europa', 'Io'],
    correct: 0,
    difficulty: 'Trudne',
    comment: 'Na Tytanie są nawet jeziora metanu i etanu. Zostanę jednak przy naszym stawie.',
  },
]

export function finishAstroQuiz(answers: readonly number[], alreadyRewarded: boolean) {
  if (typeof alreadyRewarded !== 'boolean') throw new TypeError('Invalid reward state')
  if (!Array.isArray(answers) || answers.length !== astroQuestions.length) {
    throw new RangeError('Expected one answer per astronomy question')
  }
  let score = 0
  for (const [index, question] of astroQuestions.entries()) {
    const answer = answers[index]
    if (!Number.isInteger(answer) || answer < 0 || answer >= question.options.length) {
      throw new RangeError('Invalid astronomy answer')
    }
    if (answer === question.correct) score++
  }
  const rewarded = alreadyRewarded || score >= ASTRO_PASS_SCORE
  return {
    score,
    rewarded,
    coinsEarned: rewarded && !alreadyRewarded ? ASTRO_REWARD : 0,
  }
}
