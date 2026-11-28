"use client";

import React, { useState } from "react";
import {
  PlatformData,
  LoanRecord,
  InstallmentRecord,
  PaymentRecord,
  calculateLoanSimulation,
} from "./types";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Headphones,
  PlusCircle,
  CreditCard,
  Download,
  Calendar,
  ShieldCheck,
  Sparkles,
  Send,
  Eye,
  X,
  Check,
  Clock,
  AlertCircle,
  Upload,
  Calculator,
  Printer,
} from "lucide-react";

interface ClientPortalProps {
  activeSection: string;
  setActiveSection: (sec: string) => void;
  data: PlatformData;
  onMutate: (action: string, payload: Record<string, unknown>) => Promise<void>;
  isMutating: boolean;
  showToast: (msg: string, type?: "success" | "info") => void;
}

export default function ClientPortalView({
  activeSection,
  setActiveSection,
  data,
  onMutate,
  isMutating,
  showToast,
}: ClientPortalProps) {
  // Primary client is Elias Gonzales (id = 1)
  const client =
    data.clients.find((c) => c.firstName === "Elias") || data.clients[0];
  const clientLoans = data.loans.filter((l) => l.clientId === client?.id);
  const activeLoan: LoanRecord =
    clientLoans.find((l) => l.status === "Activo") ||
    clientLoans[0] || {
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
    };

  const loanInstallments = data.installments.filter(
    (i) => i.loanId === activeLoan.id
  );
  const clientPayments = data.payments.filter((p) => p.clientId === client?.id);
  const clientApps = data.loanApplications.filter(
    (a) => a.clientId === client?.id
  );
  const clientNotifications = data.notifications.filter(
    (n) => n.targetRole === "cliente" || n.clientId === client?.id
  );
  const clientTickets = data.supportTickets.filter(
    (t) => t.clientId === client?.id
  );

  // Modals state
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedInstallment, setSelectedInstallment] =
    useState<InstallmentRecord | null>(null);
  const [payAmount, setPayAmount] = useState<string>(
    String(activeLoan.installmentAmount || 450)
  );
  const [payMethod, setPayMethod] = useState("Transferencia Bancaria BCP");
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDocsModal, setShowDocsModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(
    null
  );

  // Simulator & Application state
  const [simAmount, setSimAmount] = useState(5000);
  const [simTerm, setSimTerm] = useState(12);
  const [simRate, setSimRate] = useState(2.2);
  const [simFreq, setSimFreq] = useState<"Mensual" | "Quincenal" | "Semanal">(
    "Mensual"
  );
  const [appPurpose, setAppPurpose] = useState(
    "Compra de mercadería mayorista y ampliación de anaqueles para campaña"
  );
  const [uploadedDocName, setUploadedDocName] = useState(
    "Boletas_Ventas_Recientes_2026.pdf"
  );

  // Profile form state
  const [profilePhone, setProfilePhone] = useState(
    client?.phone || "+51 987 654 321"
  );
  const [profileEmail, setProfileEmail] = useState(
    client?.email || "elias.gonzales@bodegasanmartin.pe"
  );
  const [profileAddress, setProfileAddress] = useState(
    client?.address ||
      "Av. Próceres de la Independencia 1840, San Juan de Lurigancho, Lima"
  );
  const [profileIncome, setProfileIncome] = useState(
    String(client?.monthlyIncome || 5200)
  );
  const [profileExpenses, setProfileExpenses] = useState(
    String(client?.monthlyExpenses || 1850)
  );

  // Support chat state
  const [ticketCategory, setTicketCategory] = useState("Consulta de Cuota");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");
  const [chatReply, setChatReply] = useState("");

  const simResult = calculateLoanSimulation({
    amount: simAmount,
    monthlyRatePercent: simRate,
    periods: simTerm,
    frequency: simFreq,
  });

  const handleQuickPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    await onMutate("REGISTER_PAYMENT", {
      loanId: activeLoan.id,
      installmentId: selectedInstallment?.id || null,
      amount: Number(payAmount),
      paymentMethod: payMethod,
      notes: `Pago registrado desde Portal del Cliente (${payMethod})`,
    });
    setShowPayModal(false);
    showToast(
      `¡Pago de S/ ${Number(payAmount).toFixed(2)} registrado con éxito! Saldo actualizado.`,
      "success"
    );
  };

  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    await onMutate("CREATE_APPLICATION", {
      clientId: client?.id || 1,
      amount: simAmount,
      purpose: appPurpose,
      termMonths: simTerm,
      paymentFrequency: simFreq,
      interestRate: simRate,
      monthlyIncome: client?.monthlyIncome || 5200,
      monthlyExpenses: client?.monthlyExpenses || 1850,
      economicActivity:
        client?.economicActivity || "Comercio Minorista - Bodega y Minimarket",
      documents: [
        "DNI_Elias_Gonzales_Vigente.pdf",
        "Ficha_RUC_10468923151.pdf",
        uploadedDocName,
      ],
    });
    showToast(
      `Solicitud por S/ ${simAmount.toLocaleString()} enviada a Evaluación Crediticia IA`,
      "success"
    );
    setActiveSection("creditos");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!client) return;
    await onMutate("UPDATE_CLIENT", {
      id: client.id,
      phone: profilePhone,
      email: profileEmail,
      address: profileAddress,
      monthlyIncome: Number(profileIncome),
      monthlyExpenses: Number(profileExpenses),
    });
    showToast("Datos de perfil actualizados correctamente", "success");
  };

  const handlePrintReceipt = (receipt: PaymentRecord) => {
    const content = [
      "====================================================",
      "         MICROCRÉDITO+ - COMPROBANTE DE PAGO        ",
      "          Tu progreso, nuestro apoyo                ",
      "====================================================",
      `N.° Comprobante : ${receipt.receiptCode}`,
      `Fecha de Pago   : ${receipt.paymentDate}`,
      `Cliente         : ${receipt.clientName}`,
      `DNI             : ${client?.dni || "46892315"}`,
      `Crédito N.°     : ${receipt.loanCode}`,
      `Cuota Aplicada  : Cuota N.° ${receipt.installmentNumber}`,
      `Medio de Pago   : ${receipt.paymentMethod}`,
      `N.° Operación   : ${receipt.referenceNumber}`,
      "----------------------------------------------------",
      `IMPORTE PAGADO  : S/ ${receipt.amount.toFixed(2)}`,
      `ESTADO          : ${receipt.status.toUpperCase()}`,
      "====================================================",
      "Documento electrónico generado por MicroCrédito+.",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${receipt.receiptCode}_MicroCreditoMas.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Comprobante ${receipt.receiptCode} descargado`, "info");
  };

  const circleRadius = 42;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const progressVal = activeLoan.progressPercent || 35;
  const strokeDashoffset =
    circleCircumference - (progressVal / 100) * circleCircumference;

  return (
    <div className="space-y-5">
      {/* ============================================================ */}
      {/* TAB 1: INICIO (EXACT MATCH TO PROVIDED REFERENCE DESIGN)     */}
      {/* ============================================================ */}
      {activeSection === "inicio" && (
        <div className="space-y-5">
          {/* HERO WELCOME BANNER */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#D6E8FF] via-[#C3DFFF] to-[#CCE4FF] border border-[#B8D8FF] shadow-sm min-h-[178px] flex flex-col md:flex-row items-center justify-between px-6 sm:px-8 py-5">
            {/* Decorative diagonal translucent blue geometric ribbons in middle-left */}
            <div
              className="pointer-events-none absolute inset-y-0 left-[36%] w-40 bg-gradient-to-br from-[#3B82F6]/25 to-[#1D4ED8]/35 -skew-x-18 hidden lg:block"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 left-[41%] w-16 bg-white/30 -skew-x-18 hidden lg:block"
              aria-hidden="true"
            />

            {/* Left Column: Greeting & CTA */}
            <div className="relative z-10 max-w-md space-y-2.5 text-left">
              <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#0A1D42] leading-tight">
                ¡Hola, {client?.firstName || "Elias"}!
              </h1>
              <p className="text-[#1E293B] text-[15px] sm:text-base font-medium">
                Gestiona tus microcréditos de forma fácil y segura.
              </p>
              <div className="pt-1.5">
                <button
                  onClick={() => setActiveSection("solicitar")}
                  className="inline-flex items-center gap-2.5 bg-[#0B469C] hover:bg-[#08357A] text-white font-semibold text-sm sm:text-[15px] px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer active:scale-[0.99]"
                >
                  <span>Solicitar un crédito</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Center: Shopkeeper Photo */}
            <div className="relative z-10 mt-4 md:mt-0 md:mx-auto flex items-end justify-center">
              <div className="relative w-64 sm:w-80 h-[155px] sm:h-[168px] rounded-xl overflow-hidden shadow-inner border border-white/50">
                <img
                  src="https://images.pexels.com/photos/34674788/pexels-photo-34674788.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=500&w=800"
                  alt="Emprendedor MicroCrédito+"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#C3DFFF]/40 via-transparent to-[#CCE4FF]/40" />
              </div>
            </div>

            {/* Right Column: Tilted Brush Typography "Tu esfuerzo también cuenta" */}
            <div className="relative z-10 hidden xl:flex flex-col items-center justify-center pr-2 select-none">
              <div
                className="text-[#0C2D6B] font-extrabold text-[25px] leading-[1.12] tracking-tight text-center -rotate-6"
                style={{
                  fontFamily:
                    "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive, sans-serif",
                }}
              >
                <div>Tu esfuerzo</div>
                <div>también</div>
                <div className="relative inline-block">
                  cuenta
                  <svg
                    viewBox="0 0 120 14"
                    className="w-28 h-3.5 mt-0.5 text-[#1366D6]"
                    fill="none"
                  >
                    <path
                      d="M4 10C35 3 85 2 116 7"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* 3 SUMMARY KPI CARDS ROW */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1: Crédito Disponible */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_2px_10px_rgba(10,29,66,0.04)] flex items-center gap-4">
              {/* Custom Money Bag SVG matching reference */}
              <div className="w-14 h-14 rounded-2xl bg-[#EBF3FF] flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 48 48"
                  className="w-10 h-10 text-[#0F62FE]"
                  fill="currentColor"
                >
                  <path d="M19 6c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2l-2 4h-6l-2-4zm-3 6h16l1.5 2.5C38.5 18 41 23.5 41 30c0 6.6-5.4 12-12 12H19c-6.6 0-12-5.4-12-12 0-6.5 2.5-12 7.5-15.5L16 12z" />
                  <text
                    x="24"
                    y="33"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="16"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    $
                  </text>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-600 text-[13px] font-medium">
                  Crédito Disponible
                </p>
                <p className="text-[#0A1D42] text-[26px] font-extrabold leading-tight mt-0.5">
                  S/{" "}
                  {(client?.availableCredit ?? 5000).toLocaleString("es-PE", {
                    maximumFractionDigits: 0,
                  })}
                </p>
                <p className="text-slate-400 text-xs mt-0.5">
                  de S/{" "}
                  {(client?.creditLimit ?? 10000).toLocaleString("es-PE", {
                    maximumFractionDigits: 0,
                  })}
                </p>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-[#1358C8] rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          ((client?.availableCredit ?? 5000) /
                            Math.max(1, client?.creditLimit ?? 10000)) *
                            100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Próximo Pago */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_2px_10px_rgba(10,29,66,0.04)] flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EBF3FF] flex items-center justify-center shrink-0">
                <Calendar className="w-9 h-9 text-[#0F62FE]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-600 text-[13px] font-medium">
                  Próximo Pago
                </p>
                <p className="text-[#0A1D42] text-[25px] font-extrabold leading-tight mt-0.5">
                  {activeLoan.nextPaymentDate}
                </p>
                <p className="text-[#1358C8] text-[15px] font-bold mt-0.5">
                  S/ {activeLoan.installmentAmount.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Card 3: Estado de tu Crédito */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_2px_10px_rgba(10,29,66,0.04)] flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#10B981] flex items-center justify-center shrink-0 shadow-sm">
                <Check className="w-7 h-7 text-white stroke-[3]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-600 text-[13px] font-medium">
                  Estado de tu Crédito
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 bg-[#DCFCE7] text-[#15803D] font-bold text-sm px-3.5 py-1.5 rounded-xl">
                  <CheckCircle2 className="w-4 h-4 fill-[#16A34A] text-white" />
                  <span>{activeLoan.creditHealth || "Al Día"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* MIDDLE ROW: TU CRÉDITO ACTIVO (LEFT) + ACCIONES RÁPIDAS (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left 8 Cols: Tu Crédito Activo */}
            <div className="lg:col-span-8 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_2px_10px_rgba(10,29,66,0.04)] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  {/* Ascending bar chart with arrow icon */}
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 text-[#0F62FE]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M3 20h18M6 16v-4M10 16V9M14 16v-6M18 16V6" />
                    <path d="M5 10l5-4 4 2 5-5" />
                  </svg>
                  <h2 className="text-[#0A1D42] font-bold text-[17px]">
                    Tu Crédito Activo
                  </h2>
                </div>
                <button
                  onClick={() => setShowDetailsModal(true)}
                  className="inline-flex items-center gap-1.5 bg-[#EBF3FF] hover:bg-[#DBEAFE] text-[#0B469C] text-xs font-semibold px-3.5 py-1.5 rounded-full transition cursor-pointer"
                >
                  <span>Ver detalles</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Inner Dark Navy Card */}
              <div className="rounded-2xl bg-gradient-to-r from-[#0A2250] via-[#0D2C66] to-[#103579] p-5 sm:p-6 text-white shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  {/* Left 8 cols of navy card */}
                  <div className="md:col-span-8 space-y-3.5">
                    <p className="text-blue-100/90 text-[15px] font-medium">
                      Crédito N.° {activeLoan.code}
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-3xl sm:text-[34px] font-extrabold tracking-tight">
                        S/{" "}
                        {activeLoan.approvedAmount.toLocaleString("es-PE", {
                          maximumFractionDigits: 0,
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1.5 bg-[#10B981]/25 border border-[#10B981]/40 text-[#A7F3D0] text-xs font-bold px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
                        {activeLoan.creditHealth || "Al Día"}
                      </span>
                    </div>

                    <div className="border-t border-white/15 pt-3.5 grid grid-cols-3 gap-2 sm:gap-4">
                      <div>
                        <p className="text-blue-200/80 text-xs">
                          Cuota Mensual
                        </p>
                        <p className="text-white font-bold text-sm sm:text-[17px] mt-0.5">
                          S/ {activeLoan.installmentAmount.toFixed(2)}
                        </p>
                      </div>
                      <div className="border-l border-white/15 pl-2 sm:pl-4">
                        <p className="text-blue-200/80 text-xs">
                          Fecha de Pago
                        </p>
                        <p className="text-white font-bold text-sm sm:text-[17px] mt-0.5">
                          {activeLoan.nextPaymentDate}
                        </p>
                      </div>
                      <div className="border-l border-white/15 pl-2 sm:pl-4">
                        <p className="text-blue-200/80 text-xs">
                          Saldo Pendiente
                        </p>
                        <p className="text-white font-bold text-sm sm:text-[17px] mt-0.5">
                          S/{" "}
                          {activeLoan.remainingBalance.toLocaleString("es-PE", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right 4 cols: Circular Progress Ring */}
                  <div className="md:col-span-4 md:border-l md:border-white/15 flex flex-col items-center justify-center pt-2 md:pt-0">
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <svg
                        className="w-full h-full -rotate-90"
                        viewBox="0 0 100 100"
                      >
                        <circle
                          cx="50"
                          cy="50"
                          r={circleRadius}
                          fill="transparent"
                          stroke="rgba(255,255,255,0.18)"
                          strokeWidth="8"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r={circleRadius}
                          fill="transparent"
                          stroke="#10B981"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={circleCircumference}
                          strokeDashoffset={strokeDashoffset}
                        />
                      </svg>
                      <span className="absolute text-2xl font-extrabold text-white">
                        {progressVal}%
                      </span>
                    </div>
                    <p className="text-xs text-blue-100 font-medium text-center mt-1 leading-tight">
                      Avance del
                      <br />
                      crédito
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Acciones Rápidas */}
            <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_2px_10px_rgba(10,29,66,0.04)] flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-3.5">
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 text-[#0F62FE] fill-current"
                >
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
                <h2 className="text-[#0A1D42] font-bold text-[17px]">
                  Acciones Rápidas
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 flex-1">
                <button
                  onClick={() => setActiveSection("solicitar")}
                  className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-[#F9FBFF] hover:bg-[#EBF3FF] hover:border-[#93C5FD] p-3.5 transition cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#EBF3FF] group-hover:bg-white flex items-center justify-center text-[#0F62FE]">
                    <PlusCircle className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#0A1D42] text-center leading-tight">
                    Solicitar
                    <br />
                    Crédito
                  </span>
                </button>

                <button
                  onClick={() => {
                    setSelectedInstallment(
                      loanInstallments.find((i) => i.status !== "Pagada") ||
                        null
                    );
                    setPayAmount(String(activeLoan.installmentAmount || 450));
                    setShowPayModal(true);
                  }}
                  className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-[#F9FBFF] hover:bg-[#EBF3FF] hover:border-[#93C5FD] p-3.5 transition cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#EBF3FF] group-hover:bg-white flex items-center justify-center text-[#0F62FE]">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#0A1D42] text-center leading-tight">
                    Realizar
                    <br />
                    Pago
                  </span>
                </button>

                <button
                  onClick={() => setShowDocsModal(true)}
                  className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-[#F9FBFF] hover:bg-[#EBF3FF] hover:border-[#93C5FD] p-3.5 transition cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#EBF3FF] group-hover:bg-white flex items-center justify-center text-[#0F62FE]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#0A1D42] text-center leading-tight">
                    Ver Mis
                    <br />
                    Documentos
                  </span>
                </button>

                <button
                  onClick={() => setActiveSection("soporte")}
                  className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-[#F9FBFF] hover:bg-[#EBF3FF] hover:border-[#93C5FD] p-3.5 transition cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#EBF3FF] group-hover:bg-white flex items-center justify-center text-[#0F62FE]">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#0A1D42] text-center leading-tight">
                    Contactar
                    <br />
                    Soporte
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* BOTTOM ROW: CONSEJOS PARA TU CRECIMIENTO (LEFT) + PROMO NEGOCIO (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left 7 Cols: Consejos para tu crecimiento */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="text-lg" role="img" aria-label="idea">
                  💡
                </span>
                <h3 className="text-[#0A1D42] font-bold text-base">
                  Consejos para tu crecimiento
                </h3>
              </div>

              <div className="flex-1 bg-[#E6F0FF] border border-[#C6DFFF] rounded-2xl px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-white/80 flex items-center justify-center text-[#0F62FE] shrink-0">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <path d="M3 20h18M6 17v-3M10 17v-6M14 17v-8M18 17V7" />
                      <path d="M5 11l5-4 4 2 5-5" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[#0A1D42] font-bold text-sm sm:text-[15px]">
                      Mantén tus pagos al día y aumenta tu límite de crédito.
                    </p>
                    <p className="text-slate-600 text-xs sm:text-[13px] mt-0.5">
                      Tu historial positivo te abre más oportunidades.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveSection("solicitar")}
                  className="w-9 h-9 rounded-full bg-[#1E78FF] hover:bg-[#0B469C] text-white flex items-center justify-center shrink-0 transition cursor-pointer shadow-sm"
                  title="Simular ampliación de línea"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right 5 Cols: Microcréditos para hacer crecer tu negocio */}
            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-r from-[#07193B] via-[#0B2556] to-[#0E3272] p-5 text-white flex items-center justify-between gap-4 shadow-md relative overflow-hidden">
              <div className="space-y-2.5 z-10">
                <h3 className="text-lg sm:text-[19px] font-extrabold leading-snug">
                  Microcréditos para
                  <br />
                  hacer{" "}
                  <span className="text-[#38BDF8]">crecer tu negocio</span>
                </h3>
                <button
                  onClick={() => setActiveSection("solicitar")}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-blue-50 text-[#0A1D42] font-bold text-xs px-4 py-2 rounded-full transition cursor-pointer shadow-sm"
                >
                  <span>Solicita ahora</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Storefront + Growth Arrow Illustration matching reference */}
              <div className="relative z-10 flex items-end gap-1.5 shrink-0">
                <svg
                  viewBox="0 0 110 80"
                  className="w-28 h-20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Storefront outline */}
                  <rect
                    x="8"
                    y="30"
                    width="44"
                    height="38"
                    rx="3"
                    stroke="#E2E8F0"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M4 30L12 16H48L56 30H4Z"
                    stroke="#E2E8F0"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="16"
                    y="44"
                    width="12"
                    height="24"
                    stroke="#93C5FD"
                    strokeWidth="2"
                  />
                  <rect
                    x="33"
                    y="44"
                    width="12"
                    height="12"
                    stroke="#93C5FD"
                    strokeWidth="2"
                  />
                  {/* Rising Bars */}
                  <rect
                    x="62"
                    y="50"
                    width="8"
                    height="18"
                    rx="1.5"
                    fill="#1D4ED8"
                  />
                  <rect
                    x="74"
                    y="38"
                    width="8"
                    height="30"
                    rx="1.5"
                    fill="#2563EB"
                  />
                  <rect
                    x="86"
                    y="24"
                    width="8"
                    height="44"
                    rx="1.5"
                    fill="#38BDF8"
                  />
                  {/* Upward Green Arrow */}
                  <path
                    d="M56 54C70 46 84 32 98 12"
                    stroke="#10B981"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M89 11H99V21"
                    stroke="#10B981"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: MIS CRÉDITOS (CRONOGRAMA DETALLADO Y CONTRATOS)       */}
      {/* ============================================================ */}
      {activeSection === "creditos" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div>
              <h2 className="text-xl font-extrabold text-[#0A1D42]">
                Mis Créditos y Cronograma de Pagos
              </h2>
              <p className="text-sm text-slate-500">
                Consulta tus préstamos vigentes, contratos digitales y el detalle
                de tus cuotas.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setShowDocsModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0A1D42] hover:bg-slate-50 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#0F62FE]" />
                Contrato {activeLoan.contractNumber}
              </button>
              <button
                onClick={() => setActiveSection("solicitar")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B469C] text-white text-xs font-bold hover:bg-[#08357A] cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                Nueva Solicitud
              </button>
            </div>
          </div>

          {/* Loans List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {clientLoans.map((ln) => (
              <div
                key={ln.id}
                className={`rounded-2xl p-5 border transition ${
                  ln.status === "Activo"
                    ? "bg-gradient-to-br from-[#0A2250] to-[#103579] text-white border-[#1E40AF]"
                    : "bg-white text-[#0A1D42] border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      ln.status === "Activo"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {ln.status} • {ln.creditHealth}
                  </span>
                  <span className="text-xs opacity-75">
                    Desembolso: {ln.disbursementDate}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <p className="text-xs opacity-80">Crédito N.° {ln.code}</p>
                    <p className="text-2xl font-extrabold mt-0.5">
                      S/ {ln.approvedAmount.toLocaleString("es-PE")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs opacity-80">Saldo Pendiente</p>
                    <p className="text-lg font-bold">
                      S/ {ln.remainingBalance.toFixed(2)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-current/10 flex items-center justify-between text-xs">
                  <span>
                    Cuota: <strong>S/ {ln.installmentAmount.toFixed(2)}</strong>{" "}
                    ({ln.paymentFrequency})
                  </span>
                  <span>
                    Tasa TEM: <strong>{ln.interestRate}%</strong> • Plazo:{" "}
                    <strong>{ln.termMonths}m</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Amortization Schedule Table for Active Loan */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-[#0A1D42] text-base">
                  Cronograma de Cuotas — Crédito {activeLoan.code}
                </h3>
                <p className="text-xs text-slate-500">
                  Actualización automática de saldos al registrar cada pago.
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedInstallment(
                    loanInstallments.find((i) => i.status !== "Pagada") || null
                  );
                  setPayAmount(String(activeLoan.installmentAmount));
                  setShowPayModal(true);
                }}
                className="inline-flex items-center gap-2 bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                Pagar Próxima Cuota (S/ {activeLoan.installmentAmount.toFixed(2)})
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F8FAFC] text-slate-600 text-xs uppercase border-b border-slate-200">
                    <th className="py-3 px-4">N.° Cuota</th>
                    <th className="py-3 px-4">Vencimiento</th>
                    <th className="py-3 px-4">Capital</th>
                    <th className="py-3 px-4">Interés</th>
                    <th className="py-3 px-4">Total Cuota</th>
                    <th className="py-3 px-4">Saldo Capital</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loanInstallments.map((inst) => (
                    <tr key={inst.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-bold text-[#0A1D42]">
                        Cuota #{inst.installmentNumber}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{inst.dueDate}</td>
                      <td className="py-3 px-4 text-slate-600">
                        S/ {inst.capital.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        S/ {inst.interest.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#0A1D42]">
                        S/ {inst.totalAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        S/ {inst.remainingPrincipal.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                            inst.status === "Pagada"
                              ? "bg-emerald-100 text-emerald-800"
                              : inst.status === "Próxima a Vencer"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {inst.status === "Pagada" && (
                            <Check className="w-3 h-3" />
                          )}
                          {inst.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {inst.status === "Pagada" ? (
                          <span className="text-xs text-slate-400 font-medium">
                            {inst.receiptCode || "Pagado"}
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedInstallment(inst);
                              setPayAmount(String(inst.totalAmount));
                              setShowPayModal(true);
                            }}
                            className="text-xs font-bold text-[#0F62FE] hover:underline cursor-pointer"
                          >
                            Pagar ahora →
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Client Loan Applications History */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
            <h3 className="font-bold text-[#0A1D42] text-base mb-3">
              Estado de Mis Solicitudes de Microcrédito
            </h3>
            <div className="space-y-3">
              {clientApps.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/70"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0A1D42] text-sm">
                        {app.code}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-blue-100 text-blue-800">
                        {app.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        Score IA: {app.aiScore} pts ({app.aiRiskLevel})
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{app.purpose}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-[#0A1D42] text-base">
                      S/ {app.amount.toLocaleString("es-PE")}
                    </p>
                    <p className="text-xs text-slate-500">
                      {app.termMonths} meses • Cuota est. S/{" "}
                      {app.estimatedInstallment.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: SOLICITAR CRÉDITO + SIMULADOR INTERACTIVO             */}
      {/* ============================================================ */}
      {activeSection === "solicitar" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#0A1D42] flex items-center gap-2">
                <Calculator className="w-6 h-6 text-[#0F62FE]" />
                Simulador Financiero y Solicitud de Microcrédito
              </h2>
              <p className="text-sm text-slate-500">
                Calcula tus cuotas en tiempo real y envía tu solicitud con
                pre-evaluación mediante Inteligencia Artificial.
              </p>
            </div>
            <div className="bg-[#EBF3FF] text-[#0B469C] px-4 py-2 rounded-xl text-xs font-bold">
              Línea Pre-Aprobada: S/{" "}
              {(client?.availableCredit ?? 5000).toLocaleString("es-PE")}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Simulator Controls & Form (Left 7 cols) */}
            <form
              onSubmit={handleCreateApplication}
              className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-5"
            >
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-bold text-[#0A1D42]">
                    Monto a Solicitar (S/)
                  </label>
                  <span className="text-2xl font-extrabold text-[#0F62FE]">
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
                  className="w-full accent-[#0F62FE] cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>S/ 1,000</span>
                  <span>S/ 10,000</span>
                  <span>S/ 25,000</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Plazo de Devolución
                  </label>
                  <select
                    value={simTerm}
                    onChange={(e) => setSimTerm(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#0A1D42]"
                  >
                    <option value={6}>6 periodos</option>
                    <option value={12}>12 periodos</option>
                    <option value={18}>18 periodos</option>
                    <option value={24}>24 periodos</option>
                    <option value={36}>36 periodos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Frecuencia de Pago
                  </label>
                  <select
                    value={simFreq}
                    onChange={(e) =>
                      setSimFreq(
                        e.target.value as "Mensual" | "Quincenal" | "Semanal"
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#0A1D42]"
                  >
                    <option value="Mensual">Mensual</option>
                    <option value="Quincenal">Quincenal</option>
                    <option value="Semanal">Semanal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Tasa TEM Preferencial (%)
                  </label>
                  <select
                    value={simRate}
                    onChange={(e) => setSimRate(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#0A1D42]"
                  >
                    <option value={1.95}>1.95% (Cliente VIP)</option>
                    <option value={2.2}>2.20% (Estándar Bodega)</option>
                    <option value={2.5}>2.50% (Activo Fijo)</option>
                    <option value={2.9}>2.90% (Microempresa)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Finalidad del Microcrédito
                </label>
                <input
                  type="text"
                  required
                  value={appPurpose}
                  onChange={(e) => setAppPurpose(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0A1D42]"
                  placeholder="Ej. Compra de mercadería, maquinaria, capital de trabajo..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Ingresos Mensuales Declarados (S/)
                  </label>
                  <input
                    type="number"
                    readOnly
                    value={client?.monthlyIncome || 5200}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-sm text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Documento de Sustento Adjunto
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={uploadedDocName}
                      onChange={(e) => setUploadedDocName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
                    />
                    <span className="p-2 rounded-xl bg-[#EBF3FF] text-[#0F62FE]">
                      <Upload className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isMutating}
                className="w-full py-3 rounded-xl bg-[#0B469C] hover:bg-[#08357A] text-white font-bold text-sm shadow-md transition cursor-pointer disabled:opacity-50"
              >
                {isMutating
                  ? "Procesando con IA..."
                  : `Enviar Solicitud por S/ ${simAmount.toLocaleString("es-PE")} →`}
              </button>
            </form>

            {/* Live Financial Summary & AI Pre-Score (Right 5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#0A1D42] to-[#0E3373] p-6 text-white shadow-md space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-blue-200 font-bold">
                    Resultado de Simulación
                  </span>
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full font-bold">
                    Pre-Aprobado por IA
                  </span>
                </div>
                <div>
                  <p className="text-xs text-blue-200">
                    Cuota Estimada ({simFreq})
                  </p>
                  <p className="text-4xl font-extrabold mt-1">
                    S/ {simResult.installment.toFixed(2)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/15 text-xs">
                  <div>
                    <p className="text-blue-200">Monto Solicitado</p>
                    <p className="text-base font-bold mt-0.5">
                      S/ {simAmount.toLocaleString("es-PE")}
                    </p>
                  </div>
                  <div>
                    <p className="text-blue-200">Total Intereses</p>
                    <p className="text-base font-bold mt-0.5">
                      S/ {simResult.totalInterest.toFixed(2)}
                    </p>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-white/10 flex justify-between items-center">
                    <span className="text-blue-200">Monto Total a Devolver:</span>
                    <span className="text-lg font-extrabold text-[#38BDF8]">
                      S/ {simResult.totalPayable.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-[#0A1D42] font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-[#0F62FE]" />
                  Pre-Evaluación Inteligente (Score {client?.aiScore || 845} pts)
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tu cuota simulada de{" "}
                  <strong>S/ {simResult.installment.toFixed(2)}</strong>{" "}
                  representa solo el{" "}
                  <strong>
                    {(
                      (simResult.installment /
                        Math.max(
                          1,
                          (client?.monthlyIncome || 5200) -
                            (client?.monthlyExpenses || 1850)
                        )) *
                      100
                    ).toFixed(1)}
                    %
                  </strong>{" "}
                  de tu flujo de caja neto mensual, clasificándote en{" "}
                  <span className="text-emerald-700 font-bold">
                    Riesgo Bajo
                  </span>
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Simulated Amortization Schedule Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-[#0A1D42] text-sm">
                Cronograma Proyectado de Amortización ({simTerm} cuotas)
              </h3>
              <span className="text-xs text-slate-500">
                Método Francés Cuota Fija
              </span>
            </div>
            <div className="overflow-x-auto max-h-72">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase">
                    <th className="py-2.5 px-4">Periodo</th>
                    <th className="py-2.5 px-4">Vencimiento</th>
                    <th className="py-2.5 px-4">Capital</th>
                    <th className="py-2.5 px-4">Interés</th>
                    <th className="py-2.5 px-4">Cuota Total</th>
                    <th className="py-2.5 px-4">Saldo Pendiente</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {simResult.schedule.map((r) => (
                    <tr key={r.period} className="hover:bg-slate-50">
                      <td className="py-2 px-4 font-bold text-[#0A1D42]">
                        #{r.period}
                      </td>
                      <td className="py-2 px-4">{r.dueDate}</td>
                      <td className="py-2 px-4">S/ {r.capital.toFixed(2)}</td>
                      <td className="py-2 px-4">S/ {r.interest.toFixed(2)}</td>
                      <td className="py-2 px-4 font-bold text-[#0F62FE]">
                        S/ {r.installment.toFixed(2)}
                      </td>
                      <td className="py-2 px-4">
                        S/ {r.remainingBalance.toFixed(2)}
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
      {/* TAB 4: PAGOS Y COMPROBANTES                                  */}
      {/* ============================================================ */}
      {activeSection === "pagos" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#0A1D42]">
                Centro de Pagos y Comprobantes Electrónicos
              </h2>
              <p className="text-sm text-slate-500">
                Realiza el pago de tus cuotas y descarga tus constancias en
                tiempo real.
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedInstallment(
                  loanInstallments.find((i) => i.status !== "Pagada") || null
                );
                setPayAmount(String(activeLoan.installmentAmount));
                setShowPayModal(true);
              }}
              className="inline-flex items-center gap-2 bg-[#0B469C] hover:bg-[#08357A] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer shadow-sm"
            >
              <CreditCard className="w-4 h-4" />
              Registrar Nuevo Pago de Demostración
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100">
              <h3 className="font-bold text-[#0A1D42] text-sm">
                Historial de Pagos Realizados y Comprobantes Emitidos
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                    <th className="py-3 px-4">Comprobante</th>
                    <th className="py-3 px-4">Crédito</th>
                    <th className="py-3 px-4">Cuota</th>
                    <th className="py-3 px-4">Fecha Operación</th>
                    <th className="py-3 px-4">Canal de Pago</th>
                    <th className="py-3 px-4">Importe</th>
                    <th className="py-3 px-4 text-right">Constancia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {clientPayments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-[#0F62FE]">
                        {pay.receiptCode}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0A1D42]">
                        {pay.loanCode}
                      </td>
                      <td className="py-3 px-4">
                        Cuota N.° {pay.installmentNumber}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {pay.paymentDate}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {pay.paymentMethod}
                      </td>
                      <td className="py-3 px-4 font-extrabold text-emerald-700">
                        S/ {pay.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedReceipt(pay)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1D42] bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Ver
                        </button>
                        <button
                          onClick={() => handlePrintReceipt(pay)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0F62FE] bg-[#EBF3FF] hover:bg-blue-100 px-2.5 py-1 rounded-lg cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Descargar
                        </button>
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
      {/* TAB 5: MI PERFIL                                             */}
      {/* ============================================================ */}
      {activeSection === "perfil" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm text-center space-y-4">
            <img
              src="https://images.pexels.com/photos/34674788/pexels-photo-34674788.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=300&w=300"
              alt="Elias Gonzales"
              className="w-24 h-24 rounded-full object-cover mx-auto border-4 border-[#EBF3FF]"
            />
            <div>
              <h3 className="text-xl font-extrabold text-[#0A1D42]">
                {client?.firstName} {client?.lastName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                DNI: {client?.dni} • Código: {client?.code}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                Cliente Verificado • Score IA {client?.aiScore}
              </span>
            </div>
            <div className="text-left border-t border-slate-100 pt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Actividad Económica:</span>
                <span className="font-bold text-[#0A1D42] text-right">
                  {client?.economicActivity}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ocupación:</span>
                <span className="font-bold text-[#0A1D42] text-right">
                  {client?.occupation}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Clasificación de Riesgo:</span>
                <span className="font-bold text-emerald-700">
                  Riesgo {client?.riskLevel}
                </span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4"
          >
            <h3 className="text-lg font-extrabold text-[#0A1D42]">
              Actualizar Mis Datos de Contacto y Financieros
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Teléfono Celular
                </label>
                <input
                  type="text"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Dirección del Negocio / Domicilio
                </label>
                <input
                  type="text"
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Ingresos Mensuales Promedio (S/)
                </label>
                <input
                  type="number"
                  value={profileIncome}
                  onChange={(e) => setProfileIncome(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Gastos Operativos / Familiares (S/)
                </label>
                <input
                  type="number"
                  value={profileExpenses}
                  onChange={(e) => setProfileExpenses(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isMutating}
                className="bg-[#0B469C] hover:bg-[#08357A] text-white font-bold text-xs px-6 py-2.5 rounded-xl cursor-pointer"
              >
                Guardar Cambios en Mi Ficha
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 6: NOTIFICACIONES                                        */}
      {/* ============================================================ */}
      {activeSection === "notificaciones" && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-[#0A1D42]">
                Mis Notificaciones y Alertas
              </h2>
              <p className="text-xs text-slate-500">
                Avisos automáticos sobre tus cuotas, solicitudes y beneficios.
              </p>
            </div>
            <button
              onClick={() =>
                onMutate("MARK_NOTIFICATION_READ", { markAll: true })
              }
              className="text-xs font-bold text-[#0F62FE] hover:underline cursor-pointer"
            >
              Marcar todas como leídas
            </button>
          </div>
          <div className="space-y-3">
            {clientNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  notif.isRead
                    ? "bg-white border-slate-200/70"
                    : "bg-[#F0F7FF] border-[#93C5FD]"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {!notif.isRead && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
                    )}
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-[#0B469C]">
                      {notif.category}
                    </span>
                    <h4 className="font-bold text-[#0A1D42] text-sm">
                      {notif.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-600">{notif.message}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-slate-400">
                    {notif.dateLabel}
                  </span>
                  <button
                    onClick={() => {
                      onMutate("MARK_NOTIFICATION_READ", { id: notif.id });
                      setActiveSection(notif.targetModule || "pagos");
                    }}
                    className="text-xs font-bold text-[#0F62FE] bg-white border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 cursor-pointer"
                  >
                    Ver operación →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 7: SOPORTE Y ATENCIÓN AL CLIENTE                         */}
      {/* ============================================================ */}
      {activeSection === "soporte" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onMutate("CREATE_SUPPORT_TICKET", {
                clientId: client?.id || 1,
                clientName: "Elias Gonzales",
                category: ticketCategory,
                subject: ticketSubject,
                description: ticketDesc,
              });
              setTicketSubject("");
              setTicketDesc("");
              showToast("Consulta registrada en mesa de ayuda", "success");
            }}
            className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4"
          >
            <h3 className="text-lg font-extrabold text-[#0A1D42]">
              Registrar Nueva Consulta o Solicitud de Ayuda
            </h3>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Categoría
              </label>
              <select
                value={ticketCategory}
                onChange={(e) => setTicketCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option>Consulta de Cuota</option>
                <option>Ampliación de Línea</option>
                <option>Comprobante de Pago</option>
                <option>Reprogramación de Fecha</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Asunto
              </label>
              <input
                type="text"
                required
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="Ej. Consulta sobre pre-pago de cuota"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Descripción
              </label>
              <textarea
                rows={3}
                required
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                placeholder="Escribe tu mensaje para tu analista asignado..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={isMutating}
              className="w-full py-2.5 rounded-xl bg-[#0B469C] hover:bg-[#08357A] text-white font-bold text-xs cursor-pointer"
            >
              Enviar Caso a Soporte MicroCrédito+
            </button>
          </form>

          {/* Chat & Tickets History */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-lg font-extrabold text-[#0A1D42]">
              Chat en Línea con Mi Analista ({clientTickets[0]?.ticketCode})
            </h3>
            {clientTickets.map((tkt) => {
              const msgs = JSON.parse(tkt.messagesJson || "[]");
              return (
                <div
                  key={tkt.id}
                  className="border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div>
                      <span className="font-bold text-sm text-[#0A1D42]">
                        {tkt.ticketCode}: {tkt.subject}
                      </span>
                      <p className="text-xs text-slate-500">
                        Atendido por: {tkt.assignedTo}
                      </p>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-[#0B469C]">
                      {tkt.status}
                    </span>
                  </div>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {msgs.map(
                      (
                        m: { sender: string; role: string; text: string; time: string },
                        idx: number
                      ) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl text-xs ${
                            m.role === "cliente"
                              ? "bg-[#EBF3FF] text-[#0A1D42] ml-8"
                              : "bg-slate-100 text-slate-800 mr-8"
                          }`}
                        >
                          <div className="flex justify-between font-bold mb-1">
                            <span>{m.sender}</span>
                            <span className="text-[10px] text-slate-400">
                              {m.time}
                            </span>
                          </div>
                          <p>{m.text}</p>
                        </div>
                      )
                    )}
                  </div>
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={chatReply}
                      onChange={(e) => setChatReply(e.target.value)}
                      placeholder="Escribe una respuesta en el chat..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!chatReply.trim()) return;
                        await onMutate("REPLY_SUPPORT_TICKET", {
                          ticketId: tkt.id,
                          messageText: chatReply,
                        });
                        setChatReply("");
                        showToast("Mensaje enviado al analista", "info");
                      }}
                      className="px-4 py-2 rounded-xl bg-[#0F62FE] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Enviar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: REGISTRAR PAGO DE CUOTA                               */}
      {/* ============================================================ */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#0A1D42]">
                Realizar Pago — Crédito {activeLoan.code}
              </h3>
              <button
                onClick={() => setShowPayModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleQuickPayment} className="space-y-4">
              <div className="bg-[#F0F7FF] p-3.5 rounded-xl text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600">Crédito Activo:</span>
                  <span className="font-bold text-[#0A1D42]">
                    {activeLoan.code}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Saldo Pendiente Actual:</span>
                  <span className="font-bold text-[#0F62FE]">
                    S/ {activeLoan.remainingBalance.toFixed(2)}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Importe a Pagar (S/)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base font-extrabold text-[#0A1D42]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Método / Canal de Pago (Simulación Demo)
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-[#0A1D42]"
                >
                  <option>Transferencia Bancaria BCP</option>
                  <option>Yape / Plin Empresarial</option>
                  <option>Débito Automático BBVA</option>
                  <option>Agente Multired / KasNet</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isMutating}
                  className="px-5 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold cursor-pointer shadow-sm"
                >
                  {isMutating
                    ? "Procesando..."
                    : `Confirmar Pago S/ ${Number(payAmount).toFixed(2)}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: DETALLES DEL CRÉDITO ACTIVO                           */}
      {/* ============================================================ */}
      {showDetailsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#0A1D42]">
                  Ficha Técnica del Crédito N.° {activeLoan.code}
                </h3>
                <p className="text-xs text-slate-500">
                  Contrato {activeLoan.contractNumber} • Desembolsado el{" "}
                  {activeLoan.disbursementDate}
                </p>
              </div>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl text-xs">
              <div>
                <span className="text-slate-500">Monto Aprobado:</span>
                <p className="font-extrabold text-[#0A1D42] text-sm">
                  S/ {activeLoan.approvedAmount.toLocaleString("es-PE")}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Saldo Pendiente:</span>
                <p className="font-extrabold text-[#0F62FE] text-sm">
                  S/ {activeLoan.remainingBalance.toFixed(2)}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Total Amortizado:</span>
                <p className="font-extrabold text-emerald-700 text-sm">
                  S/ {activeLoan.paidAmount.toFixed(2)} (
                  {activeLoan.progressPercent}%)
                </p>
              </div>
              <div>
                <span className="text-slate-500">Tasa Efectiva Mensual:</span>
                <p className="font-bold text-[#0A1D42]">
                  {activeLoan.interestRate}% TEM
                </p>
              </div>
              <div>
                <span className="text-slate-500">Plazo Pactado:</span>
                <p className="font-bold text-[#0A1D42]">
                  {activeLoan.termMonths} cuotas ({activeLoan.paymentFrequency})
                </p>
              </div>
              <div>
                <span className="text-slate-500">Medio de Desembolso:</span>
                <p className="font-bold text-[#0A1D42]">
                  {activeLoan.disbursementMethod}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setActiveSection("creditos");
                }}
                className="px-4 py-2 rounded-xl bg-[#0B469C] text-white text-xs font-bold cursor-pointer"
              >
                Ver Cronograma Completo →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: MIS DOCUMENTOS Y CONTRATOS                            */}
      {/* ============================================================ */}
      {showDocsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#0A1D42]">
                Expediente Digital y Documentos — Elias Gonzales
              </h3>
              <button
                onClick={() => setShowDocsModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-2.5">
              {JSON.parse(client?.documentsJson || "[]").map(
                (
                  doc: { name: string; type: string; status: string; date: string },
                  idx: number
                ) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-[#0F62FE]" />
                      <div>
                        <p className="font-bold text-[#0A1D42]">{doc.name}</p>
                        <p className="text-slate-500">
                          {doc.type} • Subido el {doc.date}
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      {doc.status}
                    </span>
                  </div>
                )
              )}
              <div className="flex items-center justify-between p-3 rounded-xl border border-blue-200 bg-[#EBF3FF] text-xs">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#0B469C]" />
                  <div>
                    <p className="font-bold text-[#0A1D42]">
                      Contrato_Microcredito_{activeLoan.contractNumber}.pdf
                    </p>
                    <p className="text-slate-600">
                      Firma Digital Verificada • Crédito {activeLoan.code}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    showToast(
                      `Contrato ${activeLoan.contractNumber} descargado correctamente`,
                      "info"
                    )
                  }
                  className="px-3 py-1 rounded-lg bg-[#0B469C] text-white font-bold cursor-pointer"
                >
                  Descargar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: VISOR DE COMPROBANTE DE PAGO                          */}
      {/* ============================================================ */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-[#0A1D42]">
                Comprobante Electrónico {selectedReceipt.receiptCode}
              </h3>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 space-y-2.5 text-xs">
              <div className="text-center border-b border-slate-200 pb-2">
                <p className="font-extrabold text-[#0A1D42] text-sm">
                  MICROCRÉDITO+ FINTECH S.A.C.
                </p>
                <p className="text-slate-500">
                  Constancia Oficial de Abono de Cuota
                </p>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">N.° Comprobante:</span>
                <span className="font-bold text-[#0A1D42]">
                  {selectedReceipt.receiptCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Titular:</span>
                <span className="font-bold text-[#0A1D42]">
                  {selectedReceipt.clientName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Crédito Asociado:</span>
                <span className="font-bold text-[#0A1D42]">
                  {selectedReceipt.loanCode} (Cuota #
                  {selectedReceipt.installmentNumber})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fecha y Hora:</span>
                <span className="font-bold text-[#0A1D42]">
                  {selectedReceipt.paymentDate}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Canal / Referencia:</span>
                <span className="font-bold text-[#0A1D42]">
                  {selectedReceipt.paymentMethod} ({selectedReceipt.referenceNumber})
                </span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-sm">
                <span className="font-bold text-[#0A1D42]">TOTAL PAGADO:</span>
                <span className="font-extrabold text-emerald-700 text-base">
                  S/ {selectedReceipt.amount.toFixed(2)}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => handlePrintReceipt(selectedReceipt)}
                className="inline-flex items-center gap-1.5 bg-[#0B469C] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Descargar Constancia
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
