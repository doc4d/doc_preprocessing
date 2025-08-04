

module.exports = {
    default: {
        "path": "test/Resources/Test_Ref/",
        "verbose": false,
        "syntax_escape_list": [
            {
                "from": "&rarr;",
                "to": "->"
            },
            {
                "from": "&larr;",
                "to": "<-"
            },
            {
                "from": "&harr;",
                "to": "<->"
            },
            {
                "from": "&#8594;",
                "to": "->"
            },
            {
                "from": "&#8592;",
                "to": "<-"
            },
            {
                "from": "&#8596;",
                "to": "<->"
            },
            {
                "from": "&#8596;",
                "to": "<->"
            }
        ],
        "include_escape_list": [
            {
                "from": "|",
                "to": "&#124;"
            }
        ]
    },
    build_array: {
        "path": "test/Resources/Test_array/",
        "output": "./test/OUTPUT"
    },
    build_array_translate: {
        path: "test/Resources/i18n/%language%/",
        output: "./test/OUTPUT",
        exclude_list: [
            "Test_array/exclude"
        ],
        languages: [
            "es",
            "fr"
        ],
        syntax_output: "./test/OUTPUT_SYNTAX/%language%.lproj/syntax%LANGUAGE%.json",
        syntax_pretty: true
    },
    build_syntax: {
        "path": "./docs/",
        "exclude_list": [
            "ViewPro"
        ],
        "syntax_output": "./syntax/en.lproj/syntaxEN.json",
        "config": "preprocessing.conf",
        "syntax_only": true,
        "syntax_pretty": true
    },
    "build_syntax_translated": {
        "path": "./i18n/%language%/docusaurus-plugin-content-docs/current/",
        "languages": [
            "de",
            "es",
            "fr",
            "ja",
            "pt"
        ],
        "exclude_list": [
            "ViewPro"
        ],
        "syntax_output": "./syntax/%language%.lproj/syntax%LANGUAGE%.json",
        "config": "../../../../docs/preprocessing.conf",
        "syntax_only": true,
        "syntax_pretty": true
    },
    "build_syntax_viewPro": {
        "path": "./docs/ViewPro/",
        "syntax_output": "./syntax_viewPro/en.lproj/syntaxEN.json",
        "config": "../preprocessing.conf",
        "syntax_only": true,
        "syntax_pretty": true
    },
    "build_syntax_viewPro_translated": {
        "path": "./i18n/%language%/docusaurus-plugin-content-docs/current/ViewPro/",
        "languages": [
            "de",
            "es",
            "fr",
            "ja",
            "pt"
        ],
        "syntax_output": "./syntax_viewPro/%language%.lproj/syntax%LANGUAGE%.json",
        "config": "../../../../../docs/preprocessing.conf",
        "syntax_only": true,
        "syntax_pretty": true
    }
}