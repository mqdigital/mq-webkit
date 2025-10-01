#!/usr/bin/env python3
"""
Contract test for WebKit CLI init command
Validates that the CLI init command behaves according to specification
"""

import subprocess
import json
import os
import tempfile
import shutil
from pathlib import Path
import pytest
import uuid


class TestCLIInitContract:
    """Contract tests for webkit init command"""

    def setup_method(self):
        """Set up test environment"""
        self.test_dir = tempfile.mkdtemp()
        self.test_project_name = f"test-cli-init-{uuid.uuid4().hex[:8]}"
        self.project_path = os.path.join(self.test_dir, self.test_project_name)

    def teardown_method(self):
        """Clean up test environment"""
        if os.path.exists(self.test_dir):
            shutil.rmtree(self.test_dir)

    def test_cli_init_help_contract(self):
        """Test that CLI init help shows expected options"""
        result = subprocess.run(
            ["webkit", "init", "--help"],
            capture_output=True,
            text=True,
            timeout=30
        )

        # Contract: Help should be available and show expected options
        assert result.returncode == 0, f"Help command failed: {result.stderr}"

        expected_options = [
            "--template",
            "--package-manager",
            "--non-interactive",
            "--help"
        ]

        output = result.stdout + result.stderr
        for option in expected_options:
            assert option in output, f"Expected option '{option}' not found in help output"

    def test_cli_init_base_template_contract(self):
        """Test that CLI init creates base template project successfully"""
        result = subprocess.run(
            ["webkit", "init", self.test_project_name, "--template", "base"],
            cwd=self.test_dir,
            capture_output=True,
            text=True,
            timeout=120
        )

        # Contract: Should create project without errors
        assert result.returncode == 0, f"Init command failed: {result.stderr}"

        # Contract: Project directory should exist
        assert os.path.exists(self.project_path), "Project directory was not created"

        # Contract: Key files should exist
        expected_files = [
            "package.json",
            "svelte.config.js",
            "tailwind.config.js",
            "src/routes/+page.svelte"
        ]

        for file_path in expected_files:
            full_path = os.path.join(self.project_path, file_path)
            assert os.path.exists(full_path), f"Expected file '{file_path}' not found"

        # Contract: Success message should indicate project is ready
        assert "successfully" in result.stdout.lower(), "No success message found"

    def test_cli_init_invalid_template_contract(self):
        """Test that CLI init handles invalid template names properly"""
        result = subprocess.run(
            ["webkit", "init", "invalid-test", "--template", "nonexistent"],
            cwd=self.test_dir,
            capture_output=True,
            text=True,
            timeout=30
        )

        # Contract: Should fail with invalid template
        assert result.returncode != 0, "Init should fail with invalid template"

        # Contract: Should show helpful error message
        assert "template" in result.stderr.lower(), "Should mention template in error"
        assert "not found" in result.stderr.lower(), "Should indicate template not found"

    def test_cli_init_cms_template_contract(self):
        """Test that CLI init creates CMS template project successfully"""
        result = subprocess.run(
            ["webkit", "init", f"{self.test_project_name}-cms", "--template", "cms"],
            cwd=self.test_dir,
            capture_output=True,
            text=True,
            timeout=120
        )

        # Contract: Should create CMS project without errors
        assert result.returncode == 0, f"CMS init command failed: {result.stderr}"

        # Contract: Project directory should exist
        cms_project_path = os.path.join(self.test_dir, f"{self.test_project_name}-cms")
        assert os.path.exists(cms_project_path), "CMS project directory was not created"

        # Contract: CMS-specific files should exist
        cms_files = [
            "package.json",
            "payload.config.ts",
            "src/routes/+page.svelte"
        ]

        for file_path in cms_files:
            full_path = os.path.join(cms_project_path, file_path)
            assert os.path.exists(full_path), f"CMS file '{file_path}' not found"

    def test_cli_init_modern_template_contract(self):
        """Test that CLI init creates modern template project successfully"""
        result = subprocess.run(
            ["webkit", "init", f"{self.test_project_name}-modern", "--template", "modern"],
            cwd=self.test_dir,
            capture_output=True,
            text=True,
            timeout=120
        )

        # Contract: Should create modern project without errors
        assert result.returncode == 0, f"Modern init command failed: {result.stderr}"

        # Contract: Project directory should exist
        modern_project_path = os.path.join(self.test_dir, f"{self.test_project_name}-modern")
        assert os.path.exists(modern_project_path), "Modern project directory was not created"

        # Contract: Modern project should have expected structure
        modern_files = [
            "package.json",
            "src/routes/+page.svelte"
        ]

        for file_path in modern_files:
            full_path = os.path.join(modern_project_path, file_path)
            assert os.path.exists(full_path), f"Modern file '{file_path}' not found"

    def test_cli_init_dependency_validation_contract(self):
        """Test that CLI init properly validates dependencies"""
        result = subprocess.run(
            ["webkit", "init", self.test_project_name, "--template", "base"],
            cwd=self.test_dir,
            capture_output=True,
            text=True,
            timeout=120
        )

        # Contract: Should not have dependency validation errors
        assert result.returncode == 0, f"Dependency validation failed: {result.stderr}"

        # Contract: Should not show "incompatible dependency" errors
        assert "incompatible dependency" not in result.stderr.lower(), "Found incompatible dependency errors"
        assert "incompatible dependency" not in result.stdout.lower(), "Found incompatible dependency warnings"

    def test_cli_init_package_manager_options_contract(self):
        """Test that CLI init accepts different package managers"""
        for package_manager in ["npm", "bun", "yarn"]:
            project_name = f"{self.test_project_name}-{package_manager}"
            result = subprocess.run(
                ["webkit", "init", project_name, "--template", "base", "--package-manager", package_manager],
                cwd=self.test_dir,
                capture_output=True,
                text=True,
                timeout=120
            )

            # Contract: Should work with each package manager
            assert result.returncode == 0, f"Failed with {package_manager}: {result.stderr}"

            # Contract: Should create appropriate lock file
            project_path = os.path.join(self.test_dir, project_name)
            lock_files = {
                "npm": "package-lock.json",
                "bun": "bun.lockb",
                "yarn": "yarn.lock"
            }

            expected_lock = os.path.join(project_path, lock_files[package_manager])
            assert os.path.exists(expected_lock), f"Lock file for {package_manager} not found"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])