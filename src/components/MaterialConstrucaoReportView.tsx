import React, { useMemo, useState, useEffect } from 'react';
import {
  TrendingUp,
  DollarSign,
  Users,
  MessageCircle,
  Video,
  MousePointerClick,
  FileSpreadsheet,
  Printer,
  Share2,
  Check,
  Download,
  Eye,
  Layers,
  Maximize2,
  Minimize2,
  ThumbsUp,
  Target,
  Calendar,
  SlidersHorizontal,
  MapPin,
  FileText,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  BookOpen,
  Sparkles,
  ArrowUp
} from 'lucide-react';
import { CampaignRow, CapaData, ObjectiveType, ReportMeta } from '../types';
import { OBJ_LABELS, OBJ_OPTIONS } from '../lib/metaAdsParser';
import { exportInteractiveWebReport } from '../lib/interactiveHtmlExport';
import { EditableNumber, EditableText } from './EditableField';
import { BRAND_LOGO_DATA_URI } from '../lib/brandLogo';
import { filterActiveCampaigns, hasFilledText } from '../lib/columnsGuide';
import {
  computeCampaignDetailMetrics,
  computeGeneralSummary,
  MC_BOX_LEGEND_MAP,
  McBoxKey
} from '../lib/materialConstrucaoBoxes';

interface MaterialConstrucaoReportViewProps {
  meta: ReportMeta;
  campaigns: CampaignRow[];
  capa: CapaData;
  onExportExcel: () => void;
  isExportingExcel: boolean;
  isPresentationMode?: boolean;
  isClientLocked?: boolean;
  onTogglePresentationMode?: () => void;
  onCreateClientLink?: () => Promise<string>;
  onUpdateMeta?: (patch: Partial<ReportMeta>) => void;
  onUpdateCampaign?: (campaignId: string, patch: Partial<CampaignRow>) => void;
}

interface KpiBoxConfig {
  id: string;
  key: McBoxKey;
  label: string;
  value: React.ReactNode;
  subtext: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  iconColorClass: string;
  iconBgHoverClass: string;
  labelColorClass: string;
  valueColorClass: string;
  borderHoverClass: string;
  isTextValue?: boolean;
}

