'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  sanitizePhoneDigits,
  createContactSchema,
  updateContactSchema,
} from '@zapflow/shared';
import {
  Users,
  UserPlus,
  Upload,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Trash2,
  Pencil,
  Tag,
  Phone,
  Mail,
  FileSpreadsheet,
  X,
} from 'lucide-react';

export default function ContactsPage() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [consentStatus, setConsentStatus] = useState<'OPT_IN' | 'PENDING'>('PENDING');
  const [consentEvidence, setConsentEvidence] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Edit states
  const [editingContact, setEditingContact] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editTagsInput, setEditTagsInput] = useState('');
  const [editConsentStatus, setEditConsentStatus] = useState<'OPT_IN' | 'OPT_OUT' | 'PENDING'>('PENDING');
  const [editConsentEvidence, setEditConsentEvidence] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  // Import state
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);

  const fetchContacts = async () => {
    try {
      const res = await api.get('/contacts', {
        params: { search: search || undefined },
      });
      setContacts(res.data);
    } catch (err) {
      console.error('Erro ao buscar contatos', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchContacts();
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const parsed = createContactSchema.safeParse({
      name,
      phone,
      email: email || undefined,
      tags,
      consentStatus,
      consentEvidence: consentStatus === 'OPT_IN' ? consentEvidence : undefined,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Verifique os dados informados.');
      return;
    }

    setSaving(true);
    try {
      await api.post('/contacts', parsed.data);

      setShowAddModal(false);
      setName('');
      setPhone('');
      setEmail('');
      setTagsInput('');
      setConsentStatus('PENDING');
      setConsentEvidence('');
      setFormError(null);
      fetchContacts();
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Erro ao salvar contato.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleConsent = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'OPT_IN' ? 'OPT_OUT' : 'OPT_IN';
    const consentEvidence = newStatus === 'OPT_IN'
      ? window.prompt('Informe onde está registrado o consentimento deste contato:')
      : undefined;
    if (newStatus === 'OPT_IN' && (!consentEvidence || consentEvidence.trim().length < 5)) return;
    try {
      await api.put(`/contacts/${id}/consent`, { consentStatus: newStatus, consentEvidence });
      fetchContacts();
    } catch (err: any) {
      alert('Erro ao atualizar consentimento: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (id: string, contactName: string) => {
    if (!confirm(`Deseja realmente remover o contato ${contactName}?`)) return;
    try {
      await api.delete(`/contacts/${id}`);
      fetchContacts();
    } catch (err: any) {
      alert('Erro ao excluir contato: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleOpenEdit = (contact: any) => {
    setEditingContact(contact);
    setEditName(contact.name || '');
    setEditPhone(sanitizePhoneDigits(contact.phone || ''));
    setEditEmail(contact.email || '');
    setEditTagsInput((contact.tags || []).join(', '));
    setEditConsentStatus(contact.consentStatus || 'PENDING');
    setEditConsentEvidence('');
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContact) return;
    if (editConsentStatus === 'OPT_IN' && editingContact.consentStatus !== 'OPT_IN' && editConsentEvidence.trim().length < 5) {
      setEditError('Descreva onde está registrado o consentimento antes de ativar o opt-in.');
      return;
    }
    setEditError(null);

    const tags = editTagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const parsed = updateContactSchema.safeParse({
      name: editName,
      phone: editPhone,
      email: editEmail || null,
      tags,
      consentStatus: editConsentStatus,
      consentEvidence: editConsentEvidence || undefined,
    });

    if (!parsed.success) {
      setEditError(parsed.error.issues[0]?.message || 'Verifique os dados informados.');
      return;
    }

    setEditSaving(true);
    try {
      await api.put(`/contacts/${editingContact.id}`, parsed.data);

      setEditingContact(null);
      setEditError(null);
      fetchContacts();
    } catch (err: any) {
      setEditError(err.response?.data?.message || err.message || 'Erro ao atualizar contato.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleImportCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile) return;

    setImporting(true);
    setImportResult(null);

    const formData = new FormData();
    formData.append('file', importFile);

    try {
      const res = await api.post('/contacts/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImportResult(res.data);
      fetchContacts();
    } catch (err: any) {
      alert('Erro ao importar CSV: ' + (err.response?.data?.message || err.message));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Contatos & Lista de Supressão
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gestão de audiência com controle de opt-out (LGPD) para WhatsApp e E-mail.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setImportResult(null);
              setShowImportModal(true);
            }}
            className="flex-1 sm:flex-initial px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 transition-all hover:border-purple-500/50"
          >
            <Upload className="w-4 h-4 text-purple-500" />
            <span>Importar CSV</span>
          </button>

          <button
            onClick={() => {
              setConsentStatus('PENDING');
              setConsentEvidence('');
              setShowAddModal(true);
            }}
            className="zf-accent-bg flex-1 sm:flex-initial px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl hover:opacity-95 text-white text-xs font-black uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          >
            <UserPlus className="w-4 h-4" />
            <span>Novo Contato</span>
          </button>
        </div>
      </div>

      {/* Barra de Pesquisa */}
      <div className="flex items-center gap-3 bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-2xl px-4 py-3 shadow-[0_10px_30px_rgba(168,85,247,0.04)]">
        <Search className="w-4 h-4 text-purple-500 flex-shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, telefone ou e-mail..."
          className="w-full text-xs sm:text-sm focus:outline-none bg-transparent placeholder-slate-400 text-slate-700 dark:text-slate-200"
        />
      </div>

      {/* Exibição em Cards para Mobile (< md) e Tabela para Desktop (>= md) */}
      <div className="bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 font-medium">Carregando contatos...</div>
        ) : contacts.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Nenhum contato encontrado</p>
            <p className="text-xs text-slate-400 mt-1">
              Cadastre novos contatos ou importe uma planilha CSV para começar.
            </p>
          </div>
        ) : (
          <>
            {/* Visualização Mobile em Cards */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {contacts.map((c) => {
                const isOptIn = c.consentStatus === 'OPT_IN';
                const isPending = c.consentStatus === 'PENDING';

                return (
                  <div key={c.id} className="p-4 space-y-3 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-sm">{c.name}</h3>
                        <div className="flex flex-col gap-1 mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono">
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {c.phone}
                          </span>
                          {c.email && (
                            <span className="flex items-center gap-1.5 text-slate-400 truncate">
                              <Mail className="w-3.5 h-3.5" />
                              {c.email}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(c)}
                          className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Editar contato"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id, c.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Excluir contato"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {c.tags && c.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {c.tags.map((t: string, i: number) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                      <button
                        onClick={() => handleToggleConsent(c.id, c.consentStatus)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-colors ${
                          isOptIn
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : isPending
                              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        }`}
                      >
                        {isOptIn ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Opt-in Ativo</span>
                          </>
                        ) : isPending ? (
                          <>
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            <span>Pendente</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                            <span>Opt-out (Suprimido)</span>
                          </>
                        )}
                      </button>

                      <span className="text-[10px] text-slate-400">
                        {isOptIn ? 'Autorizado a receber' : 'Não enviar mensagens'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Visualização Desktop em Tabela */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-6">Nome</th>
                    <th className="py-3 px-6">Telefone & E-mail</th>
                    <th className="py-3 px-6">Tags</th>
                    <th className="py-3 px-6">Consentimento LGPD</th>
                    <th className="py-3 px-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
                  {contacts.map((c) => {
                    const isOptIn = c.consentStatus === 'OPT_IN';
                    const isPending = c.consentStatus === 'PENDING';

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">{c.name}</td>
                        <td className="py-3.5 px-6 text-xs text-slate-600 dark:text-slate-300">
                          <div className="flex items-center gap-1.5 font-mono">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {c.phone}
                          </div>
                          {c.email && (
                            <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mt-0.5">
                              <Mail className="w-3 h-3" />
                              {c.email}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="flex flex-wrap gap-1">
                            {c.tags && c.tags.length > 0 ? (
                              c.tags.map((t: string, i: number) => (
                                <span
                                  key={i}
                                  className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium"
                                >
                                  {t}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-slate-300 dark:text-slate-600">—</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-6">
                          <button
                            onClick={() => handleToggleConsent(c.id, c.consentStatus)}
                            title="Clique para alternar consentimento"
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-colors ${
                              isOptIn
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-200 dark:border-emerald-800'
                              : isPending
                                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900 border border-amber-200 dark:border-amber-800'
                                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900 border border-rose-200 dark:border-rose-800'
                            }`}
                          >
                            {isOptIn ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                <span>Opt-in Ativo</span>
                              </>
                            ) : isPending ? (
                              <>
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                                <span>Pendente</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                <span>Opt-out (Suprimido)</span>
                              </>
                            )}
                          </button>
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenEdit(c)}
                              className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              title="Editar contato"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(c.id, c.name)}
                              className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              title="Excluir contato"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Modal de Criação de Contato (Responsivo) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 dark:bg-black/85 backdrop-blur-2xl rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-[0_0_60px_rgba(168,85,247,0.25)] border border-slate-200 dark:border-white/15 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-purple-500" />
                Adicionar Novo Contato
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateContact} className="space-y-4 mt-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-300">
                  {formError}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Nome do Contato
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Carlos Eduardo"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  WhatsApp com DDD (somente números)
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={13}
                  required
                  value={phone}
                  onChange={(e) => {
                    setFormError(null);
                    setPhone(sanitizePhoneDigits(e.target.value));
                  }}
                  placeholder="Ex: 11987654321 ou 5511987654321"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 font-mono transition-all backdrop-blur-md shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  E-mail (Para campanhas de e-mail)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="carlos@email.com"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Tags (Separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="VIP, Clientes Antigos, Black Friday"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Consentimento para mensagens
                </label>
                <select value={consentStatus} onChange={(e) => setConsentStatus(e.target.value as 'OPT_IN' | 'PENDING')} className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-800 text-slate-900 dark:text-white text-sm">
                  <option value="PENDING">Ainda não confirmado (recomendado)</option>
                  <option value="OPT_IN">Autorização documentada pelo meu negócio</option>
                </select>
                <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">Só marque como autorizado se houver registro de que a pessoa concordou em receber mensagens.</p>
                {consentStatus === 'OPT_IN' && (
                  <input type="text" required minLength={5} maxLength={1000} value={consentEvidence} onChange={(e) => setConsentEvidence(e.target.value)} placeholder="Onde está registrado? Ex.: formulário do dia 12/05" className="mt-2 w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-800 text-slate-900 dark:text-white text-sm" />
                )}
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="zf-accent-bg px-5 py-2.5 rounded-2xl hover:opacity-95 text-white text-xs font-black uppercase tracking-wider shadow-lg transition-all disabled:opacity-50 hover:scale-[1.02]"
                >
                  {saving ? 'Salvando...' : 'Salvar Contato'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Edição de Contato (Responsivo) */}
      {editingContact && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 dark:bg-black/85 backdrop-blur-2xl rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-[0_0_60px_rgba(168,85,247,0.25)] border border-slate-200 dark:border-white/15 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Pencil className="w-5 h-5 text-emerald-500" />
                Editar Dados do Contato
              </h2>
              <button
                onClick={() => setEditingContact(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 mt-4">
              {editError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-300">
                  {editError}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Nome do Contato
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  WhatsApp com DDD (somente números)
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={13}
                  required
                  value={editPhone}
                  onChange={(e) => {
                    setEditError(null);
                    setEditPhone(sanitizePhoneDigits(e.target.value));
                  }}
                  placeholder="Ex: 11987654321 ou 5511987654321"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  E-mail
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="exemplo@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Tags (Separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={editTagsInput}
                  onChange={(e) => setEditTagsInput(e.target.value)}
                  placeholder="VIP, Ativo, Clientes"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Status de Consentimento (LGPD)
                </label>
                <select
                  value={editConsentStatus}
                  onChange={(e) => setEditConsentStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="PENDING">Pendente (não enviar)</option>
                  <option value="OPT_IN">Opt-In (Autorizado a receber mensagens e e-mails)</option>
                  <option value="OPT_OUT">Opt-Out (Suprimido - Não enviar nada)</option>
                </select>
                {editConsentStatus === 'OPT_IN' && editingContact.consentStatus !== 'OPT_IN' && (
                  <input type="text" required minLength={5} maxLength={1000} value={editConsentEvidence} onChange={(e) => setEditConsentEvidence(e.target.value)} placeholder="Onde está registrado? Ex.: formulário do dia 12/05" className="mt-2 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm" />
                )}
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingContact(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="zf-accent-bg px-5 py-2.5 rounded-2xl hover:opacity-95 text-white text-xs font-black uppercase tracking-wider shadow-lg transition-all disabled:opacity-50 hover:scale-[1.02]"
                >
                  {editSaving ? 'Atualizando...' : 'Atualizar Contato'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Importação CSV (Responsivo) */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 dark:bg-black/85 backdrop-blur-2xl rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-[0_0_60px_rgba(168,85,247,0.25)] border border-slate-200 dark:border-white/15 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-purple-500" />
                Importar Contatos via CSV
              </h2>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const csvContent =
                  'nome,telefone,email,tags\nMarcos Oliveira,11987654321,marcos@exemplo.com,VIP;Barbearia\nJuliana Costa,(11) 97654-3210,juliana@exemplo.com,Promocao';
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'modelo-contatos-zapflow.csv';
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-left"
            >
              Baixar planilha-modelo (.csv)
            </button>

            <form onSubmit={handleImportCsv} className="space-y-4 mt-4">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200">
                Contatos novos importados entram como pendentes e não recebem campanhas até que você confirme e registre a autorização. Não importe listas compradas ou sem consentimento.
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Envie uma planilha com cabeçalhos como <code className="font-mono font-bold text-slate-700 dark:text-slate-300">nome</code>,{' '}
                <code className="font-mono font-bold text-slate-700 dark:text-slate-300">telefone</code>,{' '}
                <code className="font-mono font-bold text-slate-700 dark:text-slate-300">email</code> e{' '}
                <code className="font-mono font-bold text-slate-700 dark:text-slate-300">tags</code>.
              </p>

              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 text-center hover:border-emerald-500 transition-colors cursor-pointer bg-slate-50 dark:bg-slate-800/40">
                <input
                  type="file"
                  accept=".csv"
                  required
                  onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500 cursor-pointer"
                />
              </div>

              {importResult && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 space-y-2">
                  <p className="font-bold">
                    {importResult.summary ||
                      `${importResult.imported} importados de ${importResult.total}`}
                  </p>
                  {importResult.errors && importResult.errors.length > 0 && (
                    <ul className="space-y-1 max-h-28 overflow-y-auto text-rose-600 dark:text-rose-400">
                      {importResult.errors.slice(0, 10).map((err: any, idx: number) => (
                        <li key={idx}>
                          Linha {err.row}: {err.reason}
                        </li>
                      ))}
                      {importResult.errors.length > 10 && (
                        <li>... e mais {importResult.errors.length - 10} linha(s).</li>
                      )}
                    </ul>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Fechar
                </button>
                <button
                  type="submit"
                  disabled={importing || !importFile}
                  className="zf-accent-bg px-5 py-2.5 rounded-2xl hover:opacity-95 text-white text-xs font-black uppercase tracking-wider shadow-lg transition-all disabled:opacity-50 hover:scale-[1.02]"
                >
                  {importing ? 'Importando...' : 'Iniciar Importação'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
