import { randomUUID } from "node:crypto";
import { z } from "zod";

/**
 * DependencyUpdate represents a specific update operation for a dependency.
 * This includes the update details, status, and metadata.
 */
export class DependencyUpdate {
	public readonly id: string;
	public dependencyId: string;
	public dependencyName: string;
	public fromVersion: string;
	public toVersion: string;
	public type: UpdateType;
	public status: UpdateStatus;
	public readonly createdAt: Date;
	public updatedAt: Date;
	public scheduledAt?: Date;
	public appliedAt?: Date;
	public rollbackAt?: Date;
	public metadata: UpdateMetadata;
	public changes: UpdateChange[];
	public validation: UpdateValidation;

	/**
	 * Create a new DependencyUpdate
	 * @param data Dependency update data
	 * @throws ValidationError if data is invalid
	 */
	constructor(data: DependencyUpdateData) {
		const validatedData = DependencyUpdateSchema.parse(data);

		this.id = validatedData.id || randomUUID();
		this.dependencyId = validatedData.dependencyId;
		this.dependencyName = validatedData.dependencyName;
		this.fromVersion = validatedData.fromVersion;
		this.toVersion = validatedData.toVersion;
		this.type = validatedData.type;
		this.status = validatedData.status;
		this.createdAt = validatedData.createdAt
			? new Date(validatedData.createdAt)
			: new Date();
		this.updatedAt = validatedData.updatedAt
			? new Date(validatedData.updatedAt)
			: new Date();
		this.scheduledAt = validatedData.scheduledAt
			? new Date(validatedData.scheduledAt)
			: undefined;
		this.appliedAt = validatedData.appliedAt
			? new Date(validatedData.appliedAt)
			: undefined;
		this.rollbackAt = validatedData.rollbackAt
			? new Date(validatedData.rollbackAt)
			: undefined;
		this.metadata = validatedData.metadata;
		this.changes = validatedData.changes || [];
		this.validation = validatedData.validation;
	}

