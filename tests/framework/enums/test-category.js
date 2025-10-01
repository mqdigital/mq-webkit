/**
 * Test Category Enumeration
 * Defines the categories of tests for the WebKit CLI
 */

export const TestCategory = {
    HELP: 'HELP',
    TEMPLATE: 'TEMPLATE',
    INIT: 'INIT',
    MODULE: 'MODULE',
    PAGE: 'PAGE',
    BUILD: 'BUILD',
    INTEGRATION: 'INTEGRATION'
};

export const TestCategoryLabels = {
    [TestCategory.HELP]: 'Help & Information',
    [TestCategory.TEMPLATE]: 'Template Management',
    [TestCategory.INIT]: 'Project Initialization',
    [TestCategory.MODULE]: 'Module Installation',
    [TestCategory.PAGE]: 'Page Creation',
    [TestCategory.BUILD]: 'Build & Development',
    [TestCategory.INTEGRATION]: 'Integration Testing'
};

export const TestCategoryColors = {
    [TestCategory.HELP]: 'blue',
    [TestCategory.TEMPLATE]: 'cyan',
    [TestCategory.INIT]: 'green',
    [TestCategory.MODULE]: 'magenta',
    [TestCategory.PAGE]: 'yellow',
    [TestCategory.BUILD]: 'red',
    [TestCategory.INTEGRATION]: 'white'
};

export const TestCategoryCommands = {
    [TestCategory.HELP]: ['help', '--help', '-h', 'version', '--version'],
    [TestCategory.TEMPLATE]: ['template list', 'template info', 'template create'],
    [TestCategory.INIT]: ['init', 'create'],
    [TestCategory.MODULE]: ['module add', 'module remove', 'module list'],
    [TestCategory.PAGE]: ['page create', 'page list', 'page info'],
    [TestCategory.BUILD]: ['build', 'dev', 'develop'],
    [TestCategory.INTEGRATION]: ['full workflow', 'multi-step processes']
};

export function getTestCategory(command) {
    for (const [category, commands] of Object.entries(TestCategoryCommands)) {
        for (const cmd of commands) {
            if (command.includes(cmd) || cmd.includes(command)) {
                return TestCategory[category];
            }
        }
    }
    return TestCategory.INTEGRATION;
}

export function getCommandsByCategory(category) {
    return TestCategoryCommands[category] || [];
}