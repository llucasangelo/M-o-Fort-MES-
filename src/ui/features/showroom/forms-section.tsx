import { Checkbox, Switch } from "@/ui/primitives/checkbox";
import { Field } from "@/ui/primitives/field";
import { Input, Select, Textarea } from "@/ui/primitives/input";
import { demoCorOptions } from "./showroom-fixtures";
import { ShowroomSection, Specimen } from "./showroom-section";

export function FormsSection() {
  return (
    <ShowroomSection
      id="formularios"
      eyebrow="03 · Formulários"
      title="Campos configuráveis"
      description="Base dos formulários de personalização e dos formulários de cada etapa. O Field liga rótulo, ajuda e erro ao controle (aria-describedby / aria-invalid)."
    >
      <Specimen title="Personalização do produto" name="<Field> + <Input suffix /> <Select />">
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Altura" hint="Medida do montante em milímetros" required>
            {({ invalid, ...control }) => (
              <Input {...control} invalid={invalid} inputMode="numeric" suffix="mm" defaultValue="3000" />
            )}
          </Field>
          <Field label="Largura" error="Informe um valor entre 900 e 3.900 mm" required>
            {({ invalid, ...control }) => (
              <Input {...control} invalid={invalid} inputMode="numeric" suffix="mm" defaultValue="5200" />
            )}
          </Field>
          <Field label="Cor">
            {({ invalid, ...control }) => (
              <Select
                {...control}
                invalid={invalid}
                options={demoCorOptions}
                placeholder="Selecione"
                defaultValue=""
              />
            )}
          </Field>
        </div>
      </Specimen>

      <Specimen title="Formulário da etapa" name="<Textarea /> <Input controlSize='lg' />">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Fornecedor da dobra">
            {({ invalid, ...control }) => (
              <Input {...control} invalid={invalid} placeholder="Nome do fornecedor" />
            )}
          </Field>
          <Field label="Previsão de retorno">
            {({ invalid, ...control }) => <Input {...control} invalid={invalid} type="date" />}
          </Field>
          <Field label="Lote (tamanho chão de fábrica)" hint="48 px de altura">
            {({ invalid, ...control }) => (
              <Input {...control} invalid={invalid} controlSize="lg" placeholder="Ex.: L-2031" />
            )}
          </Field>
          <Field label="Desabilitado">
            {({ invalid, ...control }) => (
              <Input {...control} invalid={invalid} disabled defaultValue="Somente leitura" />
            )}
          </Field>
          <Field label="Observações" className="md:col-span-2">
            {({ invalid, ...control }) => (
              <Textarea {...control} invalid={invalid} placeholder="Algo que a próxima etapa precisa saber" />
            )}
          </Field>
        </div>
      </Specimen>

      <Specimen title="Opções da etapa" name="<Switch /> <Checkbox />">
        <div className="grid max-w-xl gap-5">
          <Switch
            label="Permitir início antecipado"
            description="A etapa pode começar antes da anterior terminar."
            defaultChecked
          />
          <Switch label="Etapa terceirizada" description="Registra fornecedor e datas de envio/retorno." />
          <Checkbox
            label="Exigir formulário ao apontar"
            description="O operador preenche os campos a cada registro."
            defaultChecked
          />
          <Checkbox label="Etapa do tipo check" description="Confirmação com um clique, sem quantidade." />
          <Checkbox label="Opção indisponível" disabled />
        </div>
      </Specimen>
    </ShowroomSection>
  );
}
