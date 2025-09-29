const { show, MESSAGE } = require("../lib/log.js");
var assert = require('chai').assert;

describe('Log Module', function () {
    let originalConsoleLog;
    let capturedOutput = [];
    
    beforeEach(function () {
        capturedOutput = [];
        originalConsoleLog = console.log;
        console.log = function(format, ...args) {
            if (typeof format === 'string' && format.includes('%s')) {
                // Handle format strings like console.log would
                let output = format;
                args.forEach(arg => {
                    output = output.replace('%s', String(arg));
                });
                capturedOutput.push(output);
            } else {
                capturedOutput.push([format, ...args].join(' '));
            }
        };
    });

    afterEach(function () {
        console.log = originalConsoleLog;
    });

    describe('MESSAGE Constants', function () {
        it('Should have correct MESSAGE values', function () {
            assert.equal(MESSAGE.ERROR, 'ERROR');
            assert.equal(MESSAGE.INFORMATION, 'INFORMATION');
            assert.equal(MESSAGE.WARNING, 'WARNING');
        });
    });

    describe('Display Function', function () {
        it('Should display error messages with red color', function () {
            show(MESSAGE.ERROR, "Test error message");
            assert.equal(capturedOutput.length, 1);
            assert.include(capturedOutput[0], 'ERROR');
            assert.include(capturedOutput[0], 'Test error message');
            assert.include(capturedOutput[0], '\x1b[31m'); // Red color code
        });

        it('Should display warning messages with yellow color', function () {
            show(MESSAGE.WARNING, "Test warning message");
            assert.equal(capturedOutput.length, 1);
            assert.include(capturedOutput[0], 'WARNING');
            assert.include(capturedOutput[0], 'Test warning message');
            assert.include(capturedOutput[0], '\x1b[33m'); // Yellow color code
        });

        it('Should display information messages with white color', function () {
            show(MESSAGE.INFORMATION, "Test info message");
            assert.equal(capturedOutput.length, 1);
            assert.include(capturedOutput[0], 'INFORMATION');
            assert.include(capturedOutput[0], 'Test info message');
            assert.include(capturedOutput[0], '\x1b[37m'); // White color code
        });

        it('Should display default messages without color', function () {
            show("CUSTOM_TYPE", "Test custom message");
            assert.equal(capturedOutput.length, 1);
            assert.equal(capturedOutput[0], 'Test custom message');
            assert.notInclude(capturedOutput[0], '\x1b['); // No color codes
        });

        it('Should handle empty messages', function () {
            show(MESSAGE.ERROR, "");
            assert.equal(capturedOutput.length, 1);
            assert.include(capturedOutput[0], 'ERROR');
        });

        it('Should handle undefined messages', function () {
            show(MESSAGE.ERROR, undefined);
            assert.equal(capturedOutput.length, 1);
            // The console.log format string '%s' converts undefined to 'undefined'
            const output = capturedOutput[0];
            assert.include(output, 'ERROR');
            assert.include(output, 'undefined');
        });

        it('Should handle null messages', function () {
            show(MESSAGE.ERROR, null);
            assert.equal(capturedOutput.length, 1);
            // The console.log format string '%s' converts null to 'null'
            const output = capturedOutput[0];
            assert.include(output, 'ERROR');
            assert.include(output, 'null');
        });

        it('Should handle complex message objects', function () {
            const complexMessage = { error: "test", code: 123 };
            show(MESSAGE.ERROR, complexMessage);
            assert.equal(capturedOutput.length, 1);
            assert.include(capturedOutput[0], 'ERROR');
            assert.include(capturedOutput[0], '[object Object]');
        });
    });
});