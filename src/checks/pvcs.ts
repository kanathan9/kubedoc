import * as k8s from '@kubernetes/client-node';
import { LintResult, CheckContext } from '../types';

export async function checkPVCs(
  api: k8s.CoreV1Api,
  ctx: CheckContext
): Promise<LintResult[]> {
  const results: LintResult[] = [];
  const ns = ctx.namespace || 'default';

  const res = ctx.allNamespaces
    ? await api.listPersistentVolumeClaimForAllNamespaces()
    : await api.listNamespacedPersistentVolumeClaim({ namespace: ns });

  for (const pvc of res.items) {
    const name = pvc.metadata?.name ?? 'unknown';
    const pvcNs = pvc.metadata?.namespace ?? ns;
    const phase = pvc.status?.phase;

    if (phase !== 'Bound') {
      results.push({
        rule: 'pvc-not-bound',
        severity: 'error',
        resource: `PVC/${name}`,
        namespace: pvcNs,
        message: `PVC "${name}" is in phase "${phase}" — not Bound.`,
        fix: 'Check that a matching PersistentVolume exists and the StorageClass is correctly configured.',
      });
    }
  }

  return results;
}
