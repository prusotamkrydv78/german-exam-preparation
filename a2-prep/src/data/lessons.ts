// Real lessons: one small situation each, about 10 minutes. All texts are our own.
// The words of lesson 1, 2, … are the word lists of the stage (a1.ts), in the same order.
// Every line has its own recording, made by scripts/make-dialogues.py: record again after a change.
import type { Line } from "./hoeren";

/** English and Nepali. */
export type Pair = [en: string, ne: string];
export type Spoken = { who: string; v: "m" | "w"; de: string; t: Pair };
/** why: shown after the answer. o: the first option is the right one. */
export type Task = { why: Pair } & (
  | { k: "pick"; de: string; o: string[]; t?: Pair } // a sentence with ___
  | { k: "hear"; line: number; ask: Pair; o: (string | Pair)[] } // a line of the dialogue (from 1): German or translated options
  | { k: "order"; de: string; t: Pair } // put the words in order
  | { k: "write"; a: string[]; t: Pair } // write it in German
);
export type Place = "class" | "tea" | "office" | "evening" | "home" | "market"; // drawn in People.tsx
export type Lesson = {
  at: Place;
  title: string;
  place: Pair;
  talk: Spoken[];
  gist: { ask: Pair; o: Pair[] };
  rule: { title: string; text: Pair; ex: string[] }; // *marked* parts are highlighted
  tasks: Task[];
  say: { task: Pair; help: string[]; sample: string };
  can: Pair[];
};

