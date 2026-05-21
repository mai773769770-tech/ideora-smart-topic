'use client';

import { ReactNode, useEffect, useMemo, useState, useRef } from 'react';
import {
  BookOpen,
  Camera,
  BookUser,
  Boxes,
  ChevronDown,
  ChevronLeft,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  FileText,
  Eye,
  EyeOff,
  Flame,
  Lock,
  LogOut,
  Mail,
  MonitorCog,
  MoreHorizontal,
  ReceiptText,
  Search,
  Send,
  Settings,
  ShieldCheck,
  SquarePen,
  User,
  Wallet,
  X,
  Library,
  Loader2,
  Zap,
} from 'lucide-react';
import BorderGlow from '@/components/BorderGlow';
import Grainient from '@/components/Grainient';
import GradientBlinds from '@/components/GradientBlinds';
import Prism from '@/components/Prism';
import DotField from '@/components/DotField';

type View = 'market' | 'pricing' | 'records' | 'orders' | 'settings' | 'chat';
type PlanId = 'free' | 'monthly' | 'yearly';

type Agent = {
  id: number;
  name: string;
  tag: string;
  intro: string;
  cost: number;
  gradient: string;
  logo: string;
  hot?: boolean;
};

type Message = {
  role: 'user' | 'ai';
  text: string;
};

type RecordItem = {
  time: string;
  agent: string;
  points: number;
  type: string;
  remaining: number;
};

type OrderItem = {
  time: string;
  type: string;
  amount: string;
  status: string;
  id: string;
};

type PersonaLibrary = {
  content: string;
};

type ChatHistoryItem = {
  id: number;
  agentId: number;
  agentName: string;
  title: string;
  time: string;
};

const agents: Agent[] = [
  { id: 1, name: '智能选题智能体', tag: '选题 / 灵感', intro: '基于 AI 算法的内容选题生成器，帮助创作者快速发现高价值话题', cost: 8, gradient: 'bg-primary', logo: '/agent-topic-logo.png', hot: true },
  { id: 2, name: '内容优化智能体', tag: 'SEO / 优化', intro: '智能分析并优化你的内容结构，提升阅读体验和转化率', cost: 10, gradient: 'bg-primary', logo: '/2.png' },
  { id: 3, name: '趋势分析智能体', tag: '趋势 / 热点', intro: '实时追踪热门话题和行业趋势，帮你抓住内容创作的最佳时机', cost: 12, gradient: 'bg-primary', logo: '/3.png' },
  { id: 4, name: '数据洞察智能体', tag: '数据 / 分析', intro: '深度分析用户行为数据，为内容策略提供科学依据', cost: 12, gradient: 'bg-primary', logo: '/4.png' },
  { id: 5, name: '脚本创作智能体', tag: '脚本 / 文案', intro: '自动生成短视频脚本和文案，提高创作效率', cost: 9, gradient: 'bg-primary', logo: '/5.png' },
  { id: 6, name: '自动化助手', tag: '发布 / 自动化', intro: '批量处理内容任务，自动发布和数据追踪', cost: 11, gradient: 'bg-primary', logo: '/6.png' },
];

const plans = [
  { id: 'free' as PlanId, name: '免费版', price: '¥0', cycle: '永久', daily: 50, features: ['每日 50 点', '基础智能体', '标准响应速度'], button: '当前版本 / 已免费' },
  { id: 'monthly' as PlanId, name: '月度版', price: '¥39', cycle: '月', daily: 300, features: ['每日 300 点', '全部智能体', '优先响应', '无广告'], button: '立即开通 / 续费' },
  { id: 'yearly' as PlanId, name: '年费版', price: '¥365', cycle: '年', daily: 500, features: ['每日 500 点', '全部智能体', '极速响应', '专属客服'], button: '立即开通', recommended: true, sub: '≈ ¥30.4 / 月' },
];

const pointPacks = [
  { name: '实验包', points: 100, price: '¥9.9' },
  { name: '标准包', points: 500, price: '¥39' },
  { name: '超值包', points: 1200, price: '¥89', recommended: true },
  { name: '豪华包', points: 3000, price: '¥199' },
];

const menu = [
  { view: 'market' as View, label: '智能体广场', icon: Boxes },
  { view: 'pricing' as View, label: '套餐订阅', icon: Wallet },
  { view: 'orders' as View, label: '订单记录', icon: ReceiptText },
];

const initialRecords: RecordItem[] = [
  { time: '今天 16:42', agent: '爆款选题策划师', points: 8, type: '对话', remaining: 942 },
  { time: '今天 15:10', agent: 'PPT 大纲生成器', points: 12, type: '生成', remaining: 950 },
  { time: '昨天 21:05', agent: '代码问题诊断师', points: 10, type: '插件', remaining: 962 },
  { time: '本周一 09:33', agent: '小红书种草助手', points: 6, type: '对话', remaining: 972 },
];

const initialChatHistory: ChatHistoryItem[] = [
  { id: 1, agentId: 1, agentName: '爆款选题策划师', title: '我想做一个 AI 工具类账号，帮我找 5 个容易涨粉的选题', time: '今天' },
  { id: 2, agentId: 2, agentName: 'PPT 大纲生成器', title: '帮我生成一份关于 AI 对教育行业影响的演示大纲', time: '昨天' },
  { id: 3, agentId: 4, agentName: '小红书种草助手', title: '生成一篇关于护肤品的种草爆款笔记', time: '昨天' },
  { id: 4, agentId: 7, agentName: '短视频脚本导演', title: '写一个 30 秒的产品介绍短视频脚本', time: '3天前' },
  { id: 5, agentId: 3, agentName: '代码问题诊断师', title: 'React hooks 报错 Cannot read properties', time: '上周' },
];

