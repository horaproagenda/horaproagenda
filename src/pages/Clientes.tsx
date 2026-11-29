import { useState, useMemo, useEffect } from 'react';
import { useLogAccessOnMount } from '@/hooks/useLogAccess';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useListPosition } from '@/hooks/useListPosition';
import { ResumePositionBanner } from '@/components/shared/ResumePositionBanner';
import { HelpTip } from '@/components/shared/HelpTip';
import { Search, Users, Loader2, UserCheck, UserX, Upload, Download, Plus, LayoutGrid, List, ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight, UserPlus, Link2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ClientCard } from '@/components/clients/ClientCard';
import { BulkDeleteBar } from '@/components/BulkDeleteBar';
import { BulkItemCheckbox, BulkSelectToggle } from '@/components/BulkSelectControls';
import { useBulkSelection } from '@/hooks/useBulkSelection';
import { NewClientDialog } from '@/components/clients/NewClientDialog';
import { GenerateRegistrationLinkDialog } from '@/components/clients/GenerateRegistrationLinkDialog';
import { BulkImportClientsDialog } from '@/components/clients/BulkImportClientsDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useClients } from '@/hooks/useClients';
import { useProfessionals } from '@/hooks/useProfessionals';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { AdvancedFilters, type FilterGroup } from '@/components/shared/AdvancedFilters';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type SortField = 'name' | 'created_at' | 'status';
type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

function NewClientButtonGroup({ onRefetch }: { onRefetch: () => void }) {
  const [manualOpen, setManualOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" className="h-9 gap-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" />
            <span>Novo Cliente</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={() => setManualOpen(true)} className="text-xs">
            <UserPlus className="h-3.5 w-3.5 mr-2" />
            Cadastrar manualmente
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setLinkOpen(true)} className="text-xs">
            <Link2 className="h-3.5 w-3.5 mr-2" />
            Enviar link para o cliente
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <NewClientDialog open={manualOpen} onOpenChange={setManualOpen} onClientCreated={onRefetch} />
      <GenerateRegistrationLinkDialog open={linkOpen} onOpenChange={setLinkOpen} />
    </>
  );
}


