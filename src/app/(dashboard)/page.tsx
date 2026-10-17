import type { Metadata } from "next";
import { DashboardPage } from "@/ui/features/dashboard";

export const metadata: Metadata = {
  title: "Início",
};

export default function HomePage() {
  return <DashboardPage />;
}
