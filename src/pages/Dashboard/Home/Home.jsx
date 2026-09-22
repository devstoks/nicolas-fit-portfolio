import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    FiFolder,
    FiImage,
    FiSettings,
    FiPlus,
    FiArrowRight,
    FiUsers,
    FiEye,
    FiClock,
    FiTrendingUp,
    FiMonitor,
    FiSmartphone,
    FiTablet,
    FiExternalLink
} from "react-icons/fi";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from "recharts";
import "./Home.css";

// ============================================================
// DADOS MOCK — substituir pelos dados reais do GA
// ============================================================
const MOCK_VISITS = [
    { date: "01/09", users: 120, pageviews: 340 },
    { date: "02/09", users: 180, pageviews: 480 },
    { date: "03/09", users: 150, pageviews: 420 },
    { date: "04/09", users: 220, pageviews: 620 },
    { date: "05/09", users: 310, pageviews: 890 },
    { date: "06/09", users: 290, pageviews: 810 },
    { date: "07/09", users: 380, pageviews: 1080 },
    { date: "08/09", users: 420, pageviews: 1240 },
    { date: "09/09", users: 390, pageviews: 1120 },
    { date: "10/09", users: 450, pageviews: 1320 },
];

const MOCK_DEVICES = [
    { name: "Desktop", value: 65, color: "#3b82f6" },
    { name: "Mobile", value: 30, color: "#8b5cf6" },
    { name: "Tablet", value: 5, color: "#10b981" },
];

const MOCK_TOP_PAGES = [
    { path: "/", views: 1240, percent: 92 },
    { path: "/prints", views: 890, percent: 66 },
    { path: "/project/samd", views: 620, percent: 46 },
    { path: "/project/neon-city", views: 410, percent: 30 },
    { path: "/project/expressions", views: 320, percent: 24 },
];

