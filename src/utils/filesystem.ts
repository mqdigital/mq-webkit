import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, copyFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname, basename, extname, resolve } from 'node:path'
import { homedir } from 'node:os'

export interface FileSystemStats {
	size: number
	createdAt: Date
	modifiedAt: Date
	isDirectory: boolean
	isFile: boolean
}

export interface DirectoryContents {
	files: string[]
	directories: string[]
	total: number
}

export interface CopyOptions {
	overwrite?: boolean
	recursive?: boolean
	filter?: (filePath: string) => boolean
}

export interface ReadFileOptions {
	encoding?: BufferEncoding
	flag?: string
}

/**
 * Check if a file or directory exists
 */
export function exists(path: string): boolean {
	return existsSync(path)
}

/**
 * Create a directory recursively
 */
export function createDirectory(dirPath: string, recursive: boolean = true): void {
	mkdirSync(dirPath, { recursive })
}

/**
 * Ensure a directory exists, creating it if necessary
 */
export function ensureDirectory(dirPath: string): void {
	if (!existsSync(dirPath)) {
		createDirectory(dirPath)
	}
}

/**
 * Read a file's contents
 */
export function readFile(filePath: string, options: ReadFileOptions = { encoding: 'utf-8' }): string {
	if (!existsSync(filePath)) {
		throw new Error(`File not found: ${filePath}`)
	}
	return readFileSync(filePath, options.encoding as BufferEncoding)
}

/**
 * Write content to a file
 */
export function writeFile(filePath: string, content: string, ensureDir: boolean = true): void {
	if (ensureDir) {
		ensureDirectory(dirname(filePath))
	}
	writeFileSync(filePath, content, 'utf-8')
}

/**
 * Delete a file or directory
 */
export function deletePath(path: string, recursive: boolean = false): void {
	if (!existsSync(path)) {
		return
	}
	rmSync(path, { recursive, force: true })
}

/**
 * Copy a file or directory
 */
export function copy(source: string, destination: string, options: CopyOptions = {}): void {
	const {
		overwrite = true,
		recursive = true,
		filter = () => true
	} = options

	if (!existsSync(source)) {
		throw new Error(`Source not found: ${source}`)
	}

	// Ensure destination directory exists
	ensureDirectory(dirname(destination))

	if (statSync(source).isDirectory()) {
		if (!recursive) {
			throw new Error('Cannot copy directory without recursive option')
		}

		// Copy directory contents
		const contents = readdirSync(source)
		for (const item of contents) {
			const sourcePath = join(source, item)
			const destPath = join(destination, item)

			if (filter(sourcePath)) {
				copy(sourcePath, destPath, { ...options, recursive: true })
			}
		}
	} else {
		// Copy file
		if (!existsSync(destination) || overwrite) {
			copyFileSync(source, destination)
		}
	}
}

/**
 * Get file or directory statistics
 */
export function getStats(path: string): FileSystemStats {
	if (!existsSync(path)) {
		throw new Error(`Path not found: ${path}`)
	}

	const stats = statSync(path)
	return {
		size: stats.size,
		createdAt: stats.birthtime,
		modifiedAt: stats.mtime,
		isDirectory: stats.isDirectory(),
		isFile: stats.isFile()
	}
}

/**
 * List directory contents
 */
export function listDirectory(dirPath: string): DirectoryContents {
	if (!existsSync(dirPath) || !statSync(dirPath).isDirectory()) {
		throw new Error(`Directory not found: ${dirPath}`)
	}

	const items = readdirSync(dirPath)
	const files: string[] = []
	const directories: string[] = []

	for (const item of items) {
		const fullPath = join(dirPath, item)
		const stats = statSync(fullPath)

		if (stats.isDirectory()) {
			directories.push(item)
		} else {
			files.push(item)
		}
	}

	return {
		files,
		directories,
		total: items.length
	}
}

/**
 * Get file extension
 */
export function getExtension(filePath: string): string {
	return extname(filePath)
}

/**
 * Get file name without extension
 */
export function getBaseName(filePath: string): string {
	return basename(filePath, extname(filePath))
}

/**
 * Join path segments
 */
export function joinPath(...segments: string[]): string {
	return join(...segments)
}

/**
 * Resolve a path to an absolute path
 */
export function resolvePath(...segments: string[]): string {
	return resolve(...segments)
}

/**
 * Get user home directory
 */
export function getHomeDirectory(): string {
	return homedir()
}

/**
 * Find files matching a pattern in a directory
 */
export function findFiles(dirPath: string, pattern: RegExp): string[] {
	const results: string[] = []

	if (!existsSync(dirPath)) {
		return results
	}

	const search = (currentPath: string) => {
		const items = readdirSync(currentPath)

		for (const item of items) {
			const fullPath = join(currentPath, item)
			const stats = statSync(fullPath)

			if (stats.isDirectory()) {
				search(fullPath)
			} else if (pattern.test(fullPath)) {
				results.push(fullPath)
			}
		}
	}

	search(dirPath)
	return results
}

/**
 * Move a file or directory
 */
export function move(source: string, destination: string): void {
	if (!existsSync(source)) {
		throw new Error(`Source not found: ${source}`)
	}

	ensureDirectory(dirname(destination))
	copyFileSync(source, destination)
	deletePath(source)
}

/**
 * Read JSON file
 */
export function readJsonFile<T>(filePath: string): T {
	const content = readFile(filePath)
	try {
		return JSON.parse(content)
	} catch (error) {
		throw new Error(`Invalid JSON in file ${filePath}: ${error}`)
	}
}

/**
 * Write JSON file
 */
export function writeJsonFile<T>(filePath: string, data: T, pretty: boolean = true): void {
	const content = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)
	writeFile(filePath, content)
}

/**
 * Get directory size
 */
export function getDirectorySize(dirPath: string): number {
	let totalSize = 0

	if (!existsSync(dirPath)) {
		return 0
	}

	const calculateSize = (currentPath: string) => {
		const items = readdirSync(currentPath)

		for (const item of items) {
			const fullPath = join(currentPath, item)
			const stats = statSync(fullPath)

			if (stats.isDirectory()) {
				calculateSize(fullPath)
			} else {
				totalSize += stats.size
			}
		}
	}

	calculateSize(dirPath)
	return totalSize
}

/**
 * Clean up temporary files
 */
export function cleanupTempFiles(patterns: string[], basePath: string = process.cwd()): void {
	for (const pattern of patterns) {
		const regex = new RegExp(pattern.replace(/\*/g, '.*'))
		const files = findFiles(basePath, regex)

		for (const file of files) {
			try {
				deletePath(file)
			} catch (error) {
				console.warn(`Failed to delete temporary file ${file}:`, error)
			}
		}
	}
}