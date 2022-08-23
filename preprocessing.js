#!/usr/bin/env node

const preproc = require("./lib/preprocessor")
const settings = require("./lib/settings")
const yargs = require('yargs');
const args = yargs.argv
const log = require('./lib/log')
const path = require('path')
const fs = require('fs')
const glob = require("glob");


function write(inPath, newContent) {
    fs.promises.mkdir(path.dirname(inPath), {recursive: true}).then(x => fs.promises.writeFile(inPath, newContent))
}

function Preprocess(inSettings)
{   
    let preprocessor = new preproc.Preprocessing(inSettings)
    return preprocessor.run().then( () => {
        if(inSettings.getString(settings.SETTINGS_KEY.SYNTAX).length > 0) {
            const c = preprocessor.getSyntaxObject()
            write(inSettings.get(settings.SETTINGS_KEY.SYNTAX), JSON.stringify(c, null, "\t"))
        }
    })
}


function preprocessMultipleFolders(inTargetPath, info) {

    return new Promise((resolve) => {
        let listPromises = [];
        let listLanguages = [];
        listLanguages = info.getArray(settings.SETTINGS_KEY.LANGUAGES_LIST);
        if(!listLanguages)
            listLanguages = []

        if(listLanguages.length > 0)
        {
            for(let language of listLanguages) {
                let targetPath = inTargetPath.replace(/%[a-zA-Z]*%/g, language)
    
                glob(targetPath, (error, folders)=> {
                    for (const folder of folders) {
                        let i = info.clone()
                        const syntaxOutput = i.getString(settings.SETTINGS_KEY.SYNTAX) + "syntax" + language.toUpperCase() + ".json"
                        const outputPath = path.join(i.getString(settings.SETTINGS_KEY.OUTPUT), folder) + path.sep
                        i.set(settings.SETTINGS_KEY.OUTPUT, outputPath)
                        i.set(settings.SETTINGS_KEY.PATH, folder + path.sep)
                        i.set(settings.SETTINGS_KEY.SYNTAX, path.join(outputPath, syntaxOutput))
                        i.set(settings.SETTINGS_KEY.LIST_ARGS, {"language":language})
            
                        listPromises.push(Preprocess(i))
                    }
                    Promise.all(listPromises).then(() => {resolve()})
                })
            }
        }
        else {
            let listPromises = [];
            glob(inTargetPath, (error, folders)=> {

                for(let folder of folders) {
                    let i = info.clone()

                    const outputPath = path.join(i.getString(settings.SETTINGS_KEY.OUTPUT), folder) + path.sep
                    i.set(settings.SETTINGS_KEY.OUTPUT, outputPath)
                    i.set(settings.SETTINGS_KEY.PATH, folder + path.sep)
                    const syntaxOutput = i.getString(settings.SETTINGS_KEY.SYNTAX) + "syntax" + "EN" + ".json";
                    i.set(settings.SETTINGS_KEY.SYNTAX, path.join(outputPath, syntaxOutput))

                    listPromises.push(Preprocess(i))
                }
                Promise.all(listPromises).finally(() => {resolve()})
            });

        }
    })
}

const info = new settings.Settings()
info.load(args)
let pathToProcess = info.getString(settings.SETTINGS_KEY.PATH);
if(pathToProcess.length > 0) {

    async function run(info) {
        await preprocessMultipleFolders(pathToProcess, info)
    }


    console.time("Preprocessing")
    run(info).then(() => {
        console.timeEnd("Preprocessing")
    })
}


exports.Preprocessing = preproc.Preprocessing