#!/usr/bin/env pwsh

# WebKit CLI Setup Script
# Cross-platform setup script for WebKit CLI (PowerShell version)
# Usage: irm https://raw.githubusercontent.com/your-org/webkit/main/setup.ps1 | iex
# Or: .\setup.ps1

#Requires -Version 5.1

[CmdletBinding()]
param(
    [string]$Version = "latest",
    [switch]$Force = $false,
    [switch]$SkipCompletion = $false
)

# Configuration
$CLI_VERSION = $Version
$INSTALL_DIR = "$env:USERPROFILE\.webkit"
$BIN_DIR = "$INSTALL_DIR\bin"
$CONFIG_DIR = "$env:USERPROFILE\.webkit"
$LOG_DIR = "$CONFIG_DIR\logs"

# Colors for output (using ANSI escape codes)
$RED = [char]27 + '[0;31m'
$GREEN = [char]27 + '[0;32m'
$YELLOW = [char]27 + '[1;33m'
$BLUE = [char]27 + '[0;34m'
$NC = [char]27 + '[0m' # No Color

# Function to print colored output
function Print-Status {
    param([string]$Message)
    Write-Host "${BLUE}➜${NC} $Message"
}

function Print-Success {
    param([string]$Message)
    Write-Host "${GREEN}✓${NC} $Message"
}

function Print-Warning {
    param([string]$Message)
    Write-Host "${YELLOW}⚠${NC} $Message"
}

function Print-Error {
    param([string]$Message)
    Write-Host "${RED}✗${NC} $Message"
}

# Function to check if command exists
function Command-Exists {
    param([string]$Command)
    return [bool](Get-Command $Command -ErrorAction SilentlyContinue)
}

# Function to detect package manager
function Detect-PackageManager {
    if (Command-Exists "bun") {
        return "bun"
    }
    elseif (Command-Exists "npm") {
        return "npm"
    }
    elseif (Command-Exists "yarn") {
        return "yarn"
    }
    elseif (Command-Exists "pnpm") {
        return "pnpm"
    }
    else {
        return "none"
    }
}

# Function to create directories
function Create-Directories {
    Print-Status "Creating directories..."

    $dirs = @($BIN_DIR, $CONFIG_DIR, $LOG_DIR, "$CONFIG_DIR\backups")

    foreach ($dir in $dirs) {
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
    }

    Print-Success "Directories created"
}

# Function to install CLI
function Install-CLI {
    Print-Status "Installing WebKit CLI..."

    $pkgManager = Detect-PackageManager

    if ($pkgManager -eq "none") {
        Print-Error "No package manager found. Please install Node.js and npm/bun first."
        exit 1
    }

    Print-Status "Using package manager: $pkgManager"

    # Install CLI globally
    switch ($pkgManager) {
        "bun" {
            bun install -g @webkit/cli@$CLI_VERSION
        }
        "npm" {
            npm install -g @webkit/cli@$CLI_VERSION
        }
        "yarn" {
            yarn global add @webkit/cli@$CLI_VERSION
        }
        "pnpm" {
            pnpm install -g @webkit/cli@$CLI_VERSION
        }
    }

    Print-Success "WebKit CLI installed globally"
}

# Function to setup shell completion
function Setup-Completion {
    if ($SkipCompletion) {
        Print-Warning "Shell completion setup skipped"
        return
    }

    Print-Status "Setting up shell completion..."

    # PowerShell completion
    $profilePath = $PROFILE.CurrentUserCurrentHost
    $profileDir = Split-Path $profilePath -Parent

    if (-not (Test-Path $profileDir)) {
        New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
    }

    if (-not (Test-Path $profilePath)) {
        New-Item -ItemType File -Path $profilePath -Force | Out-Null
    }

    $completionScript = @"
# WebKit CLI completion
Register-ArgumentCompleter -Native -CommandName webkit -ScriptBlock {
    param($wordToComplete, $commandAst, $cursorPosition)
    webkit completion --word $wordToComplete --commandline $commandAst.ToString() --position $cursorPosition | ForEach-Object {
        [System.Management.Automation.CompletionResult]::new($_, $_, 'ParameterValue', $_)
    }
}
"@

    if (-not (Select-String -Path $profilePath -Pattern "WebKit CLI completion" -Quiet)) {
        Add-Content -Path $profilePath -Value $completionScript
        Print-Success "PowerShell completion added to $profilePath"
    }
    else {
        Print-Warning "PowerShell completion already configured"
    }
}

# Function to create default configuration
function Create-DefaultConfig {
    Print-Status "Creating default configuration..."

    $configFile = "$CONFIG_DIR\config.json"

    if (-not (Test-Path $configFile)) {
        $config = @{
            version = "1.0.0"
            created = Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fffZ"
            updated = Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fffZ"
            cli = @{
                defaultFormat = "text"
                defaultExecutionMode = "fallback"
                enableColors = $true
                enableProgress = $true
                maxHistory = 1000
                autoBackup = $true
                backupLocation = "$CONFIG_DIR\backups"
            }
            validation = @{
                strictMode = $false
                enableSuggestions = $true
                maxErrors = 10
                customRules = @{}
            }
            logging = @{
                level = "info"
                file = "$LOG_DIR\webkit.log"
                maxSize = "10MB"
                maxFiles = 5
                enableConsole = $true
            }
            plugins = @{
                enabled = @()
                disabled = @()
                config = @{}
            }
        }

        $config | ConvertTo-Json -Depth 10 | Set-Content -Path $configFile
        Print-Success "Default configuration created"
    }
    else {
        Print-Warning "Configuration file already exists"
    }
}

