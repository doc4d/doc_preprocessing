#!/usr/bin/env node

const preproc = require("./lib/preprocessor")
const settings = require("./lib/settings")
const yargs = require('yargs');
const args = yargs.argv
const log = require('./lib/log')
const path = require('path')
const fs = require('fs')

function getDirectories(path) {
    return fs.readdirSync(path).filter(function (file) {
      return fs.statSync(path+'/'+file).isDirectory();
    });
  }

function write(inPath, newContent) {
    fs.promises.mkdir(path.dirname(inPath), {recursive: true}).then(x => fs.promises.writeFile(inPath, newContent))
}

function Preprocess(inSettings)
{   
    var preprocessor = new preproc.Preprocessing(inSettings)
    return preprocessor.run().then( () => {
        if(inSettings.getString(settings.SETTINGS_KEY.SYNTAX).length > 0) {
            const c = preprocessor.getSyntaxObject()
            write(inSettings.get(settings.SETTINGS_KEY.SYNTAX), JSON.stringify(c, null, "\t"))
        }
    })
}

function replaceStarWithFolder(inPaths, inFolder) {
    let startPath = inPaths[0]
    if(startPath[startPath.length -1 ] !== '/') {
        startPath +='/'
    }
    startPath += inFolder;
    startPath += inPaths[1]
    if(startPath[startPath.length -1 ] !== '/') {
        startPath +='/'
    }

    return startPath
}

var info = new settings.Settings()
info.load(args)
let pathToProcess = info.getString(settings.SETTINGS_KEY.PATH);

if(pathToProcess.length > 0) {

    async function run(info) {
        if(pathToProcess.indexOf("*") !== -1) {
            const paths = pathToProcess.split("*")
            rootPath = paths[0]
            if(paths.length == 2) {

                function preprocessMultipleFolders(inRootPath) {
                    return new Promise((resolve) => {
                        let listPromises = []
                        const folders = getDirectories(inRootPath)
                        for (const folder of folders) {
                            var i = info.clone()
                            const startPath = replaceStarWithFolder(paths, folder)
                            const syntaxOutput = i.getString(settings.SETTINGS_KEY.SYNTAX, "syntax" + folder.toUpperCase() + ".json")
                            const outputPath = i.getString(settings.SETTINGS_KEY.OUTPUT, '/' + folder + '/')
                            i.set(settings.SETTINGS_KEY.OUTPUT, outputPath)
                            i.set(settings.SETTINGS_KEY.PATH, startPath)
                            i.set(settings.SETTINGS_KEY.SYNTAX, syntaxOutput)
                            i.set(settings.SETTINGS_KEY.LIST_ARGS, {"language":folder})
            
                            listPromises.push(Preprocess(i))
                        }
                        Promise.all(listPromises).then(() => {resolve()})
                    })
                }
                await preprocessMultipleFolders(rootPath)
                
            }
            else {
                log.show(log.MESSAGE.ERROR, "Too many *, only one is supported")
            }
    
        }
        else {
            const syntaxOutput = info.getString(settings.SETTINGS_KEY.SYNTAX, "syntaxEN.json")
            info.set(settings.SETTINGS_KEY.SYNTAX, syntaxOutput)
    
            await Preprocess(info)
        }
    }


    console.time("Preprocessing")
    run(info).then(() => {
        console.timeEnd("Preprocessing")
    })

}


exports.Preprocessing = preproc.Preprocessing