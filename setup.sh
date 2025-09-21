#!/bin/bash

# WebKit CLI Setup Script
# Cross-platform setup script for WebKit CLI
# Usage: curl -fsSL https://raw.githubusercontent.com/your-org/webkit/main/setup.sh | bash
# Or: ./setup.sh

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
CLI_VERSION="latest"
INSTALL_DIR="$HOME/.webkit"
BIN_DIR="$INSTALL_DIR/bin"
CONFIG_DIR="$HOME/.webkit"
LOG_DIR="$CONFIG_DIR/logs"

# Platform detection
OS="$(uname -s)"
ARCH="$(uname -m)"

# Function to print colored output
print_status() {
    echo -e "${BLUE}➜${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to detect package manager
detect_package_manager() {
    if command_exists bun; then
        echo "bun"
    elif command_exists npm; then
        echo "npm"
    elif command_exists yarn; then
        echo "yarn"
    elif command_exists pnpm; then
        echo "pnpm"
    else
        echo "none"
    fi
}

# Function to create directories
create_directories() {
    print_status "Creating directories..."
    mkdir -p "$BIN_DIR"
    mkdir -p "$CONFIG_DIR"
    mkdir -p "$LOG_DIR"
    mkdir -p "$CONFIG_DIR/backups"
    print_success "Directories created"
}

# Function to install CLI
install_cli() {
    print_status "Installing WebKit CLI..."

    local pkg_manager=$(detect_package_manager)

    if [ "$pkg_manager" = "none" ]; then
        print_error "No package manager found. Please install Node.js and npm/bun first."
        exit 1
    fi

    print_status "Using package manager: $pkg_manager"

    # Install CLI globally
    if [ "$pkg_manager" = "bun" ]; then
        bun install -g @webkit/cli@$CLI_VERSION
    elif [ "$pkg_manager" = "npm" ]; then
        npm install -g @webkit/cli@$CLI_VERSION
    elif [ "$pkg_manager" = "yarn" ]; then
        yarn global add @webkit/cli@$CLI_VERSION
    elif [ "$pkg_manager" = "pnpm" ]; then
        pnpm install -g @webkit/cli@$CLI_VERSION
    fi

    print_success "WebKit CLI installed globally"
}

# Function to setup shell completion
setup_completion() {
    print_status "Setting up shell completion..."

    # Detect shell
    local shell_name=$(basename "$SHELL")

    case "$shell_name" in
        bash)
            local bashrc="$HOME/.bashrc"
            if [ -f "$HOME/.bash_profile" ]; then
                bashrc="$HOME/.bash_profile"
            fi

            if ! grep -q "webkit completion" "$bashrc" 2>/dev/null; then
                echo "" >> "$bashrc"
                echo "# WebKit CLI completion" >> "$bashrc"
                echo "eval \"\$(webkit completion bash)\"" >> "$bashrc"
                print_success "Bash completion added to $bashrc"
            fi
            ;;
        zsh)
            local zshrc="$HOME/.zshrc"
            if [ -d "$HOME/.oh-my-zsh" ]; then
                local comp_dir="$HOME/.oh-my-zsh/completions"
                mkdir -p "$comp_dir"
                webkit completion zsh > "$comp_dir/_webkit"
                print_success "Zsh completion installed"
            else
                if ! grep -q "webkit completion" "$zshrc" 2>/dev/null; then
                    echo "" >> "$zshrc"
                    echo "# WebKit CLI completion" >> "$zshrc"
                    echo "eval \"\$(webkit completion zsh)\"" >> "$zshrc"
                    print_success "Zsh completion added to $zshrc"
                fi
            fi
            ;;
        fish)
            local fish_config_dir="$HOME/.config/fish"
            mkdir -p "$fish_config_dir/completions"
            webkit completion fish > "$fish_config_dir/completions/webkit.fish"
            print_success "Fish completion installed"
            ;;
        *)
            print_warning "Shell completion not available for $shell_name"
            ;;
    esac
}

