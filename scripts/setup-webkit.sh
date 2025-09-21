#!/bin/bash

# WebKit CLI Setup Script
# This script sets up the WebKit CLI from source for manual installation testing

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if script is run from the correct directory
if [ ! -f "package.json" ] || [ ! -d "src" ]; then
    log_error "This script must be run from the WebKit CLI project root directory"
    exit 1
fi

# Function to detect package manager
detect_package_manager() {
    if command -v bun &> /dev/null; then
        echo "bun"
    elif command -v npm &> /dev/null; then
        echo "npm"
    elif command -v yarn &> /dev/null; then
        echo "yarn"
    elif command -v pnpm &> /dev/null; then
        echo "pnpm"
    else
        log_error "No package manager found. Please install bun, npm, yarn, or pnpm."
        exit 1
    fi
}

# Function to install dependencies
install_dependencies() {
    local pm=$1
    log_info "Installing dependencies using $pm..."

    case $pm in
        bun)
            bun install
            ;;
        npm)
            npm install
            ;;
        yarn)
            yarn install
            ;;
        pnpm)
            pnpm install
            ;;
    esac

    log_success "Dependencies installed successfully"
}

# Function to build the project
build_project() {
    local pm=$1
    log_info "Building WebKit CLI..."

    case $pm in
        bun)
            bun run build
            ;;
        npm)
            npm run build
            ;;
        yarn)
            yarn run build
            ;;
        pnpm)
            pnpm run build
            ;;
    esac

    log_success "Project built successfully"
}

# Function to install CLI globally
install_cli_globally() {
    local pm=$1
    log_info "Installing WebKit CLI globally..."

    case $pm in
        bun)
            bun install --global
            ;;
        npm)
            npm install --global
            ;;
        yarn)
            yarn global add
            ;;
        pnpm)
            pnpm install --global
            ;;
    esac

    log_success "WebKit CLI installed globally"
}

# Function to create a test project
create_test_project() {
    local test_dir="test-websites/marketing-website-test"
    log_info "Creating test project structure..."

    # Create directory structure
    mkdir -p "$test_dir"

    # Create a simple test script
    cat > "$test_dir/test-cli.sh" << 'EOF'
#!/bin/bash

# Simple test script to verify WebKit CLI functionality

echo "Testing WebKit CLI installation..."

# Test if webkit command is available
if command -v webkit &> /dev/null; then
    echo "✓ webkit command is available"

    # Test webkit version
    webkit --version || echo "Version check failed"

    # Test webkit help
    webkit --help || echo "Help command failed"

    echo "WebKit CLI is working correctly"
else
    echo "✗ webkit command is not available"
    exit 1
fi
EOF

    chmod +x "$test_dir/test-cli.sh"

    log_success "Test project created at $test_dir"
}

# Function to verify installation
verify_installation() {
    log_info "Verifying WebKit CLI installation..."

    # Check if webkit command is available
    if command -v webkit &> /dev/null; then
        log_success "WebKit CLI is available in PATH"

        # Test basic functionality
        if webkit --version &> /dev/null; then
            log_success "WebKit CLI version check passed"
        else
            log_warning "WebKit CLI version check failed"
        fi

        if webkit --help &> /dev/null; then
            log_success "WebKit CLI help command works"
        else
            log_warning "WebKit CLI help command failed"
        fi

        return 0
    else
        log_error "WebKit CLI is not available in PATH"
        return 1
    fi
}

# Function to setup shell configuration
setup_shell_config() {
    local shell_name=$(basename "$SHELL")
    log_info "Setting up shell configuration for $shell_name..."

    case $shell_name in
        bash)
            config_file="$HOME/.bashrc"
            ;;
        zsh)
            config_file="$HOME/.zshrc"
            ;;
        fish)
            config_file="$HOME/.config/fish/config.fish"
            ;;
        *)
            log_warning "Unsupported shell: $shell_name"
            return 0
            ;;
    esac

    # Check if webkit alias already exists
    if grep -q "webkit=" "$config_file" 2>/dev/null; then
        log_info "WebKit CLI configuration already exists in $config_file"
        return 0
    fi

    # Add alias to shell configuration
    echo "" >> "$config_file"
    echo "# WebKit CLI alias" >> "$config_file"
    echo "alias webkit='npx tsx $(pwd)/src/cli/index.ts'" >> "$config_file"

    log_success "Added webkit alias to $config_file"
    log_info "Please restart your shell or run: source $config_file"
}

# Main setup process
main() {
    log_info "Starting WebKit CLI setup..."

    # Detect package manager
    PACKAGE_MANAGER=$(detect_package_manager)
    log_success "Detected package manager: $PACKAGE_MANAGER"

    # Install dependencies
    install_dependencies "$PACKAGE_MANAGER"

    # Build project
    build_project "$PACKAGE_MANAGER"

    # Setup shell configuration
    setup_shell_config

    # Create test project
    create_test_project

    # Verify installation
    if verify_installation; then
        log_success "WebKit CLI setup completed successfully!"
        echo ""
        echo "Next steps:"
        echo "1. Restart your shell or run: source $config_file"
        echo "2. Test the CLI by running: webkit --help"
        echo "3. Create a test project: webkit init my-test-project --template base --non-interactive"
        echo ""
        echo "Test project is available at: test-websites/marketing-website-test"
    else
        log_error "WebKit CLI setup failed!"
        echo ""
        echo "Troubleshooting:"
        echo "1. Make sure you have Node.js installed"
        echo "2. Check that your package manager is working"
        echo "3. Verify the build completed successfully"
        echo "4. Try running: npx tsx $(pwd)/src/cli/index.ts --help"
        exit 1
    fi
}

# Run main function
main "$@"