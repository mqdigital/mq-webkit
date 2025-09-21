/**
 * Progress feedback utilities for long-running operations
 */

import chalk from 'chalk';
import ora from 'ora';

export interface ProgressOptions {
  showSteps?: boolean;
  steps?: string[];
  showETA?: boolean;
  showPercentage?: boolean;
  prefix?: string;
}

export interface ProgressStep {
  name: string;
  completed?: boolean;
  error?: string;
  startTime?: number;
  endTime?: number;
  duration?: number;
}

export class ProgressFeedback {
  private spinner: ora.Ora | null = null;
  private steps: ProgressStep[] = [];
  private currentStep = 0;
  private startTime = 0;
  private options: Required<ProgressOptions>;

  constructor(
    private readonly message: string,
    options: ProgressOptions = {}
  ) {
    this.options = {
      showSteps: true,
      steps: [],
      showETA: true,
      showPercentage: false,
      prefix: '',
      ...options
    };

    if (this.options.steps.length > 0) {
      this.steps = this.options.steps.map(step => ({
        name: step,
        completed: false,
        startTime: 0
      }));
    }
  }

  /**
   * Start the progress feedback
   */
  start(): void {
    this.startTime = Date.now();
    this.spinner = ora({
      text: this.formatMessage(),
      prefix: this.options.prefix,
      color: 'cyan'
    }).start();
  }

  /**
   * Update the progress message
   */
  update(message: string): void {
    if (this.spinner) {
      this.spinner.text = this.options.prefix + message;
    }
  }

  /**
   * Move to the next step
   */
  nextStep(stepName?: string): void {
    if (this.currentStep < this.steps.length) {
      // Complete current step
      if (this.currentStep >= 0) {
        this.steps[this.currentStep].completed = true;
        this.steps[this.currentStep].endTime = Date.now();
        this.steps[this.currentStep].duration =
          this.steps[this.currentStep].endTime! - this.steps[this.currentStep].startTime!;
      }

      this.currentStep++;

      if (this.currentStep < this.steps.length) {
        // Start next step
        this.steps[this.currentStep].startTime = Date.now();
        if (stepName) {
          this.steps[this.currentStep].name = stepName;
        }
      }

      this.updateProgress();
    }
  }

  /**
   * Mark current step as failed
   */
  failStep(error: string): void {
    if (this.currentStep < this.steps.length) {
      this.steps[this.currentStep].error = error;
      this.steps[this.currentStep].endTime = Date.now();
    }

    if (this.spinner) {
      this.spinner.fail(this.options.prefix + error);
    }
  }

  /**
   * Succeed the entire operation
   */
  succeed(): void {
    // Complete all remaining steps
    while (this.currentStep < this.steps.length) {
      this.nextStep();
    }

    if (this.spinner) {
      const duration = Date.now() - this.startTime;
      const message = `${this.message} (${this.formatDuration(duration)})`;
      this.spinner.succeed(chalk.green(this.options.prefix + message));
    }
  }

  /**
   * Fail the entire operation
   */
  fail(error: string): void {
    if (this.spinner) {
      this.spinner.fail(chalk.red(this.options.prefix + error));
    }
  }

  /**
   * Stop the spinner without success/fail message
   */
  stop(): void {
    if (this.spinner) {
      this.spinner.stop();
    }
  }

  /**
   * Update progress display
   */
  private updateProgress(): void {
    if (!this.spinner || !this.options.showSteps) return;

    const message = this.formatMessage();
    this.spinner.text = message;
  }

  /**
   * Format the progress message
   */
  private formatMessage(): string {
    let message = this.message;

    if (this.options.showSteps && this.steps.length > 0) {
      const currentStepName = this.currentStep < this.steps.length
        ? this.steps[this.currentStep].name
        : 'Finalizing...';

      message += ` (${this.currentStep + 1}/${this.steps.length}: ${currentStepName})`;
    }

    if (this.options.showPercentage && this.steps.length > 0) {
      const percentage = Math.round((this.currentStep / this.steps.length) * 100);
      message += ` [${percentage}%]`;
    }

    if (this.options.showETA) {
      const eta = this.calculateETA();
      if (eta) {
        message += ` ~${this.formatDuration(eta)}`;
      }
    }

    return message;
  }

