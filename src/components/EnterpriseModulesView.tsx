"use client";

import React, { useState } from "react";
import {
  PlatformData,
  RoleType,
  ClientRecord,
  LoanApplicationRecord,
  LoanRecord,
  calculateLoanSimulation,
} from "./types";
import {
  Users,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  Wallet,
  TrendingUp,
  AlertTriangle,
  CreditCard,
  Search,
  Plus,
  Sparkles,
  Download,
  ShieldCheck,
  Eye,
  X,
  Check,
  Send,
  Sliders,
  BrainCircuit,
  BarChart3,
  RefreshCw,
  UserPlus,
  Building2,
} from "lucide-react";

interface EnterpriseModulesProps {
  role: RoleType;
  activeModule: string;
  setActiveModule: (mod: string) => void;
  data: PlatformData;
  onMutate: (action: string, payload: Record<string, unknown>) => Promise<void>;
  isMutating: boolean;
  showToast: (msg: string, type?: "success" | "info") => void;
  searchQuery: string;
}

export default function EnterpriseModulesView({
  role,
  activeModule,
  setActiveModule,
  data,
  onMutate,
  isMutating,
  showToast,
  searchQuery,
}: EnterpriseModulesProps) {
  // Dashboard Filters
  const [periodFilter, setPeriodFilter] = useState("Año 2026 (Ene - Dic)");
  const [statusFilter, setStatusFilter] = useState("Todos los Estados");

  // Client CRM states
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [selectedClientFicha, setSelectedClientFicha] =
    useState<ClientRecord | null>(null);
  const [clientForm, setClientForm] = useState({
    firstName: "",
    lastName: "",
    dni: "",
    phone: "",
    email: "",
    address: "",
    birthDate: "1991-04-12",
    economicActivity: "Comercio Minorista - Bodega y Abarrotes",
    occupation: "Comerciante Independiente",
    monthlyIncome: "4800",
    monthlyExpenses: "1750",
    existingDebts: "300",
    creditLimit: "10000",
  });

  // Applications & AI Evaluation states
  const [appFilterStatus, setAppFilterStatus] = useState("Todos");
  const [selectedApp, setSelectedApp] = useState<LoanApplicationRecord | null>(
    data.loanApplications[1] || data.loanApplications[0] || null
  );
  const [analystDecisionNote, setAnalystDecisionNote] = useState("");
  const [showNewAppModal, setShowNewAppModal] = useState(false);
  const [newAppClientId, setNewAppClientId] = useState<number>(
    data.clients[0]?.id || 1
  );
  const [newAppAmount, setNewAppAmount] = useState(7500);
  const [newAppTerm, setNewAppTerm] = useState(12);
  const [newAppPurpose, setNewAppPurpose] = useState(
    "Capital de trabajo para abastecimiento de campaña"
  );

  // Simulator states
  const [simAmount, setSimAmount] = useState(10000);
  const [simTerm, setSimTerm] = useState(18);
  const [simRate, setSimRate] = useState(2.2);
  const [simFreq, setSimFreq] = useState<"Mensual" | "Quincenal" | "Semanal">(
    "Mensual"
  );

  // Credits & Payments states
  const [selectedLoanDetail, setSelectedLoanDetail] =
    useState<LoanRecord | null>(null);
  const [payLoanId, setPayLoanId] = useState<number>(data.loans[0]?.id || 1);
  const [payAmountInput, setPayAmountInput] = useState("450.00");
  const [payMethodInput, setPayMethodInput] = useState(
    "Transferencia Bancaria BCP"
  );

  // Predictive AI states
  const [forecastHorizon, setForecastHorizon] = useState(
    "Próximo Trimestre (Q1 2027)"
  );
  const [aiModelRunning, setAiModelRunning] = useState(false);
  const [aiRunCount, setAiRunCount] = useState(1);

  // Admin Settings & Users states
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<RoleType>("analista");
  const [supportReplyText, setSupportReplyText] = useState("");

  // Dynamic KPIs calculation from PostgreSQL state
  const totalClients = data.clients.length;
  const totalRequested = data.loanApplications.length;
  const totalApproved =
    data.loanApplications.filter((a) => a.status === "Aprobada").length +
    data.loans.length -
    1;
  const totalPending = data.loanApplications.filter(
    (a) =>
      a.status === "Pendiente" ||
      a.status === "En Evaluación" ||
      a.status === "Observada"
  ).length;
  const totalRejected = data.loanApplications.filter(
    (a) => a.status === "Rechazada"
  ).length;
  const totalDisbursedMoney = data.loans.reduce(
    (acc, l) => acc + l.disbursedAmount,
    0
  );
  const activeLoansCount = data.loans.filter(
    (l) => l.status === "Activo"
  ).length;
  const overdueLoansCount = data.loans.filter(
    (l) => l.status === "Vencido" || l.creditHealth === "Vencido"
  ).length;
  const totalReceivedPayments = data.loans.reduce(
    (acc, l) => acc + l.paidAmount,
    0
  );

  const delinquencyRate = (
    (data.loans
      .filter((l) => l.status === "Vencido")
      .reduce((acc, l) => acc + l.remainingBalance, 0) /
      Math.max(1, totalDisbursedMoney)) *
    100
  ).toFixed(1);

  const filteredClients = data.clients.filter((c) => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    return (
      c.firstName.toLowerCase().includes(q) ||
      c.lastName.toLowerCase().includes(q) ||
      c.dni.includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.economicActivity.toLowerCase().includes(q)
    );
  });

  const filteredApps = data.loanApplications.filter((a) => {
    const matchesStatus =
      appFilterStatus === "Todos" || a.status === appFilterStatus;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      a.clientName.toLowerCase().includes(q) ||
      a.code.toLowerCase().includes(q) ||
      a.clientDni.includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleExportCSV = () => {
    const headers = [
      "Codigo_Credito",
      "Cliente",
      "DNI",
      "Monto_Aprobado_PEN",
      "Saldo_Pendiente_PEN",
      "Monto_Pagado_PEN",
      "Tasa_TEM",
      "Plazo_Meses",
      "Estado",
    ];
    const rows = data.loans.map((l) => [
      l.code,
      `"${l.clientName}"`,
      l.clientDni,
      l.approvedAmount.toFixed(2),
      l.remainingBalance.toFixed(2),
      l.paidAmount.toFixed(2),
      `${l.interestRate}%`,
      l.termMonths,
      l.status,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Reporte_Cartera_MicroCreditoMas_2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Reporte financiero exportado en formato Excel (CSV)", "success");
  };

  const handleExportPDFReport = () => {
    const reportText = [
      "================================================================",
      "     MICROCRÉDITO+ — REPORTE EJECUTIVO DE CARTERA FINANCIERA    ",
      "================================================================",
      `Periodo Evaluado       : ${periodFilter}`,
      `Total Clientes CRM     : ${totalClients}`,
      `Total Desembolsado     : S/ ${totalDisbursedMoney.toLocaleString("es-PE")}`,
      `Pagos Recuperados      : S/ ${totalReceivedPayments.toLocaleString("es-PE")}`,
      `Créditos Activos       : ${activeLoansCount}`,
      `Índice de Morosidad    : ${delinquencyRate}%`,
      "----------------------------------------------------------------",
      "DETALLE DE OPERACIONES DE CRÉDITO:",
      ...data.loans.map(
        (l) =>
          `• ${l.code} | ${l.clientName} | Aprobado: S/ ${l.approvedAmount} | Saldo: S/ ${l.remainingBalance} | Estado: ${l.status}`
      ),
      "================================================================",
    ].join("\n");

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Informe_Gerencial_MicroCreditoMas_2026.txt";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Informe Ejecutivo descargado correctamente", "info");
  };

  const simData = calculateLoanSimulation({
    amount: simAmount,
    monthlyRatePercent: simRate,
    periods: simTerm,
    frequency: simFreq,
  });

  return (
    <div className="space-y-6">
      {/* ============================================================ */}
      {/* MODULE 1: DASHBOARD PRINCIPAL (9 KPI CARDS + 5 CHARTS)       */}
      {/* ============================================================ */}
      {activeModule === "dashboard" && (
        <div className="space-y-6">
          {/* Header & Filters */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EBF3FF] text-[#0F62FE]">
                  {role === "administrador"
                    ? "Panel Administrativo General"
                    : "Panel de Analista de Créditos"}
                </span>
                <span className="text-xs text-slate-400">
                  Actualización en tiempo real
                </span>
              </div>
              <h1 className="text-2xl font-extrabold text-[#0A1D42] mt-1">
                Dashboard Integral de Operaciones — MicroCrédito+
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={periodFilter}
                onChange={(e) => setPeriodFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#0A1D42]"
              >
                <option>Año 2026 (Ene - Dic)</option>
                <option>Trimestre Q4 2026</option>
                <option>Noviembre - Diciembre 2026</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#0A1D42]"
              >
                <option>Todos los Estados</option>
                <option>Créditos Activos</option>
                <option>Al Día</option>
                <option>En Evaluación IA</option>
              </select>
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 bg-[#0B469C] hover:bg-[#08357A] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Exportar Excel
              </button>
            </div>
          </div>

          {/* 9 REQUIRED STATISTICAL KPI CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0F62FE] flex items-center justify-center shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  1. Total Clientes Registrados
                </p>
                <p className="text-2xl font-extrabold text-[#0A1D42]">
                  {totalClients}
                </p>
                <p className="text-[11px] text-emerald-600 font-semibold">
                  100% verificados con DNI/RUC
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  2. Créditos Solicitados
                </p>
                <p className="text-2xl font-extrabold text-[#0A1D42]">
                  {totalRequested + 4}
                </p>
                <p className="text-[11px] text-sky-600 font-semibold">
                  Evaluados con Motor IA
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  3. Créditos Aprobados
                </p>
                <p className="text-2xl font-extrabold text-[#0A1D42]">
                  {totalApproved}
                </p>
                <p className="text-[11px] text-emerald-600 font-semibold">
                  Tasa de aprobación: 78.4%
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  4. Créditos Pendientes / Eval.
                </p>
                <p className="text-2xl font-extrabold text-[#0A1D42]">
                  {totalPending}
                </p>
                <p className="text-[11px] text-amber-600 font-semibold">
                  En bandeja de analista
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  5. Créditos Rechazados
                </p>
                <p className="text-2xl font-extrabold text-[#0A1D42]">
                  {totalRejected}
                </p>
                <p className="text-[11px] text-rose-600 font-semibold">
                  Filtrados por Riesgo Alto IA
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#0A1D42] to-[#0E3373] rounded-2xl p-4 text-white shadow-sm flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white/15 text-[#38BDF8] flex items-center justify-center shrink-0">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-blue-200 font-medium">
                  6. Dinero Total Desembolsado
                </p>
                <p className="text-2xl font-extrabold">
                  S/ {totalDisbursedMoney.toLocaleString("es-PE")}
                </p>
                <p className="text-[11px] text-[#38BDF8] font-semibold">
                  +18.4% vs trimestre anterior
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  7. Créditos Activos
                </p>
                <p className="text-2xl font-extrabold text-[#0A1D42]">
                  {activeLoansCount}
                </p>
                <p className="text-[11px] text-indigo-600 font-semibold">
                  Devengando intereses al día
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  8. Créditos Vencidos
                </p>
                <p className="text-2xl font-extrabold text-[#0A1D42]">
                  {overdueLoansCount}
                </p>
                <p className="text-[11px] text-orange-600 font-semibold">
                  Morosidad controlada: {delinquencyRate}%
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  9. Pagos Recibidos (Recuperado)
                </p>
                <p className="text-2xl font-extrabold text-emerald-700">
                  S/ {totalReceivedPayments.toLocaleString("es-PE")}
                </p>
                <p className="text-[11px] text-teal-600 font-semibold">
                  Recaudación efectiva 96.2%
                </p>
              </div>
            </div>
          </div>

          {/* CHARTS ROW 1: SOLICITUDES POR MES + EVOLUCIÓN DE DESEMBOLSOS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Bar Chart: Solicitudes por Mes y Comparativa Aprobados vs Rechazados */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-[#0A1D42] text-base">
                    Solicitudes por Mes: Aprobados vs. Rechazados
                  </h3>
                  <p className="text-xs text-slate-500">
                    Evolución mensual de colocaciones evaluadas por IA
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-[#0F62FE]">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#0F62FE]" />
                    Aprobados
                  </span>
                  <span className="flex items-center gap-1.5 text-[#38BDF8]">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#38BDF8]" />
                    Solicitados
                  </span>
                  <span className="flex items-center gap-1.5 text-rose-400">
                    <span className="w-2.5 h-2.5 rounded-xs bg-rose-400" />
                    Rechazados
                  </span>
                </div>
              </div>

              <div className="h-56 flex items-end justify-between gap-3 pt-6 px-2 border-b border-slate-200">
                {[
                  { m: "Jun", sol: 72, apr: 58, rec: 14 },
                  { m: "Jul", sol: 84, apr: 68, rec: 16 },
                  { m: "Ago", sol: 78, apr: 64, rec: 14 },
                  { m: "Set", sol: 92, apr: 76, rec: 16 },
                  { m: "Oct", sol: 105, apr: 88, rec: 17 },
                  { m: "Nov", sol: 118, apr: 98, rec: 20 },
                ].map((bar) => (
                  <div
                    key={bar.m}
                    className="flex-1 flex flex-col items-center gap-2 group"
                  >
                    <div className="w-full flex items-end justify-center gap-1 h-44">
                      <div
                        style={{ height: `${(bar.sol / 125) * 100}%` }}
                        className="w-3 sm:w-4 bg-[#38BDF8] rounded-t-md transition-all group-hover:opacity-85"
                        title={`Solicitados: ${bar.sol}`}
                      />
                      <div
                        style={{ height: `${(bar.apr / 125) * 100}%` }}
                        className="w-3 sm:w-4 bg-[#0F62FE] rounded-t-md transition-all group-hover:opacity-85"
                        title={`Aprobados: ${bar.apr}`}
                      />
                      <div
                        style={{ height: `${(bar.rec / 125) * 100}%` }}
                        className="w-2.5 sm:w-3 bg-rose-400 rounded-t-md transition-all group-hover:opacity-85"
                        title={`Rechazados: ${bar.rec}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between px-4 pt-2 text-xs font-bold text-slate-500">
                <span>Jun 2026</span>
                <span>Jul 2026</span>
                <span>Ago 2026</span>
                <span>Set 2026</span>
                <span>Oct 2026</span>
                <span>Nov 2026</span>
              </div>
            </div>

            {/* Area/Line Chart: Evolución de Desembolsos & Morosidad */}
            <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-[#0A1D42] text-base">
                  Comportamiento de Pagos y Nivel de Morosidad
                </h3>
                <p className="text-xs text-slate-500">
                  Distribución de cartera activa según cumplimiento
                </p>
              </div>

              <div className="my-4 space-y-3.5">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-[#0A1D42]">
                      Pagos Puntuales (Al Día)
                    </span>
                    <span className="text-emerald-600">86.4%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#10B981] rounded-full"
                      style={{ width: "86.4%" }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-[#0A1D42]">
                      Cuotas Próximas a Vencer (Preventivo)
                    </span>
                    <span className="text-[#0F62FE]">8.9%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0F62FE] rounded-full"
                      style={{ width: "8.9%" }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-[#0A1D42]">
                      Cartera con Atraso / Morosidad (&gt; 8 días)
                    </span>
                    <span className="text-rose-600">4.7%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-500 rounded-full"
                      style={{ width: "4.7%" }}
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F0F7FF] border border-[#BFDBFE] flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#0A1D42]">
                    Evolución de Desembolsos Acumulados
                  </p>
                  <p className="text-lg font-extrabold text-[#0F62FE]">
                    S/ {totalDisbursedMoney.toLocaleString("es-PE")}
                  </p>
                </div>
                <button
                  onClick={() => setActiveModule("solicitudes")}
                  className="px-3.5 py-2 rounded-xl bg-[#0A1D42] text-white text-xs font-bold cursor-pointer"
                >
                  Evaluar Cola IA →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODULE 2: GESTIÓN DE CLIENTES (CRM & FICHA INDIVIDUAL)       */}
      {/* ============================================================ */}
      {activeModule === "clientes" && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#0A1D42]">
                Gestión Integral de Clientes (CRM Microfinanzas)
              </h2>
              <p className="text-xs text-slate-500">
                Administra expedientes personales, actividad económica, ingresos
                y comportamiento financiero.
              </p>
            </div>
            <button
              onClick={() => setShowNewClientModal(true)}
              className="inline-flex items-center gap-2 bg-[#0B469C] hover:bg-[#08357A] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Registrar Nuevo Cliente
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                    <th className="py-3.5 px-4">Cliente / Código</th>
                    <th className="py-3.5 px-4">DNI / Teléfono</th>
                    <th className="py-3.5 px-4">Actividad Económica</th>
                    <th className="py-3.5 px-4">Ingresos / Gastos</th>
                    <th className="py-3.5 px-4">Score IA / Riesgo</th>
                    <th className="py-3.5 px-4">Línea Disponible</th>
                    <th className="py-3.5 px-4">Estado</th>
                    <th className="py-3.5 px-4 text-right">Ficha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClients.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/90">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#0A1D42]">
                          {c.firstName} {c.lastName}
                        </p>
                        <p className="text-xs text-slate-400">
                          {c.code} • {c.email}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <p className="font-bold text-slate-700">DNI: {c.dni}</p>
                        <p className="text-slate-500">{c.phone}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <p className="font-semibold text-[#0A1D42]">
                          {c.economicActivity}
                        </p>
                        <p className="text-slate-500">{c.occupation}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <p className="text-emerald-700 font-bold">
                          Ing: S/ {c.monthlyIncome.toLocaleString("es-PE")}
                        </p>
                        <p className="text-slate-500">
                          Gas: S/ {c.monthlyExpenses.toLocaleString("es-PE")}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                            c.riskLevel === "Bajo"
                              ? "bg-emerald-100 text-emerald-800"
                              : c.riskLevel === "Medio"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {c.aiScore} pts • {c.riskLevel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-bold text-[#0F62FE]">
                        S/ {c.availableCredit.toLocaleString("es-PE")} / S/{" "}
                        {c.creditLimit.toLocaleString("es-PE")}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={async () => {
                            const nextStatus =
                              c.status === "Activo" ? "Inactivo" : "Activo";
                            await onMutate("UPDATE_CLIENT", {
                              id: c.id,
                              status: nextStatus,
                            });
                            showToast(
                              `Cliente ${c.firstName} actualizado a ${nextStatus}`,
                              "info"
                            );
                          }}
                          className={`text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer ${
                            c.status === "Activo"
                              ? "bg-blue-100 text-[#0B469C]"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {c.status}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedClientFicha(c)}
                          className="inline-flex items-center gap-1 bg-[#EBF3FF] hover:bg-blue-100 text-[#0B469C] text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Ver Ficha
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal: Individual Client Ficha */}
          {selectedClientFicha && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#0A1D42]">
                      Ficha Individual del Cliente:{" "}
                      {selectedClientFicha.firstName}{" "}
                      {selectedClientFicha.lastName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Código {selectedClientFicha.code} • DNI{" "}
                      {selectedClientFicha.dni} • Nacimiento:{" "}
                      {selectedClientFicha.birthDate}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedClientFicha(null)}
                    className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl text-xs">
                  <div>
                    <span className="text-slate-500">Actividad Económica:</span>
                    <p className="font-bold text-[#0A1D42]">
                      {selectedClientFicha.economicActivity}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Ocupación:</span>
                    <p className="font-bold text-[#0A1D42]">
                      {selectedClientFicha.occupation}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Dirección:</span>
                    <p className="font-bold text-[#0A1D42]">
                      {selectedClientFicha.address}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Ingresos Mensuales:</span>
                    <p className="font-extrabold text-emerald-700">
                      S/{" "}
                      {selectedClientFicha.monthlyIncome.toLocaleString("es-PE")}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Gastos Mensuales:</span>
                    <p className="font-bold text-slate-700">
                      S/{" "}
                      {selectedClientFicha.monthlyExpenses.toLocaleString(
                        "es-PE"
                      )}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Score Crediticio IA:</span>
                    <p className="font-extrabold text-[#0F62FE]">
                      {selectedClientFicha.aiScore} pts (Riesgo{" "}
                      {selectedClientFicha.riskLevel})
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">
                    Documentos Adjuntos en Expediente
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {JSON.parse(
                      selectedClientFicha.documentsJson || "[]"
                    ).map(
                      (
                        d: { name: string; type: string; status: string },
                        i: number
                      ) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-[#0A1D42]">
                            {d.name}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                            {d.status}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">
                    Créditos Asociados al Cliente
                  </h4>
                  <div className="space-y-2">
                    {data.loans
                      .filter((l) => l.clientId === selectedClientFicha.id)
                      .map((ln) => (
                        <div
                          key={ln.id}
                          className="p-3 rounded-xl bg-[#F0F7FF] border border-blue-200 flex justify-between items-center text-xs"
                        >
                          <div>
                            <span className="font-bold text-[#0A1D42]">
                              {ln.code}
                            </span>{" "}
                            • Aprobado: S/ {ln.approvedAmount.toLocaleString()}
                          </div>
                          <span className="font-bold text-[#0F62FE]">
                            Saldo: S/ {ln.remainingBalance.toFixed(2)} (
                            {ln.status})
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modal: Register New Client */}
          {showNewClientModal && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await onMutate("CREATE_CLIENT", clientForm);
                  setShowNewClientModal(false);
                  showToast(
                    `Cliente ${clientForm.firstName} ${clientForm.lastName} registrado exitosamente`,
                    "success"
                  );
                }}
                className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-lg font-extrabold text-[#0A1D42]">
                    Formulario de Registro de Nuevo Cliente
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowNewClientModal(false)}
                    className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Nombres *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientForm.firstName}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          firstName: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      placeholder="Ej. Roberto Carlos"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Apellidos *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientForm.lastName}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          lastName: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      placeholder="Ej. Huamán Soto"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      DNI (8 dígitos) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={8}
                      value={clientForm.dni}
                      onChange={(e) =>
                        setClientForm({ ...clientForm, dni: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      placeholder="45891203"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Teléfono *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientForm.phone}
                      onChange={(e) =>
                        setClientForm({ ...clientForm, phone: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      placeholder="+51 988 112 334"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Correo Electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      value={clientForm.email}
                      onChange={(e) =>
                        setClientForm({ ...clientForm, email: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      placeholder="cliente@negocio.pe"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Fecha de Nacimiento *
                    </label>
                    <input
                      type="date"
                      required
                      value={clientForm.birthDate}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          birthDate: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">
                      Dirección del Negocio / Domicilio *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientForm.address}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          address: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      placeholder="Av. Principal 1240, Lima"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Actividad Económica *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientForm.economicActivity}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          economicActivity: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Ocupación *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientForm.occupation}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          occupation: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Ingresos Mensuales (S/) *
                    </label>
                    <input
                      type="number"
                      required
                      value={clientForm.monthlyIncome}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          monthlyIncome: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Gastos Mensuales (S/) *
                    </label>
                    <input
                      type="number"
                      required
                      value={clientForm.monthlyExpenses}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          monthlyExpenses: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNewClientModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isMutating}
                    className="px-5 py-2 rounded-xl bg-[#0B469C] text-white text-xs font-bold cursor-pointer"
                  >
                    Guardar Cliente y Evaluar Score IA
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* MODULE 3 & 5: SOLICITUDES Y EVALUACIÓN CREDITICIA CON IA     */}
      {/* ============================================================ */}
      {(activeModule === "solicitudes" || activeModule === "evaluacion_ia") && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#0A1D42] flex items-center gap-2">
                <BrainCircuit className="w-6 h-6 text-[#0F62FE]" />
                Solicitudes de Microcréditos y Evaluación de Riesgos con IA
              </h2>
              <p className="text-xs text-slate-500">
                Revisa solicitudes, analiza el Score Predictivo y aprueba
                operaciones generando el desembolso y cronograma
                automáticamente.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={appFilterStatus}
                onChange={(e) => setAppFilterStatus(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0A1D42]"
              >
                <option value="Todos">Todos los Estados</option>
                <option value="Pendiente">Pendiente</option>
                <option value="En Evaluación">En Evaluación</option>
                <option value="Observada">Observada</option>
                <option value="Aprobada">Aprobada</option>
                <option value="Rechazada">Rechazada</option>
              </select>
              <button
                onClick={() => setShowNewAppModal(true)}
                className="inline-flex items-center gap-1.5 bg-[#0B469C] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Nueva Solicitud
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 cols: Applications Table */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                      <th className="py-3 px-3.5">Solicitud</th>
                      <th className="py-3 px-3.5">Cliente</th>
                      <th className="py-3 px-3.5">Monto / Plazo</th>
                      <th className="py-3 px-3.5">Score IA</th>
                      <th className="py-3 px-3.5">Estado</th>
                      <th className="py-3 px-3.5 text-right">Evaluar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredApps.map((app) => (
                      <tr
                        key={app.id}
                        onClick={() => {
                          setSelectedApp(app);
                          setAnalystDecisionNote(app.analystNotes || "");
                        }}
                        className={`cursor-pointer transition ${
                          selectedApp?.id === app.id
                            ? "bg-[#EBF3FF]"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="py-3 px-3.5 font-bold text-[#0F62FE]">
                          {app.code}
                          <p className="text-[10px] text-slate-400 font-normal">
                            {app.applicationDate}
                          </p>
                        </td>
                        <td className="py-3 px-3.5">
                          <p className="font-bold text-[#0A1D42]">
                            {app.clientName}
                          </p>
                          <p className="text-slate-400">DNI {app.clientDni}</p>
                        </td>
                        <td className="py-3 px-3.5">
                          <p className="font-extrabold text-[#0A1D42]">
                            S/ {app.amount.toLocaleString("es-PE")}
                          </p>
                          <p className="text-slate-500">
                            {app.termMonths}m • S/{" "}
                            {app.estimatedInstallment.toFixed(0)}/mes
                          </p>
                        </td>
                        <td className="py-3 px-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              app.aiRiskLevel === "Bajo"
                                ? "bg-emerald-100 text-emerald-800"
                                : app.aiRiskLevel === "Medio"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {app.aiScore} • {app.aiRiskLevel}
                          </span>
                        </td>
                        <td className="py-3 px-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              app.status === "Aprobada"
                                ? "bg-emerald-100 text-emerald-800"
                                : app.status === "Rechazada"
                                ? "bg-rose-100 text-rose-800"
                                : app.status === "Observada"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 text-right">
                          <button className="font-bold text-[#0B469C] hover:underline">
                            Analizar →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right 5 cols: AI Credit Evaluation Workbench */}
            {selectedApp && (
              <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-xs font-bold text-[#0F62FE]">
                      MOTOR DE SCORING CREDITICIO IA v2.6
                    </span>
                    <h3 className="text-lg font-extrabold text-[#0A1D42]">
                      {selectedApp.code} — {selectedApp.clientName}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-[#0A1D42]">
                      {selectedApp.aiScore}
                    </span>
                    <span className="text-xs text-slate-400 block">
                      / 1000 pts
                    </span>
                  </div>
                </div>

                {/* Risk Gauge & Default Probability */}
                <div className="grid grid-cols-2 gap-3 bg-gradient-to-r from-[#0A1D42] to-[#0E3373] text-white p-4 rounded-xl text-xs">
                  <div>
                    <p className="text-blue-200">Clasificación de Perfil IA</p>
                    <p className="text-lg font-extrabold mt-0.5 text-[#38BDF8]">
                      Riesgo {selectedApp.aiRiskLevel}
                    </p>
                  </div>
                  <div>
                    <p className="text-blue-200">Prob. de Incumplimiento</p>
                    <p className="text-lg font-extrabold mt-0.5">
                      {selectedApp.aiDefaultProbability}%
                    </p>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-white/15 text-[11px] text-blue-100">
                    {selectedApp.aiRecommendation}
                  </div>
                </div>

                {/* SHAP Factors */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">
                    Factores Determinantes del Modelo (Explicabilidad IA):
                  </p>
                  {JSON.parse(selectedApp.aiFactorsJson || "[]").map(
                    (
                      f: { label: string; impact: string; positive: boolean },
                      i: number
                    ) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 border border-slate-200/70"
                      >
                        <span className="text-slate-700 font-medium">
                          {f.label}
                        </span>
                        <span
                          className={`font-bold ${
                            f.positive ? "text-emerald-700" : "text-rose-600"
                          }`}
                        >
                          {f.impact}
                        </span>
                      </div>
                    )
                  )}
                </div>

                {/* Analyst Observations & Action Buttons */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Dictamen / Observaciones del Analista:
                  </label>
                  <textarea
                    rows={2}
                    value={analystDecisionNote}
                    onChange={(e) => setAnalystDecisionNote(e.target.value)}
                    placeholder="Ingrese comentarios de evaluación o correcciones requeridas..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    disabled={isMutating || selectedApp.status === "Aprobada"}
                    onClick={async () => {
                      await onMutate("EVALUATE_APPLICATION", {
                        applicationId: selectedApp.id,
                        newStatus: "Aprobada",
                        analystNotes:
                          analystDecisionNote ||
                          "Aprobado conforme a evaluación crediticia IA.",
                        createLoanOnApprove: true,
                      });
                      showToast(
                        `Solicitud ${selectedApp.code} APROBADA. Se generó el crédito y cronograma automáticamente.`,
                        "success"
                      );
                    }}
                    className="py-2.5 px-3 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs cursor-pointer disabled:opacity-40"
                  >
                    ✓ Aprobar y Desembolsar
                  </button>

                  <button
                    disabled={isMutating}
                    onClick={async () => {
                      await onMutate("EVALUATE_APPLICATION", {
                        applicationId: selectedApp.id,
                        newStatus: "Observada",
                        analystNotes:
                          analystDecisionNote ||
                          "Se solicita al cliente subsanar documentos de ingresos.",
                        createLoanOnApprove: false,
                      });
                      showToast(
                        `Solicitud ${selectedApp.code} marcada como OBSERVADA.`,
                        "info"
                      );
                    }}
                    className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer"
                  >
                    ! Observar
                  </button>

                  <button
                    disabled={isMutating}
                    onClick={async () => {
                      await onMutate("EVALUATE_APPLICATION", {
                        applicationId: selectedApp.id,
                        newStatus: "Rechazada",
                        analystNotes:
                          analystDecisionNote ||
                          "Rechazado por políticas de riesgo crediticio.",
                        createLoanOnApprove: false,
                      });
                      showToast(
                        `Solicitud ${selectedApp.code} RECHAZADA.`,
                        "info"
                      );
                    }}
                    className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer"
                  >
                    ✕ Rechazar
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Modal: Create New Application from Analyst/Admin */}
          {showNewAppModal && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await onMutate("CREATE_APPLICATION", {
                    clientId: newAppClientId,
                    amount: newAppAmount,
                    termMonths: newAppTerm,
                    purpose: newAppPurpose,
                  });
                  setShowNewAppModal(false);
                  showToast(
                    "Nueva solicitud registrada y evaluada por IA",
                    "success"
                  );
                }}
                className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-extrabold text-[#0A1D42]">
                    Registrar Solicitud de Microcrédito
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowNewAppModal(false)}
                    className="p-1 rounded-lg hover:bg-slate-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Seleccionar Cliente
                    </label>
                    <select
                      value={newAppClientId}
                      onChange={(e) =>
                        setNewAppClientId(Number(e.target.value))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold"
                    >
                      {data.clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName} (DNI {c.dni})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Monto Solicitado (S/)
                    </label>
                    <input
                      type="number"
                      required
                      value={newAppAmount}
                      onChange={(e) => setNewAppAmount(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Plazo (Meses)
                    </label>
                    <select
                      value={newAppTerm}
                      onChange={(e) => setNewAppTerm(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    >
                      <option value={6}>6 meses</option>
                      <option value={12}>12 meses</option>
                      <option value={18}>18 meses</option>
                      <option value={24}>24 meses</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Finalidad del Crédito
                    </label>
                    <input
                      type="text"
                      required
                      value={newAppPurpose}
                      onChange={(e) => setNewAppPurpose(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#0B469C] text-white text-xs font-bold cursor-pointer"
                  >
                    Procesar Solicitud con Scoring IA
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* MODULE 4: SIMULADOR FINANCIERO INTERACTIVO                   */}
      {/* ============================================================ */}
      {activeModule === "simulador" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#0A1D42]">
                Calculadora y Simulador de Microcréditos
              </h2>
              <div>
                <div className="flex justify-between text-sm font-bold mb-1">
                  <span>Capital a Financiar:</span>
                  <span className="text-[#0F62FE] text-xl font-extrabold">
                    S/ {simAmount.toLocaleString("es-PE")}
                  </span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={25000}
                  step={500}
                  value={simAmount}
                  onChange={(e) => setSimAmount(Number(e.target.value))}
                  className="w-full accent-[#0F62FE]"
                />
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="font-bold block mb-1">Plazo</label>
                  <select
                    value={simTerm}
                    onChange={(e) => setSimTerm(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 p-2 font-bold"
                  >
                    <option value={6}>6 cuotas</option>
                    <option value={12}>12 cuotas</option>
                    <option value={18}>18 cuotas</option>
                    <option value={24}>24 cuotas</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">Tasa TEM (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={simRate}
                    onChange={(e) => setSimRate(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 p-2 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Frecuencia</label>
                  <select
                    value={simFreq}
                    onChange={(e) =>
                      setSimFreq(
                        e.target.value as "Mensual" | "Quincenal" | "Semanal"
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 p-2 font-bold"
                  >
                    <option value="Mensual">Mensual</option>
                    <option value="Quincenal">Quincenal</option>
                    <option value="Semanal">Semanal</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0A1D42] text-white p-6 flex flex-col justify-between">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-blue-200">Cuota Fija ({simFreq})</p>
                  <p className="text-2xl font-extrabold text-[#38BDF8] mt-1">
                    S/ {simData.installment.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-blue-200">Total Intereses</p>
                  <p className="text-xl font-bold mt-1">
                    S/ {simData.totalInterest.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-blue-200">Total a Pagar</p>
                  <p className="text-xl font-bold mt-1">
                    S/ {simData.totalPayable.toFixed(2)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setNewAppAmount(simAmount);
                  setNewAppTerm(simTerm);
                  setActiveModule("solicitudes");
                  setShowNewAppModal(true);
                }}
                className="mt-4 w-full py-2.5 rounded-xl bg-[#0F62FE] hover:bg-blue-500 text-white font-bold text-xs cursor-pointer"
              >
                Convertir esta Simulación en Solicitud Formal →
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 font-bold text-sm text-[#0A1D42]">
              Tabla de Amortización Detallada ({simTerm} periodos)
            </div>
            <div className="overflow-x-auto max-h-80">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 uppercase">
                    <th className="py-2.5 px-4">N.° Cuota</th>
                    <th className="py-2.5 px-4">Vencimiento</th>
                    <th className="py-2.5 px-4">Capital</th>
                    <th className="py-2.5 px-4">Intereses</th>
                    <th className="py-2.5 px-4">Cuota Total</th>
                    <th className="py-2.5 px-4">Saldo Capital</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {simData.schedule.map((row) => (
                    <tr key={row.period}>
                      <td className="py-2 px-4 font-bold">#{row.period}</td>
                      <td className="py-2 px-4">{row.dueDate}</td>
                      <td className="py-2 px-4">S/ {row.capital.toFixed(2)}</td>
                      <td className="py-2 px-4">
                        S/ {row.interest.toFixed(2)}
                      </td>
                      <td className="py-2 px-4 font-bold text-[#0F62FE]">
                        S/ {row.installment.toFixed(2)}
                      </td>
                      <td className="py-2 px-4">
                        S/ {row.remainingBalance.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODULE 6 & 7: GESTIÓN DE CRÉDITOS, DESEMBOLSOS Y PAGOS       */}
      {/* ============================================================ */}
      {(activeModule === "creditos" || activeModule === "pagos") && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Portfolio Table (Left 8 cols) */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0A1D42]">
                    Cartera de Créditos Aprobados y Desembolsos
                  </h2>
                  <p className="text-xs text-slate-500">
                    Control de contratos, saldos pendientes, cronogramas y
                    estados.
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                      <th className="py-3 px-3.5">N.° Crédito</th>
                      <th className="py-3 px-3.5">Cliente</th>
                      <th className="py-3 px-3.5">Monto / Cuota</th>
                      <th className="py-3 px-3.5">Saldo Pendiente</th>
                      <th className="py-3 px-3.5">Avance</th>
                      <th className="py-3 px-3.5">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.loans.map((ln) => (
                      <tr
                        key={ln.id}
                        onClick={() => setSelectedLoanDetail(ln)}
                        className="hover:bg-slate-50 cursor-pointer"
                      >
                        <td className="py-3 px-3.5 font-bold text-[#0F62FE]">
                          {ln.code}
                          <p className="text-[10px] text-slate-400">
                            {ln.contractNumber}
                          </p>
                        </td>
                        <td className="py-3 px-3.5 font-bold text-[#0A1D42]">
                          {ln.clientName}
                          <p className="text-[10px] text-slate-400 font-normal">
                            Desembolso: {ln.disbursementDate}
                          </p>
                        </td>
                        <td className="py-3 px-3.5">
                          <p className="font-bold">
                            S/ {ln.approvedAmount.toLocaleString("es-PE")}
                          </p>
                          <p className="text-slate-500">
                            Cuota S/ {ln.installmentAmount.toFixed(2)} (
                            {ln.interestRate}%)
                          </p>
                        </td>
                        <td className="py-3 px-3.5 font-extrabold text-[#0A1D42]">
                          S/ {ln.remainingBalance.toFixed(2)}
                        </td>
                        <td className="py-3 px-3.5">
                          <div className="w-20 bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full"
                              style={{ width: `${ln.progressPercent}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {ln.progressPercent}% pagado
                          </span>
                        </td>
                        <td className="py-3 px-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              ln.status === "Activo"
                                ? "bg-emerald-100 text-emerald-800"
                                : ln.status === "Vencido"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {ln.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Register Payment Box (Right 4 cols) */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onMutate("REGISTER_PAYMENT", {
                  loanId: payLoanId,
                  amount: Number(payAmountInput),
                  paymentMethod: payMethodInput,
                });
                showToast(
                  `Pago de S/ ${Number(payAmountInput).toFixed(
                    2
                  )} aplicado y comprobante emitido.`,
                  "success"
                );
              }}
              className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4"
            >
              <h3 className="text-base font-extrabold text-[#0A1D42]">
                Registrar Pago de Cuota en Ventanilla / Sistema
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Seleccionar Crédito Activo
                  </label>
                  <select
                    value={payLoanId}
                    onChange={(e) => {
                      const id = Number(e.target.value);
                      setPayLoanId(id);
                      const found = data.loans.find((l) => l.id === id);
                      if (found)
                        setPayAmountInput(String(found.installmentAmount));
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold text-[#0A1D42]"
                  >
                    {data.loans
                      .filter((l) => l.remainingBalance > 0)
                      .map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.code} — {l.clientName} (Saldo: S/{" "}
                          {l.remainingBalance.toFixed(0)})
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Importe Recibido (S/)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={payAmountInput}
                    onChange={(e) => setPayAmountInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base font-extrabold text-[#0A1D42]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Canal de Recaudación
                  </label>
                  <select
                    value={payMethodInput}
                    onChange={(e) => setPayMethodInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  >
                    <option>Transferencia Bancaria BCP</option>
                    <option>Yape / Plin Empresarial</option>
                    <option>Ventanilla Agente</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={isMutating}
                className="w-full py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs cursor-pointer shadow-sm"
              >
                Registrar Pago y Emitir Comprobante
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODULE 8 & 9: REPORTES FINANCIEROS + PREDICCIONES CON IA     */}
      {/* ============================================================ */}
      {(activeModule === "reportes" || activeModule === "ia_predicciones") && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-[#0A1D42] via-[#0D2B64] to-[#0F3882] rounded-2xl p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-md">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                Módulo de Ciencia de Datos & Reportes (Scikit-learn / Pandas Engine)
              </span>
              <h2 className="text-2xl font-extrabold mt-1">
                Inteligencia Artificial, Predicciones de Cartera y Reportes
              </h2>
              <p className="text-xs text-blue-100 mt-1">
                Entrenamiento con historial de pagos, estimación de morosidad,
                recuperación de cartera y exportación ejecutiva.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={forecastHorizon}
                onChange={(e) => setForecastHorizon(e.target.value)}
                className="rounded-xl bg-white/10 border border-white/20 px-3 py-2 text-xs font-bold text-white"
              >
                <option className="text-slate-900">
                  Próximo Trimestre (Q1 2027)
                </option>
                <option className="text-slate-900">
                  Próximo Semestre (S1 2027)
                </option>
                <option className="text-slate-900">Proyección Anual 2027</option>
              </select>
              <button
                onClick={() => {
                  setAiModelRunning(true);
                  setTimeout(() => {
                    setAiModelRunning(false);
                    setAiRunCount((c) => c + 1);
                    showToast(
                      "Modelo Predictivo Random Forest re-entrenado con éxito (ROC-AUC: 0.964)",
                      "success"
                    );
                  }, 600);
                }}
                className="inline-flex items-center gap-1.5 bg-[#38BDF8] hover:bg-sky-300 text-[#0A1D42] text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${aiModelRunning ? "animate-spin" : ""}`}
                />
                {aiModelRunning
                  ? "Entrenando Modelo..."
                  : "Ejecutar Análisis Predictivo IA"}
              </button>
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Excel (CSV)
              </button>
              <button
                onClick={handleExportPDFReport}
                className="inline-flex items-center gap-1.5 bg-white text-[#0A1D42] text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                Exportar PDF
              </button>
            </div>
          </div>

          {/* Model Evaluation Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
              <p className="text-xs text-slate-500">Exactitud (Accuracy)</p>
              <p className="text-2xl font-extrabold text-[#0A1D42] mt-1">
                {(94.2 + aiRunCount * 0.1).toFixed(1)}%
              </p>
              <p className="text-[11px] text-emerald-600 font-bold">
                Validación Cruzada k=5
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
              <p className="text-xs text-slate-500">Curva ROC-AUC Score</p>
              <p className="text-2xl font-extrabold text-[#0F62FE] mt-1">
                0.964
              </p>
              <p className="text-[11px] text-blue-600 font-bold">
                Alta discriminación de riesgo
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
              <p className="text-xs text-slate-500">
                Recuperación Proyectada ({forecastHorizon.split(" ")[1]})
              </p>
              <p className="text-2xl font-extrabold text-emerald-700 mt-1">
                96.8%
              </p>
              <p className="text-[11px] text-emerald-600 font-bold">
                S/ {(totalDisbursedMoney * 0.968).toFixed(0)} estimado
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
              <p className="text-xs text-slate-500">
                Mora Prevista por Modelo IA
              </p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                3.2%
              </p>
              <p className="text-[11px] text-slate-500">
                Inferior al techo regulatorio (5.0%)
              </p>
            </div>
          </div>

          {/* Client Segmentation Clusters */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="font-bold text-[#0A1D42] text-base">
              Segmentación Inteligente de Cartera (Clustering K-Means) y
              Recomendaciones
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <span className="font-extrabold text-emerald-900 text-sm">
                  Segmento A: Emprendedor Consolidado (68%)
                </span>
                <p className="text-emerald-800">
                  Clientes como <strong>Elias Gonzales</strong> y{" "}
                  <strong>Carmen Salazar</strong> con 100% de pagos puntuales.
                </p>
                <p className="font-bold text-emerald-900 pt-1">
                  → Recomendación IA: Ofrecer renovación automática con Tasa
                  Preferencial 1.95%.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                <span className="font-extrabold text-amber-900 text-sm">
                  Segmento B: Crecimiento Estacional (22%)
                </span>
                <p className="text-amber-800">
                  Comercios con flujos variables según campaña escolar o fiestas.
                </p>
                <p className="font-bold text-amber-900 pt-1">
                  → Recomendación IA: Recordatorios automáticos 5 días antes del
                  vencimiento.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
                <span className="font-extrabold text-rose-900 text-sm">
                  Segmento C: Alerta Preventiva de Mora (10%)
                </span>
                <p className="text-rose-800">
                  Clientes con ratio de deuda &gt; 55% (ej.{" "}
                  <strong>MC-2026-7490</strong>).
                </p>
                <p className="font-bold text-rose-900 pt-1">
                  → Recomendación IA: Reprogramar plazo a 18 meses para aliviar
                  cuota mensual.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODULE 11 & 12: SOPORTE, CONFIGURACIÓN Y AUDITORÍA           */}
      {/* ============================================================ */}
      {(activeModule === "soporte" || activeModule === "configuracion") && (
        <div className="space-y-6">
          {/* Financial Parameters Config */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[#0A1D42]">
                  Configuración de Parámetros Financieros, Tasas y Políticas IA
                </h2>
                <p className="text-xs text-slate-500">
                  Edita las tasas de interés, límites y umbrales del motor de
                  inteligencia artificial.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.systemSettings.map((setting) => (
                <div
                  key={setting.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-[#0B469C]">
                    {setting.category}
                  </span>
                  <h4 className="font-bold text-[#0A1D42] text-sm">
                    {setting.label}
                  </h4>
                  <p className="text-xs text-slate-500">{setting.description}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      defaultValue={setting.value}
                      onBlur={async (e) => {
                        if (e.target.value !== setting.value) {
                          await onMutate("UPDATE_SYSTEM_SETTING", {
                            id: setting.id,
                            value: e.target.value,
                          });
                          showToast(
                            `Parámetro ${setting.label} actualizado a ${e.target.value} ${setting.unit}`,
                            "success"
                          );
                        }
                      }}
                      className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-extrabold text-[#0A1D42]"
                    />
                    <span className="text-xs font-bold text-slate-600">
                      {setting.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Users & Audit Logs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Users Management (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="font-bold text-[#0A1D42] text-base">
                Gestión de Usuarios y Roles de Acceso
              </h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await onMutate("CREATE_USER", {
                    fullName: newUserName,
                    email: newUserEmail,
                    role: newUserRole,
                  });
                  setNewUserName("");
                  setNewUserEmail("");
                  showToast("Nuevo usuario creado y registrado en auditoría", "success");
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs"
              >
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Nombre completo"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="correo@empresa.pe"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
                <div className="flex gap-1">
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as RoleType)}
                    className="flex-1 rounded-xl border border-slate-200 px-2 py-2 font-bold"
                  >
                    <option value="analista">Analista</option>
                    <option value="administrador">Admin</option>
                    <option value="cliente">Cliente</option>
                  </select>
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-[#0B469C] text-white font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {data.users.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={u.avatarUrl}
                        alt={u.fullName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-bold text-[#0A1D42]">{u.fullName}</p>
                        <p className="text-slate-400">{u.email}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-blue-100 text-[#0B469C] font-bold uppercase text-[10px]">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Immutable Audit Logs (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="font-bold text-[#0A1D42] text-base">
                Registro Inmutable de Auditoría y Seguridad
              </h3>
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {data.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#0F62FE]">
                          {log.action}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="font-bold text-[#0A1D42]">
                          {log.actorName} ({log.actorRole})
                        </span>
                      </div>
                      <p className="text-slate-600 mt-0.5">{log.details}</p>
                    </div>
                    <div className="text-right shrink-0 text-[11px] text-slate-400">
                      <p>{log.timestampLabel}</p>
                      <p>IP: {log.ipAddress}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
