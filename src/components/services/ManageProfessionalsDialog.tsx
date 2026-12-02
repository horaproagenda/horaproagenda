import { DeleteProfessionalDialog } from './DeleteProfessionalDialog';
import type { ProfessionalDeletionImpact, ProfessionalDeletionMode } from '@/lib/professionalDeletion';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useEstablishment, adaptClinicText } from '@/hooks/useEstablishment';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Plus, Trash2, Edit2, Shield, ChevronDown, ChevronRight, Search, Eye, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useProfessionals } from '@/hooks/useProfessionals';
import { useRooms } from '@/hooks/useRooms';
import { useEquipment } from '@/hooks/useEquipment';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { useSeatUsage, useReconcileSeats } from '@/hooks/useSeatUsage';
import { isSeatCapacityReached } from '@/lib/seatUsage';
import { isValidCPF, formatCPF } from '@/lib/cpfValidator';
import { fetchProfessionalSensitiveData } from '@/lib/professionalColumns';
import { ProfessionalServiceCommissionDialog } from './ProfessionalServiceCommissionDialog';
import { recommendedPermissions, ROLE_EMPLOYMENT_HINT } from '@/lib/recommendedPermissions';
import type { EmploymentType } from '@/lib/employmentType';
import {
  AGENDA_COLOR_PALETTE,
  DEFAULT_AGENDA_COLOR,
  pickNextAvailableColor,
  getAgendaColorLabel,
} from '@/lib/agendaColors';
import {
  EMPLOYMENT_TYPES,
  financialLockReason,
  financialPermissionsLocked,
  inferEmploymentType,
  normalizePermissionsForEmployment,
  withCompatFinancialKeys,
} from '@/lib/employmentType';
import { normalizeProductPermissions } from '@/lib/productPermissions';
import { useReceptionistGrants } from '@/hooks/useReceptionistGrants';

const AGENDA_COLORS = AGENDA_COLOR_PALETTE;


const APP_ROLES = [
  { value: 'admin', label: 'Administrador' },
  { value: 'receptionist', label: 'Recepcionista' },
  { value: 'professional', label: 'Profissional' },
];

const PERMISSIONS_CONFIG = [
  { key: 'can_manage_clinic_financial', label: 'Gerenciar o financeiro da clínica', description: 'Acessa a página Financeiro da clínica: vê, cria, edita e apaga contas a pagar e a receber, categorias, formas de pagamento e relatórios financeiros. Indicado só para gerente ou financeiro.', category: 'financial' },
  { key: 'can_open_close_register', label: 'Abrir e fechar caixa da clínica', description: 'Abre o caixa do dia, registra entradas e saídas em dinheiro e fecha o caixa informando o valor contado. A diferença entre o esperado e o contado fica registrada.', category: 'financial' },
  { key: 'can_register_expenses', label: 'Registrar despesas da clínica', description: 'Lança gastos (aluguel, materiais, contas) que saem da conta da clínica. Não permite apagar lançamentos de outras pessoas.', category: 'financial' },
  { key: 'can_manage_payments', label: 'Dar baixa em pagamentos', description: 'Confirma que o cliente pagou um atendimento, pacote ou venda. Vale apenas para os profissionais autorizados na lista abaixo.', category: 'financial' },
  { key: 'can_view_daily_revenue', label: 'Ver receita do dia da clínica', description: 'Mostra o total recebido no dia pela clínica no Caixa e nos painéis. Sem esta opção, os totais da clínica ficam ocultos.', category: 'financial' },
  { key: 'can_share_clients_with_admin', label: 'Compartilhar seus clientes com administrador e recepção', description: 'Ligado: os clientes que ele cadastra aparecem para o administrador e a recepção. Desligado: ficam visíveis só para ele.', category: 'clients' },
  { key: 'can_view_other_clients', label: 'Ver clientes de todos', description: 'Vê a ficha, o histórico e os contatos de todos os clientes da clínica, inclusive os de outros profissionais.', category: 'clients' },
  { key: 'can_view_only_own_clients', label: 'Ver somente próprios clientes', description: 'Vê apenas os clientes que ele cadastrou ou atendeu. Não pode ficar ligada junto com "Ver clientes de todos".', category: 'clients' },
  { key: 'can_view_other_agendas', label: 'Ver agenda de todos', description: 'A Agenda mostra os horários de todos os profissionais, útil para encaixes e recepção.', category: 'agenda' },
  { key: 'can_view_only_own_agenda', label: 'Ver somente própria agenda', description: 'A Agenda mostra apenas os atendimentos dele. Os horários ocupados dos colegas continuam bloqueados, sem mostrar cliente ou serviço.', category: 'agenda' },
  { key: 'can_modify_agenda', label: 'Alterar agenda (criar/editar/excluir)', description: 'Cria, remarca e cancela agendamentos de qualquer profissional. Sem esta opção, ele só mexe nos próprios agendamentos.', category: 'agenda' },
  { key: 'can_manage_own_products', label: 'Produtos próprios', description: 'Estoque separado: cria, edita e vincula somente os produtos dele. Compras e valores não entram na clínica, e os produtos da clínica e de outros profissionais não aparecem para ele', category: 'products' },
  { key: 'can_manage_products', label: 'Cadastrar e editar produtos da clínica', description: 'Vê, cadastra, edita, registra entradas e saídas e vincula os produtos da clínica a serviços e pacotes', category: 'products' },
  { key: 'can_share_documents_with_admin', label: 'Compartilhar seus documentos com administrador e recepção', description: 'Se desligado, os documentos e modelos criados por ele ficam visíveis apenas para ele', category: 'documents' },
  { key: 'can_view_all_documents', label: 'Acessar todos os documentos da clínica', description: 'Vê e usa os documentos, contratos e fichas de anamnese compartilhados pela equipe. Documentos marcados como privados continuam visíveis só para o dono.', category: 'documents' },
  { key: 'can_manage_own_documents', label: 'Documentos próprios', description: 'Todo profissional pode criar e editar documentos privados; esta opção não interfere nos documentos da clínica', category: 'documents' },
  { key: 'can_share_services_with_admin', label: 'Compartilhar seus serviços e pacotes com administrador e recepção', description: 'Se desligado, serviços e pacotes criados por ele ficam visíveis apenas para ele', category: 'services' },
  { key: 'can_view_other_services', label: 'Ver serviços e pacotes de todos', description: 'Vê e pode agendar os serviços, kits e pacotes cadastrados pelos outros profissionais.', category: 'services' },
  { key: 'can_view_other_reports', label: 'Ver relatórios de todos', description: 'Vê relatórios de atendimentos, faturamento e desempenho de toda a equipe.', category: 'reports' },
  { key: 'can_view_only_own_reports', label: 'Ver somente próprios relatórios', description: 'Relatórios mostram apenas os atendimentos e valores dele.', category: 'reports' },
  { key: 'can_access_audit', label: 'Acessar Auditoria', description: 'Vê o histórico de quem fez cada ação no sistema (entradas, alterações e exclusões).', category: 'system' },
  { key: 'can_access_settings', label: 'Acessar Configurações', description: 'Altera horários de atendimento, WhatsApp, mensagens automáticas e dados do estabelecimento. Afeta toda a equipe.', category: 'system' },
];


