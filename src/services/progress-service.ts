import { randomUUID } from 'node:crypto';
import chalk from 'chalk';
import { EventEmitter } from 'node:events';

/**
 * Service for CLI progress indicators and user feedback
 */
export class ProgressService extends EventEmitter {
	private readonly spinnerFrames: string[] = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
	private currentFrame = 0;
	private spinnerInterval: NodeJS.Timeout | null = null;
	private activeTasks: Map<string, ProgressTask> = new Map();

	constructor() {
		super();
	}

	/**
	 * Start a progress spinner
	 */
	startSpinner(message: string): string {
		const taskId = randomUUID();
		const task: ProgressTask = {
			id: taskId,
			message,
			status: 'running',
			startTime: Date.now()
		};

		this.activeTasks.set(taskId, task);

		if (!this.spinnerInterval) {
			this.spinnerInterval = setInterval(() => {
				this.updateSpinner();
			}, 100);
		}

		this.displayTask(task);
		return taskId;
	}

	/**
	 * Update spinner message
	 */
	updateMessage(taskId: string, message: string): void {
		const task = this.activeTasks.get(taskId);
		if (task) {
			task.message = message;
			this.displayTask(task);
		}
	}

	/**
	 * Stop spinner with success
	 */
	stopSuccess(taskId: string, message?: string): void {
		const task = this.activeTasks.get(taskId);
		if (task) {
			task.status = 'completed';
			task.message = message || task.message;
			task.endTime = Date.now();
			this.displayTask(task);
			this.activeTasks.delete(taskId);
		}
		this.checkStopSpinner();
	}

	/**
	 * Stop spinner with error
	 */
	stopError(taskId: string, message?: string): void {
		const task = this.activeTasks.get(taskId);
		if (task) {
			task.status = 'failed';
			task.message = message || task.message;
			task.endTime = Date.now();
			this.displayTask(task);
			this.activeTasks.delete(taskId);
		}
		this.checkStopSpinner();
	}

	/**
	 * Stop spinner with warning
	 */
	stopWarning(taskId: string, message?: string): void {
		const task = this.activeTasks.get(taskId);
		if (task) {
			task.status = 'warning';
			task.message = message || task.message;
			task.endTime = Date.now();
			this.displayTask(task);
			this.activeTasks.delete(taskId);
		}
		this.checkStopSpinner();
	}

	/**
	 * Show progress bar
	 */
	showProgressBar(options: ProgressBarOptions): string {
		const taskId = randomUUID();
		const task: ProgressTask = {
			id: taskId,
			message: options.message,
			status: 'progress',
			startTime: Date.now(),
			progress: options,
			current: 0,
			total: options.total
		};

		this.activeTasks.set(taskId, task);
		this.displayProgressBar(task);
		return taskId;
	}

	/**
	 * Update progress bar
	 */
	updateProgress(taskId: string, current: number, message?: string): void {
		const task = this.activeTasks.get(taskId);
		if (task && task.progress) {
			task.current = current;
			if (message) {
				task.message = message;
			}
			this.displayProgressBar(task);
		}
	}

	/**
	 * Complete progress bar
	 */
	completeProgress(taskId: string, message?: string): void {
		const task = this.activeTasks.get(taskId);
		if (task && task.progress) {
			task.current = task.total;
			task.status = 'completed';
			task.message = message || task.message;
			task.endTime = Date.now();
			this.displayProgressBar(task);
			this.activeTasks.delete(taskId);
		}
	}

	/**
	 * Show success message
	 */
	showSuccess(message: string, duration = 3000): void {
		console.log(chalk.green(`✅ ${message}`));
	}

	/**
	 * Show error message
	 */
	showError(message: string): void {
		console.log(chalk.red(`❌ ${message}`));
	}

	/**
	 * Show warning message
	 */
	showWarning(message: string): void {
		console.log(chalk.yellow(`⚠️  ${message}`));
	}

	/**
	 * Show info message
	 */
	showInfo(message: string): void {
		console.log(chalk.blue(`ℹ️  ${message}`));
	}

