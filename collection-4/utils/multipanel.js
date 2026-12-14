/**
 * @título
 * VISUALIZADOR MULTIPANEL DE CLASIFICACIÓN
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Compara la clasificación de varios años en paneles organizados por columnas, con un gráfico opcional
 * de tendencia por clase.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Región de clasificación.
 *   - inputCollection {String}: Etapa de procedencia de la clasificación.
 *   - inputVersion {Number}: Versión de entrada.
 *   - panelColumns {Number}: Número de columnas del multipanel.
 *   - chartOptions {Object}: Opciones del gráfico de área por clase.
 *       - enabled {Boolean}: Habilita el gráfico.
 *       - classId {Number}: Clase que se grafica.
 *       - scaleMeters {Number}: Escala espacial del cálculo, en metros.
 *
 * @notas_adicionales
 * No se requieren geometrías dibujadas adicionales en la configuración documentada.
 *
 * @autor
 * Valeria Llactayo
 *
 * @actualización
 * Lucy Flores - Actualización de la Colección 4.
 * Desconocido - Cantidad de columnas dinámicas.
 * Desconocido - 13/11/25 - Fecha de modificación registrada.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var regionId        = 70212;                 //  Región de clasificación.
var inputCollection = 'integracion-region';  // 'classification' OR 'classification-ft' OR 'integración-region'
var inputVersion    = 1;                     //  Versión de entrada.
var numColumns      = 6;                     //  Nuevo parámetro: define la cantidad de columnas del multipanel.
var Graphic         = {                      //  Opción para ver gráfico de tendencia anual
  graph      : false,  //  Usa true/false. Coloque true si desea ver el gráfico.
  claseGraph : 3,      //  Clase a graficar.
  scale      :30       //  Escala del gráfico.
};

var inputAsset;

if (inputCollection == 'classification') {
  //  Si el join es con la capa de integración transversal.
  inputAsset = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/' + inputCollection + '/classif-peru-'+ regionId + '-'+inputVersion;
} 
else if (inputCollection == 'classification-ft') {
  //  Capa base de integración COL3 (Integration COL3  layer base)
  var inputAsset = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/' + inputCollection + '/filter-peru-'+ regionId + '-'+inputVersion;
}
else if (inputCollection == 'integracion-region') {
  //  Capa base de integración COL3 (Integration COL3  layer base)
  var inputAsset = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/' + inputCollection + '/PERU-'+ regionId + '-'+inputVersion;
}

/**
 * DEPENDENCIAS, ASSETS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var palettes = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;
var collection = ee.Image(inputAsset);

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

var years = [ 1985, 1986, 1987, 1988, 1989, 1990, 
              1991, 1992, 1993, 1994, 1995, 1996, 
              1997, 1998, 1999, 2000, 2001, 2002, 
              2003, 2004, 2005, 2006, 2007, 2008, 
              2009, 2010, 2011, 2012, 2013, 2014, 
              2015, 2016, 2017, 2018, 2019, 2020, 
              2021, 2022, 2023, 2024, 2025
              ];

var maps = [],
    map, 
    mosaic; 

for (var i = 0; i < years.length; i++) {

    mosaic = collection.select('classification_'+ String(years[i]));

    map = ui.Map();

    map.add(ui.Label(String(years[i]), {
        'position': 'bottom-left',
        'fontWeight': 'bold'
    }));

    map.addLayer(mosaic, {
    "bands": 'classification_'+ String(years[i]),  // Classification
    "min": 0,
    "max": 72,
    "palette": palettes
}, years[i]+'a');

    maps.push(map);
}

//  Rellenar con mapas en blanco para completar la última fila según las columnas solicitadas
var remainder = maps.length % numColumns;
if (remainder !== 0) {
    var blankMapsNeeded = numColumns - remainder;
    for (var b = 0; b < blankMapsNeeded; b++) {
        maps.push(ui.Map());
    }
}

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

var linker = ui.Map.Linker(maps);

//  Create a title.
var title = ui.Label('Clasification of Collection 4 - Mapbiomas Perú -' + regionId , {
    stretch: 'horizontal',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: '24px',
});

//  Create a grid of maps (GENERACIÓN DINÁMICA DE PANELES).
var rows = [];
for (var r = 0; r < maps.length; r += numColumns) {
    var rowMaps = maps.slice(r, r + numColumns);
    rows.push(ui.Panel(rowMaps, ui.Panel.Layout.Flow('horizontal'), { stretch: 'both' }));
}

var mapGrid = ui.Panel(rows, ui.Panel.Layout.Flow('vertical'), { stretch: 'both' });

//  Add the maps and title to the ui.root.
ui.root.widgets().reset([title, mapGrid]);
ui.root.setLayout(ui.Panel.Layout.Flow('vertical'));

maps[0].centerObject(collection,8);

//  GRÁFICO DE TENDENCIA ANUAL
if (Graphic.graph) {

  print('Calculando áreas de la clase', Graphic.claseGraph);

  //  Máscara de la clase de interés (misma lógica)
  var masked = collection.eq(Graphic.claseGraph)
                         .multiply(ee.Image.pixelArea())
                         .divide(10000);  //  M² → ha

  //  Reduzco todas las bandas de una sola vez
  var areaDict = masked.reduceRegion({
    reducer: ee.Reducer.sum().forEachBand(masked),
    geometry: collection.geometry(),
    scale: Graphic.scale,
    maxPixels: 1e13
  });

  //  Convierto resultados a lista ordenada según los años
  var yearList = ee.List(years);
  //  Función que consulta y redondea el área de la banda anual.
  var areasPorAño = yearList.map(function(y) {
    var nombreBanda = ee.String('classification_').cat(ee.Number(y).int().format());
    return ee.Number(areaDict.get(nombreBanda)).round();
  });

  //  Creo el gráfico
  var chart = ui.Chart.array.values({
    array: ee.Array(areasPorAño),
    axis: 0,
    xLabels: yearList
  }).setOptions({
    title: 'Tendencia Anual - Clase ' + Graphic.claseGraph,
    titlePosition: 'center',
    legend: { position: 'none' },
    hAxis: {
      title: 'Año',
      viewWindow: { min: 1985, max: 2025 },
      scaleType: 'linear',
      textStyle: { italic: false, bold: false },
      titleTextStyle: { italic: false, bold: true, fontSize: 9 },
      ticks: [1985, 1990, 2000, 2010, 2020, 2025]
    },
    vAxis: {
      title: 'Área (ha)',
      textStyle: { italic: false, bold: false },
      titleTextStyle: { italic: false, bold: true },
      format: 'short'
    },
    colors: [palettes[Graphic.claseGraph]],
    lineWidth: 2,
    pointSize: 1,
    chartArea: { backgroundColor: '#5e5d5a' },
    trendlines: {
      0: {
        type: 'linear',
        color: '#ffffff',
        lineWidth: 5,
        opacity: 0.6,
        visibleInLegend: true
      }
    }
  });

  print(
    'Tendencia clase ' + Graphic.claseGraph +
    '- región ' + regionId +
    '- escala ' + Graphic.scale,
    chart
  );
}