const Clientes = () => {
  useLogAccessOnMount({ module: 'clientes', action: 'view', fieldsViewed: ['name', 'phone', 'email', 'cpf', 'birthdate', 'address', 'tags', 'last_appointment'] });
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [viewMode, setViewMode] = useLocalStorage<'grid' | 'list'>('clientes:viewMode', 'grid');
  const [selectedFilters, setSelectedFilters] = useLocalStorage<Record<string, string[]>>('clientes:filters', {
    status: ['all'],
    professional: ['all'],
  });
  const [sortField, setSortField] = useLocalStorage<SortField>('clientes:sortField', 'name');
  const [sortDirection, setSortDirection] = useLocalStorage<SortDirection>('clientes:sortDirection', 'asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useLocalStorage<number>('clientes:itemsPerPage', 25);
  
  const { clients, isLoading, refetch } = useClients();
  const { professionals } = useProfessionals();
  const { hasRole } = useAuth();
  const navigate = useNavigate();
  
  const isAdmin = hasRole('admin');
  const isReceptionist = hasRole('receptionist');

  // Resume position system
  const { savedState, savePosition, restore, dismiss } = useListPosition({ key: 'clientes' });

  // Restaura page/search/letter automaticamente quando o banner é aceito,
  // mas mantém o banner visível enquanto o usuário não decide.
  const handleResume = () => {
    if (savedState?.page) setCurrentPage(savedState.page);
    if (savedState?.search) setSearchTerm(savedState.search);
    // Se o usuário estava visualizando um cliente específico, volta direto
    // para o perfil dele em vez de apenas restaurar a rolagem da listagem.
    const targetId = savedState?.lastItemId;
    restore();
    if (targetId) {
      navigate(`/clientes/${targetId}`);
    }
  };

  // Salva mudanças relevantes
  useEffect(() => {
    savePosition({ page: currentPage, search: searchTerm });
  }, [currentPage, searchTerm, savePosition]);

  // Invalida "Continuar em [cliente]" se o registro foi apagado/desativado,
  // evitando banner com link morto.
  useEffect(() => {
    if (!savedState?.lastItemId || isLoading) return;
    const stillExists = clients.some((c) => c.id === savedState.lastItemId);
    if (!stillExists) {
      // limpa do storage e do estado em memória para sumir o banner com link morto
      dismiss();
    }
  }, [clients, isLoading, savedState?.lastItemId, dismiss]);

  const activeClients = clients.filter(c => c.is_active);
  const inactiveClients = clients.filter(c => !c.is_active);

  // Build filter groups - all filters together
  const filterGroups: FilterGroup[] = useMemo(() => {
    const groups: FilterGroup[] = [
      {
        id: 'status',
        label: 'Status',
        options: [
          { value: 'active', label: 'Ativos' },
          { value: 'inactive', label: 'Inativos' },
        ],
        multiSelect: false,
      },
      {
        id: 'hasProfessional',
        label: 'Profissional Vinculado',
        options: [
          { value: 'with', label: 'Com profissional' },
          { value: 'without', label: 'Sem profissional' },
        ],
        multiSelect: false,
      },
    ];

    if (isAdmin || isReceptionist) {
      groups.push({
        id: 'professional',
        label: 'Profissional Específico',
        options: professionals.filter(p => p.is_active).map(pro => ({
          value: pro.id,
          label: pro.name,
        })),
        multiSelect: true,
      });
    }

    return groups;
  }, [professionals, isAdmin, isReceptionist]);

  const handleFilterChange = (groupId: string, values: string[]) => {
    setSelectedFilters(prev => ({ ...prev, [groupId]: values }));
    setCurrentPage(1); // Reset to first page on filter change
  };

  const handleClearFilters = () => {
    setSelectedFilters({
      status: ['all'],
      professional: ['all'],
      hasProfessional: ['all'],
    });
    setCurrentPage(1);
  };

  const hasActiveFilters = useMemo(() => {
    return Object.values(selectedFilters).some(values => 
      values.length > 0 && !values.includes('all')
    );
  }, [selectedFilters]);

  const filteredAndSortedClients = useMemo(() => {
    // First, filter
    const filtered = clients.filter(client => {
      const matchesSearch = 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (client.email && client.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        client.phone.includes(searchTerm) ||
        (client.cpf && client.cpf.includes(searchTerm));
      
      // Status filter
      const statusFilter = selectedFilters.status || ['all'];
      const matchesStatus = 
        statusFilter.includes('all') ||
        (statusFilter.includes('active') && client.is_active) ||
        (statusFilter.includes('inactive') && !client.is_active);

      // Has professional filter
      const hasProfessionalFilter = selectedFilters.hasProfessional || ['all'];
      const matchesHasProfessional = 
        hasProfessionalFilter.includes('all') ||
        (hasProfessionalFilter.includes('with') && client.assigned_professional_id) ||
        (hasProfessionalFilter.includes('without') && !client.assigned_professional_id);

      // Specific professional filter
      const professionalFilter = selectedFilters.professional || ['all'];
      const matchesProfessional = 
        professionalFilter.includes('all') ||
        professionalFilter.includes(client.assigned_professional_id || '');

      return matchesSearch && matchesStatus && matchesHasProfessional && matchesProfessional;
    });

    // Then, sort
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name, 'pt-BR');
          break;
        case 'created_at':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
        case 'status':
          comparison = (a.is_active === b.is_active) ? 0 : a.is_active ? -1 : 1;
          break;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [clients, searchTerm, selectedFilters, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedClients.length / itemsPerPage);
  const paginatedClients = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedClients.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedClients, currentPage, itemsPerPage]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />;
    return sortDirection === 'asc' 
      ? <ArrowUp className="h-3 w-3 ml-1" /> 
      : <ArrowDown className="h-3 w-3 ml-1" />;
  };

  const buildExportRows = () =>
    filteredAndSortedClients.map(client => [
      client.name || '',
      client.phone || '',
      client.email || '',
      client.cpf || '',
      client.birthdate ? format(new Date(`${client.birthdate}T12:00:00`), 'dd/MM/yyyy') : '',
      (client as unknown as { last_visit_at?: string | null }).last_visit_at
        ? format(new Date((client as unknown as { last_visit_at?: string | null }).last_visit_at as string), 'dd/MM/yyyy')
        : '-',
      client.is_active ? 'Ativo' : 'Inativo',
      client.created_at ? format(new Date(client.created_at), 'dd/MM/yyyy') : '',
    ]);

  const exportHeaders = ['Nome', 'Telefone', 'Email', 'CPF', 'Data de Nascimento', 'Última Visita', 'Status', 'Data de Cadastro'];

  const handleExport = async () => {
    const { exportToCSV } = await import('@/lib/exportUtils');
    exportToCSV({
      filename: 'clientes',
      headers: exportHeaders,
      rows: buildExportRows(),
      successMessage: 'Clientes exportados em CSV!',
    });
  };

  const handleExportPdf = async () => {
    const { exportTableToPdf } = await import('@/lib/pdfExport');
    exportTableToPdf({
      filename: 'clientes',
      title: 'Lista de Clientes',
      subtitle: `Total: ${filteredAndSortedClients.length} cliente(s)`,
      orientation: 'landscape',
      headers: exportHeaders,
      rows: buildExportRows(),
      columnWidths: { 0: 50, 1: 35, 2: 55, 3: 30, 4: 28, 5: 28, 6: 20, 7: 28 },
      columnAlign: { 4: 'center', 5: 'center', 6: 'center', 7: 'center' },
    });
  };


  const getProfessionalName = (professionalId: string | null) => {
    if (!professionalId) return '-';
    const professional = professionals.find(p => p.id === professionalId);
    return professional?.name || '-';
  };

  // Reset to page 1 when search changes
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const [selecting, setSelecting] = useState(false);
  const selection = useBulkSelection(filteredAndSortedClients.map(c => c.id));
  const canBulkDelete = hasRole('admin');
  const selectedClientItems = filteredAndSortedClients.filter(c => selection.isSelected(c.id)).map(c => ({ id: c.id, name: c.name }));

  return (
    <AppLayout 
      title="Clientes" 
      subtitle="Gerencie sua base de clientes"
    >
      <div className="space-y-4 animate-fade-in">
        {/* Resume position banner */}
        <ResumePositionBanner
          state={savedState}
          onResume={handleResume}
          onDismiss={dismiss}
        />

        <HelpTip storageKey="clientes-cadastro" title="Dica: 3 formas de cadastrar seus clientes">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 font-medium text-foreground"><UserPlus className="h-3.5 w-3.5 text-primary" />Cadastro manual</p>
              <p>Você mesmo preenche os dados. Ideal no balcão ou por telefone, quando precisa só de nome e celular na hora.</p>
            </div>
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 font-medium text-foreground"><Link2 className="h-3.5 w-3.5 text-primary" />Cadastro via link <Badge variant="secondary" className="text-[9px] px-1 py-0">Recomendado</Badge></p>
              <p>Envie o link pelo WhatsApp e o próprio cliente preenche tudo no celular (CPF, endereço, nascimento). Nessa opção, o cliente também preenche e assina, com validação jurídica, os documentos que você escolher.</p>
            </div>
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 font-medium text-foreground"><Upload className="h-3.5 w-3.5 text-primary" />Importar em massa</p>
              <p>Cadastre todos os clientes de uma vez com uma planilha, pelo botão de envio ao lado dos filtros. O suporte também pode fazer isso por você, de graça.</p>
            </div>
          </div>
        </HelpTip>

        {/* Search - Full width on top */}
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar por nome, email, telefone ou CPF..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>

        {/* Actions Row - Filters, Import/Export on left, View Toggle and New Client on right */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {/* All Filters Together */}
            <AdvancedFilters
              groups={filterGroups}
              selectedFilters={selectedFilters}
              onFilterChange={handleFilterChange}
              onClearAll={handleClearFilters}
            />

            {/* Import (icon-only) */}
            <BulkImportClientsDialog onImported={refetch}>
              <Button variant="outline" size="icon" className="h-9 w-9" title="Importar clientes">
                <Upload className="h-3.5 w-3.5" />
              </Button>
            </BulkImportClientsDialog>

            {/* Export (CSV / PDF) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="h-9 w-9" title="Exportar clientes">
                  <Download className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={handleExport}>Exportar CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportPdf}>Exportar PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>


          </div>

          <div className="flex items-center gap-2">
            {/* View Toggle */}
            <div className="flex items-center border border-border rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-8 px-2 rounded-r-none"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-8 px-2 rounded-l-none"
                onClick={() => setViewMode('list')}
              >
                <List className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* New Client Button - dropdown: manual ou link */}
            <NewClientButtonGroup onRefetch={refetch} />

          </div>
        </div>

        {/* Compact Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card/50 px-3 py-2 transition-all duration-200 hover:shadow-sm">
            <div className="rounded-md bg-primary/10 p-1.5">
              <Users className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold leading-none">{clients.length}</p>
              <p className="text-[10px] text-muted-foreground truncate">Total</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card/50 px-3 py-2 transition-all duration-200 hover:shadow-sm">
            <div className="rounded-md bg-success/10 p-1.5">
              <UserCheck className="h-3.5 w-3.5 text-success" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold leading-none">{activeClients.length}</p>
              <p className="text-[10px] text-muted-foreground truncate">Ativos</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card/50 px-3 py-2 transition-all duration-200 hover:shadow-sm">
            <div className="rounded-md bg-destructive/10 p-1.5">
              <UserX className="h-3.5 w-3.5 text-destructive" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold leading-none">{inactiveClients.length}</p>
              <p className="text-[10px] text-muted-foreground truncate">Inativos</p>
            </div>
          </div>
        </div>

        {/* Clients View */}
        {canBulkDelete && <div className="mb-3 flex justify-end">
          <BulkSelectToggle active={selecting} onActiveChange={v => { setSelecting(v); if (!v) selection.clear(); }} allSelected={selection.allSelected} onToggleAll={selection.toggleAll} total={filteredAndSortedClients.length} />
        </div>}
        {selecting && <BulkDeleteBar entity="client" noun="clientes" items={selectedClientItems} onClear={selection.clear}
          removed={['Cadastro, agendamentos, pacotes, vendas, pagamentos, fichas, fotos e documentos de cada cliente']}
          preserved={['Dados de outros clientes e cadastros compartilhados']} />}
        <div>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : filteredAndSortedClients.length > 0 ? (
            <>
              {viewMode === 'grid' ? (
                /* Grid View */
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {paginatedClients.map((client, index) => (
                    <div
                      key={client.id}
                      style={{ animationDelay: `${index * 30}ms` }}
                      className="animate-scale-in"
                      onClickCapture={() =>
                        savePosition({
                          lastItemId: client.id,
                          lastItemLabel: client.name,
                          letter: client.name?.charAt(0).toUpperCase(),
                        })
                      }
                    >
                      <div className="relative">
                        {selecting && <div className="absolute right-1 top-1 z-10 rounded-md bg-background/90"><BulkItemCheckbox checked={selection.isSelected(client.id)} onToggle={() => selection.toggle(client.id)} label={client.name} /></div>}
                        <ClientCard client={client} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Table/List View */
                <div className="rounded-lg border border-border bg-card overflow-hidden animate-fade-in">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        {selecting && <TableHead className="w-12" />}
                        <TableHead 
                          className="text-xs font-medium cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleSort('name')}
                        >
                          <span className="flex items-center">
                            Nome
                            <SortIcon field="name" />
                          </span>
                        </TableHead>
                        <TableHead className="text-xs font-medium">Telefone</TableHead>
                        <TableHead className="text-xs font-medium hidden sm:table-cell">Email</TableHead>
                        <TableHead className="text-xs font-medium hidden md:table-cell">Profissional</TableHead>
                        <TableHead 
                          className="text-xs font-medium cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleSort('status')}
                        >
                          <span className="flex items-center">
                            Status
                            <SortIcon field="status" />
                          </span>
                        </TableHead>
                        <TableHead 
                          className="text-xs font-medium hidden lg:table-cell cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleSort('created_at')}
                        >
                          <span className="flex items-center">
                            Desde
                            <SortIcon field="created_at" />
                          </span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedClients.map((client, index) => (
                        <TableRow 
                          key={client.id}
                          className="cursor-pointer transition-colors hover:bg-muted/50"
                          onClick={() => {
                            savePosition({
                              lastItemId: client.id,
                              lastItemLabel: client.name,
                              letter: client.name?.charAt(0).toUpperCase(),
                            });
                            navigate(`/clientes/${client.id}`);
                          }}
                          style={{ animationDelay: `${index * 20}ms` }}
                        >
                          {selecting && <TableCell className="py-0"><BulkItemCheckbox checked={selection.isSelected(client.id)} onToggle={() => selection.toggle(client.id)} label={client.name} /></TableCell>}
                          <TableCell className="text-sm font-medium py-2">
                            {client.name}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground py-2">
                            {client.phone}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground py-2 hidden sm:table-cell">
                            {client.email || '-'}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground py-2 hidden md:table-cell">
                            {getProfessionalName(client.assigned_professional_id)}
                          </TableCell>
                          <TableCell className="py-2">
                            <Badge 
                              variant={client.is_active ? "default" : "secondary"}
                              className="text-[9px] px-1.5 py-0 h-4"
                            >
                              {client.is_active ? 'Ativo' : 'Inativo'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground py-2 hidden lg:table-cell">
                            {format(new Date(client.created_at), "dd/MM/yy", { locale: ptBR })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 gap-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="hidden sm:inline">Exibindo</span>
                  <Select
                    value={String(itemsPerPage)}
                    onValueChange={(value) => {
                      setItemsPerPage(Number(value));
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="h-7 w-16 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ITEMS_PER_PAGE_OPTIONS.map(option => (
                        <SelectItem key={option} value={String(option)} className="text-xs">
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span>de {filteredAndSortedClients.length}</span>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 w-7 p-0"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </Button>
                  
                  <div className="flex items-center gap-1 px-2">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum: number;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "ghost"}
                          size="sm"
                          className="h-7 w-7 p-0 text-xs"
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 w-7 p-0"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-muted/20 p-8 text-center">
              <Users className="mx-auto h-8 w-8 text-muted-foreground/40" />
              <p className="mt-2 text-sm text-muted-foreground">
                {searchTerm || hasActiveFilters
                  ? 'Nenhum cliente encontrado' 
                  : 'Nenhum cliente cadastrado'}
              </p>
              <NewClientDialog onClientCreated={refetch}>
                <Button className="mt-3" variant="secondary" size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Cadastrar Cliente
                </Button>
              </NewClientDialog>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Clientes;