# Function to create default configuration
create_default_config() {
    print_status "Creating default configuration..."

    local config_file="$CONFIG_DIR/config.json"

    if [ ! -f "$config_file" ]; then
        cat > "$config_file" << EOF
{
  "version": "1.0.0",
  "created": "$(date -u +"%Y-%m-%dT%H:%M:%S.%3NZ")",
  "updated": "$(date -u +"%Y-%m-%dT%H:%M:%S.%3NZ")",
  "cli": {
    "defaultFormat": "text",
    "defaultExecutionMode": "fallback",
    "enableColors": true,
    "enableProgress": true,
    "maxHistory": 1000,
    "autoBackup": true,
    "backupLocation": "$CONFIG_DIR/backups"
  },
  "validation": {
    "strictMode": false,
    "enableSuggestions": true,
    "maxErrors": 10,
    "customRules": {}
  },
  "logging": {
    "level": "info",
    "file": "$LOG_DIR/webkit.log",
    "maxSize": "10MB",
    "maxFiles": 5,
    "enableConsole": true
  },
  "plugins": {
    "enabled": [],
    "disabled": [],
    "config": {}
  }
}
EOF
        print_success "Default configuration created"
    else
        print_warning "Configuration file already exists"
    fi
}

# Function to verify installation
verify_installation() {
    print_status "Verifying installation..."

    if command_exists webkit; then
        local version=$(webkit --version 2>/dev/null || echo "unknown")
        print_success "WebKit CLI $version is installed and accessible"

        # Test basic commands
        print_status "Testing basic commands..."

        if webkit --help >/dev/null 2>&1; then
            print_success "Help command works"
        else
            print_error "Help command failed"
        fi

        if webkit config show >/dev/null 2>&1; then
            print_success "Config command works"
        else
            print_warning "Config command failed (expected in new installation)"
        fi

    else
        print_error "WebKit CLI not found in PATH"

        # Check if it's installed but not in PATH
        local pkg_manager=$(detect_package_manager)
        local install_path=""

        if [ "$pkg_manager" = "bun" ]; then
            install_path=$(bun global bin 2>/dev/null)
        elif [ "$pkg_manager" = "npm" ]; then
            install_path=$(npm config get prefix 2>/dev/null)/bin
        fi

        if [ -n "$install_path" ] && [ -d "$install_path" ]; then
            print_warning "WebKit CLI might be installed at: $install_path"
            print_warning "Make sure $install_path is in your PATH"
        fi

        return 1
    fi
}

# Function to show next steps
show_next_steps() {
    echo ""
    echo -e "${BLUE}🎉 WebKit CLI Setup Complete!${NC}"
    echo ""
    echo -e "${GREEN}Next Steps:${NC}"
    echo "1. ${YELLOW}Restart your shell${NC} or run ${YELLOW}source ~/.bashrc${NC} (or equivalent) to reload PATH"
    echo "2. ${YELLOW}Create a new project:${NC} webkit init my-project"
    echo "3. ${YELLOW}Navigate to your project:${NC} cd my-project"
    echo "4. ${YELLOW}Start development:${NC} bun run dev"
    echo ""
    echo -e "${BLUE}Available Commands:${NC}"
    echo "  webkit --help           - Show all available commands"
    echo "  webkit init --help       - Show init command options"
    echo "  webkit config show       - Show current configuration"
    echo "  webkit component list    - List available components"
    echo ""
    echo -e "${BLUE}Documentation:${NC}"
    echo "  https://github.com/your-org/webkit/wiki"
    echo ""
}

# Main installation process
main() {
    echo ""
    echo -e "${BLUE}🚀 WebKit CLI Setup${NC}"
    echo "=============================="
    echo ""

    # Check if already installed
    if command_exists webkit; then
        print_warning "WebKit CLI is already installed"
        read -p "Do you want to reinstall/upgrade? [y/N]: " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_status "Setup cancelled"
            exit 0
        fi
    fi

    # Check prerequisites
    print_status "Checking prerequisites..."

    if ! command_exists node; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi

    local node_version=$(node --version 2>/dev/null | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$node_version" -lt 18 ]; then
        print_error "Node.js version 18 or higher is required. Current version: $(node --version)"
        exit 1
    fi
    print_success "Node.js $(node --version) is installed"

    # Installation steps
    create_directories
    install_cli
    setup_completion
    create_default_config
    verify_installation

    # Show success message
    echo ""
    show_next_steps
}

# Run main function
main "$@"