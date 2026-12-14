/**
 * @título
 * FILTRO ESPACIAL DE PÉRDIDA Y VEGETACIÓN SECUNDARIA
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Pérdida de vegetación y vegetación secundaria
 *
 * @Descripción
 * Aplica un filtro espacial a los productos de pérdida de vegetación y vegetación secundaria y exporta
 * la versión resultante.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - asset {String}: Ruta del recurso utilizado como entrada o destino del procesamiento.
 *   - outputAsset {String}: Ruta del recurso utilizado como entrada o destino del procesamiento.
 *   - referenceClassificationAsset {String}: Ruta de la clasificación de referencia.
 *   - biomesAsset {String}: Ruta de los límites de biomas.
 *   - inputVersion {String}: Versión del producto de entrada.
 *   - outputVersion {String}: Versión del producto de salida.
 *   - minConnectedPixels {Number}: Umbral de tamaño de los grupos de píxeles del filtro espacial.
 *   - exceptionMinConnectedPixels {Number}: Umbral de tamaño de grupo para los años de excepción.
 *   - years {Array}: Año o años seleccionados para visualizar o analizar.
 *   - exceptionYears {Array}: Años con un umbral espacial específico.
 *   - outputProperties {Object}: Metadatos del producto exportado.
 *   - transitions {Object}: Parámetros de visualización del producto.
 *
 * @notas_adicionales
 * Este script conserva rutas y versiones históricas de sus insumos; verifique la colección de entrada
 * antes de ejecutarlo.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Desconocido
 *
 * @versión
 * Colección 4
 */

/**
 * CARGA Y PREPARACIÓN DE CLASIFICACIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

var asset              = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/PRODUCTS/SECONDARY-VEGETATION/loss-natural-vegetation-secondary-vegetation';  //  Ruta del recurso utilizado como entrada o destino del procesamiento.
var assetOutput        = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/PRODUCTS/SECONDARY-VEGETATION/loss-natural-vegetation-secondary-vegetation-ft';  //  Ruta de destino de los resultados.
var assetclasif        = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/integracion-pais/PERU-6';  //  Ruta de la clasificación de referencia.
var assetBiomas        = "projects/mapbiomas-raisg/MAPBIOMAS-PERU/DATOS-AUXILIARES/ESTADISTICAS/COLECCION2/bioma-pais-raster";  //  Ruta del ráster de biomas.

var inputVersion       = '2';   //  Versión del producto de entrada.
var outputVersion      = '21';  //  Versión del producto de salida.

var groupSize          = 5;  // 1 ha
//  var groupSize = 23; // 2 ha
//  var groupSize = 34; // 3 ha
var groupSizeException = 5;  // 3 ha

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Años que se utilizarán en el análisis.
var years              = [
    // 1985, 1986,
    // 1987, 1988, 1989, 1990,
    // 1991, 1992, 1993, 1994,
    // 1995, 1996, 1997, 1998,
    1999, 2000, 2001, 2002,
    2003, 2004, 2005, 2006,
    2007, 2008, 2009, 2010,
    2011, 2012, 2013, 2014,
    2015, 2016, 2017, 2018,
    2019, 2020, 2021, 2022,
    2023, 2024
];

var SelecBandNames     = ee.List(
    years.map(
        //  Función que construye el nombre de la banda classification_AAAA.
        function (year) {
            return 'classification_' + String(year);
        }
    )
);

var integrated         = ee.Image(assetclasif).select(SelecBandNames);

//  Años que recibirán el tratamiento de excepción.
var yearsException     = [
    // 2023
    2024
];

var properties         = {  //  Propiedades del producto
    "description"   : "loss-natural-vegetation-secondary-vegetation\n" +
        "Version with 2ha accumulated spatial filter with adjustment for the last year\n" +
        "## 1. Data description:\n " +
        "   * Integration version: " + inputVersion + "\n" +
        "   * Product version: " + outputVersion + "\n",
    "version"       : outputVersion,
    "territory"     : "PERU",
    "collection_id" : 2.0,
    "source"        : "IBC",
    "theme"         : "loss-natural-vegetation-secondary-vegetation"
};

/*
 * @procesamiento
 * El flujo de procesamiento incluye:
 *
 * 1. Cargar los productos de transición y la clasificación de referencia.
 * 2. Preparar las máscaras de pérdida y vegetación secundaria.
 * 3. Calcular la conectividad de los parches y aplicar los umbrales de tamaño.
 * 4. Aplicar el tratamiento específico de los años de excepción.
 * 5. Combinar los resultados filtrados y preparar las salidas por territorio o carta.
 * 6. Crear las tareas de exportación de rásteres como recursos, según las opciones implementadas en el
 *    script.
 */

