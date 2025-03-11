#!/usr/bin/env node

const cmd = require("./lib/processCommandLine")
const settings = require("./lib/settings")
const yargs = require('yargs');
const args = yargs.argv

const info = new settings.Settings()
info.load(args)
cmd.processSettingsMultipleFolder(info);
