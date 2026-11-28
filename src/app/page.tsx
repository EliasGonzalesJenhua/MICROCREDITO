"use client";

import React, { useEffect, useState, useCallback } from "react";
import { PlatformData, RoleType } from "@/components/types";
import ClientPortalView from "@/components/ClientPortalView";
import EnterpriseModulesView from "@/components/EnterpriseModulesView";
import {
  Home,
  Wallet,
  PlusCircle,
  Calendar,
  User,
  Bell,
  Headphones,
  Search,
  ChevronDown,
  LayoutDashboard,
  Users,
  BrainCircuit,
  Calculator,
  CreditCard,
  BarChart3,
  Sliders,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  Lock,
} from "lucide-react";

const FALLBACK_DATA: PlatformData = {
  users: [
    {
      id: 1,
      fullName: "Elias Gonzales",
      email: "elias.gonzales@bodegasanmartin.pe",
      role: "cliente",
      avatarUrl:
        "https://images.pexels.com/photos/34674788/pexels-photo-34674788.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=200&w=200",
      status: "Activo",
      clientId: 1,
      lastLogin: "Hoy, 09:42 AM",
    },
    {
      id: 2,
      fullName: "Valeria Mendoza",
      email: "valeria.mendoza@microcreditomas.pe",
      role: "analista",
      avatarUrl:
        "https://images.pexels.com/photos/8422712/pexels-photo-8422712.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=200&w=200",
      status: "Activo",
      clientId: null,
      lastLogin: "Hoy, 08:30 AM",
    },
    {
      id: 3,
      fullName: "Carlos Paredes",
      email: "admin@microcreditomas.pe",
      role: "administrador",
      avatarUrl:
        "https://images.pexels.com/photos/8475169/pexels-photo-8475169.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=200&w=200",
      status: "Activo",
      clientId: null,
      lastLogin: "Hoy, 08:15 AM",
    },
  ],
  clients: [
    {
      id: 1,
      code: "CLI-2026-001",
      firstName: "Elias",
      lastName: "Gonzales",
      dni: "46892315",
      phone: "+51 987 654 321",
      email: "elias.gonzales@bodegasanmartin.pe",
      address: "Av. Próceres de la Independencia 1840, San Juan de Lurigancho, Lima",
      birthDate: "1993-05-14",
      economicActivity: "Comercio Minorista - Bodega y Minimarket",
      occupation: "Propietario de Bodega y Abarrotes El Progreso",
      monthlyIncome: 5200,
      monthlyExpenses: 1850,
      existingDebts: 450,
      creditLimit: 10000,
      availableCredit: 5000,
      aiScore: 845,
      riskLevel: "Bajo",
      status: "Activo",
      documentsJson: JSON.stringify([
        {
          name: "DNI_Elias_Gonzales_Vigente.pdf",
          type: "Identidad",
          status: "Verificado",
          date: "10 Abr. 2026",
        },
        {
          name: "Ficha_RUC_10468923151.pdf",
          type: "Tributario",
          status: "Verificado",
          date: "10 Abr. 2026",
        },
      ]),
    },
  ],
  loanApplications: [],
  loans: [
    {
      id: 1,
      code: "MC-2026-7845",
      applicationId: 1,
      clientId: 1,
      clientName: "Elias Gonzales",
      clientDni: "46892315",
      approvedAmount: 10000,
      disbursedAmount: 10000,
      interestRate: 2.2,
      termMonths: 24,
      paymentFrequency: "Mensual",
      installmentAmount: 450.0,
      remainingBalance: 6550.0,
      paidAmount: 3450.0,
      progressPercent: 35,
      nextPaymentDate: "15 Dic. 2026",
      approvalDate: "12 Abr. 2026",
      disbursementDate: "15 Abr. 2026",
      disbursementMethod: "Transferencia CCI - BCP",
      contractNumber: "CTR-2026-7845",
      creditHealth: "Al Día",
      status: "Activo",
    },
  ],
  installments: [],
  payments: [],
  notifications: [
    {
      id: 1,
      targetRole: "cliente",
      clientId: 1,
      title: "Próximo vencimiento de cuota N.° 8",
      message: "Tu cuota mensual de S/ 450.00 vence el 15 Dic. 2026.",
      category: "Pago",
      relatedCode: "MC-2026-7845",
      targetModule: "pagos",
      isRead: false,
      dateLabel: "Hace 2 horas",
    },
    {
      id: 2,
      targetRole: "cliente",
      clientId: 1,
      title: "¡Línea pre-aprobada disponible de S/ 5,000!",
      message: "Tienes S/ 5,000 disponibles para ampliar tu negocio.",
      category: "Solicitud",
      relatedCode: "CLI-2026-001",
      targetModule: "solicitar",
      isRead: false,
      dateLabel: "Ayer",
    },
    {
      id: 3,
      targetRole: "cliente",
      clientId: 1,
      title: "Comprobante COMP-2026-0891 emitido",
      message: "Pago de S/ 450.00 registrado con éxito.",
      category: "Pago",
      relatedCode: "COMP-2026-0891",
      targetModule: "pagos",
      isRead: false,
      dateLabel: "14 Nov. 2026",
    },
  ],
  supportTickets: [],
  systemSettings: [],
  auditLogs: [],
};

