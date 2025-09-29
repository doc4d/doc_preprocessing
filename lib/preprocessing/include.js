var {Instruction, TYPE} = require("./instruction")

class Include extends Instruction {

    constructor(inPath) {
        super()
        this._path = inPath
    }

    getType() {
        return TYPE.INCLUDE
    }

    get path() {
        return this._path
    }
}

class IncludeManager {
    constructor() {
        this._includes = []
    }
    push(inInclude) {
        this._includes.push(inInclude)
    }
}

exports.Include = Include
exports.IncludeManager = IncludeManager