	/**
	 * Show debug message
	 */
	showDebug(message: string): void {
		if (process.env.DEBUG) {
			console.log(chalk.gray(`🔍 ${message}`));
		}
	}

	/**
	 * Display task with spinner
	 */
	private displayTask(task: ProgressTask): void {
		const frame = this.spinnerFrames[this.currentFrame];
		let output = '';

		switch (task.status) {
			case 'running':
				output = chalk.blue(`${frame} ${task.message}`);
				break;
			case 'completed':
				output = chalk.green(`✅ ${task.message}`);
				break;
			case 'failed':
				output = chalk.red(`❌ ${task.message}`);
				break;
			case 'warning':
				output = chalk.yellow(`⚠️  ${task.message}`);
				break;
		}

		// Clear line and write new content
		process.stdout.write('\r' + ' '.repeat(100) + '\r');
		process.stdout.write(output);

		// If completed, add newline
		if (task.status !== 'running') {
			process.stdout.write('\n');
		}
	}

	/**
	 * Display progress bar
	 */
	private displayProgressBar(task: ProgressTask): void {
		if (!task.progress) return;

		const percentage = Math.min((task.current / task.total) * 100, 100);
		const filledWidth = Math.floor((percentage / 100) * task.progress.width);
		const emptyWidth = task.progress.width - filledWidth;

		const filledBar = '█'.repeat(filledWidth);
		const emptyBar = '░'.repeat(emptyWidth);
		const progressBar = `${filledBar}${emptyBar}`;

		const output = `${chalk.blue('█')} ${progressBar} ${Math.round(percentage)}% ${task.message}`;

		// Clear line and write new content
		process.stdout.write('\r' + ' '.repeat(100) + '\r');
		process.stdout.write(output);

		// If completed, add newline
		if (task.status === 'completed') {
			process.stdout.write('\n');
		}
	}

	/**
	 * Update spinner frame
	 */
	private updateSpinner(): void {
		this.currentFrame = (this.currentFrame + 1) % this.spinnerFrames.length;
	}

	/**
	 * Check if we should stop spinner
	 */
	private checkStopSpinner(): void {
		if (this.activeTasks.size === 0 && this.spinnerInterval) {
			clearInterval(this.spinnerInterval);
			this.spinnerInterval = null;
		}
	}

	/**
	 * Clear all active tasks
	 */
	clear(): void {
		for (const taskId of this.activeTasks.keys()) {
			this.stopError(taskId, 'Task cleared');
		}
	}

	/**
	 * Get active tasks count
	 */
	getActiveTasksCount(): number {
		return this.activeTasks.size;
	}

	/**
	 * Get task statistics
	 */
	getStatistics(): ProgressStatistics {
		const stats: ProgressStatistics = {
			total: 0,
			completed: 0,
			failed: 0,
			running: 0,
			averageDuration: 0
		};

		const completedTasks = Array.from(this.activeTasks.values()).filter(t => t.endTime);
		const totalDuration = completedTasks.reduce((sum, task) => {
			return sum + (task.endTime! - task.startTime);
		}, 0);

		stats.total = this.activeTasks.size;
		stats.completed = completedTasks.filter(t => t.status === 'completed').length;
		stats.failed = completedTasks.filter(t => t.status === 'failed').length;
		stats.running = Array.from(this.activeTasks.values()).filter(t => t.status === 'running').length;
		stats.averageDuration = completedTasks.length > 0 ? totalDuration / completedTasks.length : 0;

		return stats;
	}
}

/**
 * Progress task interface
 */
interface ProgressTask {
	id: string;
	message: string;
	status: 'running' | 'completed' | 'failed' | 'warning' | 'progress';
	startTime: number;
	endTime?: number;
	progress?: ProgressBarOptions;
	current?: number;
	total?: number;
}

/**
 * Progress bar options interface
 */
interface ProgressBarOptions {
	message: string;
	total: number;
	width: number;
	style?: 'simple' | 'fancy';
}

/**
 * Progress statistics interface
 */
interface ProgressStatistics {
	total: number;
	completed: number;
	failed: number;
	running: number;
	averageDuration: number;
}