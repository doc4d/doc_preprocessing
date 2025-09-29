const { Include, IncludeManager } = require("../lib/preprocessing/include.js")
const { Instruction, TYPE } = require("../lib/preprocessing/instruction.js")
var assert = require('chai').assert;

describe('Include Module', function () {
    
    describe('Include Class', function () {
        it('Should create include with path', function () {
            const include = new Include("/test/path/file.md");
            assert.equal(include.path, "/test/path/file.md");
            assert.equal(include.getType(), TYPE.INCLUDE);
        });

        it('Should inherit from Instruction', function () {
            const include = new Include("/test/path");
            assert.instanceOf(include, Instruction);
        });

        it('Should handle empty path', function () {
            const include = new Include("");
            assert.equal(include.path, "");
        });

        it('Should handle undefined path', function () {
            const include = new Include(undefined);
            assert.equal(include.path, undefined);
        });
    });

    describe('IncludeManager Class', function () {
        let manager;
        
        beforeEach(function () {
            manager = new IncludeManager();
        });

        it('Should start with empty includes list', function () {
            assert.equal(manager._includes.length, 0);
        });

        it('Should add includes to list', function () {
            const include1 = new Include("/path1/file1.md");
            const include2 = new Include("/path2/file2.md");
            
            manager.push(include1);
            manager.push(include2);
            
            assert.equal(manager._includes.length, 2);
            assert.equal(manager._includes[0], include1);
            assert.equal(manager._includes[1], include2);
        });

        it('Should handle null includes', function () {
            manager.push(null);
            assert.equal(manager._includes.length, 1);
            assert.equal(manager._includes[0], null);
        });
    });
});