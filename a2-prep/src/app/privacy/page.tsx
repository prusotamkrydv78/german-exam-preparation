import type { Metadata } from "next";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

const EN = [
  "You don't need an account. We never ask for your name, phone number or email.",
  "Your words, answers, scores and settings are saved only in your own browser. They are not sent to us.",
  "There are no advertisements and no tracking.",
  "A backup, a weekly summary or a mistake report leaves your device only when you send it yourself.",
  "The company that hosts this site sees technical data, such as your internet address, when you load a page. Every website works this way.",
  "You can delete everything at any time in Settings, under “Delete my progress”.",
];
const NE = [
  "खाता बनाउनु पर्दैन। हामी तपाईंको नाम, फोन नम्बर वा इमेल कहिल्यै माग्दैनौँ।",
  "तपाईंका शब्द, उत्तर, अङ्क र सेटिङ तपाईंकै ब्राउजरमा मात्र सुरक्षित हुन्छन्। ती हामीकहाँ पठाइँदैनन्।",
  "यहाँ विज्ञापन छैन र तपाईंको गतिविधि पछ्याइँदैन।",
  "ब्याकअप, साप्ताहिक विवरण वा गल्तीको सूचना तपाईं आफैँले पठाएपछि मात्र यस उपकरणबाट बाहिर जान्छ।",
  "पेज खोल्दा यो साइट राख्ने होस्टिङ कम्पनीले तपाईंको इन्टरनेट ठेगाना (IP) जस्ता प्राविधिक जानकारी देख्छ। सबै वेबसाइटमा यस्तै हुन्छ।",
  "Settings मा गएर “Delete my progress” थिचेर तपाईं जुनसुकै बेला सबै कुरा मेटाउन सक्नुहुन्छ।",
];
const List = ({ items }: { items: string[] }) => (
  <ul className="mt-2">{items.map((x) => <li key={x} className="border-b border-line py-3 leading-relaxed last:border-0">{x}</li>)}</ul>
);

export default function PrivacyPage() {
  return (
    <Page>
      <PageHead back={{ href: "/settings", label: "Settings" }} title="Privacy" meta="Short version: your learning data stays on your device" />
      <div className="grid gap-10 lg:grid-cols-2">
        <section lang="ne"><h2 className="text-lg font-medium">नेपालीमा</h2><List items={NE} /></section>
        <section><h2 className="text-lg font-medium">In English</h2><List items={EN} /></section>
      </div>
    </Page>
  );
}
