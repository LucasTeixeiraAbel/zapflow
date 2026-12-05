'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme, ACCENT_COLORS, AccentColor } from '@/contexts/ThemeContext';
import Hero3DCanvas from '@/components/3d/Hero3DCanvas';
import {
  Sliders,
  Palette,
  Sun,
  Moon,
  Sparkles,
  ShieldCheck,
  Building,
  User,
  CheckCircle2,
  Bell,
  Volume2,
  Save,
} from 'lucide-react';

export default function SettingsPage() {
  const { user, tenant } = useAuth();
  const { theme, toggleTheme, isDark, accentColor, setAccentColor } = useTheme();

  // Preferências adicionais de interface
  const [notifyOnFailure, setNotifyOnFailure] = useState(true);
  const [deliverySound, setDeliverySound] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSelectAccent = (color: AccentColor) => {
    setAccentColor(color);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 mb-2">
          <Sliders className="w-3 h-3" />
          Ajustes do Sistema
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
          Ajustes & Personalização
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure a identidade cromática, iluminação 3D, modo de exibição e dados da sua organização.
        </p>
      </div>

      {savedFeedback && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-3 backdrop-blur-md animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>Tema e paleta cromática atualizados com sucesso em todo o sistema!</span>
        </div>
      )}

      {/* SEÇÃO 1: PERSONALIZAÇÃO CROMÁTICA & TEMA (O SELETOR DE CORES SOLICITADO) */}
      <div className="relative overflow-hidden bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-white/10">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Palette className="w-5 h-5 text-purple-500" />
              Identidade Cromática & Estilo Visual
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Escolha a atmosfera de luz, acentos holográficos e modo claro/escuro.
            </p>
          </div>

          {/* Toggle Rápido Claro / Escuro */}
          <div className="flex items-center gap-2 bg-slate-100/80 dark:bg-white/[0.04] p-1.5 rounded-2xl border border-slate-200/80 dark:border-white/10 backdrop-blur-md">
            <button
              onClick={() => isDark && toggleTheme()}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                !isDark
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-yellow-500" />
              <span>Claro</span>
            </button>
            <button
              onClick={() => !isDark && toggleTheme()}
              style={
                isDark
                  ? {
                      background: `linear-gradient(135deg, ${accentColor.hex}, ${accentColor.hexSecondary})`,
                    }
                  : undefined
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                isDark
                  ? 'text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-purple-300" />
              <span>Escuro</span>
            </button>
          </div>
        </div>

        {/* Display do Modelo 3D com a Cor Selecionada */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 relative w-full h-[260px] sm:h-[300px] rounded-2xl overflow-hidden bg-white/40 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/5 flex items-center justify-center">
            <div
              className={`absolute inset-4 rounded-full bg-gradient-to-tr ${accentColor.haloClass} blur-2xl opacity-70 transition-all duration-700`}
            />
            <Hero3DCanvas
              colorHex={accentColor.hex}
              theme={theme}
              variant="colors"
              interactive={true}
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-500 dark:text-purple-400">
                {accentColor.category}
              </span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                {accentColor.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {accentColor.description}
              </p>
            </div>

            {/* As 6 Cores Selecionáveis */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-3">
                Selecione a Personalidade Cromática do App:
              </label>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {ACCENT_COLORS.map((c) => {
                  const isSelected = accentColor.id === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => handleSelectAccent(c)}
                      style={
                        isSelected
                          ? {
                              borderColor: c.hex,
                              boxShadow: `0 0 18px ${c.glowRgba}`,
                            }
                          : undefined
                      }
                      className={`group relative p-2 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-1.5 ${
                        isSelected
                          ? 'bg-slate-900/5 dark:bg-white/10'
                          : 'border-slate-200/80 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] hover:border-slate-400/50'
                      }`}
                    >
                      <div
                        className="w-9 h-9 rounded-full shadow-md flex items-center justify-center transition-transform group-hover:scale-105"
                        style={{
                          background: `linear-gradient(135deg, ${c.hex}, ${c.hexSecondary})`,
                        }}
                      >
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-white drop-shadow" />}
                      </div>
                      <span className="text-[10px] font-bold tracking-tight text-slate-700 dark:text-slate-200 text-center truncate w-full">
                        {c.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SEÇÃO 2: DADOS DA CONTA & ORGANIZAÇÃO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cartão do Usuário */}
        <div className="relative overflow-hidden bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80 dark:border-white/10">
            <User className="w-5 h-5 text-purple-500" />
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              Perfil do Usuário
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Nome Completo</span>
              <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">{user?.name || 'Lucas'}</p>
            </div>
            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">E-mail Corporativo</span>
              <p className="font-mono text-slate-700 dark:text-slate-300">{user?.email || 'admin@zapflow.io'}</p>
            </div>
            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Privilégio no Tenant</span>
              <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                PROPRIETÁRIO (OWNER)
              </span>
            </div>
          </div>
        </div>

        {/* Cartão da Organização / Espaço de Trabalho */}
        <div className="relative overflow-hidden bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80 dark:border-white/10">
            <Building className="w-5 h-5 text-emerald-500" />
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              Espaço de Trabalho & Segurança
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Organização Ativa</span>
              <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">{tenant?.name || 'ZapFlow Enterprise'}</p>
            </div>
            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Tenant ID Criptográfico</span>
              <p className="font-mono text-purple-600 dark:text-purple-400 text-xs">{tenant?.id || '4bfa4708-3d5f-4a39-9d0b'}</p>
            </div>
            <div>
              <span className="text-slate-400 block uppercase font-bold text-[10px]">Blindagem LGPD & Marco Civil</span>
              <span className="inline-flex items-center gap-1.5 mt-0.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                Conformidade Total
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SEÇÃO 3: PREFERÊNCIAS DE SISTEMA */}
      <div className="relative overflow-hidden bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] space-y-5">
        <h2 className="text-base font-black text-slate-900 dark:text-white pb-3 border-b border-slate-200/80 dark:border-white/10 flex items-center gap-2">
          <Bell className="w-5 h-5 text-purple-500" />
          Preferências de Operação & Telemetria
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Alertar Falhas de Envio Automaticamente
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Receba alertas instantâneos se houver bloqueio de número ou erro de entrega na API.
              </p>
            </div>
            <button
              onClick={() => setNotifyOnFailure(!notifyOnFailure)}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                notifyOnFailure ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  notifyOnFailure ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/5">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Sons de Confirmação de Disparo
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Feedback acústico suave quando campanhas forem concluídas com sucesso.
              </p>
            </div>
            <button
              onClick={() => setDeliverySound(!deliverySound)}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                deliverySound ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  deliverySound ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
