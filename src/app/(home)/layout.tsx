import { ReactNode } from "react";
import { Header } from "@/components/header";
import { getQueryClient, trpc } from "@/trpc/server";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

interface HomeLayoutProps {
  children: ReactNode;
}

export default function HomeLayout({ children }: HomeLayoutProps) {
  const queryClient = getQueryClient();
  void queryClient.prefetchQuery(trpc.getUsers.queryOptions());
  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Header />
      </HydrationBoundary>

      {/* Main content */}
      <main className="px-4 pt-16 md:px-8 lg:px-16">{children}</main>
    </div>
  );
}
