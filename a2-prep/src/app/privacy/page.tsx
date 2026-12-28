import type { Metadata } from "next";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

const EN = [
  "You can try the site without an account. Then your words, answers and scores stay only in your own browser.",
  "With an account we store your username, the name you choose, your password in a scrambled form nobody can read, your learning progress, your plan (why you learn, minutes a day, learning days and exam date, if you give them), the texts you write in the writing tasks, how many answers you give per day, and when you were last here. We don't ask for your email, phone number or real name.",
  "When you record yourself in a speaking task, the sound stays on that page. It is never sent or saved.",
  "What you write in the community can be read by every student with an account. Group messages can be read by the members of the group.",
  "Members of your groups see your name, the days you practised this week, how many words you know, and if you are here now. If your group has homework, its owner also sees which tasks you have done.",
  "If someone reports a text, a moderator can read that text. The person who runs this site can technically see the data on the server.",
  "There are no advertisements and no tracking. One cookie keeps you logged in. A second one remembers that you have logged in on this device before, so nobody can lock you out by guessing your password.",
  "The companies that host this site see technical data, such as your internet address. We use it for a short time to stop password guessing.",
  "In Account you can delete your account with everything you wrote. In Settings you can clear this device.",
];
const NE = [
  "खाता नबनाई पनि यो साइट चलाएर हेर्न सकिन्छ। त्यसो गर्दा तपाईंका शब्द, उत्तर र अङ्क तपाईंकै ब्राउजरमा मात्र रहन्छन्।",
  "खाता बनाएमा हामी तपाईंको युजरनेम, तपाईंले रोजेको नाम, कसैले पढ्न नसक्ने रूपमा बदलिएको पासवर्ड, सिकाइको प्रगति, तपाईंको योजना (सिक्ने कारण, दिनको मिनेट, सिक्ने दिन र परीक्षाको मिति, दिनुभएको भए), लेखन अभ्यासमा लेखेका पाठ, दिनमा दिएका उत्तरको सङ्ख्या र तपाईं अन्तिम पटक कहिले आउनुभयो भन्ने राख्छौँ। इमेल, फोन नम्बर वा वास्तविक नाम माग्दैनौँ।",
  "बोल्ने अभ्यासमा आफ्नो आवाज रेकर्ड गर्दा त्यो त्यही पृष्ठमा मात्र रहन्छ। त्यो कतै पठाइँदैन र सेभ हुँदैन।",
  "Community मा लेखेको कुरा खाता भएका सबै विद्यार्थीले पढ्न सक्छन्। समूहका सन्देश समूहका सदस्यले पढ्न सक्छन्।",
  "समूहका सदस्यले तपाईंको नाम, यो हप्ता अभ्यास गरेका दिन, जानेका शब्दको सङ्ख्या र तपाईं अहिले यहाँ हुनुहुन्छ कि हुनुहुन्न भन्ने देख्छन्। समूहमा गृहकार्य भएमा तपाईंले कुन काम सक्नुभयो भन्ने समूहको मालिकले पनि देख्छन्।",
  "कसैले लेखाइ रिपोर्ट गरेमा मोडरेटरले त्यो पढ्न सक्छन्। यो साइट चलाउने व्यक्तिले प्राविधिक रूपमा सर्भरको डाटा हेर्न सक्छ।",
  "यहाँ विज्ञापन छैन र तपाईंको गतिविधि पछ्याइँदैन। एउटा कुकीले तपाईंलाई लगइन राख्छ। अर्को कुकीले तपाईंले यो उपकरणमा पहिले लगइन गर्नुभएको थियो भनेर सम्झन्छ, ताकि अरूले पासवर्ड अनुमान गरेर तपाईंलाई रोक्न नसकून्।",
  "साइट राख्ने होस्टिङ कम्पनीले तपाईंको इन्टरनेट ठेगाना (IP) जस्ता प्राविधिक जानकारी देख्छ। पासवर्ड अनुमान गर्नेलाई रोक्न हामी यसलाई छोटो समय प्रयोग गर्छौँ।",
  "Account मा गएर खाता र आफूले लेखेका सबै कुरा मेटाउन सकिन्छ। Settings मा गएर यो उपकरण खाली गर्न सकिन्छ।",
];
const List = ({ items }: { items: string[] }) => (
  <ul className="mt-2">{items.map((x) => <li key={x} className="border-b border-line py-3 leading-relaxed last:border-0">{x}</li>)}</ul>
);

export default function PrivacyPage() {
  return (
    <Page>
      <PageHead back={{ href: "/settings", label: "Settings" }} title="Privacy" meta="No email, no advertisements, no tracking" />
      <div className="grid gap-10 lg:grid-cols-2">
        <section lang="ne"><h2 className="text-xl font-bold">नेपालीमा</h2><List items={NE} /></section>
        <section><h2 className="text-xl font-bold">In English</h2><List items={EN} /></section>
      </div>
    </Page>
  );
}
