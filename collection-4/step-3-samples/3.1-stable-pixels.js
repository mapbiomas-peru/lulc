/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var natural87 = /* color: #ce4fd6 */ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-74.24396872296643, -11.69614900810988],
                  [-74.14509176984143, -11.674631746576221],
                  [-74.12861227765393, -11.569711237733213],
                  [-74.18354391827893, -11.615450675985958],
                  [-74.25770163312268, -11.583164791032253]]]),
            {
              "original": "3,21,11,",
              "new": "27,27,27,",
              "system:index": "0"
            })]),
    geometry = /* color: #d63000 */ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-74.0813315068641, -12.062244180284583],
                  [-74.00649447482118, -12.043444555161882],
                  [-74.04906689305852, -12.014574669042501],
                  [-74.0827045499804, -11.952108370471802],
                  [-74.12459030654253, -12.007177200557393]]]),
            {
              "original": "3,33,",
              "new": "27,27,",
              "system:index": "0"
            })]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * PÍXELES ESTABLES Y ÁREAS DE EXCLUSIÓN
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Genera píxeles estables a partir de la colección y el periodo seleccionados, con reclasificación de
 * clases y exclusiones configurables para preparar el muestreo.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - remapRules {Object}: Correspondencia entre las clases de origen y de destino.
 *       - fromClassIds {Array}: Clases de origen de la reclasificación.
 *       - toClassIds {Array}: Clases de destino de la reclasificación.
 *   - stableReferenceYears {Array}: Periodo utilizado para identificar píxeles estables.
 *   - stableReference {Object}: Colección de referencia para calcular los píxeles estables.
 *       - collection {String}: Colección de referencia seleccionada.
 *       - integrationVersion {String}: Versión de la integración de referencia.
 *   - filterExclusions {Object}: Configuración de exclusiones del procesamiento.
 *       - years {Array}: Años excluidos del procesamiento.
 *       - classIds {Array}: Clases excluidas del procesamiento.
 *       - geometryEdits {Array}: Geometrías utilizadas por esta configuración; ver notas adicionales.
 *       - geometry {String}: Ruta opcional del vector de exclusión.
 *   - driveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *
 * @notas_adicionales
 * natural87: polígonos de exclusión o remapeo de píxeles estables incluidos en param.filterExclusions;
 * conservan los atributos requeridos por la función de corrección.
 *
 * geometry: polígonos de exclusión o remapeo de píxeles estables incluidos en param.filterExclusions;
 * conservan los atributos requeridos por la función de corrección.
 *
 * Las listas de clases y años de exclusión son criterios de filtrado; no representan geometrías
 * dibujadas.
 *
 * Las exclusiones se aplican después del remapeo y pueden afectar las áreas donde ambos procesos se
 * superponen.
 *
 * @autor
 * EFRAIN v3.2
 *
 * @actualización
 * Valeria Llactayo - Actualización de la Colección 3.
 * Lucy Flores - 11/25 - Actualización de la Colección 4.
 * Valeria Llactayo - Píxeles estables basados en diferentes recursos y colecciones.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  regionId             : 70201,  //  Región de trabajo.
  outputVersion        : 1,      //  Versión de salida.
  //  Lista de años a visualizar. Solo colocar hasta en el rango 1985 hasta 2024.
  previewYears         : [
    1986, 1990, 
    2000, 2010, 
    2023, 2024 
    ],
  remapRules           : {       //  Sección para remapear
    //  Clases originales que se reemplazarán.
    fromClassIds : [3, 4, 5, 6,   11, 12, 29, 66, 70, 13,    15, 18, 35, 40, 72, 9, 21,     23, 24, 30, 32, 61, 68, 25,   33, 31,34],
    //  Clases de reemplazo, en el mismo orden que las originales.
    toClassIds   : [3, 3, 3, 3,   13, 13, 68, 13, 13, 13,    21, 21, 21, 21, 21, 21, 21,    68, 68, 68, 68, 68, 68, 25,   33, 33,33]
  },
  //  Periodo utilizado para identificar píxeles estables.
  stableReferenceYears : [1985,2024],
  stableReference      : {       //  Colección de referencia para calcular los píxeles estables.
    collection         : 'collection3',  //  Collection3, integration_col3, collection2 - Sólo usar integration_col3 cuando se quiere usar una versión en específico de la integración
    integrationVersion : '9'             //  Sólo funciona si usas integration_col3, versión 2 no tiene la capa de MBAgua //  VersionIntegración - Sólo funciona si usas "integration_col3"
  },
  filterExclusions     : {       //  Exclusión de años y clases del cálculo de píxeles estables.
    //  Años a excluir.
    years    : [
      //1985
    ],
    //  Lista de clases a excluir.
    classIds : [
      //33
    ],
    //  Lista de polígonos a excluir.
    polygons : [
      natural87, geometry 
      ],
    geometry : ''  //  Geometría que delimita el área de trabajo.
  },
  exportOptions        : {       //  Opciones para exportar los resultados.
    driveFolder: 'DRIVE-EXPORT'  //  Folder en Drive a la cual desearás exportar.
  }
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  IMPLEMETACIÓN DE LA APLICACIÓN
//  Expresión autoejecutable
var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('PERU');

