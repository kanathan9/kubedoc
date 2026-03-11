# kubedoc

> A doctor for your running Kubernetes / AKS cluster.

```bash
npx kubedoc
```

No install required. Uses your current `kubectl` context to diagnose what's **actually running** — not static YAML files.

---

## Why kubedoc?

Tools like `kube-linter` are great for auditing manifests before deploy. **kubedoc** is different — it connects to your live cluster and flags issues in what's running right now. Think `brew doctor` or `flutter doctor`, but for Kubernetes.

Use both: kube-linter before deploy, kubedoc to audit what's live.

---

## What it checks

| Rule | Severity | Description |
|---|---|---|
| `no-resource-requests` | ⚠ warning | Container missing CPU/memory requests |
| `no-resource-limits` | ✖ error | Container missing CPU/memory limits |
| `no-latest-tag` | ✖ error | Image using `latest` tag instead of pinned version |
| `no-liveness-probe` | ⚠ warning | Container has no liveness probe |
| `no-readiness-probe` | ✖ error | Container has no readiness probe |
| `secret-in-plain-env` | ✖ error | Env var looks like a secret but is a plain value |
| `pvc-not-bound` | ✖ error | PVC is not in `Bound` phase |

---

## Usage

```bash
# Diagnose the default namespace
npx kubedoc

# Diagnose a specific namespace
npx kubedoc --namespace my-app

# Diagnose all namespaces
npx kubedoc --all-namespaces
```

### Output example

```
🩺 kubedoc results

Namespace: my-app
────────────────────────────────────────────────────────────
✖ [no-resource-limits] Pod/api-7d9f8b-xkp2j → api
  Container "api" has no CPU/memory limits set.
  → Add resources.limits.cpu and resources.limits.memory to prevent noisy-neighbor issues.

⚠ [no-readiness-probe] Pod/api-7d9f8b-xkp2j → api
  Container "api" has no readiness probe.
  → Add a readinessProbe to prevent traffic from reaching containers that are not yet ready.

────────────────────────────────────────────────────────────
Summary:  1 error  1 warning
```

---

## Requirements

- Node.js 18+
- `kubectl` configured with a valid context (`kubectl config current-context`)

---

## CI / GitHub Actions

```yaml
- name: Diagnose cluster
  run: npx kubedoc --namespace production
```

Exit code `1` if any **errors** are found — safe to use as a pipeline gate.

---

## Roadmap

- [ ] JSON / JUnit output format for CI reporting
- [ ] RBAC / ServiceAccount checks
- [ ] Namespace isolation checks
- [ ] AKS-specific checks (managed identity, node pool taints, workload identity)
- [ ] `env-to-azure` companion tool for secrets migration

---

## License

MIT
