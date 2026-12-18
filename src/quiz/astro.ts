// Fact checks and the source of each answer are recorded in docs/ASTRO_SOURCES.md.
export const ASTRO_PASS_SCORE = 4
export const ASTRO_REWARD = 20

const levels = ['Łatwe', 'Średnie', 'Trudne'] as const
const perLevel = 2
export const ASTRO_ROUND_SIZE = levels.length * perLevel

type Question = {
  prompt: string
  options: readonly [string, string, string]
  correct: number
  difficulty: (typeof levels)[number]
  comment: string
}

export const astroQuestions: readonly Question[] = [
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
  {
    prompt: 'Która planeta krąży najbliżej Słońca?',
    options: ['Mars', 'Wenus', 'Merkury'],
    correct: 2,
    difficulty: 'Łatwe',
    comment: 'Merkury to najmniejsza planeta naszego układu. Jest niewiele większy od Księżyca.',
  },
  {
    prompt: 'Czym jest Słońce?',
    options: ['Planetą', 'Gwiazdą', 'Kometą'],
    correct: 1,
    difficulty: 'Łatwe',
    comment: 'Nasza gwiazda ma już około 4,6 miliarda lat. Ciekawe, kto policzył wszystkie świeczki.',
  },
  {
    prompt: 'Która planeta Układu Słonecznego krąży najdalej od Słońca?',
    options: ['Neptun', 'Saturn', 'Uran'],
    correct: 0,
    difficulty: 'Łatwe',
    comment: 'Za orbitą Neptuna rozciąga się pas Kuipera. Tam też można znaleźć lodowe światy.',
  },
  {
    prompt: 'Które z tych ciał jest naturalnym satelitą Ziemi?',
    options: ['Słońce', 'Wenus', 'Księżyc'],
    correct: 2,
    difficulty: 'Łatwe',
    comment: 'Ziemia ma jeden księżyc. Czasem widzę dwa, ale wtedy drugi odbija się w stawie.',
  },
  {
    prompt: 'Jak nazywa się galaktyka, w której mieszkamy?',
    options: ['Droga Mleczna', 'Andromeda', 'Galaktyka Trójkąta'],
    correct: 0,
    difficulty: 'Łatwe',
    comment: 'Słońce leży w Ramieniu Oriona. Wreszcie wiem, co wpisać na kosmicznej pocztówce!',
  },
  {
    prompt: 'Ile planet jest w Układzie Słonecznym?',
    options: ['Siedem', 'Osiem', 'Dziewięć'],
    correct: 1,
    difficulty: 'Łatwe',
    comment: 'Osiem. Pluton należy do osobnej grupy planet karłowatych. Nadal mam go na mapie.',
  },
  {
    prompt: 'Czym jest Wielka Czerwona Plama na Jowiszu?',
    options: ['Burzą', 'Kraterem', 'Jeziorem lawy'],
    correct: 0,
    difficulty: 'Średnie',
    comment: 'Ta burza wiruje od setek lat. A ja już po godzinie deszczu tęsknię za spacerem.',
  },
  {
    prompt: 'Która planeta Układu Słonecznego jest najgorętsza?',
    options: ['Merkury', 'Wenus', 'Mars'],
    correct: 1,
    difficulty: 'Średnie',
    comment: 'Na powierzchni Wenus jest około 467°C. Nawet Biscuit nie rozgrzewa tak pieca!',
  },
  {
    prompt: 'Między orbitami których planet leży główny pas planetoid?',
    options: ['Wenus i Ziemi', 'Urana i Neptuna', 'Marsa i Jowisza'],
    correct: 2,
    difficulty: 'Średnie',
    comment: 'To tam krążą fragmenty materii, z których nigdy nie powstała jedna duża planeta.',
  },
  {
    prompt: 'Które dwie planety nie mają własnych księżyców?',
    options: ['Mars i Ziemia', 'Wenus i Mars', 'Merkury i Wenus'],
    correct: 2,
    difficulty: 'Średnie',
    comment: 'Każda z pozostałych sześciu planet ma przynajmniej jeden księżyc.',
  },
  {
    prompt: 'Który księżyc jest największy w Układzie Słonecznym?',
    options: ['Ganimedes', 'Tytan', 'Kallisto'],
    correct: 0,
    difficulty: 'Średnie',
    comment: 'Ganimedes okrąża Jowisza. Ma większą średnicę niż Merkury!',
  },
  {
    prompt: 'Wokół której planety krążą Fobos i Deimos?',
    options: ['Saturna', 'Marsa', 'Neptuna'],
    correct: 1,
    difficulty: 'Średnie',
    comment: 'To dwa małe księżyce Marsa. Na zdjęciach wyglądają jak ziemniaki. Zgłodniałem.',
  },
  {
    prompt: 'Jaki pierwiastek powstaje z wodoru w jądrze Słońca?',
    options: ['Tlen', 'Hel', 'Azot'],
    correct: 1,
    difficulty: 'Trudne',
    comment: 'Gdy jądra wodoru łączą się w jądra helu, uwalnia się energia. Stąd blask Słońca.',
  },
  {
    prompt: 'Ile ziemskich lat trwa w przybliżeniu jeden rok na Neptunie?',
    options: ['165 lat', '84 lata', '29 lat'],
    correct: 0,
    difficulty: 'Trudne',
    comment: 'Tyle trwa pełne okrążenie Słońca. Wyobrażasz sobie tak długo czekać na urodziny?',
  },
  {
    prompt: 'Który księżyc jest najbardziej aktywny wulkanicznie w Układzie Słonecznym?',
    options: ['Europa', 'Tryton', 'Io'],
    correct: 2,
    difficulty: 'Trudne',
    comment: 'Na Io, księżycu Jowisza, są setki wulkanów. Fontanny lawy sięgają dziesiątek kilometrów.',
  },
  {
    prompt: 'Która planeta karłowata jest największym obiektem głównego pasa planetoid?',
    options: ['Eris', 'Ceres', 'Pluton'],
    correct: 1,
    difficulty: 'Trudne',
    comment: 'W 2015 roku Dawn jako pierwsza sonda dotarła do planety karłowatej. Właśnie do Ceres!',
  },
  {
    prompt: 'Jak nazywa się największy księżyc Plutona?',
    options: ['Nix', 'Hydra', 'Charon'],
    correct: 2,
    difficulty: 'Trudne',
    comment: 'Charon ma mniej więcej połowę średnicy Plutona. Niezła para do wspólnego portretu.',
  },
  {
    prompt: 'Który z tych księżyców krąży przeciwnie do kierunku obrotu swojej planety?',
    options: ['Tryton', 'Ganimedes', 'Tytan'],
    correct: 0,
    difficulty: 'Trudne',
    comment: 'Tryton okrąża Neptuna po orbicie wstecznej. Być może kiedyś Neptun go przechwycił.',
  },
]