const defaultPermissions = {
  can_manage_clinic_financial: false,
  can_open_close_register: false,
  can_register_expenses: false,
  can_manage_payments: false,
  can_view_daily_revenue: false,
  can_share_clients_with_admin: true,
  can_view_other_clients: false,
  can_view_only_own_clients: true,
  can_view_other_agendas: false,
  can_view_only_own_agenda: true,
  can_modify_agenda: false,
  can_manage_products: false,
  can_manage_own_products: true,
  can_share_documents_with_admin: true,
  can_view_all_documents: false,
  can_manage_own_documents: true,
  can_share_services_with_admin: true,
  can_view_other_services: false,
  can_view_other_reports: false,
  can_view_only_own_reports: true,
  can_access_audit: false,
  can_access_settings: false,
};

const PERMISSION_CATEGORIES = [
  { key: 'financial', label: 'Financeiro', icon: '💰' },
  { key: 'clients', label: 'Clientes', icon: '👥' },
  { key: 'agenda', label: 'Agenda', icon: '📅' },
  { key: 'services', label: 'Serviços e Pacotes', icon: '🧾' },
  { key: 'products', label: 'Produtos', icon: '📦' },
  { key: 'documents', label: 'Documentos', icon: '📄' },
  { key: 'reports', label: 'Relatórios', icon: '📊' },
  { key: 'system', label: 'Sistema', icon: '⚙️' },
];

const COMMISSION_TYPES = [
  { value: 'percentage', label: 'Porcentagem' },
  { value: 'fixed', label: 'Valor Fixo' },
  { value: 'both', label: 'Ambos (por serviço)' },
];

const COMMISSION_FREQUENCIES = [
  { value: 'daily', label: 'Diário' },
  { value: 'weekly', label: 'Semanal' },
  { value: 'biweekly', label: 'Quinzenal' },
  { value: 'monthly', label: 'Mensal' },
];

const professionalSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100, 'Nome muito longo'),
  cpf: z.string().trim().optional().refine(
    (val) => !val || val === '' || isValidCPF(val),
    { message: 'CPF inválido. Verifique os números digitados.' }
  ),
  birthdate: z.string().optional(),
  email: z.string().trim().email('Email inválido'),
  password: z.string().optional(),
  require_password_change: z.boolean().default(true),
  store_temp_password: z.boolean().default(false),
  phone: z.string().trim().max(20, 'Telefone muito longo').optional(),
  whatsapp_from_number: z.string().trim().max(60, 'Número muito longo').optional(),
  specialties: z.string().optional(),
  bio: z.string().trim().max(500, 'Bio muito longa').optional(),
  agenda_color: z.string().default('#3B82F6'),
  app_role: z.string().default('professional'),
  employment_type: z.enum(['independente', 'comissionado', 'funcionario', 'administrador']).default('funcionario'),
  authorized_professional_ids: z.array(z.string()).default([]),
  is_commission_based: z.boolean().default(false),
  commission_type: z.string().default('percentage'),
  commission_percentage: z.coerce.number().min(0).max(100).default(0),
  commission_fixed_value: z.coerce.number().min(0).default(0),
  commission_frequency: z.string().default('monthly'),
  commission_payment_day: z.coerce.number().min(0).max(31).default(1),
  is_active: z.boolean(),
  permissions: z.record(z.boolean()).default(defaultPermissions),
  allowed_room_ids: z.array(z.string()).default([]),
  allowed_equipment_ids: z.array(z.string()).default([]),
});

