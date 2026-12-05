import { DeletionSummary } from '@/components/DeletionConfirmationDialog';
import { buildReceiptRows, type ReceiptExtraItem } from "@/lib/receiptRows";
import { appointmentBasePrice } from '@/lib/kitSteps';
import { getPaymentAction } from '@/lib/paymentAction';
import { cardFeePercentage } from '@/lib/cardBrandVariants';
import { rescheduleAppointment } from '@/lib/rescheduleAppointment';
import { useEstablishment, adaptClinicText } from '@/hooks/useEstablishment';
import { useState, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { DateInputWithCalendar } from '@/components/ui/date-input-with-calendar';
import { CurrencyInput } from '@/components/ui/currency-input';
import { Label } from '@/components/ui/label';
import { Calendar as DatePickerCalendar } from '@/components/ui/calendar';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  User,
  Calendar,
  Clock,
  DollarSign,
  CreditCard,
  ShoppingCart,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Package,
  MapPin,
  Phone,
  Plus,
  Trash2,
  AlertTriangle,
  Edit,
  History,
  Save,
  X,
  ExternalLink,
  Lock,
  FileDown,
  Send,
  FileText,
  RotateCcw,
  MessageCircle,
} from 'lucide-react';
import { Appointment, Professional, Room, AppointmentStatus } from '@/types';
import { cn, formatCurrency, normalizeBrazilianCurrency, parseBrazilianCurrency } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { formatDurationClock, addMinutesToClock, getSchedulingDurationMinutes } from '@/lib/duration';
import { calculateReceiptSummaryLayout } from '@/lib/receiptPdfLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAppointments } from '@/hooks/useAppointments';
import { useRecurringAppointments } from '@/hooks/useRecurringAppointments';
import { useRooms } from '@/hooks/useRooms';
import { useEquipment } from '@/hooks/useEquipment';

import { useServices } from '@/hooks/useServices';
import { useProducts } from '@/hooks/useProducts';
import { usePaymentMethods } from '@/hooks/usePaymentMethods';
import { useCardBrands } from '@/hooks/useCardBrands';
import { useCashRegisters } from '@/hooks/useCashRegisters';
import { useAppointmentLocks } from '@/hooks/useAppointmentLocks';
import { useCurrentProfessional } from '@/hooks/useCurrentProfessional';
import { APPOINTMENT_EDIT_DENIED_MESSAGE, canEditAppointment } from '@/lib/appointmentEditAccess';
import { renderTemplate } from '@/lib/whatsappLink';
import { WhatsappPreviewDialog } from '@/components/shared/WhatsappPreviewDialog';
import { usePackageAppointments } from '@/hooks/useServicePackages';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { appointmentStatusConfig } from '@/lib/appointmentStatus';
import { ClientBoletoStatus } from './ClientBoletoStatus';
import { getClientCreditPaymentLimit, isClientCreditPaymentMethod, showClientCreditValidationToast, validateClientCreditPayment } from '@/lib/clientCreditPayment';
import { createDateTimeInTimeZone, formatDateInTimeZone, formatTimeInTimeZone } from '@/lib/timezone';
import { nonWorkingDayMessage } from '@/lib/workingDays';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import {
  buildChangeDescription,
  resolveAuthorName,
  UUID_RE,
} from '@/lib/appointmentHistoryFormat';
import { resolveAppointmentPackageName, resolveAppointmentStepServiceName } from '@/lib/packageStepLabel';
import { derivePaymentStatus } from '@/lib/paymentStatus';
import { useKitAppointments, type KitScope } from '@/hooks/useKitAppointments';
import { useAutoSelectSingleOption } from '@/hooks/useAutoSelectSingleOption';
import { KitScopeDialog } from './KitScopeDialog';


const UUID_RE_GLOBAL = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
function sanitizeDisplayText(text: string): string {
  return text
    .replace(UUID_RE_GLOBAL, '')
    .replace(/\s+/g, ' ')
    .replace(/,\s*,/g, ',')
    .replace(/•\s*•/g, '•')
    .replace(/:\s*—\s*→\s*—/g, '')
    .replace(/\s*→\s*—/g, '')
    .replace(/—\s*→\s*/g, '')
    .replace(/•\s*$/, '')
    .replace(/^•\s*/, '')
    .trim();
}

interface AppointmentDetailDialogProps {
  appointment: Appointment | null;
  professionals: Professional[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPayment: (
    appointmentId: string, 
    paymentMethods: { method: string; amount: number; cardBrandId?: string; installments?: number }[], 
    clientCredit?: number, // Saldo: troco real que fica no caixa
    courtesyCredit?: number, // Cortesia: brinde sem entrada financeira
    cashRegisterId?: string,
    usedClientCredit?: number,
    discountApplied?: number, // Desconto aplicado
    usedClientCreditMethod?: string,
    additionalItems?: Array<{
      item_type: 'service' | 'product';
      service_id?: string | null;
      product_id?: string | null;
      quantity: number;
      unit_price: number;
      total_amount: number;
    }>
  ) => void;
}

type PaymentAdditionalItem = {
  item_type: 'service' | 'product';
  item_id: string;
  quantity: string;
  unit_price: string;
};

type AppointmentHistoryEvent = {
  id: string;
  created_at: string;
  title: string;
  description: string;
  amount?: number;
  kind: 'item' | 'change' | 'refund' | 'payment' | 'credit';
};

const statusConfig = appointmentStatusConfig;

const paymentStatusConfig = {
  pending: { label: 'Pendente', icon: AlertCircle, className: 'text-warning' },
  partial: { label: 'Parcial', icon: Clock, className: 'text-info' },
  paid: { label: 'Pago', icon: CheckCircle, className: 'text-success' },
};

export function AppointmentDetailDialog({
  appointment,
  professionals,
  open,
  onOpenChange,
  onPayment,
}: AppointmentDetailDialogProps) {
  const est = useEstablishment();
  const navigate = useNavigate();
  const { hasRole, roles } = useAuth();
  const { professionalId: currentProfessionalId } = useCurrentProfessional();
  const { updateAppointment, deleteAppointment, deletePackageAppointments, reversePayment } = useAppointments();
  const queryClient = useQueryClient();
  const [confirmReverseOpen, setConfirmReverseOpen] = useState(false);
  const { activeLock, isLockedByOther, isAcquiring, acquireLock, releaseLock } = useAppointmentLocks(appointment?.id);
  const { deleteAppointmentSeries, getSeriesAppointments, propagateSeriesDates } = useRecurringAppointments();
  const { rooms } = useRooms();
  const { equipment } = useEquipment();

  const { activeServices } = useServices();
  const { productsForSale } = useProducts();
  const { activePaymentMethods } = usePaymentMethods();
  const { activeCardBrands } = useCardBrands();
  const { currentOpenRegister, cashRegisters } = useCashRegisters();
  const { settings } = useBusinessSettings();
  // Fetch real package_appointments to compute realized count for the refund flow
  const { appointments: pkgSessions } = usePackageAppointments(
    appointment?.package_appointment?.package?.id || appointment?.package_appointment?.package_id || null,
  );
  // Fallback: vínculo de sessão existe mas o pacote não veio junto na listagem.
  // Sem isso, a etapa de R$ 0 (ex.: avaliação) escondia a baixa do pacote.
  const linkedPackageAppointmentId = (appointment as any)?.package_appointment_id || null;
  const { data: fallbackPackage } = useQuery({
    queryKey: ['appointment-linked-package', linkedPackageAppointmentId],
    enabled: open && !!linkedPackageAppointmentId && !appointment?.package_appointment?.package,
    queryFn: async () => {
      const { data } = await supabase
        .from('package_appointments')
        .select('package:service_packages(id, name, package_type, client_id, total_sessions, sessions_scheduled, total_price, payment_methods, is_active, duration)')
        .eq('id', linkedPackageAppointmentId)
        .maybeSingle();
      return (data as any)?.package ?? null;
    },
  });


  // Detect if this appointment's package was sold via boleto parcelado and still has open installments.
  // When true, we redirect the user to the client's boleto page instead of the inline payment flow.
  const packageIdForBoleto = appointment?.package_appointment?.package?.id || appointment?.package_appointment?.package_id || null;
  const { data: packageBoletoInfo } = useQuery({
    queryKey: ['appointment-package-boleto', packageIdForBoleto, appointment?.client_id],
    enabled: open && !!packageIdForBoleto && !!appointment?.client_id,
    queryFn: async () => {
      const { data: sales } = await supabase
        .from('single_sales')
        .select('id, payment_method:payment_methods(name)')
        .eq('package_id', packageIdForBoleto!)
        .eq('client_id', appointment!.client_id);
      const saleIds = (sales || []).map((s: any) => s.id);
      if (!saleIds.length) return { hasBoleto: false, hasOpen: false };
      const { data: insts } = await supabase
        .from('boleto_installments')
        .select('status')
        .in('sale_id', saleIds);
      const list = insts || [];
      if (!list.length) return { hasBoleto: false, hasOpen: false };
      const hasOpen = list.some((i: any) => i.status !== 'paid' && i.status !== 'cancelled');
      return { hasBoleto: true, hasOpen };
    },
    staleTime: 15_000,
  });
  const shouldRedirectToBoleto = !!packageBoletoInfo?.hasBoleto && !!packageBoletoInfo?.hasOpen;

  // Profissional independente recebe na própria conta financeira e no próprio caixa.
  const { data: appointmentProfessionalEmployment } = useQuery({
    queryKey: ['appointment-professional-employment', appointment?.professional_id],
    enabled: open && !!appointment?.professional_id,
    queryFn: async () => {
      const { data } = await supabase
        .from('professionals')
        .select('employment_type')
        .eq('id', appointment!.professional_id!)
        .maybeSingle();
      return (data?.employment_type as string | null) ?? null;
    },
    staleTime: 60_000,
  });
  const isIndependentProfessional = appointmentProfessionalEmployment === 'independente';
  const professionalOpenRegister = appointment?.professional_id
    ? cashRegisters.find((r) => r.professional_id === appointment.professional_id && r.status === 'open')
    : undefined;
  const paymentTargetRegister = isIndependentProfessional ? professionalOpenRegister : currentOpenRegister;
  const { data: appointmentHistory = [] } = useQuery({
    queryKey: ['appointment-history', appointment?.id],
    enabled: open && !!appointment?.id,
    queryFn: async () => {
      if (!appointment?.id) return [] as AppointmentHistoryEvent[];

      const [auditResult, financialResult, cashResult, creditResult] = await Promise.all([
        // Histórico de alterações não é mais guardado; a linha do tempo usa só os lançamentos.
        Promise.resolve({ data: [] as any[], error: null }),
        supabase
          .from('financial_entries')
          .select('id, created_at, type, description, amount, status, paid_date, notes')
          .eq('appointment_id', appointment.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('cash_transactions')
          .select('id, created_at, type, category, description, amount, payment_method, reference_type')
          .eq('reference_id', appointment.id)
          .order('created_at', { ascending: false }),
        (supabase as any)
          .from('client_credit_transactions')
          .select('id, created_at, transaction_type, amount, previous_balance, new_balance, description, professional_id, professional:professionals(id, name)')
          .eq('appointment_id', appointment.id)
          .order('created_at', { ascending: false }),
      ]);

      if (auditResult.error) throw auditResult.error;
      if (financialResult.error) throw financialResult.error;
      if (cashResult.error) throw cashResult.error;

      // Collect all UUIDs referenced in audit data, grouped by entity, to resolve to names
      const idBuckets: Record<'payment_methods' | 'professionals' | 'rooms' | 'services' | 'clients', Set<string>> = {
        payment_methods: new Set(),
        professionals: new Set(),
        rooms: new Set(),
        services: new Set(),
        clients: new Set(),
      };
      const collect = (bucket: keyof typeof idBuckets, value: unknown) => {
        if (!value) return;
        if (Array.isArray(value)) value.forEach(v => collect(bucket, v));
        else if (typeof value === 'string' && UUID_RE.test(value)) idBuckets[bucket].add(value);
      };
      for (const entry of auditResult.data || []) {
        for (const data of [entry.old_data, entry.new_data]) {
          const d = (data || {}) as Record<string, unknown>;
          collect('payment_methods', d.payment_methods);
          collect('professionals', d.professional_id);
          collect('rooms', d.room_id);
          collect('services', d.service_id);
          collect('clients', d.client_id);
        }
      }

      const fetchNames = async (table: string, ids: string[]): Promise<Map<string, string>> => {
        if (!ids.length) return new Map();
        const { data } = await supabase.from(table as any).select('id, name').in('id', ids);
        return new Map(((data as any[]) || []).map(row => [row.id, row.name]));
      };
      // Collect author emails to resolve to professional names
      const authorEmails = new Set<string>();
      for (const entry of auditResult.data || []) {
        if (entry.user_email) authorEmails.add(entry.user_email.toLowerCase());
      }
      const fetchProfessionalsByEmail = async (emails: string[]): Promise<Map<string, string>> => {
        if (!emails.length) return new Map();
        const { data } = await supabase
          .from('professionals')
          .select('email, name')
          .in('email', emails);
        return new Map(
          ((data as any[]) || [])
            .filter(row => row.email)
            .map(row => [String(row.email).toLowerCase(), row.name])
        );
      };

      const [pmMap, profMap, roomMap, svcMap, cliMap, profByEmailMap] = await Promise.all([
        fetchNames('payment_methods', [...idBuckets.payment_methods]),
        fetchNames('professionals', [...idBuckets.professionals]),
        fetchNames('rooms', [...idBuckets.rooms]),
        fetchNames('services', [...idBuckets.services]),
        fetchNames('clients', [...idBuckets.clients]),
        fetchProfessionalsByEmail([...authorEmails]),
      ]);
      const nameMaps = {
        payment_methods: pmMap,
        professional_id: profMap,
        room_id: roomMap,
        service_id: svcMap,
        client_id: cliMap,
      };

      const auditEvents = (auditResult.data || []).map((entry) => {
        const oldData = (entry.old_data || null) as Record<string, unknown> | null;
        const newData = (entry.new_data || null) as Record<string, unknown> | null;
        const { title, description, isPayment } = buildChangeDescription(entry.action, oldData, newData, nameMaps);
        const authorName = resolveAuthorName(entry.user_email, profByEmailMap);
        const author = authorName ? ` • por ${authorName}` : '';
        return {
          id: `audit-${entry.id}`,
          created_at: entry.created_at,
          title,
          description: `${description}${author}`,
          amount: Number((newData as any)?.amount_paid || 0) - Number((oldData as any)?.amount_paid || 0) || undefined,
          kind: isPayment ? 'payment' : 'change',
        } satisfies AppointmentHistoryEvent;
      });

      const financialEvents = (financialResult.data || []).map((entry) => {
        const isRefund = entry.type === 'payable' || entry.type === 'expense' || /devolu|estorno|desconto/i.test(entry.description || '');
        return {
          id: `financial-${entry.id}`,
          created_at: entry.created_at,
          title: isRefund ? 'Estorno/ajuste financeiro' : 'Registro financeiro',
          description: `${entry.description}${entry.status ? ` • ${entry.status}` : ''}`,
          amount: Number(entry.amount || 0),
          kind: isRefund ? 'refund' : 'payment',
        } satisfies AppointmentHistoryEvent;
      });

      const cashEvents = (cashResult.data || []).map((entry) => {
        const isRefund = entry.type === 'expense' || entry.category === 'refund';
        return {
          id: `cash-${entry.id}`,
          created_at: entry.created_at,
          title: isRefund ? 'Estorno no caixa' : 'Movimento de caixa',
          description: `${entry.description || 'Movimento vinculado ao agendamento'}${entry.payment_method ? ` • ${entry.payment_method}` : ''}`,
          amount: Number(entry.amount || 0),
          kind: isRefund ? 'refund' : 'payment',
        } satisfies AppointmentHistoryEvent;
      });

      const creditEvents = ((creditResult as any).data || []).map((entry: any) => {
        const profName = entry.professional?.name || null;
        const isUsed = entry.transaction_type === 'credit_used';
        return {
          id: `credit-${entry.id}`,
          created_at: entry.created_at,
          title: isUsed ? 'Crédito do cliente usado na baixa' : 'Movimento de crédito do cliente',
          description: `${entry.description || ''}${profName ? ` • Profissional: ${profName}` : ''} • Saldo: R$ ${Number(entry.previous_balance || 0).toFixed(2)} → R$ ${Number(entry.new_balance || 0).toFixed(2)}`,
          amount: Number(entry.amount || 0),
          kind: 'credit',
        } satisfies AppointmentHistoryEvent;
      });

      return [...auditEvents, ...financialEvents, ...cashEvents, ...creditEvents].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    },
  });
  
  // Early return moved AFTER all hooks for React Rules of Hooks compliance
  const canAddClientCredit = hasRole('admin');
  const canDelete = hasRole('admin');
  // Regra alinhada às políticas de gravação do banco: administrador e recepção
  // editam tudo; o profissional edita os agendamentos que ele atende.
  const canEdit = canEditAppointment({
    roles,
    professionalId: currentProfessionalId,
    appointment,
  });
  
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [payments, setPayments] = useState<{ method: string; methodId?: string; cardBrandId?: string; installments?: number; amount: string }[]>([
    { method: '', amount: '' },
  ]);
  // Removed courtesyCreditAmount - courtesy payment feature removed
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showClientProfileDialog, setShowClientProfileDialog] = useState(false);
  const [deleteMode, setDeleteMode] = useState<'single' | 'all'>('single');
  // Refund flow when deleting the entire package
  const [showRefundDialog, setShowRefundDialog] = useState(false);
  const [refundFeeType, setRefundFeeType] = useState<'percent' | 'fixed'>('percent');
  const [refundFeeValue, setRefundFeeValue] = useState<string>('0');
  const [refundMethodId, setRefundMethodId] = useState<string>('');
  const [refundDeductConsumed, setRefundDeductConsumed] = useState(true);
  const [refundNote, setRefundNote] = useState('');
  const [recurringDeleteType, setRecurringDeleteType] = useState<'single' | 'following' | 'all'>('single');
  const [showRescheduleOption, setShowRescheduleOption] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<AppointmentStatus | ''>('');
  const [seriesCount, setSeriesCount] = useState(0);
  const [whatsappPreviewOpen, setWhatsappPreviewOpen] = useState(false);
  const [whatsappPreviewMessage, setWhatsappPreviewMessage] = useState('');
  const [whatsappPreviewPhone, setWhatsappPreviewPhone] = useState('');
  const [whatsappPreviewTitle, setWhatsappPreviewTitle] = useState('Enviar no WhatsApp');
  const [whatsappPreviewDescription, setWhatsappPreviewDescription] = useState<string | undefined>(undefined);
  const [seriesIndex, setSeriesIndex] = useState(0);
  
  // Excess payment handling (when amount paid > amount owed)
  const [excessAction, setExcessAction] = useState<'credit' | 'change' | null>(null);
  const [changePaymentMethodId, setChangePaymentMethodId] = useState<string | null>(null);
  
  // Client credit usage (use existing credit balance)
  const [useClientCredit, setUseClientCredit] = useState(false);
  const [clientCreditUsedAmount, setClientCreditUsedAmount] = useState('');
  
  // Discount — pré-preencher com desconto configurado no agendamento
  const preconfiguredDiscount = Number((appointment as any)?.discount_amount || 0);
  const [discountAmount, setDiscountAmount] = useState(
    preconfiguredDiscount > 0 ? preconfiguredDiscount.toFixed(2).replace('.', ',') : ''
  );
  const [additionalItems, setAdditionalItems] = useState<PaymentAdditionalItem[]>([]);

  
  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editDate, setEditDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editEndTime, setEditEndTime] = useState('');
  const [editServiceId, setEditServiceId] = useState<string | null>(null);
  const [editProfessionalId, setEditProfessionalId] = useState<string | null>(null);
  const [editRoomId, setEditRoomId] = useState<string | null>(null);
  const [editEquipmentId, setEditEquipmentId] = useState<string | null>(null);

