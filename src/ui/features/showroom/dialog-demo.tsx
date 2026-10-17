"use client";

import { useState } from "react";
import { Dialog } from "@/ui/components/dialog";
import { Button } from "@/ui/primitives/button";

export function DialogDemo() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Concluir etapa
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title="Concluir etapa Solda?"
        description="64 de 118 unidades foram apontadas. As 54 restantes ficarão como pendentes."
        footer={
          <>
            <Button variant="outline" onClick={close}>
              Voltar
            </Button>
            <Button onClick={close}>Concluir mesmo assim</Button>
          </>
        }
      />
    </>
  );
}
