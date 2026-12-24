"use client";

import { useNoteStore } from "@/store/note";
import { MAX_LENGTH_PASSWORD, MIN_LENGTH_PASSWORD } from "@/types";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/utils/demo-account";
import {
  Button,
  Description,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
} from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignInForm() {
  const router = useRouter();
  const signIn = useNoteStore((s) => s.signIn);
  const isPending = useNoteStore((s) => s.actionStatus.signIn.pending);
  const actionError = useNoteStore((s) => s.actionStatus.signIn.error);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const isDisabled =
    isPending ||
    email === "" ||
    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email) ||
    password === "" ||
    password.length < MIN_LENGTH_PASSWORD;

  const onSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isPending) return;
    setLocalError(null);

    const ok = await signIn({ email: email.trim(), password });
    if (ok) {
      router.push("/");
      router.refresh();
      return;
    }

    // actionError is rendered from store; keep a local fallback
    setLocalError(null);
  };

  const onDemoSignIn = async () => {
    if (isPending) return;
    setLocalError(null);

    const ok = await signIn({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    if (ok) {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <Form
      className="flex w-sm flex-col gap-4 border rounded-md p-6"
      onSubmit={(e) => void onSubmit(e)}
    >
      <header className="text-2xl font-medium">Iniciar sesión</header>

      <TextField
        isRequired
        onChange={(value) => setEmail(value)}
        name="email"
        type="email"
        validate={(value) => {
          if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) {
            return "Por favor, ingrese un correo válido.";
          }
          return null;
        }}
      >
        <Label>Email</Label>
        <Input placeholder="prince@example.com" />
        <FieldError />
      </TextField>

      <TextField
        isRequired
        onChange={(value) => setPassword(value)}
        minLength={MIN_LENGTH_PASSWORD}
        maxLength={MAX_LENGTH_PASSWORD}
        name="password"
        type="password"
        validate={(value) => {
          if (value.length < MIN_LENGTH_PASSWORD) {
            return `La contraseña debe tener al menos ${MIN_LENGTH_PASSWORD} caracteres.`;
          }
          return null;
        }}
      >
        <Label>Contraseña</Label>
        <Input placeholder="Ingresa tu contraseña" />
        <Description>
          Debe tener al menos {MIN_LENGTH_PASSWORD} caracteres.
        </Description>
        <FieldError />
      </TextField>

      {(localError || actionError) && (
        <p role="alert" className="text-sm text-danger">
          {localError ?? actionError}
        </p>
      )}

      <Button
        type="submit"
        className="w-full"
        isDisabled={isDisabled}
        isPending={isPending}
      >
        {isPending ? "Iniciando sesión..." : "Inicia sesión"}
      </Button>

      <Button
        variant="secondary"
        className="w-full"
        isDisabled={isPending}
        onPress={() => void onDemoSignIn()}
      >
        Entrar con cuenta demo
      </Button>

      <footer className="text-sm text-muted text-center">
        ¿No tienes cuenta?{" "}
        <Link href="/signup" className="text-accent">
          Regístrate
        </Link>
      </footer>
    </Form>
  );
}
