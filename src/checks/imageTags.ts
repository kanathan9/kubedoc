import * as k8s from '@kubernetes/client-node';
import { LintResult, CheckContext } from '../types';

export async function checkImageTags(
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
      const image = container.image ?? '';
      const tag = image.includes(':') ? image.split(':').pop() : 'latest';

      if (!tag || tag === 'latest') {
        results.push({
          rule: 'no-latest-tag',
          severity: 'error',
          resource: `Pod/${podName} → ${container.name}`,
          namespace: podNs,
          message: `Container "${container.name}" uses the "latest" image tag (${image}).`,
          fix: 'Pin to an explicit image tag or SHA digest for reproducible deployments.',
        });
      }
    }
  }

  return results;
}
