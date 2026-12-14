/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var M_21_a_3_2004_2007 = /* color: #d68014 */ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Point([-88.13261729433965, -6.829119426791468]),
            {
              "original": 21,
              "new": 3,
              "t0": 2004,
              "t1": 2007,
              "system:index": "0"
            })]),
    M_11_a_3_2023_2025 = 
    /* color: #98ff00 */
    /* shown: false */
    ee.FeatureCollection([]),
    EVALUAR = /* color: #250800 */ee.Geometry.MultiPoint(
        [[-73.53736774276322, -2.6930223489352074],
         [-73.19233834532756, -5.772241575169171]]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * INTEGRACIÓN REGIONAL DE COBERTURA Y USO DE SUELO
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Preintegración
 *
 * @Descripción
 * Combina el mapa general regional con las capas transversales mediante reglas de prioridad. Aplica
 * correcciones por geometrías y periodos y exporta la integración regional.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionVersions {Array}: Pares de identificador regional y versión de clasificación que se
 *     utilizarán.
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *   - years {Array}: Año o años seleccionados para visualizar o analizar.
 *   - remapGeometries {Array}: Geometrías utilizadas por esta configuración; ver notas adicionales.
 *   - remapAssets {Array}: Recursos de geometrías de corrección que se incorporan al procesamiento.
 *   - integrationRules {Array}: Reglas y orden de prioridad para combinar clases del mapa general y
 *     transversales.
 *   - transversalVersions {Object}: Versiones de las capas temáticas transversales.
 *       - bosqueseco4 {Number}: Versión de la capa transversal bosqueseco4.
 *       - manglar5 {Number}: Versión de la capa transversal manglar5.
 *       - bosqinund6 {Number}: Versión de la capa transversal bosqinund6.
 *       - plantacion9 {Number}: Versión de la capa transversal plantacion9.
 *       - fnnfinund11 {Number}: Versión de la capa transversal fnnfinund11.
 *       - herbazal12 {Number}: Versión de la capa transversal herbazal12.
 *       - formacionNB13 {Number}: Versión de la capa transversal formacionNB13.
 *       - pastos15 {Number}: Versión de la capa transversal pastos15.
 *       - agricultura21 {Number}: Versión de la capa transversal agricultura21.
 *       - playa23 {Number}: Versión de la capa transversal playa23.
 *       - urbano24 {Number}: Versión de la capa transversal urbano24.
 *       - mining30 {Number}: Versión de la capa transversal mining30.
 *       - acuicultura31 {Number}: Versión de la capa transversal acuicultura31.
 *       - glaciar34 {Number}: Versión de la capa transversal glaciar34.
 *       - palma35 {Number}: Versión de la capa transversal palma35.
 *       - agua33 {Number}: Versión de la capa transversal agua33.
 *       - arroz40 {Number}: Versión de la capa transversal arroz40.
 *       - lomas70 {Number}: Versión de la capa transversal lomas70.
 *       - salar61 {Number}: Versión de la capa transversal salar61.
 *       - salina32 {Number}: Versión de la capa transversal salina32.
 *       - otherAnthropicArea25 {Number}: Versión de la capa transversal otherAnthropicArea25.
 *   - showTransversalLayers {Boolean}: Agregar los transversales al mapa.
 *   - pyramidingEnabled {Boolean}: Activa la opción de pirámides definida para la exportación.
 *   - checkClasses {Boolean}: si es TRUE: Verifica que los recursos Transversales esten
 *     correctamente llamados.
 *   - checkRegions {Boolean}: verifica que todas las regiones y versiones existan.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - metadataSource {String}: Institución o fuente registrada en los metadatos del resultado.
 *
 * @notas_adicionales
 * Geometrías importadas sin uso en el procesamiento actual: M_21_a_3_2004_2007, M_11_a_3_2023_2025,
 * EVALUAR.
 *
 * Los polígonos de remapeo deben contener original (clase de origen) y new (clase de destino). Para
 * las correcciones por periodo también se requieren t0 (año inicial) y t1 (año final).
 *
 * @autor
 * Efraín Turpo
 *
 * @actualización
 * Valeria Llactayo - 2025 - Actualización de la Colección 3.
 * Valeria Llactayo - 2026 - Actualización de la Colección 4.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  //  LISTA DE REGIONES A INTEGRAR
  //  FORMATO: [ [CODIGO_REGION, VERSION_CLASIFICACION], ... ]
  regionVersions      : [
        [70206, 17],
      //[70205, 26],
    ],
  country             : 'PERU',  //  Nombre del país utilizado para seleccionar los insumos.
  //  Solo visualización
  years               : [1985,2005, 2015, 2024, 2025],
  //  GEOMETRÍAS PARA REMAPEO POR PERIODO (T0–T1)
  remapGeometries     : [ 
      //M_21_a_3_2004_2007
       
    ],
  //  Recursos de geometrías de corrección que se incorporan al procesamiento.
  remapAssets         : [ ],
  //  REGLAS DE INTEGRACIÓN JERÁRQUICA DE CLASES
  //  ORDENADAS DE MAYOR A MENOR PREVALENCIA
  // 'T' = TRANSVERSAL
  // 'G' = CLASIFICACIÓN GENERAL
  integrationRules    : [   
                        
      //  Amazonía
      //[23, 'T'], // 1. Playa
      //[23, 'G'], // 2. Playa
      //[33, 'G'], // 3. Agua
      //[30, 'T'], // 4. Minería
      //[24, 'T'], // 5. Infraestructura urbana
      //[11, 'T'], // 10. Formación herbácea inundable
      //[68, 'G'], // 6. Otra área natural sin vegetación
      //[25, 'G'], // 7. Otra área antrópica sin vegetación
      //[12, 'G'], // 8. Formación herbácea
      //[11, 'G'], // 9. Formación herbácea inundable
      //[11, 'T'], // 10. Formación herbácea inundable
      //[13, 'G'], // 11. Formaciones arbustivas y otras (ID C4: 13)
      //[66, 'G'], // 11. Formaciones arbustivas y otras (ID C4: 13)
      //[35, 'T'], // 12. Palma aceitera
      //[40, 'T'], // 13. Arroz
      //[15, 'T'], // 14. Pasto
      //[15, 'G'], //  Pasto
      //[21, 'T'], // 15. Mosaico agropecuario
      //[21, 'G'], // 16. Mosaico agropecuario
      //[6,  'T'], // 17. Bosque inundable
      //[6,  'G'], // 18. Bosque inundable
      //[4,  'G'], // 19. Bosque seco
      //[4,  'T'], // 19. Bosque seco
      //[3,  'G'], // 20. Bosque
    
      //  Evalúa si te sirve
      //[13, 'T'], //  Respaldo - evaluar su uso
      //[12, 'G'], //  Respaldo - evaluar su uso
      //[12, 'G'], //  Respaldo - evaluar su uso
    
      // ],

      // //  Andes
      //[34, 'T'], // 1.
      //[34, 'G'], // 1. Final     Agua - MapBiomas Agua
      //[9,  'G'], // 2. Plantación forestal
      //[9,  'T'], // 2. Plantación forestal
      //[61, 'T'], // 3. Salar
      //[23, 'T'], // 4. Playa
      //[23, 'G'], // 4. Playa
      //[33, 'G'], // 5. Agua
      //[30, 'T'], // 6. Minería
      //[24, 'T'], // 7. Infraestructura urbana
      //[11, 'G'], // 8. Formación herbácea inundable
      //[11, 'T'], // 8. Formación herbácea inundable
      //[3,  'G'], // 9. Bosque
      //[4,  'G'], // 10. Bosque seco
      //[4,  'T'], // 10. Bosque seco
      //[40, 'T'], // 11. Arroz
      //[15, 'T'], // 12. Pasto
      //[15, 'G'], // 12. Pasto
      //[21, 'T'], // 13. Mosaico agropecuario (transversal)   evaluar C3 duplicado
      //[21, 'G'], // 13. Mosaico agropecuario
      //[13, 'G'], // 14. Formaciones arbustivas y otras (ID C4: 13)
      //[66, 'G'], // 14. Formaciones arbustivas y otras (ID C4: 13)
      //[12, 'G'], // 15. Formación herbácea
      //[68, 'G'], // 16. Otra área natural sin vegetación
      //[29, 'G'], // 17. Afloramiento rocoso
    ],
    
  //  Versiones de las capas temáticas transversales.  
  transversalVersions : {                                 
    bosqueseco4          : 1,   //  Versión de la capa de bosque seco.
    manglar5             : 1,   //  Versión de la capa de manglar.
    bosqinund6           : 2,   //  Versión de la capa de bosque inundable.
    plantacion9          : 7,   //  Versión de la capa de plantaciones forestales.
    fnnfinund11          : 6,   //  Versión de la capa de vegetación herbácea inundable.
    herbazal12           : 4,   //  Respaldo
    formacionNB13        : 4,   //  Respaldo
    pastos15             : 2,   //  Versión de la capa de pastos.
    agricultura21        : 3,   //  Versión de la capa de agricultura.
    playa23              : 2,   //  Versión de la capa de playas.
    urbano24             : 1,   //  Versión de la capa de áreas urbanas.
    mining30             : 5,   //  Versión de la capa de minería.
    acuicultura31        : 2,   //  Versión de la capa de acuicultura.
    glaciar34            : 10,  //  Versión de la capa de glaciares.
    palma35              : 2,   //  Versión de la capa de palma aceitera.
    agua33               : 2,   //  Por definir
    arroz40              : 2,   //  Versión de la capa de arroz.
    lomas70              : 2,   //  Versión de la capa de lomas.
    salar61              : 3,   //  Versión de la capa de salares.
    salina32             : 2,   //  Versión de la capa de salinas costeras.
    otherAnthropicArea25 : 3    //  Versión de la capa de otras áreas antrópicas.
  },
  visualization       : {                                 //  Opciones de visualización en el mapa.
    showTransversalLayers: false  //  Agregar los transversales al mapa
  },
  exportOptions       : {                                 //  Opciones para exportar los resultados.
    pyramidingEnabled: false  //  Activa la opción de pirámides definida para la exportación.
  },
  validation          : {                                 //  Comprobaciones de las capas y regiones de entrada.
    checkClasses : false,  //  Si es true: verifica que los recursos transversales estén correctamente llamados
    checkRegions : false   //  Verifica que todas las regiones y versiones existan
  },
  outputVersion       : 1,                                //  Versión de salida
  metadataSource      : 'Instituto del Bien Común (IBC)'  //  Institución o fuente registrada en los metadatos del resultado.
};

