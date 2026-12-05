import { CampaignRow } from '../types';
import { getCampaignRowDisplayMetrics, hasFilledText } from './columnsGuide';

export type McBoxKey =
  | 'spent'
  | 'reach'
  | 'impr'
  | 'whatsapp'
  | 'thruplay'
  | 'links'
  | 'eng'
  | 'cpm'
  | 'actions'
  | 'objective'
  | 'validity'
  | 'filtro'
  | 'cidade'
  | 'observacao';

export interface McBoxLegendInfo {
  key: McBoxKey;
  title: string;
  badge: string;
  stageColor: string;
  meaning: string;
  importance: string;
  formula?: string;
  tip: string;
}

export const MC_BOX_LEGEND_MAP: Record<McBoxKey, McBoxLegendInfo> = {
  spent: {
    key: 'spent',
    title: 'Valor Investido',
    badge: 'Consumo Real Meta',
    stageColor: 'text-amber-400 bg-amber-950/60 border-amber-700/60',
    meaning:
      'Montante que a Meta Ads efetivamente consumiu na veiculação dos anúncios durante o período. Quando há orçamento planejado, ele aparece logo abaixo para comparação.',
    importance:
      'É o valor financeiro real investido. Serve como base oficial para acompanhar o cumprimento da verba aprovada e calcular todos os custos unitários (CPM, CPC e Custo por Conversa).',
    formula: 'Total faturado pela Meta no ciclo do anúncio',
    tip: 'O ideal é que o valor investido feche o mais próximo possível do orçamento programado.',
  },
  reach: {
    key: 'reach',
    title: 'Alcance',
    badge: 'Pessoas Únicas',
    stageColor: 'text-blue-400 bg-blue-950/60 border-blue-700/60',
    meaning:
      'Número total de pessoas físicas distintas (contas únicas no Instagram e Facebook) que viram o anúncio pelo menos uma vez.',
    importance:
      'Mede a amplitude real da sua loja na região. Diferente das impressões, mostra quantos potenciais clientes diferentes foram impactados pelas ofertas e produtos.',
    tip: 'Um alcance forte na região mantém sua marca lembrada no momento em que o cliente inicia uma obra ou reforma.',
  },
  impr: {
    key: 'impr',
    title: 'Impressões',
    badge: 'Exibições & Frequência',
    stageColor: 'text-purple-400 bg-purple-950/60 border-purple-700/60',
    meaning:
      'Quantidade total de vezes que os anúncios apareceram na tela das pessoas, incluindo repetições. A frequência média indica quantas vezes cada pessoa viu o anúncio.',
    importance:
      'Ajuda a medir a força de fixação da oferta. Uma frequência equilibrada reforça a lembrança da loja sem cansar o público local.',
    formula: 'Frequência = Impressões ÷ Alcance',
    tip: 'Frequência entre 1,5 e 3,5 costuma gerar ótima lembrança de marca sem saturação do criativo.',
  },
  whatsapp: {
    key: 'whatsapp',
    title: 'Conversas WhatsApp',
    badge: 'Leads & Orçamentos',
    stageColor: 'text-emerald-400 bg-emerald-950/60 border-emerald-700/60',
    meaning:
      'Total de pessoas que clicaram no anúncio e iniciaram uma conversa comercial diretamente no WhatsApp da loja, junto ao custo médio de cada contato.',
    importance:
      'É o principal indicador de fundo de funil: representa clientes interessados pedindo orçamentos, disponibilidade de estoque, preços e condições de entrega.',
    formula: 'Custo por Conversa = Valor Investido ÷ Conversas Iniciadas',
    tip: 'Responder rapidamente esses contatos aumenta drasticamente a taxa de fechamento de orçamentos.',
  },
  thruplay: {
    key: 'thruplay',
    title: 'Visualizações Vídeo (ThruPlay)',
    badge: 'Atenção Audiovisual',
    stageColor: 'text-purple-400 bg-purple-950/60 border-purple-700/60',
    meaning:
      'Quantidade de vezes que seus vídeos ou Reels foram assistidos por pelo menos 15 segundos (ou até o final, se o vídeo for mais curto).',
    importance:
      'Descarta quem apenas rolou o feed rapidamente e mede espectadores reais que prestaram atenção na demonstração dos produtos, acabamentos ou ofertas.',
    formula: 'Custo por View = Valor Investido ÷ Visualizações ThruPlay',
    tip: 'Custos de poucos centavos por visualização indicam criativos altamente envolventes.',
  },
  links: {
    key: 'links',
    title: 'Cliques no Link',
    badge: 'Tráfego Externo',
    stageColor: 'text-amber-300 bg-amber-950/50 border-amber-700/50',
    meaning:
      'Total de cliques nos botões ou links dos anúncios para abrir site, catálogo digital, WhatsApp ou página da oferta, acompanhado do CPC e/ou CTR.',
    importance:
      'Mede o interesse qualificado de pessoas que pararam o que estavam fazendo para dar o próximo passo e conhecer detalhes da promoção.',
    formula: 'CPC = Valor Investido ÷ Cliques · CTR = (Cliques ÷ Impressões) × 100',
    tip: 'Um bom volume de cliques mostra que a oferta e a chamada para ação despertaram interesse real.',
  },
  eng: {
    key: 'eng',
    title: 'Engajamento',
    badge: 'Interações Ativas',
    stageColor: 'text-sky-400 bg-sky-950/60 border-sky-700/60',
    meaning:
      'Soma das interações com a publicação: curtidas, reações, comentários, salvamentos e compartilhamentos com amigos ou familiares.',
    importance:
      'Gera prova social na vitrine digital da loja e sinaliza ao algoritmo da Meta que o conteúdo é relevante, ajudando a reduzir custos de entrega.',
    formula: 'Custo por Interação = Valor Investido ÷ Engajamentos',
    tip: 'Salvamentos e compartilhamentos são muito comuns quando clientes comparam pisos, tintas e ideias de reforma.',
  },
  cpm: {
    key: 'cpm',
    title: 'Custo por 1.000 Contas (CPM)',
    badge: 'Eficiência de Entrega',
    stageColor: 'text-blue-400 bg-blue-950/60 border-blue-700/60',
    meaning:
      'Valor investido, em média, para fazer o anúncio alcançar cada grupo de 1.000 pessoas únicas na região configurada.',
    importance:
      'Funciona como o termômetro do leilão da Meta Ads: quanto menor esse valor, mais barata e eficiente está sendo a divulgação local da loja.',
    formula: '(Valor Investido ÷ Alcance) × 1.000',
    tip: 'Acompanhe o CPM mês a mês para identificar períodos de leilão mais competitivo e otimizar criativos.',
  },
  actions: {
    key: 'actions',
    title: 'Ações Veiculadas',
    badge: 'Campanhas Ativas',
    stageColor: 'text-neutral-300 bg-neutral-800/80 border-neutral-700',
    meaning:
      'Quantidade total de campanhas e impulsionamentos pagos que rodaram durante o período analisado neste relatório.',
    importance:
      'Mostra a constância de presença digital da marca ao longo do mês, distribuindo ofertas em diferentes frentes e produtos.',
    tip: 'Cada ação veiculada pode ser consultada em detalhes clicando nas abas individuais acima.',
  },
  objective: {
    key: 'objective',
    title: 'Objetivo & Formato',
    badge: 'Estratégia Criativa',
    stageColor: 'text-amber-400 bg-amber-950/50 border-amber-800/40',
    meaning:
      'Indica a meta configurada no Gerenciador de Anúncios (ex: Alcance, Engajamento, Conversas WhatsApp) e o formato visual da peça (Reels, Carrossel, Post, Panfleto).',
    importance:
      'Cada objetivo orienta o algoritmo a buscar um perfil diferente de usuário, enquanto o formato determina como o produto é apresentado no feed.',
    tip: 'Combine vídeos/Reels para demonstrações com Carrosséis para linhas de produtos e ofertas múltiplas.',
  },
  validity: {
    key: 'validity',
    title: 'Período / Validade',
    badge: 'Janela de Campanha',
    stageColor: 'text-blue-300 bg-blue-950/50 border-blue-800/40',
    meaning:
      'Intervalo de datas em que o impulsionamento permaneceu ativo recebendo investimento e entrega na Meta.',
    importance:
      'Garante alinhamento entre o calendário promocional da loja e a veiculação online, evitando gastar verba fora do prazo da oferta.',
    tip: 'Datas bem definidas ajudam a comparar picos de atendimento na loja física com os dias de anúncio ativo.',
  },
  filtro: {
    key: 'filtro',
    title: 'Filtro (Público-Alvo)',
    badge: 'Segmentação',
    stageColor: 'text-purple-300 bg-purple-950/50 border-purple-800/40',
    meaning:
      'Critérios de segmentação definidos na campanha: faixa etária, raio em quilômetros ao redor da loja, gênero e interesses específicos.',
    importance:
      'Protege o orçamento garantindo que o anúncio apareça para pessoas com perfil real de compra, reforma ou construção na sua área.',
    tip: 'Segmentar bem o raio e o perfil evita desperdício de verba com público fora da área de entrega.',
  },
  cidade: {
    key: 'cidade',
    title: 'Cidade / Praça',
    badge: 'Geolocalização',
    stageColor: 'text-emerald-300 bg-emerald-950/50 border-emerald-800/40',
    meaning:
      'Município, bairro ou região comercial onde a entrega deste impulsionamento foi concentrada.',
    importance:
      'Assegura que os clientes impactados estejam dentro da área de atuação da loja física e da logística de entregas.',
    tip: 'Útil para comparar o retorno entre a cidade sede e municípios vizinhos atendidos pela loja.',
  },
  observacao: {
    key: 'observacao',
    title: 'Observações do Impulsionamento',
    badge: 'Notas & Contexto',
    stageColor: 'text-amber-300 bg-amber-950/50 border-amber-800/40',
    meaning:
      'Anotações estratégicas registradas manualmente sobre esta ação específica, destacando resultados, criativos ou particularidades.',
    importance:
      'Registra o contexto comercial por trás dos números para facilitar decisões nas próximas campanhas.',
    tip: 'Este quadro só é exibido quando há uma observação preenchida para o impulsionamento.',
  },
};

