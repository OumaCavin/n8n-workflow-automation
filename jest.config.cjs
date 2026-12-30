/**
 * Jest configuration for the authentication unit tests.
 *
 * The auth suite lives in a .cjs file so it can use CommonJS require calls,
 * which the default testMatch pattern does not pick up.
 */
module.exports = {
    testMatch: ['**/tests/**/*.test.cjs'],
    testEnvironment: 'node',
    verbose: false
};