// ============================================================
// COMPONENTE
// ============================================================
function Home() {
    const [period, setPeriod] = useState("7d");
    const [stats, setStats] = useState({
        totalUsers: 2890,
        totalPageviews: 8450,
        avgSessionTime: "3m 42s",
        bounceRate: "42%",
    });

    // ============================================================
    // Aqui você vai plugar o GA4 real
    // ============================================================
    // Exemplo de uso:
    // useEffect(() => {
    //     const fetchGA = async () => {
    //         const response = await fetch("/api/analytics/overview?period=" + period);
    //         const data = await response.json();
    //         setStats(data.stats);
    //         setVisits(data.visits);
    //         setDevices(data.devices);
    //         setTopPages(data.topPages);
    //     };
    //     fetchGA();
    // }, [period]);

    return (
        <div className="home-page">
            {/* HEADER */}
            <div className="home-header">
                <div className="home-header-text">
                    <h1>Início</h1>
                    <p className="subtitle">Bem-vindo ao painel de controle do seu portfólio</p>
                </div>
                <div className="home-period-filter">
                    <button
                        className={period === "7d" ? "active" : ""}
                        onClick={() => setPeriod("7d")}
                    >
                        7 dias
                    </button>
                    <button
                        className={period === "30d" ? "active" : ""}
                        onClick={() => setPeriod("30d")}
                    >
                        30 dias
                    </button>
                    <button
                        className={period === "90d" ? "active" : ""}
                        onClick={() => setPeriod("90d")}
                    >
                        90 dias
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div className="home-stats">
                <div className="stat-card">
                    <div className="stat-icon stat-icon--blue">
                        <FiUsers size={22} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Visitantes</span>
                        <span className="stat-value">{stats.totalUsers.toLocaleString()}</span>
                        <span className="stat-trend stat-trend--up">
                            <FiTrendingUp size={12} />
                            +12.5% vs. período anterior
                        </span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon stat-icon--purple">
                        <FiEye size={22} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Visualizações</span>
                        <span className="stat-value">{stats.totalPageviews.toLocaleString()}</span>
                        <span className="stat-trend stat-trend--up">
                            <FiTrendingUp size={12} />
                            +8.3% vs. período anterior
                        </span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon stat-icon--green">
                        <FiClock size={22} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Tempo médio</span>
                        <span className="stat-value">{stats.avgSessionTime}</span>
                        <span className="stat-trend stat-trend--neutral">
                            Estável
                        </span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon stat-icon--orange">
                        <FiTrendingUp size={22} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Taxa de rejeição</span>
                        <span className="stat-value">{stats.bounceRate}</span>
                        <span className="stat-trend stat-trend--up">
                            <FiTrendingUp size={12} />
                            -3.1% vs. período anterior
                        </span>
                    </div>
                </div>
            </div>

            {/* GRÁFICO + DEVICES */}
            <div className="home-charts">
                {/* Gráfico de visitas */}
                <div className="chart-card chart-card--wide">
                    <div className="chart-header">
                        <div>
                            <h3>Acessos ao site</h3>
                            <p className="chart-subtitle">Visitantes e visualizações nos últimos dias</p>
                        </div>
                        <div className="chart-legend">
                            <span className="legend-item">
                                <span className="legend-dot legend-dot--blue" />
                                Visitantes
                            </span>
                            <span className="legend-item">
                                <span className="legend-dot legend-dot--purple" />
                                Visualizações
                            </span>
                        </div>
                    </div>
                    <div className="chart-body">
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={MOCK_VISITS}>
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="date"
                                    stroke="#9ca3af"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    stroke="#9ca3af"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: "#ffffff",
                                        border: "1px solid #f0f0f0",
                                        borderRadius: "8px",
                                        fontSize: "12px",
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="users"
                                    stroke="#3b82f6"
                                    strokeWidth={2}
                                    fill="url(#colorUsers)"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="pageviews"
                                    stroke="#8b5cf6"
                                    strokeWidth={2}
                                    fill="url(#colorViews)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Devices */}
                <div className="chart-card">
                    <div className="chart-header">
                        <div>
                            <h3>Dispositivos</h3>
                            <p className="chart-subtitle">Distribuição de acessos</p>
                        </div>
                    </div>
                    <div className="chart-body">
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie
                                    data={MOCK_DEVICES}
                                    innerRadius={50}
                                    outerRadius={75}
                                    paddingAngle={4}
                                    dataKey="value"
                                >
                                    {MOCK_DEVICES.map((entry, index) => (
                                        <Cell key={index} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        background: "#ffffff",
                                        border: "1px solid #f0f0f0",
                                        borderRadius: "8px",
                                        fontSize: "12px",
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="devices-legend">
                            {MOCK_DEVICES.map((device) => (
                                <div key={device.name} className="device-row">
                                    <span className="device-dot" style={{ background: device.color }} />
                                    <span className="device-name">{device.name}</span>
                                    <span className="device-value">{device.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* TOP PAGES + AÇÕES RÁPIDAS */}
            <div className="home-bottom">
                {/* Top Páginas */}
                <div className="chart-card">
                    <div className="chart-header">
                        <div>
                            <h3>Páginas mais visitadas</h3>
                            <p className="chart-subtitle">Últimos {period === "7d" ? "7" : period === "30d" ? "30" : "90"} dias</p>
                        </div>
                    </div>
                    <div className="top-pages-list">
                        {MOCK_TOP_PAGES.map((page, index) => (
                            <div key={page.path} className="top-page-row">
                                <span className="top-page-rank">#{index + 1}</span>
                                <div className="top-page-info">
                                    <span className="top-page-path">{page.path}</span>
                                    <div className="top-page-bar">
                                        <div
                                            className="top-page-bar-fill"
                                            style={{ width: `${page.percent}%` }}
                                        />
                                    </div>
                                </div>
                                <span className="top-page-views">{page.views.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* AÇÕES RÁPIDAS */}
                <div className="chart-card">
                    <div className="chart-header">
                        <div>
                            <h3>Ações rápidas</h3>
                            <p className="chart-subtitle">Atalhos do painel</p>
                        </div>
                    </div>
                    <div className="quick-actions-list">
                        <Link to="/dashboard/projects/new" className="quick-action-btn">
                            <FiPlus size={16} />
                            Criar novo projeto
                        </Link>
                        <Link to="/dashboard/personalization" className="quick-action-btn">
                            <FiImage size={16} />
                            Personalizar site
                        </Link>
                        <Link to="/prints" target="_blank" className="quick-action-btn">
                            <FiExternalLink size={16} />
                            Ver página Prints
                        </Link>
                        <Link to="/" target="_blank" className="quick-action-btn">
                            <FiExternalLink size={16} />
                            Ver site público
                        </Link>
                    </div>
                </div>
            </div>

            {/* CARDS DE NAVEGAÇÃO (ORIGINAIS) */}
            <div className="home-section">
                <h2 className="home-section-title">Gerenciar</h2>
                <div className="home-cards">
                    <Link to="/dashboard/projects" className="home-card">
                        <div className="home-card-icon">
                            <FiFolder size={28} />
                        </div>
                        <div className="home-card-content">
                            <h3>Projetos</h3>
                            <p>Gerencie os projetos do seu portfólio</p>
                        </div>
                        <FiArrowRight size={20} className="home-card-arrow" />
                    </Link>

                    <Link to="/dashboard/personalization" className="home-card">
                        <div className="home-card-icon">
                            <FiImage size={28} />
                        </div>
                        <div className="home-card-content">
                            <h3>Personalização</h3>
                            <p>Customize a aparência do seu site</p>
                        </div>
                        <FiArrowRight size={20} className="home-card-arrow" />
                    </Link>

                    <Link to="/dashboard/settings" className="home-card">
                        <div className="home-card-icon">
                            <FiSettings size={28} />
                        </div>
                        <div className="home-card-content">
                            <h3>Configurações</h3>
                            <p>Ajuste as preferências do sistema</p>
                        </div>
                        <FiArrowRight size={20} className="home-card-arrow" />
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Home;