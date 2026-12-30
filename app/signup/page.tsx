import type { Metadata } from "next";
import { SignUpForm } from "@/app/signup/components/signup-form";

export const metadata: Metadata = {
  title: "Regístrate | Minoa",
};

export default function SignUpPage() {
  return (
    <section className="flex justify-center items-center my-auto">
      <SignUpForm />
    </section>
  );
}
