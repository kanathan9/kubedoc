export type Severity = 'error' | 'warning' | 'info';

export interface LintResult {
  rule: string;
  severity: Severity;
  resource: string;
  namespace: string;
  message: string;
  fix?: string;
}

export interface CheckContext {
  namespace?: string;
  allNamespaces: boolean;
}
