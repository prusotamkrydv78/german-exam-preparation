import type { Metadata } from "next";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Rules" };

const EN = [
  ["Be kind", "Everyone here is learning. Correct the German, never make fun of the person."],
  ["Keep private things private", "Don't write phone numbers, addresses, passport data or passwords, and don't ask others for them."],
  ["No money, no selling", "No advertising, no job or visa offers, no requests for money."],
  ["Nothing hurtful", "No insults, threats, sexual or violent content, and no attacks on someone's caste, religion, gender or origin."],
  ["Your own words", "Don't share real exam questions or pages copied from books."],
  ["Say something", "Use the three dots to report or block. After three reports a text is hidden until a moderator has looked. Moderators can remove texts and close accounts."],
];
const NE = [
  ["दयालु बन्नुहोस्", "यहाँ सबै जना सिक्दै हुनुहुन्छ। जर्मन सच्याउनुहोस्, तर कसैको खिल्ली नउडाउनुहोस्।"],
  ["निजी कुरा निजी राख्नुहोस्", "फोन नम्बर, ठेगाना, राहदानीको विवरण वा पासवर्ड नलेख्नुहोस्, र अरूसँग पनि नमाग्नुहोस्।"],
  ["पैसा र बेचबिखन हुँदैन", "विज्ञापन, जागिर वा भिसाको प्रस्ताव र पैसा माग्ने काम नगर्नुहोस्।"],
  ["चोट पुर्‍याउने कुरा नलेख्नुहोस्", "गाली, धम्की, यौनजन्य वा हिंसात्मक सामग्री, र जात, धर्म, लिङ्ग वा थातथलोमाथि आक्रमण गर्न पाइँदैन।"],
  ["आफ्नै शब्दमा लेख्नुहोस्", "परीक्षाका वास्तविक प्रश्न वा किताबबाट उतारिएका पाना नराख्नुहोस्।"],
  ["गलत देखे खबर गर्नुहोस्", "तीन थोप्लामा थिचेर रिपोर्ट वा ब्लक गर्नुहोस्। तीन जनाले रिपोर्ट गरेपछि मोडरेटरले नहेरुन्जेल त्यो लुकाइन्छ। मोडरेटरले लेखाइ हटाउन र खाता बन्द गर्न सक्छन्।"],
];
const List = ({ items }: { items: string[][] }) => <dl className="mt-2">{items.map(([a, b]) => <div key={a} className="border-b border-line py-3 last:border-0"><dt className="font-medium">{a}</dt><dd className="mt-0.5 leading-relaxed text-muted">{b}</dd></div>)}</dl>;

export default function RulesPage() {
  return (
    <Page>
      <PageHead title="Rules" meta="For groups and the community" />
      <div className="grid gap-10 lg:grid-cols-2">
        <section lang="ne"><h2 className="text-lg font-medium">नेपालीमा</h2><List items={NE} /></section>
        <section><h2 className="text-lg font-medium">In English</h2><List items={EN} /></section>
      </div>
    </Page>
  );
}
