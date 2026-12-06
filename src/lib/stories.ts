export type Story = { id: string; level: string; title: string; emoji: string; sentences: string[] };

export const stories: Story[] = [
  { id: "a1-market", level: "A1", title: "Amina at the Market", emoji: "🍅", sentences: [
    "Amina goes to the market every Saturday.",
    "She buys tomatoes, onions and bananas.",
    "The market is busy and loud.",
    "A man sells fresh bread near the door.",
    "Amina buys two loaves for her family.",
    "She is happy, and she walks home in the sun.",
  ]},
  { id: "a2-bus", level: "A2", title: "The Late Bus", emoji: "🚌", sentences: [
    "Yusuf was waiting at the bus stop at seven o'clock.",
    "The bus was late again, and it started to rain.",
    "An old woman next to him didn't have an umbrella.",
    "Yusuf shared his umbrella with her.",
    "When the bus finally arrived, she thanked him with a big smile.",
    "That small moment made his whole morning better.",
  ]},
  { id: "b1-interview", level: "B1", title: "The Job Interview", emoji: "💼", sentences: [
    "Hodan had been preparing for her first job interview for a week.",
    "She practised answering questions in front of the mirror every evening.",
    "On the day of the interview, her hands were shaking slightly.",
    "However, once the manager started asking questions, she felt more confident.",
    "She explained how she had organised a community event the year before.",
    "Two days later, she received an email offering her the position.",
  ]},
  { id: "b2-city", level: "B2", title: "A City That Never Sleeps", emoji: "🌃", sentences: [
    "When Abdi moved to the city, he was overwhelmed by the constant noise.",
    "Sirens, traffic and music seemed to follow him wherever he went.",
    "At first, he struggled to sleep and considered moving back home.",
    "Gradually, though, he began to appreciate the energy around him.",
    "He discovered late-night cafés where people from all over the world gathered.",
    "Within a year, the city he had once found exhausting had become his home.",
  ]},
  { id: "c1-letter", level: "C1", title: "The Unsent Letter", emoji: "✉️", sentences: [
    "Among her grandmother's belongings, Faduma found a letter that had never been sent.",
    "It was addressed to a man whose name nobody in the family seemed to recognise.",
    "The handwriting, elegant yet hurried, suggested it had been written in a moment of urgency.",
    "As she read, it became clear that her grandmother had once faced an agonising choice.",
    "She had chosen duty over desire, and the letter was her quiet farewell.",
    "Faduma folded it carefully, realising that every family carries stories it never tells.",
  ]},
  { id: "c2-memory", level: "C2", title: "On the Nature of Memory", emoji: "🧠", sentences: [
    "We tend to imagine memory as a faithful archive, meticulously preserving the past.",
    "In reality, each act of recollection subtly reconstructs the event it claims to retrieve.",
    "Details are embellished, omitted or borrowed, often without our slightest awareness.",
    "This malleability, unsettling as it may seem, is arguably what allows us to adapt.",
    "A memory that could never be revised would chain us to interpretations we have outgrown.",
    "Perhaps, then, forgetting is not a failure of the mind but one of its quieter achievements.",
  ]},
];
