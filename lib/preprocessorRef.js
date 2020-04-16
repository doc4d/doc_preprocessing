var {PreprocessorInstruction, TYPE} = require("./preprocessorInstruction")

class PreprocessorRef extends PreprocessorInstruction {

    constructor() {
        super()
        this.content = ""
        this._id = ""
        this._fileName = ""
    }

    getType() {
        return TYPE.REF
    }

    set ID(inID) {
        this._id = inID
    }

    get ID() {
        return this._id
    }

    set filename(inFilename) {
        this._fileName = inFilename
    }

    get filename() {
        return this._fileName
    }

    resolve(inContent) {
        this.content = inContent.substr(this._start, this._end - this._start)
    }
}

class REFManager {
    constructor() {
        this._ref = []
    }
    push(inRef) {
        this._ref.push(inRef)
    }

    getContentFromID(inID) {
        let values = inID.split('.')
        let fileName = ""
        let ID = inID
        if(values.length > 1) {
            fileName = values[0]
            ID = values[1]
        }

        for(let ref of this._ref) {
            if(ref.ID === ID) {
                if(fileName === "" || fileName == ref.filename) {
                    return ref.content 
                }
            }
        }
        return ""
    }
}

exports.PreprocessorRef = PreprocessorRef
exports.REFManager = REFManager