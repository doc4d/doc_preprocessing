const preproc = require("../lib/preprocessor.js")
const settings = require("../lib/settings.js")
const path = require("path")
var assert = require('chai').assert;
const cmd = require("../lib/processCommandLine.js")
const fs = require('fs');
const { show, MESSAGE } = require("../lib/log.js");

var rmDir = function (dir, rmSelf) {
    var files;
    rmSelf = (rmSelf === undefined) ? true : rmSelf;
    dir = dir + "/";
    try { files = fs.readdirSync(dir); } catch (e) { console.log("!Oops, directory not exist."); return; }
    if (files.length > 0) {
        files.forEach(function (x, i) {
            if (fs.statSync(dir + x).isDirectory()) {
                rmDir(dir + x);
            } else {
                fs.unlinkSync(dir + x);
            }
        });
    }
    if (rmSelf) {
        // check if user want to delete the directory ir just the files in this directory
        fs.rmdirSync(dir);
    }
}


describe('Preprocessor', function () {
    describe('References', async function () {
        const folderPath = "test/Resources/Test_Ref/"
        let info = new settings.Settings()
        info.set(settings.SETTINGS_KEY.PATH, folderPath)
        info.set(settings.SETTINGS_KEY.OUTPUT, ".")

        var p = new preproc.Preprocessing(info)
        before(async function () {
            await p.collect()
        });
        it('Number of references', function () {
            const map = p._refManager._ref
            assert.equal(map.size, 8)
        });
        it('Number of errors', function () {
            assert.equal(p.getErrors().length, 2)
        });
        it('List of references', function () {

            const map = p._refManager._ref
            let ref = map.get("ref1")
            assert.equal(ref.content.trim(), "Testref1")
            assert.equal(ref.content, "Testref1")
            assert.equal(ref.filePath, path.join(folderPath, "ref.md"))

            ref = map.get("ref2")
            assert.equal(ref.content.trim(), "Testref2")
            assert.isAbove(ref.content.length, "Testref2".length)
            assert.equal(ref.content.search("Testref2"), 0)

            ref = map.get("ref3")
            assert.equal(ref.content.trim(), "Testref3")
            assert.isAbove(ref.content.length, "Testref3".length)
            assert.isAbove(ref.content.search("Testref3"), 0)

            ref = map.get("ref2.New collection.summary")
            assert.equal(ref.content.trim(), "new Collection2")
        });
    });

    describe('After post process', function () {
        const folderPath = "./test/Resources/"
        const dest = "./test/OUTPUT/"
        if (fs.existsSync(dest))
            rmDir(dest);

        let info = new settings.Settings()
        info.set(settings.SETTINGS_KEY.PATH, folderPath)
        info.set(settings.SETTINGS_KEY.OUTPUT, dest)
        var p = new preproc.Preprocessing(info)
        before(async function () {
            await p.run()
        });

        it('Files consistency', function () {
            var bi = 0
            fs.readdirSync(folderPath).forEach(file => {
                bi++
            });
            var ai = 0
            fs.readdirSync(dest).forEach(file => {
                ai++
            });
            assert.notEqual(ai, 0)
            assert.equal(bi, ai)
        });

        it('Check include', function () {
            const content = fs.readFileSync(dest + "Test_Include/include.md")
            const map = p._refManager._ref

            for (var [key, value] in map) {
                assert.notEqual(content.search(value.content), -1)
            }
        });
    });

    describe('Syntax', function () {
        const folderPath = "./test/Resources/Test_Ref/"
        let info = new settings.Settings()
        info.set(settings.SETTINGS_KEY.PATH, folderPath)
        info.set(settings.SETTINGS_KEY.OUTPUT, "")
        var p = new preproc.Preprocessing(info)
        before(async function () {
            await p.collect()
        });
        it('Check syntax', function () {
            let c = p.getSyntaxObject()
            assert.equal(c["commands"]["Collection"]["entries()"], "new Collection")
            assert.equal(c["ref2"], undefined)
        });

    });

    describe('Syntax array', function () {
        const folderPath = "./test/Resources/Test_array/"
        let info = new settings.Settings()
        info.set(settings.SETTINGS_KEY.PATH, folderPath)
        info.set(settings.SETTINGS_KEY.OUTPUT, "")
        const p = new preproc.Preprocessing(info)
        let syntaxObject = null;
        const dest = "./test/OUTPUT_SYNTAX/Syntax.json"

        before(async function () {
            await p.collect();
            syntaxObject = p.getSyntaxObject();
            fs.mkdirSync(path.parse(dest).dir, { recursive: true })
            if (fs.existsSync(dest))
                fs.rmSync(dest);
            fs.writeFileSync(dest, JSON.stringify(syntaxObject))
        });



        it('Check syntax', function () {
            assert.equal(syntaxObject != undefined, true)
            for (const [key, value] of Object.entries(syntaxObject)) {
                for (const [functionName, info] of Object.entries(value)) {
                    assert.equal(info["Syntax"].startsWith("**"), true, `${functionName} has no valid Syntax`)
                    assert.equal(info["Syntax"].includes("\\{"), false, `${functionName} contains \\{`)
                }
            }
        });

        it('Check syntax deprecated', function () {
            assert.equal(syntaxObject != undefined, true)
            assert.equal(syntaxObject["collection"]["at()"]["deprecated"], true)
        });

        it('Check params', function () {
            for (const [key, value] of Object.entries(syntaxObject)) {
                for (const [functionName, info] of Object.entries(value)) {
                    if (Object.hasOwn(info, "Params")) {
                        for (const param of info["Params"]) {
                            if (param.length == 3) {
                                const hasAnArrow = param[2].includes("<-") || param[2].includes("->") || param[2].includes("<->")
                                assert.equal(hasAnArrow, true, `${functionName} has no valid arrow: ${param[2]}`)
                            }
                        }
                    }
                }
            }
        });

    });

});

