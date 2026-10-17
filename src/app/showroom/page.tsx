import type { Metadata } from "next";
import { ShowroomPage } from "@/ui/features/showroom/showroom-page";

export const metadata: Metadata = {
  title: "UI Kit · Showroom",
  description: "Catálogo vivo dos componentes de src/ui.",
};

export default function Page() {
  return <ShowroomPage />;
}