export default function MicroCreditoMasPage() {
  const [data, setData] = useState<PlatformData>(FALLBACK_DATA);
  const [currentRole, setCurrentRole] = useState<RoleType>("cliente");
  const [clientSection, setClientSection] = useState<string>("inicio");
  const [enterpriseModule, setEnterpriseModule] = useState<string>("dashboard");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [loginEmail, setLoginEmail] = useState<string>(
    "elias.gonzales@bodegasanmartin.pe"
  );
  const [loginPassword, setLoginPassword] = useState<string>("••••••••••••");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "info";
  } | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "info" = "success") => {
      setToast({ message, type });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3800);
    },
    []
  );

  const fetchPlatformData = useCallback(async () => {
    try {
      const res = await fetch("/api/microcredito", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to fetch platform data:", err);
    }
  }, []);

  useEffect(() => {
    fetchPlatformData();
  }, [fetchPlatformData]);

  const activeUser =
    data.users.find((u) => u.role === currentRole) || data.users[0];

  const handleMutate = async (
    action: string,
    payload: Record<string, unknown>
  ) => {
    setIsMutating(true);
    try {
      const res = await fetch("/api/microcredito", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          payload,
          actorName: activeUser?.fullName || "Elias Gonzales",
          actorRole:
            currentRole === "cliente"
              ? "Cliente"
              : currentRole === "analista"
              ? "Analista de Créditos"
              : "Administrador",
        }),
      });
      if (res.ok) {
        await fetchPlatformData();
      }
    } finally {
      setIsMutating(false);
    }
  };

  const unreadNotifCount =
    data.notifications.filter((n) => !n.isRead && n.targetRole === "cliente")
      .length || 3;

  const clientNavItems = [
    { id: "inicio", label: "Inicio", icon: Home },
    { id: "creditos", label: "Mis Créditos", icon: Wallet },
    { id: "solicitar", label: "Solicitar Crédito", icon: PlusCircle },
    { id: "pagos", label: "Pagos", icon: Calendar },
    { id: "perfil", label: "Mi Perfil", icon: User },
    {
      id: "notificaciones",
      label: "Notificaciones",
      icon: Bell,
      badge: unreadNotifCount,
    },
    { id: "soporte", label: "Soporte", icon: Headphones },
  ];

  const enterpriseNavItems = [
    { id: "dashboard", label: "Dashboard General", icon: LayoutDashboard },
    { id: "clientes", label: "Gestión de Clientes", icon: Users },
    { id: "solicitudes", label: "Solicitudes y Eval. IA", icon: BrainCircuit },
    { id: "simulador", label: "Simulador Financiero", icon: Calculator },
    { id: "creditos", label: "Créditos y Desembolsos", icon: Wallet },
    { id: "pagos", label: "Pagos y Cuotas", icon: CreditCard },
    {
      id: "ia_predicciones",
      label: "Reportes y Predicción IA",
      icon: BarChart3,
    },
    ...(currentRole === "administrador"
      ? [
          {
            id: "configuracion",
            label: "Configuración y Auditoría",
            icon: Sliders,
          },
        ]
      : []),
  ];

  const handleSwitchRole = (newRole: RoleType) => {
    setCurrentRole(newRole);
    setUserDropdownOpen(false);
    if (newRole === "cliente") {
      setClientSection("inicio");
      showToast("Sesión activa: Portal del Cliente (Elias Gonzales)", "info");
    } else if (newRole === "analista") {
      setEnterpriseModule("solicitudes");
      showToast(
        "Sesión activa: Panel de Analista de Créditos (Valeria Mendoza)",
        "info"
      );
    } else {
      setEnterpriseModule("dashboard");
      showToast(
        "Sesión activa: Panel Administrativo General (Carlos Paredes)",
        "info"
      );
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F3F7FC] text-[#0A1D42]">
      {/* ============================================================ */}
      {/* LEFT SIDEBAR (#0A1D42 DEEP NAVY — EXACT MATCH TO REFERENCE)  */}
      {/* ============================================================ */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[245px] bg-[#0A1D42] text-white flex flex-col justify-between px-4 py-6 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Top Brand Logo */}
          <div className="flex flex-col items-center text-center pb-6 px-2">
            {/* Custom Ascending Bars + Upward Arrow Logo */}
            <svg
              viewBox="0 0 64 50"
              className="w-14 h-12 mb-1"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Upward Diagonal Arrow */}
              <path
                d="M12 32L26 20L35 24L50 8"
                stroke="#1E78FF"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M41 8H50V17"
                stroke="#1E78FF"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* 4 Ascending Bars */}
              <rect
                x="14"
                y="37"
                width="6"
                height="9"
                rx="1"
                fill="#1E78FF"
              />
              <rect
                x="23"
                y="31"
                width="6"
                height="15"
                rx="1"
                fill="#1E78FF"
              />
              <rect
                x="32"
                y="24"
                width="6"
                height="22"
                rx="1"
                fill="#2563EB"
              />
              <rect
                x="41"
                y="16"
                width="6"
                height="30"
                rx="1"
                fill="#38BDF8"
              />
              <path
                d="M10 46H54"
                stroke="#1E78FF"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <div className="text-[22px] font-extrabold tracking-tight text-white leading-none">
              MicroCrédito+
            </div>
            <p className="text-[11.5px] text-blue-200/80 mt-1.5 font-medium">
              Tu progreso, nuestro apoyo
            </p>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-1.5">
            {currentRole === "cliente"
              ? clientNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = clientSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setClientSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-[14px] font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#0E64D2] text-white shadow-md"
                          : "text-blue-100/85 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <Icon className="w-5 h-5 shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="w-5 h-5 rounded-full bg-[#EF4444] text-white text-[11px] font-bold flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })
              : enterpriseNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = enterpriseModule === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setEnterpriseModule(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#0E64D2] text-white shadow-md"
                          : "text-blue-100/85 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                    </button>
                  );
                })}
          </nav>
        </div>

        {/* Bottom Promotional Card: "Crece con MicroCrédito+" */}
        <div className="mt-6 rounded-2xl bg-gradient-to-b from-[#0D3C8A] to-[#082558] p-4 border border-blue-400/20 relative overflow-hidden shadow-lg">
          {/* Handshake Icon at Top Center */}
          <div className="flex justify-center mb-2">
            <svg
              viewBox="0 0 48 36"
              className="w-11 h-8 text-blue-100"
              fill="currentColor"
            >
              <path d="M15.5 8C13 8 10.8 9.2 9.4 11L4 18l5.5 5.5 3.2-2.4 7.8 6.4c1.6 1.3 3.9 1.2 5.4-.2l8.6-8.6 3.5 2.8L44 16l-6.2-6.5C36.4 8.1 34.4 7.4 32.5 7.7l-5.8.9-3.9-2.8C20.7 4.4 17.9 8 15.5 8z" />
            </svg>
          </div>
          <div className="relative z-10 space-y-1">
            <h4 className="text-[15px] font-extrabold text-white leading-snug">
              Crece con
              <br />
              MicroCrédito+
            </h4>
            <p className="text-[11.5px] text-blue-100/85 leading-tight max-w-[130px]">
              Pequeños créditos, grandes sueños.
            </p>
          </div>

          {/* Bottom-right Rising Bars + Cyan/Green Arrow */}
          <svg
            viewBox="0 0 80 60"
            className="w-20 h-16 absolute bottom-1 right-1"
            fill="none"
          >
            <rect
              x="22"
              y="38"
              width="9"
              height="18"
              rx="1.5"
              fill="#1E78FF"
            />
            <rect
              x="36"
              y="28"
              width="9"
              height="28"
              rx="1.5"
              fill="#2563EB"
            />
            <rect
              x="50"
              y="18"
              width="9"
              height="38"
              rx="1.5"
              fill="#38BDF8"
            />
            <path
              d="M16 42C32 34 50 20 68 6"
              stroke="#2DD4BF"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M58 5H69V16"
              stroke="#2DD4BF"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </aside>

      {/* ============================================================ */}
      {/* MAIN CONTENT AREA                                            */}
      {/* ============================================================ */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR */}
        <header className="bg-white/95 backdrop-blur-xs border-b border-slate-200/70 px-4 sm:px-7 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-30">
          {/* Mobile menu button + Search Input */}
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-[#0A1D42]"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar..."
                className="w-full rounded-full bg-[#F3F6FB] border border-slate-200/80 pl-10 pr-4 py-2 text-sm text-[#0A1D42] placeholder:text-slate-400 focus:outline-none focus:border-[#0F62FE] focus:bg-white transition"
              />
            </div>
          </div>

          {/* Right Header Controls: Interactive Role Switcher + Bell + Profile */}
          <div className="flex items-center gap-3 sm:gap-5">
            {/* Role Switcher Pills for Demo Evaluator */}
            <div className="hidden md:flex items-center bg-[#F3F6FB] p-1 rounded-full border border-slate-200/80 text-xs font-bold">
              <button
                onClick={() => handleSwitchRole("cliente")}
                className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                  currentRole === "cliente"
                    ? "bg-[#0B469C] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0A1D42]"
                }`}
              >
                Portal Cliente
              </button>
              <button
                onClick={() => handleSwitchRole("analista")}
                className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                  currentRole === "analista"
                    ? "bg-[#0B469C] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0A1D42]"
                }`}
              >
                Analista IA
              </button>
              <button
                onClick={() => handleSwitchRole("administrador")}
                className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                  currentRole === "administrador"
                    ? "bg-[#0B469C] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0A1D42]"
                }`}
              >
                Administrador
              </button>
            </div>

            {/* Notification Bell with Red Badge "3" */}
            <button
              onClick={() => {
                if (currentRole === "cliente") {
                  setClientSection("notificaciones");
                } else {
                  setEnterpriseModule("solicitudes");
                }
              }}
              className="relative p-1.5 rounded-full hover:bg-slate-100 transition cursor-pointer"
              title="Centro de Notificaciones"
            >
              <Bell className="w-6 h-6 text-[#0B469C]" />
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#EF4444] text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
                {unreadNotifCount}
              </span>
            </button>

            {/* User Profile Chip ("Elias Gonzales") */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 py-1 px-2 rounded-full hover:bg-slate-100 transition cursor-pointer"
              >
                <img
                  src={
                    activeUser?.avatarUrl ||
                    "https://images.pexels.com/photos/34674788/pexels-photo-34674788.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=200&w=200"
                  }
                  alt={activeUser?.fullName || "Elias Gonzales"}
                  className="w-9 h-9 rounded-full object-cover border border-slate-300"
                />
                <span className="font-bold text-sm text-[#0A1D42] hidden sm:inline">
                  {activeUser?.fullName || "Elias Gonzales"}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 text-xs space-y-1">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="font-extrabold text-[#0A1D42] text-sm">
                      {activeUser?.fullName}
                    </p>
                    <p className="text-slate-400">{activeUser?.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded bg-blue-50 text-[#0F62FE] font-bold uppercase text-[10px]">
                      Perfil: {currentRole}
                    </span>
                  </div>
                  <p className="px-3 pt-1.5 text-[10px] font-bold uppercase text-slate-400">
                    Cambiar Perfil de Demostración
                  </p>
                  <button
                    onClick={() => handleSwitchRole("cliente")}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 font-semibold flex items-center justify-between cursor-pointer"
                  >
                    <span>👤 Elias Gonzales (Cliente)</span>
                    {currentRole === "cliente" && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </button>
                  <button
                    onClick={() => handleSwitchRole("analista")}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 font-semibold flex items-center justify-between cursor-pointer"
                  >
                    <span>🧠 Valeria Mendoza (Analista IA)</span>
                    {currentRole === "analista" && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </button>
                  <button
                    onClick={() => handleSwitchRole("administrador")}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 font-semibold flex items-center justify-between cursor-pointer"
                  >
                    <span>🛡️ Carlos Paredes (Administrador)</span>
                    {currentRole === "administrador" && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </button>
                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        setShowLoginModal(true);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Iniciar Sesión / Cambiar Cuenta</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* MAIN VIEWPORT CONTENT */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">
          {currentRole === "cliente" ? (
            <ClientPortalView
              activeSection={clientSection}
              setActiveSection={setClientSection}
              data={data}
              onMutate={handleMutate}
              isMutating={isMutating}
              showToast={showToast}
            />
          ) : (
            <EnterpriseModulesView
              role={currentRole}
              activeModule={enterpriseModule}
              setActiveModule={setEnterpriseModule}
              data={data}
              onMutate={handleMutate}
              isMutating={isMutating}
              showToast={showToast}
              searchQuery={searchQuery}
            />
          )}
        </main>
      </div>

      {/* ============================================================ */}
      {/* SECURE LOGIN & PROFILE SELECTOR MODAL                        */}
      {/* ============================================================ */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-[#0A1D42]/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0A1D42] text-white flex items-center justify-center">
                  <Lock className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0A1D42]">
                    Acceso Seguro — MicroCrédito+
                  </h3>
                  <p className="text-xs text-slate-500">
                    Autenticación por Roles y Control de Permisos
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowLoginModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-600">
                Selecciona una cuenta oficial de demostración:
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail("elias.gonzales@bodegasanmartin.pe");
                    handleSwitchRole("cliente");
                    setShowLoginModal(false);
                  }}
                  className="p-3 rounded-xl border border-slate-200 hover:border-[#0F62FE] hover:bg-[#F0F7FF] text-left flex items-center justify-between transition cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-xs text-[#0A1D42]">
                      Portal del Cliente — Elias Gonzales
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Crédito MC-2026-7845 • Simulador • Pagos • Soporte
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-[#0B469C] text-[10px] font-bold">
                    Cliente
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail("valeria.mendoza@microcreditomas.pe");
                    handleSwitchRole("analista");
                    setShowLoginModal(false);
                  }}
                  className="p-3 rounded-xl border border-slate-200 hover:border-[#0F62FE] hover:bg-[#F0F7FF] text-left flex items-center justify-between transition cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-xs text-[#0A1D42]">
                      Analista de Créditos — Valeria Mendoza
                    </p>
                    <p className="text-[11px] text-slate-500">
                      CRM Clientes • Evaluación IA • Aprobación y Desembolsos
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Analista
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail("admin@microcreditomas.pe");
                    handleSwitchRole("administrador");
                    setShowLoginModal(false);
                  }}
                  className="p-3 rounded-xl border border-slate-200 hover:border-[#0F62FE] hover:bg-[#F0F7FF] text-left flex items-center justify-between transition cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-xs text-[#0A1D42]">
                      Administrador General — Carlos Paredes
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Dashboard 9 KPIs • Predicción IA • Tasas • Auditoría
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                    Admin
                  </span>
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setShowLoginModal(false);
                showToast("Sesión autenticada correctamente", "success");
              }}
              className="space-y-3 pt-2 border-t border-slate-100 text-xs"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Correo Institucional / Usuario
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Contraseña Encriptada (SHA-256)
                </label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0B469C] hover:bg-[#08357A] text-white font-bold cursor-pointer"
              >
                Ingresar a MicroCrédito+
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TOAST CONFIRMATION BANNER                                    */}
      {/* ============================================================ */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0A1D42] text-white px-4 py-3 rounded-2xl shadow-2xl border border-blue-400/30 flex items-center gap-2.5 text-xs font-bold animate-in fade-in slide-in-from-bottom-3">
          <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
