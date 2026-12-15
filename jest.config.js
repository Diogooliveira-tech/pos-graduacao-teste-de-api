module.exports = {
    testEnvironment: 'node',
    roots: ['<rootDir>/test'],
    reporters: [
        'default',
        ['jest-stare', {
            resultDir: 'jest-stare',
            reportTitle: 'Relatório de Testes',
            additionalResultsProcessors: ['jest-html-reporter']
        }]
    ]
}