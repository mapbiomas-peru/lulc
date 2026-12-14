/**
 * @título
 * DIRECTORIO DE RECURSOS
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Centraliza las rutas de mosaicos, regiones, clasificaciones y datos auxiliares. La función listpaths
 * devuelve el objeto de rutas utilizado por los scripts de procesamiento.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - country {String}: País recibido por la función listpaths.
 *
 * @notas_adicionales
 * No se requieren geometrías dibujadas adicionales en la configuración documentada.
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

/*
 * @procesamiento
 * El flujo del módulo incluye:
 *
 * 1. Recibir el país solicitado mediante listpaths.
 * 2. Reunir las rutas de regiones, mosaicos, clasificaciones y datos auxiliares.
 * 3. Devolver el objeto de rutas para su uso en los scripts de procesamiento.
 */

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que devuelve las rutas de recursos de la colección; country se conserva en el campo mensaje.
 *
 * @param {string} country - Nombre o código del país.
 * @returns {Object} Diccionario JavaScript con las rutas de recursos de la colección.
 */
exports.listpaths = function(country){
  return {  
   
          /**  
           * Rutas generales usadas en toda la metodología
           */ 
          mensaje: country,
          regionVector:       'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-clasificacion-mbperu-3',
          regionVectorBuffer: 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-clasificacion-mbperu-3',
          regionClasRaster:   'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/per-regiones-clasificacion-mbperu-3',
          regionMosVector:    'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-mosaicos-mbperu-3',
          regionMosRaster:    'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/per-regiones-mosaicos-mbperu-3',
          grids:              'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/grid-world',


        mosaics_c3_v2:        'projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2',  // Mosaicos 2025,
        mosaics_c4_raisg:     'projects/mapbiomas-raisg/MOSAICOS/mosaics-2',                  // Mosaicos del 2021 - 2024
        mosaics_c4_nexgen:    'projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2',    // Mosaicos de 1985-2020

        mosaics:              'projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/',  // Colecciones de mosaico
        terrain:              'JAXA/ALOS/AW3D30_V1_1',                             // Terreno
        collection1:          'projects/mapbiomas-raisg/COLECCION1/integracion',
        collection2:          'projects/mapbiomas-raisg/SUBPRODUCTOS/MOORE/classification/mapbiomas-raisg-collection20-integration-v8',
        collection3:          'projects/mapbiomas-raisg/public/collection3/mapbiomas_raisg_panamazonia_collection3_integration_v2',
        collection4:          'projects/mapbiomas-raisg/public/collection4/mapbiomas_raisg_panamazonia_collection4_integration_v1',
        collection5:          "projects/mapbiomas-raisg/public/collection5/mapbiomas_raisg_panamazonia_collection5_integration_v1",
        collection6:          "projects/mapbiomas-raisg/COLECCION6/INTEGRACION/mapbiomas_raisg_panamazonia_collection6_integration-0-2",   
        collection1_PE:       "projects/mapbiomas-public/assets/peru/collection1/mapbiomas_peru_collection1_integration_v1",
        collection2_PE:       "projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION2/INTEGRATION/mapbiomas_peru_collection2_integration_v1",
        collection3_PE:       'projects/mapbiomas-public/assets/peru/collection3/mapbiomas_peru_collection3_integration_v1',
        Ref_lulc2:            "users/mapbiomas_c1/lulc2",
    
  /**
   * Rutas correspondientes al step-3
   */
  basePath:                   'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/',
  muestrasestables:           'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/SAMPLES/',
  pixelesEstables:            'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/STABLE/pixeles-estables/', 

  trainingPoints:             'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/SAMPLES/TRAINING/',
  AreasClass:                 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/SAMPLES/AREA-BALANCE/',

       /**
        * Rutas correspondientes al  step-4
        */
       // ÁMBITO DEL PERÚ
       classification:       'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/classification',
       clasificacionFiltros: 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/classification-ft',
       filtrosMetadata:      'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/metadata',
       integracionRegion:     'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integracion-region',
       integracion:          'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integracion-pais',
       transversales:        'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/'

}
  
};

