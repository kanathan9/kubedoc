import * as k8s from '@kubernetes/client-node';
import { LintResult, CheckContext } from './types';
import { checkResourceLimits } from './checks/resourceLimits';
import { checkImageTags } from './checks/imageTags';
import { checkProbes } from './checks/probes';
import { checkSecretsInEnv } from './checks/secretsInEnv';
import { checkPVCs } from './checks/pvcs';

export async function runChecks(ctx: CheckContext): Promise<LintResult[]> {
  const kc = new k8s.KubeConfig();
  kc.loadFromDefault();

  const coreApi = kc.makeApiClient(k8s.CoreV1Api);

  const results = await Promise.all([
    checkResourceLimits(coreApi, ctx),
    checkImageTags(coreApi, ctx),
    checkProbes(coreApi, ctx),
    checkSecretsInEnv(coreApi, ctx),
    checkPVCs(coreApi, ctx),
  ]);

  return results.flat();
}
