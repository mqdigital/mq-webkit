import { randomUUID } from "node:crypto";
import { z } from "zod";

/**
 * ComponentUpgrade represents an upgrade operation for a component.
 * This includes the upgrade details, status, and metadata.
 */
export class ComponentUpgrade {
	public readonly id: string;
	public componentId: string;
	public componentName: string;
	public fromVersion: string;
	public toVersion: string;
	public type: UpgradeType;
	public status: UpgradeStatus;
	public readonly createdAt: Date;
	public updatedAt: Date;
	public scheduledAt?: Date;
	public appliedAt?: Date;
	public rollbackAt?: Date;
	public metadata: UpgradeMetadata;
	public changes: UpgradeChange[];
	public validation: UpgradeValidation;
	public customizations: CustomizationPreservation;
	public dependencies: DependencyUpgrade[];

	/**
	 * Create a new ComponentUpgrade
	 * @param data Component upgrade data
	 * @throws ValidationError if data is invalid
	 */
	constructor(data: ComponentUpgradeData) {
		const validatedData = ComponentUpgradeSchema.parse(data);

		this.id = validatedData.id || randomUUID();
		this.componentId = validatedData.componentId;
		this.componentName = validatedData.componentName;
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
		this.customizations = validatedData.customizations;
		this.dependencies = validatedData.dependencies || [];
	}

