import type { VoiceId } from "./speech";

export type StoryTurn = {
  speaker: string;
  role: "narrator" | "character";
  text: string;
  voice?: VoiceId;
  pace: number;
  pauseAfter: number;
};
export type Story = { id: string; level: string; title: string; emoji: string; turns: StoryTurn[] };

function narrator(text: string, pauseAfter = 500): StoryTurn {
  return { speaker: "Narrator", role: "narrator", text, pace: 0.96, pauseAfter };
}

function character(speaker: string, text: string, voice: VoiceId, pace = 1, pauseAfter = 350): StoryTurn {
  return { speaker, role: "character", text, voice, pace, pauseAfter };
}

export const stories: Story[] = [
  {
    id: "a1-market", level: "A1", title: "Amina at the Market", emoji: "🍅",
    turns: [
      narrator("Amina lives near a busy market. Every Saturday morning, she walks there with a green bag. The sun is warm, and the street is full of people. Amina likes the colours, the smells and the friendly voices. Today, her mother needs food for a family lunch."),
      character("Amina", "Good morning, Mr Farah. I want tomatoes, onions and bananas, please. The tomatoes look very fresh today. How much are six tomatoes and four bananas?", "maya", 0.94),
      character("Mr Farah", "Good morning, Amina. Six tomatoes are two dollars, and four bananas are one dollar. The onions are one dollar too. You can have everything for four dollars.", "liam", 0.9),
      narrator("Amina opens her small purse and counts her money. She has exactly four dollars. Then she sees a little boy near the bread table. He looks worried. His blue bag is open, and two apples are on the ground."),
      character("Amina", "Hello. Are you okay? Here is one apple, and here is the other one. Is your bag broken? I can help you.", "maya", 0.92),
      character("Samir", "Thank you. My bag has a big hole. I cannot carry my bread and apples. My house is not far, but I do not want to drop my food again.", "noah", 1.04),
      narrator("Amina looks at her strong green bag. She needs it for her mother's food, but she wants to help. Mr Farah smiles and gives Samir a clean paper bag. It is not big, but it holds the bread and apples well."),
      character("Samir", "That is very kind. Thank you, Mr Farah. And thank you, Amina. My mother is waiting for this bread. We are going to eat breakfast together.", "noah", 1.04),
      character("Mr Farah", "Helping each other makes our market a good place. Amina, here are your vegetables and bananas. Tell your mother I said hello.", "liam", 0.9),
      narrator("Amina walks home slowly because her bag is heavy. At the door, her mother takes the tomatoes and smiles. Amina tells her about Samir, the broken bag and the kind shopkeeper. Her mother listens and puts a hand on Amina's shoulder."),
      character("Mother", "You bought everything we need, and you helped someone too. That is a very good morning. Now come inside. We can make lunch together.", "clara", 0.94),
      narrator("Soon the kitchen smells of onions and fresh bread. Amina washes the tomatoes while her mother cuts them. Outside, the market is still busy and loud. Inside their home, lunch is ready, and everyone has a place at the table."),
    ],
  },
  {
    id: "a2-bus", level: "A2", title: "The Late Bus", emoji: "🚌",
    turns: [
      narrator("Yusuf was waiting at the bus stop at seven o'clock on Monday morning. He had an important English class at eight, but the bus was late again. Dark clouds covered the sky, and a cold wind moved through the street."),
      character("Yusuf", "I should have left home earlier. If the bus does not come soon, I will miss the first part of my lesson. Today we are practising job interviews, and I really need that practice.", "liam", 0.96),
      narrator("A few drops of rain fell onto the pavement. An older woman was standing beside Yusuf with a shopping basket. She was wearing a light coat and did not have an umbrella. Yusuf opened his large black umbrella and moved closer to her."),
      character("Yusuf", "Excuse me, would you like to stand under my umbrella? There is enough room for both of us. The rain is getting heavier, and the bus may take another ten minutes.", "liam", 0.96),
      character("Hawa", "Thank you, young man. I was just thinking about my wet shopping! I am going to visit my daughter. She has a new baby, and I am taking her some breakfast.", "maya", 0.9),
      narrator("They talked while they waited. Hawa told Yusuf about her grandchildren, and he told her about his English class. The rain became louder, but the time seemed to pass more quickly. At last, the bus appeared at the end of the road."),
      character("Driver", "I am sorry for the delay. A tree had fallen across our usual road, so we had to take a longer route. Please step on carefully; the floor is wet.", "noah", 0.9),
      narrator("Yusuf let Hawa get on first and carried her basket up the steps. The bus was crowded, but a passenger moved her bag so that Hawa could sit down. Yusuf found a place near the window and checked the time. It was half past seven."),
      character("Hawa", "Yusuf, please do not worry about being late. You have already had a useful conversation in English this morning. Perhaps your teacher will count that as practice!", "maya", 0.9),
      character("Yusuf", "You are right. We have talked about travel, family and breakfast. That is more English than I usually speak before eight o'clock. Thank you for making the wait enjoyable.", "liam", 0.98),
      narrator("The bus stopped outside the college at ten minutes to eight. Yusuf held the umbrella while Hawa stepped down, because her daughter's house was just across the street. She thanked him again and waved as he hurried towards the college gate."),
      narrator("In class, Yusuf apologised and explained the delay. Then he described his conversation with Hawa. His teacher smiled and asked him to tell the whole class. By the end of the lesson, Yusuf had forgotten his worry about the late bus. A rainy wait had become his best speaking practice of the week."),
    ],
  },
  {
    id: "b1-interview", level: "B1", title: "The Job Interview", emoji: "💼",
    turns: [
      narrator("Hodan had been preparing for her first job interview for a week. The position was at a community centre that organised courses for young people. Although she had never worked in an office, she had helped at several local events. She hoped that experience would be useful."),
      character("Hodan", "Good morning. My name is Hodan Ali, and I am applying for the events assistant position. I am very interested in this role because I enjoy bringing people together and helping activities run smoothly.", "maya", 0.96),
      character("Mr Bennett", "Welcome, Hodan. Could you tell us about a time when you solved a difficult problem? We are particularly interested in how you work with other people.", "liam", 0.9),
      narrator("Hodan's hands were shaking slightly, but she took a slow breath before answering. She remembered a community festival the previous year. Two hours before it opened, the person responsible for the sound system had called to say that he was ill."),
      character("Hodan", "At first, everyone was worried because the speakers and musicians needed microphones. I made a list of people who might have equipment, and I asked three volunteers to contact them. Meanwhile, I spoke to the performers and changed the schedule.", "maya", 0.96),
      character("Ms Rahman", "What did you learn from that experience? Looking back, would you do anything differently?", "clara", 0.92),
      character("Hodan", "I learned that staying calm helps the whole team. I also learned to share information clearly, so nobody repeats the same task. Next time, I would prepare a backup list of equipment and contacts before the event.", "maya", 0.98),
      narrator("As the interview continued, Hodan began to feel more confident. She did not pretend to know everything. When the managers asked about computer software she had never used, she explained that she was willing to learn and gave an example of teaching herself a new skill."),
      character("Mr Bennett", "The job sometimes involves difficult conversations with visitors who are upset. How would you respond if someone complained loudly at the reception desk?", "liam", 0.9),
      character("Hodan", "I would listen without interrupting and make sure the person felt heard. Then I would explain what I could do immediately and when I would need a manager's help. I would stay polite, even if the person remained angry.", "maya", 0.96),
      narrator("At the end, Hodan asked about the centre's plans for the coming year. The managers described a new homework club and a weekend sports programme. She left the building feeling tired but pleased. Whether or not she got the job, she had answered honestly."),
      character("Hodan", "Two days later, Hodan received an email offering her the position. She read it twice before calling her sister. During the interview, she had imagined that confidence meant having no fear. Now she understood that it meant doing something valuable while you were still afraid.", "maya", 0.94),
    ],
  },
  {
    id: "b2-city", level: "B2", title: "A City That Never Sleeps", emoji: "🌃",
    turns: [
      narrator("When Abdi moved to the city, he was overwhelmed by the constant noise. Sirens, traffic and music seemed to follow him wherever he went. His apartment overlooked a road that remained busy long after midnight, and the lights outside turned his bedroom ceiling a restless orange."),
      character("Abdi", "I cannot understand how anyone concentrates here. Back home, I used to hear insects and the wind at night. Here, even the silence has an engine running somewhere inside it.", "liam", 0.94),
      character("Leila", "Give yourself more than a fortnight. You are not just learning new streets; your senses are learning what they can ignore. Have you found anywhere quiet yet?", "maya", 0.96),
      narrator("Leila, who lived on the floor below, had knocked on his door to return a wrongly delivered letter. She had moved from a coastal village six years earlier and remembered her own difficult first months. She suggested that they explore a café near the library the following evening."),
      character("Abdi", "I assumed a café would make the noise problem worse. Besides, I should finish unpacking. There are still three boxes in the hallway that I have deliberately avoided opening.", "liam", 0.94),
      character("Leila", "Those boxes will survive one evening without you. The café is run by an elderly couple who close at ten, and the library garden behind it is almost silent. You do not have to love the city tonight. Just find one corner that does not exhaust you.", "maya", 0.96),
      narrator("The café turned out to be small and warmly lit, with shelves of second-hand books between the tables. People were talking softly in several languages. Abdi ordered tea and noticed that, for the first time since arriving, he was listening to individual sounds rather than fighting the whole city."),
      character("Abdi", "Perhaps that is what has changed tonight. At home, every unfamiliar sound makes me feel I am in the wrong place. Here, I can hear cups, pages turning and someone laughing without feeling that any of it demands my attention.", "liam", 0.96),
      character("Leila", "Exactly. A city becomes manageable through small routines: a shopkeeper who recognises you, a bench you return to, a neighbour who asks how your week went. The crowds stop being one enormous crowd and become separate lives.", "maya", 0.96),
      narrator("Over the following months, Abdi built his own map of quiet places. He read in the library garden on Tuesdays, bought vegetables from the same Saturday stall and joined a running group before the roads became busy. He still disliked sirens, but they no longer defined the entire city."),
      character("Abdi", "I used to think home was somewhere that required no effort. Now I wonder whether it is somewhere you gradually learn to care for, and where other people gradually make room for you.", "liam", 0.94),
      narrator("A year after his arrival, Abdi received another letter addressed to a new neighbour. He carried it downstairs, introduced himself and invited the newcomer to the café. As they stepped into the noise together, he noticed the smell of coffee drifting from the corner and felt unexpectedly glad to be there."),
    ],
  },
  {
    id: "c1-letter", level: "C1", title: "The Unsent Letter", emoji: "✉️",
    turns: [
      narrator("Among her grandmother's belongings, Faduma found a letter that had never been sent. It lay beneath a bundle of photographs in a tin that had once contained tea. The envelope bore no stamp, only a name written in elegant but hurried ink: Elias Morgan."),
      character("Faduma", "Aunt Khadija, do you recognise this name? The paper feels incredibly thin, almost brittle. I do not want to unfold it if we might be intruding on something private.", "maya", 0.96),
      character("Khadija", "I remember hearing it once, when I was very young. My mother had been asking about the years before Grandma married. She became angry and told her never to mention Elias again. Of course, that only made the name impossible to forget.", "clara", 0.9),
      narrator("They sat beside the window while the afternoon traffic murmured below. Faduma had always imagined her grandmother as certain and composed, a woman who answered difficulties with practical instructions. The letter suggested a life that did not fit neatly into that memory."),
      character("Faduma", "She writes that she had intended to leave with him. There was a ship, a date and even an address where he would wait. Then she says she could not abandon her father after her mother's death. It sounds as though she was writing to justify a decision she had already made.", "maya", 0.94),
      character("Khadija", "Or to discover whether she truly believed the reasons she gave. People sometimes write most eloquently when they are arguing with themselves. Does she say why the letter was never sent?", "clara", 0.9),
      narrator("The final page offered no explanation. Elias was told not to reply, not to search for her and not to interpret her silence as indifference. Beneath that severe request, however, a sentence had been crossed out so heavily that its words could no longer be recovered."),
      character("Faduma", "I feel strangely disloyal reading it, yet knowing this makes her more understandable rather than less admirable. We celebrated everything she endured, but we never asked what she had wanted before endurance became necessary.", "maya", 0.94),
      character("Khadija", "Families prefer tidy virtues: sacrifice, loyalty, courage. Desire is harder to place because it reminds us that our relatives had futures which did not include us. Still, we should not turn one letter into the whole truth about her marriage.", "clara", 0.9),
      narrator("Faduma thought of her grandfather, who had died when she was twelve. She remembered him repairing radios at the kitchen table while her grandmother pretended not to watch him. Their affection had been quiet but unmistakable, expressed through shared routines rather than speeches."),
      character("Faduma", "Perhaps the letter is not evidence that she chose the wrong life. It only proves that the life she chose was not the only one she could imagine. Those are different things, although we often speak about regret as if they were identical.", "maya", 0.94),
      narrator("They returned the letter to its envelope without deciding whether anyone else should read it. Outside, the light had softened, and the ordinary evening demanded their attention. Faduma closed the tin carefully, aware that understanding another person does not always mean possessing every answer. Sometimes it means allowing their silence to remain complicated."),
    ],
  },
  {
    id: "c2-memory", level: "C2", title: "On the Nature of Memory", emoji: "🧠",
    turns: [
      narrator("At a small public lecture, three speakers had been asked to discuss whether memory could ever be trusted. The title promised a philosophical debate, yet the room contained people with plainly practical concerns: a teacher, a journalist, a retired judge and several students taking notes."),
      character("Dr Vale", "We tend to imagine memory as a faithful archive, meticulously preserving the past. In reality, each act of recollection reconstructs the event it claims to retrieve. Details are embellished, omitted or borrowed, often without our slightest awareness.", "clara", 0.9),
      character("Mr Okoro", "Your account makes memory sound less like an archive than a rumour repeated by an unreliable witness. If reconstruction is unavoidable, how can any of us defend the truth of what we remember?", "liam", 0.92),
      character("Dr Vale", "By abandoning the assumption that error and invention are the same thing. A reconstruction can preserve what matters while altering its surface. You may forget the precise words of an apology yet accurately remember that it repaired a friendship.", "clara", 0.9),
      narrator("A murmur passed through the audience. On the wall behind the speakers, a projected photograph showed a childhood kitchen: a wooden table, a yellow curtain and a clock without hands. Dr Vale explained that the clock had been digitally altered before the picture was shown."),
      character("Ms Sen", "But your experiment also reveals an ethical problem. If recollection is malleable, suggestion can become a form of authorship. Someone else may help write the past we then sincerely claim as our own.", "maya", 0.94),
      character("Mr Okoro", "And sincerity offers no protection against that authorship. In court, confidence is often persuasive precisely because it looks like accuracy. The witness who hesitates appears less credible than the witness whose story has become polished through repetition.", "liam", 0.92),
      character("Dr Vale", "Which is why humility should accompany conviction, not replace it. Remembering responsibly means distinguishing the core of an experience from the details we have supplied later, while remaining willing to let new evidence discomfort us.", "clara", 0.9),
      narrator("Ms Sen turned towards the altered photograph. She said the yellow curtain had reminded her of her aunt's house, although she could no longer say whether the resemblance was genuine. For a moment, the abstract argument acquired the intimate force of an object misplaced in time."),
      character("Ms Sen", "Perhaps forgetting also performs a service we rarely acknowledge. A memory that could never be revised would chain us to interpretations we have outgrown. I can recall an insult without continuing to believe the person who delivered it understood my worth.", "maya", 0.94),
      character("Mr Okoro", "Yet there are things a community must not forget, however inconvenient they become. Forgetting can release an individual from pain and release a society from responsibility. We need a distinction between mercy and erasure.", "liam", 0.92),
      narrator("When the discussion ended, nobody had produced the decisive definition the audience seemed to want. People gathered their coats and compared small uncertainties with one another. Dr Vale switched off the projector, erasing the kitchen from the wall. The image disappeared instantly, but its handless clock continued to trouble the room's recollections."),
    ],
  },
];
