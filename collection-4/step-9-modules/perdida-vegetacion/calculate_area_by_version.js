/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = 
    /* color: #d63000 */
    /* shown: false */
    /* displayProperties: [
      {
        "type": "rectangle"
      }
    ] */
    ee.Geometry.Polygon(
        [[[-81.97434847743008, 0.17177500144384245],
          [-81.97434847743008, -18.50424638264984],
          [-68.17552035243008, -18.50424638264984],
          [-68.17552035243008, 0.17177500144384245]]], null, false);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * ESTADÍSTICAS DE PÉRDIDA Y VEGETACIÓN SECUNDARIA
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Pérdida de vegetación y vegetación secundaria
 *
 * @Descripción
 * Calcula áreas por clase y territorio para los productos de pérdida de vegetación y vegetación
 * secundaria de la versión seleccionada.
 *
 * @parámetros_de_usuario {Object} params
 * Parámetros de configuración del procesamiento:
 *
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - testVersion {Number}: 1: ventana de cuatro años para el último año  | 2: ventana de tres años para el último año.
 *   - driveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *   - outputFileName {String}: Nombre utilizado para identificar el resultado exportado.
 *   - enabled {Boolean}: Selecciona el producto con filtro espacial.
 *
 * @notas_adicionales
 * geometry: geometría poligonal que delimita el área de cálculo, recorte o exportación donde el script
 * la referencia.
 *
 * @autor
 * Equipo MapBiomas Perú
 *
 * @actualización
 * Desconocido - Adaptación para MapBiomas Perú, Colección 4.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var params = {  //  Importar recursos & versión
  inputVersion   : 25,                                                   //  Versión de entrada de integrado
  testVersion    : 6,                                                    // 1: ventana de cuatro años para el último año  | 2: ventana de tres años para el último año.
  exportOptions  : {                                                     // 1: ventana de cuatro años para el último año  | 2: ventana de tres años para el último año
    driveFolder: 'ESTADISTICAS_transición_vegetacion-C4'  //  Nombre de la carpeta de exportación en Drive.
  },
  outputFileName : 'ESTADISTICAS_transicion_vegetacion-secundaria_ft_',  //  Nombre utilizado para identificar el resultado exportado.
  spatialFilter  : {                                                     //  Se completa con la versión automáticamente
    enabled: true  //  Activa esta opción; usa false para desactivarla.
  }
}

if (params.spatialFilter.enabled){
  var assetsv       = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/PRODUCTS/SECONDARY-VEGETATION/loss-natural-vegetation-secondary-vegetation-ft';  //  Rutas de los recursos que se analizarán.
  var version       = params.inputVersion + '-' + params.testVersion;  //  Versión del producto que se utilizará.
  var ouputFileName = params.outputFileName + version;                 //  Nombre del archivo de salida.
} else {
  var assetsv       = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/PRODUCTS/SECONDARY-VEGETATION/loss-natural-vegetation-secondary-vegetation';  //  Rutas de los recursos que se analizarán.
  var version       = params.inputVersion + '-' + params.testVersion;  //  Versión del producto que se utilizará.
  var ouputFileName = params.outputFileName + version;                 //  Nombre del archivo de salida.
}

/*
 * @procesamiento
 * El flujo de procesamiento incluye:
 *
 * 1. Resolver la ruta del producto según la etapa y versión de entrada.
 * 2. Cargar la clasificación y los límites territoriales para el cálculo.
 * 3. Preparar la imagen de área de píxel y las bandas anuales.
 * 4. Sumar el área por clase dentro de cada territorio.
 * 5. Convertir los resultados en tablas con identificadores de clase, año y territorio.
 * 6. Crear las tareas de exportación de tablas a Google Drive, según las opciones implementadas en
 *    el script.
 */

var assetregionsclass   = 'projects/mapbiomas-raisg/MAPBIOMAS-PERU/DATOS-AUXILIARES/ESTADISTICAS/COLECCION2/bioma-pais-raster';

