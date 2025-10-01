/**
 * Test Priority Enumeration
 * Defines the priority levels for tests
 */

export const TestPriority = {
    CRITICAL: 'CRITICAL',
    HIGH: 'HIGH',
    MEDIUM: 'MEDIUM',
    LOW: 'LOW'
};

export const TestPriorityLabels = {
    [TestPriority.CRITICAL]: 'Critical',
    [TestPriority.HIGH]: 'High',
    [TestPriority.MEDIUM]: 'Medium',
    [TestPriority.LOW]: 'Low'
};

export const TestPriorityColors = {
    [TestPriority.CRITICAL]: 'red',
    [TestPriority.HIGH]: 'orange',
    [TestPriority.MEDIUM]: 'yellow',
    [TestPriority.LOW]: 'gray'
};

export const TestPrioritySymbols = {
    [TestPriority.CRITICAL]: '🔥',
    [TestPriority.HIGH]: '⚡',
    [TestPriority.MEDIUM]: '📝',
    [TestPriority.LOW]: '🔍'
};

export const TestPriorityOrder = [
    TestPriority.CRITICAL,
    TestPriority.HIGH,
    TestPriority.MEDIUM,
    TestPriority.LOW
];

export function comparePriority(priority1, priority2) {
    const index1 = TestPriorityOrder.indexOf(priority1);
    const index2 = TestPriorityOrder.indexOf(priority2);

    if (index1 === -1 || index2 === -1) return 0;
    return index1 - index2;
}

export function isHigherPriority(priority1, priority2) {
    return comparePriority(priority1, priority2) < 0;
}

export function getPriorityWeight(priority) {
    const weights = {
        [TestPriority.CRITICAL]: 100,
        [TestPriority.HIGH]: 75,
        [TestPriority.MEDIUM]: 50,
        [TestPriority.LOW]: 25
    };
    return weights[priority] || 0;
}