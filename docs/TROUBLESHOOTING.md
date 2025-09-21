# WebKit CLI Troubleshooting

## Common Issues

### Installation Issues

**Problem: WebKit CLI not found**
```bash
# Solution: Install globally
npm install -g @webkit/cli

# Or use npx
npx @webkit/cli [command]
```

**Problem: Permission denied**
```bash
# Solution: Use sudo or fix npm permissions
sudo npm install -g @webkit/cli

# Or configure npm permissions
npm config set prefix ~/.local
export PATH="$PATH:$HOME/.local/bin"
```

### Project Initialization Issues

**Problem: Project creation fails**
```bash
# Solution: Check directory permissions and clean up
mkdir -p my-project
cd my-project
webkit init .

# If still fails, clean npm cache
npm cache clean --force
```

**Problem: Template not found**
```bash
# Solution: List available templates
webkit template list

# Use base template as fallback
webkit init my-project --template base
```

### Development Server Issues

**Problem: Port already in use**
```bash
# Solution: Use different port
webkit dev --port 8080

# Or kill process using port
lsof -ti:3000 | xargs kill -9
```

**Problem: Server won't start**
```bash
# Solution: Check dependencies and clean build
npm install
webkit clean
webkit dev
```

### Build Issues

**Problem: Build fails**
```bash
# Solution: Clean and rebuild
webkit clean
webkit build

# Check for errors
webkit build --verbose
```

**Problem: Build output too large**
```bash
# Solution: Analyze bundle and optimize
webkit build --analyze
# Review analysis and remove unused dependencies
```

### Module Issues

**Problem: Module installation fails**
```bash
# Solution: Check module availability and dependencies
webkit module list
webkit module add [module-name] --verbose

# If fails, try reinstalling
webkit module remove [module-name]
webkit module add [module-name]
```

**Problem: Module not working after installation**
```bash
# Solution: Check configuration and restart
webkit config list
webkit config get modules.[module-name].enabled
webkit clean
webkit dev
```

### Configuration Issues

**Problem: Configuration not applied**
```bash
# Solution: Check syntax and restart server
webkit config list
webkit config get [key]
# Stop and restart dev server
```

**Problem: Invalid configuration**
```bash
# Solution: Reset to defaults
webkit config remove [key]
# Or reinitialize project
```

## Performance Issues

### Slow Build Times
```bash
# Solution: Optimize build
webkit build --optimize

# Check for unnecessary dependencies
npm list --depth=0
```

### Slow Development Server
```bash
# Solution: Reduce watch files or use faster port
webkit dev --port 8080
# Check for large files in src/
```

## File System Issues

### Permission Errors
```bash
# Solution: Fix file permissions
sudo chown -R $USER:$USER project-directory/
chmod -R 755 project-directory/
```

### Disk Space Issues
```bash
# Solution: Clean up
webkit clean
npm cache clean --force
# Remove node_modules and reinstall
rm -rf node_modules
npm install
```

## Version Compatibility Issues

### Node.js Version
```bash
# Check Node.js version
node --version
# Should be 18+ for WebKit CLI

# Update Node.js if needed
nvm install 18
nvm use 18
```

### WebKit CLI Version
```bash
# Check version
webkit --version

# Update to latest
npm update -g @webkit/cli
```

## Getting Help

### Command Help
```bash
# Get help for any command
webkit help [command]

# Get verbose output
webkit [command] --verbose
```

### Debug Mode
```bash
# Enable debug mode
webkit --debug [command]

# Enable verbose output
webkit --verbose [command]
```

### Log Files
Check log files in `.webkit/logs/` directory for detailed error information.

## Common Error Messages

### "Command not found"
- Install WebKit CLI globally
- Check PATH environment variable
- Use npx as alternative

### "Permission denied"
- Fix file permissions
- Use sudo for global installation
- Configure npm permissions

### "Port already in use"
- Use different port with `--port`
- Kill process using the port
- Check for other development servers

### "Module not found"
- Check module name spelling
- Verify module is available
- Update WebKit CLI to latest version

### "Configuration error"
- Check JSON syntax
- Verify configuration keys
- Reset to defaults if needed

## Reporting Issues

If you encounter issues not covered here:

1. **Enable Debug Mode**: `webkit --debug [command]`
2. **Check Logs**: Look in `.webkit/logs/`
3. **System Info**: Collect Node.js, npm, and OS versions
4. **Steps to Reproduce**: Document exact steps
5. **Expected vs Actual**: Describe what should happen vs what happens

Report issues on the [WebKit CLI GitHub repository](https://github.com/webkit/webkit-cli/issues).

## Prevention Tips

1. **Regular Updates**: Keep WebKit CLI updated
2. **Clean Builds**: Use `webkit clean` regularly
3. **Backup Configuration**: Keep copies of config files
4. **Test Changes**: Test commands in safe environment
5. **Monitor Performance**: Watch build times and output size

For additional help, check the [CLI Guide](CLI-GUIDE.md) or [Advanced Topics](ADVANCED.md).