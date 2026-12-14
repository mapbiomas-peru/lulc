/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var de_13_12_2005_2014 = /* color: #d63000 */ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-76.17488866860776, -10.227419107830316],
                  [-76.12407690102964, -10.185520763824453],
                  [-76.14742284829526, -10.147672365564544],
                  [-76.17429274171057, -10.17347062985819]]]),
            {
              "original": "3,4,12",
              "new": "4,3,2",
              "t0": 2005,
              "t1": 2014,
              "system:index": "0"
            })]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * RECLASIFICACIÓN POR GEOMETRÍAS Y PERIODOS
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Aplica cambios de clase dentro de polígonos y periodos definidos por el usuario. Visualiza la serie
 * de clasificación y exporta una nueva versión con las correcciones.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - step {String}: Nombre del producto o etapa de procesamiento.
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - remapGeometries {Array}: Geometrías utilizadas por esta configuración; ver notas adicionales.
 *   - chartOptions {Object}: Configuración de gráficos de área por clase.
 *       - enabled {Boolean}: Habilita la visualización del gráfico.
 *       - classId {Number}: Código de la clase de interés.
 *       - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *
 * @notas_adicionales
 * de_13_12_2005_2014: colecciones de polígonos de corrección incorporadas al remapeo espacial o por
 * periodos.
 *
 * Los polígonos de remapeo deben contener original (clase de origen) y new (clase de destino). Para
 * las correcciones por periodo también se requieren t0 (año inicial) y t1 (año final).
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Efraín T. - Actualización de la Colección 3.
 * Lucy Flores - 11/25 - Actualización de la Colección 4.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  step            : 'remap-per-period',  //  Nombre del producto o etapa de procesamiento.
  regionId        : 70104,               //  Región de clasificación.
  //  Años para solo visualización.
  previewYears    : [ 
    2002, 2006, 2005, 2015, 2024
    ],
  inputVersion    : 14,                  //  Versión de entrada.
  outputVersion   : 15,                  //  Versión de salida.
  //  Reclasificación por periodos.
  remapGeometries : [
      de_13_12_2005_2014
      ],
  chartOptions    : {                    //  Opción para ver gráfico de tendencia anual*
    enabled     : true,  //  Usa true/false. Ponga false para no ver gráficos
    classId     : 3,     //  Clase de la cual se harán las estadísticas.
    scaleMeters : 120    // 30, 60, 90, 120, 250 //  Escala del gráfico.
  }
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('peru');
var assetClasif = paths.classification;
var assetFiltros = paths.clasificacionFiltros;
var dirout  = paths.clasificacionFiltros;
var regionesclass = paths.regionVector;
var AssetMosaic= [ paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2];

var versionInput = param.inputVersion;
var versionOutput = param.outputVersion;
var prefixo_out = 'filter-peru-' + param.regionId + '-' ;

var paletteC3 = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;

var GenaPalettes = require('users/gena/packages:palettes');
var regioes = ee.FeatureCollection(regionesclass)
                .filterMetadata("id_regionC","equals", param.regionId);
                
/**
 * Función que asigna version = 1 a cada entidad para poder rasterizar su cobertura.
 *
 * @param {ee.Feature} item - Entidad a la que se asigna la propiedad version.
 * @returns {ee.Feature} Entidad con los atributos actualizados.
 */
var setVersion = function(item) {
   return item.set('version', 1) 
};
var regionRaster = regioes
                      .map(setVersion)
                      .reduceToImage(['version'], ee.Reducer.first());

var mosaicRegion = param.regionId.toString().slice(0, 3);
var mosaic = ee.ImageCollection(AssetMosaic[0]).merge(ee.ImageCollection(AssetMosaic[1])).merge(ee.ImageCollection(AssetMosaic[2]))
            .filterMetadata('region_code', 'equals', Number(mosaicRegion))
            .select(['swir1_median', 'nir_median', 'red_median']);