const initialOrders: OrderItem[] = [
  { time: '2026-05-13 20:12', type: '点数', amount: '¥39', status: '已支付', id: 'IDR202605132012' },
  { time: '2026-05-01 10:28', type: '套餐', amount: '¥39', status: '已支付', id: 'IDR202605011028' },
  { time: '2026-04-18 18:44', type: '点数', amount: '¥9.9', status: '已支付', id: 'IDR202604181844' },
  { time: '2026-04-02 12:18', type: '套餐', amount: '¥365', status: '已支付', id: 'IDR202604021218' },
  { time: '2026-03-28 09:45', type: '点数', amount: '¥89', status: '已支付', id: 'IDR202603280945' },
  { time: '2026-03-12 22:06', type: '点数', amount: '¥199', status: '已支付', id: 'IDR202603122206' },
  { time: '2026-02-28 15:30', type: '套餐', amount: '¥39', status: '已取消', id: 'IDR202602281530' },
  { time: '2026-02-14 11:11', type: '点数', amount: '¥39', status: '已支付', id: 'IDR202602141111' },
  { time: '2026-01-30 19:26', type: '点数', amount: '¥9.9', status: '已支付', id: 'IDR202601301926' },
  { time: '2026-01-08 08:52', type: '套餐', amount: '¥365', status: '已支付', id: 'IDR202601080852' },
  { time: '2025-12-22 23:14', type: '点数', amount: '¥89', status: '待支付', id: 'IDR202512222314' },
  { time: '2025-12-05 10:03', type: '点数', amount: '¥39', status: '已支付', id: 'IDR202512051003' },
  { time: '2025-11-28 18:40', type: '套餐', amount: '¥39', status: '已支付', id: 'IDR202511281840' },
  { time: '2025-11-13 14:22', type: '点数', amount: '¥199', status: '已支付', id: 'IDR202511131422' },
  { time: '2025-10-29 09:17', type: '点数', amount: '¥9.9', status: '已取消', id: 'IDR202510290917' },
  { time: '2025-10-08 21:35', type: '套餐', amount: '¥365', status: '已支付', id: 'IDR202510082135' },
  { time: '2025-09-21 16:05', type: '点数', amount: '¥89', status: '已支付', id: 'IDR202509211605' },
  { time: '2025-09-02 07:48', type: '点数', amount: '¥39', status: '待支付', id: 'IDR202509020748' },
  { time: '2025-08-18 13:26', type: '套餐', amount: '¥39', status: '已支付', id: 'IDR202508181326' },
  { time: '2025-08-01 20:01', type: '点数', amount: '¥199', status: '已支付', id: 'IDR202508012001' },
  { time: '2025-07-20 12:44', type: '点数', amount: '¥39', status: '已支付', id: 'IDR202507201244' },
  { time: '2025-07-03 17:09', type: '套餐', amount: '¥365', status: '已支付', id: 'IDR202507031709' },
  { time: '2025-06-18 23:58', type: '点数', amount: '¥89', status: '已支付', id: 'IDR202506182358' },
  { time: '2025-06-01 08:21', type: '点数', amount: '¥9.9', status: '已取消', id: 'IDR202506010821' },
  { time: '2025-05-14 15:47', type: '套餐', amount: '¥39', status: '待支付', id: 'IDR202505141547' },
  { time: '2025-05-01 10:18', type: '点数', amount: '¥199', status: '已支付', id: 'IDR202505011018' },
];

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [view, setView] = useState<View>('market');
  const [selectedAgent, setSelectedAgent] = useState<Agent>(agents[0]);
  const [currentPlan, setCurrentPlan] = useState<PlanId>('free');
  const [dailyPoints, setDailyPoints] = useState(50);
  const [rechargePoints, setRechargePoints] = useState(900);
  const [records, setRecords] = useState<RecordItem[]>(initialRecords);
  const [orders, setOrders] = useState<OrderItem[]>(initialOrders);
  const [prompt, setPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>(initialChatHistory);
  const [currentHistoryId, setCurrentHistoryId] = useState<number | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [personaLibrary, setPersonaLibrary] = useState<PersonaLibrary | null>(null);
  const [personaEnabled, setPersonaEnabled] = useState(true);
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [showPointsDetailModal, setShowPointsDetailModal] = useState(false);
  const [orderTypeFilter, setOrderTypeFilter] = useState('全部类型');
  const [orderStatusFilter, setOrderStatusFilter] = useState('全部状态');
  const [openOrderFilter, setOpenOrderFilter] = useState<'type' | 'status' | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: '你好，我是爆款选题策划师。告诉我你的行业、平台和目标人群，我会帮你生成一组选题方向。' },
    { role: 'user', text: '我想做一个 AI 工具类账号，帮我找 5 个容易涨粉的选题。' },
    { role: 'ai', text: '可以，从效率提升、真实案例、工具测评、避坑指南和工作流模板五个方向切入。推荐先做「普通人如何用 AI 每天省 2 小时」这一组。' },
  ]);

  const totalPoints = dailyPoints + rechargePoints;
  const activePlan = plans.find((plan) => plan.id === currentPlan) ?? plans[0];
  const visibleView: View = view === 'chat' ? 'chat' : view;
  const filteredOrders = orders.filter((order) => {
    const typeMatched = orderTypeFilter === '全部类型' || order.type === orderTypeFilter;
    const statusMatched = orderStatusFilter === '全部状态' || order.status === orderStatusFilter;
    return typeMatched && statusMatched;
  });

  useEffect(() => {
    setOrders((items) => items.map((item) => item.status.includes('开票') ? { ...item, status: '已支付' } : item));
    setOrderStatusFilter((value) => value.includes('开票') ? '全部状态' : value);
  }, []);

  const pageTitle = useMemo(() => {
    const titles: Record<View, string> = {
      market: '智能体广场',
      pricing: '套餐订阅',
      records: '点数消耗记录',
      orders: '我的订单',
      settings: '账号设置',
      chat: selectedAgent.name,
    };
    return titles[visibleView];
  }, [selectedAgent.name, visibleView]);

  if (!isAuthenticated) {
    return (
      <LandingView
        onEnter={(target) => {
          if (target) setView(target);
          setIsAuthenticated(true);
        }}
      />
    );
  }

  function openChat(agent: Agent) {
    const newId = Date.now();
    setSelectedAgent(agent);
    setMessages([{ role: 'ai', text: `你好，我是${agent.name}。告诉我你的需求，我会帮你生成可执行方案。` }]);
    setCurrentHistoryId(newId);
    setChatHistory((prev) => [
      { id: newId, agentId: agent.id, agentName: agent.name, title: '新对话', time: '刚刚' },
      ...prev,
    ]);
    setView('chat');
  }

  function sendMessage() {
    const content = prompt.trim();
    if (!content) return;
    const cost = selectedAgent.cost;
    if (cost > totalPoints) {
      setMessages((items) => [...items, { role: 'user', text: content }, { role: 'ai', text: '当前点数不足，请先充值点数或升级套餐后继续使用。' }]);
      setPrompt('');
      return;
    }
    const dailyDeduct = Math.min(dailyPoints, cost);
    const rechargeDeduct = cost - dailyDeduct;
    const nextDaily = dailyPoints - dailyDeduct;
    const nextRecharge = rechargePoints - rechargeDeduct;
    setDailyPoints(nextDaily);
    setRechargePoints(nextRecharge);
    setRecords((items) => [
      { time: '刚刚', agent: selectedAgent.name, points: cost, type: '对话', remaining: nextDaily + nextRecharge },
      ...items,
    ]);
    if (currentHistoryId !== null && !messages.some((m) => m.role === 'user')) {
      setChatHistory((prev) =>
        prev.map((item) =>
          item.id === currentHistoryId
            ? { ...item, title: content.length > 28 ? content.slice(0, 28) + '…' : content }
            : item
        )
      );
    }
    setMessages((items) => [
      ...items,
      { role: 'user', text: content },
      { role: 'ai', text: `已收到，我会基于「${content.slice(0, 22)}${content.length > 22 ? '…' : ''}」生成可执行方案。你可以继续补充平台、行业和目标用户，我会同步优化。` },
    ]);
    setPrompt('');
  }

  function buyPlan(planId: PlanId) {
    const plan = plans.find((item) => item.id === planId) ?? plans[0];
    setCurrentPlan(planId);
    setDailyPoints(plan.daily);
    setOrders((items) => [
      { time: '刚刚', type: '套餐', amount: plan.price, status: '已支付', id: `IDR${Date.now()}` },
      ...items,
    ]);
  }

  function buyPack(pack: (typeof pointPacks)[number]) {
    setRechargePoints((value) => value + pack.points);
    setOrders((items) => [
      { time: '刚刚', type: '点数', amount: pack.price, status: '已支付', id: `IDR${Date.now()}` },
      ...items,
    ]);
  }

  return (
    <main className="flex min-h-screen overflow-x-hidden bg-canvas text-textPrimary">
      <aside className={cn('fixed left-0 top-0 z-20 hidden h-screen flex-col border-r border-white/5 bg-sidebar py-5 transition-all duration-300 md:flex', sidebarCollapsed ? 'w-20 px-3' : 'w-60 px-4')}>
        <div className={cn('mb-5 flex shrink-0 items-center', sidebarCollapsed ? 'justify-center' : 'justify-between')}>
          <div className="flex items-center gap-2">
            <img src="/logo-icon.png" alt="Ideora" className="h-8 w-auto shrink-0 object-contain" />
            {!sidebarCollapsed && <span className="text-lg font-bold tracking-tight text-white">Ideora</span>}
          </div>
          <button
            onClick={() => setSidebarCollapsed((v) => !v)}
            className={cn('grid h-8 w-8 place-items-center rounded-xl text-textSecondary hover:bg-white/5 hover:text-white', sidebarCollapsed && 'absolute left-full ml-2 bg-sidebar shadow-xl')}
            aria-label={sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        <nav className="shrink-0 space-y-1">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = view === item.view || (view === 'chat' && item.view === 'market');
            return (
              <button
                key={item.view}
                onClick={() => setView(item.view)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
                  sidebarCollapsed && 'justify-center px-0',
                  active ? 'bg-primary text-white shadow-glow' : 'text-textSecondary hover:bg-white/5 hover:text-white',
                )}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon size={18} />
                {!sidebarCollapsed && item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-8 flex min-h-0 flex-1 flex-col overflow-y-auto">
        {!sidebarCollapsed && chatHistory.length > 0 && (
          <div className="flex-1 pb-2">
            <div className="mb-1 px-2 text-[11px] font-medium uppercase tracking-wider text-textSecondary">历史对话</div>
            <div className="space-y-0.5">
              {chatHistory.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    const agent = agents.find((a) => a.id === item.agentId);
                    if (agent) { setSelectedAgent(agent); setCurrentHistoryId(item.id); setView('chat'); }
                  }}
                  className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-white/5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs leading-5 text-textPrimary/80">{item.title}</div>
                    <div className="text-[10px] text-textSecondary">{item.agentName} · {item.time}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        {!sidebarCollapsed && (
          <div className="mt-auto flex shrink-0 items-center justify-between rounded-xl bg-white/5 px-3 py-2.5">
            <div>
              <div className="text-[10px] text-textSecondary">可用点数</div>
              <div className="text-sm font-bold text-white">{totalPoints.toLocaleString()} <span className="text-xs font-normal text-textSecondary">点</span></div>
            </div>
            <button onClick={() => setShowRechargeModal(true)} className="text-[10px] text-primary hover:text-[#6B5BFF]">充值</button>
          </div>
        )}
        </div>

        <div className="relative mt-2 shrink-0">
          {showUserMenu && (
            <div className={cn('absolute z-30 rounded-xl border border-white/8 bg-[#1a1f2e] p-1 shadow-xl', sidebarCollapsed ? 'bottom-0 left-full ml-2 w-40' : 'bottom-full mb-2 w-full')}>
              <button
                onClick={() => { setView('settings'); setShowUserMenu(false); }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-textSecondary hover:bg-white/5 hover:text-white"
              >
                <Settings size={15} />
                账号设置
              </button>
              <button
                onClick={() => { setIsAuthenticated(false); setShowUserMenu(false); }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-textSecondary hover:bg-white/5 hover:text-white"
              >
                <LogOut size={15} />
                退出登录
              </button>
            </div>
          )}
          <div className={cn('flex rounded-2xl bg-black/20 p-3', sidebarCollapsed ? 'items-center justify-center' : 'items-center justify-between')}>
            <div className="flex items-center gap-3">
              <button onClick={() => setShowUserMenu((v) => !v)} className="grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-bold" aria-label="账号菜单">I</button>
              {!sidebarCollapsed && <div>
                <div className="text-sm font-medium">Ideora 用户</div>
                <div className="text-xs text-textSecondary">creator@ideora.ai</div>
              </div>}
            </div>
            {!sidebarCollapsed && (
              <button onClick={() => setShowUserMenu((v) => !v)} className="text-textSecondary hover:text-white" aria-label="设置">
                <MoreHorizontal size={18} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setMobileSidebarOpen(false)}>
          <aside className="flex h-[100dvh] w-[min(18rem,calc(100vw-1rem))] flex-col overflow-y-auto border-r border-white/8 bg-sidebar px-4 py-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex shrink-0 items-center justify-between">
              <div className="flex items-center gap-2">
                <img src="/logo-icon.png" alt="Ideora" className="h-8 w-auto shrink-0 object-contain" />
                <span className="text-lg font-bold tracking-tight text-white">Ideora</span>
              </div>
              <button onClick={() => setMobileSidebarOpen(false)} className="text-textSecondary hover:text-white">
                <X size={20} />
              </button>
            </div>
            <nav className="shrink-0 space-y-1">
              {menu.map((item) => {
                const Icon = item.icon;
                const active = view === item.view || (view === 'chat' && item.view === 'market');
                return (
                  <button
                    key={item.view}
                    onClick={() => {
                      setView(item.view);
                      setMobileSidebarOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
                      active ? 'bg-primary text-white shadow-glow' : 'text-textSecondary hover:bg-white/5 hover:text-white',
                    )}
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            {chatHistory.length > 0 && (
              <div className="mt-8 min-h-0 flex-1 overflow-y-auto">
                <div className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-textSecondary">历史对话</div>
                <div className="space-y-1">
                  {chatHistory.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        const agent = agents.find((a) => a.id === item.agentId);
                        if (agent) {
                          setSelectedAgent(agent);
                          setCurrentHistoryId(item.id);
                          setView('chat');
                          setMobileSidebarOpen(false);
                        }
                      }}
                      className="flex w-full items-start rounded-lg px-2 py-2 text-left hover:bg-white/5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs leading-5 text-textPrimary/80">{item.title}</div>
                        <div className="text-[10px] text-textSecondary">{item.agentName} · {item.time}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-auto shrink-0 space-y-2 pt-6">
              <div className="rounded-xl bg-white/5 px-3 py-2.5">
                <div className="text-[10px] text-textSecondary">可用点数</div>
                <div className="text-sm font-bold text-white">{totalPoints.toLocaleString()} <span className="text-xs font-normal text-textSecondary">点</span></div>
                <button onClick={() => { setShowRechargeModal(true); setMobileSidebarOpen(false); }} className="mt-2 text-[10px] text-primary hover:text-[#6B5BFF]">充值</button>
              </div>
              <div className="relative">
                {showUserMenu && (
                  <div className="absolute bottom-full mb-2 w-full rounded-xl border border-white/8 bg-[#1a1f2e] p-1 shadow-xl">
                    <button
                      onClick={() => { setView('settings'); setShowUserMenu(false); setMobileSidebarOpen(false); }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-textSecondary hover:bg-white/5 hover:text-white"
                    >
                      <Settings size={15} />
                      账号设置
                    </button>
                    <button
                      onClick={() => { setIsAuthenticated(false); setShowUserMenu(false); setMobileSidebarOpen(false); }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-textSecondary hover:bg-white/5 hover:text-white"
                    >
                      <LogOut size={15} />
                      退出登录
                    </button>
                  </div>
                )}
              <div className="flex items-center justify-between rounded-2xl bg-black/20 p-3">
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-bold">I</div>
                  <div>
                    <div className="text-sm font-medium text-white">Ideora 用户</div>
                    <div className="text-xs text-textSecondary">creator@ideora.ai</div>
                  </div>
                </div>
                <button onClick={() => setShowUserMenu((v) => !v)} className="text-textSecondary hover:text-white" aria-label="设置">
                  <MoreHorizontal size={18} />
                </button>
              </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      <section className={cn('min-h-screen min-w-0 flex-1 overflow-x-hidden px-3 py-5 transition-all duration-300 sm:px-6 md:py-7 lg:px-8', sidebarCollapsed ? 'md:ml-20' : 'md:ml-60')}>
        <div className="mx-auto w-full max-w-7xl min-w-0">
          <header className={cn('flex flex-col gap-5 md:flex-row md:items-center md:justify-between', visibleView === 'chat' ? 'mb-4' : 'mb-7')}>
            <button onClick={() => setMobileSidebarOpen(true)} className="grid h-12 w-12 place-items-center rounded-2xl bg-panel text-white min-[390px]:h-14 min-[390px]:w-14 md:hidden">
              <Menu size={24} />
            </button>
            <div className="flex min-w-0 items-end justify-between gap-2 min-[390px]:gap-4 md:block">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-[0.18em] text-primary min-[390px]:tracking-[0.24em] sm:text-xs sm:tracking-[0.3em]">ideora workspace</div>
                <h1 className="mt-2 truncate text-[clamp(1.75rem,8.5vw,2.25rem)] font-black leading-none tracking-tight text-white md:text-3xl md:font-bold">{pageTitle}</h1>
              </div>
              <div className="flex max-w-[48%] shrink-0 items-center gap-2 rounded-2xl border border-white/8 bg-panel px-3 py-2 text-[13px] text-textSecondary min-[390px]:gap-3 min-[390px]:px-4 min-[390px]:text-sm md:hidden">
                <button
                  onClick={() => setShowPointsDetailModal(true)}
                  className="flex min-w-0 items-center gap-1.5 hover:text-white min-[390px]:gap-2"
                >
                  <Zap size={16} className="shrink-0 text-primary" />
                  <span className="truncate font-semibold">{totalPoints.toLocaleString()} 点</span>
                </button>
                <div className="h-4 w-px bg-white/10" />
                <button onClick={() => setShowRechargeModal(true)} className="shrink-0 font-semibold text-primary hover:text-[#6B5BFF]">充值</button>
              </div>
            </div>
            <div className="hidden items-center gap-3 rounded-full border border-white/8 bg-panel px-4 py-2 text-sm text-textSecondary md:flex">
              <button
                onClick={() => setShowPointsDetailModal(true)}
                className="flex items-center gap-3 hover:text-white"
              >
                <Zap size={16} className="text-primary" />
                <span>{totalPoints.toLocaleString()} 点</span>
              </button>
              <div className="h-4 w-px bg-white/10" />
              <button onClick={() => setShowRechargeModal(true)} className="font-medium text-primary hover:text-[#6B5BFF]">充值</button>
            </div>
          </header>
          <div className={cn('pointer-events-none fixed bottom-0 right-0 top-0 z-0', sidebarCollapsed ? 'left-0 md:left-20' : 'left-0 md:left-60')}>
            <DotField
              dotRadius={1.5}
              dotSpacing={14}
              cursorRadius={500}
              cursorForce={0.1}
              bulgeOnly
              bulgeStrength={67}
              glowRadius={160}
              sparkle={false}
              waveAmplitude={0}
              gradientFrom="rgba(79, 57, 246, 0.35)"
              gradientTo="rgba(111, 91, 255, 0.25)"
              glowColor="transparent"
            />
          </div>
          {visibleView === 'market' && (
            <section className="relative z-10 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex min-w-0 flex-1 basis-full items-center gap-3 rounded-2xl border border-white/8 bg-panel px-4 py-3 text-textSecondary sm:min-w-[320px] sm:basis-auto">
                  <Search size={18} />
                  <input className="w-full bg-transparent text-sm outline-none placeholder:text-textSecondary" placeholder="搜索智能体名称 / 标签" />
                </div>
                {['全部', '热门', '最新', '免费'].map((filter, index) => (
                  <button key={filter} className={cn('rounded-2xl px-4 py-3 text-sm transition', index === 0 ? 'bg-primary text-white' : 'bg-panel text-textSecondary hover:text-white')}>
                    {filter}
                  </button>
                ))}
              </div>

              <div className="relative z-10 grid grid-cols-1 gap-5 xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2">
                {agents.map((agent) => (
                  <BorderGlow
                    key={agent.id}
                    className="group cursor-pointer transition hover:-translate-y-1"
                    edgeSensitivity={30}
                    glowColor="248 93 65"
                    backgroundColor="#120F17"
                    borderRadius={28}
                    glowRadius={40}
                    glowIntensity={1}
                    coneSpread={25}
                    animated={agent.hot}
                    colors={['#4F39F6', '#4F39F6', '#4F39F6']}
                  >
                    <article
                      onClick={() => agent.id === 1 && openChat(agent)}
                      className={cn(
                        'flex min-h-[320px] flex-col rounded-[28px] p-5 transition',
                        agent.id === 1 ? 'cursor-pointer' : 'cursor-not-allowed opacity-60',
                      )}
                    >
                      <div className="mb-5 flex items-start justify-between">
                        <div className="grid h-14 w-14 place-items-center overflow-visible text-white">
                          <img src={agent.logo} alt={agent.name} className="h-full w-full object-contain" />
                        </div>
                        {agent.id === 1
                          ? agent.hot && <span className="rounded-full bg-orange-500/15 px-3 py-1 text-xs text-orange-300">热门</span>
                          : <span className="rounded-full bg-white/8 px-3 py-1 text-xs text-textSecondary">待开发</span>}
                      </div>
                      <h3 className="text-lg font-semibold text-white">{agent.name}</h3>
                      <div className="mt-2 inline-flex self-start rounded-full bg-white/5 px-3 py-1 text-xs text-[#C9C2FF]">{agent.tag}</div>
                      <p className="mt-3 text-sm leading-6 text-textSecondary">{agent.intro}</p>
                      <div className="mt-auto flex items-center justify-between pt-5">
                        <span className="text-sm text-textSecondary">{agent.cost ? `每次对话 ${agent.cost} 点` : '免费'}</span>
                        {agent.id === 1 ? (
                          <button
                            onClick={(event) => { event.stopPropagation(); openChat(agent); }}
                            className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-[#432DD7]"
                          >
                            立即聊天
                          </button>
                        ) : (
                          <button
                            disabled
                            className="cursor-not-allowed rounded-xl bg-white/5 px-4 py-2 text-sm font-medium text-textSecondary"
                          >
                            敬请期待
                          </button>
                        )}
                      </div>
                    </article>
                  </BorderGlow>
                ))}
              </div>
            </section>
          )}

          {visibleView === 'chat' && (
            <section className="h-[calc(100dvh-204px)] min-h-[420px] md:h-[calc(100dvh-150px)] md:min-h-0">
              <div className="flex h-full min-h-0 flex-col rounded-2xl border border-white/8 bg-panel sm:rounded-3xl">
                <div className="flex flex-col gap-3 border-b border-white/8 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <div className="grid h-10 w-10 shrink-0 place-items-center overflow-visible text-white sm:h-12 sm:w-12">
                      <img src={selectedAgent.logo} alt={selectedAgent.name} className="h-full w-full object-contain" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-white">{selectedAgent.name}</div>
                      <div className="truncate text-sm text-textSecondary">{selectedAgent.intro}</div>
                    </div>
                  </div>
                  <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                    <button
                      onClick={() => setShowPersonaModal(true)}
                      className={cn(
                        'flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition',
                        personaLibrary && personaEnabled && currentPlan !== 'free'
                          ? 'bg-primary text-white hover:bg-[#432DD7]'
                          : 'bg-white text-gray-900 hover:bg-gray-100',
                      )}
                    >
                      <Library size={15} />
                      个人定位库
                      {currentPlan === 'free' && <Lock size={13} className="opacity-50" />}
                    </button>
                    <button onClick={() => setView('market')} className="rounded-xl bg-white px-3 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100">
                      返回广场
                    </button>
                  </div>
                </div>

                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3 sm:space-y-5 sm:p-6">
                  {messages.map((message, index) => (
                    <div key={`${message.role}-${index}`} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                      <div className={cn('max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[72%] sm:rounded-3xl sm:px-5 sm:py-4', message.role === 'user' ? 'bg-primary/80 text-white' : 'bg-[#252C3A] text-textPrimary')}>
                        {message.text}
                        {message.role === 'ai' && index === 2 && (
                          <pre className="mt-4 overflow-x-auto rounded-2xl bg-black/30 p-4 text-xs text-[#E2DEFF]"><code>{`选题公式：\n目标人群 + 痛点场景 + AI 解决结果\n例：普通运营如何用 AI 每天多产出 3 条内容`}</code></pre>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/8 p-3 sm:p-5">
                  {personaLibrary && personaEnabled && currentPlan !== 'free' && (
                    <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-xs text-primary">
                      <Library size={13} />
                      <span className="flex-1 truncate">已启用定位库：{personaLibrary.content.slice(0, 60)}{personaLibrary.content.length > 60 ? '…' : ''}</span>
                      <button onClick={() => setShowPersonaModal(true)} className="ml-2 shrink-0 font-medium text-[#C9C2FF] hover:text-white">去关闭</button>
                    </div>
                  )}
                  <div className="rounded-2xl bg-[#151A24] p-3">
                    <input value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') sendMessage(); }} placeholder="输入你的问题或提示词" className="w-full bg-transparent px-2 py-1 text-sm outline-none placeholder:text-textSecondary" />
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/8 pt-3">
                      <span className="text-xs text-textSecondary">预计消耗 {selectedAgent.cost} 点</span>
                      <button onClick={sendMessage} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-white hover:bg-[#432DD7]">
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {visibleView === 'pricing' && (
            <section className="space-y-8">
              <div>
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-xl font-semibold text-white">订阅套餐</h2>
                  <button onClick={() => setShowPointsDetailModal(true)} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-gray-100">点数详情</button>
                </div>
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                  {plans.map((plan) => (
                    <BorderGlow
                      key={plan.id}
                      className="min-h-[520px] transition hover:-translate-y-1 sm:min-h-[620px]"
                      backgroundColor="#120F17"
                      borderRadius={28}
                      glowRadius={48}
                      glowIntensity={1.2}
                      fillOpacity={0.5}
                      animated={plan.recommended}
                    >
                      <article className="relative flex min-h-[520px] flex-col p-5 sm:min-h-[620px] sm:p-6">
                        {plan.recommended && <span className="absolute right-5 top-5 rounded-full bg-primary px-3 py-1 text-xs text-white">省 30%</span>}
                        <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
                        <div className="mt-5 flex items-end gap-2">
                          <span className="text-4xl font-bold text-white">{plan.price}</span>
                          <span className="pb-1 text-textSecondary">/ {plan.cycle}</span>
                        </div>
                        {plan.sub && <div className="mt-2 text-sm text-[#C9C2FF]">{plan.sub}</div>}
                        <ul className="mt-6 space-y-3 text-sm text-textSecondary">
                          {plan.features.map((feature) => <li key={feature} className="flex items-center gap-2"><ShieldCheck size={16} className="text-primary" />{feature}</li>)}
                        </ul>
                        <button onClick={() => buyPlan(plan.id)} className={cn('mt-auto w-full rounded-2xl px-4 py-3 text-sm font-semibold', currentPlan === plan.id ? 'bg-white/8 text-textSecondary' : 'bg-primary text-white hover:bg-[#432DD7]')}>{currentPlan === plan.id ? '当前版本' : plan.button}</button>
                      </article>
                    </BorderGlow>
                  ))}
                </div>
              </div>

            </section>
          )}

          {visibleView === 'records' && (
            <TableShell title="时间倒序列表" tabs={['全部', '今日', '本周', '本月']}>
              <div className="min-w-[760px] grid grid-cols-[1.2fr_1.2fr_0.8fr_0.8fr_1fr] border-b border-white/8 px-5 py-3 text-sm text-textSecondary">
                <span>时间</span><span>智能体</span><span>消耗点数</span><span>类型</span><span>剩余点数</span>
              </div>
              {records.map((record) => (
                <div key={`${record.time}-${record.agent}`} className="min-w-[760px] grid grid-cols-[1.2fr_1.2fr_0.8fr_0.8fr_1fr] px-5 py-4 text-sm text-textPrimary odd:bg-white/[0.02]">
                  <span>{record.time}</span><span>{record.agent}</span><span className="text-orange-300">-{record.points}</span><span>{record.type}</span><span>{record.remaining}</span>
                </div>
              ))}
            </TableShell>
          )}

          {visibleView === 'orders' && (
            <TableShell
              title="订单列表"
              actions={(
                <div className="flex flex-wrap items-center gap-3 sm:pr-2">
                  <DropdownFilter
                    value={orderTypeFilter}
                    options={['全部类型', '套餐', '点数']}
                    open={openOrderFilter === 'type'}
                    onToggle={() => setOpenOrderFilter(openOrderFilter === 'type' ? null : 'type')}
                    onChange={(value) => { setOrderTypeFilter(value); setOpenOrderFilter(null); }}
                  />
                  <DropdownFilter
                    value={orderStatusFilter}
                    options={['全部状态', '已支付', '待支付', '已取消']}
                    open={openOrderFilter === 'status'}
                    onToggle={() => setOpenOrderFilter(openOrderFilter === 'status' ? null : 'status')}
                    onChange={(value) => { setOrderStatusFilter(value); setOpenOrderFilter(null); }}
                  />
                </div>
              )}
            >
              <div className="space-y-3 p-4 md:hidden">
                {filteredOrders.map((order) => (
                  <article key={order.id} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div>
                        <div className="text-lg font-semibold text-white">{order.amount}</div>
                        <div className="mt-1 text-xs text-textSecondary">{order.time}</div>
                      </div>
                      <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', order.status === '已支付' ? 'bg-emerald-500/10 text-emerald-300' : order.status === '待支付' ? 'bg-orange-500/10 text-orange-300' : 'bg-white/8 text-textSecondary')}>{order.status}</span>
                    </div>
                    <div className="space-y-2 rounded-xl bg-black/15 p-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-textSecondary">订单类型</span>
                        <span className="text-white">{order.type}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-textSecondary">订单号</span>
                        <span className="break-all text-right text-white">{order.id}</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <button onClick={() => setSelectedOrder(order)} className="flex-1 rounded-xl bg-white/10 py-2.5 text-sm font-semibold text-white hover:bg-white/15">查看详情</button>
                      {order.status === '待支付' && <button className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-white hover:bg-[#432DD7]">去支付</button>}
                    </div>
                  </article>
                ))}
              </div>
              <div className="hidden md:block">
                <div className="min-w-[860px] grid grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr_1.4fr_1fr] border-b border-white/8 px-5 py-3 text-sm text-textSecondary">
                  <span>时间</span><span>类型</span><span>金额</span><span>状态</span><span>订单号</span><span>操作</span>
                </div>
                <div className="max-h-[520px] overflow-y-auto sm:h-[calc(100dvh-300px)] sm:max-h-none">
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="min-w-[860px] grid grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr_1.4fr_1fr] px-5 py-4 text-sm text-textPrimary odd:bg-white/[0.02]">
                      <span>{order.time}</span><span>{order.type}</span><span>{order.amount}</span><span className={cn(order.status === '已支付' ? 'text-emerald-300' : order.status === '待支付' ? 'text-orange-300' : order.status === '已取消' ? 'text-textSecondary' : 'text-[#C9C2FF]')}>{order.status}</span><span>{order.id}</span>
                      <span className="flex gap-3 text-[#C9C2FF]">
                        <button onClick={() => setSelectedOrder(order)}>查看详情</button>
                        {order.status === '待支付' && <button className="text-orange-300">去支付</button>}
                        {order.status === '已取消' && <span className="text-textSecondary">--</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </TableShell>
          )}

          {visibleView === 'settings' && <SettingsView />}
        </div>
      </section>
      {showRechargeModal && (
        <RechargeModal onClose={() => setShowRechargeModal(false)} onBuy={buyPack} />
      )}
      {showPointsDetailModal && (
        <PointsDetailModal
          dailyPoints={dailyPoints}
          rechargePoints={rechargePoints}
          totalPoints={totalPoints}
          onClose={() => setShowPointsDetailModal(false)}
        />
      )}
      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
      {showPersonaModal && (
        <PersonaModal
          isPremium={currentPlan !== 'free'}
          initial={personaLibrary}
          enabled={personaEnabled}
          onClose={() => setShowPersonaModal(false)}
          onSave={(data, enabled) => { setPersonaLibrary(data); setPersonaEnabled(enabled); setShowPersonaModal(false); }}
          onUpgrade={() => { setShowPersonaModal(false); setView('pricing'); }}
        />
      )}
    </main>
  );
}

function LandingView({ onEnter }: { onEnter: (target?: View) => void }) {
  const [showLogin, setShowLogin] = useState(false);
  const [pendingView, setPendingView] = useState<View | undefined>(undefined);
  const openLogin = (target?: View) => {
    setPendingView(target);
    setShowLogin(true);
  };
  return (
    <main className="relative min-h-screen overflow-hidden bg-canvas text-textPrimary">
      <div className="absolute inset-0">
        <Prism
          height={3.5}
          baseWidth={5.5}
          animationType="rotate"
          glow={1}
          noise={0.5}
          transparent={true}
          scale={3.6}
          hueShift={0}
          colorFrequency={1}
          hoverStrength={2}
          inertia={0.05}
          bloom={1}
          timeScale={0.5}
        />
      </div>
      <section className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-5 sm:px-8 sm:py-7">
        <header className="flex items-center justify-between gap-3 rounded-3xl bg-white/10 px-4 py-3 backdrop-blur-2xl backdrop-saturate-150 sm:rounded-full sm:px-7 sm:py-4">
          <div className="flex items-center gap-3">
            <img src="/logo-icon.png" alt="Ideora" className="h-10 w-auto shrink-0 object-contain" />
            <span className="text-xl font-bold tracking-tight text-white sm:text-2xl">Ideora</span>
          </div>
          <nav className="hidden items-center gap-8 text-base text-white/85 md:flex">
            <button onClick={() => openLogin('market')} className="transition hover:text-white">智能体广场</button>
            <button onClick={() => openLogin('pricing')} className="transition hover:text-white">套餐价格</button>
          </nav>
          <button onClick={() => openLogin()} className="shrink-0 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-canvas hover:bg-white/90 sm:px-7 sm:py-3 sm:text-base">
            开始使用
          </button>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center py-16 text-center sm:py-0">
          <h1 className="flex max-w-5xl flex-col items-center gap-3 text-4xl font-black tracking-tight text-white sm:gap-[16px] sm:text-5xl md:text-7xl">
            <span>告别选题焦虑，</span>
            <span>让灵感秒变爆款内容</span>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/80 sm:text-lg md:text-xl">
            从灵感发散、选题策划到内容框架，一站式解决你的创作难题
          </p>
          <div className="mt-10 flex w-full flex-col items-stretch justify-center gap-4 sm:mt-12 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
            <button
              onClick={() => openLogin()}
              className="rounded-2xl bg-white px-8 py-4 text-base font-semibold text-canvas hover:bg-white/90 sm:px-10 sm:py-5 sm:text-lg"
            >
              开始使用
            </button>
            <button
              onClick={() => openLogin('market')}
              className="rounded-2xl bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur-xl hover:bg-white/20 sm:px-10 sm:py-5 sm:text-lg"
            >
              查看智能体广场
            </button>
          </div>
        </div>
      </section>
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSuccess={() => {
            setShowLogin(false);
            onEnter(pendingView);
          }}
        />
      )}
    </main>
  );
}

function RechargeModal({ onClose, onBuy }: { onClose: () => void; onBuy: (pack: (typeof pointPacks)[number]) => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm" onClick={onClose}>
      <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/8 bg-[#161A23] p-5 shadow-2xl sm:p-9" onClick={(e) => e.stopPropagation()}>
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">充值点数</h2>
            <p className="mt-1 text-sm text-textSecondary">点数永久有效，可叠加，优先扣套餐每日额度</p>
          </div>
          <button onClick={onClose} className="text-textSecondary hover:text-white"><X size={20} /></button>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {pointPacks.map((pack) => (
            <article key={pack.name} className={cn('flex min-h-[190px] flex-col rounded-2xl border bg-white/5 p-6 transition hover:border-primary', pack.recommended ? 'border-primary/60' : 'border-white/8')}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">{pack.name}</h3>
                {pack.recommended && <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs text-[#C9C2FF]">推荐</span>}
              </div>
              <div className="mt-4 text-3xl font-bold text-white">{pack.points} <span className="text-base font-normal text-textSecondary">点</span></div>
              <div className="mt-1 text-sm text-textSecondary">{pack.price}</div>
              <button
                onClick={() => { onBuy(pack); onClose(); }}
                className="mt-4 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-white hover:bg-[#432DD7]"
              >立即购买</button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function PointsDetailModal({
  dailyPoints,
  rechargePoints,
  totalPoints,
  onClose,
}: {
  dailyPoints: number;
  rechargePoints: number;
  totalPoints: number;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'all' | 'consume' | 'gain'>('all');
  const pointRows = [
    { title: '每日免费积分', time: '2026-05-18 00:00', value: '+88', type: 'gain' },
    { title: '智能体对话消耗', time: '2026-05-17 23:59', value: '-8', type: 'consume' },
    { title: '点数充值到账', time: '2026-05-17 20:12', value: '+500', type: 'gain' },
    { title: '积分到期清零', time: '2026-05-16 23:59', value: '-80', type: 'consume' },
    { title: '每日免费积分', time: '2026-05-16 00:00', value: '+80', type: 'gain' },
    { title: '智能体对话消耗', time: '2026-05-15 21:30', value: '-12', type: 'consume' },
    { title: '每日免费积分', time: '2026-05-15 00:00', value: '+88', type: 'gain' },
  ];
  const visibleRows = pointRows.filter((row) => tab === 'all' || row.type === tab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm" onClick={onClose}>
      <div className="flex max-h-[90dvh] w-full max-w-3xl flex-col rounded-3xl bg-[#20242B] p-5 text-textPrimary shadow-2xl sm:h-[82dvh] sm:p-9" onClick={(e) => e.stopPropagation()}>
        <div className="mb-6 flex items-center justify-between sm:mb-8">
          <h2 className="text-2xl font-bold text-white">点数详情</h2>
          <button onClick={onClose} className="text-textSecondary hover:text-white"><X size={22} /></button>
        </div>
        <div className="mb-6 grid grid-cols-2 items-center gap-4 sm:mb-8 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] sm:gap-5">
          <div>
            <div className="text-sm text-textSecondary">剩余点数</div>
            <div className="mt-2 text-lg font-semibold text-white">{totalPoints}</div>
          </div>
          <span className="text-textSecondary">=</span>
          <div>
            <div className="text-sm text-textSecondary">订阅点数</div>
            <div className="mt-2 text-lg font-semibold text-white">{dailyPoints}</div>
          </div>
          <span className="text-textSecondary">+</span>
          <div>
            <div className="text-sm text-textSecondary">充值点数</div>
            <div className="mt-2 text-lg font-semibold text-white">{rechargePoints}</div>
          </div>
          <span className="text-textSecondary">+</span>
          <div>
            <div className="text-sm text-textSecondary">赠送点数</div>
            <div className="mt-2 text-lg font-semibold text-white">88</div>
          </div>
        </div>
        <div className="mb-5 grid grid-cols-3 rounded-xl bg-primary/10 p-1 sm:mb-7">
          {[
            { id: 'all' as const, label: '全部' },
            { id: 'consume' as const, label: '消耗' },
            { id: 'gain' as const, label: '获得' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={cn('rounded-lg py-2 text-sm transition', tab === item.id ? 'bg-primary text-white' : 'text-textSecondary hover:text-white')}
            >{item.label}</button>
          ))}
        </div>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto pr-2">
          {visibleRows.map((row) => (
            <div key={`${row.title}-${row.time}`} className="flex items-center justify-between">
              <div>
                <div className="text-base text-white">{row.title}</div>
                <div className="mt-1 text-sm text-textSecondary">{row.time}</div>
              </div>
              <div className={cn('text-xl font-semibold', row.type === 'gain' ? 'text-[#A79CFF]' : 'text-white')}>{row.value}</div>
            </div>
          ))}
        </div>
        <div className="mt-5 text-center text-xs text-textSecondary sm:mt-8">仅展示近 1 个月明细，数据更新可能有延时</div>
      </div>
    </div>
  );
}

function OrderDetailModal({ order, onClose }: { order: OrderItem; onClose: () => void }) {
  const detailRows = [
    ['订单号', order.id],
    ['订单类型', order.type],
    ['订单金额', order.amount],
    ['支付状态', order.status],
    ['创建时间', order.time],
    ['支付方式', '微信支付'],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm" onClick={onClose}>
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#20242B] p-5 text-textPrimary shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-7 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">订单详情</h2>
            <p className="mt-1 text-sm text-textSecondary">查看本次订单的支付信息</p>
          </div>
          <button onClick={onClose} className="text-textSecondary hover:text-white"><X size={22} /></button>
        </div>
        <div className="mb-6 rounded-2xl bg-primary/10 p-5">
          <div className="text-sm text-textSecondary">实付金额</div>
          <div className="mt-2 text-3xl font-bold text-white">{order.amount}</div>
          <div className="mt-2 inline-flex rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">{order.status}</div>
        </div>
        <div className="rounded-2xl border border-white/8 bg-white/5 p-5">
          {detailRows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between border-b border-white/8 py-3 last:border-b-0">
              <span className="text-sm text-textSecondary">{label}</span>
              <span className="text-sm font-medium text-white">{value}</span>
            </div>
          ))}
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button onClick={onClose} className="flex-1 rounded-xl bg-white/10 py-3 text-sm font-semibold text-white hover:bg-white/15">关闭</button>
          {order.status === '待支付' && <button className="flex-1 rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-[#432DD7]">去支付</button>}
        </div>
      </div>
    </div>
  );
}

const PERSONA_LIMIT = 1000;

function PersonaModal({
  isPremium,
  initial,
  enabled,
  onClose,
  onSave,
  onUpgrade,
}: {
  isPremium: boolean;
  initial: PersonaLibrary | null;
  enabled: boolean;
  onClose: () => void;
  onSave: (data: PersonaLibrary, enabled: boolean) => void;
  onUpgrade: () => void;
}) {
  const [content, setContent] = useState(initial?.content ?? '');
  const [isEnabled, setIsEnabled] = useState(enabled);
  const [compressing, setCompressing] = useState(false);
  const [compareContent, setCompareContent] = useState<{ before: string; after: string } | null>(null);
  const overLimit = content.length > PERSONA_LIMIT;

  const handleCompress = async () => {
    setCompressing(true);
    await new Promise((r) => setTimeout(r, 1200));
    const words = content.split(/\s+/);
    let compressed = '';
    for (const w of words) {
      if ((compressed + ' ' + w).trim().length > PERSONA_LIMIT) break;
      compressed = (compressed + ' ' + w).trim();
    }
    setCompareContent({ before: content, after: compressed });
    setCompressing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={cn('max-h-[90dvh] w-full overflow-y-auto rounded-2xl bg-[#1E2430] p-5 text-textPrimary shadow-2xl sm:p-8', compareContent ? 'max-w-5xl' : 'max-w-2xl')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">个人定位库</h2>
            <p className="mt-1 text-sm text-textSecondary">将你的创作背景保存在这里，每次对话都会自动携带</p>
          </div>
          <div className="flex items-center gap-4">
            {isPremium && (
              <button
                onClick={() => setIsEnabled((v) => !v)}
                className={cn('flex h-7 w-12 items-center rounded-full p-1 transition', isEnabled ? 'bg-primary' : 'bg-white/15')}
              >
                <span className={cn('h-5 w-5 rounded-full bg-white transition', isEnabled ? 'translate-x-5' : 'translate-x-0')} />
              </button>
            )}
            <button onClick={onClose} className="text-textSecondary transition hover:text-white"><X size={20} /></button>
          </div>
        </div>

        {!isPremium ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-white/8 bg-white/3 p-6 text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
                <Library size={26} />
              </div>
              <h3 className="font-semibold text-white">高级功能</h3>
              <p className="mt-2 text-sm leading-6 text-textSecondary">
                个人定位库需要开通月度版或年费版套餐才可使用。<br />开通后可以将行业背景、内容风格、目标人群等信息保存在这里，让每次对话更精准。
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button onClick={onClose} className="flex-1 rounded-xl border border-white/8 py-3 text-sm text-textSecondary hover:text-white">取消</button>
              <button onClick={onUpgrade} className="flex-1 rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-[#432DD7]">解锁 · 查看套餐</button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className={cn('grid gap-4', compareContent ? 'lg:grid-cols-2' : 'grid-cols-1')}>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-textSecondary">定位内容</label>
                  <span className={cn('text-xs tabular-nums', overLimit ? 'text-red-400' : 'text-textSecondary')}>
                    {content.length} / {PERSONA_LIMIT}
                  </span>
                </div>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={14}
                  placeholder={`在这里填写你的创作背景，例如：\n\n我是一名科技类内容创作者，主要在小红书和抖音发布 AI 工具测评和使用教程，目标受众是 20-35 岁的职场人群，内容风格偏向干货实用、轻松口语化，每篇内容希望能带出明显的行动指引……`}
                  className={cn(
                    'h-[260px] min-h-[260px] w-full resize-y rounded-xl border bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/20 focus:border-primary/60 sm:h-[360px] sm:min-h-[360px]',
                    overLimit ? 'border-red-500/60' : 'border-white/8',
                  )}
                />
                {overLimit && (
                  <div className="mt-2 flex min-h-[56px] flex-col gap-2 rounded-xl bg-red-500/10 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-xs text-red-400">内容超过 {PERSONA_LIMIT} 字，过长会消耗大量上下文记忆</span>
                    <button
                      onClick={handleCompress}
                      disabled={compressing}
                      className="ml-3 flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-gray-900 hover:bg-gray-100 disabled:opacity-60"
                    >
                      {compressing ? (
                        <><Loader2 size={12} className="animate-spin" />AI 缩减中…</>
                      ) : (
                        <><Zap size={12} />AI 缩减整理</>
                      )}
                    </button>
                  </div>
                )}
              </div>
              {compareContent && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-sm font-medium text-textSecondary">优化后内容</label>
                    <span className="text-xs tabular-nums text-textSecondary">{compareContent.after.length} / {PERSONA_LIMIT}</span>
                  </div>
                  <textarea
                    value={compareContent.after}
                    onChange={(e) => setCompareContent({ ...compareContent, after: e.target.value })}
                    rows={14}
                    className="h-[260px] min-h-[260px] w-full resize-y rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm leading-6 text-white outline-none sm:h-[360px] sm:min-h-[360px]"
                  />
                  <div className="mt-2 flex min-h-[56px] flex-col gap-2 rounded-xl border border-white/8 bg-white/5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-xs text-textSecondary">优化结果已压缩到限制范围内</span>
                    <button
                      onClick={() => {
                        setContent(compareContent.after);
                        setCompareContent(null);
                      }}
                      className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#432DD7]"
                    >使用结果</button>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <button onClick={onClose} className="flex-1 rounded-xl bg-white/10 py-3 text-sm font-semibold text-white hover:bg-white/15">取消</button>
              <button
                onClick={() => onSave({ content }, isEnabled)}
                disabled={overLimit}
                className="flex-1 rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-[#432DD7] disabled:cursor-not-allowed disabled:opacity-50"
              >保存定位库</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LoginModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/8 bg-[#1E2430] p-5 text-textPrimary shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">{mode === 'login' ? '欢迎回来' : '创建账号'}</h2>
            <p className="mt-1 text-sm text-textSecondary">{mode === 'login' ? '登录以继续使用 Ideora' : '注册后即可免费体验智能体广场'}</p>
          </div>
          <button onClick={onClose} className="text-textSecondary transition hover:text-white">
            <X size={22} />
          </button>
        </div>
        <div className="my-6 h-px bg-white/8" />
        <button
          onClick={onSuccess}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3.5 text-sm font-semibold text-gray-900 transition hover:bg-gray-100"
        >
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" />
            <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
            <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.997 8.997 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
            <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
          </svg>
          使用 Google 登录 / 注册
        </button>
        <p className="mt-3 text-center text-xs text-textSecondary">新用户点击后自动引导完成注册，已注册用户直接登录</p>
        <div className="my-5 flex items-center gap-3 text-xs text-textSecondary">
          <div className="h-px flex-1 bg-white/8" />
          {mode === 'login' ? '已有账号？使用邮箱密码登录' : '使用邮箱注册'}
          <div className="h-px flex-1 bg-white/8" />
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-white">Gmail 邮箱</label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-white/8 bg-white/5 px-3.5 focus-within:border-primary/60">
              <Mail size={16} className="text-textSecondary" />
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-textSecondary"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-white">密码</label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-white/8 bg-white/5 px-3.5 focus-within:border-primary/60">
              <Lock size={16} className="text-textSecondary" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="请输入密码"
                className="flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-textSecondary"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="text-textSecondary hover:text-white"
                aria-label={showPassword ? '隐藏密码' : '显示密码'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          {mode === 'login' && (
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-textSecondary">
                <input type="checkbox" className="h-4 w-4 rounded border-white/20 accent-[#4F39F6] [color-scheme:dark]" />
                记住我
              </label>
              <button className="font-medium text-[#A79CFF] hover:text-white">忘记密码？</button>
            </div>
          )}
          <button
            onClick={onSuccess}
            className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition hover:bg-[#432DD7]"
          >
            {mode === 'login' ? '登录' : '注册'}
          </button>
          <p className="text-center text-sm text-textSecondary">
            {mode === 'login' ? '还没有账号？' : '已有账号？'}
            <button
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="ml-1 font-semibold text-[#A79CFF] hover:text-white"
            >
              {mode === 'login' ? '立即注册' : '返回登录'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

function TableShell({ title, tabs = [], actions, children }: { title: string; tabs?: string[]; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-white/8 bg-panel">
      <div className="flex flex-col gap-3 border-b border-white/8 p-5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {actions ?? (tabs.length > 0 && (
          <div className="flex gap-2">
            {tabs.map((tab, index) => <button key={tab} className={cn('rounded-xl px-3 py-2 text-sm', index === 0 ? 'bg-primary text-white' : 'bg-white/5 text-textSecondary')}>{tab}</button>)}
          </div>
        ))}
      </div>
      <div className="overflow-x-auto">{children}</div>
    </section>
  );
}

function DropdownFilter({
  value,
  options,
  open,
  onToggle,
  onChange,
}: {
  value: string;
  options: string[];
  open: boolean;
  onToggle: () => void;
  onChange: (value: string) => void;
}) {
  const width = `${Math.max(...options.map((option) => option.length)) + 3}em`;

  return (
    <div className="relative" style={{ width }}>
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/8 bg-panel px-4 py-2 text-sm text-white outline-none hover:border-primary/50"
      >
        <span className="whitespace-nowrap">{value}</span>
        <ChevronDown size={14} className={cn('text-textSecondary transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 w-full overflow-hidden rounded-xl border border-white/8 bg-[#1a1f2e] p-1 shadow-xl">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={cn('w-full rounded-lg px-3 py-2 text-left text-sm transition', value === option ? 'bg-primary text-white' : 'text-textSecondary hover:bg-white/5 hover:text-white')}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsView() {
  const [tab, setTab] = useState<'profile' | 'security'>('profile');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [username, setUsername] = useState('Ideora 用户');
  const [email, setEmail] = useState('creator@ideora.ai');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAvatar(url);
  };

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-6 flex gap-1 rounded-2xl border border-white/8 bg-panel p-1">
        <button
          onClick={() => setTab('profile')}
          className={cn('flex-1 rounded-xl py-2.5 text-sm font-medium transition', tab === 'profile' ? 'bg-primary text-white' : 'text-textSecondary hover:text-white')}
        >个人资料</button>
        <button
          onClick={() => setTab('security')}
          className={cn('flex-1 rounded-xl py-2.5 text-sm font-medium transition', tab === 'security' ? 'bg-primary text-white' : 'text-textSecondary hover:text-white')}
        >安全设置</button>
      </div>

      {tab === 'profile' && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-white/8 bg-panel p-6">
            <h2 className="mb-5 text-base font-semibold text-white">头像</h2>
            <div className="flex flex-col items-center gap-4">
              <div className="relative h-28 w-28 shrink-0">
                <div className="h-28 w-28 overflow-hidden rounded-full bg-primary/20">
                  {avatar
                    ? <img src={avatar} alt="avatar" className="h-full w-full object-cover" />
                    : <div className="flex h-full w-full items-center justify-center"><User size={44} className="text-primary" /></div>
                  }
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-lg hover:bg-[#432DD7]"
                >
                  <Camera size={15} />
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </div>
              <div className="text-center text-sm text-textSecondary">
                <p>支持 JPG、PNG、WebP 格式</p>
                <p className="mt-1">建议尺寸 200×200px 以上</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/8 bg-panel p-6">
            <h2 className="mb-5 text-base font-semibold text-white">基本信息</h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-textSecondary">用户名</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-white/8 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-primary/60"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-textSecondary">邮箱</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/8 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-primary/60"
                />
              </div>
              <button className="mt-1 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-[#432DD7]">
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-white/8 bg-panel p-6">
            <h2 className="mb-5 text-base font-semibold text-white">修改密码</h2>
            <div className="space-y-4">
              {[
                { label: '当前密码', value: oldPassword, setter: setOldPassword, show: showOld, toggle: () => setShowOld(v => !v) },
                { label: '新密码', value: newPassword, setter: setNewPassword, show: showNew, toggle: () => setShowNew(v => !v) },
                { label: '确认新密码', value: confirmPassword, setter: setConfirmPassword, show: showConfirm, toggle: () => setShowConfirm(v => !v) },
              ].map(({ label, value, setter, show, toggle }) => (
                <div key={label}>
                  <label className="mb-1.5 block text-xs text-textSecondary">{label}</label>
                  <div className="relative">
                    <input
                      type={show ? 'text' : 'password'}
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-white/8 bg-white/5 px-4 py-3 pr-11 text-sm text-white outline-none focus:border-primary/60"
                    />
                    <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-textSecondary hover:text-white">
                      {show ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              ))}
              <button className="mt-1 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-[#432DD7]">
                更新密码
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-6">
            <h2 className="mb-2 text-base font-semibold text-red-400">危险操作</h2>
            <p className="mb-5 text-sm text-textSecondary">注销账号后，所有数据将被永久删除且无法恢复。</p>
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="rounded-xl border border-red-500/40 px-5 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10"
              >注销账号</button>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 rounded-xl border border-white/8 py-2.5 text-sm text-textSecondary hover:text-white"
                >取消</button>
                <button className="flex-1 rounded-xl bg-red-500 py-2.5 text-sm font-semibold text-white hover:bg-red-600">
                  确认注销
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function SimpleCards({ title, icon, items }: { title: string; icon: ReactNode; items: string[] }) {
  return (
    <section className="rounded-3xl border border-white/8 bg-panel p-6">
      <div className="mb-5 flex items-center gap-3 text-xl font-semibold text-white">{icon}{title}</div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <article key={item} className="rounded-3xl border border-white/8 bg-[#252C3A] p-5">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 text-primary"><FileText size={22} /></div>
            <h3 className="font-semibold text-white">{item}</h3>
            <p className="mt-2 text-sm text-textSecondary">最近更新于 {index + 1} 小时前，可继续编辑或打开对话。</p>
          </article>
        ))}
      </div>
    </section>
  );
}
