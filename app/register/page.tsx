import type { Metadata } from "next";
import { Masthead } from "../Masthead";
import { SiteFooter } from "../SiteFooter";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = {
  title: "Bootcamp registration | GDGOC LASU",
  description: "Register for the GDGOC LASU bootcamp.",
};

export default function RegisterPage() {
  return <>
    <Masthead />
    <RegisterForm />
    <SiteFooter />
  </>;
}