var assetsRemap = param.remapAssets  // Toda la serie

//  LISTA COMPLETA DE AÑOS

var yearsList = [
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

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  DIRECTORIOS Y RECURSOS

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths(param.country);

var dirinput = paths.clasificacionFiltros
var dirout = paths.integracionRegion
var dirTransv = paths.transversales;
var regionesclass = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-clasificacion-mbperu-3'
var regionesclassRaster = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/per-regiones-clasificacion-mbperu-3'

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4

//  MOSAICOS LANDSAT

var AssetMosaic= [paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2]

var mosaics_coll = ee.ImageCollection(AssetMosaic[0])
                     .merge(ee.ImageCollection(AssetMosaic[1]))
                     .merge(ee.ImageCollection(AssetMosaic[2]))
                    .filter(ee.Filter.eq('country', 'PERU'))
                    .select(["blue_median","green_median", "red_median", "nir_median", "swir1_median", "swir2_median"])
                    
var regionesMOS = ee.Image("projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/mb-peru-regiones-mosaico-2");

var mosaics = mosaics_coll
                        .map(
                            //  Función que enmascara el mosaico con la región correspondiente a su propiedad
                            //  region_code.
                            function (image) {
                                return image.updateMask(
                                    regionesMOS.eq(ee.Number.parse(image.get('region_code')).toInt16()));
                            }
                        );                          
                          
var years = ee.List.sequence(1985,2025).getInfo()
var bandNames = ee.List(
    years.map(
        //  Función que construye el nombre de la banda classification_AAAA.
        function (year) {
            return 'classification_' + String(year);
        }
    )
);

//  FUNCIONES AUXILIARES

/**
 * Función que copia la banda de year y la añade con el nombre del año siguiente.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number} year - Año o límite temporal utilizado por la función.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var duplicateImage = function(image, year){
  var bandtodup = image.select('classification_'+year)
  var newband = bandtodup.rename('classification_'+(year+1))
  var finalimage = image.addBands(newband)
  return finalimage
}

//  CARGA DE CAPAS TRANSVERSALES

var manglar5 = ee.Image(dirTransv +'MANGROVE/INTEGRATION/PERU-MANGROVE-' + param.transversalVersions.manglar5)
                    .eq(5).multiply(5)
                    .byte()
                    .selfMask();
                    
print('manglar5',manglar5)

var bosqinund6 = ee.Image(dirTransv + 'FLOODED-FOREST/INTEGRATION/PERU-FLOODED-FOREST-' + param.transversalVersions.bosqinund6)
                    .eq(6).multiply(6)
                    .byte()
                    .selfMask();
                    
print('bosqinund6',bosqinund6)

var bosqueseco4 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/DRY-FOREST/INTEGRATION/PERU-DRY-FOREST-' + param.transversalVersions.bosqueseco4)
                    .eq(4).multiply(4)
                    .byte()
                    .selfMask();

print('bosqueseco4',bosqueseco4)

var plantacion9 = ee.Image(dirTransv + 'PLANTED-FOREST/INTEGRATION/PERU-PLANTED-FOREST-'+param.transversalVersions.plantacion9)
                      .eq(9).multiply(9)
                      .byte()
                      .selfMask();
                      
print('plantacion9',plantacion9)

var pastos15 = ee.Image(dirTransv + 'PASTURE/INTEGRATION/PERU-PASTURE-' + param.transversalVersions.pastos15)
                .eq(15).multiply(15)
                .byte()
                .selfMask();
                
print('pastos15',pastos15)

var herbazal12 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/PASTURE/INTEGRATION/PERU-GRASSLAND-' + param.transversalVersions.herbazal12)
                .eq(12).multiply(12)
                .byte()
                .selfMask();

herbazal12 =  duplicateImage(herbazal12, 2024)    

print('herbazal12',herbazal12)

var formacionNB13 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/SCRUB/INTEGRATION/PERU-SCRUB-' + param.transversalVersions.formacionNB13)
                .eq(13).multiply(13)
                .byte()
                .selfMask();

formacionNB13 =  duplicateImage(formacionNB13, 2024)   

print('formacionNB13',formacionNB13)

var arroz40 = ee.Image(dirTransv + 'AGRICULTURE/RICE/INTEGRATION/PERU-RICE-'+param.transversalVersions.arroz40)
                        .eq(40).multiply(40)
                        .byte()
                        .selfMask();
        
print('arroz40',arroz40)

var agricultura21 = ee.Image(dirTransv + 'AGROPECUARIO/INTEGRATION/PERU-AGROPECUARIO-'+param.transversalVersions.agricultura21)
                .eq(21).multiply(21)
                .byte()
                .selfMask();
  
print('agricultura21',agricultura21)

var playa23 = ee.Image(dirTransv +'BEACH/INTEGRATION/PERU-BEACH-'+param.transversalVersions.playa23)
                        .eq(23).multiply(23)
                        .byte()
                        .selfMask();
        
print('playa23',playa23)

var urbano24 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/URBAN/INTEGRATION/PERU-URBAN-' +param.transversalVersions.urbano24) 
                  .eq(24).multiply(24)
                  .byte()
                  .selfMask();

print('urbano24',urbano24)
                                     
var mining30 = ee.Image(dirTransv +'MINING/INTEGRATION/PERU-MINING-'+param.transversalVersions.mining30)
                .eq(30).multiply(30)
                .byte()
                .selfMask()

print('mining30',mining30)

var fnnfinund11 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/FLOODABLE/INTEGRATION/PERU-FLOODABLE-' + param.transversalVersions.fnnfinund11)
                    .eq(11).multiply(11)
                    .byte()
                    .selfMask();

print('fnnfinund11',fnnfinund11)

var clasif_water = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/WATER/PERU-WATER-'+param.transversalVersions.agua33)

var agua33 = clasif_water
                .eq(33).multiply(33)
                .byte()
                .selfMask();

agua33 =  duplicateImage(agua33, 2024)

print('agua33',agua33)

var glaciar34 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GLACIER/PERU-GLACIER-V'+param.transversalVersions.glaciar34)
                .eq(34).multiply(34)
                .byte()
                .selfMask();

print('glaciar34',glaciar34)

var palma35 = ee.Image(dirTransv + 'AGRICULTURE/OIL-PALM/INTEGRATION/PERU-OIL-PALM-'+param.transversalVersions.palma35)
              .eq(35).multiply(35)
              .byte()
              .selfMask();

print('palma35',palma35)

var lomas70 = ee.Image(dirTransv + 'FOG-OASIS/INTEGRATION/PERU-FOG-OASIS-'+param.transversalVersions.lomas70)
              .eq(70).multiply(70)
              .byte()
              .selfMask();
  
print('lomas70',lomas70)

var salar61 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/SALT-FLATS/INTEGRATION/PERU-SALT-FLATS-'+param.transversalVersions.salar61)
              .eq(61).multiply(61)
              .byte()
              .selfMask();

print('salar61',salar61)

var salina32 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/SALT-FLATS/INTEGRATION/PERU-SALT-FLATS-'+param.transversalVersions.salina32)
              .eq(32).multiply(32)
              .byte()
              .selfMask();

print('salina32',salina32)

var acuicultura31 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/AQUACULTURE/INTEGRATION/PERU-AQUACULTURE-'+param.transversalVersions.acuicultura31)
              .eq(31).multiply(31)
              .byte()
              .selfMask()
print('acuicultura31',acuicultura31)

var otherAnthropicArea25 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/AGROPECUARIO/OTHER-ANTHROPIC-AREA/INTEGRATION/PERU-OTHER-ANTHROPIC-AREA-'+param.transversalVersions.otherAnthropicArea25)
              .eq(25).multiply(25)
              .byte()
              .selfMask();

/**
 * INTEGRACIÓN REGIONAL
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Integración de clasificaciones
var integracion_coll = ee.List([])
var integracion_gener = ee.List([])
var integracion_list_remap = ee.List([]);

//  Función que integra los transversales de una región y versión y acumula los productos regionales.
param.regionVersions.forEach(function(codeAndVersion){
  
  var region = codeAndVersion[0];
  var versionRegion = codeAndVersion[1];

  //  Buscar imágenes para esa región y versión
  var collectionRegion = ee.ImageCollection(dirinput)
      .filterMetadata('version', 'equals', versionRegion)
      .filterMetadata('code_region', 'equals', region);
  
  if(param.validation.checkRegions){
  //  Contar imágenes
  var count = collectionRegion.size();

  //  Imprimir advertencia si no existe
  //  Función que informa si se encontraron imágenes para la región y versión solicitadas.
  count.evaluate(function(n){
    if (n === 0){
      print('⚠️ Revisar: no existe clasificación para región', region, 'versión', versionRegion);
    } else {
      print('✔ Región', region, 'versión', versionRegion, 'OK (' + n + ' imagen)');
    }
  });
  
  }    
  var ClassGeneralList = ee.ImageCollection(collectionRegion)
                      .mosaic()
                      .byte();
                      
  var regionsRaster = ee.Image(regionesclassRaster).eq(region).selfMask();

  var regioV = ee.FeatureCollection(regionesclass)
                    .filterMetadata("id_regionC","equals", region);
                    
  var ClassGeneral = ClassGeneralList.updateMask(regionsRaster)
  
  integracion_gener = integracion_gener.add(ClassGeneral)

  //  Diccionario de clases

  var assetsClasificaciones = {
      '4-T': bosqueseco4,
      '5-T': manglar5,
      '6-T': bosqinund6,
      '9-T' : plantacion9,
      '11-T': fnnfinund11,
      '12-T': herbazal12,
      '13-T' : formacionNB13,
      '15-T': pastos15,
      '40-T': arroz40,
      '21-T': agricultura21,
      '23-T': playa23,
      '24-T': urbano24,
      '30-T': mining30,
      '31-T': acuicultura31,
      '33-T': agua33,
      '34-T': glaciar34,
      '35-T': palma35,
      '61-T': salar61,
      '32-T': salina32,
      '25-T': otherAnthropicArea25,
      '70-T': lomas70,
      '3-G': ClassGeneral.eq(3).multiply(3).selfMask(),
      '4-G': ClassGeneral.eq(4).multiply(4).selfMask(),
      '6-G': ClassGeneral.eq(6).multiply(6).selfMask(),
      '9-G': ClassGeneral.eq(9).multiply(9).selfMask(),
      '11-G': ClassGeneral.eq(11).multiply(11).selfMask(),
      '12-G': ClassGeneral.eq(12).multiply(12).selfMask(),
      '13-G': ClassGeneral.eq(13).multiply(13).selfMask(),
      '15-G': ClassGeneral.eq(15).multiply(15).selfMask(),
      '18-G': ClassGeneral.eq(18).multiply(18).selfMask(),
      '21-G': ClassGeneral.eq(21).multiply(21).selfMask(),
      '23-G': ClassGeneral.eq(23).multiply(23).selfMask(),
      '24-G': ClassGeneral.eq(24).multiply(24).selfMask(),
      '25-G': ClassGeneral.eq(25).multiply(25).selfMask(),
      '27-G': ClassGeneral.eq(27).multiply(27).selfMask(),
      '29-G': ClassGeneral.eq(29).multiply(29).selfMask(),
      '30-G': ClassGeneral.eq(30).multiply(30).selfMask(),
      '33-G': ClassGeneral.eq(33).multiply(33).selfMask(),
      '34-G': ClassGeneral.eq(34).multiply(34).selfMask(),
      '35-G': ClassGeneral.eq(35).multiply(35).selfMask(),
      '66-G': ClassGeneral.eq(66).multiply(66).selfMask(),
      '68-G': ClassGeneral.eq(68).multiply(68).selfMask(),
      '72-G': ClassGeneral.eq(72).multiply(72).selfMask(),
      };

  //  Integración

  var list_integrate = ee.List(param.integrationRules).reverse().getInfo();
  
  var integracion_v1 = ClassGeneral.multiply(0).add(27);
  
if (param.validation.checkClasses){
  
   //  Función que combina el transversal de la clase con la integración regional.
   list_integrate.forEach(function(clase) {
      var key = clase[0]+'-'+clase[1];
      var asset = assetsClasificaciones[key];
      
      if(asset){
        integracion_v1 = integracion_v1.blend(ee.Image(asset));
      } else {
        print('⚠️ clase no encontrada', key);
        
      }
  }); 
} else { 
  
    //  Función que combina el transversal de la clase con la integración regional.
    list_integrate.forEach(function(clase) {
          integracion_v1 = integracion_v1.blend(ee.Image(assetsClasificaciones[clase[0]+'-'+clase[1]]))
  });
  
}

  var prefixo_out = param.country+ '-' + region + '-' + param.outputVersion;

  integracion_v1 = integracion_v1.toByte().updateMask(regionsRaster);

  /**
   * FILTROS, REMAPEOS Y CORRECCIONES
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  Reclasificación por periodos
  var polygons = param.remapGeometries;
  var integracion_remap = remapWithPolygons(integracion_v1, polygons, years);
  
  integracion_remap = integracion_remap.where(integracion_remap.eq(13), 66).updateMask(regionsRaster);

  //  Asignación de propiedades

  integracion_remap = integracion_remap  //.updateMask(regionsRaster)
                              .set('code_region', region)
                              .set('pais', param.country)
                              .set('version', param.outputVersion)
                              .set('descripcion', 'integracion-region');

  /**
   * EXPORTACIÓN Y PRODUCTOS
   * ------------------------------------------------------------------------------------------------------------------
   */

  Export.image.toAsset({
    'image': integracion_remap,  //  Cambiado de integracion_v1 a integracion_list_remap
    'description': prefixo_out,
    'assetId': dirout+'/'+ prefixo_out,
    'pyramidingPolicy': {
        '.default': 'mode'
    },
    'region': regioV.geometry().bounds(),
    'scale': 30,
    'maxPixels': 1e13
  });

  integracion_coll = integracion_coll.add(integracion_v1);                 //  Cambiado de integracion_v1 a integracion_list_remap
  integracion_list_remap = integracion_list_remap.add(integracion_remap);  //  Cambiado de integracion_v1 a integracion_list_remap

});

