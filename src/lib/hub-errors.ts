/** Mini-Sentry error reporter: forwards critical runtime/API errors to Agent Hub /errors. */

export interface HubErrorPayload {
  message: string;
  source?: string;
  severity?: 'error' | 'warn' | 'critical';
  stack?: string;
  context?: Record<string, unknown>;
}

export async function reportHubError(payload: HubErrorPayload): Promise<void> {
  const origin = (process.env.AGENT_HUB_ORIGIN || 'https://emirhnnince.dev').replace(/\/+$/, '');
  const projectId = process.env.AGENT_HUB_PROJECT_ID;
  const token = process.env.AGENT_HUB_TOKEN;

  if (!projectId || !token) {
    return;
  }

  try {
    await fetch(`${origin}/api/agent/hub/projects/${projectId}/errors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        message: payload.message.slice(0, 500),
        source: payload.source || 'nestui-server',
        severity: payload.severity || 'error',
        stack: payload.stack ? payload.stack.slice(0, 2000) : undefined,
        context: payload.context,
      }),
    });
  } catch {
    // Avoid cascading failures if error reporting itself fails
  }
}
