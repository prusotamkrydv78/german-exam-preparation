import type { Metadata } from "next";
import { FORMS } from "@/data/lesen.a1";
import FormTask from "@/components/FormTask";
import { Page, PageHead } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => FORMS.map((f) => ({ form: f.slug }));
const find = (slug: string) => FORMS.findIndex((f) => f.slug === slug);
export async function generateMetadata({ params }: PageProps<"/schreiben/[form]">): Promise<Metadata> {
  return { title: `Form: ${FORMS[find((await params).form)].title}` };
}

export default async function FormPage({ params }: PageProps<"/schreiben/[form]">) {
  const i = find((await params).form);
  return (
    <Page>
      <PageHead back={{ href: "/schreiben", label: "Schreiben" }} title={FORMS[i].title} meta="A1, Teil 1: read the text and complete the form. One or two words are enough" />
      <FormTask task={FORMS[i]} next={FORMS[i + 1] ? `/schreiben/${FORMS[i + 1].slug}` : null} />
    </Page>
  );
}
