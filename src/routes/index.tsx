import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Code2,
  Globe,
  Mail,
  MapPin,
  Menu,
  Minus,
  Palette,
  Phone,
  Plus,
  Rocket,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/logo-mark";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import auroraImg from "@/assets/portfolio/aurora.jpg";
import novaImg from "@/assets/portfolio/nova.jpg";
import velaImg from "@/assets/portfolio/vela.jpg";
import norteImg from "@/assets/portfolio/norte.jpg";
import helixLogo from "@/assets/logos/helix-logo.png";
import verdeLogo from "@/assets/logos/verde-logo.png";
import luminaLogo from "@/assets/logos/lumina-logo.png";
import atlasLogo from "@/assets/logos/atlas-logo.png";

const WHATSAPP_NUMBER = "351932111175";
const getWhatsAppUrl = (text: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NexByte — Criação de Websites Profissionais em Portugal" },
      {
        name: "description",
        content:
          "Desenvolvimento de websites, landing pages, identidade visual, SEO e Google Business para empresas em todo Portugal. Design premium e alta conversão.",
      },
      { property: "og:title", content: "NexByte — Criação de Websites em Portugal" },
      {
        property: "og:description",
        content:
          "Websites que fazem empresas crescer. Design premium, mobile first e otimizado para conversão.",
      },
    ],
  }),
  component: Index,
});

/* ============================================================
   PRIMITIVAS
   ============================================================ */

/**
 * Registo partilhado de "entrou em cena".
 *
 * Um IntersectionObserver perde elementos quando o scroll é rápido, e um
 * elemento perdido fica invisível para sempre. Esta varredura em rAF olha
 * para a posição real, por isso nada fica por mostrar.
 */
type EnterWatcher = { el: HTMLElement; run: () => void };
let watchers: EnterWatcher[] = [];
let sweepRaf = 0;
let sweepBound = false;

function sweepEnter() {
  sweepRaf = 0;
  if (!watchers.length) return;
  const line = window.innerHeight * 0.92;
  const pending: EnterWatcher[] = [];
  for (const w of watchers) {
    if (w.el.getBoundingClientRect().top < line) w.run();
    else pending.push(w);
  }
  watchers = pending;
}

function requestSweep() {
  if (!sweepRaf) sweepRaf = requestAnimationFrame(sweepEnter);
}

function watchEnter(el: HTMLElement, run: () => void) {
  watchers.push({ el, run });
  if (!sweepBound) {
    sweepBound = true;
    window.addEventListener("scroll", requestSweep, { passive: true });
    window.addEventListener("resize", requestSweep);
  }
  requestSweep();
  return () => {
    watchers = watchers.filter((w) => w.el !== el);
  };
}

function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const cleanups = els.map((el) => watchEnter(el, () => el.classList.add("reveal-in")));
    return () => cleanups.forEach((fn) => fn());
  }, []);
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    const inBand = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) inBand.add(e.target.id);
          else inBand.delete(e.target.id);
        });
        setActive(ids.find((id) => inBand.has(id)) ?? "");
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5] },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let alive = true;
    const stop = watchEnter(el, () => {
      const start = performance.now();
      const step = (t: number) => {
        if (!alive) return;
        const p = Math.min(1, (t - start) / 1400);
        setN(Math.floor((1 - Math.pow(1 - p, 3)) * to));
        if (p < 1) requestAnimationFrame(step);
        else setN(to);
      };
      requestAnimationFrame(step);
    });
    return () => {
      alive = false;
      stop();
    };
  }, [to]);
  return (
    <span ref={ref} className="num">
      {n.toLocaleString("pt-PT")}
      {suffix}
    </span>
  );
}

function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? (h.scrollTop / max) * 100 : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[65] h-[3px] sm:h-[2px]">
      <div className="h-full bg-brand transition-[width] duration-150" style={{ width: `${p}%` }} />
    </div>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 1.5);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Voltar ao topo"
      className={cn(
        "fixed bottom-[5.5rem] right-5 z-[60] grid h-11 w-11 place-items-center rounded-full border border-border bg-white text-meta shadow-[0_6px_18px_-8px_rgb(11_18_32/25%)] transition-all duration-300 hover:text-foreground sm:bottom-[6.75rem] sm:right-8",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
      )}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}