/**
 * Función que genera píxeles estables desde la colección de referencia, aplica exclusiones y prepara su
 * exportación.
 *
 * Dependencias externas: ExclusionBands, addLayersToMap, excludeAreas, exportImage, getMosaic,
 * getRegion, getStablePixels, paths, remapBands, remapWithPolygons, selectBands.
 *
 * @param {Object} param - Opciones utilizadas: outputVersion, regionId, filterExclusions,
 * stableReference, stableReferenceYears, remapRules, previewYears, driveFolder.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
(function init(param) {
  
  var assets = {
    basePath: paths.pixelesEstables, 
    regions: paths.regionVectorBuffer,
    mosaics:[ paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2],
    canopy_height :'users/nlang/ETH_GlobalCanopyHeight_2020_10m_v1'
  };

  var version = param.outputVersion;
  var numberClasses = 72;  // Rango de clases incluidas en la colección, necesario en el calculo de Pixeles estables
  
  //  Crear máscara con base en el vector de región
  var regionId = param.regionId;
  var region = getRegion(assets.regions, '', regionId);
  var regionMask = region.rasterMask;
  
  var country = region.vector.first().get('pais').getInfo().toLowerCase();
  country = country .replace('ú', 'u').replace(' ', '_');
  var countryRegion = country + '-' + regionId;

  /**
   * FILTROS, REMAPEOS Y CORRECCIONES
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  Exclusión de áreas
  var shapePath = assets.basePath + country + '/';
  var shapeName = param.filterExclusions.geometry;
  var fullRegion = excludeAreas(regionMask, shapePath, shapeName);

  //  Extraer la classificación, ignorando años con inconsistencias.
  var asset; 
  
  if(param.stableReference.collection == 'collection3'){
    asset  = paths.collection3_PE;
  } else if (param.stableReference.collection == 'integration_col3'){
    asset = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/integracion-pais/PERU-' + param.stableReference.integrationVersion;
  } else if (param.stableReference.collection == 'collection2'){
    asset = paths.collection2_PE;
  }
  
  print('Asset usado en la generación de pixeles estables:', asset);
  
  var image = ee.Image(asset).updateMask(fullRegion);
  
  image = selectBands(image,param.stableReferenceYears);

  image = ExclusionBands(image, param.filterExclusions.years);
  print('Años usados para calcular los píxeles estables', image.bandNames());

  //  Remapeo de clases
  var originalClasses = param.remapRules.fromClassIds;
  var newClasses = param.remapRules.toClassIds;
  image = remapBands(image, originalClasses, newClasses);

  //  Generar pixeles estables
  var classes = ee.List.sequence(1, numberClasses);  //  Número de clases
  classes = classes.removeAll(param.filterExclusions.classIds).getInfo();
  var stablePixels = getStablePixels(image, classes);
  var stableForStats = stablePixels.rename('classification');

  var hist = stableForStats.reduceRegion({
    reducer: ee.Reducer.frequencyHistogram(),
    geometry: region.vector.geometry(),
    scale: 30,
    maxPixels: 1e13
  });
  
  var clases = ee.Dictionary(hist.get('classification')).keys().sort();
  
  //  print('Clases presentes en píxeles estables:', clases);

  //  Exclusión de clases en areas delimitadas con geometrías
  var polygons = param.filterExclusions.polygons;
  stablePixels = remapWithPolygons(stablePixels, polygons);

  /**
   * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  Importar mosaicos para visualización
  var assetsMosaics = assets.mosaics;
  var variables = ['nir_median', 'swir1_median', 'red_median'];
  var mosaics = getMosaic(assetsMosaics, param.regionId, variables, '');
  //  print(mosaics)

  //  Mostrar imagenes en el mapa
  var assetData = {
    asset: asset,
    region: region,
    years: param.previewYears    
  };
  
  addLayersToMap(stablePixels, mosaics, assetData);
  
  /**
   * EXPORTACIÓN Y PRODUCTOS
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  Exportar recursos a GEE y Google Drive
  var imageName = 'stable-pixels-'+ countryRegion + '-' + param.outputVersion;
  var assetId = assets.basePath + imageName;
  var driveFolder = param.driveFolder;
  var vector = region.vector;

  var props = {
    cover: 'land-cover-classification',
    country: country,
    step: 'stable-pixels',
    code_region: param.regionId,
    version: version.toString(),
  };

  stablePixels = stablePixels.set(props);
  print('Píxeles estables:',stablePixels);
  exportImage(stablePixels, imageName, assetId, vector, driveFolder);
  
})(param);

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  A continuación se definen las funciones que se usan en la aplicación.
/**
 * Función para remapear (reclasificar) clases según sea necesario
 * En el orden de ejecución, esta función corre antes del remapeo con polígonos
 */
