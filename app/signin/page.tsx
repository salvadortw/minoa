import type { Metadata } from "next";
import { SignInForm } from "@/app/signin/components/signin-form";

export const metadata: Metadata = {
  title: "Iniciar sesión | Minoa",
};

export default function SignInPage() {
  return (
    <section className="flex justify-center items-center my-auto">
      <SignInForm />
    </section>
  );
}
