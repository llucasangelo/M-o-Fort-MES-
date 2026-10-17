import { DashboardScreen } from "./screens/dashboard-screen";
import { LoginScreen } from "./screens/login-screen";
import { OrderDetailScreen } from "./screens/order-detail-screen";
import { OrdersScreen } from "./screens/orders-screen";
import { ProductsScreen } from "./screens/products-screen";
import { screenAnchor } from "./screens/screen-frame";
import { SettingsScreen } from "./screens/settings-screen";
import { ShopFloorScreen } from "./screens/shop-floor-screen";
import { CountScreen } from "./screens/count-screen";
import { ProductionManagerScreen } from "./screens/production-manager-screen";
import { ShowroomSection } from "./showroom-section";

export const demoScreens = [
  { id: "login", label: "Login", Screen: LoginScreen },
  { id: "painel", label: "Painel", Screen: DashboardScreen },
  { id: "pedidos", label: "Pedidos", Screen: OrdersScreen },
  { id: "pedido-detalhe", label: "Detalhe do pedido", Screen: OrderDetailScreen },
  { id: "producao", label: "Produção — gestor", Screen: ProductionManagerScreen },
  { id: "operador", label: "Modo operador", Screen: ShopFloorScreen },
  { id: "conferencia", label: "Conferência final", Screen: CountScreen },
  { id: "produtos", label: "Editor de produto", Screen: ProductsScreen },
  { id: "configuracoes", label: "Configurações", Screen: SettingsScreen },
] as const;

export function ScreensSection() {
  return (
    <ShowroomSection
      id="telas"
      eyebrow="07 · Telas"
      title="Demonstração das telas"
      description="Esboços das telas do V1 montados só com a lib. Dados ilustrativos. A navegação lateral de cada tela leva até a tela correspondente."
    >
      <nav aria-label="Índice de telas">
        <ol className="flex flex-wrap gap-2">
          {demoScreens.map((screen, index) => (
            <li key={screen.id}>
              <a
                href={`#${screenAnchor(screen.id)}`}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-fg hover:border-primary"
              >
                <span className="text-xs text-fg-subtle tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {screen.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {demoScreens.map(({ id, Screen }) => (
        <Screen key={id} />
      ))}
    </ShowroomSection>
  );
}
