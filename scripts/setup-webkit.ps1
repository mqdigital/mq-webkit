# WebKit CLI Setup Script (PowerShell)
# This script sets up the WebKit CLI from source for manual installation testing

param(
    [string]$InstallPath = "$env:USERPROFILE\.webkit",
    [switch]$Force = $false
)

# Colors for output
function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

function Write-Info($message) {
    Write-ColorOutput Cyan "[INFO] $message"
}

function Write-Success($message) {
    Write-ColorOutput Green "[SUCCESS] $message"
}

function Write-Warning($message) {
    Write-ColorOutput Yellow "[WARNING] $message"
}

function Write-Error($message) {
    Write-ColorOutput Red "[ERROR] $message"
}

# Check if script is run from the correct directory
if (-not (Test-Path "package.json") -or -not (Test-Path "src")) {
    Write-Error "This script must be run from the WebKit CLI project root directory"
    exit 1
}

# Function to detect package manager
function Detect-PackageManager {
    if (Get-Command bun -ErrorAction SilentlyContinue) {
        return "bun"
    }
    elseif (Get-Command npm -ErrorAction SilentlyContinue) {
        return "npm"
    }
    elseif (Get-Command yarn -ErrorAction SilentlyContinue) {
        return "yarn"
    }
    elseif (Get-Command pnpm -ErrorAction SilentlyContinue) {
        return "pnpm"
    }
    else {
        Write-Error "No package manager found. Please install bun, npm, yarn, or pnpm."
        exit 1
    }
}

# Function to install dependencies
function Install-Dependencies {
    param([string]$packageManager)

    Write-Info "Installing dependencies using $packageManager..."

    switch ($packageManager) {
        "bun" {
            bun install
        }
        "npm" {
            npm install
        }
        "yarn" {
            yarn install
        }
        "pnpm" {
            pnpm install
        }
    }

    Write-Success "Dependencies installed successfully"
}

# Function to build the project
function Build-Project {
    param([string]$packageManager)

    Write-Info "Building WebKit CLI..."

    switch ($packageManager) {
        "bun" {
            bun run build
        }
        "npm" {
            npm run build
        }
        "yarn" {
            yarn run build
        }
        "pnpm" {
            pnpm run build
        }
    }

    Write-Success "Project built successfully"
}

# Function to create test project
function Create-TestProject {
    $testDir = "test-websites\marketing-website-test"
    Write-Info "Creating test project structure..."

    # Create directory structure
    New-Item -ItemType Directory -Force -Path $testDir | Out-Null

    # Create a simple test script
    $testScript = @"
# Test script to verify WebKit CLI functionality
Write-Host "Testing WebKit CLI installation..."

# Test if webkit command is available
if (Get-Command webkit -ErrorAction SilentlyContinue) {
    Write-Host "✓ webkit command is available" -ForegroundColor Green

    # Test webkit version
    try {
        webkit --version
        Write-Host "✓ Version check passed" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Version check failed" -ForegroundColor Yellow
    }

    # Test webkit help
    try {
        webkit --help
        Write-Host "✓ Help command works" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Help command failed" -ForegroundColor Yellow
    }

    Write-Host "WebKit CLI is working correctly" -ForegroundColor Green
} else {
    Write-Host "✗ webkit command is not available" -ForegroundColor Red
    exit 1
}
"@

    $testScript | Out-File -FilePath "$testDir\test-cli.ps1" -Encoding UTF8

    Write-Success "Test project created at $testDir"
}

# Function to verify installation
function Verify-Installation {
    Write-Info "Verifying WebKit CLI installation..."

    # Check if webkit command is available
    if (Get-Command webkit -ErrorAction SilentlyContinue) {
        Write-Success "WebKit CLI is available in PATH"

        # Test basic functionality
        try {
            $null = webkit --version
            Write-Success "WebKit CLI version check passed"
        } catch {
            Write-Warning "WebKit CLI version check failed"
        }

        try {
            $null = webkit --help
            Write-Success "WebKit CLI help command works"
        } catch {
            Write-Warning "WebKit CLI help command failed"
        }

        return $true
    } else {
        Write-Error "WebKit CLI is not available in PATH"
        return $false
    }
}

# Function to setup PowerShell profile
function Setup-PowerShellProfile {
    Write-Info "Setting up PowerShell profile..."

    $profilePath = $PROFILE.CurrentUserCurrentHost
    $profileDir = Split-Path $profilePath -Parent

    # Create profile directory if it doesn't exist
    if (-not (Test-Path $profileDir)) {
        New-Item -ItemType Directory -Force -Path $profileDir | Out-Null
    }

    # Create profile if it doesn't exist
    if (-not (Test-Path $profilePath)) {
        New-Item -ItemType File -Force -Path $profilePath | Out-Null
    }

    # Check if webkit alias already exists
    $profileContent = Get-Content $profilePath -Raw
    $currentDir = Get-Location
    $aliasLine = "Set-Alias -Name webkit -Value 'npx tsx $currentDir\src\cli\index.ts'"

    if ($profileContent -match "Set-Alias.*webkit") {
        Write-Info "WebKit CLI configuration already exists in PowerShell profile"
        return
    }

    # Add alias to profile
    Add-Content -Path $profilePath -Value ""
    Add-Content -Path $profilePath -Value "# WebKit CLI alias"
    Add-Content -Path $profilePath -Value $aliasLine

    Write-Success "Added webkit alias to PowerShell profile"
    Write-Info "Please restart PowerShell or run: . $profilePath"
}

# Main setup process
function Main {
    Write-Info "Starting WebKit CLI setup..."

    # Detect package manager
    $packageManager = Detect-PackageManager
    Write-Success "Detected package manager: $packageManager"

    # Install dependencies
    Install-Dependencies -packageManager $packageManager

    # Build project
    Build-Project -packageManager $packageManager

    # Setup PowerShell profile
    Setup-PowerShellProfile

    # Create test project
    Create-TestProject

    # Verify installation
    if (Verify-Installation) {
        Write-Success "WebKit CLI setup completed successfully!"
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Yellow
        Write-Host "1. Restart PowerShell or run: . $PROFILE" -ForegroundColor White
        Write-Host "2. Test the CLI by running: webkit --help" -ForegroundColor White
        Write-Host "3. Create a test project: webkit init my-test-project --template base --non-interactive" -ForegroundColor White
        Write-Host ""
        Write-Host "Test project is available at: test-websites\marketing-website-test" -ForegroundColor White
    } else {
        Write-Error "WebKit CLI setup failed!"
        Write-Host ""
        Write-Host "Troubleshooting:" -ForegroundColor Yellow
        Write-Host "1. Make sure you have Node.js installed" -ForegroundColor White
        Write-Host "2. Check that your package manager is working" -ForegroundColor White
        Write-Host "3. Verify the build completed successfully" -ForegroundColor White
        Write-Host "4. Try running: npx tsx $(pwd)\src\cli\index.ts --help" -ForegroundColor White
        exit 1
    }
}

# Run main function
Main