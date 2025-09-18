import { randomUUID } from 'node:crypto';
import { z } from 'zod';

/**
 * ProjectDependency represents a dependency in a WebKit project.
 * This includes both direct and transitive dependencies with their metadata.
 */
export class ProjectDependency {

	public readonly id: string;
	public name: string;
	public version: string;
	public type: DependencyType;
	public scope: DependencyScope;
	public readonly createdAt: Date;
	public updatedAt: Date;
	public metadata: DependencyMetadata;
	public updates: DependencyUpdate[];
	public vulnerabilities: DependencyVulnerability[];
	public config: DependencyConfig;

	/**
	 * Create a new ProjectDependency
	 * @param data Project dependency data
	 * @throws ValidationError if data is invalid
	 */
	constructor(data: ProjectDependencyData) {
		const validatedData = ProjectDependencySchema.parse(data);

		this.id = validatedData.id || randomUUID();
		this.name = validatedData.name;
		this.version = validatedData.version;
		this.type = validatedData.type;
		this.scope = validatedData.scope;
		this.createdAt = validatedData.createdAt ? new Date(validatedData.createdAt) : new Date();
		this.updatedAt = validatedData.updatedAt ? new Date(validatedData.updatedAt) : new Date();
		this.metadata = validatedData.metadata;
		this.updates = validatedData.updates || [];
		this.vulnerabilities = validatedData.vulnerabilities || [];
		this.config = validatedData.config;
	}

