export default {
	testEnvironment: 'node',
	transform: {},
	testMatch: ['**/*.spec.js'],
	moduleFileExtensions: ['js'],
	collectCoverageFrom: ['src/**/*.js', '!src/cli/index.js'],
	coverageDirectory: 'coverage',
	coverageReporters: ['text', 'lcov', 'html'],
	coverageThreshold: {
		global: {
			branches: 90,
			functions: 95,
			lines: 95,
			statements: 95,
		},
	},
};
