/**
 * Test Environment Cleanup Utility
 * Comprehensive cleanup and maintenance for test projects and temporary files
 */

import chalk from 'chalk';
import { existsSync, readdirSync, statSync, unlinkSync, rmdirSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

export class CleanupUtility {
    constructor(env) {
        this.env = env;
        this.cleaned = {
            projects: 0,
            files: 0,
            processes: 0,
            size: 0
        };
    }

    async cleanTestProjects() {
        console.log(chalk.blue('🧹 Cleaning test projects...'));

        if (!existsSync(this.env.tempDir)) {
            console.log(chalk.gray('   No test projects directory found'));
            return;
        }

        try {
            const projects = readdirSync(this.env.tempDir);

            for (const project of projects) {
                const projectPath = join(this.env.tempDir, project);
                const stats = statSync(projectPath);

                if (stats.isDirectory()) {
                    await this.removeDirectory(projectPath);
                    this.cleaned.projects++;
                    console.log(chalk.green(`   ✅ Removed project: ${project}`));
                }
            }

            console.log(chalk.green(`🧹 Cleaned ${this.cleaned.projects} test projects`));
        } catch (error) {
            console.log(chalk.red('❌ Error cleaning test projects:'), error.message);
        }
    }

    async cleanTestResults() {
        console.log(chalk.blue('🧹 Cleaning old test results...'));

        const resultFiles = [
            join(this.env.reportsDir, '*.json'),
            join(this.env.reportsDir, '*.html'),
            join(this.env.baseDir, 'results-*.json')
        ];

        for (const pattern of resultFiles) {
            try {
                const files = this.findFiles(pattern);
                for (const file of files) {
                    const stats = statSync(file);
                    this.cleaned.size += stats.size;
                    unlinkSync(file);
                    this.cleaned.files++;
                }
            } catch (error) {
                // Ignore file not found errors
            }
        }

        console.log(chalk.green(`🧹 Cleaned ${this.cleaned.files} result files (${this.formatBytes(this.cleaned.size)})`));
    }

    async cleanTempFiles() {
        console.log(chalk.blue('🧹 Cleaning temporary files...'));

        const tempPatterns = [
            join(this.env.baseDir, '*.tmp'),
            join(this.env.baseDir, '*.log'),
            join(this.env.baseDir, 'node_modules.*'),
            join(this.env.baseDir, 'package-lock.*')
        ];

        for (const pattern of tempPatterns) {
            try {
                const files = this.findFiles(pattern);
                for (const file of files) {
                    const stats = statSync(file);
                    this.cleaned.size += stats.size;
                    unlinkSync(file);
                    this.cleaned.files++;
                }
            } catch (error) {
                // Ignore file not found errors
            }
        }

        console.log(chalk.green(`🧹 Cleaned ${this.cleaned.files} temporary files`));
    }

    async killStaleProcesses() {
        console.log(chalk.blue('🧹 Killing stale processes...'));

        try {
            // Find and kill Node.js processes related to WebKit testing
            const processes = this.findStaleProcesses();

            for (const pid of processes) {
                try {
                    process.kill(pid, 'SIGTERM');
                    this.cleaned.processes++;
                    console.log(chalk.green(`   ✅ Killed process: ${pid}`));
                } catch (error) {
                    try {
                        process.kill(pid, 'SIGKILL');
                        this.cleaned.processes++;
                        console.log(chalk.green(`   ✅ Force killed process: ${pid}`));
                    } catch (killError) {
                        console.log(chalk.yellow(`   ⚠️  Could not kill process ${pid}: ${killError.message}`));
                    }
                }
            }

            console.log(chalk.green(`🧹 Killed ${this.cleaned.processes} stale processes`));
        } catch (error) {
            console.log(chalk.red('❌ Error killing stale processes:'), error.message);
        }
    }

    async cleanupAll() {
        console.log(chalk.blue('🧹 Starting comprehensive cleanup...'));

        const startTime = Date.now();

        await this.cleanTestProjects();
        await this.cleanTestResults();
        await this.cleanTempFiles();
        await this.killStaleProcesses();

        const duration = Date.now() - startTime;

        console.log(chalk.green('🎉 Comprehensive cleanup completed!'));
        console.log(chalk.cyan(`📊 Summary:`));
        console.log(chalk.cyan(`   🗂️  Projects cleaned: ${this.cleaned.projects}`));
        console.log(chalk.cyan(`   📄 Files cleaned: ${this.cleaned.files}`));
        console.log(chalk.cyan(`   🔪 Processes killed: ${this.cleaned.processes}`));
        console.log(chalk.cyan(`   💾 Space freed: ${this.formatBytes(this.cleaned.size)}`));
        console.log(chalk.cyan(`   ⏱️  Duration: ${duration}ms`));
    }

    findFiles(pattern) {
        try {
            const result = execSync(`find ${this.env.baseDir} -name "${pattern.split('/').pop()}" -type f`, {
                encoding: 'utf8',
                stdio: 'pipe'
            });
            return result.trim().split('\n').filter(Boolean);
        } catch (error) {
            return [];
        }
    }

    findStaleProcesses() {
        try {
            const result = execSync('ps aux | grep -i "webkit\\|node.*cli" | grep -v grep | awk \'{print $2}\'', {
                encoding: 'utf8',
                stdio: 'pipe'
            });
            return result.trim().split('\n').filter(Boolean).map(pid => parseInt(pid));
        } catch (error) {
            return [];
        }
    }

    async removeDirectory(dirPath) {
        if (!existsSync(dirPath)) return;

        const files = readdirSync(dirPath);

        for (const file of files) {
            const fullPath = join(dirPath, file);
            const stats = statSync(fullPath);

            if (stats.isDirectory()) {
                await this.removeDirectory(fullPath);
            } else {
                this.cleaned.size += stats.size;
                unlinkSync(fullPath);
                this.cleaned.files++;
            }
        }

        rmdirSync(dirPath);
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';

        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Export utility function
export async function cleanupTestEnvironment(env) {
    const cleanupUtil = new CleanupUtility(env);
    await cleanupUtil.cleanupAll();
    return cleanupUtil.cleaned;
}