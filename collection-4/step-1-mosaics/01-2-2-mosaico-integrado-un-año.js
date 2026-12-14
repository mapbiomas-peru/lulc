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
        [[[-72.6682745209142, -12.363051873294209],
          [-72.6682745209142, -13.386523123575337],
          [-69.61613523868763, -13.386523123575337],
          [-69.61613523868763, -12.363051873294209]]], null, false),
    BSE = /* color: #130aff */ee.Geometry.MultiPoint(
        [[-80.90404424915393, -6.117552497734038],
         [-80.58986737900264, -5.721328935489344],
         [-79.59183647476884, -5.7749873689712725],
         [-79.61758568131181, -5.788821202016458]]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * MOSAICO INTEGRADO DE UN AÑO
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mosaicos
 *
 * @Descripción
 * Integra y visualiza los mosaicos del Perú para el año seleccionado, aplicando la máscara de regiones
 * de mosaico.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - previewYears {Number}: Año del mosaico que se desea visualizar.
 *
 * @notas_adicionales
 * Geometrías importadas sin uso en el procesamiento actual: geometry, BSE.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Valeria Llactayo - 2025
 *
 * @versión
 * Colección 4
 */

var previewYears =  2022;  //  Define el año de interés.

var fileName     = 'mosaic-' + String(previewYears);  //  Nombre del archivo de salida

//  Obtiene el mosaico.
var mosaicPE = ee.ImageCollection("projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2")
                     .merge(ee.ImageCollection("projects/mapbiomas-raisg/MOSAICOS/mosaics-2"))
                     .merge(ee.ImageCollection('projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2'))
                    .filterMetadata('year', 'equals', previewYears)
                    .filter(ee.Filter.eq('country', 'PERU'))
                    .select(["blue_median","green_median", "red_median", "nir_median", "swir1_median", "swir2_median"])
                    
var regionesMOS = ee.Image("projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/mb-peru-regiones-mosaico-2");

mosaicPE = mosaicPE
                        .map(
                            //  Función que enmascara el mosaico con la región correspondiente a su propiedad
                            //  region_code.
                            function (image) {
                                return image.updateMask(
                                    regionesMOS.eq(ee.Number.parse(image.get('region_code')).toInt16()));
                            }
                        );

var mosaic  = mosaicPE.mosaic()

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Muestra el mosaico en el mapa.
Map.addLayer(mosaic, 
    {
        bands: 'swir1_median,nir_median,red_median',
        gain: '0.08,0.06,0.2',
        gamma: 0.75
    },
    
    'mapbiomas mosaic PE ' + previewYears
);

var  regions = ee.FeatureCollection('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-clasificacion-mosaicos-5')
var grids = ee.FeatureCollection('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/grid-world')

//  Visualización para regiones

//  Map.addLayer(regions, {}, 'regiones mosaico', false)

Map.addLayer(regions.style({
  color: 'black',        //  Color del borde
  width: 1,              //  Grosor
  fillColor: '00000000'  //  Transparencia ('0' es transparencia)
}), {}, 'regiones', false);

//  Visualización para grillas

//  Map.addLayer(grids, {},'grillas', false) //  Visualización por defecto

Map.addLayer(grids.style({
  color: 'red',          //  Color del borde
  width: 1.5,            //  Grosor
  fillColor: '00000000'  //  Transparencia ('0' es transparencia)
}), {}, 'grillas', false);
