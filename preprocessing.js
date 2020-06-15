#!/usr/bin/env node

const preproc = require("./lib/preprocessor")
const args = require('yargs').argv;
const log = require('./lib/log')
if(args.path && args.output) {
    var preprocessor = new preproc.Preprocessing(args.path, args.output)
    preprocessor.run()
}
else if(args.path && args.force) {
    var preprocessor = new preproc.Preprocessing(args.path, args.path)
    preprocessor.run()
}
else {
    log.show(log.MESSAGE.ERROR, "Options not recognized")
}