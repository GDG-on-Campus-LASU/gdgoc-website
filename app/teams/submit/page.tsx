import type { Metadata } from "next";
import { Masthead } from "../../Masthead";
import { ApiProvider } from "../../providers";
import { SiteFooter } from "../../SiteFooter";
import SubmitForm from "./SubmitForm";

export const metadata: Metadata = {
  title: "Add yourself to the team | GDGOC LASU",
  description: "Committee members: submit your profile for the team page. A lead reviews every submission before it appears.",
};

export default function TeamSubmitPage() {
  return <>
    <Masthead page="teams" />
    <ApiProvider><SubmitForm /></ApiProvider>
    <SiteFooter />
  </>;
}
