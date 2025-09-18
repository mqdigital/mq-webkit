import { describe, expect, it } from 'vitest';
import { ProjectConfig } from '../../src/models/project-config.js';
import { Template } from '../../src/models/template.js';
import { Component } from '../../src/models/component.js';
import { PackageManagerConfig } from '../../src/models/package-manager-config.js';

describe('Data Models', () => {
	describe('ProjectConfig', () => {
		it('should validate required fields', () => {
			expect(() => {
				new ProjectConfig({} as any);
			}).toThrow();
		});

		it('should require build configuration', () => {
			expect(() => {
				new ProjectConfig({
					name: 'test-project',
					version: '1.0.0'
				} as any);
			}).toThrow();
		});
	});

	describe('Template', () => {
		it('should validate required fields', () => {
			expect(() => {
				new Template({} as any);
			}).toThrow();
		});

		it('should require valid template type', () => {
			expect(() => {
				new Template({
					name: 'test-template',
					type: 'invalid-type'
				} as any);
			}).toThrow();
		});
	});

	describe('Component', () => {
		it('should validate required fields', () => {
			expect(() => {
				new Component({} as any);
			}).toThrow();
		});

		it('should require component name and version', () => {
			expect(() => {
				new Component({
					name: 'test-component'
				} as any);
			}).toThrow();
		});
	});

	describe('PackageManagerConfig', () => {
		it('should validate required fields', () => {
			expect(() => {
				new PackageManagerConfig({} as any);
			}).toThrow();
		});

		it('should require valid package manager type', () => {
			expect(() => {
				new PackageManagerConfig({
					name: 'invalid-package-manager'
				} as any);
			}).toThrow();
		});
	});
});