// Publication order, gallery copy and the exact story stop shown on entry.
// The full catalogue remains available to the editor and to --all-homes builds.
export const showcase = [
  {
    id: 'lakecabin', slug: 'chaudhry', beat: 'garden-camera',
    hook: 'Wildlife footage that stays at home',
    description: 'Noor points a camera across the lake. When swans glide past, Frigate saves the clip on the family’s Companion Core. Join her on the deck.',
  },
  {
    id: 'mesamariposa', slug: 'iyer', beat: 'records-trim',
    hook: 'A second life for a vinyl record',
    description: 'Ravi has digitised a record. At the turntable, see how he trims the recording in his browser with AudioMass, served from Companion Core.',
  },
  {
    id: 'studio-loft', slug: 'valdivia', beat: 'loft-wall',
    hook: 'A print studio with its own AI',
    description: 'Ximena needs the right paper texture for a poster. In the loft, she tries variations with ComfyUI running on her own Companion Core.',
  },
  {
    id: 'aurora', slug: 'halvorsen', beat: 'living-scene',
    hook: 'One tap dims the lights for movie night',
    description: 'The film is about to start. Mats taps once and the pendant lights dim. See how Home Assistant runs the scene on Companion Core without a cloud account.',
  },
  {
    id: 'seraphine', slug: 'brennan', beat: 'office-tuning',
    hook: 'One word finds the piano receipts',
    description: 'When did the piano last get tuned? In the library, a search for “tuning” finds the receipts that Paperless-ngx has indexed on Companion Core.',
  },
] as const;
