import Dashboard from "@/components/Dashboard";
import { Page, PageHead } from "@/components/ui";

export default function Home() {
  return (
    <Page>
      <PageHead title="Today" meta="Goethe-Zertifikat A2 practice for learners in Nepal" />
      <Dashboard />
    </Page>
  );
}
