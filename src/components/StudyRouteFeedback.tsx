import { useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function StudyRouteError() {
  const router = useRouter();
  return <div role="alert"><p>Não foi possível carregar seus estudos.</p><Button className="mt-3" onClick={() => router.invalidate()}>Tentar novamente</Button></div>;
}
export function StudyRouteNotFound() {
  return <p>Conteúdo não encontrado.</p>;
}