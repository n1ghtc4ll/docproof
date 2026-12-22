import type { ReactNode } from "react";
import { Shell } from "~~/components/Shell";
import "~~/styles/globals.css";

export const metadata = {
  title: "DocProof • Реестр документов",
  description: "Регистрация и проверка SHA-256 в локальной сети Hardhat",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