/**
 * Función que remapea las clases de cada banda y reconstruye los nombres classification_AAAA.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<number>|ee.List} originalClasses - Códigos originales de la tabla de
 * equivalencias.
 * @param {Array<number>|ee.List} newClasses - Códigos de destino en el mismo orden que los
 * originales.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function remapBands(image, originalClasses, newClasses) {
  var bandNames = image.bandNames().getInfo();
  var collectionList = ee.List([]);
  
  bandNames.forEach(
    //  Función que remapea la banda y la añade a la lista de imágenes con su nombre original.
    function( bandName ) {
      var remapped = image.select(bandName)
        .remap(originalClasses, newClasses);
    
      collectionList = collectionList.add(remapped.int8().rename(bandName));
    }
  );
  var collectionRemap = ee.ImageCollection(collectionList);
  image = collectionRemap.toBands();

  var actualBandNames = image.bandNames();
  var singleClass = actualBandNames.slice(1)
    .iterate(
      //  Función que añade la banda al acumulador restaurando su nombre classification_AAAA.
      function( bandName, previousBand ) {
        bandName = ee.String(bandName);
                
        previousBand = ee.Image(previousBand);

        return previousBand.addBands(image
          .select(bandName)
          .rename(ee.String('classification_')
          .cat(bandName.split('_').get(2))));
      },
      ee.Image(image.select([actualBandNames.get(0)])
          .rename(ee.String('classification_')
          .cat(ee.String(actualBandNames.get(0)).split('_').get(2))))
    );
  return ee.Image(singleClass);
}

/**
 * Función para delimitar áreas de excusión en las que no se tomarán
 * muestra de entrenamiento.
 * Estas áreas pueden incluirse como polígonos desde las herramientas de
 * dibujo o como una colección de tipo ee.FeatureCollection() ubicada en la ruta
 * establecida en el parámetro exclusión.shape.
 */