function WhatsAppFloat() {
  return (
    <a
      href={getWhatsAppUrl("Olá NexByte, gostaria de falar sobre um projeto.")}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-5 right-5 z-[60] flex h-14 items-center gap-0 overflow-hidden rounded-full bg-[#25D366] pl-4 pr-4 shadow-[0_10px_28px_-10px_rgb(37_211_102/60%)] transition-all duration-300 hover:shadow-[0_14px_34px_-10px_rgb(37_211_102/70%)] sm:bottom-8 sm:right-8"
      aria-label="Falar no WhatsApp"
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0 text-white" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold text-white transition-all duration-300 group-hover:ml-2.5 group-hover:max-w-[8rem]">
        Falar agora
      </span>
    </a>
  );
}

/* ============================================================
   PÁGINA
   ============================================================ */

function Index() {
  useReveal();
  const [navOpen, setNavOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <ScrollProgress />
      <WhatsAppFloat />
      <BackToTop />
      <Nav open={navOpen} setOpen={setNavOpen} />
      <main>
        <Hero />
        <Services />
        <Portfolio />
        <Process />
        <Plans />
        <Brand />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

/* ---------------- NAV ---------------- */

const NAV_LINKS: [string, string][] = [
  ["Serviços", "servicos"],
  ["Projetos", "projetos"],
  ["Processo", "processo"],
  ["Planos", "planos"],
  ["Logótipo", "logotipo"],
  ["FAQ", "faq"],
];
const NAV_IDS = NAV_LINKS.map(([, id]) => id);

function Nav({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(NAV_IDS);
  const activeIndex = NAV_IDS.indexOf(active);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 16);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-border bg-white shadow-[0_1px_12px_-6px_rgb(11_18_32/18%)]"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#top"
          className="flex min-h-11 shrink-0 items-center gap-2.5"
          aria-label="NexByte — ir para o início"
        >
          <LogoMark className="h-9 w-9 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight">NexByte</span>
        </a>

        {/* Onde estou: no telemóvel a navegação está escondida, por isso esta
            etiqueta é a única pista da secção atual. */}
        <div className="flex min-w-0 flex-1 justify-center md:hidden" aria-hidden>
          <span
            className={cn(
              "truncate rounded-full bg-surface px-3 py-1 text-xs font-medium text-meta transition-opacity duration-300",
              scrolled && activeIndex >= 0 ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            {NAV_LINKS[Math.max(activeIndex, 0)][0]}
          </span>
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                active === id
                  ? "bg-surface text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </a>
          ))}
        </nav>

        <a
          href={getWhatsAppUrl("Olá NexByte, gostaria de pedir um orçamento através do site.")}
          className="hidden min-h-11 shrink-0 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover md:inline-flex"
        >
          Pedir orçamento
        </a>

        <button
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-surface md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-white md:hidden">
          <nav className="mx-auto max-w-6xl px-5 py-2 sm:px-8">
            {NAV_LINKS.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setOpen(false)}
                aria-current={active === id ? "true" : undefined}
                className={cn(
                  "flex min-h-12 items-center justify-between border-b border-border text-base transition-colors last:border-b-0",
                  active === id ? "font-semibold text-brand" : "text-muted-foreground",
                )}
              >
                {label}
                {active === id ? (
                  <span className="text-xs font-semibold text-brand">aqui</span>
                ) : (
                  <ArrowUpRight className="h-4 w-4 opacity-30" />
                )}
              </a>
            ))}
            <a
              href={getWhatsAppUrl("Olá NexByte, gostaria de pedir um orçamento.")}
              className="my-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand text-base font-semibold text-white"
            >
              Pedir orçamento <ArrowRight className="h-4 w-4" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

/* ---------------- HERO ---------------- */

const STATS = [
  { v: 1000, s: "+", l: "clientes atendidos" },
  { v: 5, s: "+", l: "anos de experiência" },
  { v: 40, s: "+", l: "projetos enterprise" },
  { v: 95, s: "+", l: "pontos no Lighthouse" },
];

