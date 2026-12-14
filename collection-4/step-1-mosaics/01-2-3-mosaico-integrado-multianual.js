/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry_21 = /* color: #d63000 */ee.Geometry.MultiPoint(),
    geometry_2023 = /* color: #260cd6 */ee.Geometry({
      "type": "GeometryCollection",
      "geometries": [
        {
          "type": "Polygon",
          "coordinates": [
            [
              [
                -70.5798842022956,
                6.067846207204013
              ],
              [
                -70.5798842022956,
                6.067035383348475
              ],
              [
                -70.57911172609931,
                6.067035383348475
              ],
              [
                -70.57911172609931,
                6.067846207204013
              ]
            ]
          ],
          "geodesic": false,
          "evenOdd": true
        },
        {
          "type": "Point",
          "coordinates": [
            -75.09763648004147,
            -11.213658185335694
          ]
        },
        {
          "type": "Point",
          "coordinates": [
            -75.09008337945554,
            -11.193114588162283
          ]
        }
      ],
      "coordinates": []
    });
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * MOSAICOS INTEGRADOS MULTIANUALES
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mosaicos
 *
 * @Descripción
 * Integra las colecciones de mosaicos y agrega al mapa una capa por año, utilizando las regiones de
 * mosaico para delimitar cada imagen.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *
 * @notas_adicionales
 * Geometrías importadas sin uso en el procesamiento actual: geometry_21.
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

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  country: 'PERU'  //  Nombre del país utilizado para seleccionar los insumos.
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Recursos y años de procesamiento
 
var regionesclass = ee.FeatureCollection('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-clasificacion-mbperu-3-andes'); 
var regionesMOS = ee.Image("projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-mosaicos-mbperu-3");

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

//  Mosaico

var mosaics_coll = ee.ImageCollection("projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2")
                     .merge(ee.ImageCollection("projects/mapbiomas-raisg/MOSAICOS/mosaics-2"))
                     .merge(ee.ImageCollection('projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2'))
                    .filter(ee.Filter.eq('country', param.country))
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

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Función que añade al mapa el mosaico del año actual.
years.forEach(function(year){
  
    var mosaic_year = mosaics.filterMetadata('year', 'equals',year).mosaic()

    //  Muestra el mosaico en el mapa.
    Map.addLayer(mosaic_year, 
        {
            bands: 'swir1_median,nir_median,red_median',
            gain: '0.08,0.06,0.2',
            gamma: 0.75
        },
        
        'mosaic-' + year
    , false);
    
})