const STAGE_101: Lesson[] = [
  {
    at: "class",
    title: "Hallo, ich heiße Anil!",
    place: ["It is the first day of the German course in Kathmandu. Anil sits down next to a new student.", "काठमाडौँमा जर्मन कोर्सको पहिलो दिन हो। अनिल एक जना नयाँ विद्यार्थीको छेउमा बस्छन्।"],
    talk: [
      { who: "Anil", v: "m", de: "Hallo! Ich heiße Anil. Und du?", t: ["Hello! My name is Anil. And you?", "नमस्ते! मेरो नाम अनिल हो। अनि तिम्रो?"] },
      { who: "Maya", v: "w", de: "Hallo Anil! Ich heiße Maya.", t: ["Hello Anil! My name is Maya.", "नमस्ते अनिल! मेरो नाम माया हो।"] },
      { who: "Anil", v: "m", de: "Willkommen im Deutschkurs, Maya!", t: ["Welcome to the German course, Maya!", "जर्मन कोर्समा स्वागत छ, माया!"] },
      { who: "Maya", v: "w", de: "Danke, Anil!", t: ["Thank you, Anil!", "धन्यवाद, अनिल!"] },
    ],
    gist: { ask: ["What do Anil and Maya do?", "अनिल र माया के गर्छन्?"], o: [["They tell each other their names", "एकअर्कालाई आफ्नो नाम भन्छन्"], ["They buy something", "केही किन्छन्"], ["They say goodbye", "बिदा हुन्छन्"]] },
    rule: { title: "ich heiße, du heißt", text: ["The end of the verb changes with the person. With ich (I) it ends in -e: ich heiße. With du (you, to a friend) it is du heißt. In a question with a question word like wie, the verb comes right after it.", "व्यक्तिअनुसार क्रियाको अन्त्य बदलिन्छ। ich (म) सँग -e आउँछ: ich heiße। du (तिमी) सँग: du heißt। wie जस्तो प्रश्नवाचक शब्द भएको प्रश्नमा क्रिया त्यसको ठीक पछि आउँछ।"], ex: ["Ich heiß*e* Anil.", "Wie heiß*t* du?"] },
    tasks: [
      { k: "hear", line: 2, ask: ["Who is speaking?", "को बोल्दै छ?"], o: ["Maya", "Anil"], why: ["She says: Ich heiße Maya.", "उनी भन्छिन्: Ich heiße Maya."] },
      { k: "pick", de: "Ich ___ Maya.", o: ["heiße", "heißt"], why: ["With ich the verb ends in -e.", "ich सँग क्रियाको अन्त्यमा -e आउँछ।"] },
      { k: "pick", de: "Wie ___ du?", o: ["heißt", "heiße"], why: ["With du it is heißt.", "du सँग heißt हुन्छ।"] },
      { k: "hear", line: 3, ask: ["What is a good answer?", "राम्रो जवाफ कुन हो?"], o: ["Danke!", "Und du?", "Ich heiße."], why: ["He says welcome, so you thank him.", "उनले स्वागत गरे, त्यसैले धन्यवाद भनिन्छ।"] },
      { k: "order", de: "Hallo, ich heiße Anil.", t: ["Hello, my name is Anil.", "नमस्ते, मेरो नाम अनिल हो।"], why: ["The person comes first, then the verb: ich heiße.", "पहिले व्यक्ति, त्यसपछि क्रिया: ich heiße।"] },
      { k: "write", a: ["Ich heiße Maya", "Hallo, ich heiße Maya"], t: ["My name is Maya.", "मेरो नाम माया हो।"], why: ["ich and then heiße, with ß. You can also type ss.", "ich अनि heiße, ß सहित। ss पनि लेख्न सकिन्छ।"] },
    ],
    say: { task: ["Greet a new student, say your name and ask for theirs.", "नयाँ विद्यार्थीलाई अभिवादन गर्नुहोस्, आफ्नो नाम भन्नुहोस् र उनको नाम सोध्नुहोस्।"], help: ["Hallo!", "Ich heiße …", "Und du?"], sample: "Hallo! Ich heiße Anil. Und du?" },
    can: [["say hello and thank you", "अभिवादन गर्न र धन्यवाद भन्न"], ["say your name", "आफ्नो नाम भन्न"], ["ask a friend for their name", "साथीको नाम सोध्न"]],
  },
  {
    at: "tea",
    title: "Woher kommst du?",
    place: ["After the lesson Anil and Maya drink tea. They want to know more about each other.", "कक्षापछि अनिल र माया चिया पिउँछन्। उनीहरू एकअर्काको बारेमा अझ जान्न चाहन्छन्।"],
    talk: [
      { who: "Anil", v: "m", de: "Maya, woher kommst du?", t: ["Maya, where do you come from?", "माया, तिमी कहाँबाट आएकी हौ?"] },
      { who: "Maya", v: "w", de: "Ich komme aus Nepal. Und du?", t: ["I come from Nepal. And you?", "म नेपालबाट हुँ। अनि तिमी?"] },
      { who: "Anil", v: "m", de: "Ich komme auch aus Nepal. Wohnst du in Kathmandu?", t: ["I come from Nepal too. Do you live in Kathmandu?", "म पनि नेपालबाट हुँ। तिमी काठमाडौँमा बस्छौ?"] },
      { who: "Maya", v: "w", de: "Nein, ich wohne in Patan. Wo wohnst du?", t: ["No, I live in Patan. Where do you live?", "होइन, म पाटनमा बस्छु। तिमी कहाँ बस्छौ?"] },
      { who: "Anil", v: "m", de: "Ich wohne in Kathmandu. Und bald wohnen wir in Deutschland!", t: ["I live in Kathmandu. And soon we will live in Germany!", "म काठमाडौँमा बस्छु। अनि चाँडै हामी जर्मनीमा बस्नेछौँ!"] },
      { who: "Maya", v: "w", de: "Ja!", t: ["Yes!", "हो!"] },
    ],
    gist: { ask: ["Where does Maya live now?", "माया अहिले कहाँ बस्छिन्?"], o: [["In Patan", "पाटनमा"], ["In Kathmandu", "काठमाडौँमा"], ["In Germany", "जर्मनीमा"]] },
    rule: { title: "-e, -st, -t", text: ["Most verbs change in the same way: ich -e, du -st, er or a name -t. Woher asks where from, and the answer has aus. Wo asks where, and the answer has in.", "धेरैजसो क्रिया एउटै तरिकाले बदलिन्छन्: ich -e, du -st, er वा नाम -t। woher ले कहाँबाट सोध्छ, जवाफमा aus आउँछ। wo ले कहाँ सोध्छ, जवाफमा in आउँछ।"], ex: ["Ich komm*e* aus Nepal.", "Wo wohn*st* du?", "Anil wohn*t* in Kathmandu."] },
    tasks: [
      { k: "hear", line: 1, ask: ["What does Anil want to know?", "अनिल के जान्न चाहन्छन्?"], o: [["Where she comes from", "उनी कहाँबाट हुन्"], ["Where she lives", "उनी कहाँ बस्छिन्"], ["What her name is", "उनको नाम के हो"]], why: ["Woher means where from. Wo is only where.", "woher को अर्थ कहाँबाट हो। wo चाहिँ कहाँ मात्र हो।"] },
      { k: "pick", de: "Woher ___ du?", o: ["kommst", "komme", "kommt"], why: ["With du the verb ends in -st.", "du सँग क्रियाको अन्त्यमा -st आउँछ।"] },
      { k: "pick", de: "Maya ___ in Patan.", o: ["wohnt", "wohne", "wohnst"], why: ["With a name the verb ends in -t.", "नामसँग क्रियाको अन्त्यमा -t आउँछ।"] },
      { k: "pick", de: "Ich komme ___ Nepal.", o: ["aus", "in"], why: ["You come aus a country, but you live in it.", "देशबाट आउँदा aus, देशमा बस्दा in हुन्छ।"] },
      { k: "order", de: "Ich wohne in Kathmandu.", t: ["I live in Kathmandu.", "म काठमाडौँमा बस्छु।"], why: ["Person, verb, then the place. In Nepali the verb is last, in German it is second.", "व्यक्ति, क्रिया, त्यसपछि ठाउँ। नेपालीमा क्रिया अन्तिममा, जर्मनमा दोस्रो स्थानमा आउँछ।"] },
      { k: "write", a: ["Woher kommst du"], t: ["Where do you come from? (to a friend)", "तिमी कहाँबाट आएका हौ? (साथीलाई)"], why: ["The question word is first, then the verb: Woher kommst du?", "पहिले प्रश्नवाचक शब्द, त्यसपछि क्रिया: Woher kommst du?"] },
    ],
    say: { task: ["Say your name, where you come from and where you live.", "आफ्नो नाम, कहाँबाट हो र कहाँ बस्नुहुन्छ भन्नुहोस्।"], help: ["Ich heiße …", "Ich komme aus …", "Ich wohne in …"], sample: "Ich heiße Anil. Ich komme aus Nepal. Ich wohne in Kathmandu." },
    can: [["say where you come from", "कहाँबाट हो भन्न"], ["say where you live", "कहाँ बस्नुहुन्छ भन्न"], ["ask a friend the same", "साथीलाई त्यही सोध्न"]],
  },
  {
    at: "class",
    title: "Wer ist das?",
    place: ["The next day there are more people in the classroom. Maya does not know them yet.", "भोलिपल्ट कक्षामा अरू मान्छे पनि छन्। माया उनीहरूलाई अझै चिन्दिनन्।"],
    talk: [
      { who: "Maya", v: "w", de: "Entschuldigung, Anil. Wer ist das?", t: ["Excuse me, Anil. Who is that?", "माफ गर, अनिल। त्यो को हो?"] },
      { who: "Anil", v: "m", de: "Das ist Paul. Er ist aus London.", t: ["That is Paul. He is from London.", "त्यो पल हो। ऊ लन्डनबाट हो।"] },
      { who: "Maya", v: "w", de: "Und wer ist sie?", t: ["And who is she?", "अनि उनी को हुन्?"] },
      { who: "Anil", v: "m", de: "Das ist Lena. Sie ist aus Paris.", t: ["That is Lena. She is from Paris.", "उनी लेना हुन्। उनी पेरिसबाट हुन्।"] },
      { who: "Maya", v: "w", de: "Bist du auch neu hier?", t: ["Are you new here too?", "तिमी पनि यहाँ नयाँ हौ?"] },
      { who: "Anil", v: "m", de: "Ja, ich bin neu. Wir sind alle neu!", t: ["Yes, I am new. We are all new!", "हो, म नयाँ हुँ। हामी सबै नयाँ छौँ!"] },
    ],
    gist: { ask: ["What does Maya ask about?", "माया केको बारेमा सोध्छिन्?"], o: [["Two people in the room", "कोठामा भएका दुई जना"], ["The way to the station", "स्टेसन जाने बाटो"], ["The price of a book", "किताबको मूल्य"]] },
    rule: { title: "sein: ich bin, du bist, er ist, wir sind", text: ["The verb sein (to be) is special, so learn its forms by heart: ich bin, du bist, er ist, sie ist, wir sind. Er is for a man, sie is for a woman.", "sein (हुनु) क्रिया फरक छ, त्यसैले यसका रूप कण्ठ गर्नुहोस्: ich bin, du bist, er ist, sie ist, wir sind। पुरुषका लागि er, महिलाका लागि sie।"], ex: ["Ich *bin* neu.", "*Bist* du auch neu?", "Er *ist* aus London.", "Wir *sind* alle neu."] },
    tasks: [
      { k: "hear", line: 4, ask: ["Where is Lena from?", "लेना कहाँबाट हुन्?"], o: [["Paris", "पेरिस"], ["London", "लन्डन"], ["Berlin", "बर्लिन"]], why: ["You hear: Sie ist aus Paris.", "सुनिन्छ: Sie ist aus Paris."] },
      { k: "pick", de: "Ich ___ Maya.", o: ["bin", "bist", "ist"], why: ["ich bin means I am.", "ich bin को अर्थ म हुँ हो।"] },
      { k: "pick", de: "Das ist Paul. ___ ist aus London.", o: ["Er", "Sie", "Wir"], why: ["Paul is a man, so you say er.", "पल पुरुष हुन्, त्यसैले er भनिन्छ।"] },
      { k: "pick", de: "Wir ___ im Deutschkurs.", o: ["sind", "ist", "bin"], why: ["wir sind means we are.", "wir sind को अर्थ हामी छौँ हो।"] },
      { k: "order", de: "Bist du auch neu?", t: ["Are you new too?", "तिमी पनि नयाँ हौ?"], why: ["In a yes or no question the verb comes first.", "हो वा होइन जवाफ आउने प्रश्नमा क्रिया पहिले आउँछ।"] },
      { k: "write", a: ["Wer ist das"], t: ["Who is that?", "त्यो को हो?"], why: ["Wer means who. Be careful: it looks like English where.", "wer को अर्थ को हो। अङ्ग्रेजी where जस्तो देखिन्छ, तर फरक हो।"] },
    ],
    say: { task: ["Look at a photo of two people you know. Say who they are and where they are from.", "आफूले चिनेका दुई जनाको फोटो हेर्नुहोस्। उनीहरू को हुन् र कहाँबाट हुन् भन्नुहोस्।"], help: ["Das ist …", "Er ist aus …", "Sie ist aus …"], sample: "Das ist Paul. Er ist aus London. Das ist Lena. Sie ist aus Paris." },
    can: [["ask who somebody is", "कोही को हो भनेर सोध्न"], ["introduce other people", "अरूलाई चिनाउन"], ["use bin, bist, ist and sind", "bin, bist, ist र sind प्रयोग गर्न"]],
  },
  {
    at: "office",
    title: "Wie ist Ihr Name, bitte?",
    place: ["Anil needs a student card. He goes to the office of the school and talks to Frau Berger.", "अनिललाई विद्यार्थी कार्ड चाहिन्छ। उनी स्कुलको कार्यालय जान्छन् र फ्राउ बर्गरसँग कुरा गर्छन्।"],
    talk: [
      { who: "Frau Berger", v: "w", de: "Guten Tag! Wie ist Ihr Name, bitte?", t: ["Good day! What is your name, please?", "नमस्कार! तपाईंको नाम के हो?"] },
      { who: "Anil", v: "m", de: "Guten Tag! Mein Name ist Anil Rai.", t: ["Good day! My name is Anil Rai.", "नमस्कार! मेरो नाम अनिल राई हो।"] },
      { who: "Frau Berger", v: "w", de: "Rai? Ist das Ihr Vorname?", t: ["Rai? Is that your first name?", "राई? त्यो तपाईंको पहिलो नाम हो?"] },
      { who: "Anil", v: "m", de: "Nein, Rai ist mein Nachname. Mein Vorname ist Anil.", t: ["No, Rai is my last name. My first name is Anil.", "होइन, राई मेरो थर हो। मेरो पहिलो नाम अनिल हो।"] },
      { who: "Frau Berger", v: "w", de: "Woher kommen Sie, Herr Rai?", t: ["Where do you come from, Mr Rai?", "तपाईं कहाँबाट हुनुहुन्छ, राईजी?"] },
      { who: "Anil", v: "m", de: "Ich komme aus Nepal.", t: ["I come from Nepal.", "म नेपालबाट हुँ।"] },
    ],
    gist: { ask: ["Do Anil and Frau Berger know each other well?", "अनिल र फ्राउ बर्गर एकअर्कालाई राम्ररी चिन्छन्?"], o: [["No, they are polite and formal", "चिन्दैनन्, उनीहरू औपचारिक भाषा बोल्छन्"], ["Yes, they are old friends", "चिन्छन्, पुराना साथी हुन्"]] },
    rule: { title: "du or Sie?", text: ["Say du to friends, family and children, like तिमी. Say Sie to adults you don't know, like तपाईं. With Sie the verb ends in -en: Woher kommen Sie? This Sie always has a capital letter. Your is dein for du and Ihr for Sie.", "साथी, परिवार र बच्चालाई du भन्नुहोस्, जस्तै तिमी। नचिनेको वयस्कलाई Sie भन्नुहोस्, जस्तै तपाईं। Sie सँग क्रियाको अन्त्यमा -en आउँछ: Woher kommen Sie? यो Sie सधैँ ठूलो अक्षरले लेखिन्छ। तिम्रो भन्न dein, तपाईंको भन्न Ihr।"], ex: ["Woher komm*st du*?", "Woher komm*en Sie*?", "Wie ist *Ihr* Name?"] },
    tasks: [
      { k: "hear", line: 1, ask: ["What does Frau Berger ask for?", "फ्राउ बर्गर के सोध्छिन्?"], o: [["His name", "उनको नाम"], ["His country", "उनको देश"], ["His address", "उनको ठेगाना"]], why: ["Wie ist Ihr Name? is the formal question for a name.", "Wie ist Ihr Name? नाम सोध्ने औपचारिक प्रश्न हो।"] },
      { k: "pick", de: "Frau Berger, woher ___ Sie?", o: ["kommen", "kommst", "komme"], why: ["With the formal Sie the verb ends in -en.", "औपचारिक Sie सँग क्रियाको अन्त्यमा -en आउँछ।"] },
      { k: "pick", de: "Mein ___ ist Rai.", t: ["My last name is Rai.", "मेरो थर राई हो।"], o: ["Nachname", "Vorname"], why: ["The Vorname comes before (vor), the Nachname after (nach).", "Vorname अगाडि (vor) र Nachname पछाडि (nach) आउँछ।"] },
      { k: "hear", line: 5, ask: ["What is a good answer?", "राम्रो जवाफ कुन हो?"], o: ["Ich komme aus Nepal.", "Ich heiße Anil.", "Ja, bitte."], why: ["Woher asks where you come from.", "woher ले कहाँबाट हो भनेर सोध्छ।"] },
      { k: "order", de: "Wie ist Ihr Name?", t: ["What is your name? (formal)", "तपाईंको नाम के हो?"], why: ["Question word, verb, then the rest.", "प्रश्नवाचक शब्द, क्रिया, त्यसपछि बाँकी।"] },
      { k: "write", a: ["Mein Name ist Anil Rai", "Guten Tag, mein Name ist Anil Rai"], t: ["My name is Anil Rai.", "मेरो नाम अनिल राई हो।"], why: ["Mein Name ist … is a little more formal than Ich heiße …", "Mein Name ist … चाहिँ Ich heiße … भन्दा अलि औपचारिक हो।"] },
    ],
    say: { task: ["You are in an office. Greet the person, say your full name, and say which part is your first name.", "तपाईं कार्यालयमा हुनुहुन्छ। अभिवादन गर्नुहोस्, पूरा नाम भन्नुहोस्, र पहिलो नाम कुन हो भन्नुहोस्।"], help: ["Guten Tag!", "Mein Name ist …", "Mein Vorname ist …"], sample: "Guten Tag! Mein Name ist Anil Rai. Mein Vorname ist Anil." },
    can: [["talk politely to adults you don't know", "नचिनेका वयस्कसँग आदरपूर्वक बोल्न"], ["say your first and last name", "पहिलो नाम र थर भन्न"], ["choose between du and Sie", "du र Sie मध्ये छान्न"]],
  },
  {
    at: "evening",
    title: "Tschüss und gute Nacht!",
    place: ["It is evening. Anil leaves the school and meets Frau Berger at the door. Later he calls Maya.", "साँझ परेको छ। अनिल स्कुलबाट निस्कँदा ढोकामा फ्राउ बर्गरलाई भेट्छन्। पछि उनी मायालाई फोन गर्छन्।"],
    talk: [
      { who: "Frau Berger", v: "w", de: "Guten Abend, Herr Rai! Nepal ist ein schönes Land.", t: ["Good evening, Mr Rai! Nepal is a beautiful country.", "शुभ सन्ध्या, राईजी! नेपाल सुन्दर देश हो।"] },
      { who: "Anil", v: "m", de: "Danke! Auf Wiedersehen, Frau Berger!", t: ["Thank you! Goodbye, Mrs Berger!", "धन्यवाद! फेरि भेटौँला, फ्राउ बर्गर!"] },
      { who: "Frau Berger", v: "w", de: "Auf Wiedersehen, bis morgen!", t: ["Goodbye, see you tomorrow!", "फेरि भेटौँला, भोलि भेटौँ!"] },
      { who: "Maya", v: "w", de: "Tschüss, Anil! Gute Nacht!", t: ["Bye, Anil! Good night!", "बाई, अनिल! शुभ रात्री!"] },
      { who: "Anil", v: "m", de: "Tschüss, Maya! Bis morgen!", t: ["Bye, Maya! See you tomorrow!", "बाई, माया! भोलि भेटौँ!"] },
    ],
    gist: { ask: ["What time of day is it?", "दिनको कुन समय हो?"], o: [["Evening", "साँझ"], ["Morning", "बिहान"], ["Noon", "मध्याह्न"]] },
    rule: { title: "The right greeting", text: ["Guten Morgen is for the morning, Guten Tag for the day and Guten Abend for the evening. Gute Nacht is only for going to bed. Friends say Hallo and Tschüss. With Sie you say Guten Tag and Auf Wiedersehen.", "बिहान Guten Morgen, दिउँसो Guten Tag, साँझ Guten Abend। Gute Nacht सुत्ने बेलामा मात्र भनिन्छ। साथीलाई Hallo र Tschüss। Sie भन्ने मान्छेलाई Guten Tag र Auf Wiedersehen।"], ex: ["*Guten Morgen*, Frau Berger!", "*Auf Wiedersehen*, Herr Rai!", "*Tschüss*, Maya!"] },
    tasks: [
      { k: "hear", line: 4, ask: ["When do you say this?", "यो कहिले भनिन्छ?"], o: [["At night, to a friend", "राति, साथीलाई"], ["In the morning, to a teacher", "बिहान, शिक्षकलाई"]], why: ["Tschüss is for friends, and Gute Nacht for going to bed.", "Tschüss साथीलाई, Gute Nacht सुत्ने बेलामा भनिन्छ।"] },
      { k: "pick", de: "8:00 Uhr: Guten ___, Frau Berger!", o: ["Morgen", "Abend", "Nacht"], why: ["8:00 is in the morning. In the evening Germans write 20:00.", "8:00 बिहानको समय हो। साँझको ८ बजे जर्मनमा 20:00 लेखिन्छ।"] },
      { k: "pick", de: "Auf ___, Herr Rai!", o: ["Wiedersehen", "Tag", "Morgen"], why: ["Auf Wiedersehen means until we see each other again.", "Auf Wiedersehen को अर्थ फेरि भेटौँला हो।"] },
      { k: "hear", line: 5, ask: ["What is a good answer?", "राम्रो जवाफ कुन हो?"], o: ["Bis morgen, Anil!", "Guten Tag, Herr Rai!", "Ich heiße Maya."], why: ["Bis morgen means see you tomorrow.", "bis morgen को अर्थ भोलि भेटौँ हो।"] },
      { k: "order", de: "Nepal ist ein schönes Land.", t: ["Nepal is a beautiful country.", "नेपाल सुन्दर देश हो।"], why: ["The verb ist is in second place.", "ist क्रिया दोस्रो स्थानमा आउँछ।"] },
      { k: "write", a: ["Auf Wiedersehen, Frau Berger"], t: ["Goodbye, Mrs Berger! (formal)", "फेरि भेटौँला, फ्राउ बर्गर! (औपचारिक)"], why: ["You say Sie to Frau Berger, so Tschüss is too friendly.", "फ्राउ बर्गरलाई Sie भनिन्छ, त्यसैले Tschüss उपयुक्त हुँदैन।"] },
    ],
    say: { task: ["Meet Frau Berger in the morning: greet her, say your name and where you come from, and say goodbye.", "बिहान फ्राउ बर्गरलाई भेट्नुहोस्: अभिवादन गर्नुहोस्, आफ्नो नाम र कहाँबाट हो भन्नुहोस्, अनि बिदा हुनुहोस्।"], help: ["Guten Morgen, …", "Mein Name ist …", "Ich komme aus …", "Auf Wiedersehen!"], sample: "Guten Morgen, Frau Berger! Mein Name ist Anil Rai. Ich komme aus Nepal. Auf Wiedersehen!" },
    can: [["greet people at any time of day", "दिनको जुनसुकै समयमा अभिवादन गर्न"], ["say goodbye to friends and politely", "साथीसँग र आदरपूर्वक बिदा हुन"], ["have a first short talk in German", "जर्मनमा पहिलो छोटो कुराकानी गर्न"]],
  },
];