export interface GeneralSummaryMetrics {
  totalSpent: number;
  totalBudget: number;
  totalReach: number;
  totalImpr: number;
  totalViews: number;
  totalConv: number;
  totalLinks: number;
  avgFrequency: string;
  avgCostPerConv: number;
  avgCPM: number;
  avgCostPerView: number;
  avgCTR: string;
  activeCount: number;
  visibleKeys: McBoxKey[];
}

export function computeGeneralSummary(activeCampaigns: CampaignRow[]): GeneralSummaryMetrics {
  const totalSpent = activeCampaigns.reduce((acc, c) => acc + (c.spent || 0), 0);
  const totalBudget = activeCampaigns.reduce((acc, c) => acc + (c.budget || 0), 0);
  const totalReach = activeCampaigns.reduce((acc, c) => acc + (c.reach || 0), 0);
  const totalImpr = activeCampaigns.reduce((acc, c) => acc + (c.impr || 0), 0);
  const totalViews = activeCampaigns.reduce((acc, c) => acc + (c.views || 0), 0);
  const totalConv = activeCampaigns.reduce((acc, c) => acc + (c.conv || 0), 0);
  const totalLinks = activeCampaigns.reduce((acc, c) => acc + (c.links || 0), 0);

  const avgFrequency = totalReach > 0 && totalImpr > 0 ? (totalImpr / totalReach).toFixed(2) : '';
  const avgCostPerConv = totalConv > 0 && totalSpent > 0 ? totalSpent / totalConv : 0;
  const avgCPM = totalReach > 0 && totalSpent > 0 ? (totalSpent / totalReach) * 1000 : 0;
  const avgCostPerView = totalViews > 0 && totalSpent > 0 ? totalSpent / totalViews : 0;
  const avgCTR = totalImpr > 0 && totalLinks > 0 ? ((totalLinks / totalImpr) * 100).toFixed(2) : '';

  const visibleKeys: McBoxKey[] = [];
  if (totalSpent > 0 || totalBudget > 0) visibleKeys.push('spent');
  if (totalReach > 0) visibleKeys.push('reach');
  if (totalImpr > 0) visibleKeys.push('impr');
  if (totalConv > 0) visibleKeys.push('whatsapp');
  if (totalViews > 0) visibleKeys.push('thruplay');
  if (totalLinks > 0) visibleKeys.push('links');
  if (avgCPM > 0) visibleKeys.push('cpm');
  if (activeCampaigns.length > 0) visibleKeys.push('actions');

  return {
    totalSpent,
    totalBudget,
    totalReach,
    totalImpr,
    totalViews,
    totalConv,
    totalLinks,
    avgFrequency,
    avgCostPerConv,
    avgCPM,
    avgCostPerView,
    avgCTR,
    activeCount: activeCampaigns.length,
    visibleKeys,
  };
}

