import * as k8s from '@kubernetes/client-node';
import { LintResult, CheckContext } from '../types';

export async function checkResourceLimits(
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
      if (!container.resources?.requests?.cpu || !container.resources?.requests?.memory) {
        results.push({
          rule: 'no-resource-requests',
          severity: 'warning',
          resource: `Pod/${podName} → ${container.name}`,
          namespace: podNs,
          message: `Container "${container.name}" has no CPU/memory requests set.`,
          fix: 'Add resources.requests.cpu and resources.requests.memory to your container spec.',
        });
      }

      if (!container.resources?.limits?.cpu || !container.resources?.limits?.memory) {
        results.push({
          rule: 'no-resource-limits',
          severity: 'error',
          resource: `Pod/${podName} → ${container.name}`,
          namespace: podNs,
          message: `Container "${container.name}" has no CPU/memory limits set.`,
          fix: 'Add resources.limits.cpu and resources.limits.memory to prevent noisy-neighbor issues.',
        });
      }
    }
  }

  return results;
}
