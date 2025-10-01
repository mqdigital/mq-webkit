/**
 * Test Status Enumeration
 * Defines the possible states of test execution
 */

export const TestStatus = {
    PENDING: 'PENDING',
    RUNNING: 'RUNNING',
    PASSED: 'PASSED',
    FAILED: 'FAILED',
    SKIPPED: 'SKIPPED'
};

export const TestStatusLabels = {
    [TestStatus.PENDING]: 'Pending',
    [TestStatus.RUNNING]: 'Running',
    [TestStatus.PASSED]: 'Passed',
    [TestStatus.FAILED]: 'Failed',
    [TestStatus.SKIPPED]: 'Skipped'
};

export const TestStatusColors = {
    [TestStatus.PENDING]: 'gray',
    [TestStatus.RUNNING]: 'yellow',
    [TestStatus.PASSED]: 'green',
    [TestStatus.FAILED]: 'red',
    [TestStatus.SKIPPED]: 'yellow'
};

export const TestStatusSymbols = {
    [TestStatus.PENDING]: '⏳',
    [TestStatus.RUNNING]: '🔄',
    [TestStatus.PASSED]: '✅',
    [TestStatus.FAILED]: '❌',
    [TestStatus.SKIPPED]: '⏭️'
};

export function isCompleted(status) {
    return [TestStatus.PASSED, TestStatus.FAILED, TestStatus.SKIPPED].includes(status);
}

export function isSuccessful(status) {
    return status === TestStatus.PASSED;
}

export function isFailed(status) {
    return status === TestStatus.FAILED;
}

export function canRetry(status) {
    return status === TestStatus.FAILED;
}