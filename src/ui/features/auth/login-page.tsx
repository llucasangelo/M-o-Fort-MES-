import { Boxes } from "lucide-react";
import { BrandMark } from "@/ui/components/app-shell";
import { Card } from "@/ui/primitives/card";
import { Heading, Text } from "@/ui/primitives/typography";
import { LoginForm } from "./login-form";

export function LoginPage() {
  return (
    <div className="grid min-h-dvh overflow-hidden md:grid-cols-2">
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
          <div className="mt-6">
            <LoginForm />
          </div>
        </Card>
      </div>
    </div>
  );
}
