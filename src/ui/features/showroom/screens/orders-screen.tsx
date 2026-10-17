import { Download, Plus, Search } from "lucide-react";
import { DataTable } from "@/ui/components/data-table";
import { PageHeader } from "@/ui/components/page-header";
import { Tabs } from "@/ui/components/tabs";
import { Button } from "@/ui/primitives/button";
import { Input, Select } from "@/ui/primitives/input";
import { demoOrderColumns } from "../data-section";
import { demoOrders } from "../showroom-fixtures";
import { ScreenFrame } from "./screen-frame";

const productFilter = [
  { value: "", label: "Todos os produtos" },
  { value: "montante", label: "Montante novo" },
  { value: "longarina", label: "Longarina nova" },
];

export function OrdersScreen() {
  const byState = (state: string) => demoOrders.filter((order) => order.state === state);
  const table = (caption: string, rows: typeof demoOrders) => (
    <DataTable caption={caption} columns={demoOrderColumns} rows={rows} getRowId={(row) => row.id} />
  );

  return (
    <ScreenFrame
      id="pedidos"
      active="pedidos"
      title="Pedidos — lista"
      description="Todos os pedidos de venda com filtros por status, produto e busca."
    >
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Vendas"
          title="Pedidos"
          description="Cada pedido gera uma OP por item e segue o fluxo configurado."
          actions={
            <>
              <Button variant="outline" iconLeft={<Download className="size-4" />}>
                Exportar
              </Button>
              <Button iconLeft={<Plus className="size-4" />}>Novo pedido</Button>
            </>
          }
        />
        <div className="flex flex-col gap-3 @xl:flex-row">
          <div className="relative flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
            />
            <Input aria-label="Buscar pedido" placeholder="Número do pedido ou cliente" className="pl-9" />
          </div>
          <Select
            aria-label="Filtrar por produto"
            options={productFilter}
            defaultValue=""
            className="@xl:w-56"
          />
        </div>
        <Tabs
          label="Status dos pedidos"
          items={[
            { id: "todos", label: "Todos", count: demoOrders.length, content: table("Todos", demoOrders) },
            {
              id: "producao",
              label: "Em produção",
              count: byState("active").length,
              content: table("Em produção", byState("active")),
            },
            {
              id: "bloqueados",
              label: "Bloqueados",
              count: byState("blocked").length,
              content: table("Bloqueados", byState("blocked")),
            },
            {
              id: "concluidos",
              label: "Concluídos",
              count: byState("done").length,
              content: table("Concluídos", byState("done")),
            },
          ]}
        />
      </div>
    </ScreenFrame>
  );
}
