import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  users,
  clients,
  loanApplications,
  loans,
  installments,
  payments,
  notifications,
  supportTickets,
  systemSettings,
  auditLogs,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { desc, eq, asc } from "drizzle-orm";

function evaluateCreditAI(params: {
  monthlyIncome: number;
  monthlyExpenses: number;
  existingDebts: number;
  requestedAmount: number;
  termMonths: number;
  interestRate: number;
}) {
  const {
    monthlyIncome,
    monthlyExpenses,
    existingDebts,
    requestedAmount,
    termMonths,
    interestRate,
  } = params;

  const r = interestRate / 100;
  const installment =
    r > 0
      ? (requestedAmount * r * Math.pow(1 + r, termMonths)) /
        (Math.pow(1 + r, termMonths) - 1)
      : requestedAmount / termMonths;

  const netCashflow = Math.max(1, monthlyIncome - monthlyExpenses - existingDebts);
  const dtiRatio = ((installment + existingDebts) / Math.max(1, monthlyIncome)) * 100;
  const installmentToNetRatio = (installment / netCashflow) * 100;

  let score = 880;
  score -= Math.round(dtiRatio * 3.4);
  if (installmentToNetRatio > 45) score -= 95;
  else if (installmentToNetRatio > 30) score -= 40;
  if (monthlyIncome >= 4500) score += 30;
  score = Math.max(420, Math.min(950, score));

  const riskLevel = score >= 750 ? "Bajo" : score >= 630 ? "Medio" : "Alto";
  const defaultProb = Number(
    Math.max(1.8, Math.min(48.5, (1000 - score) * 0.068)).toFixed(1)
  );

  const factors = [
    {
      label: `Ratio Cuota / Excedente Neto (${installmentToNetRatio.toFixed(1)}%)`,
      impact: installmentToNetRatio <= 35 ? "+30 pts" : "-22 pts",
      positive: installmentToNetRatio <= 35,
    },
    {
      label: `Nivel de Endeudamiento Total (${dtiRatio.toFixed(1)}%)`,
      impact: dtiRatio <= 30 ? "+24 pts" : "-18 pts",
      positive: dtiRatio <= 30,
    },
    {
      label: `Flujo Neto Mensual Disponible (S/ ${netCashflow.toFixed(0)})`,
      impact: netCashflow >= installment * 2 ? "+26 pts" : "-15 pts",
      positive: netCashflow >= installment * 2,
    },
    {
      label: "Estabilidad de Actividad Económica Microempresa",
      impact: "+18 pts",
      positive: true,
    },
  ];

  const recommendation =
    riskLevel === "Bajo"
      ? `APROBACIÓN RECOMENDADA: Excelente capacidad de pago. El excedente neto (S/ ${netCashflow.toFixed(
          0
        )}) cubre ${(netCashflow / installment).toFixed(1)}x la cuota estimada de S/ ${installment.toFixed(
          2
        )}.`
      : riskLevel === "Medio"
      ? `EVALUACIÓN CONDICIONADA: Riesgo moderado (Score ${score}). Se sugiere verificar sustento de ventas o ampliar plazo para reducir cuota.`
      : `RECHAZO O REESTRUCTURACIÓN SUGERIDA: Alta probabilidad de incumplimiento (${defaultProb}%). La cuota compromete el ${installmentToNetRatio.toFixed(
          1
        )}% del excedente.`;

  return {
    installment: Number(installment.toFixed(2)),
    score,
    riskLevel,
    defaultProb,
    recommendation,
    factors,
  };
}