const STAGE_102: Lesson[] = [
  {
    at: "tea",
    title: "Wie ist deine Nummer?",
    place: ["Anil and Maya want to learn together at the weekend. Maya needs his phone number.", "अनिल र माया सप्ताहन्तमा सँगै पढ्न चाहन्छन्। मायालाई उनको फोन नम्बर चाहिन्छ।"],
    talk: [
      { who: "Maya", v: "w", de: "Anil, wie ist deine Telefonnummer?", t: ["Anil, what is your phone number?", "अनिल, तिम्रो फोन नम्बर के हो?"] },
      { who: "Anil", v: "m", de: "Meine Nummer ist null, eins, zwei, drei, vier.", t: ["My number is zero, one, two, three, four.", "मेरो नम्बर शून्य, एक, दुई, तीन, चार हो।"] },
      { who: "Maya", v: "w", de: "Und dann?", t: ["And then?", "अनि त्यसपछि?"] },
      { who: "Anil", v: "m", de: "Dann fünf, zwei, zwei.", t: ["Then five, two, two.", "त्यसपछि पाँच, दुई, दुई।"] },
      { who: "Maya", v: "w", de: "Danke! Ist das dein Handy?", t: ["Thank you! Is that your mobile phone?", "धन्यवाद! त्यो तिम्रो मोबाइल हो?"] },
      { who: "Anil", v: "m", de: "Ja, das ist mein Handy.", t: ["Yes, that is my mobile phone.", "हो, त्यो मेरो मोबाइल हो।"] },
    ],
    gist: { ask: ["What does Maya want?", "माया के चाहन्छिन्?"], o: [["Anil's phone number", "अनिलको फोन नम्बर"], ["A new phone", "नयाँ मोबाइल"], ["Anil's address", "अनिलको ठेगाना"]] },
    rule: { title: "Question word, then the verb", text: ["Many questions start with a question word: wie, wo, woher, wer or was. The verb always comes right after it. Wie ist deine Nummer? really says: how is your number? So don't use was here.", "धेरै प्रश्न wie, wo, woher, wer वा was जस्ता प्रश्नवाचक शब्दबाट सुरु हुन्छन्। क्रिया सधैँ त्यसको ठीक पछि आउँछ। नम्बर सोध्दा जर्मनमा wie भनिन्छ, was होइन।"], ex: ["*Wie ist* deine Telefonnummer?", "*Wo wohnst* du?", "*Wer ist* das?"] },
    tasks: [
      { k: "hear", line: 4, ask: ["Which numbers do you hear?", "कुन अङ्क सुनिन्छ?"], o: ["5 – 2 – 2", "4 – 2 – 2", "5 – 3 – 3"], why: ["You hear: fünf, zwei, zwei.", "सुनिन्छ: fünf, zwei, zwei."] },
      { k: "pick", de: "___ ist deine Telefonnummer?", o: ["Wie", "Was", "Wo"], why: ["For a number or a name you ask with wie.", "नम्बर वा नाम सोध्दा wie प्रयोग हुन्छ।"] },
      { k: "pick", de: "eins, zwei, ___, vier", o: ["drei", "fünf", "null"], why: ["1, 2, 3, 4: eins, zwei, drei, vier.", "१, २, ३, ४: eins, zwei, drei, vier."] },
      { k: "hear", line: 5, ask: ["What does Maya ask about?", "माया केको बारेमा सोध्छिन्?"], o: [["His mobile phone", "उनको मोबाइल"], ["His name", "उनको नाम"], ["His course", "उनको कोर्स"]], why: ["Das Handy is a mobile phone. It is not an English word with this meaning.", "das Handy को अर्थ मोबाइल हो। अङ्ग्रेजीमा यसको अर्थ फरक छ।"] },
      { k: "order", de: "Meine Nummer ist null, eins, zwei.", t: ["My number is zero, one, two.", "मेरो नम्बर शून्य, एक, दुई हो।"], why: ["First what you talk about, then the verb ist.", "पहिले विषय, त्यसपछि क्रिया ist।"] },
      { k: "write", a: ["Wie ist deine Telefonnummer", "Wie ist deine Nummer", "Wie ist deine Handynummer"], t: ["What is your phone number? (to a friend)", "तिम्रो फोन नम्बर के हो? (साथीलाई)"], why: ["Wie, then the verb ist, then deine Telefonnummer.", "पहिले wie, त्यसपछि क्रिया ist, अनि deine Telefonnummer।"] },
    ],
    say: { task: ["Say your phone number slowly, one number at a time. Then ask a friend for theirs.", "आफ्नो फोन नम्बर बिस्तारै, एक-एक अङ्क गरी भन्नुहोस्। त्यसपछि साथीको नम्बर सोध्नुहोस्।"], help: ["Meine Nummer ist …", "null, eins, zwei …", "Wie ist deine Nummer?"], sample: "Meine Nummer ist null, eins, zwei, drei, vier, fünf. Wie ist deine Nummer?" },
    can: [["count from zero to five", "शून्यदेखि पाँचसम्म गन्न"], ["give your phone number", "आफ्नो फोन नम्बर भन्न"], ["ask a friend for their number", "साथीको नम्बर सोध्न"]],
  },
  {
    at: "office",
    title: "Können Sie das buchstabieren?",
    place: ["Frau Berger writes Maya's name into the computer. She does not know how to spell it.", "फ्राउ बर्गर मायाको नाम कम्प्युटरमा लेख्दै छिन्। हिज्जे कसरी हो उनलाई थाहा छैन।"],
    talk: [
      { who: "Frau Berger", v: "w", de: "Wie ist Ihr Name, bitte?", t: ["What is your name, please?", "तपाईंको नाम के हो?"] },
      { who: "Maya", v: "w", de: "Mein Name ist Maya Gurung.", t: ["My name is Maya Gurung.", "मेरो नाम माया गुरुङ हो।"] },
      { who: "Frau Berger", v: "w", de: "Können Sie das buchstabieren?", t: ["Can you spell that?", "यसको हिज्जे भन्न सक्नुहुन्छ?"] },
      { who: "Maya", v: "w", de: "Ja, ich buchstabiere: G, U, R, U, N, G.", t: ["Yes, I'll spell it: G, U, R, U, N, G.", "हुन्छ, म हिज्जे भन्छु: G, U, R, U, N, G।"] },
      { who: "Frau Berger", v: "w", de: "Danke. Und wie ist Ihre E-Mail?", t: ["Thank you. And what is your e-mail?", "धन्यवाद। अनि तपाईंको इमेल के हो?"] },
      { who: "Maya", v: "w", de: "Maya, sechs, sieben, acht, at post Punkt de.", t: ["Maya, six, seven, eight, at post dot de.", "माया, छ, सात, आठ, एट पोस्ट डट डे।"] },
    ],
    gist: { ask: ["What does Frau Berger need?", "फ्राउ बर्गरलाई के चाहिन्छ?"], o: [["Maya's name and e-mail", "मायाको नाम र इमेल"], ["Maya's age", "मायाको उमेर"], ["Maya's book", "मायाको किताब"]] },
    rule: { title: "Spelling in German", text: ["Some letters sound different from English. A is said ah, E is eh, I is ee. J is yot, V is fow and W is veh. German has four more letters: Ä, Ö, Ü and ß. In an e-mail address the dot is Punkt.", "केही अक्षरको उच्चारण अङ्ग्रेजीभन्दा फरक हुन्छ। A आ, E ए, I ई, J योट, V फाउ, W वे। जर्मनमा थप चार अक्षर छन्: Ä, Ö, Ü र ß। इमेल ठेगानामा डटलाई Punkt भनिन्छ।"], ex: ["Ich buchstabier*e*: R, A, I.", "Buchstabier*en Sie* bitte!"] },
    tasks: [
      { k: "hear", line: 4, ask: ["Which name does Maya spell?", "माया कुन नामको हिज्जे भन्छिन्?"], o: ["Gurung", "Thapa", "Berger"], why: ["You hear G, U, R, U, N, G.", "G, U, R, U, N, G सुनिन्छ।"] },
      { k: "hear", line: 6, ask: ["Which numbers are in the e-mail?", "इमेलमा कुन अङ्क छन्?"], o: ["6 7 8", "5 6 7", "7 8 9"], why: ["You hear: sechs, sieben, acht.", "सुनिन्छ: sechs, sieben, acht."] },
      { k: "pick", de: "sieben, acht, ___, zehn", o: ["neun", "sechs", "null"], why: ["7, 8, 9, 10: neun is nine, and neu is new.", "७, ८, ९, १०: neun भनेको नौ हो, neu भनेको नयाँ।"] },
      { k: "pick", de: "Wie ist Ihre ___? Maya at post Punkt de.", o: ["E-Mail", "Telefonnummer", "Stadt"], why: ["at and Punkt belong to an e-mail address.", "at र Punkt इमेल ठेगानामा आउँछन्।"] },
      { k: "order", de: "Können Sie das buchstabieren?", t: ["Can you spell that? (formal)", "यसको हिज्जे भन्न सक्नुहुन्छ?"], why: ["können is in first place, the second verb buchstabieren is at the end.", "können पहिलो स्थानमा, दोस्रो क्रिया buchstabieren अन्त्यमा आउँछ।"] },
      { k: "write", a: ["Ich buchstabiere"], t: ["I spell", "म हिज्जे भन्छु"], why: ["With ich the verb ends in -e.", "ich सँग क्रियाको अन्त्यमा -e आउँछ।"] },
    ],
    say: { task: ["You are in an office. Say your last name and spell it. Then count from six to ten.", "तपाईं कार्यालयमा हुनुहुन्छ। आफ्नो थर भन्नुहोस् र हिज्जे गर्नुहोस्। त्यसपछि छदेखि दशसम्म गन्नुहोस्।"], help: ["Mein Name ist …", "Ich buchstabiere: …", "sechs, sieben, acht …"], sample: "Mein Name ist Rai. Ich buchstabiere: R, A, I. Sechs, sieben, acht, neun, zehn." },
    can: [["spell your name", "आफ्नो नामको हिज्जे भन्न"], ["count to ten", "दशसम्म गन्न"], ["give your e-mail address", "आफ्नो इमेल ठेगाना भन्न"]],
  },
  {
    at: "class",
    title: "Wie alt bist du?",
    place: ["In the break the students talk about their age. Lena wants to guess how old Anil is.", "विश्रामको समयमा विद्यार्थीहरू उमेरको कुरा गर्छन्। लेना अनिलको उमेर अनुमान गर्न चाहन्छिन्।"],
    talk: [
      { who: "Lena", v: "w", de: "Anil, wie alt bist du? Siebzehn?", t: ["Anil, how old are you? Seventeen?", "अनिल, तिमी कति वर्षका भयौ? सत्र?"] },
      { who: "Anil", v: "m", de: "Nein! Ich bin einundzwanzig Jahre alt.", t: ["No! I am twenty-one years old.", "होइन! म एक्काइस वर्षको हुँ।"] },
      { who: "Lena", v: "w", de: "Und du, Maya?", t: ["And you, Maya?", "अनि तिमी, माया?"] },
      { who: "Maya", v: "w", de: "Ich bin zwanzig.", t: ["I am twenty.", "म बीस वर्षकी हुँ।"] },
      { who: "Anil", v: "m", de: "Wir sind zwölf Studenten im Kurs.", t: ["We are twelve students in the course.", "हामी कोर्समा बाह्र जना विद्यार्थी छौँ।"] },
      { who: "Lena", v: "w", de: "Nein, dreizehn! Paul ist auch hier.", t: ["No, thirteen! Paul is here too.", "होइन, तेह्र! पल पनि यहीँ छ।"] },
    ],
    gist: { ask: ["What do they talk about first?", "उनीहरू पहिले केको कुरा गर्छन्?"], o: [["How old they are", "उनीहरूको उमेर"], ["What they eat", "उनीहरू के खान्छन्"], ["Where they live", "उनीहरू कहाँ बस्छन्"]] },
    rule: { title: "Numbers from 11, and age", text: ["Elf and zwölf are special. From 13 to 19 the ending is -zehn: dreizehn. From 21 you say the small number first: einundzwanzig is one and twenty. In sechzehn and siebzehn a part is missing. For your age, use sein: Ich bin zwanzig Jahre alt.", "elf र zwölf फरक छन्। १३ देखि १९ सम्म अन्त्यमा -zehn आउँछ: dreizehn। २१ देखि सानो अङ्क पहिले भनिन्छ: einundzwanzig भनेको एक र बीस। sechzehn र siebzehn मा केही अक्षर हराउँछन्। उमेर भन्दा sein प्रयोग गर्नुहोस्: Ich bin zwanzig Jahre alt."], ex: ["drei*zehn*", "*ein*und*zwanzig*", "Ich *bin* zwanzig Jahre alt."] },
    tasks: [
      { k: "hear", line: 2, ask: ["How old is Anil?", "अनिल कति वर्षका हुन्?"], o: ["21", "12", "20"], why: ["einundzwanzig: one and twenty, so 21.", "einundzwanzig: एक र बीस, त्यसैले २१।"] },
      { k: "pick", de: "16 = ___", o: ["sechzehn", "sechszehn", "siebzehn"], why: ["sechs loses its s: sechzehn.", "sechs को s हराउँछ: sechzehn."] },
      { k: "pick", de: "Ich ___ zwanzig Jahre alt.", o: ["bin", "habe", "heiße"], why: ["Age goes with sein, like in English: I am twenty.", "उमेर भन्दा sein आउँछ: ich bin."] },
      { k: "hear", line: 6, ask: ["How many students are there?", "कति जना विद्यार्थी छन्?"], o: ["13", "30", "12"], why: ["dreizehn is 13. The ending -zehn means plus ten.", "dreizehn भनेको १३ हो। -zehn को अर्थ थप दश हो।"] },
      { k: "order", de: "Wie alt bist du?", t: ["How old are you? (to a friend)", "तिमी कति वर्षका भयौ?"], why: ["wie alt stays together, then comes the verb.", "wie alt सँगै रहन्छ, त्यसपछि क्रिया आउँछ।"] },
      { k: "write", a: ["Ich bin zwanzig Jahre alt", "Ich bin zwanzig", "Ich bin 20 Jahre alt"], t: ["I am twenty years old.", "म बीस वर्षको हुँ।"], why: ["bin, then the number, then Jahre alt.", "bin, त्यसपछि सङ्ख्या, अनि Jahre alt।"] },
    ],
    say: { task: ["Say how old you are. Then ask a friend.", "आफ्नो उमेर भन्नुहोस्। त्यसपछि साथीलाई सोध्नुहोस्।"], help: ["Ich bin … Jahre alt.", "Und du?", "Wie alt bist du?"], sample: "Ich bin einundzwanzig Jahre alt. Und du? Wie alt bist du?" },
    can: [["say how old you are", "आफ्नो उमेर भन्न"], ["ask a friend's age", "साथीको उमेर सोध्न"], ["understand numbers up to 21", "२१ सम्मका सङ्ख्या बुझ्न"]],
  },
  {
    at: "office",
    title: "Wie ist Ihre Adresse?",
    place: ["Anil's student card is almost ready. Frau Berger still needs his address.", "अनिलको विद्यार्थी कार्ड लगभग तयार छ। फ्राउ बर्गरलाई अझै उनको ठेगाना चाहिन्छ।"],
    talk: [
      { who: "Frau Berger", v: "w", de: "Herr Rai, wie ist Ihre Adresse?", t: ["Mr Rai, what is your address?", "राईजी, तपाईंको ठेगाना के हो?"] },
      { who: "Anil", v: "m", de: "Meine Adresse ist Gartenstraße dreißig.", t: ["My address is Gartenstraße thirty.", "मेरो ठेगाना गार्टेनस्ट्रासे तीस हो।"] },
      { who: "Frau Berger", v: "w", de: "Ist die Zahl dreizehn oder dreißig?", t: ["Is the number thirteen or thirty?", "सङ्ख्या तेह्र हो कि तीस?"] },
      { who: "Anil", v: "m", de: "Dreißig. Drei, null.", t: ["Thirty. Three, zero.", "तीस। तीन, शून्य।"] },
      { who: "Frau Berger", v: "w", de: "Und die Stadt?", t: ["And the city?", "अनि सहर?"] },
      { who: "Anil", v: "m", de: "Die Stadt ist Kathmandu.", t: ["The city is Kathmandu.", "सहर काठमाडौँ हो।"] },
    ],
    gist: { ask: ["What does Frau Berger write down?", "फ्राउ बर्गर के लेख्छिन्?"], o: [["Where Anil lives", "अनिल कहाँ बस्छन्"], ["How old Anil is", "अनिल कति वर्षका हुन्"], ["What Anil eats", "अनिल के खान्छन्"]] },
    rule: { title: "Ihr Name, but Ihre Adresse", text: ["Your changes with the noun. Name is a der word: dein Name, Ihr Name. Adresse, Stadt and Straße are die words, so there is an extra -e: deine Adresse, Ihre Adresse. In an address the number comes after the street.", "तिम्रो/तपाईंको भन्ने शब्द नामअनुसार बदलिन्छ। Name der शब्द हो: dein Name, Ihr Name। Adresse, Stadt र Straße die शब्द हुन्, त्यसैले -e थपिन्छ: deine Adresse, Ihre Adresse। ठेगानामा सङ्ख्या सडकको नामपछि आउँछ।"], ex: ["Wie ist *Ihr* Name?", "Wie ist Ihr*e* Adresse?", "Mein*e* Stadt ist Kathmandu."] },
    tasks: [
      { k: "hear", line: 2, ask: ["Which number is it?", "कुन सङ्ख्या हो?"], o: ["30", "13", "3"], why: ["dreißig is 30 and dreizehn is 13. Listen to the end of the word.", "dreißig ३० र dreizehn १३ हो। शब्दको अन्त्य ध्यान दिएर सुन्नुहोस्।"] },
      { k: "pick", de: "Wie ist ___ Adresse, Frau Berger?", o: ["Ihre", "Ihr", "dein"], why: ["die Adresse needs -e, and to Frau Berger you say Ihre.", "die Adresse सँग -e चाहिन्छ, र फ्राउ बर्गरलाई Ihre भनिन्छ।"] },
      { k: "pick", de: "Kathmandu ist eine ___.", o: ["Stadt", "Straße", "Zahl"], why: ["die Stadt is a city, die Straße is a street.", "die Stadt सहर हो, die Straße सडक हो।"] },
      { k: "hear", line: 5, ask: ["What is a good answer?", "राम्रो जवाफ कुन हो?"], o: ["Kathmandu.", "Dreißig.", "Anil."], why: ["She asks for the city.", "उनी सहर सोध्छिन्।"] },
      { k: "order", de: "Meine Adresse ist Gartenstraße fünfzig.", t: ["My address is Gartenstraße 50.", "मेरो ठेगाना गार्टेनस्ट्रासे ५० हो।"], why: ["First the street, then the number.", "पहिले सडक, त्यसपछि सङ्ख्या।"] },
      { k: "write", a: ["Wie ist Ihre Adresse"], t: ["What is your address? (formal)", "तपाईंको ठेगाना के हो?"], why: ["Ihre with a capital I and with -e at the end.", "Ihre ठूलो I बाट सुरु हुन्छ र अन्त्यमा -e आउँछ।"] },
    ],
    say: { task: ["Say your street, the number and your city.", "आफ्नो सडक, घर नम्बर र सहर भन्नुहोस्।"], help: ["Meine Adresse ist …", "Die Stadt ist …", "dreißig, fünfzig"], sample: "Meine Adresse ist Gartenstraße dreißig. Die Stadt ist Kathmandu." },
    can: [["give your address", "आफ्नो ठेगाना भन्न"], ["hear the difference between 13 and 30", "१३ र ३० को फरक सुन्न"], ["ask politely for an address", "आदरपूर्वक ठेगाना सोध्न"]],
  },
  {
    at: "tea",
    title: "Sprichst du Deutsch?",
    place: ["Paul comes to the tea shop. He wants to know which languages the others speak.", "पल चिया पसलमा आउँछ। अरूले कुन-कुन भाषा बोल्छन् ऊ जान्न चाहन्छ।"],
    talk: [
      { who: "Paul", v: "m", de: "Maya, sprichst du Englisch?", t: ["Maya, do you speak English?", "माया, तिमी अङ्ग्रेजी बोल्छौ?"] },
      { who: "Maya", v: "w", de: "Ja, ich spreche Nepali und Englisch.", t: ["Yes, I speak Nepali and English.", "हो, म नेपाली र अङ्ग्रेजी बोल्छु।"] },
      { who: "Paul", v: "m", de: "Und Deutsch?", t: ["And German?", "अनि जर्मन?"] },
      { who: "Maya", v: "w", de: "Ein bisschen. Ich kenne schon hundert Wörter!", t: ["A little. I already know a hundred words!", "अलि-अलि। मलाई सय वटा शब्द आइसक्यो!"] },
      { who: "Paul", v: "m", de: "Super! Die Sprache hat aber viele tausend Wörter.", t: ["Great! But the language has many thousand words.", "राम्रो! तर यो भाषामा धेरै हजार शब्द छन्।"] },
      { who: "Maya", v: "w", de: "Oh nein!", t: ["Oh no!", "ओहो!"] },
    ],
    gist: { ask: ["What do Paul and Maya talk about?", "पल र माया केको कुरा गर्छन्?"], o: [["Languages", "भाषा"], ["Phone numbers", "फोन नम्बर"], ["Their families", "परिवार"]] },
    rule: { title: "Yes or no questions", text: ["When the answer is ja or nein, there is no question word and the verb comes first: Sprichst du Deutsch? The verb sprechen also changes its vowel: ich spreche, du sprichst, er spricht, but Sie sprechen.", "जवाफ ja वा nein हुने प्रश्नमा प्रश्नवाचक शब्द हुँदैन र क्रिया सबैभन्दा पहिले आउँछ: Sprichst du Deutsch? sprechen को स्वर पनि बदलिन्छ: ich spreche, du sprichst, er spricht, तर Sie sprechen।"], ex: ["*Sprichst* du Deutsch?", "*Sprechen* Sie Englisch?", "Maya spr*i*cht Nepali."] },
    tasks: [
      { k: "hear", line: 2, ask: ["Which languages does Maya speak?", "माया कुन भाषा बोल्छिन्?"], o: [["Nepali and English", "नेपाली र अङ्ग्रेजी"], ["Nepali and German", "नेपाली र जर्मन"], ["Only English", "अङ्ग्रेजी मात्र"]], why: ["You hear: Nepali und Englisch.", "सुनिन्छ: Nepali und Englisch."] },
      { k: "pick", de: "___ du Deutsch?", o: ["Sprichst", "Sprechen", "Spreche"], why: ["With du it is sprichst, with i.", "du सँग sprichst हुन्छ, i सहित।"] },
      { k: "pick", de: "Frau Berger, ___ Sie Englisch?", o: ["sprechen", "sprichst", "spricht"], why: ["With the formal Sie the verb ends in -en.", "औपचारिक Sie सँग क्रियाको अन्त्यमा -en आउँछ।"] },
      { k: "hear", line: 4, ask: ["How many words does Maya know?", "मायालाई कति शब्द आउँछ?"], o: ["100", "1000", "50"], why: ["hundert is 100, tausend is 1000.", "hundert १००, tausend १००० हो।"] },
      { k: "order", de: "Ich spreche Nepali und Englisch.", t: ["I speak Nepali and English.", "म नेपाली र अङ्ग्रेजी बोल्छु।"], why: ["Person, verb, then the languages.", "व्यक्ति, क्रिया, त्यसपछि भाषा।"] },
      { k: "write", a: ["Sprichst du Deutsch"], t: ["Do you speak German? (to a friend)", "तिमी जर्मन बोल्छौ? (साथीलाई)"], why: ["The verb is first. There is no extra word for do.", "क्रिया पहिले आउँछ। अङ्ग्रेजीको do जस्तो थप शब्द चाहिँदैन।"] },
    ],
    say: { task: ["Say which languages you speak. Then ask Frau Berger if she speaks English.", "तपाईं कुन भाषा बोल्नुहुन्छ भन्नुहोस्। त्यसपछि फ्राउ बर्गरलाई अङ्ग्रेजी बोल्नुहुन्छ कि भनेर सोध्नुहोस्।"], help: ["Ich spreche …", "ein bisschen Deutsch", "Sprechen Sie …?"], sample: "Ich spreche Nepali, Englisch und ein bisschen Deutsch. Sprechen Sie Englisch?" },
    can: [["say which languages you speak", "कुन भाषा बोल्नुहुन्छ भन्न"], ["ask a yes or no question", "हो वा होइन जवाफ आउने प्रश्न सोध्न"], ["use hundert and tausend", "hundert र tausend प्रयोग गर्न"]],
  },
];