var image_FE;
if(param.inputVersion == 1 || param.inputVersion == 3){
    var assetPath = assetClasif + '/classif-peru-' + param.regionId+ '-' + versionInput;
    image_FE = ee.Image(assetPath);
   } else {
    image_FE = ee.ImageCollection(assetFiltros)
               .filterMetadata('code_region', 'equals', param.regionId)
               .filterMetadata('version', 'equals', versionInput)
               .first();
   }
   
print('Imagen de entrada:',image_FE);

var years = [
    1985, 1986, 1987, 1988,
    1989, 1990, 1991, 1992,
    1993, 1994, 1995, 1996,
    1997, 1998, 1999, 2000,
    2001, 2002, 2003, 2004,
    2005, 2006, 2007, 2008,
    2009, 2010, 2011, 2012,
    2013, 2014, 2015, 2016,
    2017, 2018, 2019, 2020, 
    2021, 2022, 2023, 2024,
    2025];

//  Obtención del nombre de las bandas en una lista.
var bandNames = ee.List(
    years.map(
        //  Función que construye el nombre de la banda classification_AAAA.
        function (year) {
            return 'classification_' + String(year);
        }
    )
);

//  Generación de histograma (Generación de un diccionario de histograma [bandNames, image.bandNames()])
var bandsOccurrence = ee.Dictionary(
    bandNames.cat(image_FE.bandNames()).reduce(ee.Reducer.frequencyHistogram())
);

//  Agregación de una máscara de banda
var bandsDictionary = bandsOccurrence.map(
    //  Función que recupera la banda o crea una banda vacía con la máscara de referencia.
    function (key, value) {
        return ee.Image(
            ee.Algorithms.If(
                ee.Number(value).eq(2),
                image_FE.select([key]).byte(),
                ee.Image().rename([key]).byte().updateMask(image_FE.select(0))
            )
        );
    }
);

//  Conversión de diccionario a imagen
var imageAllBands = ee.Image(
    bandNames.iterate(
        //  Función que añade al acumulador la banda guardada en el diccionario.
        function (band, image) {
            return ee.Image(image).addBands(bandsDictionary.get(ee.String(band)));
        },
        ee.Image().select()
    )
);

image_FE = imageAllBands;
var filtered = image_FE;

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función para remapear, de manera interactiva, zonas delimitadas por polígonos
 * Estos polígonos se dibujan con las herramientas de dibujo de GEE
 * y se definen como ee.FeatureCollection()
 */
/**
 * Función que aplica las equivalencias de clases de los polígonos y combina las zonas corregidas con la
 * imagen.
 *
 * @param {ee.Image} imageYear - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<ee.FeatureCollection>} polygons - Colecciones de polígonos con las reglas de
 * remapeo.
 * @param {*} years - Parámetro de la firma que esta implementación no utiliza.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function remapWithPolygons(imageYear, polygons, years) {
  
  if(polygons.length > 0) {  
    //  Función que aplica los remapeos por polígono y periodo y actualiza la imagen anual.
    polygons.forEach(function( polygon ) {
      
      //  Función que remapea dentro del polígono únicamente los años entre t0 y t1.
      var excluded = polygon.map(function( layer ){
        
        var area = imageYear.clip(layer);
        var from = ee.String(layer.get('original')).split(',');
        var to = ee.String(layer.get('new')).split(',');
        
        var t0 = ee.Number.parse(layer.get('t0'));
        var t1 = ee.Number.parse(layer.get('t1'));
        var yearsSel = ee.List.sequence(t0,t1,1);

        //  Función que convierte el código de clase de texto a número de Earth Engine.
        from = from.map( function( item ){
          return ee.Number.parse( item );
        });
        //  Función que convierte el código de clase de texto a número de Earth Engine.
        to = to.map(function(item){
          return ee.Number.parse( item );
        });
        
        var remapRY = area;

        /**
         * Función que remapea la banda del año actual y la incorpora a la imagen acumulada.
         *
         * Dependencias externas: area, from, to.
         *
         * @param {number|ee.Number} year - Año o límite temporal utilizado por la función.
         * @param {ee.Image} previousImage - Imagen acumulada de la iteración anterior.
         * @returns {ee.Image} Imagen resultante de las operaciones descritas.
         */
        var imageOperation = function(year, previousImage) {
          var remapYear = area.select(ee.String('classification_').cat(ee.Number(year).toInt16()))
                              .remap(from, to)
                              .rename(ee.String('classification_').cat(ee.Number(year).toInt16()));
          
          return ee.Image(previousImage).addBands(remapYear, null, true);
        };
        
        remapRY = ee.Image(yearsSel.iterate(imageOperation, remapRY));
        
        return remapRY;
      });
      print('excluded',excluded);
      excluded = ee.ImageCollection( excluded ).mosaic();
      Map.addLayer(excluded, {}, 'excluded', false);
      
      imageYear = excluded.unmask( imageYear );
      imageYear = imageYear.mask( imageYear.neq(27) );
    });
  } else imageYear = imageYear;
  
  return imageYear;
  
}

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Exclusión de clases en areas delimitadas con geometrías
var polygons = param.remapGeometries;
filtered = remapWithPolygons(filtered, polygons, years);