  const [editNotes, setEditNotes] = useState('');
  const [propagateDates, setPropagateDates] = useState(false); // New: propagate dates to following appointments
  // Post-save confirmation when date/time of a package/recurring step changes
  const [pendingPropagation, setPendingPropagation] = useState<null | {
    new_start_time: Date;
    new_end_time: Date;
    type: 'package' | 'recurring';
    package_id?: string;
    recurring_group_id?: string;
    time_only?: boolean;
  }>(null);

  // Confirmation when changing status to "missed" or "cancelled" on a package appointment:
  // user chooses whether to release the package session (make it available again)
  // or consume it (mark as done because the client missed/cancelled).
  const [pendingPackageOutcome, setPendingPackageOutcome] = useState<null | {
    newStatus: AppointmentStatus;
  }>(null);

  // Kits de serviços: escopo (somente este / este e os futuros / todos)
  const { rescheduleKit, deleteKit } = useKitAppointments();
  const [kitScopeDialog, setKitScopeDialog] = useState<null | {
    mode: 'save' | 'delete';
    newStart?: Date;
    newEnd?: Date;
    otherUpdates?: Record<string, any>;
  }>(null);


  // Helper function to check if payment method is card
  const isMethodCard = (methodName: string) => {
    if (isClientCreditPaymentMethod(methodName)) return false;
    const lower = methodName.toLowerCase();
    return lower.includes('crédito') || lower.includes('débito') || lower.includes('cartão');
  };

  const isMethodCredit = (methodName: string) => {
    if (isClientCreditPaymentMethod(methodName)) return false;
    return methodName.toLowerCase().includes('crédito');
  };

  const isClientCreditMethod = (methodName: string) => {
    return isClientCreditPaymentMethod(methodName);
  };

  const isMethodDebit = (methodName: string) => {
    return methodName.toLowerCase().includes('débito');
  };

  // Get applicable card brands for a payment method
  const getApplicableCardBrands = (methodId: string) => {
    const method = activePaymentMethods.find(m => m.id === methodId);
    if (!method) return [];
    
    if (isMethodCredit(method.name)) {
      return activeCardBrands.filter(b => b.type === 'credit' || b.type === 'both');
    }
    if (isMethodDebit(method.name)) {
      return activeCardBrands.filter(b => b.type === 'debit' || b.type === 'both');
    }
    return activeCardBrands;
  };

  // Get max installments for a payment method
  const getMaxInstallments = (methodId: string) => {
    const method = activePaymentMethods.find(m => m.id === methodId);
    if (!method) return 1;
    if (isMethodDebit(method.name)) return 1;
    return method.max_installments || 12;
  };

  // Calculate fee for a payment
  const calculateFee = (payment: typeof payments[0], amount: number) => {
    if (!payment.cardBrandId) return { feePercentage: 0, feeAmount: 0, netAmount: amount };
    
    const cardBrand = activeCardBrands.find(b => b.id === payment.cardBrandId);
    if (!cardBrand) return { feePercentage: 0, feeAmount: 0, netAmount: amount };

    const fees = cardBrand.fees || [];
    const installments = payment.installments || 1;
    
    void fees;
    const feePercentage = cardFeePercentage(cardBrand, installments);
    const feeAmount = (amount * feePercentage) / 100;
    const netAmount = cardBrand.fee_behavior === 'deduct_from_provider'
      ? amount - feeAmount
      : amount;

    return { feePercentage, feeAmount, netAmount };
  };

  // Initialize edit form when appointment changes or edit mode is activated
  useEffect(() => {
    if (appointment && isEditing) {
      setEditDate(formatDateInTimeZone(appointment.start_time, settings?.timezone));
      setEditStartTime(formatTimeInTimeZone(appointment.start_time, settings?.timezone));
      setEditEndTime(formatTimeInTimeZone(appointment.end_time, settings?.timezone));
      setEditServiceId(appointment.service_id || null);
      setEditProfessionalId(appointment.professional_id || null);
      setEditRoomId(appointment.room_id || null);
      setEditEquipmentId((appointment as any).equipment_id || null);

      setEditNotes(appointment.notes || '');
    }
  }, [appointment, isEditing, settings?.timezone]);

  useAutoSelectSingleOption(professionals, editProfessionalId, setEditProfessionalId, open && isEditing, undefined, `${appointment?.id}-${isEditing}`);
  useAutoSelectSingleOption(rooms, editRoomId, setEditRoomId, open && isEditing, undefined, `${appointment?.id}-${isEditing}`);

  // Reset edit mode when dialog closes
  useEffect(() => {
    if (!open) {
      setIsEditing(false);
    }
  }, [open]);

  // Calculate total fees that should be added to client payment
  const totalFeesToAddToClient = useMemo(() => {
    if (!appointment) return 0;
    return payments.reduce((sum, payment) => {
      const paymentAmount = parseBrazilianCurrency(payment.amount);
      if (!payment.cardBrandId || paymentAmount <= 0) return sum;
      
      const cardBrand = activeCardBrands.find(b => b.id === payment.cardBrandId);
      if (!cardBrand || cardBrand.fee_behavior !== 'add_to_client') return sum;
      
      const feeInfo = calculateFee(payment, paymentAmount);
      return sum + feeInfo.feeAmount;
    }, 0);
  }, [payments, activeCardBrands, appointment]);

  // Load series info - MUST be before any early returns
  const [localSeriesCount, setLocalSeriesCount] = useState(0);
  const [localSeriesIndex, setLocalSeriesIndex] = useState(0);
  const [rescheduleStatusDialog, setRescheduleStatusDialog] = useState<{ open: boolean; date: string; time: string }>(
    { open: false, date: '', time: '' }
  );
  
  useEffect(() => {
    const loadSeriesInfoAsync = async () => {
      if (!open || !appointment?.recurring_group_id) {
        setLocalSeriesCount(0);
        setLocalSeriesIndex(0);
        return;
      }
      
      try {
        const seriesAppointments = await getSeriesAppointments(appointment.recurring_group_id);
        setLocalSeriesCount(seriesAppointments?.length || 0);
        const index = seriesAppointments?.findIndex(a => a.id === appointment.id) ?? -1;
        setLocalSeriesIndex(index + 1);
      } catch (error) {
        console.error('Error loading series info:', error);
      }
    };
    
    loadSeriesInfoAsync();
  }, [open, appointment?.recurring_group_id, appointment?.id, getSeriesAppointments]);
  
  // Sync local series state to component state
  useEffect(() => {
    setSeriesCount(localSeriesCount);
    setSeriesIndex(localSeriesIndex);
  }, [localSeriesCount, localSeriesIndex]);

  // Early return for null appointment - AFTER all hooks
  if (!appointment) {
    return null;
  }
  
  // Safely access nested properties with fallbacks
  const safeClient = appointment.client || { name: 'Cliente não encontrado', phone: '', credit_balance: 0 };
  const safeService = appointment.service || { name: 'Serviço não disponível', price: 0, professional: null, room: null };

  // Get package session info — counts based on the package's package_appointments array
  // when available, falling back to the cached counter otherwise.
  const getPackageSessionInfo = () => {
    if (!appointment.package_appointment?.package) return null;
    const pkg: any = appointment.package_appointment.package;
    const totalSessions = pkg.total_sessions || 0;
    const sessions: any[] = Array.isArray(pkg.appointments) ? pkg.appointments : [];
    const scheduledSessions = sessions.length > 0
      ? sessions.filter((s) => !!s.appointment_id).length
      : (pkg.sessions_scheduled || 0);
    const realizedSessions = sessions.filter((s) => s.status === 'completed' || s.status === 'missed').length;
    const availableNow = Math.max(0, totalSessions - scheduledSessions);
    const availableAfterDelete = Math.max(0, Math.min(totalSessions, availableNow + 1));
    return {
      totalSessions,
      scheduledSessions,
      realizedSessions,
      availableNow,
      availableAfterDelete,
      packageName: pkg.name,
    };
  };

  const packageSessionInfo = getPackageSessionInfo();
  
  // Check if appointment is part of a recurring series
  const isRecurringSeries = appointment.recurring_group_id != null;

  // Faz parte de um kit de serviços (serviço composto)?
  const isKitAppointment = !!(appointment as any).composite_group_id;

  const handleKitScopeConfirm = async (scope: KitScope) => {
    const request = kitScopeDialog;
    if (!request) return;
    try {
      if (request.mode === 'delete') {
        await deleteKit.mutateAsync({ appointmentId: appointment.id, scope });
        setKitScopeDialog(null);
        setShowDeleteDialog(false);
        onOpenChange(false);
        return;
      }

      if (request.newStart) {
        await rescheduleKit.mutateAsync({
          appointmentId: appointment.id,
          scope,
          newStart: request.newStart,
          newEnd: request.newEnd,
        });
      }
      // Os demais campos (serviço, profissional, sala, equipamento, observações)
      // valem só para este atendimento.
      if (request.otherUpdates) {
        await (supabase as any)
          .from('appointments')
          .update({ ...request.otherUpdates, updated_at: new Date().toISOString() })
          .eq('id', appointment.id);
        void queryClient.invalidateQueries({ queryKey: ['appointments'] });
      }
      setKitScopeDialog(null);
      setIsEditing(false);
      void releaseLock();
    } catch {
      setKitScopeDialog(null);
    }
  };


  // Compute amount paid at the package level (for the refund flow).
  const packageTotalPaid = appointment.package_appointment ? Number(appointment.amount_paid || 0) : 0;

  const handleDelete = async () => {
    // Handle package appointments (delete all from package)
    if (deleteMode === 'all' && appointment.package_appointment?.package_id) {
      // If the package has any payment registered, route through the refund flow
      if (packageTotalPaid > 0) {
        setShowDeleteDialog(false);
        setShowRefundDialog(true);
        return;
      }
      deletePackageAppointments.mutate(appointment.package_appointment.package_id, {
        onSuccess: () => {
          setShowDeleteDialog(false);
          onOpenChange(false);
        },
      });
    } 
    // Kit de serviços: escolher o escopo antes de apagar
    else if (isKitAppointment) {
      setKitScopeDialog({ mode: 'delete' });
    }
    // Handle recurring appointments
    else if (isRecurringSeries && recurringDeleteType !== 'single') {

      try {
        await deleteAppointmentSeries.mutateAsync({
          recurring_group_id: appointment.recurring_group_id!,
          appointment_id: appointment.id,
          delete_type: recurringDeleteType,
          send_whatsapp: false,
          client_phone: appointment.client?.phone,
          client_name: appointment.client?.name,
        });
        setShowDeleteDialog(false);
        onOpenChange(false);
      } catch (error) {
        console.error('Error deleting recurring series:', error);
      }
    }
    // Handle single appointment
    else {
      deleteAppointment.mutate(appointment.id, {
        onSuccess: () => {
          setShowDeleteDialog(false);
          setShowRescheduleOption(false);
          onOpenChange(false);
        },
      });
    }
  };