/**
 * Fundo animado do hero.
 *
 * Quatro camadas, todas em CSS: uma grelha que deriva, três manchas de luz
 * com ritmos diferentes (para o movimento nunca se repetir à vista) e um
 * feixe que atravessa de tempos a tempos.
 *
 * A máscara apaga tudo antes de o conteúdo acabar, para o texto nunca
 * assentar sobre as zonas mais carregadas.
 */
function HeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="hero-grid absolute inset-0" />

      <div className="aurora-a absolute -left-[15%] -top-[30%] h-[42rem] w-[42rem] rounded-full" />
      <div className="aurora-b absolute -right-[18%] -top-[18%] h-[38rem] w-[38rem] rounded-full" />
      <div className="aurora-c absolute left-[25%] top-[8%] h-[34rem] w-[34rem] rounded-full" />

      {/* impulsos a descer, encostados às linhas da grelha (múltiplos de 60px) */}
      {[
        { left: "12%", delay: "0s", duration: "7s" },
        { left: "31%", delay: "2.4s", duration: "9s" },
        { left: "68%", delay: "1.2s", duration: "8s" },
        { left: "86%", delay: "4s", duration: "10s" },
      ].map((l) => (
        <span
          key={l.left}
          className="pulse-line absolute top-0 h-20 w-px"
          style={{ left: l.left, animationDelay: l.delay, animationDuration: l.duration }}
        />
      ))}

      <div className="hero-beam absolute -inset-y-10 left-0 w-full" />

      {/* Esbatimento final por cima, em vez de mask-image: o Safari do iOS não
          repinta máscaras sobre filhos animados e deixa rastos. */}
      <div className="hero-fade absolute inset-x-0 bottom-0 h-2/5" />
    </div>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pb-14 pt-28 sm:pb-24 sm:pt-40">
      <HeroBackdrop />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="reveal inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-1.5 text-xs font-semibold text-brand">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Agência web em Portugal
          </span>

          <h1 className="reveal mt-6 font-display text-[2.15rem] font-bold leading-[1.08] sm:mt-7 sm:text-[3.5rem] sm:leading-[1.06] lg:text-[4rem]">
            Criamos websites que fazem empresas{" "}
            <span className="underline-brand text-brand">crescer</span>.
          </h1>

          <p className="reveal mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:mt-7 sm:text-lg">
            Websites, landing pages e presença digital para empresas em todo Portugal. Do briefing
            ao lançamento em 7 a 21 dias.
          </p>

          <div className="reveal mt-7 flex flex-col items-center justify-center gap-3 sm:mt-9 sm:flex-row">
            <a
              href={getWhatsAppUrl(
                "Olá NexByte, gostaria de pedir um orçamento para o meu projeto.",
              )}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-white transition-colors hover:bg-brand-hover sm:w-auto"
            >
              Pedir orçamento
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#projetos"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-white px-7 text-base font-semibold text-foreground transition-colors hover:bg-surface sm:w-auto"
            >
              Ver projetos
            </a>
          </div>

          <p className="reveal mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-meta sm:mt-6">
            <span className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-brand text-brand" />
              ))}
            </span>
            Mais de 1000 clientes · resposta em 1 hora
          </p>
        </div>

        {/* Sem imagem, os números fecham o hero. A linha por cima separa-os
            do bloco de texto para não ficarem a flutuar. */}
        <dl className="reveal mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-y-8 border-t border-border pt-12 sm:mt-16 sm:gap-y-10 sm:pt-14 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.l} className="text-center">
              <dt className="font-display text-xl font-bold sm:text-2xl">
                <CountUp to={s.v} suffix={s.s} />
              </dt>
              <dd className="mt-1 text-xs text-meta">{s.l}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ---------------- SECÇÃO ---------------- */