filtered =filtered.select(bandNames).unmask(27)
                    .updateMask(regionRaster);

for (var yearI=0;yearI<param.previewYears.length;yearI++) {

var vis = {
    'bands': 'classification_'+param.previewYears[yearI],
    'min': 0,
    'max': 72,
    'palette': paletteC3
};
Map.addLayer(mosaic.filterMetadata('year', 'equals', param.previewYears[yearI])
                   .mosaic()
                   .updateMask(regionRaster), {
          bands: ['swir1_median', 'nir_median', 'red_median'],
          gain: [0.08, 0.06, 0.2]
  }, 'mosaic-'+param.previewYears[yearI], false);
  
Map.addLayer(image_FE, vis, 'original'+param.previewYears[yearI],false);

Map.addLayer(filtered, vis, 'filtered'+param.previewYears[yearI],false);
}

filtered = filtered
          .set('cover','land-cover-classification')
          .set('country', param.country)
          .set('step', param.step)
          .set('code_region', param.regionId)
          .set('version', versionOutput);

print(filtered);
          
  /**
   * EXPORTACIÓN Y PRODUCTOS
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  EXPORTACIÓN
  Export.image.toAsset({
      'image': filtered,
      'description': prefixo_out+versionOutput,
      'assetId': dirout+'/' +prefixo_out+versionOutput,
      'pyramidingPolicy': {
          '.default': 'mode'
      },
      'region': regioes.geometry().bounds(),
      'scale': 30,
      'maxPixels': 1e13
  });
  
/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  GRÁFICOS
if (param.chartOptions.enabled) {

  var clase = param.chartOptions.classId;
  var scale = param.chartOptions.scaleMeters;

  //  Crear ImageCollection anual
  var imgs = ee.ImageCollection.fromImages(
    //  Función que genera el área de píxel en hectáreas de la clase y asigna el año.
    years.map(function(year) {

      var band = 'classification_' + year;

      var img = filtered
        .select(band)
        .eq(clase)
        .multiply(ee.Image.pixelArea())
        .divide(1e4)  // ← CONVERSIÓN A HECTÁREAS
        .rename('area')
        .set('year', year);

      return img;
    })
  );

  //  Reducir por región
  //  Función que suma el área anual y crea la entidad de la serie procesada.
  var fc = imgs.map(function(img) {

    var stats = img.reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: regioes.geometry(),
      scale: scale,
      maxPixels: 1e13,
      bestEffort: true
    });

    return ee.Feature(null, {
      year: img.get('year'),
      area_ha: stats.get('area')
    });
  });

  //  Gráfico temporal
  var chart = ui.Chart.feature.byFeature(fc, 'year', 'area_ha')
    .setChartType('LineChart')
    .setOptions({
      title: 'Área en hectáreas (ha) – Clase ' + clase,
      hAxis: { title: 'Año' },
      vAxis: { title: 'Área (ha)' },
      lineWidth: 2,
      pointSize: 4,
      legend: { position: 'none' }
    });

  print(chart);
}
