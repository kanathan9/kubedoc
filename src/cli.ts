#!/usr/bin/env node

import { Command } from 'commander';
import ora from 'ora';
import chalk from 'chalk';
import { runChecks } from './runner';
import { printResults } from './output/formatter';

const program = new Command();

program
  .name('kubedoc')
  .description('A doctor for your running Kubernetes / AKS cluster')
  .version('0.1.0')
  .option('-n, --namespace <namespace>', 'Target a specific namespace', 'default')
  .option('-A, --all-namespaces', 'Diagnose all namespaces', false)
  .action(async (options) => {
    const ctx = {
      namespace: options.namespace,
      allNamespaces: options.allNamespaces,
    };

    const spinner = ora(
      `Diagnosing ${options.allNamespaces ? 'all namespaces' : `namespace "${options.namespace}"`}...`
    ).start();

    try {
      const results = await runChecks(ctx);
      spinner.stop();

      console.log(chalk.bold('\n🩺 kubedoc results\n'));
      printResults(results);
    } catch (err: unknown) {
      spinner.fail('Failed to connect to cluster.');
      const message = err instanceof Error ? err.message : String(err);
      console.error(chalk.red(`\nError: ${message}`));
      console.error(chalk.dim('Make sure kubectl is configured and your context is set correctly.\nRun: kubectl config current-context'));
      process.exit(1);
    }
  });

program.parse();