export const MaterialConstrucaoReportView: React.FC<MaterialConstrucaoReportViewProps> = ({
  meta,
  campaigns,
  capa,
  onExportExcel,
  isExportingExcel,
  isPresentationMode = false,
  isClientLocked = false,
  onTogglePresentationMode,
  onCreateClientLink,
  onUpdateMeta,
  onUpdateCampaign,
}) => {
  const isReadOnly = isPresentationMode || isClientLocked;
  const activeCampaigns = useMemo(() => filterActiveCampaigns(campaigns), [campaigns]);

  // 'geral' for the first general screen, or campaign id for each impulsionamento tab
  const [activeTabId, setActiveTabId] = useState<string>('geral');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [generatedLinkUrl, setGeneratedLinkUrl] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [openTooltipId, setOpenTooltipId] = useState<string | null>(null);
  const [focusedLegendKey, setFocusedLegendKey] = useState<McBoxKey | null>(null);

  // Reset to 'geral' if the active campaign tab no longer exists
  useEffect(() => {
    if (activeTabId !== 'geral' && !activeCampaigns.some((c) => c.id === activeTabId)) {
      setActiveTabId('geral');
    }
  }, [activeCampaigns, activeTabId]);

  const fmtBRL = (v: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0);

  const fmtNum = (v: number) =>
    new Intl.NumberFormat('pt-BR').format(v || 0);

  const generalSummary = useMemo(() => computeGeneralSummary(activeCampaigns), [activeCampaigns]);

  const handleCopyLink = async () => {
    if (!onCreateClientLink || isGeneratingLink) return;
    setIsGeneratingLink(true);
    setLinkError(null);
    try {
      const shareUrl = await onCreateClientLink();
      setGeneratedLinkUrl(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 4000);
    } catch (err: any) {
      setLinkError(err?.message || 'Erro ao gerar o link exclusivo.');
    } finally {
      setIsGeneratingLink(false);
    }
  };

  const handleExportHtml = () => {
    exportInteractiveWebReport(meta, activeCampaigns, capa);
  };

  const handleSelectTab = (tabId: string) => {
    setOpenTooltipId(null);
    setFocusedLegendKey(null);
    setActiveTabId(tabId);
  };

  const handleFocusLegend = (key: McBoxKey) => {
    setFocusedLegendKey(key);
    requestAnimationFrame(() => {
      const el = document.getElementById(`mc-legenda-${key}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  };

  const handleBackToBoxes = () => {
    const el = document.getElementById('mc-quadrinhos-topo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Ordered list of all tabs for prev/next navigation
  const tabSequence = useMemo(
    () => [
      { id: 'geral', label: 'Visão Geral', fullTitle: 'Visão Geral Consolidada' },
      ...activeCampaigns.map((c, idx) => ({
        id: c.id,
        label: `${idx + 1}º Impulsionamento`,
        fullTitle: c.displayName || c.name || `${idx + 1}º Impulsionamento`,
      })),
    ],
    [activeCampaigns]
  );

  const currentTabIndex = Math.max(
    0,
    tabSequence.findIndex((t) => t.id === activeTabId)
  );
  const prevTab = currentTabIndex > 0 ? tabSequence[currentTabIndex - 1] : null;
  const nextTab = currentTabIndex < tabSequence.length - 1 ? tabSequence[currentTabIndex + 1] : null;

  const selectedCampaignIndex =
    activeTabId === 'geral'
      ? -1
      : activeCampaigns.findIndex((c) => c.id === activeTabId);
  const selectedCampaign =
    selectedCampaignIndex >= 0 ? activeCampaigns[selectedCampaignIndex] : null;

  // Build ONLY filled KPI boxes for Visão Geral
  const generalKpiBoxes: KpiBoxConfig[] = useMemo(() => {
    const boxes: KpiBoxConfig[] = [];
    const s = generalSummary;

    if (s.totalSpent > 0 || s.totalBudget > 0) {
      boxes.push({
        id: 'general-spent',
        key: 'spent',
        label: 'Valor Investido',
        value: fmtBRL(s.totalSpent),
        subtext:
          s.totalBudget > 0 ? (
            <span>
              Orçamento: <strong className="text-neutral-300 font-mono">{fmtBRL(s.totalBudget)}</strong>
            </span>
          ) : (
            'Total faturado no período'
          ),
        icon: DollarSign,
        iconColorClass: 'text-amber-400',
        iconBgHoverClass: 'hover:bg-amber-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-amber-500/40',
      });
    }

    if (s.totalReach > 0) {
      boxes.push({
        id: 'general-reach',
        key: 'reach',
        label: 'Alcance Total',
        value: fmtNum(s.totalReach),
        subtext: 'Contas únicas atingidas',
        icon: Users,
        iconColorClass: 'text-blue-400',
        iconBgHoverClass: 'hover:bg-blue-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-blue-500/40',
      });
    }

    if (s.totalImpr > 0) {
      boxes.push({
        id: 'general-impressions',
        key: 'impr',
        label: 'Impressões Totais',
        value: fmtNum(s.totalImpr),
        subtext: s.avgFrequency ? (
          <span>
            Frequência média: <strong className="text-neutral-300 font-mono">{s.avgFrequency}</strong>
          </span>
        ) : (
          'Total de exibições na tela'
        ),
        icon: Eye,
        iconColorClass: 'text-purple-400',
        iconBgHoverClass: 'hover:bg-purple-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-purple-300',
        borderHoverClass: 'hover:border-purple-500/40',
      });
    }

    if (s.totalConv > 0) {
      boxes.push({
        id: 'general-whatsapp',
        key: 'whatsapp',
        label: 'Conversas WhatsApp',
        value: `${fmtNum(s.totalConv)} conv.`,
        subtext:
          s.avgCostPerConv > 0 ? (
            <span>
              Custo por conversa:{' '}
              <strong className="text-emerald-300 font-mono">{fmtBRL(s.avgCostPerConv)}</strong>
            </span>
          ) : (
            'Conversas iniciadas no período'
          ),
        icon: MessageCircle,
        iconColorClass: 'text-emerald-400',
        iconBgHoverClass: 'hover:bg-emerald-500/15',
        labelColorClass: 'text-emerald-400',
        valueColorClass: 'text-emerald-400',
        borderHoverClass: 'hover:border-emerald-500/40',
      });
    }

    if (s.totalViews > 0) {
      boxes.push({
        id: 'general-thruplay',
        key: 'thruplay',
        label: 'Visualizações Vídeo (ThruPlay)',
        value: fmtNum(s.totalViews),
        subtext:
          s.avgCostPerView > 0 ? (
            <span>
              Custo por view:{' '}
              <strong className="text-purple-300 font-mono">{fmtBRL(s.avgCostPerView)}</strong>
            </span>
          ) : (
            'Vídeos assistidos com retenção'
          ),
        icon: Video,
        iconColorClass: 'text-purple-400',
        iconBgHoverClass: 'hover:bg-purple-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-purple-500/40',
      });
    }

    if (s.totalLinks > 0) {
      boxes.push({
        id: 'general-links',
        key: 'links',
        label: 'Cliques no Link',
        value: fmtNum(s.totalLinks),
        subtext: s.avgCTR ? (
          <span>
            CTR Médio: <strong className="text-amber-300 font-mono">{s.avgCTR}%</strong>
          </span>
        ) : (
          'Acessos externos gerados'
        ),
        icon: MousePointerClick,
        iconColorClass: 'text-amber-400',
        iconBgHoverClass: 'hover:bg-amber-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-amber-500/40',
      });
    }

    if (s.avgCPM > 0) {
      boxes.push({
        id: 'general-cpm',
        key: 'cpm',
        label: 'Custo por 1.000 Contas',
        value: fmtBRL(s.avgCPM),
        subtext: 'Eficiência geral de entrega',
        icon: TrendingUp,
        iconColorClass: 'text-neutral-300',
        iconBgHoverClass: 'hover:bg-neutral-700/60',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-neutral-700',
      });
    }

    if (s.activeCount > 0) {
      boxes.push({
        id: 'general-actions',
        key: 'actions',
        label: 'Ações Veiculadas',
        value: String(s.activeCount),
        subtext: 'Campanhas ativas no mês',
        icon: Layers,
        iconColorClass: 'text-neutral-300',
        iconBgHoverClass: 'hover:bg-neutral-700/60',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-neutral-700',
      });
    }

    return boxes;
  }, [generalSummary]);

  // Build ONLY filled KPI + Info boxes for an individual impulsionamento
  const buildCampaignBoxes = (c: CampaignRow): { boxes: KpiBoxConfig[]; hasObservacao: boolean } => {
    const d = computeCampaignDetailMetrics(c);
    const boxes: KpiBoxConfig[] = [];

    if (d.spent > 0 || d.budget > 0) {
      boxes.push({
        id: `${c.id}-spent`,
        key: 'spent',
        label: 'Valor Investido',
        value: (
          <EditableNumber
            value={c.spent}
            onChange={(v) => onUpdateCampaign?.(c.id, { spent: v })}
            format="brl"
            isReadOnly={isReadOnly || !onUpdateCampaign}
            dashWhenZero={false}
            className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-white w-full"
            title="Editar Valor Investido"
          />
        ),
        subtext:
          d.budget > 0 ? (
            <span className="inline-flex items-center gap-1 flex-wrap">
              <span>Orçamento:</span>
              <EditableNumber
                value={c.budget}
                onChange={(v) => onUpdateCampaign?.(c.id, { budget: v })}
                format="brl"
                isReadOnly={isReadOnly || !onUpdateCampaign}
                dashWhenZero={false}
                className="text-[11px] font-bold font-mono text-neutral-300 w-24"
                title="Editar Orçamento"
              />
            </span>
          ) : (
            'Total faturado nesta ação'
          ),
        icon: DollarSign,
        iconColorClass: 'text-amber-400',
        iconBgHoverClass: 'hover:bg-amber-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-amber-500/40',
      });
    }

    if (d.reach > 0) {
      boxes.push({
        id: `${c.id}-reach`,
        key: 'reach',
        label: 'Alcance',
        value: (
          <EditableNumber
            value={c.reach}
            onChange={(v) => onUpdateCampaign?.(c.id, { reach: v })}
            format="int"
            isReadOnly={isReadOnly || !onUpdateCampaign}
            dashWhenZero={false}
            className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-white w-full"
            title="Editar Alcance"
          />
        ),
        subtext: 'Contas únicas atingidas',
        icon: Users,
        iconColorClass: 'text-blue-400',
        iconBgHoverClass: 'hover:bg-blue-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-blue-500/40',
      });
    }

    if (d.impr > 0) {
      boxes.push({
        id: `${c.id}-impr`,
        key: 'impr',
        label: 'Impressões',
        value: (
          <EditableNumber
            value={d.impr}
            onChange={(v) => onUpdateCampaign?.(c.id, { impr: v })}
            format="int"
            isReadOnly={isReadOnly || !onUpdateCampaign}
            dashWhenZero={false}
            className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-purple-300 w-full"
            title="Editar Impressões"
          />
        ),
        subtext: d.freq ? (
          <span>
            Frequência média: <strong className="text-neutral-300 font-mono">{d.freq}</strong>
          </span>
        ) : (
          'Exibições totais na tela'
        ),
        icon: Eye,
        iconColorClass: 'text-purple-400',
        iconBgHoverClass: 'hover:bg-purple-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-purple-300',
        borderHoverClass: 'hover:border-purple-500/40',
      });
    }

    if (d.conv > 0) {
      boxes.push({
        id: `${c.id}-whatsapp`,
        key: 'whatsapp',
        label: 'Conversas WhatsApp',
        value:
          isReadOnly || !onUpdateCampaign ? (
            <span>{`${fmtNum(d.conv)} conv.`}</span>
          ) : (
            <div className="inline-flex items-baseline gap-1.5 w-full">
              <EditableNumber
                value={c.conv}
                onChange={(v) => onUpdateCampaign(c.id, { conv: v })}
                format="int"
                dashWhenZero={false}
                className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-emerald-400 w-24"
                title="Editar Conversas WhatsApp"
              />
              <span className="text-lg font-black text-emerald-400">conv.</span>
            </div>
          ),
        subtext:
          d.cConv > 0 ? (
            <span>
              Custo por conversa:{' '}
              <strong className="text-emerald-300 font-mono">{fmtBRL(d.cConv)}</strong>
            </span>
          ) : (
            'Conversas iniciadas'
          ),
        icon: MessageCircle,
        iconColorClass: 'text-emerald-400',
        iconBgHoverClass: 'hover:bg-emerald-500/15',
        labelColorClass: 'text-emerald-400',
        valueColorClass: 'text-emerald-400',
        borderHoverClass: 'hover:border-emerald-500/40',
      });
    }

    if (d.views > 0) {
      boxes.push({
        id: `${c.id}-thruplay`,
        key: 'thruplay',
        label: 'Visualizações Vídeo (ThruPlay)',
        value: (
          <EditableNumber
            value={c.views}
            onChange={(v) => onUpdateCampaign?.(c.id, { views: v })}
            format="int"
            isReadOnly={isReadOnly || !onUpdateCampaign}
            dashWhenZero={false}
            className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-white w-full"
            title="Editar Visualizações ThruPlay"
          />
        ),
        subtext:
          d.cThru > 0 ? (
            <span>
              Custo por view:{' '}
              <strong className="text-purple-300 font-mono">{fmtBRL(d.cThru)}</strong>
            </span>
          ) : (
            'Vídeos assistidos com retenção'
          ),
        icon: Video,
        iconColorClass: 'text-purple-400',
        iconBgHoverClass: 'hover:bg-purple-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-purple-500/40',
      });
    }

    if (d.links > 0) {
      boxes.push({
        id: `${c.id}-links`,
        key: 'links',
        label: 'Cliques no Link',
        value: (
          <EditableNumber
            value={c.links}
            onChange={(v) => onUpdateCampaign?.(c.id, { links: v })}
            format="int"
            isReadOnly={isReadOnly || !onUpdateCampaign}
            dashWhenZero={false}
            className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-white w-full"
            title="Editar Cliques no Link"
          />
        ),
        subtext:
          d.cpc > 0 || d.ctr ? (
            <span>
              {d.cpc > 0 && (
                <>
                  CPC: <strong className="text-amber-300 font-mono">{fmtBRL(d.cpc)}</strong>
                </>
              )}
              {d.cpc > 0 && d.ctr && ' · '}
              {d.ctr && (
                <>
                  CTR: <strong className="text-neutral-300 font-mono">{d.ctr}</strong>
                </>
              )}
            </span>
          ) : (
            'Cliques de acesso externo'
          ),
        icon: MousePointerClick,
        iconColorClass: 'text-amber-400',
        iconBgHoverClass: 'hover:bg-amber-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-amber-500/40',
      });
    }

    if (d.eng > 0) {
      boxes.push({
        id: `${c.id}-eng`,
        key: 'eng',
        label: 'Engajamento',
        value: (
          <EditableNumber
            value={c.eng}
            onChange={(v) => onUpdateCampaign?.(c.id, { eng: v })}
            format="int"
            isReadOnly={isReadOnly || !onUpdateCampaign}
            dashWhenZero={false}
            className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-white w-full"
            title="Editar Engajamento"
          />
        ),
        subtext:
          d.cInt > 0 ? (
            <span>
              Custo por interação:{' '}
              <strong className="text-sky-300 font-mono">{fmtBRL(d.cInt)}</strong>
            </span>
          ) : (
            'Interações na publicação'
          ),
        icon: ThumbsUp,
        iconColorClass: 'text-sky-400',
        iconBgHoverClass: 'hover:bg-sky-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-sky-500/40',
      });
    }

    if (d.cpm > 0) {
      boxes.push({
        id: `${c.id}-cpm`,
        key: 'cpm',
        label: 'Custo por 1.000 Contas',
        value: (
          <EditableNumber
            value={d.cpm}
            onChange={(v) => onUpdateCampaign?.(c.id, { cpm: v })}
            format="brl"
            isReadOnly={isReadOnly || !onUpdateCampaign}
            dashWhenZero={false}
            className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-white w-full"
            title="Editar Custo por 1.000 contas (CPM)"
          />
        ),
        subtext: 'Eficiência de entrega (CPM)',
        icon: TrendingUp,
        iconColorClass: 'text-neutral-300',
        iconBgHoverClass: 'hover:bg-neutral-700/60',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-neutral-700',
      });
    }

    if (d.hasObjectiveOrFormat) {
      boxes.push({
        id: `${c.id}-objective`,
        key: 'objective',
        label: 'Objetivo & Formato',
        isTextValue: true,
        value:
          !isReadOnly && onUpdateCampaign ? (
            <select
              value={c.objective}
              onChange={(e) => onUpdateCampaign(c.id, { objective: e.target.value as ObjectiveType })}
              className="w-full bg-neutral-950/70 border border-neutral-700 hover:border-amber-500/50 focus:border-amber-400 rounded-lg px-2 py-1 text-sm font-bold text-amber-300 focus:outline-none cursor-pointer"
              title="Alterar objetivo estratégico"
            >
              {OBJ_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#141518] text-white">
                  {OBJ_LABELS[opt]}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-base sm:text-lg font-extrabold text-amber-300 leading-snug block">
              {OBJ_LABELS[c.objective] || c.objective}
            </span>
          ),
        subtext: hasFilledText(c.format) ? (
          <span className="inline-flex items-center gap-1">
            <span>Formato:</span>
            <EditableText
              value={c.format || ''}
              onChange={(v) => onUpdateCampaign?.(c.id, { format: v })}
              isReadOnly={isReadOnly || !onUpdateCampaign}
              placeholder="Formato"
              emptyText="Anúncio"
              className="text-neutral-200 font-semibold text-[11px] w-28"
              title="Editar formato"
            />
          </span>
        ) : (
          'Estratégia configurada na Meta'
        ),
        icon: Target,
        iconColorClass: 'text-amber-400',
        iconBgHoverClass: 'hover:bg-amber-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-amber-300',
        borderHoverClass: 'hover:border-amber-500/40',
      });
    }

    if (d.hasValidity) {
      boxes.push({
        id: `${c.id}-validity`,
        key: 'validity',
        label: 'Período / Validade',
        isTextValue: true,
        value: (
          <EditableText
            value={c.validity || ''}
            onChange={(v) => onUpdateCampaign?.(c.id, { validity: v })}
            isReadOnly={isReadOnly || !onUpdateCampaign}
            placeholder="Período"
            emptyText="Mês vigente"
            className="text-base sm:text-lg font-extrabold text-white w-full leading-snug"
            title="Editar período de veiculação"
          />
        ),
        subtext: 'Janela de veiculação da ação',
        icon: Calendar,
        iconColorClass: 'text-blue-400',
        iconBgHoverClass: 'hover:bg-blue-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-blue-500/40',
      });
    }

    if (d.hasFiltro) {
      boxes.push({
        id: `${c.id}-filtro`,
        key: 'filtro',
        label: 'Filtro (Público-Alvo)',
        isTextValue: true,
        value: (
          <EditableText
            value={c.filtro || ''}
            onChange={(v) => onUpdateCampaign?.(c.id, { filtro: v })}
            isReadOnly={isReadOnly || !onUpdateCampaign}
            placeholder="Filtro"
            emptyText=""
            className="text-sm sm:text-base font-bold text-white w-full leading-snug"
            title="Editar filtro de público"
          />
        ),
        subtext: 'Segmentação aplicada na Meta',
        icon: SlidersHorizontal,
        iconColorClass: 'text-purple-400',
        iconBgHoverClass: 'hover:bg-purple-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-purple-500/40',
      });
    }

    if (d.hasCidade) {
      boxes.push({
        id: `${c.id}-cidade`,
        key: 'cidade',
        label: 'Cidade / Praça',
        isTextValue: true,
        value: (
          <EditableText
            value={c.cidade || ''}
            onChange={(v) => onUpdateCampaign?.(c.id, { cidade: v })}
            isReadOnly={isReadOnly || !onUpdateCampaign}
            placeholder="Cidade"
            emptyText=""
            className="text-base sm:text-lg font-extrabold text-white w-full leading-snug"
            title="Editar cidade"
          />
        ),
        subtext: 'Localização de entrega',
        icon: MapPin,
        iconColorClass: 'text-emerald-400',
        iconBgHoverClass: 'hover:bg-emerald-500/15',
        labelColorClass: 'text-neutral-400',
        valueColorClass: 'text-white',
        borderHoverClass: 'hover:border-emerald-500/40',
      });
    }

    return { boxes, hasObservacao: d.hasObservacao };
  };

  const activeTabData = selectedCampaign
    ? buildCampaignBoxes(selectedCampaign)
    : { boxes: generalKpiBoxes, hasObservacao: false };

  const visibleLegendItems = useMemo(() => {
    const items = activeTabData.boxes.map((box, index) => ({
      num: index + 1,
      key: box.key,
      label: box.label,
      info: MC_BOX_LEGEND_MAP[box.key],
    }));

    if (selectedCampaign && activeTabData.hasObservacao) {
      items.push({
        num: items.length + 1,
        key: 'observacao',
        label: 'Observações do Impulsionamento',
        info: MC_BOX_LEGEND_MAP.observacao,
      });
    }

    return items;
  }, [activeTabData, selectedCampaign]);

  const renderKpiGrid = (boxes: KpiBoxConfig[]) => (
    <div className="relative grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
      {boxes.map((box, idx) => {
        const Icon = box.icon;
        const legend = MC_BOX_LEGEND_MAP[box.key];
        const isOpen = openTooltipId === box.id;
        const isLeftMobileCol = idx % 2 === 0;
        const tooltipPositionClass = isLeftMobileCol ? '-right-24 sm:right-0' : 'right-0';
        const arrowPositionClass = isLeftMobileCol ? 'right-[104px] sm:right-3' : 'right-3';

        return (
          <div
            key={box.id}
            className={`bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-4 sm:p-5 transition-colors relative flex flex-col justify-between ${box.borderHoverClass}`}
          >
            <div className={`flex items-center justify-between gap-2 mb-1.5 ${box.labelColorClass}`}>
              <button
                type="button"
                onClick={() => handleFocusLegend(box.key)}
                className="flex items-center gap-1.5 text-left group/lbl cursor-pointer focus:outline-none min-w-0"
                title={`Clique para ir à legenda: ${box.label}`}
              >
                <span className="font-mono text-[9.5px] font-black px-1.5 py-0.5 rounded bg-neutral-800 group-hover/lbl:bg-amber-500 group-hover/lbl:text-neutral-950 text-amber-400 transition-colors shrink-0">
                  {idx + 1}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider leading-tight group-hover/lbl:text-amber-300 transition-colors">
                  {box.label}
                </span>
              </button>

              <div
                className="relative shrink-0"
                onMouseEnter={() => setOpenTooltipId(box.id)}
                onMouseLeave={() => setOpenTooltipId((prev) => (prev === box.id ? null : prev))}
              >
                <button
                  type="button"
                  onClick={() => handleFocusLegend(box.key)}
                  onFocus={() => setOpenTooltipId(box.id)}
                  onBlur={() => setOpenTooltipId((prev) => (prev === box.id ? null : prev))}
                  aria-label={`Ver legenda de ${box.label}`}
                  aria-expanded={isOpen}
                  className={`p-1.5 -m-1.5 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${box.iconBgHoverClass}`}
                >
                  <Icon className={`w-4 h-4 ${box.iconColorClass}`} />
                </button>

                {isOpen && (
                  <div
                    role="tooltip"
                    className={`absolute z-50 bottom-full mb-3 w-60 sm:w-64 p-3.5 rounded-2xl bg-[#181a20] border border-amber-500/40 shadow-2xl text-left pointer-events-none ${tooltipPositionClass}`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-400 mb-1">
                      <Icon className={`w-3.5 h-3.5 ${box.iconColorClass} shrink-0`} />
                      <span>{legend.title}</span>
                    </div>
                    <p className="text-[11.5px] text-neutral-200 leading-relaxed font-normal normal-case tracking-normal">
                      {legend.meaning}
                    </p>
                    <div
                      className={`w-2.5 h-2.5 bg-[#181a20] border-r border-b border-amber-500/40 rotate-45 absolute -bottom-1.5 ${arrowPositionClass}`}
                    />
                  </div>
                )}
              </div>
            </div>

            <div
              className={
                box.isTextValue
                  ? `my-0.5 ${box.valueColorClass}`
                  : `text-2xl sm:text-3xl font-black font-mono tabular-nums ${box.valueColorClass}`
              }
            >
              {box.value}
            </div>
            <div className="text-[11px] text-neutral-500 mt-1 flex items-center gap-1.5">
              {box.subtext}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderActionToolbar = () => (
    <div className="flex flex-wrap items-center gap-2.5 no-print">
      {!isClientLocked && onCreateClientLink && (
        <button
          type="button"
          onClick={handleCopyLink}
          disabled={isGeneratingLink}
          className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 hover:border-amber-500/50 text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
          title="Gerar e copiar link personalizado e exclusivo (somente leitura) para enviar ao cliente"
        >
          {copiedLink ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400">Link Exclusivo Copiado!</span>
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4 text-amber-400" />
              <span>{isGeneratingLink ? 'Gerando Link...' : 'Link da Apresentação'}</span>
            </>
          )}
        </button>
      )}

      <button
        type="button"
        onClick={handleExportHtml}
        className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 hover:border-amber-500/50 text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        title="Baixar a apresentação interativa com abas em um arquivo .html autônomo"
      >
        <Download className="w-4 h-4 text-blue-400" />
        <span>Baixar Web (.html)</span>
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 hover:border-amber-500/50 text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        title="Imprimir ou Salvar como PDF Executivo"
      >
        <Printer className="w-4 h-4 text-purple-400" />
        <span>PDF</span>
      </button>

      <button
        type="button"
        onClick={onExportExcel}
        disabled={isExportingExcel}
        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
        title="Baixar planilha oficial formatada"
      >
        <FileSpreadsheet className="w-4 h-4" />
        <span>{isExportingExcel ? 'Gerando...' : 'Planilha'}</span>
      </button>

      {onTogglePresentationMode && (
        <button
          type="button"
          onClick={onTogglePresentationMode}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
            isPresentationMode
              ? 'bg-amber-500 text-neutral-950 font-black'
              : 'bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20'
          }`}
          title={isPresentationMode ? 'Sair do Modo Apresentação' : 'Entrar no Modo Apresentação Limpa para o Cliente'}
        >
          {isPresentationMode ? (
            <>
              <Minimize2 className="w-4 h-4" />
              <span>Sair da Apresentação</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-4 h-4" />
              <span>Modo Apresentação</span>
            </>
          )}
        </button>
      )}
    </div>
  );

  return (
    <div id="mc-quadrinhos-topo" className="space-y-6 animate-in fade-in duration-300">
      {/* ======================================================================== */}
      {/* TAB BAR: VISÃO GERAL + 1º, 2º, 3º... IMPULSIONAMENTOS */}
      {/* ======================================================================== */}
      <div className="flex items-center justify-between gap-3 border-b border-[#2b2d33] pb-3 no-print">
        <div
          role="tablist"
          aria-label="Abas do relatório de impulsionamentos"
          className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 flex-1"
        >
          {tabSequence.map((tab, idx) => {
            const isActive = activeTabId === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tab.id)}
                title={tab.fullTitle}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-amber-500 text-neutral-950 font-extrabold shadow-md shadow-amber-500/15'
                    : 'bg-[#141518] text-neutral-300 hover:text-amber-300 hover:bg-neutral-800 border border-[#2b2d33] hover:border-amber-500/40 font-semibold'
                }`}
              >
                {idx === 0 && (
                  <LayoutGrid className={`w-3.5 h-3.5 ${isActive ? 'text-neutral-950' : 'text-amber-400'}`} />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Prev / Next Arrows */}
        {tabSequence.length > 1 && (
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={!prevTab}
              onClick={() => prevTab && handleSelectTab(prevTab.id)}
              aria-label="Aba anterior"
              className="p-2 rounded-xl bg-[#141518] border border-[#2b2d33] text-neutral-300 hover:text-amber-300 hover:border-amber-500/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title={prevTab ? `Ir para ${prevTab.label}` : 'Primeira aba'}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!nextTab}
              onClick={() => nextTab && handleSelectTab(nextTab.id)}
              aria-label="Próxima aba"
              className="p-2 rounded-xl bg-[#141518] border border-[#2b2d33] text-neutral-300 hover:text-amber-300 hover:border-amber-500/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title={nextTab ? `Ir para ${nextTab.label}` : 'Última aba'}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* ======================================================================== */}
      {/* ACTIVE TAB PANEL (VISÃO GERAL OR INDIVIDUAL IMPULSIONAMENTO IN BOXES) */}
      {/* ======================================================================== */}
      <div
        role="tabpanel"
        className="bg-[#141518] border border-[#2b2d33] rounded-3xl p-6 sm:p-8 shadow-2xl relative"
      >
        <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
        </div>

        {/* CARD HEADER */}
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-neutral-800/80">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <img
              src={BRAND_LOGO_DATA_URI}
              alt="Logo"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-contain shrink-0 shadow-xl shadow-amber-500/20"
            />

            <div className="min-w-0">
              {selectedCampaign ? (
                <>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-amber-400">
                    <span>{selectedCampaignIndex + 1}º Impulsionamento</span>
                    <span className="text-neutral-600" aria-hidden="true">·</span>
                    <span className="text-neutral-300 font-mono normal-case tracking-normal">
                      {meta.mes} {meta.ano}
                    </span>
                    <span className="text-neutral-600" aria-hidden="true">·</span>
                    <span className="text-neutral-400 normal-case tracking-normal font-semibold truncate max-w-[260px]">
                      {meta.cliente || 'Cliente'}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
                    <EditableText
                      value={selectedCampaign.displayName ?? selectedCampaign.name}
                      onChange={(v) => onUpdateCampaign?.(selectedCampaign.id, { displayName: v })}
                      isReadOnly={isReadOnly || !onUpdateCampaign}
                      placeholder="Nome do Impulsionamento"
                      emptyText={`${selectedCampaignIndex + 1}º Impulsionamento`}
                      className="text-2xl sm:text-3xl font-black text-white tracking-tight w-full"
                      title="Editar nome do impulsionamento"
                    />
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
                    Detalhamento completo em quadros • Base de dados oficial da Meta
                  </p>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-amber-400">
                    <span>Relatório Mensal</span>
                    <span className="text-neutral-600">·</span>
                    <div className="inline-flex items-center gap-1 text-neutral-300 font-mono normal-case tracking-normal">
                      <EditableText
                        value={meta.mes}
                        onChange={(v) => onUpdateMeta?.({ mes: v })}
                        isReadOnly={isReadOnly || !onUpdateMeta}
                        placeholder="Mês"
                        className="text-neutral-300 font-mono text-[11px] w-24 text-center"
                        title="Editar mês"
                      />
                      <EditableText
                        value={meta.ano}
                        onChange={(v) => onUpdateMeta?.({ ano: v })}
                        isReadOnly={isReadOnly || !onUpdateMeta}
                        placeholder="Ano"
                        className="text-neutral-300 font-mono text-[11px] w-14 text-center"
                        title="Editar ano"
                      />
                    </div>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1 flex flex-wrap items-center gap-1.5">
                    <span>Relatório de</span>
                    <EditableText
                      value={meta.cliente || ''}
                      onChange={(v) => onUpdateMeta?.({ cliente: v })}
                      isReadOnly={isReadOnly || !onUpdateMeta}
                      placeholder="Nome do Cliente"
                      emptyText="Cliente"
                      className="text-2xl sm:text-3xl font-black text-white tracking-tight min-w-[180px]"
                      title="Editar nome do cliente"
                    />
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
                    Análise de Desempenho dos Anúncios e Campanhas Pagas • Base de dados oficial da Meta
                  </p>
                </>
              )}

              {!isReadOnly && (
                <p className="text-[11px] text-amber-300/90 mt-1.5 no-print">
                  Edição livre ativa: clique em qualquer texto, valor ou métrica abaixo para ajustar manualmente (as contas matemáticas se atualizam sozinhas).
                </p>
              )}
            </div>
          </div>

          {renderActionToolbar()}
        </div>

        {(generatedLinkUrl || linkError) && !isClientLocked && (
          <div className="relative mt-4 p-3 rounded-xl bg-neutral-900/90 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs no-print">
            {linkError ? (
              <span className="text-red-400 font-semibold">{linkError}</span>
            ) : (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-neutral-300 shrink-0 font-semibold">
                    Link exclusivo do cliente (somente leitura):
                  </span>
                  <code className="text-amber-300 font-mono text-[11px] truncate">{generatedLinkUrl}</code>
                </div>
                <button
                  type="button"
                  onClick={() => setGeneratedLinkUrl(null)}
                  className="text-neutral-400 hover:text-white text-[11px] font-semibold shrink-0 self-end sm:self-center cursor-pointer"
                >
                  Fechar
                </button>
              </>
            )}
          </div>
        )}

        {/* ONLY FILLED KPI / INFO BOXES */}
        {renderKpiGrid(activeTabData.boxes)}

        {/* Optional Observation Box (ONLY shown when observacao has filled text) */}
        {selectedCampaign && activeTabData.hasObservacao && (
          <div className="relative mt-4 bg-neutral-900/80 border border-neutral-800/80 hover:border-amber-500/40 rounded-2xl p-4 sm:p-5 transition-colors">
            <div className="flex items-center justify-between gap-2 mb-1.5 text-neutral-400">
              <button
                type="button"
                onClick={() => handleFocusLegend('observacao')}
                className="flex items-center gap-1.5 text-left group/lbl cursor-pointer focus:outline-none"
                title="Clique para ir à legenda: Observações do Impulsionamento"
              >
                <span className="font-mono text-[9.5px] font-black px-1.5 py-0.5 rounded bg-neutral-800 group-hover/lbl:bg-amber-500 group-hover/lbl:text-neutral-950 text-amber-400 transition-colors shrink-0">
                  {activeTabData.boxes.length + 1}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider leading-tight group-hover/lbl:text-amber-300 transition-colors">
                  Observações do Impulsionamento
                </span>
              </button>
              <FileText className="w-4 h-4 text-amber-400 shrink-0" />
            </div>
            <div className="text-sm text-neutral-200 leading-relaxed">
              <EditableText
                value={selectedCampaign.observacao || ''}
                onChange={(v) => onUpdateCampaign?.(selectedCampaign.id, { observacao: v })}
                isReadOnly={isReadOnly || !onUpdateCampaign}
                placeholder="Observação..."
                emptyText=""
                className="text-sm text-neutral-200 w-full"
                title="Editar observação"
              />
            </div>
          </div>
        )}

        {/* Bottom Tab Pagination Bar */}
        {tabSequence.length > 1 && (
          <div className="relative mt-6 pt-4 border-t border-neutral-800/80 flex items-center justify-between gap-3 no-print">
            <button
              type="button"
              disabled={!prevTab}
              onClick={() => prevTab && handleSelectTab(prevTab.id)}
              className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-4 h-4 text-amber-400" />
              <span>{prevTab ? prevTab.label : 'Início'}</span>
            </button>

            <span className="text-xs text-neutral-400 font-mono tabular-nums">
              {currentTabIndex + 1} / {tabSequence.length}
            </span>

            <button
              type="button"
              disabled={!nextTab}
              onClick={() => nextTab && handleSelectTab(nextTab.id)}
              className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <span>{nextTab ? nextTab.label : 'Fim'}</span>
              <ChevronRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        )}
      </div>

      {/* ======================================================================== */}
      {/* LEGENDA DOS QUADRINHOS VISÍVEIS (EXATAMENTE COMO NA PLANILHA) */}
      {/* ======================================================================== */}
      {visibleLegendItems.length > 0 && (
        <div className="bg-[#141518] rounded-3xl border border-[#2b2d33] p-6 sm:p-8 shadow-xl space-y-6">
          <div className="border-b border-[#2b2d33] pb-4 space-y-1">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Legenda Técnica &amp; Executiva
              </span>
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              O que cada um dos {visibleLegendItems.length}{' '}
              {visibleLegendItems.length === 1 ? 'quadrinho significa' : 'quadrinhos significa'} e por que é importante?
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-3xl">
              Consulte abaixo a explicação de cada indicador exibido nesta tela para acompanhar os resultados com clareza.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleLegendItems.map((item) => {
              const isFocused = focusedLegendKey === item.key;
              return (
                <div
                  key={item.key}
                  id={`mc-legenda-${item.key}`}
                  tabIndex={-1}
                  onClick={() => setFocusedLegendKey(item.key)}
                  className={`rounded-2xl border p-4 transition-all flex flex-col justify-between space-y-3 group outline-none cursor-pointer ${
                    isFocused
                      ? 'bg-[#1e212a] border-amber-400 ring-2 ring-amber-400/70 shadow-2xl shadow-amber-500/15'
                      : 'bg-[#181a20] border-[#2b2d33] hover:border-amber-500/40'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg border font-mono text-xs font-black flex items-center justify-center shrink-0 transition-colors ${
                            isFocused
                              ? 'bg-amber-500 border-amber-400 text-neutral-950'
                              : 'bg-neutral-800 border-neutral-700 text-amber-400'
                          }`}
                        >
                          {item.num}
                        </span>
                        <h4
                          className={`font-bold text-sm transition-colors truncate ${
                            isFocused ? 'text-amber-300' : 'text-white group-hover:text-amber-300'
                          }`}
                        >
                          {item.label}
                        </h4>
                      </div>
                      <span
                        className={`text-[9.5px] font-bold px-2 py-0.5 rounded border shrink-0 ${item.info.stageColor}`}
                      >
                        {item.info.badge}
                      </span>
                    </div>

                    <div className="text-xs text-neutral-300 leading-relaxed">
                      <span className="text-neutral-400 block text-[10px] uppercase font-bold tracking-wider mb-0.5">
                        O que significa:
                      </span>
                      <p>{item.info.meaning}</p>
                    </div>

                    <div className="text-xs text-neutral-300 leading-relaxed bg-[#121317] p-2.5 rounded-lg border border-[#22242a]">
                      <span className="text-amber-400/90 block text-[10px] uppercase font-bold tracking-wider mb-0.5">
                        Por que é importante para o seu negócio:
                      </span>
                      <p className="text-neutral-300 text-[11px]">{item.info.importance}</p>
                    </div>

                    {item.info.formula && (
                      <div className="text-[10.5px] text-neutral-400 flex items-center gap-1.5 font-mono bg-black/30 px-2 py-1 rounded border border-neutral-800">
                        <span className="text-neutral-500">Cálculo:</span>
                        <strong className="text-neutral-200">{item.info.formula}</strong>
                      </div>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-[#23252b] flex items-end justify-between gap-2">
                    <div className="text-[10.5px] text-neutral-400 flex items-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span className="italic leading-snug">{item.info.tip}</span>
                    </div>
                    {isFocused && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBackToBoxes();
                        }}
                        className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[10px] font-bold flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer transition-colors"
                        title="Voltar para os quadrinhos acima"
                      >
                        <ArrowUp className="w-3 h-3" />
                        <span>Quadrinhos</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
