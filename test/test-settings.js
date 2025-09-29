const settings = require("../lib/settings.js")
const path = require("path")
const fs = require('fs');
var assert = require('chai').assert;

describe('Settings Module', function () {
    
    describe('Basic Operations', function () {
        let info;
        
        beforeEach(function () {
            info = new settings.Settings();
        });

        it('Should set and get string values', function () {
            info.set(settings.SETTINGS_KEY.PATH, "/test/path");
            assert.equal(info.get(settings.SETTINGS_KEY.PATH), "/test/path");
        });

        it('Should set and get boolean values', function () {
            info.set(settings.SETTINGS_KEY.VERBOSE, true);
            assert.equal(info.getBoolean(settings.SETTINGS_KEY.VERBOSE), true);
            
            info.set(settings.SETTINGS_KEY.VERBOSE, false);
            assert.equal(info.getBoolean(settings.SETTINGS_KEY.VERBOSE), false);
        });

        it('Should handle array values', function () {
            const testArray = ["item1", "item2", "item3"];
            info.set(settings.SETTINGS_KEY.LANGUAGES_LIST, testArray);
            const result = info.getArray(settings.SETTINGS_KEY.LANGUAGES_LIST);
            assert.deepEqual(result, testArray);
        });

        it('Should return null for non-existent keys', function () {
            assert.equal(info.get("non_existent_key"), null);
            assert.equal(info.getBoolean("non_existent_key"), null);
            assert.equal(info.getArray("non_existent_key"), null);
        });

        it('Should check if setting exists', function () {
            info.set(settings.SETTINGS_KEY.PATH, "/test");
            assert.equal(info.has(settings.SETTINGS_KEY.PATH), true);
            // has() returns the found key when it exists, not a boolean
            const result = info.has("non_existent");
            assert.equal(!!result, false); // Convert to boolean
        });

        it('Should handle undefined and null values', function () {
            info.set("test_key", undefined);
            assert.equal(info.has("test_key"), false);
            
            info.set("test_key", null);
            assert.equal(info.has("test_key"), false);
        });
    });

    describe('String Operations', function () {
        let info;
        
        beforeEach(function () {
            info = new settings.Settings();
        });

        it('Should return empty string for non-existent keys', function () {
            assert.equal(info.getString("non_existent"), "");
        });

        it('Should append values when specified', function () {
            info.set(settings.SETTINGS_KEY.PATH, "/base/path");
            assert.equal(info.getString(settings.SETTINGS_KEY.PATH, "/additional"), "/base/path/additional");
        });

        it('Should handle empty string values', function () {
            info.set("test_key", "");
            assert.equal(info.getString("test_key"), "");
        });

        it('Should handle non-string values', function () {
            info.set("test_key", 123);
            assert.equal(info.getString("test_key"), "");
        });
    });

    describe('Clone Operations', function () {
        it('Should create independent clone', function () {
            const original = new settings.Settings();
            original.set(settings.SETTINGS_KEY.PATH, "/original/path");
            original.set(settings.SETTINGS_KEY.VERBOSE, true);
            
            const clone = original.clone();
            assert.equal(clone.get(settings.SETTINGS_KEY.PATH), "/original/path");
            assert.equal(clone.getBoolean(settings.SETTINGS_KEY.VERBOSE), true);
            
            // Modify clone and ensure original is unaffected
            clone.set(settings.SETTINGS_KEY.PATH, "/clone/path");
            assert.equal(original.get(settings.SETTINGS_KEY.PATH), "/original/path");
            assert.equal(clone.get(settings.SETTINGS_KEY.PATH), "/clone/path");
        });
    });

    describe('Boolean Type Conversion', function () {
        let info;
        
        beforeEach(function () {
            info = new settings.Settings();
        });

        it('Should handle truthy values', function () {
            info.set("test_key", 1);
            assert.equal(info.getBoolean("test_key"), true);
            
            info.set("test_key", "true");
            assert.equal(info.getBoolean("test_key"), true);
            
            info.set("test_key", {});
            assert.equal(info.getBoolean("test_key"), true);
        });

        it('Should handle falsy values', function () {
            info.set("test_key", 0);
            assert.equal(info.getBoolean("test_key"), false);
            
            info.set("test_key", "");
            assert.equal(info.getBoolean("test_key"), false);
            
            info.set("test_key", false);
            assert.equal(info.getBoolean("test_key"), false);
        });
    });
});