const STAGE_103: Lesson[] = [
  {
    at: "home",
    title: "Das ist meine Familie",
    place: ["Anil visits Maya at home in Patan. There is a photo on the wall.", "अनिल पाटनमा मायाको घर जान्छन्। भित्तामा एउटा फोटो छ।"],
    talk: [
      { who: "Anil", v: "m", de: "Maya, ist das deine Familie?", t: ["Maya, is that your family?", "माया, यो तिम्रो परिवार हो?"] },
      { who: "Maya", v: "w", de: "Ja, das sind meine Eltern.", t: ["Yes, those are my parents.", "हो, यी मेरा आमाबुवा हुन्।"] },
      { who: "Anil", v: "m", de: "Wie heißt dein Vater?", t: ["What is your father's name?", "तिम्रो बुवाको नाम के हो?"] },
      { who: "Maya", v: "w", de: "Mein Vater heißt Hari. Er ist fünfzig Jahre alt.", t: ["My father's name is Hari. He is fifty years old.", "मेरो बुवाको नाम हरि हो। उहाँ पचास वर्षको हुनुहुन्छ।"] },
      { who: "Anil", v: "m", de: "Und deine Mutter?", t: ["And your mother?", "अनि तिम्री आमा?"] },
      { who: "Maya", v: "w", de: "Meine Mutter heißt Sita.", t: ["My mother's name is Sita.", "मेरी आमाको नाम सीता हो।"] },
    ],
    gist: { ask: ["What do they look at?", "उनीहरू के हेर्छन्?"], o: [["A photo of Maya's parents", "मायाका आमाबुवाको फोटो"], ["A photo of the school", "स्कुलको फोटो"], ["A map of Germany", "जर्मनीको नक्सा"]] },
    rule: { title: "mein Vater, meine Mutter", text: ["Every German noun is der, die or das. With der and das words you say mein and dein: mein Vater. With die words and with more than one person you say meine and deine: meine Mutter, meine Eltern.", "जर्मनमा हरेक नाम der, die वा das हुन्छ। der र das शब्दसँग mein र dein आउँछ: mein Vater। die शब्द र एकभन्दा बढी व्यक्तिसँग meine र deine: meine Mutter, meine Eltern।"], ex: ["*mein* Vater", "mein*e* Mutter", "mein*e* Eltern"] },
    tasks: [
      { k: "hear", line: 4, ask: ["How old is Maya's father?", "मायाका बुवा कति वर्षका हुनुहुन्छ?"], o: ["50", "15", "40"], why: ["fünfzig is 50, fünfzehn is 15.", "fünfzig ५०, fünfzehn १५ हो।"] },
      { k: "pick", de: "Das ist ___ Mutter.", o: ["meine", "mein"], why: ["die Mutter: a die word needs meine.", "die Mutter: die शब्दसँग meine आउँछ।"] },
      { k: "pick", de: "Wie heißt ___ Vater?", o: ["dein", "deine"], why: ["der Vater: a der word takes dein.", "der Vater: der शब्दसँग dein आउँछ।"] },
      { k: "pick", de: "Meine Mutter und mein Vater sind meine ___.", o: ["Eltern", "Familien", "Väter"], why: ["Eltern means both parents. It has no form for one.", "Eltern को अर्थ आमाबुवा दुवै हो। यसको एकवचन हुँदैन।"] },
      { k: "order", de: "Das sind meine Eltern.", t: ["These are my parents.", "यी मेरा आमाबुवा हुन्।"], why: ["For more than one person you say das sind.", "एकभन्दा बढी व्यक्तिका लागि das sind भनिन्छ।"] },
      { k: "write", a: ["Das ist meine Familie"], t: ["This is my family.", "यो मेरो परिवार हो।"], why: ["die Familie, so meine Familie.", "die Familie, त्यसैले meine Familie।"] },
    ],
    say: { task: ["Show a photo of your family. Say who your parents are.", "आफ्नो परिवारको फोटो देखाउनुहोस्। आमाबुवा को हुन् भन्नुहोस्।"], help: ["Das ist meine Familie.", "Mein Vater heißt …", "Meine Mutter heißt …"], sample: "Das ist meine Familie. Mein Vater heißt Hari. Meine Mutter heißt Sita." },
    can: [["show your family in a photo", "फोटोमा आफ्नो परिवार देखाउन"], ["name your parents", "आमाबुवाको नाम भन्न"], ["choose mein or meine", "mein वा meine छान्न"]],
  },
  {
    at: "tea",
    title: "Hast du Geschwister?",
    place: ["Anil and Lena drink tea. They talk about brothers and sisters.", "अनिल र लेना चिया पिउँछन्। उनीहरू दाजुभाइ र दिदीबहिनीको कुरा गर्छन्।"],
    talk: [
      { who: "Lena", v: "w", de: "Anil, hast du Geschwister?", t: ["Anil, do you have brothers and sisters?", "अनिल, तिम्रा दाजुभाइ दिदीबहिनी छन्?"] },
      { who: "Anil", v: "m", de: "Ja, ich habe eine Schwester. Und du?", t: ["Yes, I have a sister. And you?", "छन्, मेरी एउटी बहिनी छे। अनि तिम्रा?"] },
      { who: "Lena", v: "w", de: "Ich habe einen Bruder. Er ist sehr nett.", t: ["I have a brother. He is very nice.", "मेरो एउटा भाइ छ। ऊ धेरै राम्रो स्वभावको छ।"] },
      { who: "Anil", v: "m", de: "Wo wohnt dein Bruder?", t: ["Where does your brother live?", "तिम्रो भाइ कहाँ बस्छ?"] },
      { who: "Lena", v: "w", de: "Er wohnt in Berlin. Oma und Opa wohnen auch dort.", t: ["He lives in Berlin. Grandma and grandpa live there too.", "ऊ बर्लिनमा बस्छ। हजुरआमा र हजुरबुवा पनि त्यहीँ बस्नुहुन्छ।"] },
    ],
    gist: { ask: ["Who has a brother?", "कसको भाइ छ?"], o: [["Lena", "लेनाको"], ["Anil", "अनिलको"], ["Both", "दुवैको"]] },
    rule: { title: "haben: ich habe, du hast, er hat", text: ["The verb haben (to have) is special: ich habe, du hast, er hat, wir haben. In Nepali you say मेरो बहिनी छ, in German I have a sister. After haben, a der word takes einen: einen Bruder. A die word takes eine: eine Schwester.", "haben क्रिया फरक छ: ich habe, du hast, er hat, wir haben। नेपालीमा मेरो बहिनी छ भनिन्छ, जर्मनमा चाहिँ ich habe eine Schwester। haben पछि der शब्दसँग einen आउँछ: einen Bruder। die शब्दसँग eine: eine Schwester।"], ex: ["Ich *habe* eine Schwester.", "*Hast* du Geschwister?", "Lena *hat* einen Bruder."] },
    tasks: [
      { k: "hear", line: 2, ask: ["Who is in Anil's family?", "अनिलको परिवारमा को छ?"], o: [["A sister", "बहिनी"], ["A brother", "भाइ"], ["No brothers or sisters", "दाजुभाइ दिदीबहिनी छैनन्"]], why: ["You hear: eine Schwester.", "सुनिन्छ: eine Schwester."] },
      { k: "pick", de: "___ du Geschwister?", o: ["Hast", "Habe", "Hat"], why: ["With du it is hast.", "du सँग hast हुन्छ।"] },
      { k: "pick", de: "Lena ___ einen Bruder.", o: ["hat", "habe", "haben"], why: ["With a name it is hat.", "नामसँग hat हुन्छ।"] },
      { k: "hear", line: 5, ask: ["Who lives in Berlin?", "बर्लिनमा को बस्छ?"], o: [["Her brother and grandparents", "उनको भाइ र हजुरआमा-हजुरबुवा"], ["Only her brother", "भाइ मात्र"], ["Her parents", "उनका आमाबुवा"]], why: ["Oma und Opa are grandma and grandpa. Auch means also.", "Oma र Opa हजुरआमा र हजुरबुवा हुन्। auch को अर्थ पनि हो।"] },
      { k: "order", de: "Ich habe eine Schwester.", t: ["I have a sister.", "मेरी एउटी बहिनी छे।"], why: ["Person, then habe, then who.", "व्यक्ति, त्यसपछि habe, अनि को।"] },
      { k: "write", a: ["Hast du Geschwister"], t: ["Do you have brothers and sisters? (to a friend)", "तिम्रा दाजुभाइ दिदीबहिनी छन्? (साथीलाई)"], why: ["The verb hast comes first. Geschwister means both brothers and sisters.", "hast क्रिया पहिले आउँछ। Geschwister ले दाजुभाइ र दिदीबहिनी दुवै जनाउँछ।"] },
    ],
    say: { task: ["Say if you have brothers and sisters and where one of them lives. Then ask a friend.", "तपाईंका दाजुभाइ दिदीबहिनी छन् कि छैनन्, र एक जना कहाँ बस्छन् भन्नुहोस्। त्यसपछि साथीलाई सोध्नुहोस्।"], help: ["Ich habe einen Bruder.", "Ich habe eine Schwester.", "Hast du Geschwister?"], sample: "Ich habe einen Bruder und eine Schwester. Mein Bruder wohnt in Pokhara. Hast du Geschwister?" },
    can: [["talk about brothers and sisters", "दाजुभाइ दिदीबहिनीको कुरा गर्न"], ["use habe, hast and hat", "habe, hast र hat प्रयोग गर्न"], ["ask about somebody's family", "कसैको परिवारबारे सोध्न"]],
  },
  {
    at: "office",
    title: "Sind Sie verheiratet?",
    place: ["Paul fills in a form in the office. Then he sees a photo on Frau Berger's desk.", "पल कार्यालयमा फाराम भर्छ। त्यसपछि ऊ फ्राउ बर्गरको टेबलमा एउटा फोटो देख्छ।"],
    talk: [
      { who: "Frau Berger", v: "w", de: "Sind Sie verheiratet oder ledig?", t: ["Are you married or single?", "तपाईं विवाहित हुनुहुन्छ कि अविवाहित?"] },
      { who: "Paul", v: "m", de: "Ich bin ledig. Und Sie?", t: ["I am single. And you?", "म अविवाहित हुँ। अनि तपाईं?"] },
      { who: "Frau Berger", v: "w", de: "Ich bin verheiratet. Das ist mein Mann.", t: ["I am married. This is my husband.", "म विवाहित हुँ। यो मेरो श्रीमान् हो।"] },
      { who: "Paul", v: "m", de: "Haben Sie Kinder?", t: ["Do you have children?", "तपाईंका छोराछोरी छन्?"] },
      { who: "Frau Berger", v: "w", de: "Ja, wir haben eine Tochter und einen Sohn.", t: ["Yes, we have a daughter and a son.", "छन्, हाम्रा एक छोरी र एक छोरा छन्।"] },
      { who: "Paul", v: "m", de: "Wie alt ist das Kind hier?", t: ["How old is the child here?", "यहाँको बच्चा कति वर्षको हो?"] },
      { who: "Frau Berger", v: "w", de: "Das ist meine Tochter. Sie ist zehn.", t: ["That is my daughter. She is ten.", "त्यो मेरी छोरी हो। ऊ दश वर्षकी हो।"] },
    ],
    gist: { ask: ["Who is married?", "विवाहित को हो?"], o: [["Frau Berger", "फ्राउ बर्गर"], ["Paul", "पल"], ["Both", "दुवै"]] },
    rule: { title: "der, die, das", text: ["Learn every noun together with its article. For people it is often easy: der Mann, der Sohn, die Frau, die Tochter. But das Kind is for a boy or a girl. Mann also means husband, and Frau also means wife.", "हरेक नाम आफ्नो आर्टिकलसँगै सिक्नुहोस्। व्यक्तिका लागि प्रायः सजिलो छ: der Mann, der Sohn, die Frau, die Tochter। तर das Kind छोरा वा छोरी दुवैका लागि हो। Mann को अर्थ श्रीमान् र Frau को अर्थ श्रीमती पनि हो।"], ex: ["*der* Sohn", "*die* Tochter", "*das* Kind"] },
    tasks: [
      { k: "hear", line: 2, ask: ["Is Paul married?", "पल विवाहित हो?"], o: [["No, he is single", "होइन, अविवाहित हो"], ["Yes, he is married", "हो, विवाहित हो"]], why: ["ledig means single, verheiratet means married.", "ledig अविवाहित, verheiratet विवाहित हो।"] },
      { k: "hear", line: 5, ask: ["Which children does she have?", "उनका कुन छोराछोरी छन्?"], o: [["A daughter and a son", "एक छोरी र एक छोरा"], ["Two sons", "दुई छोरा"], ["Two daughters", "दुई छोरी"]], why: ["You hear: eine Tochter und einen Sohn.", "सुनिन्छ: eine Tochter und einen Sohn."] },
      { k: "pick", de: "___ Kind ist zehn Jahre alt.", o: ["Das", "Der", "Die"], why: ["It is always das Kind, for a boy and for a girl.", "छोरा होस् वा छोरी, सधैँ das Kind हुन्छ।"] },
      { k: "pick", de: "Das ist mein ___. Er heißt Peter.", o: ["Mann", "Frau", "Tochter"], why: ["mein and er show that it is a der word.", "mein र er ले यो der शब्द हो भन्ने देखाउँछन्।"] },
      { k: "order", de: "Sind Sie verheiratet?", t: ["Are you married? (formal)", "तपाईं विवाहित हुनुहुन्छ?"], why: ["A yes or no question starts with the verb.", "हो वा होइन जवाफ आउने प्रश्न क्रियाबाट सुरु हुन्छ।"] },
      { k: "write", a: ["Haben Sie Kinder"], t: ["Do you have children? (formal)", "तपाईंका छोराछोरी छन्?"], why: ["With Sie it is haben. Kinder is more than one Kind.", "Sie सँग haben हुन्छ। Kinder भनेको एकभन्दा बढी Kind हो।"] },
    ],
    say: { task: ["You are in an office. Say if you are married and if you have children.", "तपाईं कार्यालयमा हुनुहुन्छ। विवाहित हुनुहुन्छ कि, र छोराछोरी छन् कि भन्नुहोस्।"], help: ["Ich bin ledig.", "Ich bin verheiratet.", "Ich habe eine Tochter."], sample: "Ich bin verheiratet. Mein Mann heißt Hari. Wir haben eine Tochter." },
    can: [["say if you are married", "विवाहित हो कि होइन भन्न"], ["talk about children", "छोराछोरीको कुरा गर्न"], ["answer questions for a form", "फारामका प्रश्नको जवाफ दिन"]],
  },
  {
    at: "home",
    title: "Der Hund heißt Momo",
    place: ["Paul visits Maya. A dog runs to the door, and two children are playing.", "पल मायाको घर आउँछ। एउटा कुकुर ढोकामा दौडेर आउँछ, अनि दुई जना बच्चा खेलिरहेका छन्।"],
    talk: [
      { who: "Paul", v: "m", de: "Oh, ein Hund! Wie heißt er?", t: ["Oh, a dog! What is his name?", "ओहो, कुकुर! यसको नाम के हो?"] },
      { who: "Maya", v: "w", de: "Er heißt Momo. Wir haben auch eine Katze.", t: ["His name is Momo. We also have a cat.", "यसको नाम मोमो हो। हाम्रो बिरालो पनि छ।"] },
      { who: "Paul", v: "m", de: "Und wer ist das Mädchen?", t: ["And who is the girl?", "अनि त्यो केटी को हो?"] },
      { who: "Maya", v: "w", de: "Das ist Anu. Der Junge heißt Ravi.", t: ["That is Anu. The boy's name is Ravi.", "त्यो अनु हो। केटाको नाम रवि हो।"] },
      { who: "Paul", v: "m", de: "Wohnt ihr alle zusammen?", t: ["Do you all live together?", "तिमीहरू सबै सँगै बस्छौ?"] },
      { who: "Maya", v: "w", de: "Ja! Hier ist man nie allein.", t: ["Yes! Here you are never alone.", "हो! यहाँ कोही कहिल्यै एक्लो हुँदैन।"] },
    ],
    gist: { ask: ["What is Maya's home like?", "मायाको घर कस्तो छ?"], o: [["Full of people and animals", "मान्छे र जनावरले भरिएको"], ["Quiet and empty", "शान्त र खाली"], ["Very new", "एकदम नयाँ"]] },
    rule: { title: "ein Hund, er. eine Katze, sie", text: ["When you talk about something for the first time, say ein for der and das words and eine for die words. After that you can say er for der, sie for die and es for das words. So a dog is er and a cat is sie.", "कुनै कुराको पहिलो पटक चर्चा गर्दा der र das शब्दसँग ein, die शब्दसँग eine भनिन्छ। त्यसपछि der का लागि er, die का लागि sie, das का लागि es भन्न सकिन्छ। त्यसैले Hund का लागि er, Katze का लागि sie हुन्छ।"], ex: ["Das ist *ein* Hund. *Er* heißt Momo.", "Das ist ein*e* Katze. *Sie* ist alt."] },
    tasks: [
      { k: "hear", line: 2, ask: ["Which animals does the family have?", "परिवारसँग कुन जनावर छन्?"], o: [["A dog and a cat", "कुकुर र बिरालो"], ["Two dogs", "दुई कुकुर"], ["Only a cat", "बिरालो मात्र"]], why: ["Momo is the dog, and there is also eine Katze.", "Momo कुकुर हो, अनि eine Katze पनि छ।"] },
      { k: "pick", de: "Das ist ___ Katze.", o: ["eine", "ein"], why: ["die Katze is a die word, so eine.", "die Katze die शब्द हो, त्यसैले eine।"] },
      { k: "pick", de: "Der Hund ist nett. ___ heißt Momo.", o: ["Er", "Sie", "Es"], why: ["der Hund, so you say er.", "der Hund, त्यसैले er भनिन्छ।"] },
      { k: "pick", de: "Ravi ist ein ___.", o: ["Junge", "Mädchen", "Oma"], why: ["der Junge is a boy, das Mädchen is a girl.", "der Junge केटा, das Mädchen केटी हो।"] },
      { k: "order", de: "Wir wohnen alle zusammen.", t: ["We all live together.", "हामी सबै सँगै बस्छौँ।"], why: ["The verb wohnen is in second place.", "wohnen क्रिया दोस्रो स्थानमा आउँछ।"] },
      { k: "write", a: ["Ich wohne allein"], t: ["I live alone.", "म एक्लै बस्छु।"], why: ["allein means alone, zusammen means together.", "allein एक्लै, zusammen सँगै हो।"] },
    ],
    say: { task: ["Say who lives in your home. Do you have a dog or a cat?", "तपाईंको घरमा को-को बस्छन् भन्नुहोस्। कुकुर वा बिरालो छ?"], help: ["Wir wohnen zusammen.", "Ich wohne allein.", "Wir haben einen Hund."], sample: "Wir wohnen alle zusammen. Wir haben einen Hund und eine Katze. Der Hund heißt Momo." },
    can: [["say who you live with", "कोसँग बस्नुहुन्छ भन्न"], ["talk about a dog or a cat", "कुकुर वा बिरालोको कुरा गर्न"], ["use er and sie for things and animals", "वस्तु र जनावरका लागि er र sie प्रयोग गर्न"]],
  },
  {
    at: "evening",
    title: "Alles Gute zum Geburtstag!",
    place: ["It is Maya's birthday. In the evening Anil brings his friend Paul along.", "आज मायाको जन्मदिन हो। साँझ अनिल आफ्नो साथी पललाई लिएर आउँछन्।"],
    talk: [
      { who: "Anil", v: "m", de: "Alles Gute zum Geburtstag, Maya!", t: ["Happy birthday, Maya!", "जन्मदिनको शुभकामना, माया!"] },
      { who: "Maya", v: "w", de: "Danke! Das ist meine Freundin Lena.", t: ["Thank you! This is my friend Lena.", "धन्यवाद! यो मेरी साथी लेना हो।"] },
      { who: "Anil", v: "m", de: "Hallo Lena! Paul ist mein Freund.", t: ["Hello Lena! Paul is my friend.", "नमस्ते लेना! पल मेरो साथी हो।"] },
      { who: "Lena", v: "w", de: "Paul, was bist du von Beruf?", t: ["Paul, what is your job?", "पल, तिम्रो पेसा के हो?"] },
      { who: "Paul", v: "m", de: "Ich bin Koch. Ich arbeite in Kathmandu.", t: ["I am a cook. I work in Kathmandu.", "म भान्से हुँ। म काठमाडौँमा काम गर्छु।"] },
      { who: "Lena", v: "w", de: "Du bist noch jung und schon Koch? Super!", t: ["You are still young and already a cook? Great!", "तिमी अझै युवा छौ, अनि भान्से भइसक्यौ? राम्रो!"] },
    ],
    gist: { ask: ["Why do they meet?", "उनीहरू किन भेट्छन्?"], o: [["It is Maya's birthday", "मायाको जन्मदिन हो"], ["They go to work", "उनीहरू काममा जान्छन्"], ["Paul is leaving", "पल जाँदै छ"]] },
    rule: { title: "Freund, Freundin and jobs", text: ["Many words for women end in -in: der Freund, die Freundin, der Lehrer, die Lehrerin. For your job you say Ich bin Koch, without ein. Arbeiten gets an extra e: du arbeitest, er arbeitet.", "महिलाका लागि धेरै शब्दको अन्त्यमा -in आउँछ: der Freund, die Freundin, der Lehrer, die Lehrerin। पेसा भन्दा ein चाहिँदैन: Ich bin Koch। arbeiten मा थप e आउँछ: du arbeitest, er arbeitet।"], ex: ["die Freund*in*", "Ich *bin Koch*.", "Paul arbeit*et* in Kathmandu."] },
    tasks: [
      { k: "hear", line: 1, ask: ["When do you say this?", "यो कहिले भनिन्छ?"], o: [["On a birthday", "जन्मदिनमा"], ["In the morning", "बिहान"], ["When you leave", "बिदा हुँदा"]], why: ["Geburtstag is a birthday.", "Geburtstag को अर्थ जन्मदिन हो।"] },
      { k: "pick", de: "Lena ist meine ___.", o: ["Freundin", "Freund", "Bruder"], why: ["Lena is a woman, so Freundin with -in.", "लेना महिला हुन्, त्यसैले -in सहित Freundin।"] },
      { k: "hear", line: 5, ask: ["What is Paul's job?", "पलको पेसा के हो?"], o: [["Cook", "भान्से"], ["Teacher", "शिक्षक"], ["Doctor", "डाक्टर"]], why: ["Koch is a cook.", "Koch को अर्थ भान्से हो।"] },
      { k: "pick", de: "Paul ___ in Kathmandu.", o: ["arbeitet", "arbeite", "arbeitest"], why: ["With a name the ending is -t, and here an extra e comes before it.", "नामसँग अन्त्यमा -t आउँछ, यहाँ त्यसअघि थप e पनि आउँछ।"] },
      { k: "order", de: "Was bist du von Beruf?", t: ["What is your job? (to a friend)", "तिम्रो पेसा के हो?"], why: ["Question word, verb, person. von Beruf comes at the end.", "प्रश्नवाचक शब्द, क्रिया, व्यक्ति। von Beruf अन्त्यमा आउँछ।"] },
      { k: "write", a: ["Alles Gute zum Geburtstag"], t: ["Happy birthday!", "जन्मदिनको शुभकामना!"], why: ["Learn it as one piece: Alles Gute zum Geburtstag!", "यसलाई एउटै वाक्यांशका रूपमा सिक्नुहोस्: Alles Gute zum Geburtstag!"] },
    ],
    say: { task: ["Introduce a friend: name, age and job.", "एक जना साथीलाई चिनाउनुहोस्: नाम, उमेर र पेसा।"], help: ["Das ist mein Freund …", "Das ist meine Freundin …", "Er arbeitet in …"], sample: "Das ist mein Freund Paul. Er ist noch jung. Er ist Koch und arbeitet in Kathmandu." },
    can: [["wish somebody a happy birthday", "जन्मदिनको शुभकामना दिन"], ["introduce a friend", "साथीलाई चिनाउन"], ["ask about a job and say yours", "पेसा सोध्न र आफ्नो भन्न"]],
  },
];

