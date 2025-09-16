/* Data models for charts */
var sparseChart = [Object, Object,...]

-- Each object
{
    color:'chosen color',
    key: 'To be shown at the top',
    values: [
        {
            series:'Index of the parent data it maps to. e.g for this is 0',
            size:'Size of the bubble',
            x:'position X',
            y: 'position Y'
        },
        {
            series:'Index of the parent data it maps to. e.g for this is 0',
            size:'Size of the bubble',
            x:'position X',
            y: 'position Y'
        },
        .....
    ]

}

**********************

var pieChart =  [
                     {
                       "label": "One",
                       "value" : 29.765957771107
                     } ,
                     {
                       "label": "Two",
                       "value" : 0
                     } ,
                     {
                       "label": "Three",
                       "value" : 32.807804682612
                     } ,
                     {
                       "label": "Four",
                       "value" : 196.45946739256
                     } ,
                     {
                       "label": "Five",
                       "value" : 0.19434030906893
                     } ,
                     {
                       "label": "Six",
                       "value" : 98.079782601442
                     } ,
                     {
                       "label": "Seven",
                       "value" : 13.925743130903
                     } ,
                     {
                       "label": "Eight",
                       "value" : 5.1387322875705
                     }
               ]