function Section({
  id,
  kicker,
  title,
  lead,
  children,
  tone = "light",
  className,
}: {
  id?: string;
  kicker: string;
  title: ReactNode;
  lead?: string;
  children: ReactNode;
  tone?: "light" | "surface" | "ink";
  className?: string;
}) {
  const dark = tone === "ink";
  return (
    <section
      id={id}
      className={cn(
        "py-20 sm:py-28",
        tone === "surface" && "bg-surface",
        dark && "bg-ink text-white",
        className,
      )}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p
            className={cn(
              "reveal text-xs font-semibold uppercase tracking-[0.12em]",
              dark ? "text-ink-accent" : "text-brand",
            )}
          >
            {kicker}
          </p>
          <h2 className="reveal mt-4 font-display text-[2rem] font-bold leading-tight sm:text-[2.5rem]">
            {title}
          </h2>
          {lead && (
            <p
              className={cn(
                "reveal mx-auto mt-5 max-w-xl text-base leading-relaxed",
                dark ? "text-ink-muted" : "text-muted-foreground",
              )}
            >
              {lead}
            </p>
          )}
        </div>
        <div className="mt-14 sm:mt-16">{children}</div>
      </div>
    </section>
  );
}

/* ---------------- SERVIÇOS ---------------- */

const services = [
  {
    icon: Globe,
    title: "Website Institucional",
    desc: "Presença digital sólida, moderna e alinhada com a sua marca.",
  },
  {
    icon: Rocket,
    title: "Landing Pages",
    desc: "Páginas focadas em conversão para as suas campanhas.",
  },
  {
    icon: MapPin,
    title: "Google Business",
    desc: "Perfis otimizados para atrair mais chamadas e clientes locais.",
  },
  {
    icon: ShoppingBag,
    title: "Lojas Online",
    desc: "E-commerce rápido, seguro e pronto para vender.",
  },
  { icon: Sparkles, title: "Logótipos", desc: "Identidade única, memorável e profissional." },
  { icon: Search, title: "SEO", desc: "Aparecer no Google para as pesquisas certas." },
  {
    icon: Palette,
    title: "Identidade Visual",
    desc: "Branding coerente em todos os pontos de contacto.",
  },
  {
    icon: TrendingUp,
    title: "Otimização de Conversão",
    desc: "Mais leads e vendas a partir do mesmo tráfego.",
  },
];

function Services() {
  const railRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  // Posição no carrossel, só para o indicador. No desktop a lista é uma
  // grelha e o indicador não aparece.
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const on = () => {
      const max = el.scrollWidth - el.clientWidth;
      setPage(max <= 0 ? 0 : Math.round((el.scrollLeft / max) * (services.length - 1)));
    };
    on();
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);

  return (
    <Section
      id="servicos"
      tone="surface"
      kicker="Serviços"
      title="Tudo o que a sua empresa precisa online"
      lead="De um site novo à presença no Google — tratamos de tudo, de ponta a ponta."
    >
      {/* No telemóvel os oito cartões empilhados davam 2471px de altura.
          Passam a deslizar na horizontal, com o cartão seguinte à espreita
          para se perceber que há mais. No desktop volta a ser grelha — e é
          a mesma lista, não uma cópia escondida por CSS. */}
      <div
        ref={railRef}
        className="scrollbar-hide -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4"
      >
        {services.map((s, i) => (
          <a
            key={s.title}
            href={getWhatsAppUrl(`Olá NexByte, gostaria de saber mais sobre: ${s.title}`)}
            style={{ transitionDelay: `${(i % 4) * 70}ms` }}
            className="reveal card card-hover group flex w-[76vw] shrink-0 snap-start flex-col rounded-xl p-6 sm:w-auto sm:shrink"
          >
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-soft text-brand">
              <s.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
              Saber mais
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        ))}
      </div>

      {/* indicador de posição, só no telemóvel */}
      <div className="mt-7 flex justify-center gap-1.5 sm:hidden" aria-hidden>
        {services.map((s, i) => (
          <span
            key={s.title}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === page ? "w-5 bg-brand" : "w-1.5 bg-brand/25",
            )}
          />
        ))}
      </div>
    </Section>
  );
}

/* ---------------- PROJETOS ---------------- */

