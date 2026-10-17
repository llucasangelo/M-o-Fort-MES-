import { err, ok, type Result } from "@/domain/result";
import type { EgestorError } from "./errors";
import type {
  EgestorWebhookAction,
  EgestorWebhookModule,
  EgestorWebhookPayload,
} from "./types";

const webhookActions: EgestorWebhookAction[] = [
  "created",
  "updated",
  "deleted",
];

const webhookModules: EgestorWebhookModule[] = [
  "produtos",
  "contatos",
  "vendas",
  "usuarios",
  "financeiro",
];

export type WebhookInput = Record<string, string | undefined>;

export function parseEgestorWebhook(
  input: WebhookInput,
  expectedSecurityToken: string | undefined,
): Result<EgestorWebhookPayload, EgestorError> {
  const action = input.action;
  const webhookModule = input.module;
  const codigo = input.codigo;
  const date = input.date;
  const securityToken = input.securityToken;

  if (!action || !webhookActions.includes(action as EgestorWebhookAction)) {
    return err({
      code: "validation",
      message: "Campo action inválido no webhook eGestor.",
    });
  }
  if (
    !webhookModule ||
    !webhookModules.includes(webhookModule as EgestorWebhookModule)
  ) {
    return err({
      code: "validation",
      message: "Campo module inválido no webhook eGestor.",
    });
  }
  if (!codigo) {
    return err({
      code: "validation",
      message: "Campo codigo ausente no webhook eGestor.",
    });
  }
  if (!date) {
    return err({
      code: "validation",
      message: "Campo date ausente no webhook eGestor.",
    });
  }
  if (!securityToken) {
    return err({
      code: "validation",
      message: "Campo securityToken ausente no webhook eGestor.",
    });
  }
  if (!expectedSecurityToken) {
    return err({
      code: "not_configured",
      message: "EGESTOR_WEBHOOK_SECRET não configurado.",
    });
  }
  if (securityToken !== expectedSecurityToken) {
    return err({
      code: "validation",
      message: "securityToken do webhook eGestor inválido.",
      httpStatus: 401,
    });
  }

  return ok({
    action: action as EgestorWebhookAction,
    module: webhookModule as EgestorWebhookModule,
    codigo,
    date,
    securityToken,
  });
}

export function webhookInputFromJson(
  body: Record<string, unknown>,
): WebhookInput {
  const out: WebhookInput = {};
  for (const [key, value] of Object.entries(body)) {
    if (typeof value === "string") {
      out[key] = value;
    } else if (typeof value === "number" || typeof value === "boolean") {
      out[key] = String(value);
    }
  }
  return out;
}