var biomas = ee.Image(assetBiomas);

var coll_transitions = ee.ImageCollection(asset)
             .filter(ee.Filter.eq('version', inputVersion))
// .min();
print(coll_transitions)

var NO_AMAZONIA = coll_transitions.filter(ee.Filter.eq('region', 'NO-AMAZONIA')).min().updateMask(biomas.neq(4))
var AMAZONIA = coll_transitions.filter(ee.Filter.eq('region', 'AMAZONIA')).min().updateMask(biomas.eq(4)) 

var transitions = AMAZONIA.blend(NO_AMAZONIA);

//  var transitions = ee.ImageCollection(asset)
// .filter(ee.Filter.eq('version', inputVersion))
// .min();

print(transitions);

var visTransitions = {
    min: 0,
    max: 7,
    format: 'png',
    bands: 'classification_2024',
    palette: [
        '#ffffff',  // [0] Sin datos
        '#faf5d1',  // [1] Antrópico
        '#3f7849',  // [2] Vegetación primaria
        '#5bcf20',  // [3] Vegetación secundaria
        '#ea1c1c',  // [4] Pérdida de vegetación primaria
        '#b4f792',  // [5] Recuperación de vegetación secundaria
        '#fe9934',  // [6] Pérdida de vegetación secundaria
        '#303149',  // [7] Otras transiciones
    ]
};

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(transitions, visTransitions, 'transitions');

var dfMask = years.map(
    //  Función que convierte las transiciones 4 y 6 en una máscara binaria anual de pérdida.
    function (year) {
        var band = 'classification_' + year.toString();

        var dfYear = transitions.select(band)
            .remap([4, 6], [1, 1], 0);

        return dfYear.rename(band);
    }
);

dfMask = ee.Image(dfMask).reduce(ee.Reducer.anyNonZero());
//  Map.addLayer(dfMask)

var svMask = years.map(
    //  Función que convierte las transiciones 3 y 5 en una máscara binaria anual de vegetación secundaria.
    function (year) {
        var band = 'classification_' + year.toString();

        var svYear = transitions.select(band)
            .remap([3, 5], [1, 1], 0);

        return svYear.rename(band);
    }
);

svMask = ee.Image(svMask).reduce(ee.Reducer.max());

var dfMaskException = yearsException.map(
    //  Función que convierte las transiciones 4 y 6 en una máscara binaria anual de pérdida.
    function (year) {
        var band = 'classification_' + year.toString();

        var dfYear = transitions.select(band)
            .remap([4, 6], [1, 1], 0);

        return dfYear.rename(band);
    }
);

dfMaskException = ee.Image(dfMaskException).reduce(ee.Reducer.anyNonZero());
var dfConnected = dfMask.selfMask()
    .connectedPixelCount({
        maxSize: 100,
        eightConnected: true
    });
//  Map.addLayer(dfConnected)

var svConnected = svMask.selfMask()
    .connectedPixelCount({
        maxSize: 100,
        eightConnected: true
    });

var dfConnectedException = dfMaskException.selfMask()
    .connectedPixelCount({
        maxSize: 100,
        eightConnected: true
    });
//  dfConnected = dfConnected.reproject('epsg:4326', null, 30);
//  svConnected = svConnected.reproject('epsg:4326', null, 30);
//  dfConnectedException = dfConnectedException.reproject('epsg:4326', null, 30);

var transitionsFt = transitions;