export async function GET() {
  try {
    await ensureSeeded();

    const [
      allUsers,
      allClients,
      allApplications,
      allLoans,
      allInstallments,
      allPayments,
      allNotifications,
      allTickets,
      allSettings,
      allAudits,
    ] = await Promise.all([
      db.select().from(users).orderBy(asc(users.id)),
      db.select().from(clients).orderBy(desc(clients.id)),
      db.select().from(loanApplications).orderBy(desc(loanApplications.id)),
      db.select().from(loans).orderBy(asc(loans.id)),
      db.select().from(installments).orderBy(asc(installments.installmentNumber)),
      db.select().from(payments).orderBy(desc(payments.id)),
      db.select().from(notifications).orderBy(desc(notifications.id)),
      db.select().from(supportTickets).orderBy(desc(supportTickets.id)),
      db.select().from(systemSettings).orderBy(asc(systemSettings.id)),
      db.select().from(auditLogs).orderBy(desc(auditLogs.id)),
    ]);

    return NextResponse.json({
      users: allUsers,
      clients: allClients,
      loanApplications: allApplications,
      loans: allLoans,
      installments: allInstallments,
      payments: allPayments,
      notifications: allNotifications,
      supportTickets: allTickets,
      systemSettings: allSettings,
      auditLogs: allAudits,
    });
  } catch (error) {
    console.error("Error fetching MicroCredito+ state:", error);
    return NextResponse.json(
      { error: "Error al cargar los datos de MicroCrédito+" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const { action, payload, actorName = "Elias Gonzales", actorRole = "Cliente" } = body;

    const nowDateLabel = "Hoy, " + new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });

    if (action === "CREATE_CLIENT") {
      const {
        firstName,
        lastName,
        dni,
        phone,
        email,
        address,
        birthDate,
        economicActivity,
        occupation,
        monthlyIncome,
        monthlyExpenses,
        existingDebts = 0,
        creditLimit = 10000,
      } = payload;

      const aiResult = evaluateCreditAI({
        monthlyIncome: Number(monthlyIncome),
        monthlyExpenses: Number(monthlyExpenses),
        existingDebts: Number(existingDebts),
        requestedAmount: 5000,
        termMonths: 12,
        interestRate: 2.2,
      });

      const code = `CLI-2026-00${Math.floor(10 + Math.random() * 89)}`;
      const [created] = await db
        .insert(clients)
        .values({
          code,
          firstName,
          lastName,
          dni,
          phone,
          email,
          address,
          birthDate: birthDate || "1992-06-15",
          economicActivity,
          occupation,
          monthlyIncome: Number(monthlyIncome),
          monthlyExpenses: Number(monthlyExpenses),
          existingDebts: Number(existingDebts),
          creditLimit: Number(creditLimit),
          availableCredit: Number(creditLimit),
          aiScore: aiResult.score,
          riskLevel: aiResult.riskLevel,
          status: "Activo",
          documentsJson: JSON.stringify([
            { name: `DNI_${firstName}_${lastName}.pdf`, type: "Identidad", status: "Verificado", date: "Hoy" },
            { name: "Sustento_Ingresos_Declarado.pdf", type: "Ingresos", status: "Verificado", date: "Hoy" },
          ]),
        })
        .returning();

      await db.insert(auditLogs).values({
        actorName,
        actorRole,
        action: "CLIENTE_REGISTRADO",
        module: "Gestión de Clientes",
        targetRef: created.code,
        details: `Nuevo cliente registrado: ${firstName} ${lastName} (DNI ${dni}) con Score IA inicial ${aiResult.score}.`,
        ipAddress: "190.236.44.112",
        timestampLabel: nowDateLabel,
      });

      return NextResponse.json({ ok: true, client: created });
    }

    if (action === "UPDATE_CLIENT") {
      const { id, ...updates } = payload;
      const [updated] = await db
        .update(clients)
        .set({
          ...(updates.firstName !== undefined ? { firstName: updates.firstName } : {}),
          ...(updates.lastName !== undefined ? { lastName: updates.lastName } : {}),
          ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
          ...(updates.email !== undefined ? { email: updates.email } : {}),
          ...(updates.address !== undefined ? { address: updates.address } : {}),
          ...(updates.economicActivity !== undefined ? { economicActivity: updates.economicActivity } : {}),
          ...(updates.occupation !== undefined ? { occupation: updates.occupation } : {}),
          ...(updates.monthlyIncome !== undefined ? { monthlyIncome: Number(updates.monthlyIncome) } : {}),
          ...(updates.monthlyExpenses !== undefined ? { monthlyExpenses: Number(updates.monthlyExpenses) } : {}),
          ...(updates.status !== undefined ? { status: updates.status } : {}),
        })
        .where(eq(clients.id, Number(id)))
        .returning();

      await db.insert(auditLogs).values({
        actorName,
        actorRole,
        action: "CLIENTE_ACTUALIZADO",
        module: "Gestión de Clientes",
        targetRef: updated.code,
        details: `Datos actualizados para ${updated.firstName} ${updated.lastName} (Estado: ${updated.status}).`,
        ipAddress: "190.236.44.112",
        timestampLabel: nowDateLabel,
      });

      return NextResponse.json({ ok: true, client: updated });
    }

    if (action === "CREATE_APPLICATION") {
      const {
        clientId,
        amount,
        purpose,
        termMonths,
        paymentFrequency = "Mensual",
        interestRate = 2.2,
        monthlyIncome,
        monthlyExpenses,
        economicActivity,
        documents = ["DNI_Vigente.pdf", "Sustento_Ventas_Negocio.pdf"],
      } = payload;

      const [clientRecord] = await db
        .select()
        .from(clients)
        .where(eq(clients.id, Number(clientId)));

      const cName = clientRecord
        ? `${clientRecord.firstName} ${clientRecord.lastName}`
        : payload.clientName || "Elias Gonzales";
      const cDni = clientRecord ? clientRecord.dni : payload.clientDni || "46892315";
      const inc = Number(monthlyIncome || clientRecord?.monthlyIncome || 5200);
      const exp = Number(monthlyExpenses || clientRecord?.monthlyExpenses || 1850);
      const debts = Number(clientRecord?.existingDebts || 450);

      const aiEval = evaluateCreditAI({
        monthlyIncome: inc,
        monthlyExpenses: exp,
        existingDebts: debts,
        requestedAmount: Number(amount),
        termMonths: Number(termMonths),
        interestRate: Number(interestRate),
      });

      const appCode = `SOL-2026-0${Math.floor(110 + Math.random() * 880)}`;

      const [createdApp] = await db
        .insert(loanApplications)
        .values({
          code: appCode,
          clientId: Number(clientId || 1),
          clientName: cName,
          clientDni: cDni,
          amount: Number(amount),
          purpose,
          termMonths: Number(termMonths),
          paymentFrequency,
          interestRate: Number(interestRate),
          estimatedInstallment: aiEval.installment,
          monthlyIncome: inc,
          monthlyExpenses: exp,
          economicActivity:
            economicActivity ||
            clientRecord?.economicActivity ||
            "Comercio Minorista - Bodega y Minimarket",
          status: "Pendiente",
          aiScore: aiEval.score,
          aiRiskLevel: aiEval.riskLevel,
          aiDefaultProbability: aiEval.defaultProb,
          aiRecommendation: aiEval.recommendation,
          aiFactorsJson: JSON.stringify(aiEval.factors),
          analystNotes: "Evaluación automática generada por motor IA MicroCrédito+.",
          assignedAnalyst: "Valeria Mendoza",
          documentsJson: JSON.stringify(documents),
          applicationDate: "Hoy, " + new Date().toLocaleDateString("es-PE"),
        })
        .returning();

      await db.insert(notifications).values({
        targetRole: "analista",
        clientId: Number(clientId || 1),
        title: `Nueva Solicitud ${appCode} (${cName})`,
        message: `Monto solicitado: S/ ${Number(amount).toLocaleString()} a ${termMonths} meses. Score IA: ${aiEval.score} (Riesgo ${aiEval.riskLevel}).`,
        category: "Solicitud",
        relatedCode: appCode,
        targetModule: "solicitudes",
        isRead: false,
        dateLabel: "Ahora mismo",
      });

      await db.insert(notifications).values({
        targetRole: "cliente",
        clientId: Number(clientId || 1),
        title: `Solicitud ${appCode} registrada con éxito`,
        message: `Tu solicitud por S/ ${Number(amount).toLocaleString()} ha ingresado a evaluación crediticia IA.`,
        category: "Solicitud",
        relatedCode: appCode,
        targetModule: "solicitudes",
        isRead: false,
        dateLabel: "Ahora mismo",
      });

      await db.insert(auditLogs).values({
        actorName,
        actorRole,
        action: "SOLICITUD_CREADA",
        module: "Solicitudes de Microcréditos",
        targetRef: appCode,
        details: `Solicitud por S/ ${Number(amount).toLocaleString()} (${termMonths} meses) registrada para ${cName}. Score IA: ${aiEval.score}.`,
        ipAddress: "190.236.44.112",
        timestampLabel: nowDateLabel,
      });

      return NextResponse.json({ ok: true, application: createdApp });
    }

    if (action === "EVALUATE_APPLICATION") {
      const { applicationId, newStatus, analystNotes, createLoanOnApprove = true } = payload;

      const [appRecord] = await db
        .select()
        .from(loanApplications)
        .where(eq(loanApplications.id, Number(applicationId)));

      if (!appRecord) {
        return NextResponse.json({ error: "Solicitud no encontrada" }, { status: 404 });
      }

      const [updatedApp] = await db
        .update(loanApplications)
        .set({
          status: newStatus,
          analystNotes: analystNotes ?? appRecord.analystNotes,
        })
        .where(eq(loanApplications.id, Number(applicationId)))
        .returning();

      let createdLoan = null;
      if (newStatus === "Aprobada" && createLoanOnApprove) {
        const loanCode = `MC-2026-${Math.floor(7850 + Math.random() * 1900)}`;
        const contractCode = `CTR-2026-${Math.floor(7850 + Math.random() * 1900)}`;

        const [newLoan] = await db
          .insert(loans)
          .values({
            code: loanCode,
            applicationId: appRecord.id,
            clientId: appRecord.clientId,
            clientName: appRecord.clientName,
            clientDni: appRecord.clientDni,
            approvedAmount: appRecord.amount,
            disbursedAmount: appRecord.amount,
            interestRate: appRecord.interestRate,
            termMonths: appRecord.termMonths,
            paymentFrequency: appRecord.paymentFrequency,
            installmentAmount: appRecord.estimatedInstallment,
            remainingBalance: appRecord.amount,
            paidAmount: 0,
            progressPercent: 0,
            nextPaymentDate: "15 Ene. 2027",
            approvalDate: "Hoy",
            disbursementDate: "Hoy",
            disbursementMethod: "Transferencia CCI - Desembolso Inmediato",
            contractNumber: contractCode,
            creditHealth: "Al Día",
            status: "Activo",
          })
          .returning();

        createdLoan = newLoan;

        // Generate installments schedule
        let balance = appRecord.amount;
        const monthlyRate = appRecord.interestRate / 100;
        const monthsNames = [
          "Ene. 2027",
          "Feb. 2027",
          "Mar. 2027",
          "Abr. 2027",
          "May. 2027",
          "Jun. 2027",
          "Jul. 2027",
          "Ago. 2027",
          "Set. 2027",
          "Oct. 2027",
          "Nov. 2027",
          "Dic. 2027",
        ];

        for (let i = 1; i <= Math.min(appRecord.termMonths, 12); i++) {
          const interestPart = Number((balance * monthlyRate).toFixed(2));
          const capitalPart = Number(
            Math.max(10, appRecord.estimatedInstallment - interestPart).toFixed(2)
          );
          balance = Number(Math.max(0, balance - capitalPart).toFixed(2));
          await db.insert(installments).values({
            loanId: newLoan.id,
            loanCode: newLoan.code,
            clientId: appRecord.clientId,
            clientName: appRecord.clientName,
            installmentNumber: i,
            dueDate: `15 ${monthsNames[(i - 1) % 12]}`,
            capital: capitalPart,
            interest: interestPart,
            totalAmount: appRecord.estimatedInstallment,
            paidAmount: 0,
            remainingPrincipal: balance,
            status: i === 1 ? "Próxima a Vencer" : "Pendiente",
            paymentDate: null,
            receiptCode: null,
          });
        }

        // Update client available credit
        const [clientRec] = await db
          .select()
          .from(clients)
          .where(eq(clients.id, appRecord.clientId));
        if (clientRec) {
          await db
            .update(clients)
            .set({
              availableCredit: Math.max(0, clientRec.availableCredit - appRecord.amount),
            })
            .where(eq(clients.id, clientRec.id));
        }
      }

      await db.insert(notifications).values({
        targetRole: "cliente",
        clientId: appRecord.clientId,
        title: `Solicitud ${appRecord.code}: ${newStatus.toUpperCase()}`,
        message:
          newStatus === "Aprobada"
            ? `¡Felicidades! Tu microcrédito por S/ ${appRecord.amount.toLocaleString()} ha sido aprobado y desembolsado.`
            : `El estado de tu solicitud ${appRecord.code} se actualizó a ${newStatus}. ${analystNotes || ""}`,
        category: "Solicitud",
        relatedCode: appRecord.code,
        targetModule: newStatus === "Aprobada" ? "creditos" : "solicitudes",
        isRead: false,
        dateLabel: "Ahora mismo",
      });

      await db.insert(auditLogs).values({
        actorName,
        actorRole,
        action: `SOLICITUD_${newStatus.toUpperCase()}`,
        module: "Evaluación Crediticia",
        targetRef: appRecord.code,
        details: `Solicitud ${appRecord.code} de ${appRecord.clientName} marcada como ${newStatus}. ${
          createdLoan ? `Crédito generado: ${createdLoan.code}.` : ""
        }`,
        ipAddress: "10.24.18.90",
        timestampLabel: nowDateLabel,
      });

      return NextResponse.json({ ok: true, application: updatedApp, loan: createdLoan });
    }

    if (action === "REGISTER_PAYMENT") {
      const {
        loanId,
        installmentId,
        amount,
        paymentMethod = "Transferencia Bancaria BCP",
        notes = "Pago registrado desde plataforma MicroCrédito+",
      } = payload;

      const [loanRecord] = await db
        .select()
        .from(loans)
        .where(eq(loans.id, Number(loanId)));

      if (!loanRecord) {
        return NextResponse.json({ error: "Crédito no encontrado" }, { status: 404 });
      }

      const paidVal = Number(amount);
      const receiptCode = `COMP-2026-0${Math.floor(910 + Math.random() * 8900)}`;
      const refNum = `OP-${Math.floor(10000000 + Math.random() * 89999999)}`;

      let targetInstallmentNumber = 8;
      if (installmentId) {
        const [inst] = await db
          .select()
          .from(installments)
          .where(eq(installments.id, Number(installmentId)));
        if (inst) {
          targetInstallmentNumber = inst.installmentNumber;
          const totalPaidForInst = inst.paidAmount + paidVal;
          const newInstStatus =
            totalPaidForInst >= inst.totalAmount ? "Pagada" : "Pago Parcial";
          await db
            .update(installments)
            .set({
              paidAmount: totalPaidForInst,
              status: newInstStatus,
              paymentDate: "Hoy",
              receiptCode,
            })
            .where(eq(installments.id, inst.id));
        }
      } else {
        // Find next unpaid installment for this loan
        const loanInsts = await db
          .select()
          .from(installments)
          .where(eq(installments.loanId, loanRecord.id))
          .orderBy(asc(installments.installmentNumber));
        const nextUnpaid = loanInsts.find((i) => i.status !== "Pagada");
        if (nextUnpaid) {
          targetInstallmentNumber = nextUnpaid.installmentNumber;
          const totalPaidForInst = nextUnpaid.paidAmount + paidVal;
          const newInstStatus =
            totalPaidForInst >= nextUnpaid.totalAmount ? "Pagada" : "Pago Parcial";
          await db
            .update(installments)
            .set({
              paidAmount: totalPaidForInst,
              status: newInstStatus,
              paymentDate: "Hoy",
              receiptCode,
            })
            .where(eq(installments.id, nextUnpaid.id));
        }
      }

      const newRemaining = Number(Math.max(0, loanRecord.remainingBalance - paidVal).toFixed(2));
      const newPaid = Number((loanRecord.paidAmount + paidVal).toFixed(2));
      const newProgress = Math.min(
        100,
        Math.round((newPaid / Math.max(1, loanRecord.approvedAmount)) * 100)
      );
      const newLoanStatus = newRemaining <= 0 ? "Finalizado" : "Activo";

      const [updatedLoan] = await db
        .update(loans)
        .set({
          remainingBalance: newRemaining,
          paidAmount: newPaid,
          progressPercent: newProgress,
          creditHealth: "Al Día",
          status: newLoanStatus,
          nextPaymentDate: newRemaining <= 0 ? "Pagado Total" : "15 Ene. 2027",
        })
        .where(eq(loans.id, loanRecord.id))
        .returning();

      const [createdPayment] = await db
        .insert(payments)
        .values({
          receiptCode,
          loanId: loanRecord.id,
          loanCode: loanRecord.code,
          installmentId: installmentId ? Number(installmentId) : null,
          installmentNumber: targetInstallmentNumber,
          clientId: loanRecord.clientId,
          clientName: loanRecord.clientName,
          amount: paidVal,
          paymentDate: "Hoy, " + new Date().toLocaleDateString("es-PE"),
          paymentMethod,
          referenceNumber: refNum,
          status: "Completado",
          notes,
        })
        .returning();

      // Increase available credit for client
      const [clientRec] = await db
        .select()
        .from(clients)
        .where(eq(clients.id, loanRecord.clientId));
      if (clientRec) {
        await db
          .update(clients)
          .set({
            availableCredit: Math.min(
              clientRec.creditLimit,
              Number((clientRec.availableCredit + paidVal).toFixed(2))
            ),
          })
          .where(eq(clients.id, clientRec.id));
      }

      await db.insert(notifications).values({
        targetRole: "cliente",
        clientId: loanRecord.clientId,
        title: `Pago registrado: ${receiptCode}`,
        message: `Recibimos tu pago de S/ ${paidVal.toFixed(2)} para el crédito ${loanRecord.code}. Nuevo saldo: S/ ${newRemaining.toFixed(2)}.`,
        category: "Pago",
        relatedCode: receiptCode,
        targetModule: "pagos",
        isRead: false,
        dateLabel: "Ahora mismo",
      });

      await db.insert(auditLogs).values({
        actorName,
        actorRole,
        action: "PAGO_REGISTRADO",
        module: "Gestión de Pagos",
        targetRef: receiptCode,
        details: `Pago de S/ ${paidVal.toFixed(2)} aplicado al crédito ${loanRecord.code} (Cuota N.° ${targetInstallmentNumber}).`,
        ipAddress: "190.236.44.112",
        timestampLabel: nowDateLabel,
      });

      return NextResponse.json({
        ok: true,
        payment: createdPayment,
        loan: updatedLoan,
      });
    }

    if (action === "MARK_NOTIFICATION_READ") {
      const { id, markAll } = payload;
      if (markAll) {
        await db.update(notifications).set({ isRead: true });
      } else if (id) {
        await db
          .update(notifications)
          .set({ isRead: true })
          .where(eq(notifications.id, Number(id)));
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "CREATE_SUPPORT_TICKET") {
      const { clientId = 1, clientName = "Elias Gonzales", category, subject, description, priority = "Media" } = payload;
      const ticketCode = `TKT-2026-0${Math.floor(425 + Math.random() * 500)}`;

      const initialMessages = [
        {
          sender: clientName,
          role: "cliente",
          text: description,
          time: nowDateLabel,
        },
        {
          sender: "Asistente Soporte MicroCrédito+",
          role: "analista",
          text: `Hola ${clientName.split(" ")[0]}, hemos registrado tu caso ${ticketCode}. Un especialista de créditos te responderá en breve.`,
          time: nowDateLabel,
        },
      ];

      const [ticket] = await db
        .insert(supportTickets)
        .values({
          ticketCode,
          clientId: Number(clientId),
          clientName,
          category,
          subject,
          description,
          status: "Abierto",
          priority,
          assignedTo: "Valeria Mendoza",
          messagesJson: JSON.stringify(initialMessages),
        })
        .returning();

      await db.insert(auditLogs).values({
        actorName,
        actorRole,
        action: "TICKET_CREADO",
        module: "Soporte al Cliente",
        targetRef: ticketCode,
        details: `Nuevo ticket de soporte registrado: ${subject} (${category}).`,
        ipAddress: "190.236.44.112",
        timestampLabel: nowDateLabel,
      });

      return NextResponse.json({ ok: true, ticket });
    }

    if (action === "REPLY_SUPPORT_TICKET") {
      const { ticketId, messageText, newStatus } = payload;
      const [existing] = await db
        .select()
        .from(supportTickets)
        .where(eq(supportTickets.id, Number(ticketId)));

      if (!existing) {
        return NextResponse.json({ error: "Ticket no encontrado" }, { status: 404 });
      }

      const messages = JSON.parse(existing.messagesJson || "[]");
      if (messageText && messageText.trim()) {
        messages.push({
          sender: `${actorName} (${actorRole})`,
          role: actorRole.toLowerCase(),
          text: messageText.trim(),
          time: nowDateLabel,
        });
      }

      const [updated] = await db
        .update(supportTickets)
        .set({
          messagesJson: JSON.stringify(messages),
          status: newStatus || existing.status,
        })
        .where(eq(supportTickets.id, existing.id))
        .returning();

      return NextResponse.json({ ok: true, ticket: updated });
    }

    if (action === "UPDATE_SYSTEM_SETTING") {
      const { id, value } = payload;
      const [updated] = await db
        .update(systemSettings)
        .set({
          value: String(value),
          updatedBy: actorName,
          updatedAt: "Hoy",
        })
        .where(eq(systemSettings.id, Number(id)))
        .returning();

      await db.insert(auditLogs).values({
        actorName,
        actorRole,
        action: "PARAMETRO_ACTUALIZADO",
        module: "Configuración del Sistema",
        targetRef: updated.key,
        details: `Parámetro '${updated.label}' actualizado a ${updated.value} ${updated.unit}.`,
        ipAddress: "10.24.10.12",
        timestampLabel: nowDateLabel,
      });

      return NextResponse.json({ ok: true, setting: updated });
    }

    if (action === "CREATE_USER") {
      const { fullName, email, role } = payload;
      const [newUser] = await db
        .insert(users)
        .values({
          fullName,
          email,
          role,
          avatarUrl:
            "https://images.pexels.com/photos/8475175/pexels-photo-8475175.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=200&w=200",
          status: "Activo",
          clientId: null,
          lastLogin: "Recién creado",
        })
        .returning();

      await db.insert(auditLogs).values({
        actorName,
        actorRole,
        action: "USUARIO_CREADO",
        module: "Administración de Usuarios",
        targetRef: email,
        details: `Nuevo usuario creado: ${fullName} con rol ${role.toUpperCase()}.`,
        ipAddress: "10.24.10.12",
        timestampLabel: nowDateLabel,
      });

      return NextResponse.json({ ok: true, user: newUser });
    }

    return NextResponse.json({ error: "Acción no reconocida" }, { status: 400 });
  } catch (error) {
    console.error("Error in POST /api/microcredito:", error);
    return NextResponse.json(
      { error: "Error procesando operación en MicroCrédito+" },
      { status: 500 }
    );
  }
}