  const runPackageRescheduleAudit = async (newStartIso: string): Promise<boolean> => {
    try {
      const { data, error } = await (supabase as any).rpc('audit_package_reschedule', {
        p_appointment_id: appointment.id,
        p_new_start: newStartIso,
      });
      if (error) {
        console.warn('[audit_package_reschedule] failed:', error);
        return true; // do not block on audit failure
      }
      const result = data as { ok?: boolean; blocking?: boolean; warnings?: string[] } | null;
      const warnings = Array.isArray(result?.warnings) ? result!.warnings : [];
      if (warnings.length === 0) return true;
      for (const w of warnings) toast.warning(w);
      if (result?.blocking) {
        const proceed = window.confirm(
          'Divergência detectada no pacote. Reagendar pode alterar a quantidade total de aplicações. Deseja continuar mesmo assim?'
        );
        return proceed;
      }
      return true;
    } catch (e) {
      console.warn('[audit_package_reschedule] error:', e);
      return true;
    }
  };

  const handleRescheduleAndDelete = async () => {
    if (!rescheduleDate || !rescheduleTime || !appointment.package_appointment) return;

    const rescheduleBase = new Date(`${rescheduleDate}T12:00:00`);
    const rescheduleDayError = nonWorkingDayMessage(rescheduleBase, settings);
    if (rescheduleDayError) {
      toast.error(rescheduleDayError);
      return;
    }
    const newStartTime = createDateTimeInTimeZone(rescheduleBase, rescheduleTime, settings?.timezone);
    const duration = new Date(appointment.end_time).getTime() - new Date(appointment.start_time).getTime();
    const newEndTime = new Date(newStartTime.getTime() + duration);

    const ok = await runPackageRescheduleAudit(newStartTime.toISOString());
    if (!ok) return;

    try {
      // Pacote: usar RPC segura para preservar a mesma sessão (não duplicar).
      await rescheduleAppointment({
        appointmentId: appointment.id,
        start: newStartTime,
        end: newEndTime,
        expectedVersion: appointment.version,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['appointments'] }),
        queryClient.invalidateQueries({ queryKey: ['service_packages'] }),
        queryClient.invalidateQueries({ queryKey: ['package_appointments'] }),
        queryClient.invalidateQueries({ queryKey: ['client_packages'] }),
      ]);
      setShowDeleteDialog(false);
      setShowRescheduleOption(false);
      setRescheduleDate('');
      setRescheduleTime('');
      onOpenChange(false);
      toast.success('Agendamento reagendado com sucesso!');
    } catch (err: any) {
      toast.error('Erro ao reagendar: ' + (err?.message || 'desconhecido'));
    }
  };

  const handleOpenDeleteDialog = (mode: 'single' | 'all') => {
    setDeleteMode(mode);
    setShowRescheduleOption(false);
    setRescheduleDate('');
    setRescheduleTime('');
    setShowDeleteDialog(true);
  };


  const applyStatusUpdate = (newStatus: AppointmentStatus, extraUpdates: Record<string, any> = {}) => {
    setSelectedStatus(newStatus);
    updateAppointment.mutate({
      id: appointment.id,
      updates: { status: newStatus, ...extraUpdates },
      expectedVersion: appointment.version,
    });
  };

  const handleStatusChange = (newStatus: AppointmentStatus) => {
    if (isLockedByOther) {
      toast.warning(`Este agendamento está sendo editado por ${activeLock?.holder_name || activeLock?.user_email || 'outro usuário'}.`);
      return;
    }

    // For package appointments being marked as "faltou" or "cancelado",
    // ask whether to release the package session or consume it.
    if (newStatus === 'missed' || newStatus === 'cancelled') {
      if (appointment.package_appointment) {
        setPendingPackageOutcome({ newStatus });
        return;
      }
      applyStatusUpdate(newStatus);
      return;
    }

    // When marking as "rescheduled", open dialog to pick new date/time (or postpone)
    if (newStatus === 'rescheduled') {
      const current = new Date(appointment.start_time);
      setRescheduleStatusDialog({
        open: true,
        date: format(current, 'yyyy-MM-dd'),
        time: format(current, 'HH:mm'),
      });
      return;
    }

    applyStatusUpdate(newStatus);
  };

  const handleConfirmRescheduleNow = async () => {
    const { date, time } = rescheduleStatusDialog;
    if (!date || !time) {
      toast.error('Informe a nova data e horário.');
      return;
    }
    const baseDate = new Date(`${date}T12:00:00`);
    const statusDayError = nonWorkingDayMessage(baseDate, settings);
    if (statusDayError) {
      toast.error(statusDayError);
      return;
    }
    const newStart = createDateTimeInTimeZone(baseDate, time, settings?.timezone);
    const originalDuration = new Date(appointment.end_time).getTime() - new Date(appointment.start_time).getTime();
    const newEnd = new Date(newStart.getTime() + originalDuration);
    try {
      // Para agendamentos vinculados a pacote, usa a RPC segura que mantém
      // o mesmo package_appointment_id (evita duplicar sessões / criar 11ª aplicação).
      if (appointment.package_appointment) {
        const proceed = await runPackageRescheduleAudit(newStart.toISOString());
        if (!proceed) return;
        await rescheduleAppointment({
          appointmentId: appointment.id,
          start: newStart,
          end: newEnd,
          expectedVersion: appointment.version,
        });
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['appointments'] }),
          queryClient.invalidateQueries({ queryKey: ['service_packages'] }),
          queryClient.invalidateQueries({ queryKey: ['package_appointments'] }),
          queryClient.invalidateQueries({ queryKey: ['client_packages'] }),
        ]);
      } else {
        await updateAppointment.mutateAsync({
          id: appointment.id,
          updates: {
            start_time: newStart.toISOString(),
            end_time: newEnd.toISOString(),
            status: 'scheduled' as AppointmentStatus,
          },
          expectedVersion: appointment.version,
        });
      }
      toast.success(`Reagendado para ${format(newStart, "dd/MM/yyyy 'às' HH:mm")}.`);
      setRescheduleStatusDialog({ open: false, date: '', time: '' });
    } catch (err: any) {
      toast.error('Erro ao reagendar: ' + (err?.message || 'desconhecido'));
    }
  };

  const handleRescheduleLater = () => {
    applyStatusUpdate('rescheduled');
    setRescheduleStatusDialog({ open: false, date: '', time: '' });
    toast.info('Marcado como reagendado. Defina a nova data quando preferir.');
  };


  const handleConfirmPackageOutcome = async (mode: 'release' | 'consume') => {
    if (!pendingPackageOutcome) return;
    const newStatus = pendingPackageOutcome.newStatus;
    try {
      const { error } = await (supabase as any).rpc('set_appointment_status_with_package_mode', {
        p_appointment_id: appointment.id,
        p_status: newStatus,
        p_mode: mode,
        p_expected_version: appointment.version,
      });
      if (error) throw error;
      setSelectedStatus(newStatus);
      toast.success(
        mode === 'release'
          ? 'Aplicação disponibilizada novamente no pacote.'
          : 'Aplicação baixada como feita.',
      );
      // Refresh dependent queries
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['appointments'] }),
        queryClient.invalidateQueries({ queryKey: ['service_packages'] }),
        queryClient.invalidateQueries({ queryKey: ['client_packages'] }),
        queryClient.invalidateQueries({ queryKey: ['package_appointments'] }),
      ]);
    } catch (err: any) {
      toast.error('Erro ao atualizar agendamento: ' + (err?.message || 'desconhecido'));
    } finally {
      setPendingPackageOutcome(null);
    }
  };

  const selectedEditService = activeServices.find((service) => service.id === editServiceId) || appointment.service;

  const recalculateEndTime = (startValue: string, serviceDuration?: number) => {
    if (!editDate || !startValue) return;
    // Sanitiza a duração: quando o serviço tem duração "agregada" (ex.: 760min
    // do pacote inteiro salva no serviço-kit), cai para a duração de um
    // componente real; assim o término não pula para 19:40 ao editar 07:00.
    const rawDuration = typeof serviceDuration === 'number' && serviceDuration > 0
      ? serviceDuration
      : Number(selectedEditService?.duration) || 0;
    const safeDuration = getSchedulingDurationMinutes(
      selectedEditService as any,
      activeServices as any,
      rawDuration > 0 ? rawDuration : 60,
    );
    if (safeDuration <= 0) return;
    const nextEnd = addMinutesToClock(startValue, safeDuration);
    if (nextEnd) setEditEndTime(nextEnd);
  };

  const handleEditStartTimeChange = (value: string) => {
    setEditStartTime(value);
    recalculateEndTime(value);
  };

  const handleEditServiceChange = (serviceId: string) => {
    const service = activeServices.find((item) => item.id === serviceId);
    setEditServiceId(serviceId || null);
    if (service?.professional_id) setEditProfessionalId(service.professional_id);
    if (service?.room_id) setEditRoomId(service.room_id);
    if (editStartTime && service?.duration) recalculateEndTime(editStartTime, service.duration);
  };

  const handleOpenClientProfile = () => {
    if (!appointment.client_id) return;
    setShowClientProfileDialog(false);
    onOpenChange(false);
    navigate(`/clientes/${appointment.client_id}`, {
      state: {
        returnToAgendaAppointmentId: appointment.id,
        returnToAgendaDate: appointment.start_time,
      },
    });
  };

  const handleSaveEdit = () => {
    if (isLockedByOther) {
      toast.warning(`Este agendamento está sendo editado por ${activeLock?.holder_name || activeLock?.user_email || 'outro usuário'}.`);
      return;
    }

    const editBaseDate = new Date(`${editDate}T12:00:00`);
    const dayError = nonWorkingDayMessage(editBaseDate, settings);
    if (dayError) {
      toast.error(dayError);
      return;
    }
    const newStartTime = createDateTimeInTimeZone(editBaseDate, editStartTime, settings?.timezone);
    const newEndTime = createDateTimeInTimeZone(editBaseDate, editEndTime, settings?.timezone);

    // Kit de serviços: quando a data/horário muda, perguntar o escopo
    // (somente este, este e os futuros, ou todos os serviços do kit).
    const kitTimeChanged =
      new Date(appointment.start_time).getTime() !== newStartTime.getTime() ||
      new Date(appointment.end_time).getTime() !== newEndTime.getTime();
    if (isKitAppointment && kitTimeChanged) {
      setKitScopeDialog({
        mode: 'save',
        newStart: newStartTime,
        newEnd: newEndTime,
        otherUpdates: {
          service_id: editServiceId,
          professional_id: editProfessionalId,
          room_id: editRoomId,
          equipment_id: editEquipmentId,
          notes: editNotes,
        },
      });
      return;
    }


    

    
    // Envia todos os campos do formulário; o hook compara com o estado atual e
    // grava apenas o que realmente mudou (dia, horário, serviço, profissional,
    // sala, equipamento ou observações).
    updateAppointment.mutate({
      id: appointment.id,
      updates: {
        start_time: newStartTime.toISOString(),
        end_time: newEndTime.toISOString(),
        service_id: editServiceId,
        professional_id: editProfessionalId,
        room_id: editRoomId,
        equipment_id: editEquipmentId,
        notes: editNotes,
      },
      expectedVersion: appointment.version,
    }, {

      onSuccess: () => {
        // Resolve package_id robustly: some fetches nest it under `.package.id`,
        // others expose it as `.package_id`; older/legacy rows may only expose
        // it via the snapshot fields. Same for recurring detection.
        const resolvedPackageId =
          (appointment as any)?.package_appointment?.package?.id ||
          (appointment as any)?.package_appointment?.package_id ||
          null;
        const isPackageApt = !!appointment.package_appointment || !!resolvedPackageId;
        const isRecurringApt = !!appointment.recurring_group_id;
        const dateChanged =
          new Date(appointment.start_time).getTime() !== newStartTime.getTime() ||
          new Date(appointment.end_time).getTime() !== newEndTime.getTime();
        // Only the clock time changed (same calendar day): following sessions
        // must keep their own dates, professional, room and equipment.
        const timeOnly =
          new Date(appointment.start_time).toDateString() === newStartTime.toDateString();

        // If user pre-checked the inline option, propagate immediately
        if (propagateDates) {
          if (isRecurringApt) {
            propagateSeriesDates.mutate({
              appointment_id: appointment.id,
              new_start_time: newStartTime,
              new_end_time: newEndTime,
              propagate_type: 'recurring',
              recurring_group_id: appointment.recurring_group_id!,
              time_only: timeOnly,
            });
          }
        } else if (dateChanged && isRecurringApt) {
          // Ask the user whether to also shift following steps.
          // For packages, only ask when we could actually resolve the package id
          // (otherwise the confirmation would be a dead-end).
          setPendingPropagation({
            new_start_time: newStartTime,
            new_end_time: newEndTime,
            type: 'recurring',
            recurring_group_id: appointment.recurring_group_id || undefined,
            time_only: timeOnly,
          });
        }

        setIsEditing(false);
        setPropagateDates(false);
        void releaseLock();
      },
    });
  };

  const handleConfirmPropagation = () => {
    if (!pendingPropagation) return;
    if (pendingPropagation.type === 'recurring' && pendingPropagation.recurring_group_id) {
      propagateSeriesDates.mutate({
        appointment_id: appointment.id,
        new_start_time: pendingPropagation.new_start_time,
        new_end_time: pendingPropagation.new_end_time,
        propagate_type: 'recurring',
        recurring_group_id: pendingPropagation.recurring_group_id,
        time_only: pendingPropagation.time_only,
      });
    } else if (pendingPropagation.type === 'package' && pendingPropagation.package_id) {
      propagateSeriesDates.mutate({
        appointment_id: appointment.id,
        new_start_time: pendingPropagation.new_start_time,
        new_end_time: pendingPropagation.new_end_time,
        propagate_type: 'package',
        package_id: pendingPropagation.package_id,
        time_only: pendingPropagation.time_only,
      });
    }
    setPendingPropagation(null);
  };


  const handleCancelEdit = () => {
    setIsEditing(false);
    void releaseLock();
  };

  const handleStartEdit = async () => {
    if (!canEdit) {
      toast.error(APPOINTMENT_EDIT_DENIED_MESSAGE);
      return;
    }
    const locked = await acquireLock();
    if (!locked) {
      toast.warning(`Este agendamento está sendo editado por ${activeLock?.holder_name || activeLock?.user_email || 'outro usuário'}.`);
      return;
    }
    setIsEditing(true);
  };

  const professionalId = appointment.professional_id || appointment.service?.professional_id;
  const professional = professionals.find(p => p.id === professionalId) || appointment.service?.professional;
  const status = statusConfig[appointment.status];
  
  // Check if this is a package appointment that's already paid
  // Detect package linkage robustly: even when package_appointment_id was lost,
  // the notes/snapshot fields preserve the original package identification.
  const packageNameSnapshot = (appointment as any).package_name_snapshot as string | null | undefined;
  const notesPackageMatch = appointment.notes?.match(/^(.+?)\s*-\s*Sessão\s+\d+\s+de\s+\d+/i);
  const notesPackageName = notesPackageMatch?.[1]?.trim() || null;
  const isPackageAppointment = !!appointment.package_appointment || !!linkedPackageAppointmentId;
  const packageData = appointment.package_appointment?.package || fallbackPackage || undefined;
  const resolvedPackageName = resolveAppointmentPackageName(appointment as any, notesPackageName || 'Pacote');
  const resolvedServiceName = resolveAppointmentStepServiceName(appointment as any, 'Serviço');

  
  // Package payment must reflect the synchronized amount on appointments, not only the existence of a payment method.
  
  // Check if this appointment used a pre-paid service (from caixa sale)
  // Only consider prepaid if it's marked as paid AND has payment methods or explicitly amount_paid equals price
  const isPrepaidService = !isPackageAppointment && appointment.payment_status === 'paid' && (
    (appointment.payment_methods && appointment.payment_methods.length > 0) ||
    (appointment.amount_paid || 0) > 0
  );
  
  // Calculate prices based on appointment type
  // IMPORTANT: For package appointments, the total price to pay is the FULL PACKAGE PRICE, not per session
  // Packages must be paid in full, regardless of how many sessions are scheduled
  const servicePrice = appointmentBasePrice(appointment as any);
  const packagePrice = packageData?.total_price || 0;
  // Desconto persistido reduz o valor a receber (não gera saída no caixa/financeiro)
  const appointmentDiscount = Number((appointment as any)?.discount_amount || 0);
  // Pacote considerado pago se QUALQUER um destes sinais existir, evitando
  // cobrança indevida quando há venda paga registrada mas amount_paid no
  // agendamento ficou desatualizado por sincronização parcial:
  //   - recebido + desconto já cobrem o valor total do pacote
  //   - o agendamento foi marcado como 'paid'
  //   - o pacote possui métodos de pagamento (foi vendido via caixa)
  const isPackagePaid = isPackageAppointment && (
    (packagePrice > 0 && Number(appointment.amount_paid || 0) + appointmentDiscount + 0.009 >= packagePrice) ||
    appointment.payment_status === 'paid' ||
    ((packageData as any)?.payment_methods && (packageData as any).payment_methods.length > 0)
  );
  
  // Valor total exibido = valor bruto original do serviço/pacote.
  // Descontos NÃO reduzem o "valor total"; apenas reduzem o valor a receber
  // (remaining). Isso evita a dupla subtração que fazia o total virar já
  // descontado e ainda ser abatido novamente no restante.
  const grossServicePrice = isPackageAppointment ? packagePrice : servicePrice;
  const totalPrice = grossServicePrice;
  const persistedAdditionalItemsTotal = (appointment.additional_items || []).reduce((sum, item) => sum + Number(item.total_amount || 0), 0);
  const paymentAdditionalItems = additionalItems
    .map((item) => {
      const quantity = Math.max(0, Number(item.quantity) || 0);
      const unitPrice = parseBrazilianCurrency(item.unit_price);
      return {
        ...item,
        quantity,
        unit_price_value: unitPrice,
        total_amount: quantity * unitPrice,
      };
    })
    .filter((item) => item.item_id && item.quantity > 0 && item.unit_price_value >= 0);
  const additionalItemsTotal = paymentAdditionalItems.reduce((sum, item) => sum + item.total_amount, 0);
  const finalAppointmentTotal = totalPrice + persistedAdditionalItemsTotal + additionalItemsTotal;
  
  // Calculate amount paid based on actual data
  // For packages: if paid, exibimos o valor total do pacote como pago
  // For regular services: show the actual amount_paid from the appointment
  const amountPaid = isPackageAppointment
    ? (isPackagePaid ? Math.max(packagePrice, Number(appointment.amount_paid || 0)) : Number(appointment.amount_paid || 0))
    : Number(appointment.amount_paid || 0);

  // Boleto parcelado: valores só entram/saem do caixa e financeiro via baixa/estorno
  // das parcelas na página de Boletos. Excluir o agendamento NÃO altera o financeiro.
  const isBoletoPayment = (appointment.payment_methods || []).some((id) => {
    const name = activePaymentMethods.find((m) => m.id === id)?.name?.toLowerCase() || '';
    return name.includes('boleto');
  }) || !!packageBoletoInfo?.hasBoleto;
  
  // Desconto persistido reduz o valor a receber (não gera saída no caixa/financeiro)
  const persistedDiscount = appointmentDiscount;
  // Regra única (src/lib/paymentAction): pacote primeiro, preço da etapa depois.
  const paymentAction = getPaymentAction({
    isPackage: isPackageAppointment && packagePrice > 0,
    packageTotal: packagePrice,
    packagePaid: Number(appointment.amount_paid || 0),
    packageMarkedPaid: isPackagePaid,
    servicePrice: totalPrice,
    extras: persistedAdditionalItemsTotal,
    discount: persistedDiscount,
    amountPaid,
  });
  const remainingAmount = paymentAction.balance;
  const isPackageAction = paymentAction.kind === 'package_pay' || paymentAction.kind === 'package_paid';
  
  // Regra única de status (compartilhada com a agenda e o servidor):
  // desconto entra como valor devido a menos, nunca como saldo em aberto.
  const effectivePaymentStatus = isPackagePaid
    ? 'paid'
    : derivePaymentStatus({
        price: totalPrice + persistedAdditionalItemsTotal,
        discount: persistedDiscount,
        amountPaid,
      });
  const paymentStatus = paymentStatusConfig[effectivePaymentStatus];
  const PaymentIcon = paymentStatus.icon;

  const receiptRows = [
    {
      item: resolvedServiceName,
      type: isPackageAppointment ? 'Pacote' : 'Serviço',
      quantity: 1,
      unitPrice: totalPrice,
      total: totalPrice,
    },
  ].flatMap((main) => buildReceiptRows({
    main,
    persisted: (appointment.additional_items || []) as ReceiptExtraItem[],
    pending: paymentAdditionalItems.map((it) => ({
      item_type: it.item_type,
      service_id: it.item_type === 'service' ? it.item_id : null,
      product_id: it.item_type === 'product' ? it.item_id : null,
      quantity: it.quantity,
      unit_price: it.unit_price_value,
      total_amount: it.total_amount,
    })),
    nameLookup: (type, id) => type === 'service'
      ? activeServices.find((s) => s.id === id)?.name
      : productsForSale.find((p) => p.id === id)?.name,
  }));

  const normalizePdfText = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const buildReceiptPdf = () => {
    const doc = new jsPDF();
    const clinicSettings = settings as (typeof settings & { clinic_name?: string; clinic_cnpj?: string; clinic_phone?: string; clinic_address?: string }) | null;
    const clinicName = clinicSettings?.clinic_name || est.label;
    const receiptNumber = appointment.id.slice(0, 8).toUpperCase();
    const paymentMethods = (appointment.payment_methods || [])
      .map((method) => activePaymentMethods.find((item) => item.id === method)?.name || method)
      .join(', ') || 'Não informado';

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(normalizePdfText('Recibo de Baixa'), 14, 18);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(normalizePdfText(`${clinicName} • Recibo ${receiptNumber}`), 14, 28);
    let infoY = 35;
    if (clinicSettings?.clinic_cnpj) {
      doc.text(normalizePdfText(`CNPJ: ${clinicSettings.clinic_cnpj}`), 14, infoY);
      infoY += 7;
    }
    if (clinicSettings?.clinic_phone) {
      doc.text(normalizePdfText(`Telefone: ${clinicSettings.clinic_phone}`), 14, infoY);
      infoY += 7;
    }
    if (clinicSettings?.clinic_address) {
      doc.text(normalizePdfText(`Endereço: ${clinicSettings.clinic_address}`), 14, infoY);
      infoY += 7;
    }
    doc.text(normalizePdfText(`Horário ${est.of}: ${settings?.opening_time || '08:00'} às ${settings?.closing_time || '20:00'}`), 14, infoY);
    infoY += 7;
    doc.text(normalizePdfText(`Emitido em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}`), 14, infoY);

    let cursorY = infoY + 14;
    doc.setFont('helvetica', 'bold');
    doc.text(normalizePdfText('Cliente e agendamento'), 14, cursorY);
    cursorY += 8;
    doc.setFont('helvetica', 'normal');
    doc.text(normalizePdfText(`Cliente: ${appointment.client?.name || 'Não informado'}`), 14, cursorY); cursorY += 7;
    doc.text(normalizePdfText(`Telefone: ${appointment.client?.phone || 'Não informado'}`), 14, cursorY); cursorY += 7;
    doc.text(normalizePdfText(`Profissional: ${professional?.name || 'Não informado'}`), 14, cursorY); cursorY += 7;
    doc.text(normalizePdfText(`Data: ${format(new Date(`${formatDateInTimeZone(appointment.start_time, settings?.timezone)}T12:00:00`), 'dd/MM/yyyy')} • ${formatTimeInTimeZone(appointment.start_time, settings?.timezone)} às ${formatTimeInTimeZone(appointment.end_time, settings?.timezone)}`), 14, cursorY);

    autoTable(doc, {
      startY: cursorY + 8,
      head: [['Item', 'Tipo', 'Qtd.', 'Unitário', 'Total']],
      body: receiptRows.map((row) => [
        normalizePdfText(row.item),
        normalizePdfText(row.type),
        String(row.quantity),
        formatCurrency(row.unitPrice),
        formatCurrency(row.total),
      ]),
      margin: { left: 14, right: 14 },
      tableWidth: 'auto',
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 3, overflow: 'linebreak', valign: 'middle' },
      headStyles: { fillColor: [44, 62, 80], textColor: 255, halign: 'center', valign: 'middle' },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { cellWidth: 38 },
        2: { halign: 'center', cellWidth: 18 },
        3: { halign: 'right', cellWidth: 30 },
        4: { halign: 'right', cellWidth: 30 },
      },
    });

    const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 120;
    const summaryLayout = calculateReceiptSummaryLayout({
      tableFinalY: finalY,
      hasDiscount: persistedDiscount > 0,
      pageHeight: doc.internal.pageSize.getHeight(),
    });
    if (summaryLayout.startsOnNewPage) doc.addPage();

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(normalizePdfText(`Valor original: ${formatCurrency(totalPrice)}`), 14, summaryLayout.originalValueY);
    doc.text(normalizePdfText(`Serviços/produtos adicionados: ${formatCurrency(persistedAdditionalItemsTotal)}`), 14, summaryLayout.additionalItemsY);
    if (summaryLayout.discountY !== undefined) {
      doc.text(normalizePdfText(`Desconto aplicado: -${formatCurrency(persistedDiscount)}`), 14, summaryLayout.discountY);
    }
    doc.text(normalizePdfText(`Forma(s) de pagamento: ${paymentMethods}`), 14, summaryLayout.paymentMethodsY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(normalizePdfText(`Total final: ${formatCurrency(Math.max(0, totalPrice + persistedAdditionalItemsTotal - persistedDiscount))}`), 14, summaryLayout.totalY);
    doc.setFontSize(11);
    doc.text(normalizePdfText(`Valor pago: ${formatCurrency(amountPaid)}`), 14, summaryLayout.paidY);
    return doc;
  };

  const handleDownloadReceipt = () => {
    buildReceiptPdf().save(`recibo_${safeClient.name.replace(/\s+/g, '_')}_${appointment.id.slice(0, 8)}.pdf`);
    toast.success('Recibo gerado para download.');
  };




  const handleSendReminder = async () => {
    const phone = (appointment.client?.phone || '').replace(/\D/g, '');
    if (!phone) {
      toast.error('Cliente sem telefone cadastrado.');
      return;
    }
    // Try to load an active reminder template for this professional (or global)
    let templateMessage: string | null = null;
    let includeButtons = false;
    try {
      const { data } = await (supabase as any)
        .from('whatsapp_templates')
        .select('message, include_confirmation_buttons, professional_id, is_active, type')
        .in('type', ['reminder', 'confirmation'])
        .eq('is_active', true);
      const list = (data || []) as Array<any>;
      const match = list.find(t => t.professional_id === appointment.professional_id)
        || list.find(t => !t.professional_id)
        || list[0];
      if (match) {
        templateMessage = match.message;
        // Padrão: incluir botões, a menos que o template desative explicitamente
        includeButtons = match.include_confirmation_buttons !== false;
      }
    } catch {
      // ignore — falls back to default below
    }

    const fallback =
      `Olá {primeiro_nome}! 👋\n\nPassando para lembrar do seu agendamento:\n📅 *{servico}*\n🗓️ {data_extenso}\n⏰ {horario}\n\nPor favor, confirme sua presença.`;
    const tpl = templateMessage || fallback;
    const useButtons = templateMessage ? includeButtons : true;

    const message = renderTemplate(tpl, {
      clientName: safeClient.name,
      serviceName: appointment.service?.name || 'seu agendamento',
      professionalName: dialogProfessional?.name,
      appointmentDate: appointment.start_time,
      appointmentTime: format(new Date(appointment.start_time), 'HH:mm'),
      confirmationToken: (appointment as any)?.confirmation_token || null,
      includeConfirmationButtons: useButtons,
    });

    setWhatsappPreviewPhone(phone);
    setWhatsappPreviewMessage(message);
    setWhatsappPreviewTitle('Enviar lembrete no WhatsApp');
    setWhatsappPreviewDescription(
      useButtons
        ? 'Revise a mensagem. O cliente poderá confirmar ou cancelar pelos links — a agenda é atualizada automaticamente.'
        : 'Revise e edite a mensagem antes de enviar para o WhatsApp.'
    );
    setWhatsappPreviewOpen(true);
  };


  const handleSendReceipt = async () => {
    const phone = appointment.client?.phone?.replace(/\D/g, '');
    const pdfDoc = buildReceiptPdf();
    const filename = `recibo_${safeClient.name.replace(/\s+/g, '_')}_${appointment.id.slice(0, 8)}.pdf`;
    // Sempre faz o download local — garante que o usuário tenha o arquivo em mãos
    // mesmo se o navegador não suportar Web Share API com anexos.
    pdfDoc.save(filename);

    if (!phone) {
      toast.error('Cliente sem telefone cadastrado para envio no WhatsApp.');
      return;
    }
    const pdfBlob = pdfDoc.output('blob');
    const file = new File([pdfBlob], filename, { type: 'application/pdf' });
    const shareData = { files: [file], title: 'Recibo de pagamento', text: `Recibo da baixa de ${safeClient.name}` };
    // Web Share API com anexo (mobile/PWA): abre o seletor nativo com o PDF já anexado.
    if (typeof navigator !== 'undefined' && (navigator as any).canShare?.(shareData)) {
      try {
        await (navigator as any).share(shareData);
        return;
      } catch {
        // usuário cancelou ou erro — segue para o fallback de WhatsApp Web.
      }
    }
    const message = `Olá ${safeClient.name}, segue o recibo da baixa do seu agendamento. Total: ${formatCurrency(totalPrice + persistedAdditionalItemsTotal)}.\n\nO PDF foi baixado neste dispositivo — anexe-o nesta conversa para enviar.`;
    setWhatsappPreviewPhone(phone);
    setWhatsappPreviewMessage(message);
    setWhatsappPreviewTitle('Enviar recibo no WhatsApp');
    setWhatsappPreviewDescription('Revise a mensagem e anexe o PDF do recibo (já baixado) na conversa do WhatsApp.');
    setWhatsappPreviewOpen(true);
  };

  const addPaymentMethod = () => {
    setPayments([...payments, { method: '', amount: '' }]);
  };

  const addAdditionalItem = (item_type: 'service' | 'product') => {
    setAdditionalItems([...additionalItems, { item_type, item_id: '', quantity: '1', unit_price: '' }]);
  };

  const removeAdditionalItem = (index: number) => {
    setAdditionalItems(additionalItems.filter((_, i) => i !== index));
  };

  const updateAdditionalItem = (index: number, updates: Partial<PaymentAdditionalItem>) => {
    const newItems = [...additionalItems];
    const nextItem = { ...newItems[index], ...updates };
    if (updates.item_id) {
      if (nextItem.item_type === 'service') {
        const service = activeServices.find((s) => s.id === updates.item_id);
        nextItem.unit_price = service ? String(service.price || 0) : nextItem.unit_price;
      } else {
        const product = productsForSale.find((p) => p.id === updates.item_id);
        nextItem.unit_price = product ? String(product.sale_price || product.unit_price || 0) : nextItem.unit_price;
      }
    }
    newItems[index] = nextItem;
    setAdditionalItems(newItems);
  };

  const removePaymentMethod = (index: number) => {
    setPayments(payments.filter((_, i) => i !== index));
  };

  const updatePayment = (index: number, field: 'method' | 'amount', value: string) => {
    const newPayments = [...payments];
    if (field === 'method') {
      // Reset card-related fields when method changes
      newPayments[index] = { 
        ...newPayments[index], 
        method: value,
        methodId: undefined,
        cardBrandId: undefined,
        installments: 1
      };
    } else {
      const methodName = activePaymentMethods.find(m => m.id === newPayments[index].methodId)?.name || newPayments[index].method;
      if (isClientCreditMethod(methodName)) {
        const maxCreditUse = Math.min(availableClientCredit, remainingAfterDiscount);
        const typedValue = parseFloat(value) || 0;
        newPayments[index][field] = Math.min(Math.max(typedValue, 0), maxCreditUse).toString();
      } else {
        newPayments[index][field] = value;
      }
    }
    setPayments(newPayments);
  };

  const paymentMethodCreditUsed = payments.reduce((sum, p) => {
    const methodName = activePaymentMethods.find(m => m.id === p.methodId)?.name || p.method;
    return isClientCreditMethod(methodName) ? sum + parseBrazilianCurrency(p.amount) : sum;
  }, 0);
  const moneyPaymentAmount = payments.reduce((sum, p) => {
    const methodName = activePaymentMethods.find(m => m.id === p.methodId)?.name || p.method;
    return isClientCreditMethod(methodName) ? sum : sum + parseBrazilianCurrency(p.amount);
  }, 0);
  const totalPaymentAmount = moneyPaymentAmount;
  const courtesyCredit = 0; // Cortesia removed
  const discount = parseBrazilianCurrency(discountAmount); // Desconto aplicado
  
  // Calculate credit to be used from client's available balance
  const availableClientCredit = appointment.client?.credit_balance || 0;
  
  // Remaining amount after discount. O campo `discount` já representa o
  // desconto TOTAL do agendamento (é pré-preenchido com o persistido e o
  // usuário pode ajustar). Subtrair também `persistedDiscount` gerava
  // dupla-subtração — o app cobrava a menos e o pagamento ficava "parcial"
  // com um resto fantasma no valor do desconto.
  // Honor whatever the user has in the discount field — including lowering or clearing
  // a previously persisted discount. Clamping to persistedDiscount would silently ignore
  // corrections and over-discount the payment.
  const effectiveDiscount = Math.max(0, discount);
  const remainingAfterDiscount = Math.max(0, finalAppointmentTotal - amountPaid - effectiveDiscount);
  const creditLimitForPayment = getClientCreditPaymentLimit(availableClientCredit, remainingAfterDiscount);
  const clientCreditValidationMessage = validateClientCreditPayment(paymentMethodCreditUsed, availableClientCredit, remainingAfterDiscount);
  const isClientCreditInvalid = paymentMethodCreditUsed > 0 && !!clientCreditValidationMessage;
  
  const clientCreditUsed = Math.min(
    (useClientCredit ? parseBrazilianCurrency(clientCreditUsedAmount) : 0) + paymentMethodCreditUsed,
    availableClientCredit,
    remainingAfterDiscount
  );
  
  const totalWithCredit = totalPaymentAmount + courtesyCredit + clientCreditUsed;
  const totalWithFees = totalWithCredit + totalFeesToAddToClient;
  const newRemainingAmount = remainingAfterDiscount - totalPaymentAmount - courtesyCredit - clientCreditUsed;
  const hasPartialPayment = newRemainingAmount > 0 && totalWithCredit > 0;
  
  // Courtesy-only check removed - courtesy feature removed
  const isCourtesyOnly = false;
  
  // Calculate excess payment (when paid more than owed)
  const excessPaymentAmount = totalPaymentAmount > remainingAfterDiscount ? totalPaymentAmount - remainingAfterDiscount : 0;
  const hasExcessPayment = excessPaymentAmount > 0;

  const handleConfirmPayment = () => {
    if (showClientCreditValidationToast(isClientCreditInvalid ? clientCreditValidationMessage : null)) {
      return;
    }

    // For courtesy-only, we don't need cash register (no financial impact)
    if (!isCourtesyOnly && moneyPaymentAmount > 0 && !paymentTargetRegister) {
      toast.error(
        isIndependentProfessional
          ? 'Abra o caixa do profissional antes de registrar este pagamento.'
          : 'É necessário abrir o caixa antes de registrar pagamentos!'
      );
      return;
    }
    
    // If there's excess payment, require user to choose what to do with it
    if (hasExcessPayment && !excessAction) {
      toast.error('Selecione o destino do valor excedente (crédito ou troco)');
      return;
    }
    
    // If change was selected, require payment method
    if (hasExcessPayment && excessAction === 'change' && !changePaymentMethodId) {
      toast.error('Selecione a forma de devolução do troco');
      return;
    }
    
    if (hasPartialPayment && !isCourtesyOnly) {
      setShowConfirmDialog(true);
    } else {
      submitPayment();
    }
  };

  const submitPayment = () => {
    const clientCreditPaymentMethod = payments.find(p => {
      const methodName = activePaymentMethods.find(m => m.id === p.methodId)?.name || p.method;
      return isClientCreditMethod(methodName) && parseBrazilianCurrency(p.amount) > 0;
    });
    const validPayments = payments
      .filter(p => p.amount && parseBrazilianCurrency(p.amount) > 0 && !isClientCreditMethod(activePaymentMethods.find(m => m.id === p.methodId)?.name || p.method))
      .map(p => ({ 
        method: p.methodId || p.method, 
        amount: normalizeBrazilianCurrency(p.amount),
        cardBrandId: p.cardBrandId,
        installments: p.installments
      }));
    const validAdditionalItems = paymentAdditionalItems.map((item) => ({
      item_type: item.item_type,
      service_id: item.item_type === 'service' ? item.item_id : null,
      product_id: item.item_type === 'product' ? item.item_id : null,
      quantity: item.quantity,
      unit_price: item.unit_price_value,
      total_amount: item.total_amount,
    }));

    // If excess payment should become client SALDO (credit with financial registration)
    // excessAction === 'credit' means the excess becomes saldo (real money stored as credit)
    const finalClientCredit = excessAction === 'credit' ? excessPaymentAmount : undefined;
    
    // Courtesy removed - no longer send courtesyCredit
    const finalCourtesyCredit = undefined;

    if (validPayments.length > 0 || validAdditionalItems.length > 0 || finalClientCredit || finalCourtesyCredit || clientCreditUsed > 0 || discount > 0) {
      onPayment(
        appointment.id, 
        validPayments, 
        finalClientCredit, // Saldo: troco real registrado no caixa/financeiro
        finalCourtesyCredit, // Cortesia: brinde sem entrada financeira
        paymentTargetRegister?.id,
        clientCreditUsed > 0 ? clientCreditUsed : undefined,
        discount > 0 ? discount : undefined, // Desconto aplicado
        clientCreditPaymentMethod?.methodId || clientCreditPaymentMethod?.method,
        validAdditionalItems
      );
      setShowPaymentForm(false);
      setPayments([{ method: '', amount: '' }]);
      // courtesyCreditAmount removed
      setClientCreditUsedAmount('');
      setDiscountAmount('');
      setAdditionalItems([]);
      setUseClientCredit(false);
      setShowConfirmDialog(false);
      setExcessAction(null);
      setChangePaymentMethodId(null);
      
      // Show toast about credit usage
      if (clientCreditUsed > 0) {
        toast.success(`R$ ${clientCreditUsed.toFixed(2)} do saldo do cliente foi utilizado`);
      }
      
      // Show toast about excess handling
      if (hasExcessPayment && excessAction === 'credit') {
        toast.success(`R$ ${excessPaymentAmount.toFixed(2)} adicionado como saldo do cliente`);
      } else if (hasExcessPayment && excessAction === 'change') {
        const changeMethod = activePaymentMethods.find(m => m.id === changePaymentMethodId);
        toast.info(`Troco de R$ ${excessPaymentAmount.toFixed(2)} devolvido via ${changeMethod?.name || 'dinheiro'}`);
      }
      // Courtesy toast removed
    }
  };

  // Resolve professional color for visual identity in the dialog
  const dialogProfessionalId = appointment.professional_id || appointment.service?.professional_id;
  const dialogProfessional = professionals.find(p => p.id === dialogProfessionalId);
  const dialogProfColor = dialogProfessional?.agenda_color || 'hsl(var(--primary))';

  // Compute responsive font-size for the client name so the status badge always fits.
  // Long names shrink down to a minimum; short names keep the larger size.
  const clientNameLength = (appointment.client?.name || '').length;
  const clientNameSizeClass =
    clientNameLength > 32 ? 'text-sm' :
    clientNameLength > 24 ? 'text-base' :
    clientNameLength > 18 ? 'text-lg' : 'text-xl';

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="max-w-lg max-h-[85vh] flex flex-col p-0 overflow-hidden"
          style={{ borderLeft: `4px solid ${dialogProfColor}` }}
        >
          <DialogHeader
            className="px-6 pt-6 pb-2 flex-shrink-0 border-b"
            style={{ borderBottomColor: `${dialogProfColor}40` }}
          >
            <DialogTitle className="flex items-start gap-2">
              {isPackageAppointment ? (
                <Package className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: dialogProfColor }} />
              ) : (
                <Sparkles className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: dialogProfColor }} />
              )}
              <span className="min-w-0 flex-1">
                <span className="block whitespace-normal break-words leading-tight">{resolvedServiceName}</span>
                {/* Nome completo do pacote, exatamente como foi cadastrado */}
                {isPackageAppointment && resolvedPackageName !== resolvedServiceName && (
                  <span className="block text-xs font-normal text-muted-foreground whitespace-normal break-words leading-tight mt-0.5">
                    Pacote: {resolvedPackageName}
                  </span>
                )}
              </span>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-4">
            {/* Client Info */}
            <div
              className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
              style={{ borderLeft: `3px solid ${dialogProfColor}` }}
            >
              <User className="h-5 w-5 mt-0.5" style={{ color: dialogProfColor }} />
              <div className="flex-1 min-w-0 space-y-1.5">
                <Button
                  type="button"
                  variant="link"
                  className={cn(
                    'h-auto p-0 font-semibold text-foreground text-left max-w-full whitespace-normal break-words leading-tight',
                    clientNameSizeClass
                  )}
                  onClick={() => setShowClientProfileDialog(true)}
                >
                  {appointment.client?.name}
                </Button>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{appointment.client?.phone}</span>
                </div>
                {dialogProfessional && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span
                      className="h-2 w-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: dialogProfColor }}
                    />
                    <span className="truncate">{dialogProfessional.name}</span>
                  </div>
                )}
                {!!appointment.client?.phone && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSendReminder}
                    className="h-7 px-2 text-xs gap-1 border-primary/40 text-primary hover:bg-primary/10 dark:hover:bg-primary/30"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Enviar lembrete no WhatsApp
                  </Button>
                )}
              </div>
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                {isLockedByOther && (
                  <Badge variant="outline" className="h-6 gap-1 text-[10px]">
                    <Lock className="h-3 w-3" />
                    {activeLock?.holder_name || activeLock?.user_email || 'Em edição'}
                  </Badge>
                )}
                <div className="flex items-center gap-1.5">
                  {!isEditing && (
                    <Button
                      variant="outline"
                      size="sm"
                      data-testid="appointment-edit-button"
                      className="h-9 min-h-9 gap-1.5 px-3 text-xs"
                      onClick={handleStartEdit}
                      disabled={isLockedByOther || isAcquiring}
                    >
                      <Edit className="h-3.5 w-3.5" />
                      Editar
                    </Button>
                  )}
                  <Select value={appointment.status} onValueChange={(v) => handleStatusChange(v as AppointmentStatus)} disabled={isLockedByOther}>
                    <SelectTrigger className={cn('w-auto h-7 text-xs', status.className)}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scheduled">Agendado</SelectItem>
                      <SelectItem value="confirmed">Confirmado</SelectItem>
                      <SelectItem value="completed">Atendido</SelectItem>
                      <SelectItem value="cancelled">Cancelado</SelectItem>
                      <SelectItem value="missed">Faltou</SelectItem>
                      <SelectItem value="rescheduled">Reagendado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Edit Mode */}
            {isEditing ? (
              <div className="space-y-4 p-4 rounded-lg border border-primary/30 bg-primary/5">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold flex items-center gap-2 text-primary">
                    <Edit className="h-4 w-4" />
                    Editar Agendamento
                  </h4>
                </div>

                <div>
                  <Label className="text-[10px]">Serviço</Label>
                  <SearchableSelect
                    value={editServiceId || ''}
                    onChange={handleEditServiceChange}
                    placeholder="Selecione o serviço"
                    searchPlaceholder="Buscar serviço..."
                    emptyMessage="Nenhum serviço encontrado."
                    className="h-8 text-xs"
                    options={(() => {
                      const list = activeServices.map((service) => ({
                        value: service.id,
                        label: service.name,
                        sublabel: `${service.category} • ${formatDurationClock(service.duration)}`,
                      }));
                      const currentId = appointment.service_id;
                      if (currentId && !list.some((o) => o.value === currentId)) {
                        list.unshift({
                          value: currentId,
                          label: appointment.service?.name || 'Serviço atual',
                          sublabel: appointment.service?.duration ? formatDurationClock(appointment.service.duration) : '',
                        });
                      }
                      return list;
                    })()}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Data</Label>
                    <div className="grid grid-cols-[1fr_auto] gap-2">
                      <Input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="min-w-0"
                      />
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button type="button" variant="outline" size="icon" className="shrink-0" aria-label="Abrir calendário">
                            <Calendar className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <DatePickerCalendar
                            mode="single"
                            selected={editDate ? new Date(`${editDate}T12:00:00`) : undefined}
                            defaultMonth={editDate ? new Date(`${editDate}T12:00:00`) : undefined}
                            locale={ptBR}
                            onSelect={(date) => date && setEditDate(format(date, 'yyyy-MM-dd'))}
                            initialFocus
                            className="p-3 pointer-events-auto"
                          />

                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Início</Label>
                    <Input
                      type="time"
                      value={editStartTime}
                      onChange={(e) => handleEditStartTimeChange(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Fim</Label>
                    <Input
                      type="time"
                      value={editEndTime}
                      onChange={(e) => setEditEndTime(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Profissional</Label>
                    <Select value={editProfessionalId || 'none'} onValueChange={(v) => setEditProfessionalId(v === 'none' ? null : v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Nenhum</SelectItem>
                        {professionals.filter(p => p.is_active).map(p => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Sala</Label>
                    <Select value={editRoomId || 'none'} onValueChange={(v) => setEditRoomId(v === 'none' ? null : v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Nenhuma</SelectItem>
                        {rooms.filter(r => r.is_active).map(r => (
                          <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Equipamento</Label>
                    <Select value={editEquipmentId || 'none'} onValueChange={(v) => setEditEquipmentId(v === 'none' ? null : v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Nenhum</SelectItem>
                        {equipment.filter(e => e.is_active).map(e => (
                          <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>


                <div>
                  <Label className="text-xs">Observações</Label>
                  <Textarea
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Adicione observações..."
                    rows={2}
                  />
                </div>

                {/* Propagate dates option for recurring/package appointments */}
                {(appointment.recurring_group_id || appointment.package_appointment) && (
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-info/10 border border-info/20">
                    <input
                      type="checkbox"
                      id="propagate-dates"
                      checked={propagateDates}
                      onChange={(e) => setPropagateDates(e.target.checked)}
                      className="rounded border-info"
                    />
                    <label htmlFor="propagate-dates" className="text-sm text-info cursor-pointer">
                      Ajustar datas dos próximos agendamentos automaticamente
                    </label>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleCancelEdit} className="flex-1">
                    <X className="h-4 w-4 mr-1" />
                    Cancelar
                  </Button>
                  <Button onClick={handleSaveEdit} className="flex-1" disabled={updateAppointment.isPending || propagateSeriesDates.isPending}>
                    <Save className="h-4 w-4 mr-1" />
                    Salvar
                  </Button>
                </div>
              </div>
            ) : (
              /* Service Info - View Mode */
              <div className="space-y-3">
                {(() => {
                  // Fallback defensivo: em pacote sequencial mostramos sempre o serviço da etapa.
                  const displayName = resolvedServiceName;
                  const displayCategory = appointment.service?.category
                    || (isPackageAppointment ? 'Pacote' : '');
                  // Duração: SEMPRE prioriza (end - start) — fonte da verdade
                  // do horário reservado. `service.duration` pode ser um valor
                  // agregado errado (ex.: 760 min do pacote inteiro salvo no
                  // serviço-kit), o que renderizaria "(12:40)" ao lado do
                  // intervalo real "07:00 - 08:00" e confundiria o usuário.
                  const startMs = new Date(appointment.start_time).getTime();
                  const endMs = new Date(appointment.end_time).getTime();
                  const computedMinutes = Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs
                    ? Math.round((endMs - startMs) / 60000)
                    : 0;
                  const rawServiceDuration = Number(appointment.service?.duration);
                  const durationMinutes = computedMinutes > 0
                    ? computedMinutes
                    : (Number.isFinite(rawServiceDuration) && rawServiceDuration > 0 && rawServiceDuration <= 8 * 60
                      ? rawServiceDuration
                      : 0);
                  return (
                    <>
                      <div className="flex items-center gap-3">
                        <Sparkles className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{displayName}</p>
                          {displayCategory && <p className="text-sm text-muted-foreground">{displayCategory}</p>}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{format(new Date(`${formatDateInTimeZone(appointment.start_time, settings?.timezone)}T12:00:00`), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {formatTimeInTimeZone(appointment.start_time, settings?.timezone)} - {formatTimeInTimeZone(appointment.end_time, settings?.timezone)}
                          <span className="text-muted-foreground ml-1">({formatDurationClock(durationMinutes)})</span>
                        </span>
                      </div>
                    </>
                  );
                })()}

                {professional && (
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div className="flex items-center gap-2">
                      <span>{professional.name}</span>
                      {professional.agenda_color && (
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: professional.agenda_color }}
                        />
                      )}
                    </div>
                  </div>
                )}

                {(appointment.room || appointment.service?.room) && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{appointment.room?.name || appointment.service?.room?.name}</span>
                  </div>
                )}
              </div>
            )}

            <Separator />

            {/* Payment Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Pagamento
                </h4>
                <div className={cn('flex items-center gap-1.5', paymentStatus.className)}>
                  <PaymentIcon className="h-4 w-4" />
                  <span className="text-sm font-medium">{paymentStatus.label}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 p-3 rounded-lg bg-muted/30">
                <div>
                  <p className="text-xs text-muted-foreground">Valor Total</p>
                  <p className="font-semibold">R$ {(totalPrice + persistedAdditionalItemsTotal).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Valor Pago</p>
                  <p className="font-semibold text-success">R$ {amountPaid.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Restante</p>
                  <p className={cn('font-semibold', remainingAmount > 0 ? 'text-warning' : 'text-success')}>
                    R$ {remainingAmount.toFixed(2)}
                  </p>
              </div>

              {persistedDiscount > 0 && (
                <div className="col-span-3 -mt-1">
                  <p className="text-[11px] text-muted-foreground">
                    Observação: desconto de <strong>R$ {persistedDiscount.toFixed(2)}</strong> aplicado neste agendamento (não gera saída no caixa/financeiro).
                  </p>
                </div>
              )}

              {/* Desfazer baixa — zera amount_paid, remove cash/financial entries e devolve crédito do cliente */}
              {amountPaid > 0 && (
                <div className="col-span-3 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmReverseOpen(true)}
                    disabled={reversePayment.isPending}
                    className="h-7 px-2 text-[11px] font-medium text-warning border-warning/40 hover:bg-warning/10 hover:text-warning"
                  >
                    <RotateCcw className="h-3 w-3 mr-1" />
                    {reversePayment.isPending ? 'Desfazendo…' : 'Desfazer baixa'}
                  </Button>
                </div>
              )}

              </div>

              {/* Pacote vinculado — o financeiro é do pacote, não da etapa (mesmo se a etapa custar R$ 0) */}
              {isPackageAction && paymentAction.kind === 'package_pay' && (
                <div className="space-y-1 p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-primary flex-shrink-0" />
                    <p className="text-sm font-medium text-primary">Pacote vinculado: {packageData?.name || resolvedPackageName}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div><p className="text-muted-foreground">Valor total</p><p className="font-medium">{formatCurrency(packagePrice)}</p></div>
                    <div><p className="text-muted-foreground">Pago</p><p className="font-medium">{formatCurrency(Number(appointment.amount_paid || 0))}</p></div>
                    <div><p className="text-muted-foreground">Saldo</p><p className="font-medium">{formatCurrency(remainingAmount)}</p></div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Status: {Number(appointment.amount_paid || 0) > 0 ? 'Parcialmente pago' : 'Pendente'} · a baixa é registrada no pacote e vale para todas as etapas.
                  </p>
                </div>
              )}

              {/* Prepaid Service Indicator */}
              {isPrepaidService && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 border border-success/20">
                  <CheckCircle className="h-4 w-4 text-success flex-shrink-0" />
                  <p className="text-sm text-success">
                    Serviço pré-pago via caixa
                  </p>
                </div>
              )}

              {/* Package already paid indicator */}
              {isPackagePaid && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 border border-success/20">
                  <Package className="h-4 w-4 text-success flex-shrink-0" />
                  <p className="text-sm text-success">
                    Pacote já foi pago integralmente
                  </p>
                </div>
              )}

              {/* Outstanding Balance Warning */}
              {remainingAmount > 0 && !showPaymentForm && !isPrepaidService && !isPackagePaid && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-warning/10 border border-warning/20">
                  <AlertTriangle className="h-4 w-4 text-warning flex-shrink-0" />
                  <p className="text-sm text-warning">
                    Este agendamento possui um valor em aberto de <strong>R$ {remainingAmount.toFixed(2)}</strong>
                  </p>
                </div>
              )}

              {/* Boleto status alert — only when this appointment's service/package was sold via boleto */}
              <ClientBoletoStatus
                clientId={appointment.client_id}
                serviceId={appointment.service_id}
                packageId={packageIdForBoleto}
              />

              {/* Existing Payments */}
              {appointment.payment_methods && appointment.payment_methods.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {appointment.payment_methods.map((method, i) => (
                    <Badge key={i} variant="secondary">
                      <CreditCard className="h-3 w-3 mr-1" />
                      {activePaymentMethods.find(p => p.id === method)?.name || method}
                    </Badge>
                  ))}
                </div>
              )}

              {(appointment.additional_items?.length || 0) > 0 && (
                <div className="space-y-2 p-3 rounded-lg border bg-muted/20">
                  <p className="text-sm font-medium">Serviços/produtos adicionados</p>
                  {appointment.additional_items?.map((item) => (
                    <div key={item.id || `${item.item_type}-${item.service_id}-${item.product_id}`} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-muted-foreground">
                        {item.item_type === 'service' ? <Sparkles className="h-3 w-3 inline mr-1" /> : <ShoppingCart className="h-3 w-3 inline mr-1" />}
                        {item.service?.name || item.product?.name || 'Item adicional'} × {Number(item.quantity || 0)}
                      </span>
                      <span className="font-medium">{formatCurrency(Number(item.total_amount || 0))}</span>
                    </div>
                  ))}
                </div>
              )}

              {(amountPaid > 0 || persistedAdditionalItemsTotal > 0) && (
                <div className="flex">
                  {/* Botão único: baixa o PDF localmente e abre o WhatsApp do cliente
                      para enviar o arquivo (Web Share API no mobile/PWA, fallback web). */}
                  <Button type="button" variant="outline" className="w-full" onClick={handleSendReceipt}>
                    <FileDown className="h-4 w-4 mr-2" />
                    Baixar recibo PDF e enviar no WhatsApp
                  </Button>
                </div>
              )}

              {/* Payment Form */}
              {showPaymentForm ? (
                <div className="space-y-3 p-3 rounded-lg border border-border">
                  {/* Client credit is available as a payment method below in the payment selector */}

                  {/* Discount Section */}
                  <div className="p-3 rounded-lg border border-orange-500/30 bg-orange-500/5">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="h-4 w-4 text-orange-500" />
                      <Label className="text-sm font-medium text-orange-700 dark:text-orange-400">
                        Desconto
                      </Label>
                    </div>
                    <CurrencyInput value={discountAmount} onValueChange={(value) => setDiscountAmount(String(value))} />
                    {discount > 0 && (
                      <p className="text-xs text-orange-600 mt-1">
                        Novo valor a pagar: {formatCurrency(remainingAfterDiscount)}
                      </p>
                    )}
                  </div>

                  {/* Total to pay header */}
                  <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <p className="text-sm text-muted-foreground">Resumo financeiro do agendamento</p>
                    <div className="mt-2 space-y-1 text-sm">
                      <div className="flex justify-between"><span>Valor original</span><span className="font-medium">{formatCurrency(totalPrice)}</span></div>
                      {persistedAdditionalItemsTotal > 0 && <div className="flex justify-between"><span>Adicionais já lançados</span><span className="font-medium">{formatCurrency(persistedAdditionalItemsTotal)}</span></div>}
                      <div className="flex justify-between"><span>Itens adicionados nesta baixa</span><span className="font-medium">{formatCurrency(additionalItemsTotal)}</span></div>
                      {persistedDiscount > 0 && <div className="flex justify-between text-warning"><span>Desconto do agendamento</span><span className="font-medium">-{formatCurrency(persistedDiscount)}</span></div>}
                      <Separator className="my-1" />
                      <div className="flex justify-between text-base"><span className="font-semibold">Total final</span><span className="font-bold text-primary">{formatCurrency(Math.max(0, finalAppointmentTotal - persistedDiscount))}</span></div>
                      <div className="flex justify-between text-muted-foreground"><span>Já pago</span><span>{formatCurrency(amountPaid)}</span></div>
                    </div>
                    <p className="mt-2 text-xl font-bold text-primary">{formatCurrency(remainingAfterDiscount)}</p>
                    {isPackageAppointment && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Valor total do pacote (pagamento integral obrigatório)
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">Adicionar na baixa</p>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => addAdditionalItem('service')}>
                          <Plus className="h-4 w-4 mr-1" /> Serviço
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => addAdditionalItem('product')}>
                          <ShoppingCart className="h-4 w-4 mr-1" /> Produto
                        </Button>
                      </div>
                    </div>
                    {additionalItems.map((item, index) => {
                      const options = item.item_type === 'service'
                        ? activeServices.map((service) => ({ value: service.id, label: service.name, sublabel: formatCurrency(service.price || 0) }))
                        : productsForSale.map((product) => ({ value: product.id, label: product.name, sublabel: formatCurrency(product.sale_price || product.unit_price || 0) }));
                      const lineTotal = (Number(item.quantity) || 0) * parseBrazilianCurrency(item.unit_price);
                      return (
                        <div key={`${item.item_type}-${index}`} className="space-y-2 p-2.5 rounded-lg border bg-muted/30">
                          <div className="flex items-end gap-2">
                            <div className="flex-1 min-w-0">
                              <Label className="text-[10px]">{item.item_type === 'service' ? 'Serviço' : 'Produto'}</Label>
                              <SearchableSelect options={options} value={item.item_id} onChange={(value) => updateAdditionalItem(index, { item_id: value })} placeholder="Selecione..." searchPlaceholder="Buscar..." />
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0" onClick={() => removeAdditionalItem(index)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div><Label className="text-[10px]">Qtd.</Label><Input className="h-8 text-xs" value={item.quantity} onChange={(e) => updateAdditionalItem(index, { quantity: e.target.value })} /></div>
                            <div><Label className="text-[10px]">Valor</Label><CurrencyInput className="h-8 text-xs" value={item.unit_price} onValueChange={(value) => updateAdditionalItem(index, { unit_price: String(value) })} /></div>
                            <div><Label className="text-[10px]">Total</Label><div className="h-8 flex items-center font-semibold text-xs">{formatCurrency(lineTotal)}</div></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <p className="text-sm font-medium">Registrar Pagamento</p>
                  
      {payments.map((payment, index) => {
                    const selectedMethod = activePaymentMethods.find(m => m.id === payment.methodId);
                    const isCard = selectedMethod ? isMethodCard(selectedMethod.name) : false;
                    const isCredit = selectedMethod ? isMethodCredit(selectedMethod.name) : false;
                    const isClientCreditSelected = selectedMethod ? isClientCreditMethod(selectedMethod.name) : false;
                    const applicableBrands = payment.methodId ? getApplicableCardBrands(payment.methodId) : [];
                    const maxInstallments = payment.methodId ? getMaxInstallments(payment.methodId) : 1;
                    const paymentAmount = parseBrazilianCurrency(payment.amount);
                    const feeInfo = calculateFee(payment, paymentAmount);
                    const selectedBrand = activeCardBrands.find(b => b.id === payment.cardBrandId);

                    return (
                      <div key={index} className="space-y-2 p-3 rounded-lg border bg-muted/30">
                        <div className="flex gap-2 items-end">
                          <div className="flex-1">
                            <Label className="text-xs">Forma de Pagamento</Label>
                            <Select
                              value={payment.methodId || ''}
                              onValueChange={(value) => {
                                const methodName = activePaymentMethods.find(m => m.id === value)?.name || value;
                                const newPayments = [...payments];
                                newPayments[index] = { 
                                  ...newPayments[index], 
                                  methodId: value, 
                                  method: methodName,
                                  cardBrandId: undefined,
                                  installments: 1,
                                  amount: isClientCreditMethod(methodName) ? Math.min(availableClientCredit, remainingAfterDiscount).toFixed(2) : newPayments[index].amount,
                                };
                                setPayments(newPayments);
                              }}
                            >
                              <SelectTrigger className="h-9">
                                <SelectValue placeholder="Selecione..." />
                              </SelectTrigger>
                              <SelectContent>
                                {activePaymentMethods
                                  .filter(m => !m.name.toLowerCase().includes('boleto'))
                                  .map(m => (
                                  <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex-1">
                            <Label className="text-xs">Valor (R$)</Label>
                            <CurrencyInput
                              value={payment.amount}
                              onValueChange={(value) => updatePayment(index, 'amount', String(value))}
                            />
                            {isClientCreditSelected && (
                              <p className="mt-1 text-[10px] text-muted-foreground">Saldo disponível: R$ {availableClientCredit.toFixed(2)} • Máx. R$ {Math.min(availableClientCredit, remainingAfterDiscount).toFixed(2)}</p>
                            )}
                          </div>
                          {payments.length > 1 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9"
                              onClick={() => removePaymentMethod(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        {/* Card Brand and Installments - Only for card payments */}
                        {isCard && (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs">Bandeira</Label>
                              <Select
                                value={payment.cardBrandId || ''}
                                onValueChange={(value) => {
                                  const newPayments = [...payments];
                                  newPayments[index] = { ...newPayments[index], cardBrandId: value };
                                  setPayments(newPayments);
                                }}
                              >
                                <SelectTrigger className="h-9">
                                  <SelectValue placeholder="Selecione..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {applicableBrands.map(b => (
                                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {isCredit && maxInstallments > 1 && (
                              <div>
                                <Label className="text-xs">Parcelas</Label>
                                <Select
                                  value={(payment.installments || 1).toString()}
                                  onValueChange={(value) => {
                                    const newPayments = [...payments];
                                    newPayments[index] = { ...newPayments[index], installments: parseInt(value) };
                                    setPayments(newPayments);
                                  }}
                                >
                                  <SelectTrigger className="h-9">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {Array.from({ length: maxInstallments }, (_, i) => i + 1).map(n => (
                                      <SelectItem key={n} value={n.toString()}>
                                        {n}x {paymentAmount > 0 && `R$ ${(paymentAmount / n).toFixed(2)}`}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Fee Info */}
                        {selectedBrand && feeInfo.feePercentage > 0 && (
                          <div className="flex flex-wrap items-center gap-2 text-xs p-2 rounded bg-muted/50">
                            <Badge variant="outline" className="text-amber-600 border-amber-300 text-xs">
                              Taxa: {feeInfo.feePercentage.toFixed(2)}%
                            </Badge>
                            <span className="text-muted-foreground">
                              R$ {feeInfo.feeAmount.toFixed(2)}
                            </span>
                            {selectedBrand.fee_behavior === 'deduct_from_provider' && (
                              <span className="text-muted-foreground">
                                • Líquido: <strong>R$ {feeInfo.netAmount.toFixed(2)}</strong>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <Button variant="outline" size="sm" onClick={addPaymentMethod} className="w-full">
                    <Plus className="h-4 w-4 mr-1" />
                    Adicionar forma de pagamento
                  </Button>

                  {/* Courtesy Section REMOVED - no longer needed */}

                  {/* Payment summary */}
                  {(totalPaymentAmount > 0 || clientCreditUsed > 0) && (
                    <div className="p-3 rounded-lg bg-muted/50 space-y-1">
                      {clientCreditUsed > 0 && (
                        <div className="flex justify-between text-sm text-amber-600">
                          <span>Saldo do cliente utilizado:</span>
                          <span className="font-semibold">- R$ {clientCreditUsed.toFixed(2)}</span>
                        </div>
                      )}
                      {totalPaymentAmount > 0 && (
                        <div className="flex justify-between text-sm">
                          <span>Pagamento em formas:</span>
                          <span className="font-semibold">R$ {totalPaymentAmount.toFixed(2)}</span>
                        </div>
                      )}
                      {totalFeesToAddToClient > 0 && (
                        <div className="flex justify-between text-sm text-amber-600">
                          <span>Taxa de cartão:</span>
                          <span className="font-semibold">+ R$ {totalFeesToAddToClient.toFixed(2)}</span>
                        </div>
                      )}
                      <Separator className="my-1" />
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">Total a cobrar do cliente:</span>
                        <span className="font-bold text-primary">R$ {Math.max(0, totalWithFees - clientCreditUsed).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Valor quitado do serviço:</span>
                        <span className="font-semibold text-success">R$ {totalWithCredit.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Restante do serviço:</span>
                        <span className={cn('font-semibold', newRemainingAmount > 0 ? 'text-warning' : 'text-success')}>
                          R$ {newRemainingAmount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Partial payment warning */}
                  {hasPartialPayment && (
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-warning/10 border border-warning/20">
                      <AlertTriangle className="h-4 w-4 text-warning flex-shrink-0" />
                      <p className="text-xs text-warning">
                        Ficará um valor em aberto de R$ {newRemainingAmount.toFixed(2)}
                      </p>
                    </div>
                  )}

                  {/* Excess payment handling - when amount paid > amount owed */}
                  {hasExcessPayment && (
                    <div className="p-3 rounded-lg border border-success/30 bg-success/5 space-y-3">
                      <div className="flex items-center gap-2 text-success">
                        <DollarSign className="h-4 w-4" />
                        <span className="font-medium text-sm">
                          Valor excedente: R$ {excessPaymentAmount.toFixed(2)}
                        </span>
                      </div>
                      
                      <p className="text-xs text-muted-foreground">
                        O valor pago é maior que o valor a pagar. Escolha o destino do excedente:
                      </p>
                      
                      <div className="flex gap-2">
                        <Button
                          variant={excessAction === 'credit' ? 'default' : 'outline'}
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            setExcessAction('credit');
                            setChangePaymentMethodId(null);
                          }}
                        >
                          <DollarSign className="h-4 w-4 mr-1" />
                          Saldo do Cliente
                        </Button>
                        <Button
                          variant={excessAction === 'change' ? 'default' : 'outline'}
                          size="sm"
                          className="flex-1"
                          onClick={() => setExcessAction('change')}
                        >
                          <DollarSign className="h-4 w-4 mr-1" />
                          Devolver Troco
                        </Button>
                      </div>

                      {excessAction === 'credit' && (
                        <div className="text-xs text-success bg-success/10 p-2 rounded">
                          <strong>Saldo:</strong> R$ {excessPaymentAmount.toFixed(2)} será adicionado como saldo do cliente.
                          <br />
                          <span className="text-muted-foreground">
                            O valor será registrado no caixa e financeiro como recebimento.
                          </span>
                        </div>
                      )}

                      {excessAction === 'change' && (
                        <div className="space-y-2">
                          <Label className="text-xs">Como será devolvido o troco?</Label>
                          <Select
                            value={changePaymentMethodId || ''}
                            onValueChange={setChangePaymentMethodId}
                          >
                            <SelectTrigger className="h-9">
                              <SelectValue placeholder="Selecione..." />
                            </SelectTrigger>
                            <SelectContent>
                              {activePaymentMethods
                                .filter(m => m.name.toLowerCase().includes('dinheiro') || m.name.toLowerCase().includes('pix'))
                                .map(m => (
                                  <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setShowPaymentForm(false)} className="flex-1">
                      Cancelar
                    </Button>
                    <Button onClick={handleConfirmPayment} className="flex-1" disabled={(totalWithCredit <= 0 && !isCourtesyOnly) || isClientCreditInvalid}>
                      Confirmar Pagamento
                    </Button>
                  </div>
                </div>
              ) : remainingAmount > 0 ? (
                shouldRedirectToBoleto ? (
                  <Button
                    onClick={() => {
                      try {
                        sessionStorage.setItem('openBoletoClientId', appointment.client_id || '');
                      } catch {}
                      onOpenChange(false);
                      navigate('/financeiro?tab=formas');
                    }}
                    className="w-full"
                    variant="default"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Dar baixa no boleto bancário
                  </Button>
                ) : (
                  <Button onClick={() => setShowPaymentForm(true)} className="w-full">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Dar Baixa no Pagamento
                  </Button>
                )
              ) : null}
            </div>

            {/* Notes */}
            {appointment.notes && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-1">Observações</p>
                  <p className="text-sm text-muted-foreground">{appointment.notes}</p>
                </div>
              </>
            )}

            <Separator />
            <Tabs defaultValue="items" className="space-y-3">
              <TabsList className="grid w-full grid-cols-4 h-9">
                <TabsTrigger value="items" className="text-xs">Itens</TabsTrigger>
                <TabsTrigger value="changes" className="text-xs">Mudanças</TabsTrigger>
                <TabsTrigger value="credit" className="text-xs">Crédito</TabsTrigger>
                <TabsTrigger value="refunds" className="text-xs">Estornos</TabsTrigger>
              </TabsList>
              <TabsContent value="items" className="space-y-2 mt-0">
                {receiptRows.map((row, index) => (
                  <div key={`${row.type}-${index}`} className="flex items-center justify-between gap-3 p-2 rounded-md bg-muted/30 text-sm">
                    <div>
                      <p className="font-medium">{row.item}</p>
                      <p className="text-xs text-muted-foreground">{row.type} • qtd. {row.quantity}</p>
                    </div>
                    <span className="font-semibold">{formatCurrency(row.total)}</span>
                  </div>
                ))}
              </TabsContent>
              <TabsContent value="changes" className="space-y-2 mt-0">
                {appointmentHistory.filter((event) => event.kind === 'change' || event.kind === 'payment' || event.kind === 'credit').length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhuma mudança registrada.</p>
                ) : appointmentHistory.filter((event) => event.kind === 'change' || event.kind === 'payment' || event.kind === 'credit').map((event) => (
                  <div key={event.id} className={`p-2 rounded-md border text-sm ${event.kind === 'credit' ? 'border-primary/30 bg-primary/5' : ''}`}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{sanitizeDisplayText(event.title)}</p>
                      <span className="text-xs text-muted-foreground">{format(new Date(event.created_at), 'dd/MM HH:mm')}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{sanitizeDisplayText(event.description)}</p>
                    {event.kind === 'credit' && event.amount ? (
                      <p className="text-xs font-semibold text-primary mt-1">Valor usado: {formatCurrency(event.amount)}</p>
                    ) : null}
                  </div>
                ))}
              </TabsContent>
              <TabsContent value="credit" className="space-y-2 mt-0">
                {appointmentHistory.filter((event) => event.kind === 'credit').length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum movimento de crédito do cliente neste agendamento.</p>
                ) : appointmentHistory.filter((event) => event.kind === 'credit').map((event) => (
                  <div key={event.id} className="p-2 rounded-md border border-primary/30 bg-primary/5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-primary">{sanitizeDisplayText(event.title)}</p>
                      <span className="font-semibold">{formatCurrency(event.amount || 0)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(event.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </p>
                    <p className="text-xs text-muted-foreground">{sanitizeDisplayText(event.description)}</p>
                  </div>
                ))}
              </TabsContent>
              <TabsContent value="refunds" className="space-y-2 mt-0">
                {appointmentHistory.filter((event) => event.kind === 'refund').length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum estorno registrado.</p>
                ) : appointmentHistory.filter((event) => event.kind === 'refund').map((event) => (
                  <div key={event.id} className="p-2 rounded-md border border-destructive/20 bg-destructive/5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-destructive">{sanitizeDisplayText(event.title)}</p>
                      <span className="font-semibold">{formatCurrency(event.amount || 0)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{format(new Date(event.created_at), 'dd/MM/yyyy HH:mm')} • {sanitizeDisplayText(event.description)}</p>
                  </div>
                ))}
              </TabsContent>
            </Tabs>

            {/* Created/Updated By Info */}
            <Separator />
            <div className="text-xs text-muted-foreground space-y-1">
              <div className="flex items-center gap-1">
                <History className="h-3 w-3" />
                <span>
                  Criado em {format(new Date(appointment.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  {appointment.created_by_profile && ` por ${appointment.created_by_profile.full_name}`}
                </span>
              </div>
              {appointment.updated_by_profile && (
                <div className="flex items-center gap-1">
                  <Edit className="h-3 w-3" />
                  <span>
                    Editado em {format(new Date(appointment.updated_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    {` por ${appointment.updated_by_profile.full_name}`}
                  </span>
                </div>
              )}
            </div>

            {/* Delete Button */}
            {canDelete && (
              <>
                <Separator />
                <div className="space-y-2">
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleOpenDeleteDialog('single')}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Excluir Este Agendamento
                  </Button>
                  {isPackageAppointment && packageData && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full border-destructive text-destructive hover:bg-destructive/10"
                      onClick={() => handleOpenDeleteDialog('all')}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir Todos do Pacote ({packageData.name})
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Client Profile Confirmation Dialog */}
      <AlertDialog open={showClientProfileDialog} onOpenChange={setShowClientProfileDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Ir para perfil do cliente?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Deseja abrir o perfil de <strong>{appointment.client?.name}</strong>? Ao voltar, você retornará para a agenda com os detalhes deste agendamento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleOpenClientProfile}>
              <ExternalLink className="h-4 w-4 mr-2" />
              Abrir perfil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reschedule prompt when changing status to "Reagendado" */}
      <Dialog
        open={rescheduleStatusDialog.open}
        onOpenChange={(o) => !o && setRescheduleStatusDialog({ open: false, date: '', time: '' })}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reagendar atendimento</DialogTitle>
            <DialogDescription className="text-xs">
              Escolha a nova data e horário, ou marque como reagendado para definir depois.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Nova data</Label>
                <DateInputWithCalendar
                  value={rescheduleStatusDialog.date}
                  onChange={(v) => setRescheduleStatusDialog((s) => ({ ...s, date: v }))}
                />
              </div>
              <div>
                <Label className="text-xs">Novo horário</Label>
                <Input
                  type="time"
                  value={rescheduleStatusDialog.time}
                  onChange={(e) => setRescheduleStatusDialog((s) => ({ ...s, time: e.target.value }))}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="ghost" size="sm" onClick={() => setRescheduleStatusDialog({ open: false, date: '', time: '' })}>
              Cancelar
            </Button>
            <Button variant="outline" size="sm" onClick={handleRescheduleLater}>
              Reagendar depois
            </Button>
            <Button size="sm" onClick={handleConfirmRescheduleNow} disabled={updateAppointment.isPending}>
              Confirmar novo horário
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      {/* Kit de serviços: escolher o escopo da alteração/exclusão */}
      <KitScopeDialog
        open={!!kitScopeDialog}
        onOpenChange={(isOpen) => { if (!isOpen) setKitScopeDialog(null); }}
        mode={kitScopeDialog?.mode || 'save'}
        itemName={`${appointment.client?.name || 'Cliente'} — ${appointment.service?.name || 'Kit de serviços'}`}
        onConfirm={handleKitScopeConfirm}
        pending={rescheduleKit.isPending || deleteKit.isPending}
      />

      {/* Propagate dates confirmation (package / recurring step rescheduled) */}

      <AlertDialog open={!!pendingPropagation} onOpenChange={(o) => { if (!o) setPendingPropagation(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ajustar próximas etapas?</AlertDialogTitle>
            <AlertDialogDescription>
              Você alterou a data desta etapa do {pendingPropagation?.type === 'package' ? 'kit/pacote' : 'recorrente'}.
              Deseja reagendar automaticamente as etapas seguintes mantendo o mesmo intervalo entre elas,
              respeitando os dias e horários de funcionamento?
              <br /><br />
              <strong>Sim</strong>: as próximas datas serão recalculadas.<br />
              <strong>Não</strong>: as próximas datas permanecem como estão.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingPropagation(null)}>Não alterar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmPropagation}>Sim, ajustar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Package outcome confirmation: when marking a package appointment as "missed" or "cancelled" */}
      <AlertDialog
        open={!!pendingPackageOutcome}
        onOpenChange={(o) => { if (!o) setPendingPackageOutcome(null); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingPackageOutcome?.newStatus === 'missed' ? 'Cliente faltou' : 'Atendimento cancelado'} — o que fazer com a aplicação do pacote?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Este agendamento faz parte de um pacote. Escolha o destino desta aplicação:
              <br /><br />
              <strong>Disponibilizar aplicação</strong>: a sessão volta a ficar disponível no pacote para ser reagendada.<br /><br />
              <strong>Baixar como feita</strong>: a aplicação é consumida do pacote (não retorna ao saldo), pois o cliente {pendingPackageOutcome?.newStatus === 'missed' ? 'faltou' : 'cancelou'}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
            <AlertDialogCancel onClick={() => setPendingPackageOutcome(null)}>Cancelar</AlertDialogCancel>
            <Button variant="outline" onClick={() => handleConfirmPackageOutcome('release')}>
              Disponibilizar aplicação
            </Button>
            <AlertDialogAction onClick={() => handleConfirmPackageOutcome('consume')}>
              Baixar como feita
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reverse Payment Confirmation Dialog */}

      <AlertDialog open={confirmReverseOpen} onOpenChange={setConfirmReverseOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-warning" />
              Desfazer baixa do pagamento?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação vai zerar o valor pago, remover as entradas correspondentes do caixa e do financeiro
              {Number((appointment as any).used_client_credit || 0) > 0 && ' e devolver o crédito ao cliente'}
              . O agendamento voltará a ficar como <strong>pendente</strong> e você poderá dar baixa novamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                reversePayment.mutate(appointment.id);
                setConfirmReverseOpen(false);
              }}
              className="bg-warning text-warning-foreground hover:bg-warning/90"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Sim, desfazer baixa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-destructive" />
              {deleteMode === 'all' ? 'Excluir Todos os Agendamentos do Pacote' : 'Excluir Agendamento'}
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-4">
                {deleteMode === 'all' ? (
                  <p>
                    Tem certeza que deseja excluir <strong>todos os agendamentos</strong> do pacote <strong>{packageData?.name}</strong> de <strong>{appointment.client?.name}</strong>? 
                    <br /><br />
                    Esta ação irá remover todos os agendamentos vinculados a este pacote e resetar as sessões. Esta ação não pode ser desfeita.
                  </p>
                ) : (
                  <>
                    <DeletionSummary itemName={`${appointment.client?.name || 'Cliente'} — ${appointment.service?.name || packageData?.name || 'Atendimento'}`}
                      removed={[isRecurringSeries && recurringDeleteType !== 'single' ? 'Agendamentos do alcance selecionado na série' : 'Agendamento selecionado', 'Consumo de produtos e registros exclusivos dos agendamentos removidos']}
                      preserved={['Cadastro do cliente e agendamentos fora da seleção', ...(isPackageAppointment ? ['Pagamento do pacote e demais aplicações'] : [])]}
                      details={['Os efeitos sobre caixa e financeiro, quando houver pagamento, estão detalhados abaixo.']}
                    />
                    
                    {/* Recurring series options */}
                    {isRecurringSeries && (
                      <div className="space-y-3 p-3 rounded-lg bg-muted/30 border">
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <History className="h-4 w-4 text-primary" />
                          <span>Este agendamento faz parte de uma série recorrente ({seriesIndex} de {seriesCount})</span>
                        </div>
                        <RadioGroup 
                          value={recurringDeleteType} 
                          onValueChange={(v) => setRecurringDeleteType(v as 'single' | 'following' | 'all')}
                        >
                          <div className="flex items-start space-x-3 p-2 rounded border hover:bg-muted/50 cursor-pointer">
                            <RadioGroupItem value="single" id="rec-single" className="mt-1" />
                            <div className="flex-1">
                              <Label htmlFor="rec-single" className="font-medium cursor-pointer text-sm">
                                Apenas este agendamento
                              </Label>
                              <p className="text-xs text-muted-foreground">
                                Os outros agendamentos da série serão mantidos
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start space-x-3 p-2 rounded border hover:bg-muted/50 cursor-pointer">
                            <RadioGroupItem value="following" id="rec-following" className="mt-1" />
                            <div className="flex-1">
                              <Label htmlFor="rec-following" className="font-medium cursor-pointer text-sm">
                                Este e todos os seguintes
                              </Label>
                              <p className="text-xs text-muted-foreground">
                                {seriesCount - seriesIndex + 1} agendamento(s) serão excluídos
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start space-x-3 p-2 rounded border hover:bg-muted/50 cursor-pointer">
                            <RadioGroupItem value="all" id="rec-all" className="mt-1" />
                            <div className="flex-1">
                              <Label htmlFor="rec-all" className="font-medium cursor-pointer text-sm text-destructive">
                                Toda a série
                              </Label>
                              <p className="text-xs text-muted-foreground">
                                Todos os {seriesCount} agendamentos serão excluídos
                              </p>
                            </div>
                          </div>
                        </RadioGroup>
                      </div>
                    )}
                    
                    {/* Payment warning — only when NOT a package appointment.
                        For packages, the payment is at the package level and remains
                        valid for the remaining sessions; deleting one session does
                        NOT remove any payment from caixa or financeiro. */}
                    {amountPaid > 0 && !isPackageAppointment && !isBoletoPayment && (
                      <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                        <div className="flex items-center gap-2 text-destructive font-medium mb-2">
                          <AlertTriangle className="h-4 w-4" />
                          <span>Atenção: Este agendamento possui pagamento registrado!</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Ao excluir este agendamento, o valor de <strong className="text-destructive">R$ {amountPaid.toFixed(2)}</strong> será removido do caixa e do financeiro.
                        </p>
                      </div>
                    )}

                    {amountPaid > 0 && !isPackageAppointment && isBoletoPayment && (
                      <div className="p-3 rounded-lg bg-info/10 border border-info/20">
                        <div className="flex items-center gap-2 text-info font-medium mb-2">
                          <DollarSign className="h-4 w-4" />
                          <span>Pagamento via boleto parcelado</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Excluir este agendamento <strong>não remove</strong> valores do caixa nem do financeiro.
                          Boletos parcelados só entram no caixa/financeiro quando a parcela recebe baixa e só saem
                          quando a parcela é estornada ou excluída na página de <strong>Boletos</strong>.
                        </p>
                      </div>
                    )}

                    {amountPaid > 0 && isPackageAppointment && (
                      <div className="p-3 rounded-lg bg-info/10 border border-info/20">
                        <div className="flex items-center gap-2 text-info font-medium mb-2">
                          <DollarSign className="h-4 w-4" />
                          <span>{isBoletoPayment ? 'Pagamento do pacote via boleto parcelado' : 'Pagamento do pacote será preservado'}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {isBoletoPayment ? (
                            <>
                              Excluir esta aplicação <strong>não altera</strong> o caixa nem o financeiro.
                              As parcelas do boleto continuam registradas e só podem ser ajustadas na página de <strong>Boletos</strong>
                              (baixa, estorno ou exclusão da parcela). A aplicação permanece disponível para reagendamento.
                            </>
                          ) : (
                            <>
                              O valor pago de <strong>R$ {amountPaid.toFixed(2)}</strong> permanece registrado no caixa e no financeiro,
                              vinculado ao pacote, e continua valendo para as demais aplicações.
                              Para devolver o dinheiro ao cliente, exclua o pacote inteiro.
                            </>
                          )}
                        </p>
                      </div>
                    )}

                    {/* Package session info */}
                    {isPackageAppointment && packageSessionInfo && (
                      <div className="p-3 rounded-lg bg-info/10 border border-info/20">
                        <div className="flex items-center gap-2 text-info font-medium mb-2">
                          <Package className="h-4 w-4" />
                          <span>Sessão de Pacote</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Apenas <strong>1 aplicação</strong> será liberada para reagendamento.
                        </p>
                        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                          <span>Disponíveis agora:</span>
                          <span className="font-medium text-foreground">{packageSessionInfo.availableNow}</span>
                          <span>→ após excluir:</span>
                          <span className="font-medium text-foreground">{packageSessionInfo.availableAfterDelete}</span>
                          <span>(de {packageSessionInfo.totalSessions} total)</span>
                        </div>
                      </div>
                    )}

                    {/* Reschedule option for package appointments */}
                    {isPackageAppointment && !showRescheduleOption && (
                      <Button
                        variant="outline"
                        className="w-full border-primary text-primary hover:bg-primary/10"
                        onClick={() => setShowRescheduleOption(true)}
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Reagendar em vez de excluir
                      </Button>
                    )}

                    {showRescheduleOption && (
                      <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 space-y-3">
                        <div className="flex items-center gap-2 text-primary font-medium">
                          <Calendar className="h-4 w-4" />
                          <span>Reagendar para:</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Data</Label>
                            <DateInputWithCalendar
                              value={rescheduleDate}
                              onChange={setRescheduleDate}
                              min={format(new Date(), 'yyyy-MM-dd')}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Horário</Label>
                            <Input
                              type="time"
                              value={rescheduleTime}
                              onChange={(e) => setRescheduleTime(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => {
                              setShowRescheduleOption(false);
                              setRescheduleDate('');
                              setRescheduleTime('');
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button
                            size="sm"
                            className="flex-1"
                            disabled={!rescheduleDate || !rescheduleTime || updateAppointment.isPending}
                            onClick={handleRescheduleAndDelete}
                          >
                            Confirmar Reagendamento
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            {!showRescheduleOption && (
              <AlertDialogAction 
                onClick={handleDelete} 
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={deleteAppointment.isPending || deletePackageAppointments.isPending}
              >
                {deleteMode === 'all' ? 'Excluir Todos' : 'Excluir'}
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Refund Dialog — only shown when deleting an entire paid package */}
      {(() => {
        if (!showRefundDialog || !packageData) return null;
        const totalSessions = packageSessionInfo?.totalSessions || packageData?.total_sessions || 0;
        const realized = (pkgSessions || []).filter((s: any) => s.status === 'completed' || s.status === 'missed').length
          || packageSessionInfo?.realizedSessions
          || 0;
        const perSession = totalSessions > 0 ? packageTotalPaid / totalSessions : 0;
        const consumedValue = refundDeductConsumed ? perSession * realized : 0;
        const baseRefundable = Math.max(0, packageTotalPaid - consumedValue);
        const feeNum = parseBrazilianCurrency(refundFeeValue);
        const feeAmount = refundFeeType === 'percent'
          ? Math.max(0, (baseRefundable * feeNum) / 100)
          : Math.max(0, Math.min(feeNum, baseRefundable));
        const refundAmount = Math.max(0, baseRefundable - feeAmount);

        return (
          <AlertDialog open={showRefundDialog} onOpenChange={setShowRefundDialog}>
            <AlertDialogContent className="max-w-lg max-h-[90vh] flex flex-col p-0 gap-0">
              <AlertDialogHeader className="px-6 pt-6 pb-3 border-b shrink-0">
                <AlertDialogTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-warning" />
                  Excluir pacote e devolver dinheiro
                </AlertDialogTitle>
              </AlertDialogHeader>
              <div className="overflow-y-auto px-6 py-4 flex-1 min-h-0">
                <AlertDialogDescription asChild>
                  <div className="space-y-3 text-sm">
                    <p>
                      Pacote <strong>{packageData?.name}</strong> de <strong>{appointment.client?.name}</strong>.
                      Configure a devolução abaixo. Os agendamentos do pacote serão excluídos
                      e os pagamentos originais removidos do caixa/financeiro.
                    </p>

                    <div className="rounded-lg border bg-muted/30 p-3 space-y-1">
                      <div className="flex justify-between"><span>Valor pago no pacote</span><span className="font-medium">R$ {packageTotalPaid.toFixed(2)}</span></div>
                      <div className="flex justify-between"><span>Aplicações realizadas</span><span className="font-medium">{realized} de {totalSessions}</span></div>
                      <div className="flex justify-between"><span>Valor por aplicação</span><span className="font-medium">R$ {perSession.toFixed(2)}</span></div>
                    </div>

                    <div className="flex items-start gap-2 p-2 rounded border">
                      <input
                        id="refund-deduct"
                        type="checkbox"
                        className="mt-1"
                        checked={refundDeductConsumed}
                        onChange={(e) => setRefundDeductConsumed(e.target.checked)}
                      />
                      <Label htmlFor="refund-deduct" className="text-xs leading-snug">
                        Descontar aplicações já realizadas
                        ({realized} × R$ {perSession.toFixed(2)} = <strong>R$ {(perSession * realized).toFixed(2)}</strong>)
                      </Label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">Tipo de multa</Label>
                        <Select value={refundFeeType} onValueChange={(v) => setRefundFeeType(v as 'percent' | 'fixed')}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="percent">Percentual (%)</SelectItem>
                            <SelectItem value="fixed">Valor fixo (R$)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Valor da multa</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={refundFeeValue}
                          onChange={(e) => setRefundFeeValue(e.target.value)}
                          placeholder="0"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs">Forma de devolução</Label>
                      <Select value={refundMethodId} onValueChange={setRefundMethodId}>
                        <SelectTrigger><SelectValue placeholder="Selecione a forma de pagamento" /></SelectTrigger>
                        <SelectContent>
                          {(activePaymentMethods || [])
                            .filter((pm: any) => !pm.name.toLowerCase().includes('boleto'))
                            .map((pm: any) => (
                            <SelectItem key={pm.id} value={pm.name}>{pm.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-xs">Observação (opcional)</Label>
                      <Input
                        value={refundNote}
                        onChange={(e) => setRefundNote(e.target.value)}
                        placeholder="Motivo da devolução"
                      />
                    </div>

                    <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 space-y-1">
                      <div className="flex justify-between"><span>Base devolvível</span><span className="font-medium">R$ {baseRefundable.toFixed(2)}</span></div>
                      <div className="flex justify-between"><span>Multa</span><span className="font-medium">- R$ {feeAmount.toFixed(2)}</span></div>
                      <div className="flex justify-between text-base pt-1 border-t border-warning/30">
                        <span className="font-semibold">Total a devolver</span>
                        <span className="font-bold text-warning">R$ {refundAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </AlertDialogDescription>
              </div>

              <AlertDialogFooter className="px-6 py-4 border-t shrink-0 bg-background">
                <AlertDialogCancel onClick={() => setShowRefundDialog(false)}>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  disabled={!refundMethodId || deletePackageAppointments.isPending}
                  onClick={() => {
                    if (!appointment.package_appointment?.package_id) return;
                    deletePackageAppointments.mutate(
                      {
                        packageId: appointment.package_appointment.package_id,
                        refund: {
                          amountPaid: packageTotalPaid,
                          consumedValue,
                          feeAmount,
                          refundAmount,
                          refundMethod: refundMethodId,
                          note: refundNote,
                        },
                      },
                      {
                        onSuccess: () => {
                          setShowRefundDialog(false);
                          onOpenChange(false);
                        },
                      },
                    );
                  }}
                >
                  Excluir pacote e devolver R$ {refundAmount.toFixed(2)}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        );
      })()}


      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Pagamento Parcial
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>
                Você está registrando um pagamento parcial. Após confirmar, ficará um valor em aberto de:
              </p>
              <p className="text-2xl font-bold text-warning text-center py-2">
                R$ {newRemainingAmount.toFixed(2)}
              </p>
              <p>
                Deseja continuar com o registro do pagamento parcial?
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={submitPayment}>
              Confirmar Pagamento Parcial
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <WhatsappPreviewDialog
        open={whatsappPreviewOpen}
        onOpenChange={setWhatsappPreviewOpen}
        phone={whatsappPreviewPhone}
        initialMessage={whatsappPreviewMessage}
        title={whatsappPreviewTitle}
        description={whatsappPreviewDescription}
        onMessageChange={setWhatsappPreviewMessage}
        onSent={() => toast.success('WhatsApp aberto. Confirme o envio da mensagem.')}
      />
    </>
  );
}