/**
 * Función que enmascara las áreas de exclusión del recurso indicado; conserva la imagen si no se especifica
 * uno.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {string} shapePath - Ruta del recurso o directorio de entrada o salida.
 * @param {string} shapeName - Nombre del recurso de exclusión; vacío desactiva la exclusión.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function excludeAreas(image, shapePath, shapeName) {
  var exclusionRegions;
  
  var shapes = shapePath !== '' && shapeName !== '';
    
  if(shapes)
    exclusionRegions = ee.FeatureCollection(shapePath + shapeName);
  
  else exclusionRegions = null;

  //  Excluir todas las areas definidas
  if(exclusionRegions !== null) {
    /**
     * Función que asigna version = 1 a cada entidad para poder rasterizar su cobertura.
     *
     * @param {ee.Feature} item - Entidad a la que se asigna la propiedad version.
     * @returns {ee.Feature} Entidad con los atributos actualizados.
     */
    var setVersion = function(item) {
       return item.set('version', 1) 
    };
  
    exclusionRegions = exclusionRegions
      .map(setVersion)
      .reduceToImage(['version'], ee.Reducer.first())
      .eq(1);
    
    return image.where(exclusionRegions.eq(1), 0)
      .selfMask();
  } 
  else return image;
}
/**
 * Función para remapear, de manera interactiva, zonas delimitadas por polígonos
 * Estos polígonos se dibujan con las herramientas de dibujo de GEE
 * y se definen como ee.FeatureCollection()
 */
/**
 * Función que aplica las equivalencias de clases de los polígonos y combina las zonas corregidas con la
 * imagen.
 *
 * @param {ee.Image} stablePixels - Imagen de píxeles estables; reference identifica la clase de
 * muestreo.
 * @param {Array<ee.FeatureCollection>} polygons - Colecciones de polígonos con las reglas de
 * remapeo.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function remapWithPolygons(stablePixels, polygons) {
  
  if(polygons.length > 0) {
    //  Función que remapea las áreas de los polígonos y actualiza la imagen de referencia.
    polygons.forEach(function( polygon ) {
      
      //  Función que recorta al polígono y remapea las clases usando sus atributos original y new.
      var excluded = polygon.map(function( layer ){
        
        var area = stablePixels.clip( layer );
        var from = ee.String(layer.get('original')).split(',');
        var to = ee.String(layer.get('new')).split(',');
        
        //  Función que convierte el código de clase de texto a número de Earth Engine.
        from = from.map( function( item ){
          return ee.Number.parse( item );
        });
        //  Función que convierte el código de clase de texto a número de Earth Engine.
        to = to.map(function(item){
          return ee.Number.parse( item );
        });
        
        return area.remap(from, to);
      });
        
      excluded = ee.ImageCollection( excluded ).mosaic();
      stablePixels = excluded.unmask( stablePixels ).rename('reference');
      stablePixels = stablePixels.mask( stablePixels.neq(27) );
    });
  } else stablePixels = stablePixels;
  
  return stablePixels;
  
}
/**
 * Función para seleccionar las bandas con base en los años definidos en
 * los parámetros
 */
/**
 * Función que elimina las bandas classification_AAAA de los años indicados; una lista vacía conserva todas.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<number>} years - Años incluidos en el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function ExclusionBands(image, years) {
  var bandNames = [];
  
  //  Función que añade el nombre classification_AAAA a la lista de bandas.
  years.forEach(function(year) {
    bandNames.push('classification_' + year);
  });
  
  return ee.Image(
    ee.Algorithms.If(
      years.length === 0, 
      image, 
      image.select(image.bandNames().removeAll(bandNames))
    )  
  );
}
/**
 * Función para seleccionar las bandas con base en los años definidos en
 * los parámetros
 */
/**
 * Función que selecciona las bandas anuales del intervalo inclusivo years[0] a years[1].
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<number>} years - Par [añoInicial, añoFinal]; ambos extremos están incluidos.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function selectBands(image, years) {
  var bandNames = [];
  
  var y = ee.List.sequence(years[0], years[1], 1).getInfo();
  
  //  Función que añade el nombre classification_AAAA a la lista de bandas.
  y.forEach(function(year) {
    bandNames.push('classification_' + year);
  });
  
  return ee.Image(image.select(bandNames));
}
/**
 * Función para generar región de interés (ROI) con base en
 * las región de clasificación o una grilla millonésima contenida en ella
 */
