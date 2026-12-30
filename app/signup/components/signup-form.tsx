"use client";

import { useNoteStore } from "@/store/note";
import {
  MAX_LENGTH_PASSWORD,
  MIN_LENGTH_PASSWORD,
  MIN_LENGTH_USERNAME,
} from "@/types";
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

export function SignUpForm() {
  const router = useRouter();
  const signUp = useNoteStore((s) => s.signUp);
  const isPending = useNoteStore((s) => s.actionStatus.signUp.pending);
  const actionError = useNoteStore((s) => s.actionStatus.signUp.error);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isDisabled =
    isPending ||
    username.trim().length < MIN_LENGTH_USERNAME ||
    email === "" ||
    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email) ||
    password.length < MIN_LENGTH_PASSWORD;

  const onSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isPending) return;

    const ok = await signUp({
      username: username.trim(),
      email: email.trim(),
      password,
    });

    if (ok) {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <Form
      className="flex w-sm flex-col gap-4 border rounded-md p-6 max-md:w-full"
      onSubmit={(e) => void onSubmit(e)}
    >
      <header className="text-2xl font-medium">Regístrate</header>

      <TextField
        isRequired
        onChange={(value) => setUsername(value)}
        name="username"
        type="text"
        validate={(value) => {
          if (value.trim().length < MIN_LENGTH_USERNAME) {
            return `El nombre debe tener mínimo ${MIN_LENGTH_USERNAME} caracteres.`;
          }
          return null;
        }}
      >
        <Label>Nombre</Label>
        <Input placeholder="Prince" />
        <FieldError />
      </TextField>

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

      {actionError && (
        <p role="alert" className="text-sm text-danger">
          {actionError}
        </p>
      )}

      <Button
        type="submit"
        className="w-full"
        isDisabled={isDisabled}
        isPending={isPending}
      >
        {isPending ? "Registrando..." : "Resgístrate"}
      </Button>

      <footer className="text-sm text-muted text-center">
        ¿Ya tienes cuenta?{" "}
        <Link href="/signin" className="text-accent">
          Inicia sesión
        </Link>
      </footer>
    </Form>
  );
}