	/**
	 * Update project dependency
	 * @param updates Fields to update
	 * @returns Updated project dependency
	 */
	update(updates: Partial<ProjectDependencyUpdateData>): ProjectDependency {
		const validatedUpdates = ProjectDependencyUpdateSchema.parse(updates);

		if (validatedUpdates.version) this.version = validatedUpdates.version;
		if (validatedUpdates.type) this.type = validatedUpdates.type;
		if (validatedUpdates.scope) this.scope = validatedUpdates.scope;
		if (validatedUpdates.metadata) this.metadata = { ...this.metadata, ...validatedUpdates.metadata };
		if (validatedUpdates.config) this.config = { ...this.config, ...validatedUpdates.config };

		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Update dependency version
	 * @param version New version
	 * @param reason Update reason
	 * @returns Updated project dependency
	 */
	updateVersion(version: string, reason?: string): ProjectDependency {
		const update: DependencyUpdate = {
			id: randomUUID(),
			fromVersion: this.version,
			toVersion: version,
			type: UpdateType.MANUAL,
			status: UpdateStatus.PENDING,
			timestamp: new Date(),
			reason,
		};

		this.version = version;
		this.updates.push(update);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a vulnerability to the dependency
	 * @param vulnerability Vulnerability to add
	 * @returns Updated project dependency
	 */
	addVulnerability(vulnerability: DependencyVulnerability): ProjectDependency {
		const exists = this.vulnerabilities.some(v => v.cveId === vulnerability.cveId);
		if (exists) {
			throw new Error(`Vulnerability ${vulnerability.cveId} already exists for dependency`);
		}

		this.vulnerabilities.push(vulnerability);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Remove a vulnerability from the dependency
	 * @param cveId CVE ID to remove
	 * @returns Updated project dependency
	 */
	removeVulnerability(cveId: string): ProjectDependency {
		this.vulnerabilities = this.vulnerabilities.filter(v => v.cveId !== cveId);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Check if dependency has vulnerabilities
	 * @returns True if dependency has vulnerabilities
	 */
	hasVulnerabilities(): boolean {
		return this.vulnerabilities.length > 0;
	}

	/**
	 * Get critical vulnerabilities
	 * @returns List of critical vulnerabilities
	 */
	getCriticalVulnerabilities(): DependencyVulnerability[] {
		return this.vulnerabilities.filter(v => v.severity === VulnerabilitySeverity.CRITICAL);
	}

	/**
	 * Get pending updates
	 * @returns List of pending updates
	 */
	getPendingUpdates(): DependencyUpdate[] {
		return this.updates.filter(u => u.status === UpdateStatus.PENDING);
	}

	/**
	 * Get available updates from registry
	 * @returns List of available updates
	 */
	getAvailableUpdates(): DependencyUpdate[] {
		return this.updates.filter(u => u.status === UpdateStatus.AVAILABLE);
	}

	/**
	 * Get dependency statistics
	 * @returns Dependency statistics
	 */
	getStats(): ProjectDependencyStats {
		return {
			vulnerabilityCount: this.vulnerabilities.length,
			criticalVulnerabilityCount: this.getCriticalVulnerabilities().length,
			pendingUpdateCount: this.getPendingUpdates().length,
			availableUpdateCount: this.getAvailableUpdates().length,
			daysSinceCreation: Math.floor((Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
			lastUpdated: this.updatedAt,
			hasSecurityIssues: this.hasVulnerabilities(),
			isOutdated: this.getAvailableUpdates().length > 0,
		};
	}

	/**
	 * Convert project dependency to JSON
	 * @returns JSON representation
	 */
	toJSON(): ProjectDependencyJSON {
		return {
			id: this.id,
			name: this.name,
			version: this.version,
			type: this.type,
			scope: this.scope,
			createdAt: this.createdAt.toISOString(),
			updatedAt: this.updatedAt.toISOString(),
			metadata: this.metadata,
			updates: this.updates,
			vulnerabilities: this.vulnerabilities,
			config: this.config,
		};
	}

	/**
	 * Create project dependency from JSON
	 * @param json JSON representation
	 * @returns ProjectDependency instance
	 */
	static fromJSON(json: ProjectDependencyJSON): ProjectDependency {
		return new ProjectDependency({
			...json,
			createdAt: new Date(json.createdAt),
			updatedAt: new Date(json.updatedAt),
		});
	}
}

/**
 * ProjectDependencyRef represents a lightweight reference to a project dependency
 */
export class ProjectDependencyRef {
	public readonly id: string;
	public name: string;
	public version: string;
	public type: DependencyType;
	public scope: DependencyScope;

	constructor(data: ProjectDependencyRefData) {
		const validatedData = ProjectDependencyRefSchema.parse(data);

		this.id = validatedData.id;
		this.name = validatedData.name;
		this.version = validatedData.version;
		this.type = validatedData.type;
		this.scope = validatedData.scope;
	}

	/**
	 * Convert project dependency reference to JSON
	 * @returns JSON representation
	 */
	toJSON(): ProjectDependencyRefJSON {
		return {
			id: this.id,
			name: this.name,
			version: this.version,
			type: this.type,
			scope: this.scope,
		};
	}

	/**
	 * Create project dependency reference from JSON
	 * @param json JSON representation
	 * @returns ProjectDependencyRef instance
	 */
	static fromJSON(json: ProjectDependencyRefJSON): ProjectDependencyRef {
		return new ProjectDependencyRef(json);
	}
}

// Type definitions
export interface ProjectDependencyData {
	id?: string;
	name: string;
	version: string;
	type: DependencyType;
	scope: DependencyScope;
	createdAt?: string | Date;
	updatedAt?: string | Date;
	metadata: DependencyMetadata;
	updates?: DependencyUpdate[];
	vulnerabilities?: DependencyVulnerability[];
	config: DependencyConfig;
}

export interface ProjectDependencyUpdateData {
	version?: string;
	type?: DependencyType;
	scope?: DependencyScope;
	metadata?: Partial<DependencyMetadata>;
	config?: Partial<DependencyConfig>;
}

export interface ProjectDependencyJSON {
	id: string;
	name: string;
	version: string;
	type: DependencyType;
	scope: DependencyScope;
	createdAt: string;
	updatedAt: string;
	metadata: DependencyMetadata;
	updates: DependencyUpdate[];
	vulnerabilities: DependencyVulnerability[];
	config: DependencyConfig;
}

export interface ProjectDependencyStats {
	vulnerabilityCount: number;
	criticalVulnerabilityCount: number;
	pendingUpdateCount: number;
	availableUpdateCount: number;
	daysSinceCreation: number;
	lastUpdated: Date;
	hasSecurityIssues: boolean;
	isOutdated: boolean;
}

export interface ProjectDependencyRefData {
	id: string;
	name: string;
	version: string;
	type: DependencyType;
	scope: DependencyScope;
}

export interface ProjectDependencyRefJSON {
	id: string;
	name: string;
	version: string;
	type: DependencyType;
	scope: DependencyScope;
}

export interface DependencyMetadata {
	author?: string;
	description?: string;
	homepage?: string;
	repository?: string;
	license?: string;
	keywords?: string[];
	engines?: {
		node?: string;
		npm?: string;
		bun?: string;
	};
	peerDependencies?: Record<string, string>;
	optionalDependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
	bundledDependencies?: string[];
	resolved?: string;
	integrity?: string;
}

export interface DependencyUpdate {
	id: string;
	fromVersion: string;
	toVersion: string;
	type: UpdateType;
	status: UpdateStatus;
	timestamp: Date;
	reason?: string;
	appliedAt?: Date;
	appliedBy?: string;
	error?: string;
}

export interface DependencyVulnerability {
	cveId: string;
	title: string;
	description: string;
	severity: VulnerabilitySeverity;
	published: Date;
	modified: Date;
	affectedVersions: string[];
	patchedVersions: string[];
	packageManager?: string;
	references?: string[];
	cvssScore?: number;
	cvssVector?: string;
	remediation?: string;
}

export interface DependencyConfig {
	enabled: boolean;
	optional?: boolean;
	bundled?: boolean;
	dev?: boolean;
	peer?: boolean;
	overrides?: Record<string, string>;
	resolutions?: Record<string, string>;
	allowlist?: string[];
	blocklist?: string[];
}

export enum DependencyType {
	RUNTIME = 'runtime',
	DEV = 'dev',
	PEER = 'peer',
	OPTIONAL = 'optional',
	BUNDLED = 'bundled',
}

export enum DependencyScope {
	PRODUCTION = 'production',
	DEVELOPMENT = 'development',
	OPTIONAL = 'optional',
	PEER = 'peer',
	TEST = 'test',
}

export enum UpdateType {
	PATCH = 'patch',
	MINOR = 'minor',
	MAJOR = 'major',
	PRERELEASE = 'prerelease',
	MANUAL = 'manual',
	AUTOMATIC = 'automatic',
}

export enum UpdateStatus {
	PENDING = 'pending',
	IN_PROGRESS = 'in-progress',
	COMPLETED = 'completed',
	FAILED = 'failed',
	AVAILABLE = 'available',
	IGNORED = 'ignored',
}

export enum VulnerabilitySeverity {
	LOW = 'low',
	MODERATE = 'moderate',
	HIGH = 'high',
	CRITICAL = 'critical',
}

// Zod schemas
const DependencyMetadataSchema = z.object({
	author: z.string().optional(),
	description: z.string().optional(),
	homepage: z.string().url().optional(),
	repository: z.string().url().optional(),
	license: z.string().optional(),
	keywords: z.array(z.string()).optional(),
	engines: z.object({
		node: z.string().optional(),
		npm: z.string().optional(),
		bun: z.string().optional(),
	}).optional(),
	peerDependencies: z.record(z.string()).optional(),
	optionalDependencies: z.record(z.string()).optional(),
	devDependencies: z.record(z.string()).optional(),
	bundledDependencies: z.array(z.string()).optional(),
	resolved: z.string().optional(),
	integrity: z.string().optional(),
});

const DependencyUpdateSchema = z.object({
	id: z.string().uuid(),
	fromVersion: z.string().min(1, 'From version is required'),
	toVersion: z.string().min(1, 'To version is required'),
	type: z.nativeEnum(UpdateType),
	status: z.nativeEnum(UpdateStatus),
	timestamp: z.date(),
	reason: z.string().optional(),
	appliedAt: z.date().optional(),
	appliedBy: z.string().optional(),
	error: z.string().optional(),
});

const DependencyVulnerabilitySchema = z.object({
	cveId: z.string().min(1, 'CVE ID is required'),
	title: z.string().min(1, 'Title is required'),
	description: z.string().min(1, 'Description is required'),
	severity: z.nativeEnum(VulnerabilitySeverity),
	published: z.date(),
	modified: z.date(),
	affectedVersions: z.array(z.string()),
	patchedVersions: z.array(z.string()),
	packageManager: z.string().optional(),
	references: z.array(z.string()).optional(),
	cvssScore: z.number().min(0).max(10).optional(),
	cvssVector: z.string().optional(),
	remediation: z.string().optional(),
});

const DependencyConfigSchema = z.object({
	enabled: z.boolean(),
	optional: z.boolean().optional(),
	bundled: z.boolean().optional(),
	dev: z.boolean().optional(),
	peer: z.boolean().optional(),
	overrides: z.record(z.string()).optional(),
	resolutions: z.record(z.string()).optional(),
	allowlist: z.array(z.string()).optional(),
	blocklist: z.array(z.string()).optional(),
});

const ProjectDependencySchema = z.object({
	id: z.string().uuid().optional(),
	name: z.string()
		.min(1, 'Dependency name is required')
		.regex(/^@[a-zA-Z0-9-]+\/[a-zA-Z0-9-]+|[a-zA-Z0-9-]+$/, 'Invalid dependency name format'),
	version: z.string().min(1, 'Version is required'),
	type: z.nativeEnum(DependencyType),
	scope: z.nativeEnum(DependencyScope),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional(),
	metadata: DependencyMetadataSchema,
	updates: z.array(DependencyUpdateSchema).optional(),
	vulnerabilities: z.array(DependencyVulnerabilitySchema).optional(),
	config: DependencyConfigSchema,
});

const ProjectDependencyUpdateSchema = z.object({
	version: z.string().min(1, 'Version is required').optional(),
	type: z.nativeEnum(DependencyType).optional(),
	scope: z.nativeEnum(DependencyScope).optional(),
	metadata: DependencyMetadataSchema.partial().optional(),
	config: DependencyConfigSchema.partial().optional(),
});

const ProjectDependencyRefSchema = z.object({
	id: z.string().uuid(),
	name: z.string()
		.min(1, 'Dependency name is required')
		.regex(/^@[a-zA-Z0-9-]+\/[a-zA-Z0-9-]+|[a-zA-Z0-9-]+$/, 'Invalid dependency name format'),
	version: z.string().min(1, 'Version is required'),
	type: z.nativeEnum(DependencyType),
	scope: z.nativeEnum(DependencyScope),
});

// Error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'ValidationError';
	}
}

/**
 * SecurityVulnerability represents a security vulnerability found in a dependency
 */
export class SecurityVulnerability {
	public readonly id: string;
	public packageName: string;
	public vulnerableVersions: string;
	public patchedVersions: string;
	public severity: 'low' | 'moderate' | 'high' | 'critical';
	public title: string;
	public description?: string;
	public url?: string;
	public createdAt: string;

	constructor(data: SecurityVulnerabilityData) {
		const validatedData = SecurityVulnerabilitySchema.parse(data);
		this.id = validatedData.id || randomUUID();
		this.packageName = validatedData.packageName;
		this.vulnerableVersions = validatedData.vulnerableVersions;
		this.patchedVersions = validatedData.patchedVersions;
		this.severity = validatedData.severity;
		this.title = validatedData.title;
		this.description = validatedData.description;
		this.url = validatedData.url;
		this.createdAt = validatedData.createdAt || new Date().toISOString();
	}
}

// Zod schema for SecurityVulnerability
const SecurityVulnerabilitySchema = z.object({
	id: z.string().uuid().optional(),
	packageName: z.string().min(1, 'Package name is required'),
	vulnerableVersions: z.string().min(1, 'Vulnerable versions are required'),
	patchedVersions: z.string().min(1, 'Patched versions are required'),
	severity: z.enum(['low', 'moderate', 'high', 'critical']),
	title: z.string().min(1, 'Title is required'),
	description: z.string().optional(),
	url: z.string().url().optional(),
	createdAt: z.string().datetime().optional(),
});

// Type definitions
type SecurityVulnerabilityData = z.infer<typeof SecurityVulnerabilitySchema>;