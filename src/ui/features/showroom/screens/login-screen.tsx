import { Boxes } from "lucide-react";
import { BrandMark } from "@/ui/components/app-shell";
import { Button } from "@/ui/primitives/button";
import { Card } from "@/ui/primitives/card";
import { Checkbox } from "@/ui/primitives/checkbox";
import { Field } from "@/ui/primitives/field";
import { Input } from "@/ui/primitives/input";
import { Heading, Text } from "@/ui/primitives/typography";
import { screenAnchor } from "./screen-frame";

/** Login has no app chrome: brand panel + form card. */
export function LoginScreen() {
  return (
    <figure id={screenAnchor("login")} aria-labelledby="tela-login-title" className="scroll-mt-24">
      <figcaption className="mb-3">
        <h3 id="tela-login-title" className="text-base font-bold text-fg">
          Login
        </h3>
        <p className="text-sm text-fg-muted">Entrada com e-mail e senha. Sem barra lateral.</p>
      </figcaption>
      <div className="grid overflow-hidden rounded-xl border border-border shadow-overlay md:grid-cols-2">
        <div className="flex flex-col justify-between gap-10 bg-surface-inverse p-8 text-fg-inverse">
          <BrandMark name="Mão Fort" tagline="MES · Produção" icon={<Boxes />} />
          <div>
            <p className="text-3xl font-extrabold tracking-tight uppercase">Do pedido à expedição.</p>
            <p className="mt-3 max-w-sm text-sm text-fg-inverse-muted">
              Acompanhe cada OP, etapa e apontamento em tempo real.
            </p>
          </div>
          <div className="h-1 w-16 bg-primary" aria-hidden />
        </div>
        <div className="flex items-center justify-center bg-bg p-8">
          <Card className="w-full max-w-sm">
            <Heading level={4} size="lg">
              Entrar
            </Heading>
            <Text tone="muted" className="mt-1">
              Use o e-mail cadastrado pela sua empresa.
            </Text>
            <form aria-label="Entrar" className="mt-6 flex flex-col gap-4">
              <Field label="E-mail" required>
                {({ invalid, ...control }) => (
                  <Input
                    {...control}
                    invalid={invalid}
                    type="email"
                    autoComplete="off"
                    placeholder="voce@empresa.com"
                  />
                )}
              </Field>
              <Field label="Senha" required>
                {({ invalid, ...control }) => (
                  <Input {...control} invalid={invalid} type="password" autoComplete="off" />
                )}
              </Field>
              <div className="flex items-center justify-between">
                <Checkbox label="Manter conectado" />
                <a href={`#${screenAnchor("login")}`} className="text-sm font-semibold text-brand-soft-fg">
                  Esqueci a senha
                </a>
              </div>
              <Button size="lg" fullWidth>
                Entrar
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </figure>
  );
}