/**
 * Función que carga los límites territoriales y devuelve su vector y la máscara ráster asociada.
 *
 * @param {string} regionPath - Ruta del recurso o directorio de entrada o salida.
 * @param {*} regionImagePath - Parámetro de la firma que esta implementación no utiliza.
 * @param {number|string} regionId - Identificador de la región de clasificación.
 * @returns {Object} Objeto con vector (ee.FeatureCollection) y rasterMask (ee.Image).
 */
function getRegion(regionPath, regionImagePath, regionId){
  
  var region = ee.FeatureCollection(regionPath)
                 .filterMetadata("id_regionC", "equals", regionId);
  
  //  var regionMask = ee.Image(regionImagePath).eq(regionId).selfMask();
  /**
   * Función que asigna version = 1 a cada entidad para poder rasterizar su cobertura.
   *
   * @param {ee.Feature} item - Entidad a la que se asigna la propiedad version.
   * @returns {ee.Feature} Entidad con los atributos actualizados.
   */
  var setVersion = function(item) {
     return item.set('version', 1) 
  };
  var regionMask = region
    .map(setVersion)
    .reduceToImage(['version'], ee.Reducer.first());
    
  return {
    vector: region,
    rasterMask: regionMask
  };

}

/**
 * Función para filtrar mosaicos
 * Permite filtrar los mosaicos por código de región y grilla 250.000,
 * También gestiona la selección de índices que serán utilizados para generar los
 * puntos de entrenamiento.
 */
/**
 * Función que carga y combina las colecciones de mosaicos aplicando los filtros y bandas definidos en esta
 * función.
 *
 * @param {Array<string>} paths - Rutas de las colecciones de mosaicos que se combinarán.
 * @param {number|string} regionId - Identificador de la región de clasificación.
 * @param {Array<string>} variables - Bandas que se seleccionarán; una lista vacía conserva todas.
 * @param {string} gridName - Nombre de la carta; vacío permite todas las cartas de la región.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
function getMosaic(paths, regionId, variables, gridName) {
  
  //  Importar datos de altitud
  var altitude = ee.Image('JAXA/ALOS/AW3D30_V1_1')
    .select('AVE')
    .rename('altitude');
      
  var slope = ee.Terrain.slope(altitude).int8()
    .rename('slope');
  
  //  Gestionar mosaicos Landsat
  var mosaicRegion = regionId.toString().slice(0, 3);

  //  Función que carga los mosaicos de una ruta, filtra por región y carta y descarta colecciones vacías.
  var mosaics = paths.map( function(path) {
    
    var mosaic = ee.ImageCollection(path)
      .filterMetadata('region_code', 'equals', Number(mosaicRegion))
      //  Función que crea index eliminando los últimos tres caracteres de system:index.
      .map(function(image) {
        var index = ee.String(image.get('system:index')).slice(0, -3);
        return image.set('index', index);
      });
    
    if(gridName && gridName !== '')
      mosaic = mosaic
        .filterMetadata('grid_name', 'equals', gridName);
    else
      mosaic = mosaic;
    
    if(mosaic.size().getInfo() !== 0) return mosaic;
    
  });
  
  //  Función que descarta las colecciones no definidas.
  mosaics = mosaics.filter( function(m) {
     return m !== undefined 
  });

  var joinedMosaics = mosaics[0].merge(mosaics[1]).merge(mosaics[2]);

  //  Seleccionar variables
  if(variables.length > 0) return joinedMosaics.select(variables);
  
  else return joinedMosaics;

}

/**
 * Función para extracción de píxeles estables
 * Esta función toma dos parámetros. La imagen de la clasificación y las clases que
 * se quieren obtener como salida
 */