var clasification       = ee.ImageCollection(assetsv)
                          .filter(ee.Filter.eq('version', version))
                          .min();
var regionsclass =  ee.Image(assetregionsclass).selfMask();

print(assetsv, 'Asset');
print(version, 'version');
print(clasification, 'clasification SV');

//  Cambie la escala si lo necesita.
var scale = 30;

//  Define una lista de nombres de bandas para exportar.
var bands_name = [
    // 'deforestation_year',
  
    // '1985', '1986', '1987', '1988', '1989', '1990', '1991', '1992',
    // '1993', '1994', '1995', '1996', '1997', '1998', '1999', '2000',
    // '2001', '2002', '2003', '2004', '2005', '2006', '2007', '2008',
    // '2009', '2010', '2011', '2012', '2013', '2014', '2015', '2016',
    // '2017', '2018', '2019', '2020', '2021',
    
    'classification_1985', 
    'classification_1986', 'classification_1987', 'classification_1988', 'classification_1989', 'classification_1990', 
    'classification_1991', 'classification_1992', 'classification_1993', 'classification_1994', 'classification_1995', 
    'classification_1996', 'classification_1997', 
    'classification_1998', 
    'classification_1999', 'classification_2000',
    'classification_2001', 'classification_2002', 'classification_2003', 'classification_2004', 'classification_2005', 
    'classification_2006', 'classification_2007', 'classification_2008', 'classification_2009', 'classification_2010', 
    'classification_2011', 'classification_2012', 'classification_2013', 'classification_2014', 'classification_2015', 
    'classification_2016', 'classification_2017', 'classification_2018', 'classification_2019', 'classification_2020', 
    'classification_2021', 'classification_2022', 'classification_2023', 'classification_2024', 'classification_2025',
    
];  // Año de deforestación

//  Imagen del territorio
var territory = regionsclass;

//  Imagen raster_clasification de cobertura y uso del suelo
var raster_clasification = clasification.selfMask();

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(raster_clasification.randomVisualizer(),{},'raster_clasification',false)
Map.addLayer(territory.randomVisualizer(),{},'territory',false)

//  Área de la imagen en km²
var pixelArea = ee.Image.pixelArea().divide(1000000);  // km²

//  Geometría que se exportará
//  var geometry = raster_clasification.geometry();
var geometry = geometry
/**
 * Convierte un objeto complejo en una colección de entidades.
 * @param obj
 */
/**
 * Función que convierte los grupos de territorio, clase y suma de área en filas de una colección de
 * entidades.
 *
 * @param {ee.Dictionary} obj - Grupo con territory y groups; cada subgrupo contiene class y sum.
 * @returns {ee.FeatureCollection} Colección de entidades resultante del cálculo o muestreo.
 */
var convert2table = function (obj) {

    obj = ee.Dictionary(obj);

    var territory = obj.get('territory');

    var classesAndAreas = ee.List(obj.get('groups'));

    var tableRows = classesAndAreas.map(
        //  Función que convierte el grupo de clase y área en una fila asociada al territorio.
        function (classAndArea) {
            classAndArea = ee.Dictionary(classAndArea);

            var classId = classAndArea.get('class');
            var area = classAndArea.get('sum');

            var tableColumns = ee.Feature(null)
                .set('territory', territory)
                .set('class', classId)
                .set('area', area);

            return tableColumns;
        }
    );

    return ee.FeatureCollection(ee.List(tableRows));
};

/**
 * Calcula el área cruzando un mapa de cobertura (deforestation, raster_clasification)
 * y un mapa de regiones (estados, biomas y municipios).
 * @param image
 * @param territory
 * @param geometry
 */