type ProfessionalFormData = z.infer<typeof professionalSchema>;

interface ManageProfessionalsDialogProps {
  children?: React.ReactNode;
}

export function ManageProfessionalsDialog({ children }: ManageProfessionalsDialogProps) {
  const est = useEstablishment();
  const ct = (t: string) => adaptClinicText(t, est);
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const isAdmin = hasRole('admin');
  const seatUsage = useSeatUsage();
  const reconcileSeats = useReconcileSeats();
  const noSeats = isSeatCapacityReached(seatUsage);
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { professionals, refetch } = useProfessionals();
  const { rooms } = useRooms();
  const { equipment } = useEquipment();

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setShowForm(false);
      setEditingId(null);
      setSearchQuery('');
    }
  };

  const filteredProfessionals = professionals.filter(prof => 
    prof.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prof.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prof.specialties?.some((s: string) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const form = useForm<ProfessionalFormData>({
    resolver: zodResolver(professionalSchema),
    defaultValues: {
      name: '',
      cpf: '',
      birthdate: '',
      email: '',
      password: '',
      require_password_change: true,
      store_temp_password: false,
      phone: '',
      whatsapp_from_number: '',
      specialties: '',
      bio: '',
      agenda_color: DEFAULT_AGENDA_COLOR,
      app_role: 'professional',
      employment_type: 'funcionario',
      authorized_professional_ids: [],
      is_commission_based: false,
      commission_type: 'percentage',
      commission_percentage: 0,
      commission_fixed_value: 0,
      commission_frequency: 'monthly',
      commission_payment_day: 1,
      is_active: true,
      permissions: defaultPermissions,
      allowed_room_ids: [],
      allowed_equipment_ids: [],
    },
  });

  const isCommissionBased = form.watch('is_commission_based');
  const commissionType = form.watch('commission_type');
  const commissionFrequency = form.watch('commission_frequency');
  const appRole = form.watch('app_role');
  const employmentType = form.watch('employment_type');
  const financialLocked = financialPermissionsLocked(employmentType);
  const financialLockMessage = financialLockReason(employmentType);
  const authorizedProfessionalIds = form.watch('authorized_professional_ids') || [];
  const receptionistGrants = useReceptionistGrants(editingId);

  // Carrega a lista de profissionais autorizados da recepção ao editar.
  useEffect(() => {
    if (!editingId) return;
    form.setValue('authorized_professional_ids', receptionistGrants.grantedIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId, receptionistGrants.grantedIds.join(',')]);
  const permissions = form.watch('permissions');
  const allowedRoomIds = form.watch('allowed_room_ids') || [];
  const allowedEquipmentIds = form.watch('allowed_equipment_ids') || [];
  const currentColor = form.watch('agenda_color');

  // Cores já usadas por outros profissionais (excluindo o que está sendo editado).
  const takenColors = professionals
    .filter((p) => p.id !== editingId)
    .map((p) => (p.agenda_color || '').toLowerCase())
    .filter(Boolean);
  const takenColorSet = new Set(takenColors);


  const onSubmit = async (data: ProfessionalFormData) => {
    if (!isAdmin) {
      toast.error('Apenas administradores podem cadastrar ou editar profissionais.');
      return;
    }
    // Garante cor única na agenda por profissional.
    if (data.agenda_color && takenColorSet.has(data.agenda_color.toLowerCase())) {
      toast.error('Esta cor já está sendo usada por outro profissional. Escolha uma cor diferente.');
      return;
    }
    // Limite de assentos do plano: vale durante e depois do período de teste.
    if (!editingId && noSeats) {
      toast.error(
        `Seu plano permite ${seatUsage?.seat_limit ?? 0} profissional(is) e todos já estão em uso. Faça upgrade do plano para cadastrar mais.`,
      );
      return;
    }
    // Reativar um profissional inativo também ocupa um assento.
    if (editingId && data.is_active && noSeats) {
      const current = professionals.find((p) => p.id === editingId);
      if (current && !current.is_active) {
        toast.error('Sem assentos disponíveis no plano para reativar este profissional. Faça upgrade ou inative outro.');
        return;
      }
    }
    setIsLoading(true);

    try {
      const specialtiesArray = data.specialties
        ? data.specialties.split(',').map(s => s.trim()).filter(Boolean)
        : [];

      const payload: any = {
        name: data.name,
        cpf: data.cpf ? formatCPF(data.cpf) : null,
        birthdate: data.birthdate || null,
        email: data.email || null,
        phone: data.phone || null,
        whatsapp_from_number: data.whatsapp_from_number || null,
        specialties: specialtiesArray,
        bio: data.bio || null,
        agenda_color: data.agenda_color,
        app_role: data.app_role,
        employment_type: data.app_role === 'admin' ? 'administrador' : data.employment_type,
        is_commission_based: data.is_commission_based,
        commission_type: data.is_commission_based ? data.commission_type : 'percentage',
        commission_percentage: data.is_commission_based ? data.commission_percentage : 0,
        commission_fixed_value: data.is_commission_based ? data.commission_fixed_value : 0,
        commission_frequency: data.is_commission_based ? data.commission_frequency : 'monthly',
        commission_payment_day: data.is_commission_based ? data.commission_payment_day : 1,
        is_active: data.is_active,
        allowed_room_ids: data.app_role === 'admin' ? [] : data.allowed_room_ids,
        allowed_equipment_ids: data.app_role === 'admin' ? [] : data.allowed_equipment_ids,
        // Produtos: sempre uma única opção salva (próprios OU da clínica) e
        // sem as chaves antigas de visualização.
        permissions: normalizeProductPermissions(
          (data.app_role === 'admin'
            ? Object.fromEntries(PERMISSIONS_CONFIG.map(p => [p.key, true]))
            : withCompatFinancialKeys(
                data.employment_type,
                normalizePermissionsForEmployment(data.employment_type, data.permissions),
              )) as Record<string, boolean>,
        ),
      };

      if (editingId) {
        const { error } = await supabase
          .from('professionals')
          .update(payload)
          .eq('id', editingId);
        if (error) throw error;
        // If password provided when editing, also update auth user via edge function
        if (data.password && data.password.length >= 8) {
          const { error: fnErr } = await supabase.functions.invoke('admin-create-professional', {
            body: {
              email: data.email, password: data.password, full_name: data.name,
              professional_id: editingId, payload,
              require_password_change: data.require_password_change,
              store_temp_password: false,
            },
          });
          if (fnErr) throw fnErr;
        }
        if (data.app_role === 'receptionist') {
          await receptionistGrants.save(editingId, data.authorized_professional_ids);
        }
        toast.success('Profissional atualizado com sucesso!');
      } else {
        if (!data.password || data.password.length < 8) {
          toast.error('Defina uma senha de pelo menos 8 caracteres para o profissional.');
          setIsLoading(false);
          return;
        }
        const { data: result, error } = await supabase.functions.invoke('admin-create-professional', {
          body: {
            email: data.email, password: data.password, full_name: data.name, payload,
            require_password_change: data.require_password_change,
            store_temp_password: false,
          },
        });
        if (error) throw error;
        if (result && (result as any).success === false) throw new Error((result as any).error || 'Erro ao criar profissional');
        const newProfessionalId = (result as any)?.professional_id || (result as any)?.professional?.id || null;
        if (newProfessionalId && data.app_role === 'receptionist' && data.authorized_professional_ids.length > 0) {
          await receptionistGrants.save(newProfessionalId, data.authorized_professional_ids);
        }
        toast.success('Profissional cadastrado! Ele pode acessar com o e-mail e senha definidos.');
      }

      form.reset();
      setShowForm(false);
      setEditingId(null);
      setPermissionsOpen(false);
      refetch();
    } catch (error: any) {
      toast.error('Erro: ' + (error.message || error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (professional: any) => {
    if (!isAdmin) {
      toast.error('Apenas administradores podem editar profissionais.');
      return;
    }
    setEditingId(professional.id);
    const existingPermissions = professional.permissions || defaultPermissions;
    // CPF e nascimento não são legíveis pela tabela: vêm da consulta protegida.
    const sensitive = await fetchProfessionalSensitiveData(supabase as never, professional.id);
    form.reset({
      name: professional.name,
      cpf: sensitive.cpf || '',
      birthdate: sensitive.birthdate || '',
      email: professional.email || '',
      password: '',
      phone: professional.phone || '',
      whatsapp_from_number: professional.whatsapp_from_number || '',
      specialties: professional.specialties?.join(', ') || '',
      bio: professional.bio || '',
      agenda_color: professional.agenda_color || '#3B82F6',
      app_role: professional.app_role || 'professional',
      employment_type: inferEmploymentType(professional),
      authorized_professional_ids: [],
      is_commission_based: professional.is_commission_based || false,
      commission_type: professional.commission_type || 'percentage',
      commission_percentage: professional.commission_percentage || 0,
      commission_fixed_value: professional.commission_fixed_value || 0,
      commission_frequency: professional.commission_frequency || 'monthly',
      commission_payment_day: professional.commission_payment_day || 1,
      is_active: professional.is_active,
      permissions: normalizeProductPermissions({ ...defaultPermissions, ...existingPermissions }),
      allowed_room_ids: professional.allowed_room_ids || [],
      allowed_equipment_ids: professional.allowed_equipment_ids || [],
    });
    setShowForm(true);
  };

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteImpact, setDeleteImpact] = useState<ProfessionalDeletionImpact | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const queryClient = useQueryClient();

  const handleDelete = async (id: string) => {
    setDeleteImpact(null);
    setDeleteTarget({ id, name: professionals.find(prof => prof.id === id)?.name || 'Profissional selecionado' });
    const { data, error } = await supabase.rpc('professional_deletion_impact' as any, { _professional_id: id });
    if (!error) setDeleteImpact(data as unknown as ProfessionalDeletionImpact);
  };

  const confirmProfessionalDelete = async (mode: ProfessionalDeletionMode) => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      const { data, error } = await supabase.rpc('force_delete_professional' as any, { _professional_id: deleteTarget.id, _mode: mode });
      if (error) throw error;
      const kept = (data as any)?.kept_unlinked ?? 0;
      toast.success(mode === 'purge'
        ? (kept > 0 ? `Profissional e dados apagados. ${kept} item(ns) com vendas foram mantidos sem profissional.` : 'Profissional e todos os dados ligados foram apagados.')
        : 'Profissional apagado. Os cadastros foram mantidos sem profissional.');
      setDeleteTarget(null);
      refetch();
      queryClient.invalidateQueries();
    } catch (error: any) {
      toast.error('Erro ao remover: ' + (error.message || 'erro desconhecido'));
    } finally {
      setDeleteBusy(false);
    }
  };

  const toggleAllPermissions = (value: boolean) => {
    const newPermissions = Object.fromEntries(PERMISSIONS_CONFIG.map(p => [p.key, value]));
    form.setValue('permissions', newPermissions);
  };

  const activePermissionsCount = Object.values(permissions || {}).filter(Boolean).length;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm" className="gap-2">
            <User className="h-4 w-4" />
            Profissionais
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[650px] h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="shrink-0 pb-2">
          <DialogTitle>Gerenciar Profissionais</DialogTitle>
          <DialogDescription>
            Cadastre e gerencie os profissionais da equipe e suas permissões.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2">
          {!showForm ? (
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por nome, email ou especialidade..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-9 text-sm"
                  />
                </div>
                {isAdmin && (
                  <Button
                    onClick={() => {
                      if (noSeats) {
                        toast.error(
                          `Seu plano cobre ${seatUsage?.seat_limit ?? 0} profissional(is). Faça upgrade para adicionar mais.`,
                        );
                        return;
                      }
                      const nextColor = pickNextAvailableColor(
                        professionals.map((p) => p.agenda_color),
                      );
                      form.setValue('agenda_color', nextColor);
                      setShowForm(true);
                    }}
                    disabled={noSeats}
                    className="gap-2 btn-vibrant shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    Novo Profissional

                  </Button>
                )}
              </div>

              {isAdmin && seatUsage && (
                <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-medium">Assentos do plano</p>
                      <p className="text-[11px] text-muted-foreground">
                        {seatUsage.is_grandfathered
                          ? 'Conta com assentos ilimitados.'
                          : `${seatUsage.used} em uso de ${seatUsage.seat_limit} contratado(s) — ${seatUsage.available} disponível(is).`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!seatUsage.is_grandfathered && (
                        <Badge variant={noSeats ? 'destructive' : 'secondary'} className="text-[10px]">
                          {seatUsage.used}/{seatUsage.seat_limit}
                        </Badge>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 text-[11px]"
                        disabled={reconcileSeats.isPending}
                        onClick={() => reconcileSeats.mutate(undefined, {
                          onSuccess: (freed) => toast.success(
                            freed > 0
                              ? `${freed} vaga(s) liberada(s) de cadastros já apagados.`
                              : 'Contagem conferida: nenhuma vaga presa.',
                          ),
                          onError: (e: Error) => toast.error(e.message),
                        })}
                      >
                        {reconcileSeats.isPending ? 'Conferindo...' : 'Conferir usuários'}
                      </Button>
                    </div>
                  </div>
                  {noSeats && (
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] text-destructive">
                        Limite atingido: inative um profissional ou aumente o plano para cadastrar novos.
                      </p>
                      <Button size="sm" variant="outline" onClick={() => navigate('/assinatura')}>
                        Mudar de plano
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {!isAdmin && (
                <div className="rounded-md border bg-muted/40 p-2 text-[11px] text-muted-foreground">
                  Apenas administradores podem cadastrar, editar ou excluir profissionais.
                </div>
              )}

              <div className="text-xs text-muted-foreground">
                {filteredProfessionals.length} profissional(is) encontrado(s)
              </div>

              <div className="space-y-2">
                {filteredProfessionals.map(prof => (
                  <div
                    key={prof.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card card-hover"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: (prof as any).agenda_color || '#3B82F6' }}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm truncate">{prof.name}</span>
                          {!prof.is_active && (
                            <Badge variant="secondary" className="text-[10px]">Inativo</Badge>
                          )}
                        </div>
                        {prof.email && (
                          <p className="text-xs text-muted-foreground truncate">{prof.email}</p>
                        )}
                        {prof.specialties && prof.specialties.length > 0 && (
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {prof.specialties.slice(0, 2).map((spec: string, i: number) => (
                              <Badge key={i} variant="outline" className="text-[9px]">
                                {spec}
                              </Badge>
                            ))}
                            {prof.specialties.length > 2 && (
                              <Badge variant="outline" className="text-[9px]">
                                +{prof.specialties.length - 2}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {(prof as any).is_commission_based && (prof as any).commission_type === 'both' && (
                        <ProfessionalServiceCommissionDialog professionalId={prof.id} professionalName={prof.name}>
                          <Button variant="ghost" size="icon" className="h-8 w-8" title="Comissões por serviço">
                            <Settings2 className="h-4 w-4 text-amber-500" />
                          </Button>
                        </ProfessionalServiceCommissionDialog>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => {
                          setOpen(false);
                          navigate(`/profissional/${prof.id}`);
                        }}
                        title="Ver perfil"
                      >
                        <Eye className="h-4 w-4 text-primary" />
                      </Button>
                      {isAdmin && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEdit(prof)}
                            title="Editar"
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleDelete(prof.id)}
                            title="Excluir"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {filteredProfessionals.length === 0 && (
                  <p className="text-center text-muted-foreground py-4 text-sm">
                    {searchQuery ? 'Nenhum profissional encontrado' : 'Nenhum profissional cadastrado'}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Nome *</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Maria Silva" className="h-9 text-sm" {...field} />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="cpf"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">CPF</FormLabel>
                        <FormControl>
                          <Input placeholder="000.000.000-00" className="h-9 text-sm" {...field} />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="birthdate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Data de Nascimento</FormLabel>
                        <FormControl>
                          <Input type="date" className="h-9 text-sm" {...field} />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Email de acesso *</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="email@exemplo.com" className="h-9 text-sm" {...field} />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">
                          {editingId ? 'Nova senha (opcional, mín. 8)' : 'Senha de acesso * (mín. 8)'}
                        </FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" autoComplete="new-password" className="h-9 text-sm" {...field} />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="require_password_change"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-2">
                      <div className="pr-2">
                        <FormLabel className="text-xs">Exigir troca no 1º login</FormLabel>
                        <p className="text-[10px] text-muted-foreground">Por segurança, a senha nunca fica visível para o administrador. O profissional define a própria senha no primeiro acesso.</p>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">WhatsApp</FormLabel>
                      <FormControl>
                        <Input placeholder="(11) 99999-9999" className="h-9 text-sm" {...field} />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />


                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="agenda_color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Cor na Agenda</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-9 text-sm">
                              <SelectValue placeholder="Selecione uma cor">
                                <div className="flex items-center gap-2">
                                  <div
                                    className="w-3 h-3 rounded"
                                    style={{ backgroundColor: field.value }}
                                  />
                                  <span className="text-xs">
                                    {getAgendaColorLabel(field.value)}
                                  </span>
                                </div>
                              </SelectValue>
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="max-h-72">
                            {AGENDA_COLORS.map(color => {
                              const taken = takenColorSet.has(color.value.toLowerCase())
                                && color.value.toLowerCase() !== (field.value || '').toLowerCase();
                              return (
                                <SelectItem
                                  key={color.value}
                                  value={color.value}
                                  disabled={taken}
                                >
                                  <div className="flex items-center gap-2">
                                    <div
                                      className="w-3 h-3 rounded"
                                      style={{ backgroundColor: color.value }}
                                    />
                                    <span className="text-xs">{color.label}</span>
                                    {taken && (
                                      <span className="text-[10px] text-muted-foreground ml-auto">
                                        em uso
                                      </span>
                                    )}
                                  </div>
                                </SelectItem>
                              );
                            })}
                          </SelectContent>

                        </Select>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="app_role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Função no Sistema</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                            const emp = (value === 'admin' ? 'administrador' : (form.getValues('employment_type') === 'administrador' ? 'funcionario' : form.getValues('employment_type'))) as EmploymentType;
                            form.setValue('employment_type', emp);
                            form.setValue('permissions', recommendedPermissions(value, emp));
                          }}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="h-9 text-sm">
                              <SelectValue placeholder="Selecione a função" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {APP_ROLES.map(role => (
                              <SelectItem key={role.value} value={role.value} className="text-xs">
                                {role.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="employment_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Tipo de vínculo com {ct('a clínica')}</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.setValue(
                            'permissions',
                            recommendedPermissions(form.getValues('app_role'), value as EmploymentType),
                          );
                        }}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="h-9 text-sm">
                            <SelectValue placeholder="Selecione o tipo de vínculo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {EMPLOYMENT_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value} className="text-xs">
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-[10px] text-muted-foreground">
                        {EMPLOYMENT_TYPES.find((t) => t.value === field.value)?.description}
                      </p>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />



                <FormField
                  control={form.control}
                  name="specialties"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Especialidades (separadas por vírgula)</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Estética, Massagem, Depilação" className="h-9 text-sm" {...field} />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Bio</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Breve descrição do profissional..."
                          className="resize-none text-sm min-h-[60px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <div className="space-y-3">
                  <FormField
                    control={form.control}
                    name="is_commission_based"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <FormLabel className="text-xs">Recebe por Comissão</FormLabel>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {isCommissionBased && (
                    <div className="space-y-3 p-3 rounded-lg border bg-muted/30">
                      <div className="grid grid-cols-2 gap-3">
                        <FormField
                          control={form.control}
                          name="commission_type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Tipo de Comissão</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-9 text-sm">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {COMMISSION_TYPES.map(t => (
                                    <SelectItem key={t.value} value={t.value} className="text-xs">{t.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="commission_frequency"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Frequência de Pagamento</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-9 text-sm">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {COMMISSION_FREQUENCIES.map(f => (
                                    <SelectItem key={f.value} value={f.value} className="text-xs">{f.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {(commissionType === 'percentage' || commissionType === 'both') && (
                          <FormField
                            control={form.control}
                            name="commission_percentage"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Comissão Padrão (%)</FormLabel>
                                <FormControl>
                                  <Input type="number" min={0} max={100} step={0.5} placeholder="Ex: 30" className="h-9 text-sm" {...field} />
                                </FormControl>
                                <FormMessage className="text-xs" />
                              </FormItem>
                            )}
                          />
                        )}

                        {(commissionType === 'fixed' || commissionType === 'both') && (
                          <FormField
                            control={form.control}
                            name="commission_fixed_value"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Valor Fixo Padrão (R$)</FormLabel>
                                <FormControl>
                                  <Input type="number" min={0} step={0.01} placeholder="Ex: 50,00" className="h-9 text-sm" {...field} />
                                </FormControl>
                                <FormMessage className="text-xs" />
                              </FormItem>
                            )}
                          />
                        )}
                      </div>

                      <FormField
                        control={form.control}
                        name="commission_payment_day"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs">
                              {commissionFrequency === 'monthly' ? 'Dia do Pagamento (1-31)' :
                               commissionFrequency === 'weekly' || commissionFrequency === 'biweekly' ? 'Dia da Semana (0=Dom, 6=Sáb)' :
                               'Dia de Pagamento'}
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min={0} 
                                max={commissionFrequency === 'monthly' ? 31 : 6}
                                placeholder={commissionFrequency === 'monthly' ? 'Ex: 5' : 'Ex: 1 (Segunda)'}
                                className="h-9 text-sm" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />

                      {commissionType === 'both' && (
                        <p className="text-[10px] text-muted-foreground">
                          💡 Com "Ambos", ao vincular o profissional a um serviço, será configurado se recebe porcentagem ou valor fixo naquele serviço específico.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-3">
                      <FormLabel className="text-xs">Profissional Ativo</FormLabel>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <Separator />

                {/* Permissions Section - Always visible */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Permissões de Acesso</span>
                      {activePermissionsCount > 0 && (
                        <Badge variant="secondary" className="text-[10px]">
                          {activePermissionsCount} ativas
                        </Badge>
                      )}
                    </div>
                    {appRole !== 'admin' && (
                      <div className="flex gap-1">
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm" 
                          className="h-7 text-[10px] px-2"
                          onClick={() => toggleAllPermissions(true)}
                        >
                          Marcar Todas
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm" 
                          className="h-7 text-[10px] px-2"
                          onClick={() => toggleAllPermissions(false)}
                        >
                          Desmarcar
                        </Button>
                      </div>
                    )}
                  </div>

                  {appRole === 'admin' ? (
                    <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-xs text-primary font-medium">
                        ✓ Administradores possuem acesso total a todas as funções do sistema.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
                        <p className="text-[11px] leading-snug">
                          {ct(ROLE_EMPLOYMENT_HINT[appRole === 'receptionist' ? 'receptionist' : employmentType] ?? '')}
                        </p>
                        <p className="text-[10px] text-muted-foreground">As permissões abaixo foram sugeridas para essa função e vínculo. Ajuste se precisar.</p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-[11px]"
                          onClick={() => form.setValue('permissions', recommendedPermissions(appRole, employmentType))}
                        >
                          Restaurar recomendadas
                        </Button>
                      </div>
                      {PERMISSION_CATEGORIES.map((category) => {
                        const categoryPerms = PERMISSIONS_CONFIG.filter(p => p.category === category.key);
                        if (categoryPerms.length === 0) return null;
                        
                        const categoryLocked = category.key === 'financial' && financialLocked;

                        return (
                          <div key={category.key} className="rounded-lg border bg-card overflow-hidden">
                            <div className="px-3 py-2 bg-muted/50 border-b">
                              <span className="text-xs font-medium flex items-center gap-2">
                                <span>{category.icon}</span>
                                {category.label}
                              </span>
                            </div>
                            {categoryLocked && financialLockMessage && (
                              <p className="px-3 py-2 text-[10px] text-primary bg-primary/5 border-b">
                                {financialLockMessage}
                              </p>
                            )}
                            <div className="p-2 space-y-1">
                              {categoryPerms.map((perm) => (
                                <div 
                                  key={perm.key} 
                                  className={`flex items-center justify-between p-2 rounded transition-colors ${categoryLocked ? 'opacity-50' : 'hover:bg-muted/30'}`}
                                >
                                  <div className="flex-1 min-w-0 pr-3">
                                    <p className="text-xs font-medium">{ct(perm.label)}</p>
                                    <p className="text-[11px] leading-snug text-muted-foreground">{ct(perm.description)}</p>
                                  </div>
                                  <Switch
                                    disabled={categoryLocked}
                                    checked={categoryLocked ? false : permissions?.[perm.key] || false}
                                    onCheckedChange={(checked) => {
                                      const newPermissions = { ...permissions, [perm.key]: checked };
                                      
                                      // Handle mutual exclusivity for "own only" vs "all" permissions
                                      if (perm.key === 'can_view_other_clients' && checked) {
                                        newPermissions.can_view_only_own_clients = false;
                                      }
                                      if (perm.key === 'can_view_only_own_clients' && checked) {
                                        newPermissions.can_view_other_clients = false;
                                      }
                                      if (perm.key === 'can_view_other_agendas' && checked) {
                                        newPermissions.can_view_only_own_agenda = false;
                                      }
                                      if (perm.key === 'can_view_only_own_agenda' && checked) {
                                        newPermissions.can_view_other_agendas = false;
                                      }
                                      if (perm.key === 'can_view_other_reports' && checked) {
                                        newPermissions.can_view_only_own_reports = false;
                                      }
                                      if (perm.key === 'can_view_only_own_reports' && checked) {
                                        newPermissions.can_view_other_reports = false;
                                      }

                                      // Produtos: próprios OU da clínica, nunca os dois.
                                      form.setValue(
                                        'permissions',
                                        normalizeProductPermissions(
                                          newPermissions as Record<string, boolean>,
                                          perm.key,
                                        ),
                                      );
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {appRole === 'receptionist' && (
                  <div className="rounded-lg border bg-card overflow-hidden">
                    <div className="px-3 py-2 bg-muted/50 border-b">
                      <span className="text-xs font-medium flex items-center gap-2">
                        <span>🧾</span>
                        Profissionais que a recepção pode dar baixa
                      </span>
                    </div>
                    <div className="p-3 space-y-2">
                      <p className="text-[10px] text-muted-foreground">
                        A recepção dá baixa apenas nos profissionais marcados aqui. Se nenhum for marcado,
                        ela movimenta somente a conta {est.of}.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {professionals
                          .filter((p) => p.id !== editingId)
                          .map((p) => (
                            <label key={p.id} className="flex items-center gap-2 p-2 rounded hover:bg-muted/30 cursor-pointer">
                              <Checkbox
                                checked={authorizedProfessionalIds.includes(p.id)}
                                onCheckedChange={(checked) => {
                                  const next = checked
                                    ? [...authorizedProfessionalIds, p.id]
                                    : authorizedProfessionalIds.filter((id) => id !== p.id);
                                  form.setValue('authorized_professional_ids', next);
                                }}
                              />
                              <span className="text-xs truncate">{p.name}</span>
                            </label>
                          ))}
                      </div>
                    </div>
                  </div>
                )}



                {appRole !== 'admin' && (
                  <div className="rounded-lg border bg-card overflow-hidden">
                    <div className="px-3 py-2 bg-muted/50 border-b">
                      <span className="text-xs font-medium flex items-center gap-2">
                        <span>🚪</span>
                        Salas e equipamentos liberados
                      </span>
                    </div>
                    <div className="p-3 space-y-4">
                      <p className="text-[10px] text-muted-foreground">
                        Marque o que este profissional pode ver, filtrar e agendar. Se nada for marcado,
                        ele continua com acesso a todas as salas e equipamentos.
                      </p>
                      <div className="space-y-2">
                        <p className="text-xs font-medium">Salas</p>
                        {rooms.length === 0 ? (
                          <p className="text-[10px] text-muted-foreground">Nenhuma sala cadastrada.</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {rooms.map((room) => (
                              <label key={room.id} className="flex items-center gap-2 p-2 rounded hover:bg-muted/30 cursor-pointer">
                                <Checkbox
                                  checked={allowedRoomIds.includes(room.id)}
                                  onCheckedChange={(checked) => {
                                    const next = checked
                                      ? [...allowedRoomIds, room.id]
                                      : allowedRoomIds.filter((id) => id !== room.id);
                                    form.setValue('allowed_room_ids', next);
                                  }}
                                />
                                <span className="text-xs truncate">{room.name}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <p className="text-xs font-medium">Equipamentos</p>
                        {equipment.length === 0 ? (
                          <p className="text-[10px] text-muted-foreground">Nenhum equipamento cadastrado.</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {equipment.map((item) => (
                              <label key={item.id} className="flex items-center gap-2 p-2 rounded hover:bg-muted/30 cursor-pointer">
                                <Checkbox
                                  checked={allowedEquipmentIds.includes(item.id)}
                                  onCheckedChange={(checked) => {
                                    const next = checked
                                      ? [...allowedEquipmentIds, item.id]
                                      : allowedEquipmentIds.filter((id) => id !== item.id);
                                    form.setValue('allowed_equipment_ids', next);
                                  }}
                                />
                                <span className="text-xs truncate">{item.name}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                      setPermissionsOpen(false);
                      form.reset();
                    }}
                  >
                    Voltar
                  </Button>
                  <Button type="submit" size="sm" disabled={isLoading} className="btn-vibrant">
                    {isLoading ? 'Salvando...' : editingId ? 'Atualizar' : 'Cadastrar'}
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </div>
      </DialogContent>
      <DeleteProfessionalDialog
        open={!!deleteTarget}
        name={deleteTarget?.name ?? ''}
        impact={deleteImpact}
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmProfessionalDelete}
      />
    </Dialog>
  );
}