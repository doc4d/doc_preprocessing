const fs = require('fs')


const SETTINGS_KEY = {
    PATH : "path",
    CONFIG: "config",
    SYNTAX: "syntax",
    OUTPUT: "output",
    WATCH: "watch",
    SETTINGS: "settings"
}

class Settings
{
    constructor() {
        this._path = ""
        this._settings = new Object
    }

    has(inSetting) {
        return this._settings[inSetting] !== undefined
    }

    get(inSetting) {
        return this._settings[inSetting]
    }

    set(inSetting, inValue) {
        this._settings[inSetting] = inValue
    }

    getString(inSetting, inValue) {
        var v = this._settings[inSetting]
        return v == undefined ? undefined : v + inValue
    }

    getBoolean(inSetting) {
        return this._settings[inSetting] !== undefined && !!this._settings[inSetting]
    }

    clone() {
        var s = new Settings()
        s._settings = Object.assign({}, this._settings);
        return s;
    }

    load(inArgs) {
        this._path = inArgs.settings
        let obj = null
        if(fs.existsSync(this._path)) {
            obj = JSON.parse(fs.readFileSync(this._path, 'utf8'))
        }

        if(obj != null) {
            //fill values with JSON
            for (let [key, value] of Object.entries(obj)) {
                this._settings[key] = value
            }
        }

        //fill values with args
        for (let [key, value] of Object.entries(inArgs)) {
            if(key !== '_') {
                this._settings[key] = value
            }
        }
    }
}

exports.Settings = Settings
exports.SETTINGS_KEY = SETTINGS_KEY