/**
 * Función que suma el área de píxel por clase y convierte los grupos resultantes en una tabla.
 *
 * Dependencias externas: convert2table, pixelArea, scale.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {ee.Image} territory - Raster con los identificadores territoriales para agrupar áreas.
 * @param {ee.Geometry|ee.FeatureCollection} geometry - Geometría o colección que delimita el
 * cálculo.
 * @returns {ee.FeatureCollection} Colección de entidades resultante del cálculo o muestreo.
 */
var calculateArea = function (image, territory, geometry) {

    var reducer = ee.Reducer.sum().group(1, 'class').group(1, 'territory');

    var territotiesData = pixelArea.addBands(territory).addBands(image)
        .reduceRegion({
            reducer: reducer,
            geometry: geometry,
            scale: scale,
            maxPixels: 1e12
        });

    territotiesData = ee.List(territotiesData.get('groups'));

    var areas = territotiesData.map(convert2table);

    areas = ee.FeatureCollection(areas).flatten();

    return areas;
};

var areas = bands_name.map(
    //  Función que calcula las áreas de la banda y conserva su nombre en cada fila estadística.
    function (band) {
        //  var image = raster_clasification.select('classification_' + year);
        var image = raster_clasification.select(band)
        
        var areas = calculateArea(image, territory, geometry);

        //  Establece las propiedades adicionales.
        areas = areas.map(
            //  Función que asigna el nombre de la banda a la entidad estadística.
            function (feature) {
                return feature.set('band', band);
            }
        );

        return areas;
    }
);

areas = ee.FeatureCollection(areas).flatten();

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

Export.table.toDrive({
    collection: areas,
    description: ouputFileName,  
    folder: params.driveFolder,
    fileNamePrefix: ouputFileName,
    fileFormat: 'CSV'
});

//  bands_name.forEach(function(name){
  
//  var image = clasification.select(name).byte()  // ee.Image(0).float()
    
//  Map.addLayer(image,{},name,false)
    
//  var region = geometry
//  var scale = 30
//  var shardSize = 1024  //  No cambiará el tamaño de las teselas de 256 píxeles.
    
//  var size = imageSize({
//  image: image,
//  region: region,
//  scale: scale,
//  bits: 8,
//  shardSize: shardSize
// })

// // Exporta la imagen e indica la escala y la región.
//  Export.image.toDrive({
//  image: image.toUint8(), //.updateMask(countryraster),
//  description: name + '-' + version,
//  scale: 30,
//  maxPixels: 1e13,
//  folder:'VEGETACION-SECUNDARIA-'+ version,
//  region: geometry,
//  shardSize:shardSize,
//  fileDimensions: size.fileDimensions
// });
  
// })

/**
 * Calcula información sobre el tamaño de la imagen.
 *
 * Argumentos:
 *
 *   params: objeto con:
 *
 *     image: ee.Image cuyo tamaño se calculará.
 *     region: ee.Geometry que se incluirá.
 *     scale: resolución en metros por píxel.
 *     bits: número de bits de cada banda de la imagen.
 *       float (32-bit), double (64-bit), int (16-bit)
 *       int8, uint8, int16, uint16, int32, uint32
 *       son de 8, 16 y 32 bits, como indican sus nombres.
 *     shardSize: tamaño en píxeles de los bloques en los que Google divide el procesamiento.
 *
 * Devuelve un ee.Dictionary con:
 *
 *   fileDimensions: mayores dimensiones posibles del archivo al exportar.
 *   fileSize: tamaño del archivo sin comprimir de cada tesela.
 *   imageDimensions: dimensiones totales de la imagen.
 *   imageSize: tamaño del archivo sin comprimir de la imagen completa.
 */ 
/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que estima dimensiones y tamaño de exportación y propone fragmentos ajustados a shardSize.
 *
 * @param {Object} params - Opciones utilizadas: image, regionId, scaleMeters, bits, shardSize.
 * @returns {ee.Dictionary} imageDimensions, imageSize, fileDimensions y fileSize; tamaños
 * expresados en bytes.
 */