transitionsFt = transitionsFt.where(dfConnected.lte(groupSize).and(transitionsFt.eq(4)), 7)
transitionsFt = transitionsFt.where(dfConnected.lte(groupSize).and(transitionsFt.eq(6)), 7)
transitionsFt = transitionsFt.where(svConnected.lte(groupSize).and(transitionsFt.eq(3)), 7)
transitionsFt = transitionsFt.where(svConnected.lte(groupSize).and(transitionsFt.eq(5)), 7);

//  Aplica las excepciones de los últimos años.
var transitionsException = yearsException.map(
    //  Función que reclasifica a 7 los parches pequeños de las transiciones 4 y 6.
    function (year) {
        var band = 'classification_' + year.toString();

        var transitionsYear = transitionsFt.select(band);

        transitionsYear = transitionsYear.where(dfConnectedException.lte(groupSizeException).and(transitionsYear.eq(4)), 7);
        transitionsYear = transitionsYear.where(dfConnectedException.lte(groupSizeException).and(transitionsYear.eq(6)), 7);

        return transitionsYear;
    }
);

transitionsException = ee.Image(transitionsException);

print('transitionsException', transitionsException);

Map.addLayer(transitionsFt, visTransitions, 'transitions ft spatial');
Map.addLayer(transitionsException, visTransitions, 'transitions Exception');

//  Añade a las bandas la excepción de transiciones.
transitionsFt = transitionsFt.addBands(transitionsException, null, true);

Map.addLayer(dfConnected.gte(groupSize).selfMask(), {
    min: 0,
    max: 1,
    format: 'png',
    palette: [
        '#0c003d',
        '#000000',
    ]
},
    "dfConnected",
    false,
    0.4
);

Map.addLayer(svConnected.gte(groupSize).selfMask(), {
    min: 0,
    max: 1,
    format: 'png',
    palette: [
        '#0c003d',
        '#000000',
    ]
},
    "svConnected",
    false,
    0.4
);

//  Map.setCenter(-53.3823, -30.71923, 13);

var assetGrids = 'projects/mapbiomas-raisg/DATOS_AUXILIARES/VECTORES/grid-world';

var grids = ee.FeatureCollection(assetGrids);

var gridNames = [
  "SA-17",
  "SA-18",
  "SA-19",
  "SB-17",
  "SB-18",
  "SB-19",
  "SC-17",
  "SC-18",
  "SC-19",
  "SD-18",
  "SD-19",
  "SE-18",
  "SE-19",
];

gridNames.forEach(
    //  Función que crea la exportación de transiciones para la carta con una zona de influencia de 300 metros.
    function (gridName) {
        var grid = grids.filter(ee.Filter.stringContains('name', gridName))

        Export.image.toAsset({
            image: transitionsFt.set(properties),
            description: gridName + "-" + outputVersion,
            assetId: assetOutput + "/" + gridName + "-" + outputVersion,
            pyramidingPolicy: {
                '.default': 'mode'
            },
            region: grid.geometry().buffer(300).bounds(),
            scale: 30,
            maxPixels: 1e13
        });
    }
);

var deforestationHistory = years.map(
    //  Función que codifica el año y el tipo de pérdida como año * 10 más el código de transición.
    function (year) {
        var band = 'classification_' + year.toString();

        var deforestationYear = transitions.select(band)
            .remap(
                [
                    4,
                    6,
                ],
                [
                    year * 10 + 4,
                    year * 10 + 6,
                ]);

        return deforestationYear.rename(band);
    }
);

deforestationHistory = ee.Image(deforestationHistory).reduce(ee.Reducer.min());

var visDefoerstation = {
    min: 19990,
    max: 20246,
    format: 'png',
    palette: [
        '#fcebff',
        '#c05bd2',
        '#5a005c',
    ]
};

Map.addLayer(deforestationHistory, visDefoerstation, 'Deforestation history');

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  CON FILTRO
var deforestationHistory2 = years.map(
    //  Función que codifica el año y el tipo de pérdida como año * 10 más el código de transición.
    function (year) {
        var band = 'classification_' + year.toString();
        
        var deforestationYear = transitionsFt.select(band)
            .remap(
                [
                    4,
                    6,
                ],
                [
                    year * 10 + 4,
                    year * 10 + 6,
                ]);

        return deforestationYear.rename(band);
    }
);

