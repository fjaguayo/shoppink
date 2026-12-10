"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "@/lib/admin/session-actions";
import { Button, Field, Input, Notice } from "@/components/ui/ui";
import s from "./entrar.module.css";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className={s.form}>
      {state.error && <Notice tone="err">{state.error}</Notice>}
      <Field id="usuario" label="Usuario">
        <Input id="usuario" name="usuario" autoComplete="username" defaultValue={state.user} required autoCapitalize="none" spellCheck={false} />
      </Field>
      <Field id="contrasena" label="Contraseña">
        <div className={s.pass}>
          <Input id="contrasena" name="contrasena" type={show ? "text" : "password"} autoComplete="current-password" required />
          <button type="button" onClick={() => setShow((v) => !v)} aria-pressed={show}>
            {show ? "Ocultar" : "Mostrar"}
          </button>
        </div>
      </Field>
      <Button type="submit" size="lg" block disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>
      <p className={s.help}>¿Has olvidado la contraseña? Pide a quien instaló la web que te genere una nueva.</p>
    </form>
  );
}
