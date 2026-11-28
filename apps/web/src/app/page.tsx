'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Hero3DCanvas from '@/components/3d/Hero3DCanvas';
import {
  Sun,
  Moon,
  Sparkles,
  Zap,
  Shield,
  ShieldCheck,
  Smartphone,
  Mail,
  ChevronRight,
  ArrowRight,
  Lock,
  Layers,
  Activity,
  Sliders,
  CheckCircle2,
  Users,
  Compass,
} from 'lucide-react';

interface ColorVariant {
  id: string;
  name: string;
  category: string;
  hex: string;
  gradient: string;
  haloClass: string;
  description: string;
}

const COLOR_VARIANTS: ColorVariant[] = [
  {
    id: 'obsidian-orange',
    name: 'Original Obsidian',
    category: 'Edição Especial de Lançamento',
    hex: '#f97316',
    gradient: 'from-orange-500 to-red-600',
    haloClass: 'from-orange-500/25 via-red-500/20 to-orange-500/10',
    description: 'Chassi em titânio fosco com acentos quentes de cobre vulcânico e ressonância de graves enriquecida.',
  },
  {
    id: 'cyber-purple',
    name: 'Cyber Purple',
    category: 'Série Neon Hi-Tech',
    hex: '#a855f7',
    gradient: 'from-purple-500 via-pink-500 to-blue-600',
    haloClass: 'from-purple-500/30 via-indigo-500/20 to-pink-500/10',
    description: 'Reflexos iridescentes em púrpura profundo com iluminação volumétrica para alta performance multicanal.',
  },
  {
    id: 'midnight-black',
    name: 'Midnight Black',
    category: 'Elegância Minimalista',
    hex: '#38bdf8',
    gradient: 'from-slate-700 to-slate-950',
    haloClass: 'from-cyan-500/20 via-blue-500/15 to-transparent',
    description: 'Acabamento cerâmico ultraescuro com amortecimento de vibrações e anéis cianita luminescentes.',
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    category: 'Série Acústica Marinha',
    hex: '#2563eb',
    gradient: 'from-blue-600 to-cyan-500',
    haloClass: 'from-blue-600/30 via-cyan-500/20 to-transparent',
    description: 'Tonalidade azul cobalto inspirada em profundidades oceânicas com isolamento de sinal estéreo imersivo.',
  },
  {
    id: 'forest-emerald',
    name: 'Forest Emerald',
    category: 'Edição Bio-Sintética',
    hex: '#10b981',
    gradient: 'from-emerald-500 to-teal-700',
    haloClass: 'from-emerald-500/30 via-teal-500/20 to-transparent',
    description: 'Estrutura verde esmeralda com drivers de biocelulose para máxima fidelidade na entrega de mensagens.',
  },
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    category: 'Linha Luxo & Design',
    hex: '#f43f5e',
    gradient: 'from-pink-400 to-rose-600',
    haloClass: 'from-rose-500/30 via-pink-500/20 to-transparent',
    description: 'Folheado em liga nobre de ouro rosa com almofadas de couro sintético de alta maciez térmica.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { user, token } = useAuth();

  // 1. Estado de Tema (Claro / Escuro)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // 2. Estado de Cor Selecionada (Showcase 3D)
  const [selectedColor, setSelectedColor] = useState<ColorVariant>(COLOR_VARIANTS[1]); // Cyber Purple padrão

  // 3. Hotspot ativo em Crafted Perfection
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);

  useEffect(() => {
    // Lê preferência de tema do localStorage ou SO
    const saved = localStorage.getItem('zapflow_theme');
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      setTheme('light');
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('zapflow_theme', next);
  };

  const isDark = theme === 'dark';

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-500 selection:bg-purple-500 selection:text-white ${
        isDark ? 'bg-black text-white' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Luzes Difusas de Fundo (Ambience Orbs) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className={`absolute -top-32 -left-32 w-96 h-96 rounded-full blur-[128px] opacity-25 transition-all duration-700 ${
            isDark ? 'bg-purple-600' : 'bg-purple-300'
          }`}
        />
        <div
          className={`absolute top-1/3 -right-32 w-[32rem] h-[32rem] rounded-full blur-[140px] opacity-20 transition-all duration-700 ${
            isDark ? 'bg-blue-600' : 'bg-blue-300'
          }`}
        />
        <div
          className={`absolute bottom-20 left-1/4 w-80 h-80 rounded-full blur-[120px] opacity-15 transition-all duration-700 ${
            isDark ? 'bg-orange-500' : 'bg-amber-300'
          }`}
        />
      </div>

      {/* NAVBAR FLUTUANTE MINIMALISTA GLASS */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isDark
            ? 'bg-black/40 backdrop-blur-xl border-b border-white/10'
            : 'bg-white/70 backdrop-blur-xl border-b border-slate-200/80 shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between">
          {/* Logo Estilizado */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-pink-500 to-blue-500 p-[1.5px] shadow-lg shadow-purple-500/20 group-hover:scale-105 transition-transform">
              <div
                className={`w-full h-full rounded-[10px] flex items-center justify-center font-black text-base ${
                  isDark ? 'bg-black text-white' : 'bg-white text-purple-700'
                }`}
              >
                ⚡
              </div>
            </div>
            <span className="font-extrabold text-xl sm:text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
              ZAPFLOW
            </span>
          </Link>

          {/* Links Centrais de Navegação */}
          <nav className="hidden md:flex items-center gap-8 text-xs sm:text-sm font-semibold tracking-wide">
            <a
              href="#hero"
              className={`transition-colors ${isDark ? 'text-white/70 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Visão Geral
            </a>
            <a
              href="#features"
              className={`transition-colors ${isDark ? 'text-white/70 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Arquitetura & Engenharia
            </a>
            <a
              href="#protection"
              className={`transition-colors ${isDark ? 'text-white/70 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Proteção & Conformidade
            </a>
            <a
              href="#colors"
              className={`transition-colors ${isDark ? 'text-white/70 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Showcase 3D
            </a>
          </nav>

          {/* Ações: Alternador de Tema + CTA */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              title={`Mudar para modo ${isDark ? 'claro' : 'escuro'}`}
              className={`p-2.5 rounded-full border transition-all ${
                isDark
                  ? 'border-white/10 hover:border-white/30 text-yellow-400 bg-white/5'
                  : 'border-slate-300 hover:border-slate-400 text-slate-700 bg-white shadow-sm'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {token ? (
              <Link
                href="/dashboard"
                className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] transition-all flex items-center gap-1.5"
              >
                <span>Acessar Painel</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] transition-all flex items-center gap-1.5"
              >
                <span>Iniciar Grátis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* SEÇÃO 1: HERO SECTION IMERSIVO 3D */}
      <section
        id="hero"
        className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 px-4 overflow-hidden z-10"
      >
        {/* Halo e Anéis Concéntricos de Iluminação Sonora */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[34rem] h-[34rem] sm:w-[44rem] sm:h-[44rem] pointer-events-none">
          <div
            className={`w-full h-full rounded-full bg-gradient-to-tr ${selectedColor.haloClass} blur-3xl animate-pulse opacity-70`}
          />
          <div className="absolute inset-4 rounded-full border border-purple-500/20 animate-spin [animation-duration:45s]" />
          <div className="absolute inset-16 rounded-full border border-blue-500/15 animate-spin [animation-duration:30s] [animation-direction:reverse]" />
        </div>

        {/* 3 Badges Flutuantes Glassmórficos com Especificações */}
        <div className="absolute inset-x-4 top-28 sm:top-36 max-w-5xl mx-auto flex justify-between pointer-events-none z-20">
          <div
            className={`hidden sm:flex items-center gap-2.5 px-4 py-2 rounded-2xl border backdrop-blur-md text-xs font-semibold shadow-xl transform -rotate-3 animate-bounce [animation-duration:5s] ${
              isDark ? 'bg-white/10 border-white/15 text-white/90' : 'bg-white/80 border-slate-200 text-slate-800'
            }`}
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Active Multichannel Sync</span>
          </div>

          <div
            className={`hidden md:flex items-center gap-2.5 px-4 py-2 rounded-2xl border backdrop-blur-md text-xs font-semibold shadow-xl transform rotate-2 animate-bounce [animation-duration:6s] ${
              isDark ? 'bg-white/10 border-white/15 text-white/90' : 'bg-white/80 border-slate-200 text-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <span>99.8% Homologação WhatsApp</span>
          </div>

          <div
            className={`hidden sm:flex items-center gap-2.5 px-4 py-2 rounded-2xl border backdrop-blur-md text-xs font-semibold shadow-xl transform -rotate-2 animate-bounce [animation-duration:7s] ${
              isDark ? 'bg-white/10 border-white/15 text-white/90' : 'bg-white/80 border-slate-200 text-slate-800'
            }`}
          >
            <Mail className="w-4 h-4 text-blue-400" />
            <span>Brevo Engine &bull; 300/dia Free</span>
          </div>
        </div>

        {/* Canvas 3D Interativo Centralizado */}
        <div className="w-full max-w-2xl h-[380px] sm:h-[480px] md:h-[540px] relative z-10 mx-auto flex items-center justify-center">
          <Hero3DCanvas
            colorHex={selectedColor.hex}
            theme={theme}
            variant="hero"
            interactive={true}
          />
        </div>

        {/* Tipografia Monumental Sobreposta em Camadas */}
        <div className="text-center max-w-4xl mx-auto mt-2 sm:-mt-8 z-20 space-y-4 sm:space-y-6">
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter uppercase leading-[0.9]">
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
              FUTURE
            </span>
            <span className={isDark ? 'text-white' : 'text-slate-900'}>
              SOUND & FLOW
            </span>
          </h1>

          <p
            className={`text-sm sm:text-lg md:text-xl font-normal max-w-2xl mx-auto leading-relaxed ${
              isDark ? 'text-white/70' : 'text-slate-600'
            }`}
          >
            A nova geração da transmissão multicanal. Orquestre disparos em escala no{' '}
            <strong className={isDark ? 'text-white' : 'text-slate-900'}>WhatsApp (Evolution / Meta API)</strong> e{' '}
            <strong className={isDark ? 'text-white' : 'text-slate-900'}>E-mail (Brevo)</strong> com blindagem jurídica contra processos.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link
              href="/login"
              className="px-8 py-3.5 rounded-full text-sm sm:text-base font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white shadow-xl shadow-purple-600/30 hover:shadow-purple-600/50 hover:scale-105 transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <span>Explorar Agora</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href="#colors"
              className={`px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold border backdrop-blur-md transition-all flex items-center gap-2 w-full sm:w-auto justify-center ${
                isDark
                  ? 'border-white/20 hover:border-white/40 bg-white/5 text-white'
                  : 'border-slate-300 hover:border-slate-400 bg-white/80 text-slate-800 shadow-sm'
              }`}
            >
              <span>Personalizar Visual</span>
              <Sliders className="w-4 h-4 text-purple-400" />
            </a>
          </div>
        </div>

        {/* Indicador Animado de Scroll */}
        <div className="mt-12 sm:mt-16 flex flex-col items-center gap-2 text-[10px] tracking-widest uppercase text-white/40">
          <div className="w-5 h-9 rounded-full border-2 border-white/20 flex items-start justify-center p-1">
            <div className="w-1.5 h-2 rounded-full bg-purple-400 animate-bounce" />
          </div>
          <span>Role para explorar</span>
        </div>
      </section>

      {/* SEÇÃO 2: CRAFTED PERFECTION (ENGENHARIA & HOTSPOTS) */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 relative z-10 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400">
            Precisão Arquitetural
          </span>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
            Crafted{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">
              Perfection
            </span>
          </h2>
          <p className={`text-sm sm:text-base ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
            Cada componente do ZapFlow foi forjado para suportar milhões de disparos assíncronos sem sobrecarga e sem comprometer a integridade da sua marca.
          </p>
        </div>

        {/* Modelo 3D com Hotspots Interativos */}
        <div className="relative w-full max-w-3xl h-[400px] sm:h-[460px] mx-auto rounded-3xl border border-white/10 overflow-hidden bg-gradient-to-b from-white/[0.03] to-transparent p-4 flex items-center justify-center">
          <Hero3DCanvas
            colorHex={selectedColor.hex}
            theme={theme}
            variant="features"
            interactive={true}
          />

          {/* Hotspot 1: Alça de Alta Resiliência */}
          <div className="absolute top-16 left-1/4 group cursor-pointer">
            <div className="relative">
              <span className="absolute -inset-1 rounded-full bg-orange-500/40 animate-ping" />
              <button
                onClick={() => setActiveHotspot(activeHotspot === 1 ? null : 1)}
                className="w-7 h-7 rounded-full bg-orange-500 text-white font-bold text-xs flex items-center justify-center shadow-lg shadow-orange-500/40 relative z-10"
              >
                1
              </button>
            </div>
            <div
              className={`absolute left-9 -top-3 w-56 p-3 rounded-xl border backdrop-blur-md transition-all text-xs z-30 ${
                activeHotspot === 1 ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
              } ${isDark ? 'bg-black/80 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-800 shadow-xl'}`}
            >
              <p className="font-bold text-orange-400">Engine de Fila BullMQ</p>
              <p className="text-[11px] opacity-80 mt-1">
                Processamento assíncrono atômico via Redis com backoff exponencial contra timeouts.
              </p>
            </div>
          </div>

          {/* Hotspot 2: Earcup Esquerdo (Drivers Dinâmicos) */}
          <div className="absolute bottom-24 left-1/5 group cursor-pointer">
            <div className="relative">
              <span className="absolute -inset-1 rounded-full bg-purple-500/40 animate-ping" />
              <button
                onClick={() => setActiveHotspot(activeHotspot === 2 ? null : 2)}
                className="w-7 h-7 rounded-full bg-purple-500 text-white font-bold text-xs flex items-center justify-center shadow-lg shadow-purple-500/40 relative z-10"
              >
                2
              </button>
            </div>
            <div
              className={`absolute left-9 -top-3 w-56 p-3 rounded-xl border backdrop-blur-md transition-all text-xs z-30 ${
                activeHotspot === 2 ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
              } ${isDark ? 'bg-black/80 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-800 shadow-xl'}`}
            >
              <p className="font-bold text-purple-400">Gateway WhatsApp Híbrido</p>
              <p className="text-[11px] opacity-80 mt-1">
                Comunicação com Evolution API (QR Code sem custo) e Meta Cloud API v21 homologada.
              </p>
            </div>
          </div>

          {/* Hotspot 3: Earcup Direito (Almofadas de Blindagem) */}
          <div className="absolute bottom-24 right-1/5 group cursor-pointer">
            <div className="relative">
              <span className="absolute -inset-1 rounded-full bg-emerald-500/40 animate-ping" />
              <button
                onClick={() => setActiveHotspot(activeHotspot === 3 ? null : 3)}
                className="w-7 h-7 rounded-full bg-emerald-500 text-white font-bold text-xs flex items-center justify-center shadow-lg shadow-emerald-500/40 relative z-10"
              >
                3
              </button>
            </div>
            <div
              className={`absolute right-9 -top-3 w-56 p-3 rounded-xl border backdrop-blur-md transition-all text-xs z-30 ${
                activeHotspot === 3 ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
              } ${isDark ? 'bg-black/80 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-800 shadow-xl'}`}
            >
              <p className="font-bold text-emerald-400">Conformidade LGPD Anti-Processos</p>
              <p className="text-[11px] opacity-80 mt-1">
                Gestão rigorosa de Opt-In/Opt-Out com expurgo automático de contatos suprimidos.
              </p>
            </div>
          </div>
        </div>

        {/* Grid de 3 Cards com Efeito de Glow */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div
            className={`p-6 sm:p-8 rounded-3xl border transition-all hover:scale-[1.02] group relative overflow-hidden ${
              isDark
                ? 'bg-gray-900/40 border-white/10 hover:border-blue-500/50'
                : 'bg-white border-slate-200 hover:border-blue-400 shadow-lg shadow-slate-200/50'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform">
              ⚡
            </div>
            <h3 className="text-xl font-bold mb-2">Precision Engineering</h3>
            <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
              Fila BullMQ com envio balanceado em lotes atômicos. Evita bloqueios por rajadas de tráfego e respeita as cotas operacionais.
            </p>
          </div>

          <div
            className={`p-6 sm:p-8 rounded-3xl border transition-all hover:scale-[1.02] group relative overflow-hidden ${
              isDark
                ? 'bg-gray-900/40 border-white/10 hover:border-purple-500/50'
                : 'bg-white border-slate-200 hover:border-purple-400 shadow-lg shadow-slate-200/50'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-500 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform">
              💎
            </div>
            <h3 className="text-xl font-bold mb-2">Premium Materials</h3>
            <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
              Isolamento lógico multitenant com NestJS e Prisma. Criptografia em repouso e trânsito com TLS 1.3 de ponta a ponta.
            </p>
          </div>

          <div
            className={`p-6 sm:p-8 rounded-3xl border transition-all hover:scale-[1.02] group relative overflow-hidden ${
              isDark
                ? 'bg-gray-900/40 border-white/10 hover:border-emerald-500/50'
                : 'bg-white border-slate-200 hover:border-emerald-400 shadow-lg shadow-slate-200/50'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform">
              🛡️
            </div>
            <h3 className="text-xl font-bold mb-2">Advanced Protection</h3>
            <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
              Blindagem completa contra processos de spam. Sistema de cancelamento voluntário e registro auditável de consentimento.
            </p>
          </div>
        </div>
      </section>

      {/* SEÇÃO 3: COMPLETE PROTECTION (SEGURANÇA & CONFORMIDADE JURÍDICA) */}
      <section
        id="protection"
        className={`py-24 px-4 sm:px-6 lg:px-8 relative z-10 border-y transition-colors ${
          isDark ? 'border-white/10 bg-gradient-to-b from-gray-950 via-black to-purple-950/30' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Coluna da Esquerda: Especificações de Proteção */}
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Blindagem Jurídica & Operacional
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Complete{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                Protection
              </span>
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
              Desenvolvemos o ZapFlow considerando rigorosamente os 40 requisitos de segurança para aplicações modernas, alinhando tecnologia de ponta ao Marco Civil da Internet, CDC e LGPD.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-1">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold">Gestão Ativa de Opt-In & Opt-Out</h4>
                  <p className={`text-xs sm:text-sm mt-0.5 ${isDark ? 'text-white/60' : 'text-slate-500'}`}>
                    Contatos que responderem pedindo exclusão são imediatamente suprimidos das filas para evitar denúncias ou multas.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center flex-shrink-0 mt-1">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold">Criptografia em Repouso & Rate Limiting</h4>
                  <p className={`text-xs sm:text-sm mt-0.5 ${isDark ? 'text-white/60' : 'text-slate-500'}`}>
                    Senhas tratadas com Bcrypt (salt 10), proteção contra varreduras de API e isolamento lógico de cada workspace.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0 mt-1">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold">Direito de Arrependimento e Transparência (CDC)</h4>
                  <p className={`text-xs sm:text-sm mt-0.5 ${isDark ? 'text-white/60' : 'text-slate-500'}`}>
                    Termos de Uso claros garantindo cancelamento em 1 clique e reembolso integral em até 7 dias conforme o art. 49 do CDC.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-6">
              <Link
                href="/privacy"
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 underline underline-offset-4 flex items-center gap-1"
              >
                <span>Ler Política de Privacidade LGPD</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/terms"
                className="text-xs font-bold text-slate-400 hover:text-slate-200 underline underline-offset-4 flex items-center gap-1"
              >
                <span>Ver Termos de Uso</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Coluna da Direita: Objeto 3D com Auras de Proteção */}
          <div className="relative w-full h-[380px] sm:h-[460px] flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-emerald-500/10 blur-3xl" />
            <Hero3DCanvas
              colorHex="#10b981"
              theme={theme}
              variant="protection"
              interactive={true}
            />
          </div>
        </div>
      </section>

      {/* SEÇÃO 4: EXPRESS YOURSELF (SHOWCASE 3D DE CORES E VARIANTES) */}
      <section id="colors" className="py-24 px-4 sm:px-6 lg:px-8 relative z-10 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400">
            Design Personalizado
          </span>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
            Express{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400">
              Yourself
            </span>
          </h2>
          <p className={`text-sm sm:text-base ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
            Escolha uma das 6 personalidades cromáticas abaixo para transformar instantaneamente a iluminação 3D, o halo e a aura sonora do produto em tempo real.
          </p>
        </div>

        {/* Display do Modelo 3D com a Cor Ativa */}
        <div className="relative w-full max-w-3xl h-[420px] sm:h-[480px] mx-auto flex items-center justify-center">
          <div
            className={`absolute inset-8 rounded-full bg-gradient-to-tr ${selectedColor.haloClass} blur-3xl opacity-80 transition-all duration-700`}
          />
          <Hero3DCanvas
            colorHex={selectedColor.hex}
            theme={theme}
            variant="colors"
            interactive={true}
          />
        </div>

        {/* Nome e Descrição da Variante Atual */}
        <div className="text-center max-w-xl mx-auto mt-4 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-purple-400">
            {selectedColor.category}
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold">{selectedColor.name}</h3>
          <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
            {selectedColor.description}
          </p>
        </div>

        {/* Seletor Interativo das 6 Cores */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-10">
          {COLOR_VARIANTS.map((v) => {
            const isSelected = selectedColor.id === v.id;
            return (
              <button
                key={v.id}
                onClick={() => setSelectedColor(v)}
                className={`group relative p-1.5 rounded-full transition-all duration-300 ${
                  isSelected ? 'scale-110 ring-4 ring-white/60 shadow-2xl' : 'hover:scale-105 opacity-80 hover:opacity-100'
                }`}
              >
                <div
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr ${v.gradient} shadow-md flex items-center justify-center`}
                >
                  {isSelected && <CheckCircle2 className="w-5 h-5 text-white drop-shadow-md" />}
                </div>
                <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-tight whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  {v.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* SEÇÃO 5: CTA FINAL CINEMATOGRÁFICO */}
      <section
        className={`py-24 px-4 sm:px-6 lg:px-8 relative z-10 text-center transition-colors ${
          isDark
            ? 'bg-gradient-to-r from-purple-950 via-black to-blue-950 border-t border-white/10'
            : 'bg-gradient-to-r from-purple-100/70 via-white to-blue-100/70 border-t border-slate-200'
        }`}
      >
        <div className="max-w-4xl mx-auto space-y-6">
          <span className="text-xs font-bold uppercase tracking-widest text-purple-400">
            Pronto Para Escalar?
          </span>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight">
            Ready to Experience{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
              The Future?
            </span>
          </h2>
          <p className={`text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
            Crie sua conta agora mesmo e teste o modo Simulado ou conecte sua Evolution API e Brevo em poucos segundos.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/login"
              className="px-9 py-4 rounded-full text-base font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white shadow-xl shadow-purple-600/30 hover:shadow-purple-600/50 hover:scale-105 transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <span>Acessar ZapFlow Agora</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              href="/terms"
              className={`px-8 py-4 rounded-full text-base font-semibold border transition-all w-full sm:w-auto justify-center ${
                isDark
                  ? 'border-white/20 hover:border-white/40 bg-white/5 text-white'
                  : 'border-slate-300 hover:border-slate-400 bg-white text-slate-800 shadow-sm'
              }`}
            >
              Conhecer Garantias & Termos
            </Link>
          </div>

          <p className="text-[11px] sm:text-xs text-slate-400 pt-6">
            🛡️ Cancelamento sem taxas • Garantia incondicional de 7 dias (CDC) • 100% Adequado à LGPD
          </p>
        </div>
      </section>

      {/* RODAPÉ ELEGANTE */}
      <footer
        className={`py-8 px-4 sm:px-6 lg:px-8 border-t text-xs transition-colors ${
          isDark ? 'border-white/10 bg-black text-slate-500' : 'border-slate-200 bg-slate-50 text-slate-500'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-400">ZAPFLOW</span>
            <span>&bull;</span>
            <span>© {new Date().getFullYear()} Todos os direitos reservados.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/terms" className="hover:text-purple-400 transition-colors">
              Termos de Uso
            </Link>
            <Link href="/privacy" className="hover:text-purple-400 transition-colors">
              Privacidade (LGPD)
            </Link>
            <Link href="/dashboard" className="hover:text-purple-400 transition-colors">
              Painel SaaS
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
