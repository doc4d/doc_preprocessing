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
    preprocessor.run()

    if(inSettings.has(settings.SETTINGS_KEY.SYNTAX)) {
        const c = preprocessor.getSyntaxObject()
        write(inSettings.get(settings.SETTINGS_KEY.SYNTAX), JSON.stringify(c, null, "\t"))
    }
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

if(args.path) {
    console.time("Preprocessing")
    let pathToProcess = info.get(settings.SETTINGS_KEY.PATH)
    let config = info.has(settings.SETTINGS_KEY.CONFIG) ? info.get(settings.SETTINGS_KEY.CONFIG) : "";
    info.set(settings.SETTINGS_KEY.CONFIG, config)

    if(pathToProcess.indexOf("*") !== -1)
    {
        const paths = pathToProcess.split("*")
        rootPath = paths[0]
        if(paths.length == 2) {
            const folders = getDirectories(rootPath)
            folders.forEach(element => {
                var i = info.clone()
                const startPath = replaceStarWithFolder(paths, element)
                const syntaxOutput = i.getString(settings.SETTINGS_KEY.SYNTAX, "syntax" + element.toUpperCase() + ".json")
                const outputPath = i.getString(settings.SETTINGS_KEY.OUTPUT, '/' + element + '/')
                i.set(settings.SETTINGS_KEY.OUTPUT, outputPath)
                i.set(settings.SETTINGS_KEY.PATH, startPath)
                i.set(settings.SETTINGS_KEY.SYNTAX, syntaxOutput)

                Preprocess(i)
            });
        }
        else {
            log.show(log.MESSAGE.ERROR, "Too many *, only one is supported")
        }

    }
    else {
        const syntaxOutput = info.getString(settings.SETTINGS_KEY.SYNTAX, "syntaxEN.json")
        info.set(settings.SETTINGS_KEY.SYNTAX, syntaxOutput)

        Preprocess(info)
    }
    console.timeEnd("Preprocessing")
}



exports.Preprocessing = preproc.Preprocessing