//  VISUALIZACIÓN FINAL

//  Genera una sola imagen a partir de todas las integraciones regionales
//  Resultado final SIN remapeos espaciales adicionales
var integracion_list = ee.ImageCollection(integracion_coll).mosaic();

//  Resultado final CON remapeos aplicados
var integracion_list_remap = ee.ImageCollection(integracion_list_remap).mosaic();

//  Construcción de la lista de regiones procesadas

//  Inicializa una lista vacía donde se almacenarán los códigos de región
var listReg = ee.List([]);

//  Función que almacena los códigos y regiones en la lista.
param.regionVersions.forEach(function(codeAndVersion) {
    var region = codeAndVersion[0];
    listReg = listReg.add(region);
});

print('Regiones integradas', listReg);

//  Genera la máscara ráster para una región específica

//  Función que construye la máscara ráster del identificador regional.
var regionsRasterList = ee.List(listReg).map( function(regionOne){
  var regionR = ee.Image(regionesclassRaster).eq(ee.Number.parse(regionOne)).selfMask();
  return regionR;
});

regionsRasterList = ee.ImageCollection(regionsRasterList).mosaic();

//  Creación de la máscara ráster multirregional

//  Genera un mosaico de las clasificaciones generales regionales
//  Sirve como capa de referencia para comparación y control de calidad
var integra = ee.ImageCollection(integracion_gener)
  .mosaic();