const projects = [
  {
    name: "Aurora Studio",
    sector: "Arquitetura",
    location: "Porto",
    image: auroraImg,
    description:
      "Presença digital minimalista para um estúdio de arquitetura premiado, focada em visual impactante e UX fluida.",
    results: [
      { value: "+218%", label: "pedidos de orçamento" },
      { value: "1,4s", label: "carregamento" },
      { value: "98", label: "Lighthouse" },
    ],
  },
  {
    name: "Nova Café",
    sector: "Restauração",
    location: "Lisboa",
    image: novaImg,
    description:
      "Landing page vibrante para uma marca de café artesanal, otimizada para subscrições e pedidos rápidos.",
    results: [
      { value: "+312%", label: "subscrições no 1º mês" },
      { value: "6,8%", label: "taxa de conversão" },
      { value: "42s", label: "tempo na página" },
    ],
  },
  {
    name: "Vela Boutique",
    sector: "Moda & retalho",
    location: "Cascais",
    image: velaImg,
    description:
      "Loja online sofisticada com navegação intuitiva, focada na experiência de luxo e conversão em telemóvel.",
    results: [
      { value: "+165%", label: "vendas online" },
      { value: "−41%", label: "abandono de carrinho" },
      { value: "4,9★", label: "avaliação" },
    ],
  },
  {
    name: "Norte Advogados",
    sector: "Advocacia",
    location: "Braga",
    image: norteImg,
    description:
      "Portal jurídico de alta autoridade, focado em clareza informativa e geração de leads via SEO local.",
    results: [
      { value: "#1", label: "no Google local" },
      { value: "+520%", label: "tráfego orgânico" },
      { value: "34", label: "leads por mês" },
    ],
  },
];

