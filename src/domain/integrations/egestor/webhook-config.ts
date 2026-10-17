/**
 * eGestor outbound webhook registration (`GET/POST /v1/webhooks`).
 * Modules are fixed by the vendor API — there is no separate "nota fiscal" toggle;
 * fiscal changes usually surface as `vendas` updates or `financeiro` entries.
 */
export type EgestorWebhookModuleToggles = {
  produtos: boolean;
  contatos: boolean;
  vendas: boolean;
  usuarios: boolean;
  financeiro: boolean;
};

export type EgestorWebhookRegistration = EgestorWebhookModuleToggles & {
  endpoint: string;
  securityToken?: string;
  enviarComoJson?: boolean;
};

export const egestorWebhookAllModulesEnabled: EgestorWebhookModuleToggles = {
  produtos: true,
  contatos: true,
  vendas: true,
  usuarios: true,
  financeiro: true,
};
