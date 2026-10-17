import type { StepInstructionBlock } from "@/domain/manufacturing";
import { Button } from "@/ui/primitives/button";
import { Field } from "@/ui/primitives/field";
import { Input, Textarea } from "@/ui/primitives/input";
import { Badge } from "@/ui/primitives/badge";

const blockTypeLabels: Record<StepInstructionBlock["type"], string> = {
  text: "Texto",
  image: "Imagem",
  video: "Vídeo",
};

export type ProductKindStepInstructionsProps = {
  instructions: readonly StepInstructionBlock[];
  onChange: (next: StepInstructionBlock[]) => void;
};

export function ProductKindStepInstructions({ instructions, onChange }: ProductKindStepInstructionsProps) {
  function updateBlock(index: number, patch: Partial<StepInstructionBlock>) {
    const next = instructions.map((block, i) =>
      i === index ? ({ ...block, ...patch } as StepInstructionBlock) : block,
    );
    onChange(next);
  }

  function removeBlock(index: number) {
    onChange(instructions.filter((_, i) => i !== index));
  }

  function addBlock(type: StepInstructionBlock["type"]) {
    const id = `${type}-${crypto.randomUUID()}`;
    if (type === "text") {
      onChange([...instructions, { type, id, body: "" }]);
      return;
    }
    onChange([...instructions, { type, id, url: "", caption: "" }]);
  }

  return (
    <div className="flex flex-col gap-3">
      {instructions.length === 0 ? (
        <p className="text-sm text-fg-muted">Nenhum material de apoio — adicione texto, imagem ou vídeo.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {instructions.map((block, index) => (
            <li key={block.id} className="rounded-md border border-border bg-surface p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge tone="neutral" size="sm">{blockTypeLabels[block.type]}</Badge>
                <Button type="button" variant="ghost" size="sm" onClick={() => removeBlock(index)}>
                  Remover
                </Button>
              </div>
              {block.type === "text" ? (
                <Field label="Texto corrido">
                  {({ invalid, ...control }) => (
                    <Textarea
                      {...control}
                      invalid={invalid}
                      value={block.body}
                      onChange={(event) => updateBlock(index, { body: event.target.value })}
                      rows={4}
                    />
                  )}
                </Field>
              ) : (
                <>
                  <Field label="URL">
                    {({ invalid, ...control }) => (
                      <Input
                        {...control}
                        invalid={invalid}
                        value={block.url}
                        onChange={(event) => updateBlock(index, { url: event.target.value })}
                        placeholder={block.type === "image" ? "https://… ou /caminho/local" : "https://…"}
                      />
                    )}
                  </Field>
                  <Field label="Legenda" className="mt-2">
                    {({ invalid, ...control }) => (
                      <Input
                        {...control}
                        invalid={invalid}
                        value={block.caption ?? ""}
                        onChange={(event) => updateBlock(index, { caption: event.target.value })}
                      />
                    )}
                  </Field>
                  {block.type === "image" && block.url ? (
                    <img
                      src={block.url}
                      alt={block.caption ?? ""}
                      className="mt-3 max-h-48 w-auto rounded-md border border-border object-contain"
                    />
                  ) : null}
                  {block.type === "video" && block.url ? (
                    <p className="mt-2 text-xs text-fg-muted">
                      Pré-visualização no chão de fábrica abrirá o link:{" "}
                      <a href={block.url} className="text-accent underline" target="_blank" rel="noreferrer">
                        {block.url}
                      </a>
                    </p>
                  ) : null}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => addBlock("text")}>
          Adicionar texto
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => addBlock("image")}>
          Adicionar imagem
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => addBlock("video")}>
          Adicionar vídeo
        </Button>
      </div>
    </div>
  );
}
