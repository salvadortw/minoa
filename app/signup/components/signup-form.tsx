"use client";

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
import { useState } from "react";

export function SignUpForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isDisabled =
    username === "" ||
    username.length < MIN_LENGTH_USERNAME ||
    email === "" ||
    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email) ||
    password === "" ||
    password.length < MIN_LENGTH_PASSWORD;

  const onSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: Record<string, string> = {};

    // Convert FormData to plain object
    formData.forEach((value, key) => {
      data[key] = value.toString();
    });

    alert(`Form submitted with: ${JSON.stringify(data, null, 2)}`);
  };

  return (
    <Form
      className="flex w-sm flex-col gap-4 border rounded-md p-6"
      onSubmit={onSubmit}
    >
      <header className="text-2xl font-medium">Regístrate</header>
      <TextField
        isRequired
        onChange={(e) => setUsername(e)}
        name="username"
        type="text"
        validate={(value) => {
          if (value.length < 3) {
            return "El nombre debe tener mínimo 2 caracteres.";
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
        onChange={(e) => setEmail(e)}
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
        onChange={(e) => setPassword(e)}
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
          Debe tener al menos {MIN_LENGTH_PASSWORD} caracteres.{" "}
        </Description>
        <FieldError />
      </TextField>

      <Button type="submit" className="w-full" isDisabled={isDisabled}>
        Regístrate
      </Button>

      <footer className="text-sm text-muted text-center">
        ¿Ya tienes cuenta?{" "}
        <Link href="/signin" className="text-accent">
          Inicia Sesión
        </Link>
      </footer>
    </Form>
  );
}
