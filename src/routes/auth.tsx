import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { ArrowRight, Eye, Fingerprint, LockKeyhole, ShieldCheck, Sparkles, Swords } from "lucide-react";
import "@lovable.dev/cloud-auth-js/styles.css";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Prontidão" },
      { name: "description", content: "Acesse sua plataforma de preparação para ESA e PMERJ." },
      { property: "og:title", content: "Prontidão — Preparação ESA & PMERJ" },
      { property: "og:description", content: "Sua preparação começa aqui." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const redirecting = useRef(false);

  const enterSelection = useCallback(() => {
    if (redirecting.current) return;
    redirecting.current = true;
    setLeaving(true);
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      const go = () => navigate({ to: "/", replace: true });
      const viewTransitionDocument = document as Document & {
        startViewTransition?: (callback: () => void | Promise<void>) => unknown;
      };
      if (viewTransitionDocument.startViewTransition) {
        viewTransitionDocument.startViewTransition(() => go());
      } else {
        void go();
      }
    }, prefersReducedMotion ? 0 : 1650);
  }, [navigate]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) enterSelection();
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s) enterSelection();
    });
    return () => data.subscription.unsubscribe();
  }, [enterSelection]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        toast.success("Conta criada. Confirme pelo link enviado ao seu e-mail.");
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function oauth() {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (r.error) toast.error(String(r.error.message ?? r.error));
  }

  return (
    <main className={`auth-shell relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 sm:px-6 ${leaving ? "auth-leaving" : ""}`}>
      <div className="auth-noise pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="auth-glow auth-glow-one pointer-events-none absolute" aria-hidden="true" />
      <div className="auth-glow auth-glow-two pointer-events-none absolute" aria-hidden="true" />
      <div className="auth-frame relative z-10 grid w-full max-w-6xl overflow-hidden lg:grid-cols-[1.04fr_.96fr]">
        <section className="auth-showcase relative hidden min-h-[690px] flex-col justify-between overflow-hidden p-10 lg:flex xl:p-14">
          <div className="auth-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="auth-brand-mark flex h-11 w-11 items-center justify-center rounded-xl"><ShieldCheck size={23} strokeWidth={1.8} /></div>
            <div><div className="font-display text-sm font-extrabold tracking-[.2em] text-white">PRONTIDÃO</div><div className="mt-0.5 text-[10px] font-semibold tracking-[.24em] text-white/45">PLATAFORMA DE PREPARAÇÃO</div></div>
          </div>
          <div className="relative z-10 max-w-lg">
            <div className="auth-kicker mb-6 inline-flex items-center gap-2 rounded-full px-3 py-2 text-[10px] font-bold tracking-[.2em]"><Sparkles size={12} /> DISCIPLINA. ESTRATÉGIA. EVOLUÇÃO.</div>
            <h1 className="font-display text-5xl font-extrabold leading-[1.04] tracking-[-.055em] text-white xl:text-6xl">Sua próxima<br />conquista começa<br /><span className="auth-heading-accent">aqui.</span></h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-white/55">Um só lugar para organizar sua rotina, acompanhar sua evolução e chegar mais preparado ao seu objetivo.</p>
            <div className="mt-12 grid max-w-md grid-cols-2 gap-3">
              <div className="auth-track-card rounded-xl p-4"><div className="mb-5 flex items-center justify-between"><span className="text-[10px] font-bold tracking-[.18em] text-white/45">CARREIRA MILITAR</span><Swords size={16} className="text-emerald-300" /></div><div className="font-display text-xl font-extrabold text-white">PMERJ</div><div className="mt-1 text-xs text-white/45">Polícia Militar</div><div className="auth-track-line mt-4" /></div>
              <div className="auth-track-card auth-track-card-esa rounded-xl p-4"><div className="mb-5 flex items-center justify-between"><span className="text-[10px] font-bold tracking-[.18em] text-white/45">FORMAÇÃO MILITAR</span><Fingerprint size={16} className="text-amber-200" /></div><div className="font-display text-xl font-extrabold text-white">ESA</div><div className="mt-1 text-xs text-white/45">Escola de Sargentos</div><div className="auth-track-line auth-track-line-esa mt-4" /></div>
            </div>
          </div>
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-[10px] font-medium tracking-[.12em] text-white/35"><span>PREPARE-SE PARA O PRÓXIMO PASSO</span><span className="flex items-center gap-2"><span className="auth-status-dot" /> AMBIENTE DE ESTUDOS</span></div>
          <div className="auth-orbit auth-orbit-one" aria-hidden="true" /><div className="auth-orbit auth-orbit-two" aria-hidden="true" />
        </section>
        <section className="auth-form-side flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-[390px] anim-rise">
            <div className="mb-10 flex items-center gap-3 lg:hidden"><div className="auth-brand-mark flex h-10 w-10 items-center justify-center rounded-xl"><ShieldCheck size={21} /></div><div><div className="font-display text-sm font-extrabold tracking-[.2em] text-white">PRONTIDÃO</div><div className="text-[10px] tracking-[.18em] text-white/40">ESA & PMERJ</div></div></div>
            <div className="mb-8"><div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[.2em] text-emerald-300/80"><span className="h-px w-6 bg-emerald-300/60" /> ACESSO À PLATAFORMA</div><h2 className="font-display text-3xl font-bold tracking-[-.04em] text-white">{mode === "in" ? "Bom ter você de volta." : "Comece sua jornada."}</h2><p className="mt-2 text-sm leading-6 text-white/45">{mode === "in" ? "Entre na sua conta e continue de onde parou." : "Crie sua conta para acompanhar sua preparação."}</p></div>
            <form onSubmit={submit} className="space-y-5">
              <div className="space-y-2"><Label htmlFor="email" className="text-xs font-semibold text-white/70">E-mail</Label><Input id="email" type="email" autoComplete="email" placeholder="voce@exemplo.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input h-12 rounded-lg px-4 text-sm text-white placeholder:text-white/25" /></div>
              <div className="space-y-2"><div className="flex items-center justify-between"><Label htmlFor="pw" className="text-xs font-semibold text-white/70">Senha</Label><span className="text-[10px] text-white/30">Mínimo de 6 caracteres</span></div><div className="relative"><Input id="pw" type={showPassword ? "text" : "password"} autoComplete={mode === "in" ? "current-password" : "new-password"} placeholder="Digite sua senha" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} className="auth-input h-12 rounded-lg px-4 pr-12 text-sm text-white placeholder:text-white/25" /><button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-2 text-white/35 transition hover:text-white/80"><Eye size={16} /></button></div></div>
              <Button type="submit" className="auth-submit group h-12 w-full rounded-lg text-sm font-bold" disabled={busy}>{busy ? "Aguarde..." : mode === "in" ? "Entrar na plataforma" : "Criar minha conta"}{!busy && <ArrowRight size={16} className="ml-2 transition-transform duration-200 group-hover:translate-x-1" />}</Button>
            </form>
            <div className="my-7 flex items-center gap-4"><div className="h-px flex-1 bg-white/10" /><span className="text-[10px] font-semibold tracking-[.16em] text-white/30">OU CONTINUE COM</span><div className="h-px flex-1 bg-white/10" /></div>
            <Button type="button" variant="outline" className="auth-social h-11 w-full rounded-lg text-xs font-semibold" onClick={() => oauth()}><svg aria-hidden="true" viewBox="0 0 48 48" className="mr-2 h-[17px] w-[17px]"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.66 5.94c4.47-4.13 7.12-10.2 7.12-17.59Z"/><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 0)"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.86l-7.66-5.94c-2.13 1.43-4.86 2.28-8.24 2.28-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>Continuar com Google</Button>
            <button type="button" className="mt-7 w-full text-center text-xs text-white/45 transition hover:text-white/80" onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? <>Ainda não tem uma conta? <span className="font-bold text-emerald-300">Criar conta</span></> : <>Já tem uma conta? <span className="font-bold text-emerald-300">Entrar</span></>}</button>
            <div className="mt-10 flex items-center justify-center gap-2 text-[10px] tracking-[.08em] text-white/25"><LockKeyhole size={12} /> CONEXÃO SEGURA · SEUS DADOS PROTEGIDOS</div>
            <div className="mt-7 text-center"><Link to="/" className="text-[11px] text-white/30 transition hover:text-white/65">Voltar ao início</Link></div>
          </div>
        </section>
      </div>
      {leaving && (
        <div className="auth-departure" aria-live="polite" role="status">
          <div className="auth-departure-grid" />
          <div className="auth-departure-flare" />
          <div className="auth-departure-beam auth-departure-beam-a" />
          <div className="auth-departure-beam auth-departure-beam-b" />
          <div className="auth-departure-ring auth-departure-ring-a" />
          <div className="auth-departure-ring auth-departure-ring-b" />
          <div className="auth-departure-ring auth-departure-ring-c" />
          <div className="auth-departure-particles" aria-hidden="true">
            <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
          </div>
          <div className="auth-departure-core">
            <span className="auth-departure-index">PRONTIDÃO <i /> 01 / 03</span>
            <div className="auth-departure-emblem"><ShieldCheck size={36} strokeWidth={1.45} /></div>
            <span className="auth-departure-kicker">IDENTIDADE VALIDADA</span>
            <strong>ACESSO LIBERADO<span>.</span></strong>
            <span className="auth-departure-caption">DOIS CAMINHOS. UM OBJETIVO.</span>
            <div className="auth-departure-progress"><span /></div>
          </div>
          <div className="auth-departure-edge auth-departure-edge-top" />
          <div className="auth-departure-edge auth-departure-edge-bottom" />
        </div>
      )}
    </main>
  );
}
