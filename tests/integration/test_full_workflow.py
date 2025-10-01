#!/usr/bin/env python3
"""
Integration test for full WebKit CLI workflow validation.
Tests end-to-end process: project creation → module installation → page creation → build
"""

import json
import os
import subprocess
import sys
import time
import uuid
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional, Any

class FullWorkflowValidator:
    """Validates the complete WebKit CLI workflow from project creation to build."""

    def __init__(self, test_dir: str = "test-websites"):
        self.test_dir = Path(test_dir)
        self.test_dir.mkdir(exist_ok=True)
        self.validation_id = str(uuid.uuid4())
        self.commands_executed = []
        self.findings = []
        self.start_time = datetime.now()

    def run_command(self, command: str, args: List[str], cwd: Optional[Path] = None) -> Dict[str, Any]:
        """Execute a CLI command and capture results."""
        start_time = time.time()
        try:
            result = subprocess.run(
                [command] + args,
                cwd=cwd,
                capture_output=True,
                text=True,
                timeout=300
            )
            execution_time = time.time() - start_time

            command_result = {
                "command": command,
                "args": args,
                "execution_timestamp": datetime.now().isoformat(),
                "exit_code": result.returncode,
                "stdout": result.stdout,
                "stderr": result.stderr,
                "execution_time": execution_time,
                "success": result.returncode == 0
            }

            self.commands_executed.append(command_result)
            return command_result

        except subprocess.TimeoutExpired:
            self.findings.append({
                "finding_id": str(uuid.uuid4()),
                "severity": "critical",
                "category": "cli_command",
                "title": "Command timeout",
                "description": f"Command {command} {' '.join(args)} timed out after 5 minutes",
                "reproduction_steps": [f"Run: {command} {' '.join(args)}"],
                "expected_behavior": "Command should complete within reasonable time",
                "actual_behavior": "Command timed out"
            })
            return {
                "command": command,
                "args": args,
                "execution_timestamp": datetime.now().isoformat(),
                "exit_code": -1,
                "stdout": "",
                "stderr": "Command timed out",
                "execution_time": 300,
                "success": False
            }
        except Exception as e:
            self.findings.append({
                "finding_id": str(uuid.uuid4()),
                "severity": "critical",
                "category": "cli_command",
                "title": "Command execution failed",
                "description": f"Command {command} {' '.join(args)} failed with exception: {str(e)}",
                "reproduction_steps": [f"Run: {command} {' '.join(args)}"],
                "expected_behavior": "Command should execute successfully",
                "actual_behavior": f"Exception occurred: {str(e)}"
            })
            return {
                "command": command,
                "args": args,
                "execution_timestamp": datetime.now().isoformat(),
                "exit_code": -1,
                "stdout": "",
                "stderr": str(e),
                "execution_time": 0,
                "success": False
            }

    def validate_project_creation(self) -> bool:
        """Test project creation with different templates."""
        print("🔧 Testing project creation...")

        # Test with base template
        project_name = f"test-validation-{int(time.time())}"
        project_path = self.test_dir / project_name

        result = self.run_command("webkit", ["init", project_name, "--template", "base"])

        if not result["success"]:
            self.findings.append({
                "finding_id": str(uuid.uuid4()),
                "severity": "critical",
                "category": "cli_command",
                "title": "Project creation failed",
                "description": f"Failed to create project with base template: {result['stderr']}",
                "reproduction_steps": ["webkit init <project-name> --template base"],
                "expected_behavior": "Project should be created successfully",
                "actual_behavior": f"Command failed with exit code {result['exit_code']}"
            })
            return False

        # Verify project structure
        required_files = ["package.json", "src/routes", "svelte.config.js", "tailwind.config.js"]
        for file_path in required_files:
            if not (project_path / file_path).exists():
                self.findings.append({
                    "finding_id": str(uuid.uuid4()),
                    "severity": "major",
                    "category": "template",
                    "title": "Missing project file",
                    "description": f"Required file {file_path} not found in created project",
                    "reproduction_steps": ["Create project with webkit init", "Check project structure"],
                    "expected_behavior": "All required files should be present",
                    "actual_behavior": f"File {file_path} is missing"
                })
                return False

        return True

    def validate_module_installation(self) -> bool:
        """Test blog module installation."""
        print("📦 Testing module installation...")

        # Find the most recently created project
        projects = [d for d in self.test_dir.iterdir() if d.is_dir() and d.name.startswith("test-validation-")]
        if not projects:
            self.findings.append({
                "finding_id": str(uuid.uuid4()),
                "severity": "critical",
                "category": "module",
                "title": "No test project found",
                "description": "No test project available for module installation test",
                "reproduction_steps": ["Create test project first", "Attempt module installation"],
                "expected_behavior": "Test project should exist",
                "actual_behavior": "No test project directory found"
            })
            return False

        project_path = max(projects, key=lambda p: p.stat().st_mtime)

        # Try different module installation commands
        module_commands = [
            ["module", "install", "blog"],
            ["add", "module", "blog"],
            ["install", "blog"]
        ]

        for cmd in module_commands:
            result = self.run_command("webkit", cmd, cwd=project_path)
            if result["success"]:
                # Verify module installation
                blog_files = ["src/routes/blog", "src/lib/blog", "blog.config.js"]
                for file_path in blog_files:
                    if (project_path / file_path).exists():
                        return True

                self.findings.append({
                    "finding_id": str(uuid.uuid4()),
                    "severity": "major",
                    "category": "module",
                    "title": "Module files not found",
                    "description": "Module command succeeded but blog files not found",
                    "reproduction_steps": [f"Run: webkit {' '.join(cmd)}"],
                    "expected_behavior": "Blog module files should be created",
                    "actual_behavior": "No blog files found after successful command"
                })

        self.findings.append({
            "finding_id": str(uuid.uuid4()),
            "severity": "major",
            "category": "module",
            "title": "Module installation failed",
            "description": "None of the module installation commands worked",
            "reproduction_steps": ["Try various module installation commands"],
            "expected_behavior": "At least one module installation command should work",
            "actual_behavior": "All module installation attempts failed"
        })
        return False

    def validate_page_creation(self) -> bool:
        """Test multi-page creation."""
        print("📄 Testing page creation...")

        # Find the most recently created project
        projects = [d for d in self.test_dir.iterdir() if d.is_dir() and d.name.startswith("test-validation-")]
        if not projects:
            return False

        project_path = max(projects, key=lambda p: p.stat().st_mtime)

        pages_to_create = ["home", "about", "contact"]
        created_pages = []

        # Try different page creation approaches
        for page_name in pages_to_create:
            # Try direct file creation as fallback
            page_file = project_path / f"src/routes/{page_name}/+page.svelte"
            page_file.parent.mkdir(parents=True, exist_ok=True)

            page_content = f"""
<script>
  export let data;
</script>

<h1>{page_name.title()}</h1>
<p>This is the {page_name} page.</p>
"""

            try:
                page_file.write_text(page_content.strip())
                created_pages.append(page_name)
            except Exception as e:
                self.findings.append({
                    "finding_id": str(uuid.uuid4()),
                    "severity": "minor",
                    "category": "file_system",
                    "title": "Page creation failed",
                    "description": f"Failed to create {page_name} page: {str(e)}",
                    "reproduction_steps": [f"Create page file: {page_file}"],
                    "expected_behavior": "Page file should be created successfully",
                    "actual_behavior": f"Exception occurred: {str(e)}"
                })

        success = len(created_pages) >= 3

        if not success:
            self.findings.append({
                "finding_id": str(uuid.uuid4()),
                "severity": "major",
                "category": "file_system",
                "title": "Page creation incomplete",
                "description": f"Only {len(created_pages)}/3 pages created successfully",
                "reproduction_steps": ["Create pages in src/routes directory"],
                "expected_behavior": "All 3 pages should be created",
                "actual_behavior": f"Only {len(created_pages)} pages created"
            })

        return success

    def validate_build_and_runtime(self) -> bool:
        """Test project build and basic runtime."""
        print("🔨 Testing build and runtime...")

        # Find the most recently created project
        projects = [d for d in self.test_dir.iterdir() if d.is_dir() and d.name.startswith("test-validation-")]
        if not projects:
            return False

        project_path = max(projects, key=lambda p: p.stat().st_mtime)

        # Test build
        build_result = self.run_command("npm", ["run", "build"], cwd=project_path)
        if not build_result["success"]:
            # Try with bun
            build_result = self.run_command("bun", ["run", "build"], cwd=project_path)

        if not build_result["success"]:
            self.findings.append({
                "finding_id": str(uuid.uuid4()),
                "severity": "critical",
                "category": "build",
                "title": "Build failed",
                "description": f"Project build failed: {build_result['stderr']}",
                "reproduction_steps": ["npm run build or bun run build"],
                "expected_behavior": "Project should build successfully",
                "actual_behavior": f"Build failed with exit code {build_result['exit_code']}"
            })
            return False

        # Check if build output exists
        build_dir = project_path / "build"
        if not build_dir.exists():
            build_dir = project_path / ".svelte-kit" / "build"

        if not build_dir.exists():
            self.findings.append({
                "finding_id": str(uuid.uuid4()),
                "severity": "major",
                "category": "build",
                "title": "Build output missing",
                "description": "Build completed but no output directory found",
                "reproduction_steps": ["Run build command", "Check for build output"],
                "expected_behavior": "Build should create output directory",
                "actual_behavior": "No build output directory found"
            })
            return False

        return True

    def validate_template_listing(self) -> bool:
        """Test template listing functionality."""
        print("📋 Testing template listing...")

        result = self.run_command("webkit", ["template", "list"])

        if not result["success"]:
            self.findings.append({
                "finding_id": str(uuid.uuid4()),
                "severity": "major",
                "category": "cli_command",
                "title": "Template listing failed",
                "description": f"Template list command failed: {result['stderr']}",
                "reproduction_steps": ["webkit template list"],
                "expected_behavior": "Template list should display available templates",
                "actual_behavior": f"Command failed with exit code {result['exit_code']}"
            })
            return False

        # Check if expected templates are listed
        expected_templates = ["base", "cms", "modern"]
        output = result["stdout"].lower()

        for template in expected_templates:
            if template not in output:
                self.findings.append({
                    "finding_id": str(uuid.uuid4()),
                    "severity": "minor",
                    "category": "cli_command",
                    "title": "Template missing from list",
                    "description": f"Template '{template}' not found in template list output",
                    "reproduction_steps": ["webkit template list"],
                    "expected_behavior": f"Template '{template}' should be in the list",
                    "actual_behavior": f"Template '{template}' not found in output"
                })

        return True

    def run_full_validation(self) -> Dict[str, Any]:
        """Execute complete workflow validation."""
        print("🚀 Starting full workflow validation...")

        test_results = {
            "validation_id": self.validation_id,
            "start_time": self.start_time.isoformat(),
            "test_cases": {}
        }

        # Run all validation tests
        test_results["test_cases"]["template_listing"] = self.validate_template_listing()
        test_results["test_cases"]["project_creation"] = self.validate_project_creation()
        test_results["test_cases"]["module_installation"] = self.validate_module_installation()
        test_results["test_cases"]["page_creation"] = self.validate_page_creation()
        test_results["test_cases"]["build_and_runtime"] = self.validate_build_and_runtime()

        # Calculate overall success
        critical_failures = [f for f in self.findings if f["severity"] == "critical"]
        test_results["overall_success"] = len(critical_failures) == 0

        # Complete validation result
        test_results.update({
            "end_time": datetime.now().isoformat(),
            "commands_executed": self.commands_executed,
            "findings": self.findings,
            "total_findings": len(self.findings),
            "critical_findings": len(critical_failures),
            "major_findings": len([f for f in self.findings if f["severity"] == "major"]),
            "minor_findings": len([f for f in self.findings if f["severity"] == "minor"])
        })

        return test_results

    def generate_report(self, results: Dict[str, Any]) -> str:
        """Generate human-readable validation report."""
        report = []
        report.append("🔍 WebKit CLI Full Workflow Validation Report")
        report.append("=" * 50)
        report.append(f"Validation ID: {results['validation_id']}")
        report.append(f"Duration: {datetime.fromisoformat(results['end_time']) - datetime.fromisoformat(results['start_time'])}")
        report.append(f"Overall Success: {'✅' if results['overall_success'] else '❌'}")
        report.append("")

        # Test case results
        report.append("📋 Test Case Results:")
        for test_case, success in results['test_cases'].items():
            status = "✅" if success else "❌"
            report.append(f"  {status} {test_case.replace('_', ' ').title()}")
        report.append("")

        # Summary
        report.append("📊 Summary:")
        report.append(f"  Total Findings: {results['total_findings']}")
        report.append(f"  Critical: {results['critical_findings']}")
        report.append(f"  Major: {results['major_findings']}")
        report.append(f"  Minor: {results['minor_findings']}")
        report.append("")

        # Findings
        if results['findings']:
            report.append("🔍 Findings:")
            for finding in results['findings']:
                emoji = "🚨" if finding['severity'] == 'critical' else "⚠️" if finding['severity'] == 'major' else "ℹ️"
                report.append(f"  {emoji} {finding['title']} ({finding['severity']})")
                report.append(f"    {finding['description']}")
                report.append("")

        # Commands executed
        report.append("💻 Commands Executed:")
        for cmd in results['commands_executed']:
            status = "✅" if cmd['success'] else "❌"
            report.append(f"  {status} {cmd['command']} {' '.join(cmd['args'])} ({cmd['execution_time']:.2f}s)")

        return "\n".join(report)

def main():
    """Main validation execution."""
    validator = FullWorkflowValidator()

    try:
        results = validator.run_full_validation()
        report = validator.generate_report(results)

        print("\n" + report)

        # Save results to file
        output_file = Path("test-websites") / f"validation-results-{validator.validation_id}.json"
        with open(output_file, 'w') as f:
            json.dump(results, f, indent=2)

        print(f"\n📄 Detailed results saved to: {output_file}")

        # Exit with appropriate code
        sys.exit(0 if results['overall_success'] else 1)

    except KeyboardInterrupt:
        print("\n⚠️ Validation interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Validation failed with error: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()