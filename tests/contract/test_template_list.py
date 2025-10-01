#!/usr/bin/env python3
"""
Contract test for WebKit CLI template listing command
Validates that the CLI template list command behaves according to specification
"""

import subprocess
import json
import re
import pytest


class TestTemplateListContract:
    """Contract tests for webkit template list command"""

    def test_template_list_basic_contract(self):
        """Test that template list shows expected templates"""
        result = subprocess.run(
            ["webkit", "template", "list"],
            capture_output=True,
            text=True,
            timeout=30
        )

        # Contract: Should succeed
        assert result.returncode == 0, f"Template list failed: {result.stderr}"

        # Contract: Should show available templates header
        assert "Available templates" in result.stdout or "📋 Available templates" in result.stdout, "Should show available templates header"

        # Contract: Should show base template
        assert "Base WebKit Project" in result.stdout, "Should show Base WebKit Project template"

        # Contract: Should show CMS template
        assert "CMS WebKit Project" in result.stdout, "Should show CMS WebKit Project template"

        # Contract: Should show Modern template
        assert "Modern WebKit Project" in result.stdout, "Should show Modern WebKit Project template"

    def test_template_list_shows_uuids_and_names_contract(self):
        """Test that template listing shows both UUIDs and names (fix from previous work)"""
        result = subprocess.run(
            ["webkit", "template", "list"],
            capture_output=True,
            text=True,
            timeout=30
        )

        # Contract: Should succeed
        assert result.returncode == 0, f"Template list failed: {result.stderr}"

        # Contract: Should show UUID format (should match pattern)
        uuid_pattern = r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
        uuids = re.findall(uuid_pattern, result.stdout)
        assert len(uuids) >= 3, f"Should show at least 3 UUIDs, found {len(uuids)}"

        # Contract: Should show template names (not just UUIDs)
        assert "Base WebKit Project" in result.stdout, "Should show human-readable template name"
        assert "CMS WebKit Project" in result.stdout, "Should show human-readable template name"
        assert "Modern WebKit Project" in result.stdout, "Should show human-readable template name"

        # Contract: Should not show only UUIDs (previous bug)
        lines = result.stdout.split('\n')
        non_empty_lines = [line.strip() for line in lines if line.strip()]

        # Should have header lines plus template entries
        assert len(non_empty_lines) > 10, "Should have multiple lines of output, not just UUIDs"

    def test_template_list_help_contract(self):
        """Test that template list help works"""
        result = subprocess.run(
            ["webkit", "template", "--help"],
            capture_output=True,
            text=True,
            timeout=30
        )

        # Contract: Should show help
        assert result.returncode == 0, f"Template help failed: {result.stderr}"

        # Contract: Should show list action
        assert "list" in result.stdout, "Should show list action in help"

    def test_template_list_with_info_command_contract(self):
        """Test template info command for specific templates"""
        # Test info for base template
        result = subprocess.run(
            ["webkit", "template", "info", "base"],
            capture_output=True,
            text=True,
            timeout=30
        )

        # Contract: Should work with template name
        assert result.returncode == 0, f"Template info failed for base: {result.stderr}"

        # Contract: Should show template details
        assert "Base WebKit Project" in result.stdout, "Should show template name"
        assert "SvelteKit" in result.stdout or "Daisy UI" in result.stdout or "Tailwind" in result.stdout, "Should show template features"

        # Test info for CMS template
        result = subprocess.run(
            ["webkit", "template", "info", "cms"],
            capture_output=True,
            text=True,
            timeout=30
        )

        # Contract: Should work with cms template name
        assert result.returncode == 0, f"Template info failed for cms: {result.stderr}"

        # Contract: Should show CMS-specific information
        assert "CMS WebKit Project" in result.stdout, "Should show CMS template name"
        assert "Payload CMS" in result.stdout or "cms" in result.stdout.lower(), "Should show CMS features"

    def test_template_list_invalid_template_info_contract(self):
        """Test template info with invalid template name"""
        result = subprocess.run(
            ["webkit", "template", "info", "nonexistent"],
            capture_output=True,
            text=True,
            timeout=30
        )

        # Contract: Should fail for invalid template
        assert result.returncode != 0, "Should fail for nonexistent template"

        # Contract: Should show helpful error
        assert "not found" in result.stderr.lower() or "template" in result.stderr.lower(), "Should show helpful error message"

    def test_template_list_uuid_resolution_contract(self):
        """Test that template names resolve to correct UUIDs"""
        # This is a key contract - template names should work in other commands
        # We'll test this by checking that the names we see in list work in info

        # First get the template list
        list_result = subprocess.run(
            ["webkit", "template", "list"],
            capture_output=True,
            text=True,
            timeout=30
        )

        assert list_result.returncode == 0, f"Template list failed: {list_result.stderr}"

        # Extract template names from output
        lines = list_result.stdout.split('\n')
        template_names = []

        for line in lines:
            if "WebKit Project" in line:
                # Try to extract template name (format varies)
                if "Base WebKit Project" in line:
                    template_names.append("base")
                elif "CMS WebKit Project" in line:
                    template_names.append("cms")
                elif "Modern WebKit Project" in line:
                    template_names.append("modern")

        # Test that each name works with info command
        for template_name in template_names:
            info_result = subprocess.run(
                ["webkit", "template", "info", template_name],
                capture_output=True,
                text=True,
                timeout=30
            )

            # Contract: Each template name should resolve correctly
            assert info_result.returncode == 0, f"Template name '{template_name}' should resolve: {info_result.stderr}"

    def test_template_list_output_format_contract(self):
        """Test that template listing has user-friendly format"""
        result = subprocess.run(
            ["webkit", "template", "list"],
            capture_output=True,
            text=True,
            timeout=30
        )

        # Contract: Should succeed
        assert result.returncode == 0, f"Template list failed: {result.stderr}"

        # Contract: Should have structured, readable output
        lines = result.stdout.split('\n')

        # Should have header section
        header_lines = [line for line in lines if any(word in line.lower() for word in ['available', 'template', '📋'])]
        assert len(header_lines) > 0, "Should have header section"

        # Should have template entries
        template_lines = [line for line in lines if 'WebKit Project' in line]
        assert len(template_lines) >= 3, f"Should have at least 3 template entries, found {len(template_lines)}"

        # Should show descriptions, not just technical data
        description_lines = [line for line in lines if len(line.strip()) > 50]  # Longer lines likely descriptions
        assert len(description_lines) > 0, "Should include template descriptions"

        # Should not be just JSON or technical dump
        assert not result.stdout.strip().startswith('{'), "Should not return raw JSON"
        assert not result.stdout.strip().startswith('['), "Should not return raw array"

    def test_template_list_consistency_contract(self):
        """Test that template list is consistent across multiple calls"""
        results = []

        # Run template list multiple times
        for i in range(3):
            result = subprocess.run(
                ["webkit", "template", "list"],
                capture_output=True,
                text=True,
                timeout=30
            )
            results.append(result)
            assert result.returncode == 0, f"Template list failed on run {i+1}: {result.stderr}"

        # Contract: All runs should produce same output
        output1 = results[0].stdout
        output2 = results[1].stdout
        output3 = results[2].stdout

        assert output1 == output2, "Template list should be consistent across runs"
        assert output2 == output3, "Template list should be consistent across runs"

        # Contract: Should always show same templates
        templates1 = [line for line in output1.split('\n') if 'WebKit Project' in line]
        templates2 = [line for line in output2.split('\n') if 'WebKit Project' in line]
        templates3 = [line for line in output3.split('\n') if 'WebKit Project' in line]

        assert len(templates1) == len(templates2) == len(templates3) >= 3, "Should always show same number of templates"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])