export const breeds = {
  golden: { name: 'Golden Retriever', title: 'Dusza towarzystwa' },
  shiba: { name: 'Shiba Inu', title: 'Indywidualista' },
  border: { name: 'Border Collie', title: 'Strateg' },
  husky: { name: 'Husky', title: 'Odkrywca' },
  dachshund: { name: 'Jamnik', title: 'Buntownik' },
  pug: { name: 'Mops', title: 'Mistrz relaksu' },
  shepherd: { name: 'Owczarek niemiecki', title: 'Strażnik' },
  corgi: { name: 'Corgi', title: 'Wesołek' },
} as const
export type Breed = keyof typeof breeds
export const breedIds = Object.keys(breeds) as Breed[]
