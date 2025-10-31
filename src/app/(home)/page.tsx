import Todo from "@/components/todos-component";
import { requireAuth } from "@/lib/auth-utils";

export default async function HomePage() {
  await requireAuth();
  return <Todo />;
}
