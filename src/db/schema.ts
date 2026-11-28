import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull(), // 'cliente' | 'analista' | 'administrador'
  avatarUrl: text("avatar_url").notNull(),
  status: text("status").notNull().default("Activo"),
  clientId: integer("client_id"),
  lastLogin: text("last_login").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  dni: text("dni").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  address: text("address").notNull(),
  birthDate: text("birth_date").notNull(),
  economicActivity: text("economic_activity").notNull(),
  occupation: text("occupation").notNull(),
  monthlyIncome: doublePrecision("monthly_income").notNull(),
  monthlyExpenses: doublePrecision("monthly_expenses").notNull(),
  existingDebts: doublePrecision("existing_debts").notNull().default(0),
  creditLimit: doublePrecision("credit_limit").notNull().default(10000),
  availableCredit: doublePrecision("available_credit").notNull().default(5000),
  aiScore: integer("ai_score").notNull().default(780),
  riskLevel: text("risk_level").notNull().default("Bajo"), // 'Bajo' | 'Medio' | 'Alto'
  status: text("status").notNull().default("Activo"), // 'Activo' | 'Inactivo'
  documentsJson: text("documents_json").notNull().default("[]"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const loanApplications = pgTable("loan_applications", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  clientId: integer("client_id").notNull(),
  clientName: text("client_name").notNull(),
  clientDni: text("client_dni").notNull(),
  amount: doublePrecision("amount").notNull(),
  purpose: text("purpose").notNull(),
  termMonths: integer("term_months").notNull(),
  paymentFrequency: text("payment_frequency").notNull().default("Mensual"), // 'Mensual' | 'Quincenal' | 'Semanal'
  interestRate: doublePrecision("interest_rate").notNull().default(2.5),
  estimatedInstallment: doublePrecision("estimated_installment").notNull(),
  monthlyIncome: doublePrecision("monthly_income").notNull(),
  monthlyExpenses: doublePrecision("monthly_expenses").notNull(),
  economicActivity: text("economic_activity").notNull(),
  status: text("status").notNull().default("Pendiente"), // 'Pendiente' | 'En Evaluación' | 'Observada' | 'Aprobada' | 'Rechazada'
  aiScore: integer("ai_score").notNull(),
  aiRiskLevel: text("ai_risk_level").notNull(), // 'Bajo' | 'Medio' | 'Alto'
  aiDefaultProbability: doublePrecision("ai_default_probability").notNull(),
  aiRecommendation: text("ai_recommendation").notNull(),
  aiFactorsJson: text("ai_factors_json").notNull().default("[]"),
  analystNotes: text("analyst_notes").notNull().default(""),
  assignedAnalyst: text("assigned_analyst").notNull().default("Valeria Mendoza"),
  documentsJson: text("documents_json").notNull().default("[]"),
  applicationDate: text("application_date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const loans = pgTable("loans", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  applicationId: integer("application_id"),
  clientId: integer("client_id").notNull(),
  clientName: text("client_name").notNull(),
  clientDni: text("client_dni").notNull(),
  approvedAmount: doublePrecision("approved_amount").notNull(),
  disbursedAmount: doublePrecision("disbursed_amount").notNull(),
  interestRate: doublePrecision("interest_rate").notNull(),
  termMonths: integer("term_months").notNull(),
  paymentFrequency: text("payment_frequency").notNull().default("Mensual"),
  installmentAmount: doublePrecision("installment_amount").notNull(),
  remainingBalance: doublePrecision("remaining_balance").notNull(),
  paidAmount: doublePrecision("paid_amount").notNull(),
  progressPercent: integer("progress_percent").notNull(),
  nextPaymentDate: text("next_payment_date").notNull(),
  approvalDate: text("approval_date").notNull(),
  disbursementDate: text("disbursement_date").notNull(),
  disbursementMethod: text("disbursement_method").notNull().default("Transferencia CCI"),
  contractNumber: text("contract_number").notNull(),
  creditHealth: text("credit_health").notNull().default("Al Día"), // 'Al Día' | 'Por Vencer' | 'Vencido'
  status: text("status").notNull().default("Activo"), // 'Activo' | 'Finalizado' | 'Vencido' | 'Cancelado'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const installments = pgTable("installments", {
  id: serial("id").primaryKey(),
  loanId: integer("loan_id").notNull(),
  loanCode: text("loan_code").notNull(),
  clientId: integer("client_id").notNull(),
  clientName: text("client_name").notNull(),
  installmentNumber: integer("installment_number").notNull(),
  dueDate: text("due_date").notNull(),
  capital: doublePrecision("capital").notNull(),
  interest: doublePrecision("interest").notNull(),
  totalAmount: doublePrecision("total_amount").notNull(),
  paidAmount: doublePrecision("paid_amount").notNull().default(0),
  remainingPrincipal: doublePrecision("remaining_principal").notNull(),
  status: text("status").notNull().default("Pendiente"), // 'Pagada' | 'Pendiente' | 'Próxima a Vencer' | 'Vencida' | 'Pago Parcial'
  paymentDate: text("payment_date"),
  receiptCode: text("receipt_code"),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  receiptCode: text("receipt_code").notNull(),
  loanId: integer("loan_id").notNull(),
  loanCode: text("loan_code").notNull(),
  installmentId: integer("installment_id"),
  installmentNumber: integer("installment_number").notNull(),
  clientId: integer("client_id").notNull(),
  clientName: text("client_name").notNull(),
  amount: doublePrecision("amount").notNull(),
  paymentDate: text("payment_date").notNull(),
  paymentMethod: text("payment_method").notNull(),
  referenceNumber: text("reference_number").notNull(),
  status: text("status").notNull().default("Completado"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  targetRole: text("target_role").notNull(), // 'cliente' | 'analista' | 'administrador' | 'todos'
  clientId: integer("client_id"),
  title: text("title").notNull(),
  message: text("message").notNull(),
  category: text("category").notNull(), // 'Pago' | 'Solicitud' | 'Desembolso' | 'Alerta IA' | 'Documento'
  relatedCode: text("related_code").notNull(),
  targetModule: text("target_module").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  dateLabel: text("date_label").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  ticketCode: text("ticket_code").notNull(),
  clientId: integer("client_id").notNull(),
  clientName: text("client_name").notNull(),
  category: text("category").notNull(),
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("Abierto"), // 'Abierto' | 'En Proceso' | 'Resuelto'
  priority: text("priority").notNull().default("Media"),
  assignedTo: text("assigned_to").notNull().default("Soporte MicroCrédito+"),
  messagesJson: text("messages_json").notNull().default("[]"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull(),
  label: text("label").notNull(),
  value: text("value").notNull(),
  unit: text("unit").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  updatedBy: text("updated_by").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorName: text("actor_name").notNull(),
  actorRole: text("actor_role").notNull(),
  action: text("action").notNull(),
  module: text("module").notNull(),
  targetRef: text("target_ref").notNull(),
  details: text("details").notNull(),
  ipAddress: text("ip_address").notNull(),
  timestampLabel: text("timestamp_label").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