	/**
	 * Update dependency update information
	 * @param updates Fields to update
	 * @returns Updated dependency update
	 */
	update(updates: Partial<DependencyUpdateUpdateData>): DependencyUpdate {
		const validatedUpdates = DependencyUpdateUpdateSchema.parse(updates);

		if (validatedUpdates.toVersion) this.toVersion = validatedUpdates.toVersion;
		if (validatedUpdates.type) this.type = validatedUpdates.type;
		if (validatedUpdates.status) this.status = validatedUpdates.status;
		if (validatedUpdates.scheduledAt)
			this.scheduledAt = new Date(validatedUpdates.scheduledAt);
		if (validatedUpdates.appliedAt)
			this.appliedAt = new Date(validatedUpdates.appliedAt);
		if (validatedUpdates.rollbackAt)
			this.rollbackAt = new Date(validatedUpdates.rollbackAt);
		if (validatedUpdates.metadata)
			this.metadata = { ...this.metadata, ...validatedUpdates.metadata };
		if (validatedUpdates.validation)
			this.validation = { ...this.validation, ...validatedUpdates.validation };

		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Schedule the update
	 * @param scheduledAt When to schedule the update
	 * @returns Updated dependency update
	 */
	schedule(scheduledAt: Date): DependencyUpdate {
		if (this.status !== UpdateStatus.PENDING) {
			throw new Error("Only pending updates can be scheduled");
		}

		this.status = UpdateStatus.SCHEDULED;
		this.scheduledAt = scheduledAt;
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Apply the update
	 * @param appliedAt When the update was applied
	 * @returns Updated dependency update
	 */
	apply(appliedAt?: Date): DependencyUpdate {
		if (
			this.status !== UpdateStatus.SCHEDULED &&
			this.status !== UpdateStatus.PENDING
		) {
			throw new Error("Only scheduled or pending updates can be applied");
		}

		this.status = UpdateStatus.APPLIED;
		this.appliedAt = appliedAt || new Date();
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Rollback the update
	 * @param rollbackAt When the update was rolled back
	 * @param reason Reason for rollback
	 * @returns Updated dependency update
	 */
	rollback(rollbackAt?: Date, reason?: string): DependencyUpdate {
		if (this.status !== UpdateStatus.APPLIED) {
			throw new Error("Only applied updates can be rolled back");
		}

		this.status = UpdateStatus.ROLLED_BACK;
		this.rollbackAt = rollbackAt || new Date();
		if (reason) {
			this.metadata.rollbackReason = reason;
		}
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Fail the update
	 * @param error Error message
	 * @returns Updated dependency update
	 */
	fail(error: string): DependencyUpdate {
		this.status = UpdateStatus.FAILED;
		this.metadata.error = error;
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a change to the update
	 * @param change Change to add
	 * @returns Updated dependency update
	 */
	addChange(change: UpdateChange): DependencyUpdate {
		this.changes.push(change);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Validate the update
	 * @param validation Validation result
	 * @returns Updated dependency update
	 */
	validate(validation: UpdateValidation): DependencyUpdate {
		this.validation = validation;
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Check if the update can be applied
	 * @returns True if the update can be applied
	 */
	canApply(): boolean {
		return (
			this.status === UpdateStatus.SCHEDULED ||
			this.status === UpdateStatus.PENDING
		);
	}

	/**
	 * Check if the update can be rolled back
	 * @returns True if the update can be rolled back
	 */
	canRollback(): boolean {
		return this.status === UpdateStatus.APPLIED;
	}

	/**
	 * Check if the update is in progress
	 * @returns True if the update is in progress
	 */
	isInProgress(): boolean {
		return (
			this.status === UpdateStatus.SCHEDULED ||
			this.status === UpdateStatus.APPLYING
		);
	}

	/**
	 * Check if the update is completed
	 * @returns True if the update is completed
	 */
	isCompleted(): boolean {
		return (
			this.status === UpdateStatus.APPLIED ||
			this.status === UpdateStatus.FAILED ||
			this.status === UpdateStatus.ROLLED_BACK
		);
	}

	/**
	 * Get update statistics
	 * @returns Update statistics
	 */
	getStats(): DependencyUpdateStats {
		return {
			changeCount: this.changes.length,
			daysSinceCreation: Math.floor(
				(Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24),
			),
			lastUpdated: this.updatedAt,
			isScheduled: this.status === UpdateStatus.SCHEDULED,
			isApplied: this.status === UpdateStatus.APPLIED,
			isFailed: this.status === UpdateStatus.FAILED,
			isRolledBack: this.status === UpdateStatus.ROLLED_BACK,
			isValid: this.validation.isValid,
			hasChanges: this.changes.length > 0,
		};
	}

	/**
	 * Convert dependency update to JSON
	 * @returns JSON representation
	 */
	toJSON(): DependencyUpdateJSON {
		return {
			id: this.id,
			dependencyId: this.dependencyId,
			dependencyName: this.dependencyName,
			fromVersion: this.fromVersion,
			toVersion: this.toVersion,
			type: this.type,
			status: this.status,
			createdAt: this.createdAt.toISOString(),
			updatedAt: this.updatedAt.toISOString(),
			scheduledAt: this.scheduledAt?.toISOString(),
			appliedAt: this.appliedAt?.toISOString(),
			rollbackAt: this.rollbackAt?.toISOString(),
			metadata: this.metadata,
			changes: this.changes,
			validation: this.validation,
		};
	}

	/**
	 * Create dependency update from JSON
	 * @param json JSON representation
	 * @returns DependencyUpdate instance
	 */
	static fromJSON(json: DependencyUpdateJSON): DependencyUpdate {
		return new DependencyUpdate({
			...json,
			createdAt: new Date(json.createdAt),
			updatedAt: new Date(json.updatedAt),
			scheduledAt: json.scheduledAt ? new Date(json.scheduledAt) : undefined,
			appliedAt: json.appliedAt ? new Date(json.appliedAt) : undefined,
			rollbackAt: json.rollbackAt ? new Date(json.rollbackAt) : undefined,
		});
	}
}

// Type definitions
export interface DependencyUpdateData {
	id?: string;
	dependencyId: string;
	dependencyName: string;
	fromVersion: string;
	toVersion: string;
	type: UpdateType;
	status: UpdateStatus;
	createdAt?: string | Date;
	updatedAt?: string | Date;
	scheduledAt?: string | Date;
	appliedAt?: string | Date;
	rollbackAt?: string | Date;
	metadata: UpdateMetadata;
	changes?: UpdateChange[];
	validation: UpdateValidation;
}

export interface DependencyUpdateUpdateData {
	toVersion?: string;
	type?: UpdateType;
	status?: UpdateStatus;
	scheduledAt?: string | Date;
	appliedAt?: string | Date;
	rollbackAt?: string | Date;
	metadata?: Partial<UpdateMetadata>;
	validation?: Partial<UpdateValidation>;
}

export interface DependencyUpdateJSON {
	id: string;
	dependencyId: string;
	dependencyName: string;
	fromVersion: string;
	toVersion: string;
	type: UpdateType;
	status: UpdateStatus;
	createdAt: string;
	updatedAt: string;
	scheduledAt?: string;
	appliedAt?: string;
	rollbackAt?: string;
	metadata: UpdateMetadata;
	changes: UpdateChange[];
	validation: UpdateValidation;
}

export interface DependencyUpdateStats {
	changeCount: number;
	daysSinceCreation: number;
	lastUpdated: Date;
	isScheduled: boolean;
	isApplied: boolean;
	isFailed: boolean;
	isRolledBack: boolean;
	isValid: boolean;
	hasChanges: boolean;
}

export interface UpdateMetadata {
	reason?: string;
	priority: UpdatePriority;
	author?: string;
	commitHash?: string;
	branch?: string;
	tags?: string[];
	rolloutStrategy?: RolloutStrategy;
	rollbackReason?: string;
	error?: string;
	warnings?: string[];
	custom?: Record<string, any>;
}

export interface UpdateChange {
	type: ChangeType;
	path: string;
	oldValue?: any;
	newValue?: any;
	description?: string;
	impact?: ChangeImpact;
}

export interface UpdateValidation {
	isValid: boolean;
	errors: string[];
	warnings: string[];
	suggestions: string[];
	compatibilityScore?: number;
	breakingChanges: string[];
	performanceImpact?: PerformanceImpact;
	securityImpact?: SecurityImpact;
}

export enum UpdateType {
	PATCH = "patch",
	MINOR = "minor",
	MAJOR = "major",
	PRERELEASE = "prerelease",
	SECURITY = "security",
	PERFORMANCE = "performance",
	FEATURE = "feature",
	BUGFIX = "bugfix",
}

export enum UpdateStatus {
	PENDING = "pending",
	SCHEDULED = "scheduled",
	APPLYING = "applying",
	APPLIED = "applied",
	FAILED = "failed",
	ROLLED_BACK = "rolled-back",
	CANCELLED = "cancelled",
}

export enum UpdatePriority {
	LOW = "low",
	MEDIUM = "medium",
	HIGH = "high",
	CRITICAL = "critical",
}

export enum RolloutStrategy {
	IMMEDIATE = "immediate",
	GRADUAL = "gradual",
	CANARY = "canary",
	BLUE_GREEN = "blue-green",
}

export enum ChangeType {
	FILE_ADDED = "file-added",
	FILE_MODIFIED = "file-modified",
	FILE_REMOVED = "file-removed",
	CONFIG_CHANGED = "config-changed",
	DEPENDENCY_ADDED = "dependency-added",
	DEPENDENCY_REMOVED = "dependency-removed",
	DEPENDENCY_UPDATED = "dependency-updated",
	API_CHANGED = "api-changed",
	BREAKING_CHANGE = "breaking-change",
}

export enum ChangeImpact {
	LOW = "low",
	MEDIUM = "medium",
	HIGH = "high",
	CRITICAL = "critical",
}

export enum PerformanceImpact {
	NONE = "none",
	LOW = "low",
	MEDIUM = "medium",
	HIGH = "high",
}

export enum SecurityImpact {
	NONE = "none",
	LOW = "low",
	MEDIUM = "medium",
	HIGH = "high",
	CRITICAL = "critical",
}

// Zod schemas
const UpdateMetadataSchema = z.object({
	reason: z.string().optional(),
	priority: z.nativeEnum(UpdatePriority),
	author: z.string().optional(),
	commitHash: z.string().optional(),
	branch: z.string().optional(),
	tags: z.array(z.string()).optional(),
	rolloutStrategy: z.nativeEnum(RolloutStrategy).optional(),
	rollbackReason: z.string().optional(),
	error: z.string().optional(),
	warnings: z.array(z.string()).optional(),
	custom: z.record(z.any()).optional(),
});

const UpdateChangeSchema = z.object({
	type: z.nativeEnum(ChangeType),
	path: z.string().min(1, "Path is required"),
	oldValue: z.any().optional(),
	newValue: z.any().optional(),
	description: z.string().optional(),
	impact: z.nativeEnum(ChangeImpact).optional(),
});

const UpdateValidationSchema = z.object({
	isValid: z.boolean(),
	errors: z.array(z.string()),
	warnings: z.array(z.string()),
	suggestions: z.array(z.string()),
	compatibilityScore: z.number().min(0).max(100).optional(),
	breakingChanges: z.array(z.string()),
	performanceImpact: z.nativeEnum(PerformanceImpact).optional(),
	securityImpact: z.nativeEnum(SecurityImpact).optional(),
});

const DependencyUpdateSchema = z.object({
	id: z.string().uuid().optional(),
	dependencyId: z.string().min(1, "Dependency ID is required"),
	dependencyName: z.string().min(1, "Dependency name is required"),
	fromVersion: z.string().min(1, "From version is required"),
	toVersion: z.string().min(1, "To version is required"),
	type: z.nativeEnum(UpdateType),
	status: z.nativeEnum(UpdateStatus),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional(),
	scheduledAt: z.date().optional(),
	appliedAt: z.date().optional(),
	rollbackAt: z.date().optional(),
	metadata: UpdateMetadataSchema,
	changes: z.array(UpdateChangeSchema).optional(),
	validation: UpdateValidationSchema,
});

const DependencyUpdateUpdateSchema = z.object({
	toVersion: z.string().min(1, "To version is required").optional(),
	type: z.nativeEnum(UpdateType).optional(),
	status: z.nativeEnum(UpdateStatus).optional(),
	scheduledAt: z.union([z.string(), z.date()]).optional(),
	appliedAt: z.union([z.string(), z.date()]).optional(),
	rollbackAt: z.union([z.string(), z.date()]).optional(),
	metadata: UpdateMetadataSchema.partial().optional(),
	validation: UpdateValidationSchema.partial().optional(),
});

// Error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}
