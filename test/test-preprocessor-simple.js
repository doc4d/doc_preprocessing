const preproc = require("../lib/preprocessor.js")
const settings = require("../lib/settings.js")
var assert = require('chai').assert;

describe('Preprocessor Edge Cases', function () {
    
    describe('Error Handling', function () {
        it('Should create and track errors', function () {
            let info = new settings.Settings()
            info.set(settings.SETTINGS_KEY.PATH, ".")
            info.set(settings.SETTINGS_KEY.OUTPUT, ".")
            
            const p = new preproc.Preprocessing(info)
            
            // Initially no errors
            assert.equal(p.getErrors().length, 0);
            
            // After logging an error
            p.log("ERROR", "Test error message");
            assert.equal(p.getErrors().length, 1);
            assert.equal(p.getErrors()[0].message, "Test error message");
            assert.equal(p.getErrors()[0].type, "ERROR");
        });

        it('Should handle verbose setting', function () {
            let info = new settings.Settings()
            info.set(settings.SETTINGS_KEY.PATH, ".")
            info.set(settings.SETTINGS_KEY.OUTPUT, ".")
            info.set(settings.SETTINGS_KEY.VERBOSE, false)
            
            const p = new preproc.Preprocessing(info)
            
            // Should still track errors even when not verbose
            p.log("ERROR", "Silent error");
            assert.equal(p.getErrors().length, 1);
        });
    });

});