deforestationHistory2 = ee.Image(deforestationHistory2).reduce(ee.Reducer.min());
Map.addLayer(deforestationHistory2, visDefoerstation, 'Deforestation history filspacial');

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Importación de módulos
var palette = require('users/mapbiomas/modules:Palettes.js').get('classification9');
var transitionsPalette = [
    '#ffffff',  // [0] Sin datos
    '#faf5d1',  // [1] Antrópico
    '#3f7849',  // [2] Vegetación primaria
    '#5bcf20',  // [3] Vegetación secundaria
    '#ea1c1c',  // [4] Pérdida de vegetación primaria
    '#b4f792',  // [5] Recuperación de vegetación secundaria
    '#fe9934',  // [6] Pérdida de vegetación secundaria
    '#303149',  // [7] Otras transiciones
];

//  Añadimos una leyenda para visualizar
var legend = ui.Panel({
  style: {
    position: 'bottom-left',
    padding: '8px 15px'
  }
});
 
var legendTitle = ui.Label({
  value: 'Leyenda',
  style: {
    fontWeight: 'bold',
    fontSize: '18px',
    margin: '0 0 4px 0',
    padding: '0'
    }
});
var legendDesc = ui.Label({
  value: '--------',
  style: {
    //  fontWeight: 'bold',
    fontSize: '12px',
    margin: '0 0 4px 0',
    padding: '0'
    }
});
 
legend.add(legendTitle);
legend.add(legendDesc);
/**
 * Función que construye una fila de leyenda con una muestra de color y su etiqueta.
 *
 * @param {string} color - Color de la muestra de leyenda en el formato usado por el panel.
 * @param {string} name - Texto mostrado en el gráfico o la leyenda.
 * @returns {ui.Panel} Fila de leyenda con color y texto.
 */
var makeRow = function(color, name) {
       var colorBox = ui.Label({ 
        style: {
          backgroundColor: '#' + color,
          fontSize: '10px',
          padding: '6px',
          margin: '0 0 4px 0'
        }
      });
 
var description = ui.Label({
        value: name,
        style: {
          margin: '0 0 4px 6px',
          fontSize: '12px',
        }
      });
      return ui.Panel({
        widgets: [colorBox, description],
        layout: ui.Panel.Layout.Flow('horizontal')
      });
};

var Elemento =[
    ['ffffff', '[0] No data'],
    ['faf5d1', '[1] Antrópico'],
    ['3f7849', '[2] Veg. Primária'],
    ['5bcf20', '[3] Veg. Secundária'],
    ['ea1c1c', '[4] Supressão Veg. Primária'],
    ['b4f792', '[5] Recuperação para Veg. Secundária'],
    ['fe9934', '[6] Supressão Veg. Secundária'],
    ['303149', '[7] Outras transições'],
  ]
//  Función que añade a la leyenda la fila de color y etiqueta.
Elemento.forEach(function(ele){
  legend.add(makeRow(ele[0], ele[1]))
})

Map.add(legend);

/**
 *
 */