export interface CampaignDetailMetrics {
  spent: number;
  budget: number;
  reach: number;
  impr: number;
  freq: string;
  conv: number;
  cConv: number;
  views: number;
  cThru: number;
  links: number;
  cpc: number;
  ctr: string;
  eng: number;
  cInt: number;
  cpm: number;
  hasObjectiveOrFormat: boolean;
  hasValidity: boolean;
  hasFiltro: boolean;
  hasCidade: boolean;
  hasObservacao: boolean;
  visibleKeys: McBoxKey[];
}

export function computeCampaignDetailMetrics(c: CampaignRow): CampaignDetailMetrics {
  const m = getCampaignRowDisplayMetrics(c);
  const spent = c.spent || 0;
  const budget = c.budget || 0;
  const reach = c.reach || 0;
  const impr = c.impr && c.impr > 0 ? c.impr : 0;
  const freq = impr > 0 && reach > 0 ? (impr / reach).toFixed(2) : '';

  const conv = m.convValue;
  const cConv = m.cConvValue > 0 ? m.cConvValue : conv > 0 && spent > 0 ? spent / conv : 0;

  const views = m.viewsValue;
  const cThru = m.cThruValue > 0 ? m.cThruValue : views > 0 && spent > 0 ? spent / views : 0;

  const links = m.linksValue;
  const cpc = m.cpcValue > 0 ? m.cpcValue : links > 0 && spent > 0 ? spent / links : 0;
  const ctr = impr > 0 && links > 0 ? `${((links / impr) * 100).toFixed(2)}%` : '';

  const eng = m.engValue;
  const cInt = m.cIntValue > 0 ? m.cIntValue : eng > 0 && spent > 0 ? spent / eng : 0;

  const cpm = m.cpmValue > 0 ? m.cpmValue : c.cpm > 0 ? c.cpm : reach > 0 && spent > 0 ? (spent / reach) * 1000 : 0;

  const hasObjectiveOrFormat = Boolean((c.objective && c.objective !== 'indefinido') || hasFilledText(c.format));
  const hasValidity = hasFilledText(c.validity);
  const hasFiltro = hasFilledText(c.filtro);
  const hasCidade = hasFilledText(c.cidade);
  const hasObservacao = hasFilledText(c.observacao);

  const visibleKeys: McBoxKey[] = [];
  if (spent > 0 || budget > 0) visibleKeys.push('spent');
  if (reach > 0) visibleKeys.push('reach');
  if (impr > 0) visibleKeys.push('impr');
  if (conv > 0) visibleKeys.push('whatsapp');
  if (views > 0) visibleKeys.push('thruplay');
  if (links > 0) visibleKeys.push('links');
  if (eng > 0) visibleKeys.push('eng');
  if (cpm > 0) visibleKeys.push('cpm');
  if (hasObjectiveOrFormat) visibleKeys.push('objective');
  if (hasValidity) visibleKeys.push('validity');
  if (hasFiltro) visibleKeys.push('filtro');
  if (hasCidade) visibleKeys.push('cidade');
  if (hasObservacao) visibleKeys.push('observacao');

  return {
    spent,
    budget,
    reach,
    impr,
    freq,
    conv,
    cConv,
    views,
    cThru,
    links,
    cpc,
    ctr,
    eng,
    cInt,
    cpm,
    hasObjectiveOrFormat,
    hasValidity,
    hasFiltro,
    hasCidade,
    hasObservacao,
    visibleKeys,
  };
}