export function drawAstroRound(previous: readonly Question[] = [], random = Math.random) {
  const round: Question[] = []
  for (const level of levels) {
    const pool = astroQuestions.filter((q) => q.difficulty === level && !previous.includes(q))
    if (pool.length < perLevel) throw new RangeError('Not enough astronomy questions')
    for (let i = 0; i < perLevel; i++) {
      const index = Math.floor(random() * pool.length)
      round.push(pool.splice(index, 1)[0])
    }
  }
  return round
}

export function finishAstroQuiz(
  round: readonly Question[],
  answers: readonly number[],
  alreadyRewarded: boolean,
) {
  if (typeof alreadyRewarded !== 'boolean') throw new TypeError('Invalid reward state')
  if (round.length !== ASTRO_ROUND_SIZE || new Set(round).size !== ASTRO_ROUND_SIZE) {
    throw new RangeError('Invalid astronomy round')
  }
  if (!Array.isArray(answers) || answers.length !== ASTRO_ROUND_SIZE) {
    throw new RangeError('Expected one answer per astronomy question')
  }
  let score = 0
  for (const [index, question] of round.entries()) {
    if (
      !astroQuestions.includes(question) ||
      question.difficulty !== levels[Math.floor(index / perLevel)]
    ) {
      throw new RangeError('Invalid astronomy question')
    }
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