  /**
   * Calculate estimated time to completion
   */
  private calculateETA(): number | null {
    if (this.currentStep === 0 || this.steps.length === 0) {
      return null;
    }

    const completedSteps = this.steps.slice(0, this.currentStep).filter(s => s.completed);
    if (completedSteps.length === 0) {
      return null;
    }

    const averageStepTime = completedSteps.reduce((sum, step) =>
      sum + (step.duration || 0), 0) / completedSteps.length;

    const remainingSteps = this.steps.length - this.currentStep;
    return averageStepTime * remainingSteps;
  }

  /**
   * Format duration in human readable format
   */
  private formatDuration(ms: number): string {
    if (ms < 1000) {
      return `${ms}ms`;
    } else if (ms < 60000) {
      return `${(ms / 1000).toFixed(1)}s`;
    } else {
      const minutes = Math.floor(ms / 60000);
      const seconds = Math.floor((ms % 60000) / 1000);
      return `${minutes}m ${seconds}s`;
    }
  }

  /**
   * Execute an operation with progress feedback
   */
  static async withProgress<T>(
    operation: () => Promise<T>,
    message: string,
    options: ProgressOptions = {}
  ): Promise<T> {
    const progress = new ProgressFeedback(message, options);
    progress.start();

    try {
      const result = await operation();
      progress.succeed();
      return result;
    } catch (error) {
      progress.fail(error instanceof Error ? error.message : String(error));
      throw error;
    }
  }

  /**
   * Execute a multi-step operation with progress feedback
   */
  static async withSteps<T>(
    steps: Array<() => Promise<T>>,
    message: string,
    options: ProgressOptions = {}
  ): Promise<T[]> {
    const progress = new ProgressFeedback(message, {
      ...options,
      steps: steps.map((_, index) => `Step ${index + 1}`)
    });
    progress.start();

    const results: T[] = [];

    try {
      for (let i = 0; i < steps.length; i++) {
        const result = await steps[i]();
        results.push(result);
        progress.nextStep();
      }

      progress.succeed();
      return results;
    } catch (error) {
      progress.fail(error instanceof Error ? error.message : String(error));
      throw error;
    }
  }
}

/**
 * Simple progress bar for console output
 */
export class ProgressBar {
  private current = 0;
  private readonly startTime = Date.now();

  constructor(
    private readonly total: number,
    private readonly width = 40,
    private readonly prefix = ''
  ) {}

  update(current: number): void {
    this.current = Math.min(current, this.total);
    this.render();
  }

  increment(): void {
    this.update(this.current + 1);
  }

  private render(): void {
    const percentage = this.total > 0 ? (this.current / this.total) : 0;
    const filledWidth = Math.floor(this.width * percentage);
    const emptyWidth = this.width - filledWidth;

    const filledBar = '█'.repeat(filledWidth);
    const emptyBar = '░'.repeat(emptyWidth);

    const percentageText = `${Math.round(percentage * 100)}%`;
    const elapsed = Date.now() - this.startTime;
    const elapsedText = this.formatDuration(elapsed);

    const eta = percentage > 0 && percentage < 1 ?
      (elapsed / percentage - elapsed) : 0;
    const etaText = eta > 1000 ? this.formatDuration(eta) : '--:--';

    const line = `${this.prefix}[${filledBar}${emptyBar}] ${percentageText} | ${elapsedText} / ${etaText}`;

    // Clear the current line and write the progress bar
    process.stdout.write('\r' + line);
  }

  complete(): void {
    this.update(this.total);
    process.stdout.write('\n');
  }

  private formatDuration(ms: number): string {
    if (ms < 1000) {
      return `${ms}ms`;
    } else if (ms < 60000) {
      return `${(ms / 1000).toFixed(1)}s`;
    } else {
      const minutes = Math.floor(ms / 60000);
      const seconds = Math.floor((ms % 60000) / 1000);
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  }
}