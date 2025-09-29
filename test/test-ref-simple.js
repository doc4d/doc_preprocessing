const { REFManager, Ref } = require("../lib/preprocessing/ref.js")
const { TYPE } = require("../lib/preprocessing/instruction.js")
var assert = require('chai').assert;

describe('REF Module Basic Tests', function () {
    
    describe('REFManager JSON Escaping', function () {
        let manager;
        
        beforeEach(function () {
            const mockLogger = function(type, message) {};
            manager = new REFManager(mockLogger, null);
        });

        it('Should escape JSON special characters', function () {
            const testString = 'Test\\{braces\\}';
            const result = manager._jsonEscape(testString);
            
            // Should convert \\{ and \\} to { and }
            assert.include(result, '{');
            assert.include(result, '}');
        });

        it('Should handle markdown links', function () {
            const testString = '[Link Text](http://example.com)';
            const result = manager._jsonEscape(testString);
            
            // Should extract just the link text
            assert.equal(result.trim(), 'Link Text');
        });

        it('Should remove HTML comments', function () {
            const testString = 'Before <!-- This is a comment --> After';
            const result = manager._jsonEscape(testString);
            
            assert.notInclude(result, '<!--');
            assert.notInclude(result, '-->');
            assert.include(result, 'Before');
            assert.include(result, 'After');
        });
    });

    describe('REFManager ID Validation', function () {
        let manager;
        
        beforeEach(function () {
            manager = new REFManager(function(){}, null);
        });

        it('Should reject IDs with _alias_', function () {
            const result = manager._isIDValid(['test', '_alias_', 'id']);
            assert.equal(result, false);
        });

        it('Should accept valid IDs', function () {
            const result = manager._isIDValid(['test', 'valid', 'id']);
            assert.equal(result, true);
        });

        it('Should handle empty ID arrays', function () {
            const result = manager._isIDValid([]);
            assert.equal(result, true);
        });
    });
});