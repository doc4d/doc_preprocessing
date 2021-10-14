#!/usr/bin/env node

const preproc = require("./lib/preprocessor")
const args = require('yargs').argv;
const log = require('./lib/log')
var path = require('path')

const fs = require('fs')
function getDirectories(path) {
    return fs.readdirSync(path).filter(function (file) {
      return fs.statSync(path+'/'+file).isDirectory();
    });
  }

function write(inPath, newContent) {
    fs.promises.mkdir(path.dirname(inPath), {recursive: true}).then(x => fs.promises.writeFile(inPath, newContent))
}
let watch = args.watch !== undefined

if(args.path) {
    console.time("Preprocessing")
    let path = args.path
    let starIndex = path.indexOf("*")
    let output = args.output
    let config = args.config != undefined ? args.config : "";

    if(starIndex !== -1)
    {
        const paths = path.split("*")
        if(paths.length == 2) {
            const folders = getDirectories(paths[0])
            folders.forEach(element => {
                let startPath = paths[0]
                if(startPath[startPath.length -1 ] !== '/')
                {
                    startPath+='/'
                }
                startPath += element;
                startPath += paths[1]
                if(startPath[startPath.length -1 ] !== '/')
                {
                    startPath+='/'
                }
                var preprocessor = new preproc.Preprocessing(startPath, output + '/' + element + '/', config)
                preprocessor.Watch = watch
                if(output == undefined) {
                    preprocessor.collect()
                } else {
                    preprocessor.run()
                }
    
                if(args.syntax != undefined && !watch)
                {
                    let c = preprocessor.getSyntaxObject()
                    var dir = typeof(args.syntax) === "string" ? args.syntax.replace('*', element): ""
                    write(dir + "syntax" + element.toUpperCase() + ".json", JSON.stringify(c, null, "\t"))
                }
            });
        }
        else
        {
            log.show(log.MESSAGE.ERROR, "Too many *, only one is supported")
        }

    }
    else
    {
        var preprocessor = new preproc.Preprocessing(args.path, output, config)
        preprocessor.Watch = watch

        if(output == undefined) {
            preprocessor.collect()
        } else {
            preprocessor.run()
        }

        if(args.syntax && !watch)
        {
            let c = preprocessor.getSyntaxObject()
            var dir = typeof(args.syntax) === "string" ? args.syntax: ""
            write(dir + "syntaxEN.json", JSON.stringify(c, null, "\t"), 'utf8')
        }
    }
    console.timeEnd("Preprocessing")
}



exports.Preprocessing = preproc.Preprocessing