# Function to verify installation
function Verify-Installation {
    Print-Status "Verifying installation..."

    if (Command-Exists "webkit") {
        try {
            $version = webkit --version 2>$null
            if ($version) {
                Print-Success "WebKit CLI $version is installed and accessible"
            }
            else {
                Print-Success "WebKit CLI is installed and accessible"
            }
        }
        catch {
            Print-Success "WebKit CLI is installed and accessible"
        }

        # Test basic commands
        Print-Status "Testing basic commands..."

        try {
            $null = webkit --help 2>$null
            Print-Success "Help command works"
        }
        catch {
            Print-Error "Help command failed"
        }

        try {
            $null = webkit config show 2>$1
            Print-Success "Config command works"
        }
        catch {
            Print-Warning "Config command failed (expected in new installation)"
        }
    }
    else {
        Print-Error "WebKit CLI not found in PATH"

        # Check if it's installed but not in PATH
        $pkgManager = Detect-PackageManager
        $installPath = ""

        switch ($pkgManager) {
            "bun" {
                try {
                    $installPath = bun global bin 2>$null
                }
                catch {}
            }
            "npm" {
                try {
                    $installPath = npm config get prefix 2>$null
                    if ($installPath) {
                        $installPath = Join-Path $installPath "node_modules\.bin"
                    }
                }
                catch {}
            }
        }

        if ($installPath -and (Test-Path $installPath)) {
            Print-Warning "WebKit CLI might be installed at: $installPath"
            Print-Warning "Make sure $installPath is in your PATH"
        }

        return $false
    }

    return $true
}

# Function to show next steps
function Show-NextSteps {
    Write-Host ""
    Write-Host "${BLUE}🎉 WebKit CLI Setup Complete!${NC}"
    Write-Host "=============================="
    Write-Host ""

    Write-Host "${GREEN}Next Steps:${NC}" -ForegroundColor Green
    Write-Host "1. ${YELLOW}Restart your terminal${NC} or reload your PowerShell profile" -ForegroundColor Yellow
    Write-Host "2. ${YELLOW}Create a new project:${NC} webkit init my-project" -ForegroundColor Yellow
    Write-Host "3. ${YELLOW}Navigate to your project:${NC} cd my-project" -ForegroundColor Yellow
    Write-Host "4. ${YELLOW}Start development:${NC} bun run dev" -ForegroundColor Yellow
    Write-Host ""

    Write-Host "${BLUE}Available Commands:${NC}" -ForegroundColor Blue
    Write-Host "  webkit --help           - Show all available commands"
    Write-Host "  webkit init --help       - Show init command options"
    Write-Host "  webkit config show       - Show current configuration"
    Write-Host "  webkit component list    - List available components"
    Write-Host ""

    Write-Host "${BLUE}Documentation:${NC}" -ForegroundColor Blue
    Write-Host "  https://github.com/your-org/webkit/wiki"
    Write-Host ""
}

# Main installation process
function Main {
    Write-Host ""
    Write-Host "${BLUE}🚀 WebKit CLI Setup${NC}"
    Write-Host "=============================="
    Write-Host ""

    # Check if already installed
    if (Command-Exists "webkit" -and -not $Force) {
        Print-Warning "WebKit CLI is already installed"
        $response = Read-Host "Do you want to reinstall/upgrade? [y/N]"
        if ($response -notin @('y', 'Y', 'yes', 'YES')) {
            Print-Status "Setup cancelled"
            exit 0
        }
    }

    # Check prerequisites
    Print-Status "Checking prerequisites..."

    if (-not (Command-Exists "node")) {
        Print-Error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    }

    try {
        $nodeVersion = node --version 2>$1
        $majorVersion = $nodeVersion.Substring(1, 2) -as [int]
        if ($majorVersion -lt 18) {
            Print-Error "Node.js version 18 or higher is required. Current version: $nodeVersion"
            exit 1
        }
        Print-Success "Node.js $nodeVersion is installed"
    }
    catch {
        Print-Error "Failed to get Node.js version"
        exit 1
    }

    # Installation steps
    Create-Directories
    Install-CLI
    Setup-Completion
    Create-DefaultConfig

    $installSuccess = Verify-Installation

    if ($installSuccess) {
        # Show success message
        Write-Host ""
        Show-NextSteps
    }
    else {
        Print-Error "Installation verification failed"
        exit 1
    }
}

# Check if running with elevated privileges
$currentUser = [Security.Principal.WindowsIdentity]::GetCurrent()
$principal = New-Object Security.Principal.WindowsPrincipal($currentUser)
if ($principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Print-Warning "Running with administrator privileges"
}

# Run main function
Main