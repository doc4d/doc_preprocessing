const { Instruction, TYPE } = require("../lib/preprocessing/instruction.js")
var assert = require('chai').assert;

describe('Instruction Module', function () {
    
    describe('Static Methods', function () {
        it('Should convert ID to arguments with single argument', function () {
            const keywords = ["REF", "test_id"];
            const result = Instruction.convertID2Args(keywords);
            assert.equal(result, "test_id");
        });

        it('Should convert ID to arguments with multiple arguments', function () {
            const keywords = ["REF", "test", "id", "with", "spaces"];
            const result = Instruction.convertID2Args(keywords);
            assert.equal(result, "test id with spaces");
        });

        it('Should handle empty keywords array', function () {
            const keywords = [];
            const result = Instruction.convertID2Args(keywords);
            assert.equal(result, undefined);
        });

        it('Should handle single keyword', function () {
            const keywords = ["REF"];
            const result = Instruction.convertID2Args(keywords);
            assert.equal(result, undefined);
        });

        it('Should handle keywords with empty strings', function () {
            const keywords = ["REF", "", "test", "", "id"];
            const result = Instruction.convertID2Args(keywords);
            assert.equal(result, " test  id");
        });
    });

    describe('TYPE Constants', function () {
        it('Should have correct TYPE values', function () {
            assert.equal(TYPE.REF, 'REF');
            assert.equal(TYPE.IREF, 'IREF');
            assert.equal(TYPE.INCLUDE, 'INCLUDE');
            assert.equal(TYPE.END, 'END');
            assert.equal(TYPE.UNKNOWN, 'UNKNOWN');
        });

        it('Should have all required types', function () {
            const requiredTypes = ['REF', 'IREF', 'INCLUDE', 'END', 'UNKNOWN'];
            requiredTypes.forEach(type => {
                assert.property(TYPE, type);
            });
        });
    });
});