/**
 * Función que identifica los píxeles que conservan una misma clase en todas las bandas de entrada.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<number>} classes - Códigos de clase que se procesarán, en el orden indicado.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function getStablePixels(image, classes) {
  
  var bandNames = image.bandNames(),
      images = [];

  //  Función que añade los píxeles que conservan esta clase durante toda la serie.
  classes.forEach(function(classId){
      var previousBand = image
        .select([bandNames.get(0)]).eq(classId);
          
      var singleClass = ee.Image(
        bandNames.slice(1)
          .iterate(
            //  Función que mantiene únicamente los píxeles que también tienen esta clase en la banda actual.
            function( bandName, previousBand ) {
              bandName = ee.String( bandName );
              return image
                .select(bandName).eq(classId)
                .multiply(previousBand);
            },
            previousBand
          )
      );
      
      singleClass = singleClass
        .updateMask(singleClass.eq(1))
        .multiply(classId);
      
      images.push(singleClass);
  });

  //  Combina todas las imágenes.
  var allStable = ee.Image();
  
  for(var i = 0; i < classes.length; i++) 
    allStable = allStable.blend(images[i]);

  return allStable;
} 

/**
 * Función para visualizar resultados en el mapa
 */
/**
 * Función que añade al mapa los mosaicos y capas de referencia de los años seleccionados.
 *
 * Dependencias externas: param.
 *
 * @param {ee.Image} stablePixels - Imagen de píxeles estables; reference identifica la clase de
 * muestreo.
 * @param {ee.ImageCollection} mosaics - Colección de mosaicos anuales.
 * @param {Object} originalImage - Referencia de visualización con asset, region y years.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function addLayersToMap(stablePixels, mosaics, originalImage) {
  
  var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;
  var region = originalImage.region;
  
  var image = ee.Image(originalImage.asset)
    .updateMask(region.rasterMask);
  
  //  Obtener bandNames reales como array de JS
  //  Función que visualiza los años disponibles, los píxeles estables y el límite regional.
  image.bandNames().getInfo(function(availableBands) {
    
    var yearsToShow = [];
    
    //  Función que incluye el año en la vista solo si existe su banda de clasificación.
    originalImage.years.forEach(function(year){
      var bandName = 'classification_' + year.toString();
      if(availableBands.indexOf(bandName) !== -1) {  //  Ahora sí funciona
        yearsToShow.push(year);
      }
    });
    
    //  Recorrer solo los años que existen
    //  Función que añade el mosaico y la clasificación del año al mapa.
    yearsToShow.forEach(function(year){
      var bandname = 'classification_' + year.toString();

      //  Mosaicos
      var mosaic = mosaics.filterMetadata('year', 'equals', year)
        .mosaic()
        .updateMask(region.rasterMask);
      
      Map.addLayer(
        mosaic,
        {bands: ['swir1_median', 'nir_median', 'red_median'], gain:[0.08,0.06,0.2]},
        'MOSAICO ' + year.toString(), false
      );

      //  Clasificaciones
      Map.addLayer(
        image,
        {bands: bandname, min:0, max:72, palette: palette},
        bandname.toUpperCase().replace('TION_', 'CION '), false
      );
    });
    
    //  Región
    Map.addLayer(region.vector.style({
      fillColor: '00000066',
      color: 'FCBA03'
    }), {}, 'REGIÓN ' + param.regionId);

    //  Píxeles estables
    Map.addLayer(
      stablePixels,
      {min:0, max:72, palette: palette},
      'PIXELES ESTABLES', false
    );

  });
}

/**
 * Funciones para exportar resultados a GEE y Drive
 */
/**
 * Función que crea tareas de exportación de la imagen a un asset y, si se configura, a Google Drive.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {string} imageName - Nombre usado para identificar la tarea de exportación.
 * @param {string} imageId - Ruta completa del recurso de salida.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @param {string} driveFolder - Carpeta de Drive; un valor vacío desactiva la exportación
 * opcional.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function exportImage(image, imageName, imageId, region, driveFolder) {
  Export.image.toAsset({
    image: image.toInt8(),
    description: imageName,
    assetId: imageId,
    scale: 30,
    pyramidingPolicy: {
      '.default': 'mode'
    },
    maxPixels: 1e13,
    region: region.geometry().bounds()
  });
  
  if(driveFolder !== '' && driveFolder !== undefined) {
    Export.image.toDrive({
      image: image.toInt8(),
      description: imageName + '-DRIVE',
      folder: driveFolder,
      scale: 30,
      maxPixels: 1e13,
      region: region.geometry().bounds()
    });
  }
}
