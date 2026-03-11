import * as k8s from '@kubernetes/client-node';
import { LintResult, CheckContext } from '../types';

export async function checkProbes(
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
      if (!container.livenessProbe) {
        results.push({
          rule: 'no-liveness-probe',
          severity: 'warning',
          resource: `Pod/${podName} → ${container.name}`,
          namespace: podNs,
          message: `Container "${container.name}" has no liveness probe.`,
          fix: 'Add a livenessProbe so Kubernetes can restart stuck containers automatically.',
        });
      }

      if (!container.readinessProbe) {
        results.push({
          rule: 'no-readiness-probe',
          severity: 'error',
          resource: `Pod/${podName} → ${container.name}`,
          namespace: podNs,
          message: `Container "${container.name}" has no readiness probe.`,
          fix: 'Add a readinessProbe to prevent traffic from reaching containers that are not yet ready.',
        });
      }
    }
  }

  return results;
}
