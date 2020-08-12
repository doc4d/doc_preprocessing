var {PreprocessorInstruction, TYPE} = require("./preprocessorInstruction")
const log = require("./log.js")

class PreprocessorRef extends PreprocessorInstruction {

    constructor() {
        super()
        this.content = ""
        this._id = ""
        this._filePath = ""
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

    set filePath(inFilePath) {
        this._filePath = inFilePath
    }

    get filePath() {
        return this._filePath
    }

    resolve(inContent) {
        this.content = inContent.substr(this._start, this._end - this._start)
    }
}

class REFManager {
    constructor() {
        this._ref = new Map()
    }
    push(inRef) {
        if(!this._ref.has(inRef.ID)) {
            this._ref.set(inRef.ID, inRef)
        }
        else {
            log.show(log.MESSAGE.WARNING, "The reference \'" + inRef.ID + "\' located in " + inRef.filePath +  " is already used in " + this._ref.get(inRef.ID).filePath)
        }
    }

    getContentFromID(inID) {
        if(this._ref.has(inID)) {
            return {content:this._ref.get(inID).content, error:true}
        }
        return {content:"",error:false};
    }

    formatToJSON(withDelimiter, inHaveCharacter) {
        //console.log(this._ref)
        var json = {}
        for (var entry of this._ref.entries()) {
            var key = entry[0],
                value = entry[1].content;
            if(key[0]!==inHaveCharacter) continue
            key = key.substring(1)
            var splitID = key.split(withDelimiter)
            var currentJSON = json;
            var lastID = ""
            for (let i = 0; i < splitID.length - 1; i++) {
                if(!(splitID[i] in currentJSON)) {
                    currentJSON[splitID[i]] = {}
                }
                currentJSON = currentJSON[splitID[i]]
            }
            lastID = splitID[splitID.length - 1]
            //console.log(currentJSON + " " + splitID[splitID.length - 1])
            
            function jsonEscape(str)  {
                str = str.replace(/(<!--)(.*?)(-->)/g, "")
                                    .replace(/\r\n/g, "\n")
                                    .replace(/\r/g, "\n")
                                    .replace(/\\n/g, "\\n")
                                      .replace(/\\'/g, "\\'")
                                      .replace(/\\"/g, '\\"')
                                      .replace(/\\&/g, "\\&")
                                      .replace(/\\r/g, "\\r")
                                      .replace(/\\t/g, "\\t")
                                      .replace(/\\b/g, "\\b")
                                      .replace(/\\f/g, "\\f");
                if(str[0] == '\n') str = str.substr(1)
                if(str.slice(-1) == '\n') str = str.slice(0, -1)
               // var str = '\"' + str + '\"';
                return str
            }
            var content = jsonEscape(value.trim())
            
            if(content[0] == '|') {
                
                var lines = content.split('\n')
                
                var titles = []
                for (let i = 0; i < lines.length; i++) {
                    var columns = lines[i].split('|')
                    var columns = columns.filter(function(v, index, array) {
                        return !((index == 0 || index == array.length - 1) && v =='')
                    })


                    if( i == 0) {
                        titles = columns
                        if(titles.length <= 1)
                            break
                        currentJSON[lastID] = []
                        
                        for (let j = 0; j < titles.length; j++) {
                            if(titles[j] === "")
                                titles[j] = j.toString()
                        }
                    }
                    else if(i == 1) {}
                    else {
                        var obj = {}
                        for (let j = 0; j < columns.length; j++) {
                            if(j < titles.length) {
                                obj[titles[j]] = columns[j].trim()
                            }
                        }
                        currentJSON[lastID].push(obj)
                    }
                    
                }
            }
            else {
                try {
                    currentJSON[lastID] = content
                }
                catch(e)
                {

                }
            }
        }
        return json
    }
}

exports.PreprocessorRef = PreprocessorRef
exports.REFManager = REFManager