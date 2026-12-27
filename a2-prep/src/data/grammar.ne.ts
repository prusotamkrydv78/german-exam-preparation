// The grammar explanations of the 20 stages in Nepali, in the same order as in course.ts.
// An AI model wrote them. No Nepali speaker has checked them yet.
import { A1_STAGES } from "./a1";
import { inLevel, levelOf } from "./levels";

export const grammarNe = (n: number) => (levelOf(n).id === "a1" ? A1_STAGES[inLevel(n) - 1].ne : GRAMMAR_NE[n - 1]);
export const GRAMMAR_NE = [
  "साधारण वाक्यमा क्रिया सधैँ दोस्रो स्थानमा आउँछ। वाक्य समय वा ठाउँबाट सुरु भयो भने कर्ता क्रियाको पछि सर्छ। हो/होइनमा उत्तर आउने प्रश्नमा क्रिया सबैभन्दा पहिले आउँछ।",
  "मालिक को हो भन्नेले शब्द तय गर्छ: पुरुषका लागि sein, महिलाका लागि ihr। कुन चीज हो भन्नेले अन्त्य तय गर्छ: die भएका शब्द र बहुवचनको अगाडि -e थपिन्छ।",
  "aufstehen, anrufen, einkaufen जस्ता क्रिया साधारण वाक्यमा टुक्रिन्छन्। अगाडिको सानो भाग वाक्यको अन्त्यमा जान्छ। können, müssen जस्ता क्रिया (modal verb) पछि भने यी जोडिएरै बस्छन्।",
  "in, an, auf, unter, neben जस्ता शब्दपछि: wo? (कहाँ छ?) सोध्दा Dativ र wohin? (कता जान्छ?) सोध्दा Akkusativ प्रयोग हुन्छ।",
  "तपाईंले किन्ने, देख्ने वा चाहिने चीज Akkusativ मा हुन्छ। der भएका शब्द मात्र बदलिन्छन्: der बाट den, ein बाट einen।",
  "केही माग्दा नम्र हुन ich möchte, ich hätte gern र könnten Sie भनिन्छ। दोस्रो क्रिया वाक्यको अन्त्यमा जान्छ।",
  "धेरैजसो क्रियामा: haben दोस्रो स्थानमा र भूतकालको रूप वाक्यको अन्त्यमा आउँछ। नियमित क्रिया: ge…t। धेरै प्रचलित क्रिया: ge…en। be-, ver-, er- बाट सुरु हुने र -ieren मा अन्त्य हुने क्रियामा ge- लाग्दैन।",
  "एक ठाउँबाट अर्को ठाउँ जाने र अवस्था बदलिने क्रियामा sein लाग्छ: fahren, gehen, kommen, fliegen, aufstehen, einschlafen। bleiben र sein मा पनि sein नै लाग्छ।",
  "mit, bei, von, zu, nach, aus र seit पछि सधैँ Dativ आउँछ: dem, der, dem, बहुवचनमा den। zu dem लाई zum र zu der लाई zur भनिन्छ।",
  "können, müssen जस्तो क्रिया (modal verb) दोस्रो स्थानमा आउँछ, अर्को क्रिया अन्त्यमा जान्छ। sollen: अरू कसैले तपाईंलाई गर्न भनेको कुरा। nicht dürfen: गर्न मनाही छ।",
  "weil (किनभने) पछि क्रिया वाक्यको अन्त्यमा जान्छ। denn को अर्थ पनि उही हो, तर त्यसपछि शब्दको क्रम साधारण नै रहन्छ।",
  "ich denke, ich glaube, ich hoffe र ich weiß पछि dass (कि) जोड्न सकिन्छ। weil मा जस्तै क्रिया अन्त्यमा जान्छ।",
  "तुलना गर्दा शब्दमा -er थपेर als प्रयोग गरिन्छ। छोटा शब्दमा प्रायः a, o, u बदलिएर ä, ö, ü हुन्छ। बराबर भए: so … wie। यी तीन कण्ठ गर्नुहोस्: gut, besser, am besten; gern, lieber, am liebsten; viel, mehr, am meisten।",
  "नामको अगाडि आउने विशेषणमा अन्त्य थपिन्छ। ein पछि: der भएको शब्दमा -er, die भएकोमा -e, das भएकोमा -es। Akkusativ मा der भएका शब्द मात्र बदलिन्छन्: einen blauen Mantel। der, die, das पछि: -e, तर den blauen।",
  "केही क्रियामा त्यही व्यक्तिलाई जनाउने अर्को शब्द चाहिन्छ: ich … mich, du … dich, er/sie … sich, wir … uns, ihr … euch, sie/Sie … sich।",
  "सहर र धेरैजसो देशका लागि: nach। Artikel भएका देश: in die Schweiz। समुद्र र ताल: ans Meer, an den See। पहाड: in die Berge। मान्छेकहाँ: zu वा bei।",
  "wenn (यदि, जब) पछि क्रिया अन्त्यमा जान्छ। wenn भएको भाग पहिले आयो भने अर्को भाग क्रियाबाट सुरु हुन्छ।",
  "Können Sie mir sagen … ले प्रश्नलाई नम्र बनाउँछ। त्यसपछि क्रिया अन्त्यमा जान्छ। हो/होइन प्रश्नका लागि ob प्रयोग गर्नुहोस्।",
  "जसले केही पाउँछ, त्यो व्यक्ति Dativ मा हुन्छ: mir, dir, ihm, ihr, uns, euch, ihnen/Ihnen। केही क्रियामा सधैँ Dativ आउँछ: helfen, danken, gefallen, gehören, schmecken।",
  "um … zu ले उद्देश्य बताउँछ: क्रिया आफ्नो मूल रूपमा अन्त्यमा बस्छ। deshalb को अर्थ “त्यसैले” हो: त्यसको ठीक पछि क्रिया आउँछ।",
];