var Chart = {

    options: {
        'title': 'Inspector',
        'legend': 'none',
        'chartArea': {
            left: 30,
            right: 2,
        },
        'titleTextStyle': {
            color: '#ffffff',
            fontSize: 10,
            bold: true,
            italic: false
        },
        'tooltip': {
            textStyle: {
                fontSize: 10,
            },
          //  isHtml: true
        },
        'backgroundColor': '#21242E',
        'pointSize': 6,
        'crosshair': {
            trigger: 'both',
            orientation: 'vertical',
            focused: {
                color: '#dddddd'
            }
        },
        'hAxis': {
            //  Title: 'Date', // Modifique esto aquí.
            slantedTextAngle: 90,
            slantedText: true,
            textStyle: {
                color: '#ffffff',
                fontSize: 8,
                fontName: 'Arial',
                bold: false,
                italic: false
            },
            titleTextStyle: {
                color: '#ffffff',
                fontSize: 10,
                fontName: 'Arial',
                bold: true,
                italic: false
            },
            viewWindow: {
                max: 39,
                min: 0
            },
            gridlines: {
                color: '#21242E',
                interval: 1
            },
            minorGridlines: {
                color: '#21242E'
            }
        },
        'vAxis': {
            title: 'Class',  //  Modifique esto aquí.
            textStyle: {
                color: '#ffffff',
                fontSize: 10,
                bold: false,
                italic: false
            },
            titleTextStyle: {
                color: '#ffffff',
                fontSize: 10,
                bold: false,
                italic: false
            },
            viewWindow: {
                max: 62,
                min: 0
            },
            gridlines: {
                color: '#21242E',
                interval: 2
            },
            minorGridlines: {
                color: '#21242E'
            }
        },
        'lineWidth': 0,
        // 'width': '300px',
        'height': '150px',
        'margin': '0px 0px 0px 0px',
        'series': {
            0: { color: '#21242E' }
        },

    },

    assets: {
        image: integrated,
        imagef: transitionsFt  // Transiciones
    },

    data: {
        image: null,
        imagef: null,
        point: null
    },

    legend: {
        0: { 'color': palette[0], 'name': 'Ausência de dados' },
        3: { 'color': palette[3], 'name': 'Formação Florestal' },
        4: { 'color': palette[4], 'name': 'Formação Savânica' },
        5: { 'color': palette[5], 'name': 'Mangue' },
        6: { 'color': palette[6], 'name': 'Campo Alagado e Área Pantanosa' },
        49: { 'color': palette[49], 'name': 'Restinga Florestal' },
        11: { 'color': palette[11], 'name': 'Área Úmida Natural não Florestal' },
        12: { 'color': palette[12], 'name': 'Formação Campestre' },
        32: { 'color': palette[32], 'name': 'Apicum' },
        29: { 'color': palette[29], 'name': 'Afloramento Rochoso' },
        50: { 'color': palette[50], 'name': 'Restinga Herbácea/Arbustiva' },
        13: { 'color': palette[13], 'name': 'Outra Formação não Florestal' },
        18: { 'color': palette[18], 'name': 'Agricultura' },
        39: { 'color': palette[39], 'name': 'Soja' },
        20: { 'color': palette[20], 'name': 'Cana' },
        40: { 'color': palette[40], 'name': 'Arroz' },
        62: { 'color': palette[62], 'name': 'Algodão' },
        41: { 'color': palette[41], 'name': 'Outras Lavouras Temporárias' },
        46: { 'color': palette[46], 'name': 'Café' },
        47: { 'color': palette[47], 'name': 'Citrus' },
        48: { 'color': palette[48], 'name': 'Outras Lavaouras Perenes' },
        35: { 'color': palette[35], 'name': 'Palma' },
        9: { 'color': palette[9], 'name': 'Silvicultura' },
        15: { 'color': palette[15], 'name': 'Pastagem' },
        21: { 'color': palette[21], 'name': 'Mosaico de Usos, Áreas abandonadas' },
        22: { 'color': palette[22], 'name': 'Área não Vegetada' },
        23: { 'color': palette[23], 'name': 'Praia e Duna' },
        24: { 'color': palette[24], 'name': 'Infraestrutura Urbana' },
        30: { 'color': palette[30], 'name': 'Mineração' },
        25: { 'color': palette[25], 'name': 'Outra Área não Vegetada' },
        33: { 'color': palette[33], 'name': 'Rio, Lago e Oceano' },
        31: { 'color': palette[31], 'name': 'Aquicultura' },
    },

    legendDeforestation: {
        0: { 'color': transitionsPalette[0], 'name': 'Sem informação' },
        1: { 'color': transitionsPalette[1], 'name': 'Antrópico' },
        2: { 'color': transitionsPalette[2], 'name': 'Veg. Primária' },
        3: { 'color': transitionsPalette[3], 'name': 'Veg. Secundária' },
        4: { 'color': transitionsPalette[4], 'name': 'Supressão Veg. Primária' },
        5: { 'color': transitionsPalette[5], 'name': 'Recuperação para Veg. Secundária' },
        6: { 'color': transitionsPalette[6], 'name': 'Supressão Veg. Secundária' },
        7: { 'color': transitionsPalette[7], 'name': 'Outras transições' },
    },

    /**
     * Función que asigna las imágenes de clasificación y transiciones al estado del inspector Chart.
     *
     * Dependencias externas: Chart, integrated, transitionsFt.
     *
     * @returns {void} No devuelve un valor; aplica las acciones descritas.
     */
    loadData: function () {
        Chart.data.image = integrated;
        Chart.data.imagef = transitionsFt;  // Transiciones
    },

    /**
     * Función que carga los datos y activa la interfaz del inspector temporal.
     *
     * Dependencias externas: Chart.
     *
     * @returns {void} No devuelve un valor; aplica las acciones descritas.
     */
    init: function () {
        Chart.loadData();
        Chart.ui.init();
    },

    /**
     * Función que extrae los valores de la imagen en los puntos a escala de 30 metros.
     *
     * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
     * @param {ee.FeatureCollection} points - Entidades o puntos que se exportan, visualizan o
     * muestrean.
     * @returns {ee.FeatureCollection} Colección de entidades resultante del cálculo o muestreo.
     */
    getSamplePoint: function (image, points) {

        var sample = image.sampleRegions({
            'collection': points,
            'scale': 30,
            'geometries': true,
            'tileScale': 8
        });

        return sample;
    },

    ui: {

        /**
         * Función que inicializa el formulario y registra la inspección mediante clic en el mapa.
         *
         * Dependencias externas: Chart.
         *
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        init: function () {

            Chart.ui.form.init();
            Chart.ui.activateMapOnClick();

        },

        /**
         * Función que registra el clic del mapa para inspeccionar las series y mostrar las coordenadas.
         *
         * Dependencias externas: Chart.
         *
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        activateMapOnClick: function () {

            Map.onClick(
                //  Función que muestrea el punto del clic y actualiza los inspectores de clases y
                //  transiciones.
                function (coords) {
                    var point = ee.Geometry.Point(coords.lon, coords.lat);

                    var bandNames = Chart.data.image.bandNames();

                    var newBandNames = bandNames.map(
                        //  Función que extrae el año del nombre de banda separado por guion bajo.
                        function (bandName) {
                            var name = ee.String(ee.List(ee.String(bandName).split('_')).get(1));

                            return name;
                        }
                    );

                    var image = Chart.data.image.select(bandNames, newBandNames);
                    var imagef = Chart.data.imagef.select(bandNames, newBandNames);

                    Chart.ui.inspect(Chart.ui.form.chartInspectorf, imagef, point, 1.0, Chart.legendDeforestation);
                    Chart.ui.inspect(Chart.ui.form.chartInspector, image, point, 1.0, Chart.legend);

                    Chart.ui.form.labelCoords.setValue(coords.lon.toString() + ',' + coords.lat.toString());
                }
            );

            Map.style().set('cursor', 'crosshair');
        },

        /**
         * Función que evalúa la muestra y actualiza el gráfico con valores, colores y etiquetas de la
         * leyenda.
         *
         * @param {ui.Chart} chart - Gráfico que se actualizará con la muestra.
         * @param {ee.FeatureCollection} sample - Entidades o puntos que se exportan, visualizan o
         * muestrean.
         * @param {number} opacity - Opacidad de los puntos del gráfico entre 0 y 1.
         * @param {Object} legend - Leyenda indexada por código de clase, con color y name.
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        refreshGraph: function (chart, sample, opacity, legend) {

            sample.evaluate(
                //  Función que convierte la muestra evaluada en una tabla de datos y actualiza el gráfico.
                function (featureCollection) {

                    if (featureCollection !== null) {
                        //  print(featureCollection.features);

                        var pixels = featureCollection.features.map(
                            //  Función que extrae las propiedades de la entidad evaluada.
                            function (features) {
                                return features.properties;
                            }
                        );

                        var bands = Object.getOwnPropertyNames(pixels[0]);

                        //  Añade el valor de la clase.
                        var dataTable = bands.map(
                            //  Función que construye una fila con la banda y sus valores en los puntos
                            //  muestreados.
                            function (band) {
                                var value = pixels.map(
                                    //  Función que consulta el valor de esta banda en el píxel.
                                    function (pixel) {
                                        return pixel[band];
                                    }
                                );

                                return [band].concat(value);
                            }
                        );

                        //  Añade el estilo del punto y el texto de ayuda.
                        dataTable = dataTable.map(
                            //  Función que añade el estilo del punto y el texto de ayuda según la leyenda de
                            //  clases.
                            function (point) {
                                var color = legend[point[1]].color;
                                var name = legend[point[1]].name;
                                var value = String(point[1]);

                                var style = 'point {size: 4; fill-color: ' + color + '; opacity: ' + opacity + '}';
                                var tooltip = 'year: ' + point[0] + ', class: [' + value + '] ' + name;

                                return point.concat(style).concat(tooltip);
                            }
                        );

                        var headers = [
                            'serie',
                            'id',
                            { 'type': 'string', 'role': 'style' },
                            { 'type': 'string', 'role': 'tooltip' }
                        ];

                        dataTable = [headers].concat(dataTable);

                        chart.setDataTable(dataTable);

                    }
                }
            );
        },

        /**
         * Función que actualiza la capa Point del mapa a partir del punto guardado en Chart.data.
         *
         * Dependencias externas: Chart.
         *
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        refreshMap: function () {

            var pointLayer = Map.layers().filter(
                //  Función que identifica la capa del mapa cuyo nombre es Point.
                function (layer) {
                    return layer.get('name') === 'Point';
                }
            );

            if (pointLayer.length > 0) {
                Map.remove(pointLayer[0]);
                Map.addLayer(Chart.data.point, { color: 'yellow' }, 'Point');
            } else {
                Map.addLayer(Chart.data.point, { color: 'yellow' }, 'Point');
            }

        },

        /**
         * Función que muestrea la imagen en el punto seleccionado y actualiza el mapa y el gráfico.
         *
         * Dependencias externas: Chart.
         *
         * @param {ui.Chart} chart - Gráfico que se actualizará con la muestra.
         * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el
         * procesamiento.
         * @param {ee.Geometry} point - Punto seleccionado para inspeccionar la serie temporal.
         * @param {number} opacity - Opacidad de los puntos del gráfico entre 0 y 1.
         * @param {Object} legend - Leyenda indexada por código de clase, con color y name.
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        inspect: function (chart, image, point, opacity, legend) {

            //  Aquí puede realizar otras acciones, además de actualizar el gráfico.
            Chart.data.point = Chart.getSamplePoint(image, ee.FeatureCollection(point));

            Chart.ui.refreshMap(Chart.data.point);
            Chart.ui.refreshGraph(chart, Chart.data.point, opacity, legend);

        },

        form: {

            /**
             * Función que configura los gráficos y añade al mapa el panel del inspector temporal.
             *
             * Dependencias externas: Chart.
             *
             * @returns {void} No devuelve un valor; aplica las acciones descritas.
             */
            init: function () {

                Chart.ui.form.panelChart.add(Chart.ui.form.chartInspector);
                Chart.ui.form.panelChart.add(Chart.ui.form.chartInspectorf);
                Chart.ui.form.panelChart.add(Chart.ui.form.labelCoords);

                Chart.options.title = 'Integrated';
                Chart.ui.form.chartInspector.setOptions(Chart.options);

                Chart.options.title = 'Deforestation/Regeneration';
                Chart.options.vAxis.viewWindow.max = 7;
                Chart.ui.form.chartInspectorf.setOptions(Chart.options);

                Map.add(Chart.ui.form.panelChart);
            },

            labelCoords: ui.Label({
                'style': {
                    'padding': '0px',
                    'backgroundColor': '#21242E',
                    'color': '#FFFFFF',
                    'fontSize': '10px'
                },
            }),

            panelChart: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'width': '450px',
                    // 'height': '200px',
                    'position': 'bottom-right',
                    'margin': '0px 0px 0px 0px',
                    'padding': '0px',
                    'backgroundColor': '#21242E'
                },
            }),

            chartInspector: ui.Chart([
                ['Serie', ''],
                ['', -1000],  //  Número inferior al mínimo para que no aparezca en el gráfico durante la inicialización.
            ]),

            chartInspectorf: ui.Chart([
                ['Serie', ''],
                ['', -1000],  //  Número inferior al mínimo para que no aparezca en el gráfico durante la inicialización.
            ])
        }
    }
};

Chart.init();
