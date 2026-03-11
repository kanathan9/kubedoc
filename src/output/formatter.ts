import chalk from 'chalk';
import { LintResult, Severity } from '../types';

const ICONS: Record<Severity, string> = {
  error: '✖',
  warning: '⚠',
  info: 'ℹ',
};

const COLORS: Record<Severity, chalk.ChalkFunction> = {
  error: chalk.red,
  warning: chalk.yellow,
  info: chalk.cyan,
};

export function printResults(results: LintResult[]): void {
  if (results.length === 0) {
    console.log(chalk.green('\n✔  No issues found. Your cluster looks healthy!\n'));
    return;
  }

  const byNamespace = results.reduce<Record<string, LintResult[]>>((acc, r) => {
    (acc[r.namespace] = acc[r.namespace] ?? []).push(r);
    return acc;
  }, {});

  for (const [ns, items] of Object.entries(byNamespace)) {
    console.log(chalk.bold(`\nNamespace: ${chalk.blue(ns)}`));
    console.log('─'.repeat(60));

    for (const item of items) {
      const color = COLORS[item.severity];
      const icon = ICONS[item.severity];

      console.log(`${color(`${icon} [${item.rule}]`)} ${chalk.dim(item.resource)}`);
      console.log(`  ${item.message}`);
      if (item.fix) {
        console.log(`  ${chalk.green('→')} ${chalk.dim(item.fix)}`);
      }
      console.log();
    }
  }

  printSummary(results);
}

export function printSummary(results: LintResult[]): void {
  const errors = results.filter((r) => r.severity === 'error').length;
  const warnings = results.filter((r) => r.severity === 'warning').length;

  console.log('─'.repeat(60));
  console.log(
    `${chalk.bold('Summary:')}  ` +
    `${chalk.red(`${errors} error${errors !== 1 ? 's' : ''}`)}  ` +
    `${chalk.yellow(`${warnings} warning${warnings !== 1 ? 's' : ''}`)}\n`
  );

  if (errors > 0) {
    process.exitCode = 1;
  }
}