const STAGE_104: Lesson[] = [
  {
    at: "home",
    title: "Was isst du zum Frühstück?",
    place: ["It is morning in Patan. Lena slept at Maya's home. Now they want to have breakfast.", "पाटनमा बिहान भयो। लेना राति मायाको घरमा बसेकी थिइन्। अब उनीहरू बिहानको खाजा खान चाहन्छन्।"],
    talk: [
      { who: "Maya", v: "w", de: "Guten Morgen, Lena! Was isst du zum Frühstück?", t: ["Good morning, Lena! What do you eat for breakfast?", "शुभ प्रभात, लेना! तिमी बिहानको खाजामा के खान्छौ?"] },
      { who: "Lena", v: "w", de: "Ich esse Brot mit Butter und Käse.", t: ["I eat bread with butter and cheese.", "म बटर र चिजसँग पाउरोटी खान्छु।"] },
      { who: "Maya", v: "w", de: "Isst du auch ein Ei?", t: ["Do you eat an egg too?", "अन्डा पनि खान्छौ?"] },
      { who: "Lena", v: "w", de: "Ja, bitte! Und was trinkst du?", t: ["Yes, please! And what do you drink?", "हुन्छ, देऊ न! अनि तिमी के पिउँछौ?"] },
      { who: "Maya", v: "w", de: "Ich trinke Tee.", t: ["I drink tea.", "म चिया पिउँछु।"] },
    ],
    gist: { ask: ["Which meal is it?", "यो कुन बेलाको खाना हो?"], o: [["Breakfast", "बिहानको खाजा"], ["Lunch", "दिउँसोको खाना"], ["Dinner", "बेलुकाको खाना"]] },
    rule: { title: "ich esse, du isst, er isst", text: ["Essen changes its vowel, like sprechen: ich esse, du isst, er isst, wir essen. Trinken is regular: ich trinke, du trinkst, er trinkt. Mit means with: Brot mit Käse.", "essen को स्वर sprechen जस्तै बदलिन्छ: ich esse, du isst, er isst, wir essen। trinken नियमित छ: ich trinke, du trinkst, er trinkt। mit को अर्थ सँग हो: Brot mit Käse।"], ex: ["Ich *e*sse Brot.", "Was *i*sst du?", "Maya trink*t* Tee."] },
    tasks: [
      { k: "hear", line: 2, ask: ["What does Lena eat?", "लेना के खान्छिन्?"], o: [["Bread with butter and cheese", "बटर र चिजसँग पाउरोटी"], ["Rice with vegetables", "तरकारीसँग भात"], ["Only bread", "पाउरोटी मात्र"]], why: ["You hear: Brot mit Butter und Käse.", "सुनिन्छ: Brot mit Butter und Käse."] },
      { k: "pick", de: "Was ___ du zum Frühstück?", o: ["isst", "esse", "esst"], why: ["With du the e becomes i: du isst.", "du सँग e बदलिएर i हुन्छ: du isst."] },
      { k: "pick", de: "Ich ___ Tee.", o: ["trinke", "trinkst", "trinkt"], why: ["With ich the verb ends in -e.", "ich सँग क्रियाको अन्त्यमा -e आउँछ।"] },
      { k: "hear", line: 3, ask: ["What does Maya offer?", "माया के खान दिन खोज्छिन्?"], o: [["An egg", "अन्डा"], ["Cheese", "चिज"], ["Milk", "दूध"]], why: ["das Ei is an egg. It sounds like the English word eye.", "das Ei को अर्थ अन्डा हो। उच्चारण आइ जस्तो हुन्छ।"] },
      { k: "order", de: "Ich esse Brot mit Käse.", t: ["I eat bread with cheese.", "म चिजसँग पाउरोटी खान्छु।"], why: ["The verb is second, in Nepali it is last.", "जर्मनमा क्रिया दोस्रो स्थानमा, नेपालीमा अन्तिममा आउँछ।"] },
      { k: "write", a: ["Was trinkst du"], t: ["What do you drink? (to a friend)", "तिमी के पिउँछौ? (साथीलाई)"], why: ["Question word, then the verb with -st.", "पहिले प्रश्नवाचक शब्द, त्यसपछि -st भएको क्रिया।"] },
    ],
    say: { task: ["Say what you eat and drink for breakfast. Then ask a friend.", "बिहानको खाजामा के खानुहुन्छ र के पिउनुहुन्छ भन्नुहोस्। त्यसपछि साथीलाई सोध्नुहोस्।"], help: ["Ich esse …", "Ich trinke …", "Was isst du zum Frühstück?"], sample: "Ich esse Brot mit Butter und ein Ei. Ich trinke Tee. Was isst du zum Frühstück?" },
    can: [["say what you eat for breakfast", "बिहानको खाजामा के खानुहुन्छ भन्न"], ["ask what a friend eats and drinks", "साथी के खान्छ र पिउँछ भनेर सोध्न"], ["use esse and isst", "esse र isst प्रयोग गर्न"]],
  },
  {
    at: "tea",
    title: "Ich möchte einen Kaffee",
    place: ["Anil and Paul sit in a café. They tell each other what they would like.", "अनिल र पल क्याफेमा बसेका छन्। उनीहरू आफूलाई के चाहिन्छ भन्छन्।"],
    talk: [
      { who: "Paul", v: "m", de: "Was möchtest du trinken, Anil?", t: ["What would you like to drink, Anil?", "तिमी के पिउन चाहन्छौ, अनिल?"] },
      { who: "Anil", v: "m", de: "Ich möchte einen Kaffee mit Milch.", t: ["I would like a coffee with milk.", "मलाई दूध हालेको एउटा कफी चाहिन्छ।"] },
      { who: "Paul", v: "m", de: "Mit Zucker?", t: ["With sugar?", "चिनी हालेर?"] },
      { who: "Anil", v: "m", de: "Nein, danke. Und du?", t: ["No, thank you. And you?", "पर्दैन, धन्यवाद। अनि तिमी?"] },
      { who: "Paul", v: "m", de: "Ich möchte einen Tee und ein Wasser.", t: ["I would like a tea and a water.", "मलाई एउटा चिया र एउटा पानी चाहिन्छ।"] },
      { who: "Anil", v: "m", de: "Und einen Kuchen, bitte!", t: ["And a cake, please!", "अनि एउटा केक पनि!"] },
    ],
    gist: { ask: ["What are they doing?", "उनीहरू के गर्दै छन्?"], o: [["Choosing drinks and cake", "पिउने कुरा र केक छान्दै"], ["Cooking a meal", "खाना पकाउँदै"], ["Paying the bill", "बिल तिर्दै"]] },
    rule: { title: "ich möchte einen, eine, ein", text: ["Ich möchte is the polite way to say what you want. After it, der words take einen: der Kaffee, einen Kaffee. Die words take eine and das words take ein: eine Milch, ein Wasser. The same happens after haben, essen and trinken.", "आफूलाई चाहिएको कुरा आदरपूर्वक भन्न ich möchte प्रयोग हुन्छ। त्यसपछि der शब्दसँग einen आउँछ: der Kaffee, einen Kaffee। die शब्दसँग eine र das शब्दसँग ein: eine Milch, ein Wasser। haben, essen र trinken पछि पनि यस्तै हुन्छ।"], ex: ["Ich möchte ein*en* Kaffee.", "Ich möchte ein*e* Milch.", "Ich möchte *ein* Wasser."] },
    tasks: [
      { k: "hear", line: 2, ask: ["What does Anil want?", "अनिललाई के चाहिन्छ?"], o: [["Coffee with milk", "दूध हालेको कफी"], ["Tea with milk", "दूध हालेको चिया"], ["Coffee with sugar", "चिनी हालेको कफी"]], why: ["You hear: einen Kaffee mit Milch.", "सुनिन्छ: einen Kaffee mit Milch."] },
      { k: "pick", de: "Ich möchte ___ Tee.", o: ["einen", "eine", "ein"], why: ["der Tee: a der word takes einen here.", "der Tee: der शब्दसँग यहाँ einen आउँछ।"] },
      { k: "pick", de: "Ich möchte ___ Wasser.", o: ["ein", "einen", "eine"], why: ["das Wasser: das words keep ein.", "das Wasser: das शब्दसँग ein नै रहन्छ।"] },
      { k: "hear", line: 3, ask: ["What is a good answer?", "राम्रो जवाफ कुन हो?"], o: ["Nein, danke.", "Guten Tag!", "Ich heiße Paul."], why: ["He offers sugar. You say ja, bitte or nein, danke.", "उनले चिनी चाहिन्छ कि सोधे। ja, bitte वा nein, danke भनिन्छ।"] },
      { k: "order", de: "Ich möchte einen Kaffee mit Milch.", t: ["I would like a coffee with milk.", "मलाई दूध हालेको एउटा कफी चाहिन्छ।"], why: ["Person, möchte, then what you want.", "व्यक्ति, möchte, त्यसपछि चाहिएको कुरा।"] },
      { k: "write", a: ["Ich möchte einen Kuchen", "Ich möchte einen Kuchen, bitte"], t: ["I would like a cake.", "मलाई एउटा केक चाहिन्छ।"], why: ["der Kuchen, so einen Kuchen.", "der Kuchen, त्यसैले einen Kuchen।"] },
    ],
    say: { task: ["You are in a café. Order something to drink and a cake.", "तपाईं क्याफेमा हुनुहुन्छ। केही पिउने कुरा र एउटा केक मगाउनुहोस्।"], help: ["Ich möchte einen …", "mit Milch, mit Zucker", "bitte"], sample: "Guten Tag! Ich möchte einen Tee mit Zucker und einen Kuchen, bitte." },
    can: [["order a drink politely", "आदरपूर्वक पिउने कुरा मगाउन"], ["say with milk or with sugar", "दूध वा चिनीसहित भन्न"], ["choose einen, eine or ein", "einen, eine वा ein छान्न"]],
  },
  {
    at: "market",
    title: "Magst du Tomaten?",
    place: ["Maya and Anil are at the market. They buy fruit and vegetables for dinner.", "माया र अनिल बजारमा छन्। उनीहरू बेलुकाको खानाका लागि फलफूल र तरकारी किन्छन्।"],
    talk: [
      { who: "Maya", v: "w", de: "Wir brauchen Gemüse. Magst du Tomaten?", t: ["We need vegetables. Do you like tomatoes?", "हामीलाई तरकारी चाहिन्छ। तिमीलाई गोलभेँडा मन पर्छ?"] },
      { who: "Anil", v: "m", de: "Ja, ich mag Tomaten und Kartoffeln.", t: ["Yes, I like tomatoes and potatoes.", "हो, मलाई गोलभेँडा र आलु मन पर्छ।"] },
      { who: "Maya", v: "w", de: "Gut. Und Obst?", t: ["Good. And fruit?", "राम्रो। अनि फलफूल?"] },
      { who: "Anil", v: "m", de: "Ich möchte eine Banane und einen Apfel.", t: ["I would like a banana and an apple.", "मलाई एउटा केरा र एउटा स्याउ चाहिन्छ।"] },
      { who: "Maya", v: "w", de: "Nur einen Apfel? Ich nehme zehn Äpfel!", t: ["Only one apple? I'll take ten apples!", "एउटा मात्र स्याउ? म त दश वटा स्याउ लिन्छु!"] },
    ],
    gist: { ask: ["What do they buy?", "उनीहरू के किन्छन्?"], o: [["Fruit and vegetables", "फलफूल र तरकारी"], ["Meat and fish", "मासु र माछा"], ["Bread and cheese", "पाउरोटी र चिज"]] },
    rule: { title: "ich mag, du magst, and more than one", text: ["Mögen means to like: ich mag, du magst, er mag. For things you like in general, use the plural without an article: Ich mag Tomaten. Many die words get -n: Tomate, Tomaten. Some change inside: Apfel, Äpfel. Learn the plural with each word.", "mögen को अर्थ मन पर्नु हो: ich mag, du magst, er mag। सामान्य रूपमा मन पर्ने चीज आर्टिकलबिना बहुवचनमा भनिन्छ: Ich mag Tomaten। धेरै die शब्दमा -n थपिन्छ: Tomate, Tomaten। केही शब्द भित्रै बदलिन्छन्: Apfel, Äpfel। हरेक शब्दको बहुवचन सँगै सिक्नुहोस्।"], ex: ["Ich *mag* Tomate*n*.", "*Magst* du Obst?", "ein Apfel, zehn *Ä*pfel"] },
    tasks: [
      { k: "hear", line: 2, ask: ["What does Anil like?", "अनिललाई के मन पर्छ?"], o: [["Tomatoes and potatoes", "गोलभेँडा र आलु"], ["Only potatoes", "आलु मात्र"], ["Tomatoes and bananas", "गोलभेँडा र केरा"]], why: ["You hear: Tomaten und Kartoffeln.", "सुनिन्छ: Tomaten und Kartoffeln."] },
      { k: "pick", de: "___ du Obst?", o: ["Magst", "Mag", "Mögen"], why: ["With du it is magst.", "du सँग magst हुन्छ।"] },
      { k: "pick", de: "Eine Banane ist ___.", o: ["Obst", "Gemüse", "Brot"], why: ["Obst is fruit, Gemüse is vegetables.", "Obst फलफूल, Gemüse तरकारी हो।"] },
      { k: "pick", de: "Ich möchte ___ Apfel.", o: ["einen", "eine", "ein"], why: ["der Apfel, so einen Apfel.", "der Apfel, त्यसैले einen Apfel।"] },
      { k: "order", de: "Ich mag Tomaten und Kartoffeln.", t: ["I like tomatoes and potatoes.", "मलाई गोलभेँडा र आलु मन पर्छ।"], why: ["In German the person who likes something comes first: ich mag.", "जर्मनमा मन पराउने व्यक्ति पहिले आउँछ: ich mag. नेपालीको मलाई जस्तो हुँदैन।"] },
      { k: "write", a: ["Magst du Gemüse"], t: ["Do you like vegetables? (to a friend)", "तिमीलाई तरकारी मन पर्छ? (साथीलाई)"], why: ["The verb magst comes first. Gemüse needs no article here.", "magst क्रिया पहिले आउँछ। यहाँ Gemüse सँग आर्टिकल चाहिँदैन।"] },
    ],
    say: { task: ["You are at the market. Say which fruit and vegetables you like and what you would like today.", "तपाईं बजारमा हुनुहुन्छ। कुन फलफूल र तरकारी मन पर्छ, र आज के चाहिन्छ भन्नुहोस्।"], help: ["Ich mag …", "Ich möchte …", "Kartoffeln, Tomaten, Äpfel"], sample: "Ich mag Tomaten und Bananen. Ich möchte zehn Kartoffeln und einen Apfel, bitte." },
    can: [["name fruit and vegetables", "फलफूल र तरकारीको नाम भन्न"], ["say what you like", "के मन पर्छ भन्न"], ["buy food at the market", "बजारमा खानेकुरा किन्न"]],
  },
  {
    at: "class",
    title: "Isst du gern Fisch?",
    place: ["It is noon. The students have their lunch in the classroom and look at what the others eat.", "मध्याह्न भयो। विद्यार्थीहरू कक्षामै खाना खाँदै अरूले के खान्छन् हेर्छन्।"],
    talk: [
      { who: "Lena", v: "w", de: "Anil, was isst du zum Mittagessen?", t: ["Anil, what are you eating for lunch?", "अनिल, तिमी दिउँसो के खान्छौ?"] },
      { who: "Anil", v: "m", de: "Reis mit Fleisch. Ich esse gern Reis.", t: ["Rice with meat. I like eating rice.", "मासुसँग भात। मलाई भात खान मन पर्छ।"] },
      { who: "Lena", v: "w", de: "Isst du auch gern Fisch?", t: ["Do you like eating fish too?", "माछा खान पनि मन पर्छ?"] },
      { who: "Anil", v: "m", de: "Nein, nicht so gern. Und du?", t: ["No, not so much. And you?", "होइन, त्यति मन पर्दैन। अनि तिमीलाई?"] },
      { who: "Lena", v: "w", de: "Ich esse eine Suppe und einen Salat.", t: ["I'm having a soup and a salad.", "म सुप र सलाद खान्छु।"] },
    ],
    gist: { ask: ["Which food does Anil like?", "अनिललाई के खान मन पर्छ?"], o: [["Rice", "भात"], ["Fish", "माछा"], ["Salad", "सलाद"]] },
    rule: { title: "gern: I like doing it", text: ["To say that you like doing something, put gern after the verb: Ich esse gern Reis. For no, say nicht gern: Ich esse nicht gern Fisch. Ich mag Reis means nearly the same, but mögen goes with a thing and gern goes with an action.", "केही गर्न मन पर्छ भन्न क्रियापछि gern राख्नुहोस्: Ich esse gern Reis। मन पर्दैन भन्न nicht gern: Ich esse nicht gern Fisch। Ich mag Reis को अर्थ लगभग उस्तै हो, तर mögen चीजसँग र gern कामसँग आउँछ।"], ex: ["Ich esse *gern* Reis.", "Trinkst du *gern* Tee?", "Ich esse *nicht gern* Fisch."] },
    tasks: [
      { k: "hear", line: 2, ask: ["What does Anil eat with his rice?", "अनिल भातसँग के खान्छन्?"], o: [["Meat", "मासु"], ["Fish", "माछा"], ["Vegetables", "तरकारी"]], why: ["You hear: Reis mit Fleisch.", "सुनिन्छ: Reis mit Fleisch."] },
      { k: "pick", de: "Ich esse ___ Reis.", t: ["I like eating rice.", "मलाई भात खान मन पर्छ।"], o: ["gern", "mag", "bitte"], why: ["There is already a verb, esse. So you add gern.", "esse क्रिया पहिल्यै छ। त्यसैले gern थपिन्छ।"] },
      { k: "pick", de: "Lena isst ___ Suppe.", o: ["eine", "einen", "ein"], why: ["die Suppe: die words take eine.", "die Suppe: die शब्दसँग eine आउँछ।"] },
      { k: "hear", line: 4, ask: ["Does Anil like fish?", "अनिललाई माछा मन पर्छ?"], o: [["Not very much", "त्यति मन पर्दैन"], ["Yes, very much", "धेरै मन पर्छ"]], why: ["nicht so gern is a friendly way to say that you don't like it much.", "nicht so gern भनेको त्यति मन पर्दैन भन्ने नम्र तरिका हो।"] },
      { k: "order", de: "Isst du gern Fleisch?", t: ["Do you like eating meat?", "तिमीलाई मासु खान मन पर्छ?"], why: ["Verb, person, gern, then the food.", "क्रिया, व्यक्ति, gern, त्यसपछि खानेकुरा।"] },
      { k: "write", a: ["Ich trinke gern Tee"], t: ["I like drinking tea.", "मलाई चिया पिउन मन पर्छ।"], why: ["gern comes right after the verb.", "gern क्रियाको ठीक पछि आउँछ।"] },
    ],
    say: { task: ["Say what you like to eat and what you don't like to eat. Then ask a friend.", "के खान मन पर्छ र के खान मन पर्दैन भन्नुहोस्। त्यसपछि साथीलाई सोध्नुहोस्।"], help: ["Ich esse gern …", "Ich esse nicht gern …", "Isst du gern …?"], sample: "Ich esse gern Reis mit Fleisch. Ich esse nicht gern Fisch. Isst du gern Salat?" },
    can: [["say what you like to eat", "के खान मन पर्छ भन्न"], ["say politely what you don't like", "के मन पर्दैन नम्र भएर भन्न"], ["talk about lunch", "दिउँसोको खानाको कुरा गर्न"]],
  },
  {
    at: "home",
    title: "Ich habe Hunger!",
    place: ["In the evening Maya has cooked for Paul. They sit down at the table.", "साँझ मायाले पलका लागि खाना पकाएकी छिन्। उनीहरू टेबलमा बस्छन्।"],
    talk: [
      { who: "Paul", v: "m", de: "Hallo Maya! Ich habe Hunger!", t: ["Hello Maya! I am hungry!", "नमस्ते माया! मलाई भोक लाग्यो!"] },
      { who: "Maya", v: "w", de: "Gut, das Abendessen ist fertig. Hast du auch Durst?", t: ["Good, dinner is ready. Are you thirsty too?", "राम्रो, बेलुकाको खाना तयार छ। तिर्खा पनि लाग्यो?"] },
      { who: "Paul", v: "m", de: "Ja! Ich möchte einen Saft, bitte.", t: ["Yes! I would like a juice, please.", "लाग्यो! मलाई एउटा जुस देऊ न।"] },
      { who: "Maya", v: "w", de: "Guten Appetit! Wie ist das Essen?", t: ["Enjoy your meal! How is the food?", "मिठो मानेर खाऊ! खाना कस्तो छ?"] },
      { who: "Paul", v: "m", de: "Sehr gut! Hast du noch Salz?", t: ["Very good! Do you have some more salt?", "धेरै मिठो! अलिकति नुन छ?"] },
    ],
    gist: { ask: ["How does Paul like the food?", "पललाई खाना कस्तो लाग्छ?"], o: [["Very good, but he wants salt", "धेरै मिठो, तर नुन चाहिन्छ"], ["He does not eat it", "ऊ खाँदैन"], ["It is too cold", "धेरै चिसो छ"]] },
    rule: { title: "Ich habe Hunger, ich habe Durst", text: ["In German you have hunger and you have thirst: Ich habe Hunger. Ich habe Durst. There is no article. Before a meal people say Guten Appetit! In Germany almost everybody says it, so wait for it before you start to eat.", "जर्मनमा भोक र तिर्खा हुन्छ भनेर haben प्रयोग गरिन्छ: Ich habe Hunger. Ich habe Durst. आर्टिकल चाहिँदैन। खानुअघि Guten Appetit! भनिन्छ। जर्मनीमा प्रायः सबैले यो भन्छन्, त्यसैले खान सुरु गर्नुअघि यो सुन्न पर्खनुहोस्।"], ex: ["Ich *habe* Hunger.", "*Hast* du Durst?", "*Guten Appetit!*"] },
    tasks: [
      { k: "hear", line: 1, ask: ["What does Paul want to say?", "पल के भन्न चाहन्छ?"], o: [["He is hungry", "भोक लाग्यो"], ["He is tired", "थाकेको छ"], ["He is thirsty", "तिर्खा लाग्यो"]], why: ["Hunger is hunger, Durst is thirst.", "Hunger भोक, Durst तिर्खा हो।"] },
      { k: "pick", de: "Ich ___ Durst.", o: ["habe", "bin", "möchte"], why: ["In English you are thirsty, in German you have thirst.", "जर्मनमा तिर्खा लाग्यो भन्न habe आउँछ, bin होइन।"] },
      { k: "pick", de: "Ich habe Durst. Ich möchte einen ___.", o: ["Saft", "Salz", "Reis"], why: ["You drink juice when you are thirsty.", "तिर्खा लाग्दा जुस पिइन्छ।"] },
      { k: "hear", line: 4, ask: ["What is a good answer?", "राम्रो जवाफ कुन हो?"], o: ["Sehr gut, danke!", "Nein, ich bin ledig.", "Auf Wiedersehen!"], why: ["She asks how the food is.", "उनी खाना कस्तो छ भनेर सोध्छिन्।"] },
      { k: "order", de: "Das Abendessen ist fertig.", t: ["Dinner is ready.", "बेलुकाको खाना तयार छ।"], why: ["The verb ist is in second place.", "ist क्रिया दोस्रो स्थानमा आउँछ।"] },
      { k: "write", a: ["Ich habe Hunger"], t: ["I am hungry.", "मलाई भोक लाग्यो।"], why: ["habe, and Hunger with a capital letter, because it is a noun.", "habe आउँछ, र Hunger नाम भएकाले ठूलो अक्षरले लेखिन्छ।"] },
    ],
    say: { task: ["You are a guest at dinner. Say that you are hungry, ask for a drink and praise the food.", "तपाईं बेलुकाको खानामा पाहुना हुनुहुन्छ। भोक लागेको भन्नुहोस्, पिउने कुरा माग्नुहोस् र खानाको प्रशंसा गर्नुहोस्।"], help: ["Ich habe …", "Ich möchte einen Saft.", "Das Essen ist sehr gut!"], sample: "Ich habe Hunger! Ich möchte einen Saft, bitte. Danke, das Essen ist sehr gut!" },
    can: [["say that you are hungry or thirsty", "भोक वा तिर्खा लागेको भन्न"], ["wish people a good meal", "Guten Appetit भन्न"], ["praise the food as a guest", "पाहुना हुँदा खानाको प्रशंसा गर्न"]],
  },
];

/** The two people in the picture: the learner of the story on the left, the first other speaker on the right. */
export function pair(l: Lesson): [left: string, right: string] {
  const left = ["Anil", "Maya", "Paul"].find((w) => l.talk.some((x) => x.who === w))!;
  return [left, l.talk.find((x) => x.who !== left)!.who];
}

/** The lessons of a stage, by its number on the platform. Stages that are not here still have separate steps. */
export const LESSONS: Record<number, Lesson[]> = { 101: STAGE_101, 102: STAGE_102, 103: STAGE_103, 104: STAGE_104 };
export const lineKey = (stage: number, lesson: number, line: number) => `le/${stage}-${lesson + 1}-${line + 1}`; // lesson and line from 0
const VOICES: Record<string, Line[0]> = { "Frau Berger": "b", Lena: "l" }; // so that three women do not sound the same
export const LESSON_DIALOGUES: Record<string, Line[]> = Object.fromEntries(Object.entries(LESSONS).flatMap(([n, ls]) => ls.flatMap((l, i) => l.talk.map((x, k) => [lineKey(Number(n), i, k), [[VOICES[x.who] ?? x.v, x.de]] as Line[]]))));
