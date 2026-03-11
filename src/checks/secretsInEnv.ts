import * as k8s from '@kubernetes/client-node';
import { LintResult, CheckContext } from '../types';

const SECRET_PATTERNS = [
  /password/i, /secret/i, /token/i, /api[_-]?key/i,
  /private[_-]?key/i, /access[_-]?key/i, /connection[_-]?string/i,
];

export async function checkSecretsInEnv(
  api: k8s.CoreV1Api,
  ctx: CheckContext
): Promise<LintResult[]> {
  const results: LintResult[] = [];
  const ns = ctx.namespace || 'default';

  const res = ctx.allNamespaces
    ? await api.listPodForAllNamespaces()
    : await api.listNamespacedPod({ namespace: ns });

  for (const pod of res.items) {
    const podName = pod.metadata?.name ?? 'unknown';
    const podNs = pod.metadata?.namespace ?? ns;

    for (const container of pod.spec?.containers ?? []) {
      for (const envVar of container.env ?? []) {
        const isPlainValue = !!envVar.value && !envVar.valueFrom;
        const looksLikeSecret = SECRET_PATTERNS.some((p) => p.test(envVar.name));

        if (isPlainValue && looksLikeSecret) {
          results.push({
            rule: 'secret-in-plain-env',
            severity: 'error',
            resource: `Pod/${podName} → ${container.name}`,
            namespace: podNs,
            message: `Env var "${envVar.name}" looks like a secret but is set as a plain value.`,
            fix: 'Store this value in a Kubernetes Secret or Azure Key Vault and reference it via secretKeyRef.',
          });
        }
      }
    }
  }

  return results;
}
