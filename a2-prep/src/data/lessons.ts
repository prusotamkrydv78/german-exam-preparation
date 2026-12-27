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
export type Place = "class" | "tea" | "office" | "evening"; // drawn in People.tsx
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
      { who: "Frau Berger", v: "w", de: "Ist Rai Ihr Vorname?", t: ["Is Rai your first name?", "राई तपाईंको पहिलो नाम हो?"] },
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

/** The lessons of a stage, by its number on the platform. Stages that are not here still have separate steps. */
export const LESSONS: Record<number, Lesson[]> = { 101: STAGE_101 };
export const lineKey = (stage: number, lesson: number, line: number) => `le/${stage}-${lesson + 1}-${line + 1}`; // lesson and line from 0
export const LESSON_DIALOGUES: Record<string, Line[]> = Object.fromEntries(Object.entries(LESSONS).flatMap(([n, ls]) => ls.flatMap((l, i) => l.talk.map((x, k) => [lineKey(Number(n), i, k), [[x.v, x.de]] as Line[]]))));