describe("Test command line", function () {
    const folderPath = "./test/Resources/"
    const dest = "./test/OUTPUT/"

    before(function () {
        if (fs.existsSync(dest))
            rmDir(dest);
    });


    describe("Process settings", function () {
        before(async function () {
            let info = new settings.Settings();
            info.load({ "settings_type": 'build_array' }, path.join(folderPath, "Test_configuration/basic/"));
            await cmd.processSettingsMultipleFolder(info);
        });
        it("Check file exists", function () {
            assert.equal(fs.existsSync(path.join(dest, "test/Resources/Test_array/CollectionClass.md")), true)
        });
    });

    describe("Process settings i18n", function () {
        before(async function () {
            let info = new settings.Settings();
            info.load({ "settings_type": 'build_array_translate' }, path.join(folderPath, "Test_configuration/basic/"));
            await cmd.processSettingsMultipleFolder(info);
        });
        it("Check file exists", function () {
            assert.equal(fs.existsSync(path.join(dest, "test/Resources/i18n/es/Test_array/exclude/file.md")), false)
            assert.equal(fs.existsSync(path.join(dest, "test/Resources/i18n/fr/Test_array/exclude/file.md")), false)
            assert.equal(fs.existsSync(path.join(dest, "test/Resources/i18n/es/Test_array/Sample.md")), true)
            assert.equal(fs.existsSync(path.join(dest, "test/Resources/i18n/fr/Test_array/Sample.md")), true)
        });

        it("Check syntax exists", function () {
            assert.equal(fs.existsSync("./test/OUTPUT_SYNTAX/es.lproj/syntaxES.json"), true)
            assert.equal(fs.existsSync("./test/OUTPUT_SYNTAX/fr.lproj/syntaxFR.json"), true)
            const content = fs.readFileSync("./test/OUTPUT_SYNTAX/es.lproj/syntaxES.json", { encoding: "utf-8" });

            const syntax = JSON.parse(content)
            assert.equal(syntax["_command_"] === undefined, true)
        });
    });

    describe("Process settings i18n json", function () {
        before(async function () {
            let info = new settings.Settings();
            info.load({ "settings_type": 'build_array_translate' }, path.join(folderPath, "Test_configuration/basic/json"));
            await cmd.processSettingsMultipleFolder(info);
        });
        it("Check file exists", function () {
            assert.equal(fs.existsSync(path.join(dest, "test/Resources/i18n/es/Test_array/exclude/file.md")), false)
            assert.equal(fs.existsSync(path.join(dest, "test/Resources/i18n/fr/Test_array/exclude/file.md")), false)
            assert.equal(fs.existsSync(path.join(dest, "test/Resources/i18n/es/Test_array/Sample.md")), true)
            assert.equal(fs.existsSync(path.join(dest, "test/Resources/i18n/fr/Test_array/Sample.md")), true)
        });

        it("Check syntax exists", function () {
            assert.equal(fs.existsSync("./test/OUTPUT_SYNTAX/es.lproj/syntaxES.json"), true)
            assert.equal(fs.existsSync("./test/OUTPUT_SYNTAX/fr.lproj/syntaxFR.json"), true)
            const content = fs.readFileSync("./test/OUTPUT_SYNTAX/es.lproj/syntaxES.json", { encoding: "utf-8" });

            const syntax = JSON.parse(content)
            assert.equal(syntax["_command_"] === undefined, true)
        });
    });

    describe("Process settings language placeholders", function () {
        const workspaceRoot = path.join("test", "TMP_PLACEHOLDER_EXCLUDE");
        const sourceRoot = path.join(workspaceRoot, "source");
        const outputRoot = path.join(workspaceRoot, "output");
        const toPosix = (p) => p.split(path.sep).join("/");
        const language = "fr";
        const keepFile = "keep.md";
        const excludedFolder = `${language}_only`;
        const excludedFile = "excluded.md";

        beforeEach(function () {
            fs.rmSync(workspaceRoot, { recursive: true, force: true });
            fs.mkdirSync(path.join(sourceRoot, language, excludedFolder), { recursive: true });
            fs.writeFileSync(path.join(sourceRoot, language, keepFile), "# Keep file\n");
            fs.writeFileSync(path.join(sourceRoot, language, excludedFolder, excludedFile), "# Should be excluded\n");
            fs.mkdirSync(outputRoot, { recursive: true });
        });

        afterEach(function () {
            fs.rmSync(workspaceRoot, { recursive: true, force: true });
        });

        it("should honor placeholder substitutions inside exclude list", async function () {
            const info = new settings.Settings();
            info.set(settings.SETTINGS_KEY.PATH, `${toPosix(sourceRoot)}/%language%/`);
            info.set(settings.SETTINGS_KEY.OUTPUT, toPosix(outputRoot));
            info.set(settings.SETTINGS_KEY.LANGUAGES_LIST, [language]);
            info.set(settings.SETTINGS_KEY.EXCLUDE_LIST, ["%language%_only"]);
            info.set(settings.SETTINGS_KEY.SYNTAX_OUTPUT, "");
            info.set(settings.SETTINGS_KEY.WATCH, false);

            await cmd.processSettingsMultipleFolder(info);

            const processedBase = path.join(outputRoot, sourceRoot, language);
            const keepOutput = path.join(processedBase, keepFile);
            const excludedOutput = path.join(processedBase, excludedFolder, excludedFile);

            assert.equal(fs.existsSync(keepOutput), true, "Expected non-excluded file to be copied");
            assert.equal(fs.existsSync(excludedOutput), false, "Expected placeholder exclusion to prevent copy");
        });
    });

});


describe("Test log", function () {
    it("Log", function () {
        show(MESSAGE.ERROR, "Test")
        show(MESSAGE.WARNING, "Test")
        show(MESSAGE.INFORMATION, "Test")
        show(MESSAGE.ANY, "Test")
    });
});