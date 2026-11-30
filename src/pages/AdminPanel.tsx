import { ShieldCheck, Users, CreditCard } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShareAppLinkCard } from '@/components/admin/ShareAppLinkCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ManageProfessionalsDialog } from '@/components/services/ManageProfessionalsDialog';
import { useProfessionals } from '@/hooks/useProfessionals';
import { AssinaturaSection } from '@/components/admin/AssinaturaSection';
import { AsaasPlansPanel } from '@/components/admin/AsaasPlansPanel';
import { UnpaidPurgeQueuePanel } from '@/components/admin/UnpaidPurgeQueuePanel';

// Registros de acesso foram removidos do aplicativo a pedido da proprietária (não sobrecarregar o banco).
export default function AdminPanel() {
  const { hasRole, loading } = useAuth();
  const { professionals } = useProfessionals();

  if (loading) return null;
  if (!hasRole('admin')) return <Navigate to="/" replace />;

  return (
    <AppLayout title="Painel do Administrador" subtitle="Gestão restrita">
      <div className="space-y-4 page-enter">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-semibold tracking-wide">Painel do Administrador</h1>
        </div>

        <ShareAppLinkCard />

        <Tabs defaultValue="professionals" className="w-full">
          <TabsList className="h-8 bg-muted/50 p-1 gap-1 flex-wrap">
            <TabsTrigger value="professionals" className="text-xs border border-transparent data-[state=active]:bg-primary/15 data-[state=active]:text-primary data-[state=active]:border-primary/40">Profissionais</TabsTrigger>
            <TabsTrigger value="assinatura" className="text-xs border border-transparent data-[state=active]:bg-amber-500/15 data-[state=active]:text-amber-700 data-[state=active]:border-amber-500/40 gap-1"><CreditCard className="h-3 w-3" />Assinatura</TabsTrigger>
            {hasRole('super_admin') && <TabsTrigger value="asaas-planos" className="text-xs border border-transparent data-[state=active]:bg-primary/15 data-[state=active]:text-primary data-[state=active]:border-primary/40">Planos no Asaas</TabsTrigger>}
          </TabsList>

          <TabsContent value="professionals" className="mt-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="h-5 w-5" /> Profissionais e Usuários
                </CardTitle>
                <CardDescription className="text-xs">
                  Cadastro único: nome, CPF, data de nascimento, e-mail e senha de acesso, WhatsApp,
                  função no sistema, cor na agenda, especialidades, comissão, status e permissões
                  (financeiro, clientes, agenda, produtos, relatórios, sistema). Apenas administradores têm acesso.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-muted/50 mb-4">
                  <div>
                    <p className="text-3xl font-bold tracking-tight">{professionals.length}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Total cadastrados</p>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {professionals.filter(p => p.is_active).length} ativos
                  </Badge>
                </div>
                <ManageProfessionalsDialog>
                  <button className="w-full py-2.5 px-4 rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover transition-all duration-300 text-sm font-medium tracking-wide">
                    Adicionar / Gerenciar Profissionais
                  </button>
                </ManageProfessionalsDialog>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assinatura" className="mt-4">
            <AssinaturaSection />
          </TabsContent>

          {hasRole('super_admin') && (
            <TabsContent value="asaas-planos" className="mt-4 space-y-4">
              <UnpaidPurgeQueuePanel />
              <AsaasPlansPanel />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </AppLayout>
  );
}
