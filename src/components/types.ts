export type RoleType = "cliente" | "analista" | "administrador";

export interface UserRecord {
  id: number;
  fullName: string;
  email: string;
  role: RoleType;
  avatarUrl: string;
  status: string;
  clientId: number | null;
  lastLogin: string;
}

export interface ClientDocument {
  name: string;
  type: string;
  status: string;
  date: string;
}

export interface ClientRecord {
  id: number;
  code: string;
  firstName: string;
  lastName: string;
  dni: string;
  phone: string;
  email: string;
  address: string;
  birthDate: string;
  economicActivity: string;
  occupation: string;
  monthlyIncome: number;
  monthlyExpenses: number;
  existingDebts: number;
  creditLimit: number;
  availableCredit: number;
  aiScore: number;
  riskLevel: "Bajo" | "Medio" | "Alto" | string;
  status: "Activo" | "Inactivo" | string;
  documentsJson: string;
}

export interface AIFactor {
  label: string;
  impact: string;
  positive: boolean;
}

export interface LoanApplicationRecord {
  id: number;
  code: string;
  clientId: number;
  clientName: string;
  clientDni: string;
  amount: number;
  purpose: string;
  termMonths: number;
  paymentFrequency: string;
  interestRate: number;
  estimatedInstallment: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  economicActivity: string;
  status: "Pendiente" | "En Evaluación" | "Observada" | "Aprobada" | "Rechazada" | string;
  aiScore: number;
  aiRiskLevel: "Bajo" | "Medio" | "Alto" | string;
  aiDefaultProbability: number;
  aiRecommendation: string;
  aiFactorsJson: string;
  analystNotes: string;
  assignedAnalyst: string;
  documentsJson: string;
  applicationDate: string;
}

export interface LoanRecord {
  id: number;
  code: string;
  applicationId: number | null;
  clientId: number;
  clientName: string;
  clientDni: string;
  approvedAmount: number;
  disbursedAmount: number;
  interestRate: number;
  termMonths: number;
  paymentFrequency: string;
  installmentAmount: number;
  remainingBalance: number;
  paidAmount: number;
  progressPercent: number;
  nextPaymentDate: string;
  approvalDate: string;
  disbursementDate: string;
  disbursementMethod: string;
  contractNumber: string;
  creditHealth: "Al Día" | "Por Vencer" | "Vencido" | string;
  status: "Activo" | "Finalizado" | "Vencido" | "Cancelado" | string;
}

export interface InstallmentRecord {
  id: number;
  loanId: number;
  loanCode: string;
  clientId: number;
  clientName: string;
  installmentNumber: number;
  dueDate: string;
  capital: number;
  interest: number;
  totalAmount: number;
  paidAmount: number;
  remainingPrincipal: number;
  status: "Pagada" | "Pendiente" | "Próxima a Vencer" | "Vencida" | "Pago Parcial" | string;
  paymentDate: string | null;
  receiptCode: string | null;
}

export interface PaymentRecord {
  id: number;
  receiptCode: string;
  loanId: number;
  loanCode: string;
  installmentId: number | null;
  installmentNumber: number;
  clientId: number;
  clientName: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  referenceNumber: string;
  status: string;
  notes: string;
}

export interface NotificationRecord {
  id: number;
  targetRole: string;
  clientId: number | null;
  title: string;
  message: string;
  category: string;
  relatedCode: string;
  targetModule: string;
  isRead: boolean;
  dateLabel: string;
}

export interface ChatMessage {
  sender: string;
  role: string;
  text: string;
  time: string;
}

export interface SupportTicketRecord {
  id: number;
  ticketCode: string;
  clientId: number;
  clientName: string;
  category: string;
  subject: string;
  description: string;
  status: "Abierto" | "En Proceso" | "Resuelto" | string;
  priority: string;
  assignedTo: string;
  messagesJson: string;
}

export interface SystemSettingRecord {
  id: number;
  key: string;
  label: string;
  value: string;
  unit: string;
  category: string;
  description: string;
  updatedBy: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: number;
  actorName: string;
  actorRole: string;
  action: string;
  module: string;
  targetRef: string;
  details: string;
  ipAddress: string;
  timestampLabel: string;
}

export interface PlatformData {
  users: UserRecord[];
  clients: ClientRecord[];
  loanApplications: LoanApplicationRecord[];
  loans: LoanRecord[];
  installments: InstallmentRecord[];
  payments: PaymentRecord[];
  notifications: NotificationRecord[];
  supportTickets: SupportTicketRecord[];
  systemSettings: SystemSettingRecord[];
  auditLogs: AuditLogRecord[];
}

export function formatPEN(amount: number, decimals = 2): string {
  return `S/ ${amount.toLocaleString("es-PE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export interface AmortizationRow {
  period: number;
  dueDate: string;
  installment: number;
  capital: number;
  interest: number;
  remainingBalance: number;
}

export function calculateLoanSimulation(params: {
  amount: number;
  monthlyRatePercent: number;
  periods: number;
  frequency: "Mensual" | "Quincenal" | "Semanal";
}) {
  const { amount, monthlyRatePercent, periods, frequency } = params;
  const factor =
    frequency === "Mensual" ? 1 : frequency === "Quincenal" ? 0.5 : 0.25;
  const periodicRate = (monthlyRatePercent / 100) * factor;

  const installment =
    periodicRate > 0
      ? (amount * periodicRate * Math.pow(1 + periodicRate, periods)) /
        (Math.pow(1 + periodicRate, periods) - 1)
      : amount / Math.max(1, periods);

  let balance = amount;
  let totalInterest = 0;
  const rows: AmortizationRow[] = [];

  const baseDate = new Date(2026, 11, 15); // 15 Dic 2026
  const monthNames = [
    "Ene.",
    "Feb.",
    "Mar.",
    "Abr.",
    "May.",
    "Jun.",
    "Jul.",
    "Ago.",
    "Set.",
    "Oct.",
    "Nov.",
    "Dic.",
  ];

  for (let i = 1; i <= periods; i++) {
    const interest = balance * periodicRate;
    const capital = Math.min(balance, installment - interest);
    balance = Math.max(0, balance - capital);
    totalInterest += interest;

    const d = new Date(baseDate);
    if (frequency === "Mensual") {
      d.setMonth(d.getMonth() + i);
    } else if (frequency === "Quincenal") {
      d.setDate(d.getDate() + i * 15);
    } else {
      d.setDate(d.getDate() + i * 7);
    }

    const dueDate = `${String(d.getDate()).padStart(2, "0")} ${
      monthNames[d.getMonth()]
    } ${d.getFullYear()}`;

    rows.push({
      period: i,
      dueDate,
      installment: Number(installment.toFixed(2)),
      capital: Number(capital.toFixed(2)),
      interest: Number(interest.toFixed(2)),
      remainingBalance: Number(balance.toFixed(2)),
    });
  }

  const totalPayable = amount + totalInterest;

  return {
    installment: Number(installment.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalPayable: Number(totalPayable.toFixed(2)),
    schedule: rows,
  };
}