//  Imprime la clasificación general consolidada
print(integra, 'integracion');

/**
 * Función que aplica secuencialmente los cambios class_original a class_final de los polígonos configurados.
 *
 * Dependencias externas: assetsRemap.
 *
 * @param {ee.Image} datos_integrado - Imagen de entrada con las bandas utilizadas por el
 * procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var remap = function (datos_integrado){
  var remapCollection = ee.FeatureCollection(
      assetsRemap.map(
          //  Función que carga el elemento como una colección de entidades.
          function (item) {
              return ee.FeatureCollection(item);
          }
      )
  ).flatten();
  
  var integratedRemaped = remapCollection.iterate(
      //  Función que reemplaza class_original por class_final dentro del polígono.
      function (feature, image) {
          image = ee.Image(image);
  
          var polygon = ee.FeatureCollection(feature);
          var original = ee.Image().paint(polygon, 'class_original')
              .clipToBoundsAndScale(polygon.geometry(), null, null, null, 30);
  
          var final = ee.Image().paint(polygon, 'class_final')
              .clipToBoundsAndScale(polygon.geometry(), null, null, null, 30);
  
          return image.where(image.eq(original), final);
      },
      datos_integrado
  );
  
  return integratedRemaped
};

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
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
        var t1 = ee.Number.parse( layer.get('t1') );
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

//  VISUALIZACIÓN ANUAL DE MOSAICOS, CAPAS TRANSVERSALES E INTEGRACIÓN FINAL

var Mapp = require('users/joaovsiqueira1/packages:Mapp.js');
/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.setOptions({
    'styles': {
        'Dark': Mapp.getStyle('Dark')
    }
});

for (var yearI = 0; yearI < param.years.length; yearI++) {
  
  var vis = {
    'bands': 'classification_'+param.years[yearI],
    'min': 0,
    'max': 72,
    'palette': palette
  };

  //  Selección de bandas anuales para cada capa transversal

  //  Cada imagen transversal contiene múltiples bandas (una por año),
  //  Aquí se extrae únicamente la banda correspondiente al año en evaluación
  
  var yearmanglar5 = manglar5.select('classification_' + param.years[yearI]);
  var yearbosqinund6 = bosqinund6.select('classification_' + param.years[yearI]);
  var yearbosqueseco4 = bosqueseco4.select('classification_' + param.years[yearI]);
  var yearplantacion9 = plantacion9.select('classification_' + param.years[yearI]);
  var yearFnnfinund11 = fnnfinund11.select('classification_' + param.years[yearI]);
  var yearherbazal12 = herbazal12.select('classification_' + param.years[yearI]);
  var yearPastos15 = pastos15.select('classification_' + param.years[yearI]);
  var yeararroz40 = arroz40.select('classification_' + param.years[yearI]);
  var yearformacionNB13 = formacionNB13.select('classification_' + param.years[yearI]);
  var yearagricultura21 = agricultura21.select('classification_' + param.years[yearI]);
  var yearplaya23 = playa23.select('classification_' + param.years[yearI]);
  var yearUrbano = urbano24.select('classification_' + param.years[yearI]);
  var yearMining = mining30.select('classification_' + param.years[yearI]);
  var yearAgua33 = agua33.select('classification_' + param.years[yearI]); 
  var yearGlaciar = glaciar34.select('classification_' + param.years[yearI]); 
  var yearPalma = palma35.select('classification_' + param.years[yearI]);
  var yearlomas70 = lomas70.select('classification_' + param.years[yearI]);
  var yearsalar61 = salar61.select('classification_' + param.years[yearI]);
  var yearsalina32 = salina32.select('classification_' + param.years[yearI]);
  var yearOtherAnthropicArea = otherAnthropicArea25.select('classification_'+ param.years[yearI]);
  var yearAcuicultura31 = acuicultura31.select('classification_' + param.years[yearI]);  

  //  Lista estructurada de capas transversales para visualización

  var listTrans = [
                  [yearmanglar5, 'Manglar 5'],
                  [yearbosqinund6, 'Bosque Inundable 6 '],
                  [yearbosqueseco4, 'Bosque Seco 4 '],
                  [yearplantacion9,'plantacion forestal 9 '],
                  [yearherbazal12,'Herbazal 12'], 
                  [yearFnnfinund11,'Inundable 11'], 
                  [yearPastos15,'Pastos 15'],
                  [yeararroz40,'Arroz 40'],
                  [yearagricultura21,'MosaicCultivo 21'],
                  [yearplaya23,'Playa'], 
                  [yearUrbano,'Urbano'], 
                  [yearMining,'Mineria'], 
                  [yearAgua33,'Agua'], 
                  [yearGlaciar,'Glaciar'],
                  [yearlomas70,'Lomas Costeras'],
                  [yearsalar61,'Salares'],
                  [yearOtherAnthropicArea,'Otra area antropica sin vegetación'],
                  [yearAcuicultura31, 'acuicultura'],
                  [yearsalina32, 'salina32'],
                  ];

//  Visualización de capas transversales

if(param.visualization.showTransversalLayers){  
  //  Función que visualiza el transversal enmascarado con las regiones seleccionadas.
  listTrans.forEach(function(transv){
    Map.addLayer(transv[0].updateMask(regionsRasterList), vis, transv[1] + '-' + param.years[yearI],false
  )
  })  
}

      //  Visualización de la clasificación general consolidada

      Map.addLayer(
      mosaics.filterMetadata('year', 'equals', param.years[yearI])
                      .mosaic(),  // .updateMask(regionsRasterList),
      {
        'bands': ['swir1_median', 'nir_median', 'red_median'],
        'gain': [0.08, 0.06, 0.2],
      },
      'Mosaic' + '-' + param.years[yearI],
      false
    );

    Map.addLayer(
      integra.updateMask(regionsRasterList),
      vis, 'classifGeneral' + '-' + param.years[yearI], 
      false
    );
    
  if(param.exportOptions.pyramidingEnabled){
    Map.addLayer(
      integracion_list.reproject('EPSG:4326', null, 30),
      vis, 'integracion' + '-' + param.years[yearI],
      false
    );
    Map.addLayer(
      integracion_list_remap.reproject('EPSG:4326', null, 30),
      vis, 'integracion' + '-remap-' + param.years[yearI], 
      false
    );
    
  } else {
    Map.addLayer(
      integracion_list,
      vis, 'integracion' + '-' + param.years[yearI],
      false
    );
    Map.addLayer(
      integracion_list_remap,
      vis, 'integracion' + '-remap-' + param.years[yearI], 
      false
    );
    }
}

var assetregionVectors= paths.regionVector
var RegionVector = ee.FeatureCollection(assetregionVectors);

Map.addLayer(RegionVector.style({fillColor: '00000000',color:'black', width: 1}), {}, 'RegionVector', false);
Map.addLayer(regionsRasterList, {}, 'regionsRasterList', false);