	/**
	 * Update component upgrade information
	 * @param updates Fields to update
	 * @returns Updated component upgrade
	 */
	update(updates: Partial<ComponentUpgradeUpdateData>): ComponentUpgrade {
		const validatedUpdates = ComponentUpgradeUpdateSchema.parse(updates);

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
		if (validatedUpdates.customizations)
			this.customizations = {
				...this.customizations,
				...validatedUpdates.customizations,
			};

		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Schedule the upgrade
	 * @param scheduledAt When to schedule the upgrade
	 * @returns Updated component upgrade
	 */
	schedule(scheduledAt: Date): ComponentUpgrade {
		if (this.status !== UpgradeStatus.PENDING) {
			throw new Error("Only pending upgrades can be scheduled");
		}

		this.status = UpgradeStatus.SCHEDULED;
		this.scheduledAt = scheduledAt;
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Apply the upgrade
	 * @param appliedAt When the upgrade was applied
	 * @returns Updated component upgrade
	 */
	apply(appliedAt?: Date): ComponentUpgrade {
		if (
			this.status !== UpgradeStatus.SCHEDULED &&
			this.status !== UpgradeStatus.PENDING
		) {
			throw new Error("Only scheduled or pending upgrades can be applied");
		}

		this.status = UpgradeStatus.APPLIED;
		this.appliedAt = appliedAt || new Date();
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Rollback the upgrade
	 * @param rollbackAt When the upgrade was rolled back
	 * @param reason Reason for rollback
	 * @returns Updated component upgrade
	 */
	rollback(rollbackAt?: Date, reason?: string): ComponentUpgrade {
		if (this.status !== UpgradeStatus.APPLIED) {
			throw new Error("Only applied upgrades can be rolled back");
		}

		this.status = UpgradeStatus.ROLLED_BACK;
		this.rollbackAt = rollbackAt || new Date();
		if (reason) {
			this.metadata.rollbackReason = reason;
		}
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Fail the upgrade
	 * @param error Error message
	 * @returns Updated component upgrade
	 */
	fail(error: string): ComponentUpgrade {
		this.status = UpgradeStatus.FAILED;
		this.metadata.error = error;
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a change to the upgrade
	 * @param change Change to add
	 * @returns Updated component upgrade
	 */
	addChange(change: UpgradeChange): ComponentUpgrade {
		this.changes.push(change);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Validate the upgrade
	 * @param validation Validation result
	 * @returns Updated component upgrade
	 */
	validate(validation: UpgradeValidation): ComponentUpgrade {
		this.validation = validation;
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a dependency upgrade
	 * @param dependency Dependency upgrade to add
	 * @returns Updated component upgrade
	 */
	addDependency(dependency: DependencyUpgrade): ComponentUpgrade {
		this.dependencies.push(dependency);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Check if the upgrade can be applied
	 * @returns True if the upgrade can be applied
	 */
	canApply(): boolean {
		return (
			this.status === UpgradeStatus.SCHEDULED ||
			this.status === UpgradeStatus.PENDING
		);
	}

	/**
	 * Check if the upgrade can be rolled back
	 * @returns True if the upgrade can be rolled back
	 */
	canRollback(): boolean {
		return this.status === UpgradeStatus.APPLIED;
	}

	/**
	 * Check if the upgrade is in progress
	 * @returns True if the upgrade is in progress
	 */
	isInProgress(): boolean {
		return (
			this.status === UpgradeStatus.SCHEDULED ||
			this.status === UpgradeStatus.APPLYING
		);
	}

	/**
	 * Check if the upgrade is completed
	 * @returns True if the upgrade is completed
	 */
	isCompleted(): boolean {
		return (
			this.status === UpgradeStatus.APPLIED ||
			this.status === UpgradeStatus.FAILED ||
			this.status === UpgradeStatus.ROLLED_BACK
		);
	}

	/**
	 * Check if customizations are preserved
	 * @returns True if customizations are preserved
	 */
	hasPreservedCustomizations(): boolean {
		return this.customizations.preserved.length > 0;
	}

	/**
	 * Get lost customizations
	 * @returns List of lost customizations
	 */
	getLostCustomizations(): Customization[] {
		return this.customizations.lost;
	}

	/**
	 * Get upgrade statistics
	 * @returns Upgrade statistics
	 */
	getStats(): ComponentUpgradeStats {
		return {
			changeCount: this.changes.length,
			dependencyUpgradeCount: this.dependencies.length,
			daysSinceCreation: Math.floor(
				(Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24),
			),
			lastUpdated: this.updatedAt,
			isScheduled: this.status === UpgradeStatus.SCHEDULED,
			isApplied: this.status === UpgradeStatus.APPLIED,
			isFailed: this.status === UpgradeStatus.FAILED,
			isRolledBack: this.status === UpgradeStatus.ROLLED_BACK,
			isValid: this.validation.isValid,
			hasCustomizations: this.hasPreservedCustomizations(),
			customizationsPreserved: this.customizations.preserved.length,
			customizationsLost: this.customizations.lost.length,
		};
	}

	/**
	 * Convert component upgrade to JSON
	 * @returns JSON representation
	 */
	toJSON(): ComponentUpgradeJSON {
		return {
			id: this.id,
			componentId: this.componentId,
			componentName: this.componentName,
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
			customizations: this.customizations,
			dependencies: this.dependencies,
		};
	}

	/**
	 * Create component upgrade from JSON
	 * @param json JSON representation
	 * @returns ComponentUpgrade instance
	 */
	static fromJSON(json: ComponentUpgradeJSON): ComponentUpgrade {
		return new ComponentUpgrade({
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
export interface ComponentUpgradeData {
	id?: string;
	componentId: string;
	componentName: string;
	fromVersion: string;
	toVersion: string;
	type: UpgradeType;
	status: UpgradeStatus;
	createdAt?: string | Date;
	updatedAt?: string | Date;
	scheduledAt?: string | Date;
	appliedAt?: string | Date;
	rollbackAt?: string | Date;
	metadata: UpgradeMetadata;
	changes?: UpgradeChange[];
	validation: UpgradeValidation;
	customizations: CustomizationPreservation;
	dependencies?: DependencyUpgrade[];
}

export interface ComponentUpgradeUpdateData {
	toVersion?: string;
	type?: UpgradeType;
	status?: UpgradeStatus;
	scheduledAt?: string | Date;
	appliedAt?: string | Date;
	rollbackAt?: string | Date;
	metadata?: Partial<UpgradeMetadata>;
	validation?: Partial<UpgradeValidation>;
	customizations?: Partial<CustomizationPreservation>;
}

export interface ComponentUpgradeJSON {
	id: string;
	componentId: string;
	componentName: string;
	fromVersion: string;
	toVersion: string;
	type: UpgradeType;
	status: UpgradeStatus;
	createdAt: string;
	updatedAt: string;
	scheduledAt?: string;
	appliedAt?: string;
	rollbackAt?: string;
	metadata: UpgradeMetadata;
	changes: UpgradeChange[];
	validation: UpgradeValidation;
	customizations: CustomizationPreservation;
	dependencies: DependencyUpgrade[];
}

export interface ComponentUpgradeStats {
	changeCount: number;
	dependencyUpgradeCount: number;
	daysSinceCreation: number;
	lastUpdated: Date;
	isScheduled: boolean;
	isApplied: boolean;
	isFailed: boolean;
	isRolledBack: boolean;
	isValid: boolean;
	hasCustomizations: boolean;
	customizationsPreserved: number;
	customizationsLost: number;
}

export interface UpgradeMetadata {
	reason?: string;
	priority: UpgradePriority;
	author?: string;
	commitHash?: string;
	branch?: string;
	tags?: string[];
	rollbackReason?: string;
	error?: string;
	warnings?: string[];
	custom?: Record<string, any>;
}

export interface UpgradeChange {
	type: ChangeType;
	path: string;
	oldValue?: any;
	newValue?: any;
	description?: string;
	impact?: ChangeImpact;
	conflicts?: string[];
}

export interface UpgradeValidation {
	isValid: boolean;
	errors: string[];
	warnings: string[];
	suggestions: string[];
	compatibilityScore?: number;
	breakingChanges: string[];
	conflicts: string[];
	performanceImpact?: PerformanceImpact;
	securityImpact?: SecurityImpact;
}

export interface CustomizationPreservation {
	preserved: Customization[];
	lost: Customization[];
	conflicts: CustomizationConflict[];
}

export interface Customization {
	path: string;
	type: CustomizationType;
	content: any;
	description?: string;
}

export interface CustomizationConflict {
	path: string;
	type: CustomizationType;
	oldContent: any;
	newContent: any;
	conflictType: ConflictType;
	resolution?: ConflictResolution;
}

export interface DependencyUpgrade {
	name: string;
	fromVersion: string;
	toVersion: string;
	type: UpgradeType;
	status: UpgradeStatus;
	optional?: boolean;
}

export enum UpgradeType {
	PATCH = "patch",
	MINOR = "minor",
	MAJOR = "major",
	PRERELEASE = "prerelease",
	SECURITY = "security",
	PERFORMANCE = "performance",
	FEATURE = "feature",
	BUGFIX = "bugfix",
}

export enum UpgradeStatus {
	PENDING = "pending",
	SCHEDULED = "scheduled",
	APPLYING = "applying",
	APPLIED = "applied",
	FAILED = "failed",
	ROLLED_BACK = "rolled-back",
	CANCELLED = "cancelled",
}

export enum UpgradePriority {
	LOW = "low",
	MEDIUM = "medium",
	HIGH = "high",
	CRITICAL = "critical",
}

export enum ChangeType {
	FILE_ADDED = "file-added",
	FILE_MODIFIED = "file-modified",
	FILE_REMOVED = "file-removed",
	CONFIG_CHANGED = "config-changed",
	STYLE_CHANGED = "style-changed",
	API_CHANGED = "api-changed",
	BREAKING_CHANGE = "breaking-change",
}

export enum ChangeImpact {
	LOW = "low",
	MEDIUM = "medium",
	HIGH = "high",
	CRITICAL = "critical",
}

export enum CustomizationType {
	STYLE = "style",
	CONFIG = "config",
	TEMPLATE = "template",
	SCRIPT = "script",
	TEST = "test",
	ASSET = "asset",
}

export enum ConflictType {
	OVERWRITE = "overwrite",
	MERGE = "merge",
	CONFLICT = "conflict",
	SKIP = "skip",
}

export enum ConflictResolution {
	KEEP_OLD = "keep-old",
	KEEP_NEW = "keep-new",
	MERGE = "merge",
	MANUAL = "manual",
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
const UpgradeMetadataSchema = z.object({
	reason: z.string().optional(),
	priority: z.nativeEnum(UpgradePriority),
	author: z.string().optional(),
	commitHash: z.string().optional(),
	branch: z.string().optional(),
	tags: z.array(z.string()).optional(),
	rollbackReason: z.string().optional(),
	error: z.string().optional(),
	warnings: z.array(z.string()).optional(),
	custom: z.record(z.any()).optional(),
});

const UpgradeChangeSchema = z.object({
	type: z.nativeEnum(ChangeType),
	path: z.string().min(1, "Path is required"),
	oldValue: z.any().optional(),
	newValue: z.any().optional(),
	description: z.string().optional(),
	impact: z.nativeEnum(ChangeImpact).optional(),
	conflicts: z.array(z.string()).optional(),
});

const UpgradeValidationSchema = z.object({
	isValid: z.boolean(),
	errors: z.array(z.string()),
	warnings: z.array(z.string()),
	suggestions: z.array(z.string()),
	compatibilityScore: z.number().min(0).max(100).optional(),
	breakingChanges: z.array(z.string()),
	conflicts: z.array(z.string()),
	performanceImpact: z.nativeEnum(PerformanceImpact).optional(),
	securityImpact: z.nativeEnum(SecurityImpact).optional(),
});

const CustomizationSchema = z.object({
	path: z.string().min(1, "Path is required"),
	type: z.nativeEnum(CustomizationType),
	content: z.any(),
	description: z.string().optional(),
});

const CustomizationConflictSchema = z.object({
	path: z.string().min(1, "Path is required"),
	type: z.nativeEnum(CustomizationType),
	oldContent: z.any(),
	newContent: z.any(),
	conflictType: z.nativeEnum(ConflictType),
	resolution: z.nativeEnum(ConflictResolution).optional(),
});

const CustomizationPreservationSchema = z.object({
	preserved: z.array(CustomizationSchema),
	lost: z.array(CustomizationSchema),
	conflicts: z.array(CustomizationConflictSchema),
});

const DependencyUpgradeSchema = z.object({
	name: z.string().min(1, "Dependency name is required"),
	fromVersion: z.string().min(1, "From version is required"),
	toVersion: z.string().min(1, "To version is required"),
	type: z.nativeEnum(UpgradeType),
	status: z.nativeEnum(UpgradeStatus),
	optional: z.boolean().optional(),
});

const ComponentUpgradeSchema = z.object({
	id: z.string().uuid().optional(),
	componentId: z.string().min(1, "Component ID is required"),
	componentName: z.string().min(1, "Component name is required"),
	fromVersion: z.string().min(1, "From version is required"),
	toVersion: z.string().min(1, "To version is required"),
	type: z.nativeEnum(UpgradeType),
	status: z.nativeEnum(UpgradeStatus),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional(),
	scheduledAt: z.date().optional(),
	appliedAt: z.date().optional(),
	rollbackAt: z.date().optional(),
	metadata: UpgradeMetadataSchema,
	changes: z.array(UpgradeChangeSchema).optional(),
	validation: UpgradeValidationSchema,
	customizations: CustomizationPreservationSchema,
	dependencies: z.array(DependencyUpgradeSchema).optional(),
});

const ComponentUpgradeUpdateSchema = z.object({
	toVersion: z.string().min(1, "To version is required").optional(),
	type: z.nativeEnum(UpgradeType).optional(),
	status: z.nativeEnum(UpgradeStatus).optional(),
	scheduledAt: z.union([z.string(), z.date()]).optional(),
	appliedAt: z.union([z.string(), z.date()]).optional(),
	rollbackAt: z.union([z.string(), z.date()]).optional(),
	metadata: UpgradeMetadataSchema.partial().optional(),
	validation: UpgradeValidationSchema.partial().optional(),
	customizations: CustomizationPreservationSchema.partial().optional(),
});

// Error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}