function imageSize(params) {
  var image = params.image
  var region = params.regionId
  var scale = params.scaleMeters || 30
  var bits = params.bits || 64
  var shardSize = params.shardSize || 256
  
  var numberOfBands = image.bandNames().size()
  var bytesPerPixel = numberOfBands.multiply(bits).divide(8)
  var MAX_BYTES = 17179869183
  var MAX_SIDE = 131072
  var maxMultipleSide = prevMultiple(MAX_SIDE, shardSize)
  var maxPixels = ee.Number(MAX_BYTES).divide(bytesPerPixel).floor()
  
  var coordinates = ee.List(region.bounds().coordinates().get(0))
  var sw = ee.Geometry.Point(coordinates.get(0))
  var se = ee.Geometry.Point(coordinates.get(1))
  var ne = ee.Geometry.Point(coordinates.get(2))
  var totalWidth = sw.distance(se).divide(scale).int()
  var totalHeight = se.distance(ne).divide(scale).int()
  var clampedWidth = clampUp(totalWidth)
  var clampedHeight = clampUp(totalHeight)
  var dimensionsOptions = ee.List([
    [clampedWidth, clampDown(maxPixels.divide(clampedWidth))],
    [clampDown(maxPixels.divide(clampedHeight)), clampedHeight]
  ])
  //  Función que calcula el número de píxeles como producto de las dimensiones propuestas.
  var optionSizes = dimensionsOptions.map(function (dimensions) {
    return ee.List(dimensions).reduce(ee.Reducer.product())
  })
  var dimensions = ee.List(dimensionsOptions.sort(optionSizes).get(1))
  
  return ee.Dictionary({
    imageDimensions: ee.List([totalWidth, totalHeight]),
    imageSize: bytesPerPixel.multiply(totalWidth).multiply(totalHeight),
    fileDimensions: dimensions,
    fileSize: bytesPerPixel.multiply(dimensions.reduce(ee.Reducer.product()))
  })
  
  /**
   * Función que redondea hacia arriba a un múltiplo de shardSize y limita al lado máximo permitido.
   *
   * Dependencias externas: maxMultipleSide, nextMultiple.
   *
   * @param {number|ee.Number} side - Longitud del lado en píxeles que se ajusta a shardSize.
   * @returns {ee.Number} Cantidad calculada y ajustada a los límites de la función.
   */
  function clampUp(side) {
    return nextMultiple(side).min(maxMultipleSide)
  }
  
  /**
   * Función que redondea hacia abajo a un múltiplo de shardSize y limita al lado máximo permitido.
   *
   * Dependencias externas: maxMultipleSide, prevMultiple.
   *
   * @param {number|ee.Number} side - Longitud del lado en píxeles que se ajusta a shardSize.
   * @returns {ee.Number} Cantidad calculada y ajustada a los límites de la función.
   */
  function clampDown(side) {
    return prevMultiple(side).min(maxMultipleSide)
  }
  
  /**
   * Función que devuelve el siguiente múltiplo de shardSize, incluido el valor si ya es múltiplo.
   *
   * Dependencias externas: shardSize.
   *
   * @param {number|ee.Number} side - Longitud del lado en píxeles que se ajusta a shardSize.
   * @returns {ee.Number} Cantidad calculada y ajustada a los límites de la función.
   */
  function nextMultiple(side) {
    return ee.Number(side)
      .divide(shardSize).ceil()
      .multiply(shardSize)
  }
  
  /**
   * Función que devuelve el múltiplo inferior de shardSize, incluido el valor si ya es múltiplo.
   *
   * Dependencias externas: shardSize.
   *
   * @param {number|ee.Number} side - Longitud del lado en píxeles que se ajusta a shardSize.
   * @returns {ee.Number} Cantidad calculada y ajustada a los límites de la función.
   */
  function prevMultiple(side) {
    return ee.Number(side)
      .divide(shardSize).floor()
      .multiply(shardSize)
  } 
}