function Portfolio() {
  return (
    <Section
      id="projetos"
      kicker="Projetos"
      title="Resultados que dá para medir"
      lead="Alguns dos negócios que ajudámos a crescer — e os números que isso deu."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {projects.map((p, i) => (
          <article
            key={p.name}
            style={{ transitionDelay: `${(i % 2) * 90}ms` }}
            className="reveal card card-hover group flex flex-col overflow-hidden rounded-2xl"
          >
            <div className="aspect-[16/10] overflow-hidden bg-surface">
              <img
                src={p.image}
                alt={`Website desenvolvido para ${p.name}`}
                loading="lazy"
                width={1600}
                height={1000}
                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-1 flex-col p-7">
              <p className="text-xs font-medium text-meta">
                {p.location} · {p.sector}
              </p>
              <h3 className="mt-2 font-display text-xl font-bold">{p.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.description}</p>

              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-6">
                {p.results.map((r) => (
                  <div key={r.label}>
                    <dt className="num font-display text-lg font-bold text-brand">{r.value}</dt>
                    <dd className="mt-0.5 text-xs leading-snug text-meta">{r.label}</dd>
                  </div>
                ))}
              </dl>

              <a
                href={getWhatsAppUrl(
                  `Olá NexByte, vi o projeto ${p.name} no site e queria algo semelhante para o meu negócio.`,
                )}
                className="mt-auto inline-flex min-h-11 items-center gap-2 pt-5 text-sm font-semibold text-brand"
              >
                Quero um site assim
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

/* ---------------- PROCESSO (secção escura, dá ritmo à página) ---------------- */

const steps: [string, string][] = [
  ["Briefing", "Compreendemos o seu negócio e objetivos."],
  ["Design", "Prototipagem visual alinhada com a marca."],
  ["Desenvolvimento", "Código limpo, rápido e responsivo."],
  ["Revisões", "Ajustes finos até ficar perfeito."],
  ["Publicação", "Lançamento e configuração no seu domínio."],
  ["Suporte", "Acompanhamento contínuo pós-lançamento."],
];

const included = [
  { icon: Smartphone, t: "Mobile first" },
  { icon: Zap, t: "Carregamento rápido" },
  { icon: Search, t: "Otimizado para o Google" },
  { icon: ShieldCheck, t: "Suporte depois do lançamento" },
];

function Process() {
  return (
    <Section
      id="processo"
      tone="ink"
      kicker="Processo"
      title="Simples, transparente, previsível"
      lead="Seis passos, entre 7 e 21 dias. Sabe sempre em que ponto está o seu projeto."
    >
      <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map(([t, d], i) => (
          <li key={t} style={{ transitionDelay: `${(i % 3) * 70}ms` }} className="reveal">
            <span className="num font-display text-sm font-bold text-ink-accent">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-3 text-lg font-semibold text-white">{t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{d}</p>
          </li>
        ))}
      </ol>

      <div className="reveal mt-16 border-t border-white/10 pt-10">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.12em] text-ink-accent">
          Incluído em todos os projetos
        </p>
        <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {included.map((it) => (
            <li key={it.t} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10 text-ink-accent">
                <it.icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-medium text-white">{it.t}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ---------------- PLANOS ---------------- */

const plans = [
  {
    name: "Landing Page",
    desc: "Ideal para pequenas empresas.",
    features: [
      "1 página otimizada",
      "Design personalizado",
      "Formulário de contacto",
      "SEO básico",
      "100% Mobile",
    ],
  },
  {
    name: "Website Profissional",
    desc: "Ideal para empresas em crescimento.",
    features: [
      "Até 6 páginas",
      "Design premium exclusivo",
      "Blog opcional",
      "SEO on-page",
      "Integração WhatsApp",
      "Google Analytics",
    ],
    featured: true,
  },
  {
    name: "Solução Completa",
    desc: "Website + Google Business + Branding + SEO.",
    features: [
      "Website Profissional",
      "Identidade visual completa",
      "Google Business otimizado",
      "SEO avançado",
      "Suporte prioritário",
    ],
  },
];

function Plans() {
  return (
    <Section
      id="planos"
      tone="surface"
      kicker="Planos"
      title="Uma solução para cada fase do negócio"
      lead="Orçamento à medida em 24 horas, sem compromisso."
    >
      <div className="grid items-start gap-6 md:grid-cols-3">
        {plans.map((p, i) => (
          <div
            key={p.name}
            style={{ transitionDelay: `${i * 80}ms` }}
            className={cn(
              "reveal flex flex-col rounded-2xl p-8",
              p.featured
                ? "bg-ink text-white shadow-[0_30px_60px_-30px_rgb(11_18_32/50%)] md:-my-4 md:py-12"
                : "card",
            )}
          >
            {p.featured && (
              <span className="mb-5 inline-flex w-fit items-center rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                Mais escolhido
              </span>
            )}
            <h3 className="font-display text-xl font-bold">{p.name}</h3>
            <p
              className={cn(
                "mt-2 text-sm",
                p.featured ? "text-ink-muted" : "text-muted-foreground",
              )}
            >
              {p.desc}
            </p>

            <ul className="mt-7 space-y-3.5">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm">
                  <Check
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      p.featured ? "text-ink-accent" : "text-brand",
                    )}
                  />
                  <span className={p.featured ? "text-white/90" : "text-muted-foreground"}>
                    {f}
                  </span>
                </li>
              ))}
            </ul>

            <a
              href={getWhatsAppUrl(`Olá NexByte, gostaria de um orçamento para o plano: ${p.name}`)}
              className={cn(
                "mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors",
                p.featured
                  ? "bg-brand text-white hover:bg-brand-hover"
                  : "border border-border bg-white text-foreground hover:bg-surface",
              )}
            >
              Pedir orçamento
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------------- MARCA E PRESENÇA LOCAL ---------------- */

const marks = [
  { label: "Helix Labs", logo: helixLogo },
  { label: "Verde Bistrô", logo: verdeLogo },
  { label: "Lumina Joias", logo: luminaLogo },
  { label: "Atlas Capital", logo: atlasLogo },
];

function Brand() {
  return (
    <Section
      id="logotipo"
      kicker="Marca e presença local"
      title="Uma marca que se reconhece à primeira"
      lead="Identidade visual desenhada do zero e um perfil do Google que põe a sua empresa no mapa."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {/* logótipo */}
        <div className="reveal card flex flex-col rounded-2xl p-8">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-soft text-brand">
            <Sparkles className="h-5 w-5" />
          </span>
          <h3 className="mt-5 font-display text-xl font-bold">Logótipo e identidade</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Sem templates e sem ícones genéricos. Três propostas à escolha, entregues em vetor e
            prontas para o site, as redes, a fachada e a papelada.
          </p>

          <div className="mt-7 grid grid-cols-4 gap-3">
            {marks.map((m) => (
              <div
                key={m.label}
                className="grid aspect-square place-items-center rounded-xl bg-surface p-3"
                title={m.label}
              >
                <img
                  src={m.logo}
                  alt={`Logótipo ${m.label}`}
                  loading="lazy"
                  width={512}
                  height={512}
                  className="h-full w-full object-contain opacity-80"
                />
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            {["3 propostas", "Ficheiros SVG, PNG e PDF", "Manual de utilização", "5 dias"].map(
              (d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground"
                >
                  <Check className="h-3.5 w-3.5 text-brand" />
                  {d}
                </span>
              ),
            )}
          </div>

          <a
            href={getWhatsAppUrl(
              "Olá NexByte, gostaria de um orçamento para a criação de um logótipo.",
            )}
            className="mt-auto inline-flex min-h-11 items-center gap-2 pt-7 text-sm font-semibold text-brand"
          >
            Quero o meu logótipo
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        {/* google business */}
        <div
          id="google-business"
          className="reveal card flex flex-col rounded-2xl p-8"
          style={{ transitionDelay: "90ms" }}
        >
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-soft text-brand">
            <MapPin className="h-5 w-5" />
          </span>
          <h3 className="mt-5 font-display text-xl font-bold">Google Business</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Otimizamos o seu perfil para que a empresa apareça primeiro quando alguém procura os
            seus serviços na zona — e para que esse clique vire uma chamada.
          </p>

          <dl className="mt-7 grid grid-cols-3 gap-4 rounded-xl bg-surface p-5 text-center">
            {[
              { v: 3, s: "x", l: "mais chamadas" },
              { v: 128, s: "", l: "avaliações" },
              { v: 92, s: "%", l: "cliques locais" },
            ].map((m) => (
              <div key={m.l}>
                <dt className="font-display text-lg font-bold text-brand">
                  <CountUp to={m.v} suffix={m.s} />
                </dt>
                <dd className="mt-0.5 text-xs leading-snug text-meta">{m.l}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-7 space-y-3">
            {[
              "Topo do mapa nas pesquisas da sua zona",
              "Botão de contacto direto no perfil",
              "Mais avaliações, mais confiança",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3 text-sm text-muted-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                {t}
              </li>
            ))}
          </ul>

          <a
            href={getWhatsAppUrl(
              "Olá NexByte, gostaria de otimizar o meu perfil do Google Business.",
            )}
            className="mt-auto inline-flex min-h-11 items-center gap-2 pt-7 text-sm font-semibold text-brand"
          >
            Quero aparecer no mapa
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </Section>
  );
}

/* ---------------- FAQ ---------------- */

const faqs: [string, string][] = [
  [
    "Quanto tempo demora um website?",
    "Entre 7 e 21 dias úteis, dependendo da complexidade e do plano escolhido.",
  ],
  [
    "O domínio está incluído?",
    "Não. O registo do domínio é um valor à parte, para que tenha total propriedade e liberdade de escolha.",
  ],
  ["O alojamento está incluído?", "Sim, alojamento rápido e seguro incluído."],
  [
    "Posso alterar o site depois?",
    "Claro. Entregamos formação e oferecemos planos de manutenção mensais.",
  ],
  ["O site aparece no Google?", "Todos os sites são otimizados para SEO desde o primeiro dia."],
  ["Fazem manutenção?", "Sim, temos planos de suporte técnico e atualizações contínuas."],
];

function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section
      id="faq"
      tone="surface"
      kicker="Perguntas frequentes"
      title="As dúvidas que nos fazem sempre"
      lead="Não encontra a sua? Fale connosco — respondemos normalmente em menos de uma hora."
    >
      <div className="mx-auto max-w-2xl">
        {faqs.map(([q, a], i) => {
          const isOpen = open === i;
          return (
            <div key={q} className="reveal border-b border-border">
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full min-h-12 items-start justify-between gap-5 py-5 text-left"
              >
                <span className="text-base font-semibold">{q}</span>
                <span
                  className={cn(
                    "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors",
                    isOpen ? "bg-brand text-white" : "bg-white text-meta",
                  )}
                >
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
              <div
                className={cn(
                  "grid overflow-hidden text-base leading-relaxed text-muted-foreground transition-all duration-300",
                  isOpen ? "grid-rows-[1fr] pb-6 opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="min-h-0">{a}</div>
              </div>
            </div>
          );
        })}

        <div className="mt-10 text-center">
          <a
            href={getWhatsAppUrl("Olá NexByte, tenho uma dúvida sobre os vossos serviços.")}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border bg-white px-7 text-base font-semibold text-foreground transition-colors hover:bg-white/60"
          >
            Falar connosco
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </Section>
  );
}

/* ---------------- CTA FINAL ---------------- */

function FinalCTA() {
  return (
    <section className="bg-brand py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
        <h2 className="reveal font-display text-[2rem] font-bold leading-tight text-white sm:text-[2.75rem]">
          O próximo cliente está a uma pesquisa de distância
        </h2>
        <p className="reveal mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/85">
          Conte-nos o que precisa. Respondemos em menos de uma hora, sem compromisso.
        </p>
        <div className="reveal mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={getWhatsAppUrl(
              "Olá NexByte, gostaria de pedir um orçamento e transformar a minha presença digital.",
            )}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-brand transition-colors hover:bg-white/90 sm:w-auto"
          >
            <WhatsAppIcon className="h-[18px] w-[18px]" />
            Falar no WhatsApp
          </a>
          <a
            href={`tel:+${WHATSAPP_NUMBER}`}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/35 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
          >
            <Phone className="h-4 w-4" />
            Ligar agora
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------------- RODAPÉ ---------------- */

function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-9 w-9" />
              <span className="font-display text-lg font-bold tracking-tight">NexByte</span>
            </div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Agência web em Portugal. Websites, landing pages e presença digital para empresas que
              querem crescer.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-surface px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              Disponível para novos projetos
            </p>
          </div>

          <FooterCol
            title="Navegar"
            items={[
              ["Serviços", "#servicos"],
              ["Projetos", "#projetos"],
              ["Processo", "#processo"],
              ["Planos", "#planos"],
              ["Logótipo", "#logotipo"],
              ["Perguntas frequentes", "#faq"],
            ]}
          />

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-meta">Contacto</p>
            <ul className="mt-5 space-y-0.5 text-sm text-muted-foreground">
              <li>
                <a
                  href={getWhatsAppUrl("Olá NexByte, gostaria de falar convosco.")}
                  className="inline-flex min-h-11 items-center gap-2.5 transition-colors hover:text-brand"
                >
                  <WhatsAppIcon className="h-4 w-4 text-brand" /> WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={`tel:+${WHATSAPP_NUMBER}`}
                  className="inline-flex min-h-11 items-center gap-2.5 transition-colors hover:text-brand"
                >
                  <Phone className="h-4 w-4 text-brand" />
                  <span className="num">+351 932 111 175</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:ola@nexbyte.pt?subject=Pedido%20de%20or%C3%A7amento"
                  className="inline-flex min-h-11 items-center gap-2.5 transition-colors hover:text-brand"
                >
                  <Mail className="h-4 w-4 text-brand" /> ola@nexbyte.pt
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-border pt-7 text-xs text-meta sm:flex-row sm:items-center">
          <p className="num">© {new Date().getFullYear()} NexByte. Todos os direitos reservados.</p>
          <p className="inline-flex items-center gap-1.5">
            <Code2 className="h-3.5 w-3.5" />
            Feito com precisão em Portugal
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-meta">{title}</p>
      <ul className="mt-5 space-y-0.5 text-sm text-muted-foreground">
        {items.map(([label, href]) => (
          <li key={href + label}>
            <a
              href={href}
              className="inline-flex min-h-11 items-center transition-colors hover:text-brand"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
