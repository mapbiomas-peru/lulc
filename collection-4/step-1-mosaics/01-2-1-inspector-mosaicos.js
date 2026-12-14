/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var mosaicos_sin_cambios = /* color: #d63000 */ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Point([-79.40293955160315, -6.482644645780358]),
            {
              "system:index": "0"
            }),
        ee.Feature(
            ee.Geometry.Point([-78.94921681133914, -7.6620020025757505]),
            {
              "system:index": "1"
            })]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * INSPECTOR DE MOSAICOS
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mosaicos
 *
 * @Descripción
 * Reúne mosaicos de las colecciones disponibles y visualiza el año seleccionado dentro de una región
 * de mosaico, junto con las cartas y límites regionales.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *   - previewYears {Number}: Año o años seleccionados para visualizar o analizar.
 *   - outputVersion {String}: Versión del producto seleccionado.
 *
 * @notas_adicionales
 * mosaicos_sin_cambios: geometría de referencia para filtrar espacialmente la colección de mosaicos.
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
  regionId      : 701,     // 702 Amazonía baja, 701 Amazonía alta
  country       : "PERU",  //  Nombre del país utilizado para seleccionar los insumos.
  previewYears  : 2025,    //  Años que se mostrarán en el mapa.
  outputVersion : '1'      //  Revisar la tabla de envíos
};

//  IDENTIFICADOR DE LA COLECCIÓN
var assetRegions = "projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-clasificacion-mosaicos-5";
var assetGrids = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/grid-world';

var keys = Object.keys(param);

var mosaicCol = ee.ImageCollection("projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2")
                     .merge(ee.ImageCollection("projects/mapbiomas-raisg/MOSAICOS/mosaics-2"))
                     .merge(ee.ImageCollection('projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2'))
                     
//  Obtiene la colección.
var collection = mosaicCol.filterMetadata('year', 'equals', param.previewYears)
                    .filter(ee.Filter.eq('country', 'PERU'))
                    .select(["blue_median","green_median", "red_median", "nir_median", "swir1_median", "swir2_median"])

var regionesMOS = ee.Image("projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/mb-peru-regiones-mosaico-2");

var mosaicPE = collection
                        .map(
                            //  Función que enmascara el mosaico con la región correspondiente a su propiedad
                            function (image) {
                                //  REGION_CODE.
                                return image.updateMask(
                                    regionesMOS.eq(ee.Number.parse(image.get('region_code')).toInt16()));
                            }
                        );

var mosaic  = mosaicPE.mosaic()

//  Obtiene la región.
var region = ee.FeatureCollection(assetRegions)
    .filter(ee.Filter.eq("id_region", parseInt(param.regionId, 10)));
print(region)
//  Obtiene las cuadrículas.
var grids = ee.FeatureCollection(assetGrids)
    .filter(ee.Filter.bounds(region));

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Capas
 */
Map.addLayer(region.style({ fillColor: '00000000'}), {}, "Regions");

Map.addLayer(mosaic.clip(region),
    {
        "bands": "swir1_median,nir_median,red_median",
        "gain": "0.08,0.06,0.2",
        "gamma": 0.75
    },
    "mosaic-"+param.previewYears
);

var style = {
    "color": "ff0000",
    "fillColor": "ff000000",
    "width": 2
};

Map.addLayer(grids.style(style),
    {
        "format": "png"
    },
    "grids"
);

/**
 * Imprime los nombres de las cuadrículas.
 */

print("copy the content bellow and past into a csv file");
print("grid_name,year,region_code");

collection.filter(ee.Filter.bounds(mosaicos_sin_cambios))
    .reduceColumns(ee.Reducer.toList(), ["grid_name"])
    .get('list')
    .evaluate(
        //  Función que imprime la carta junto con los años y la región configurados.
        function (gridNames) {
            gridNames.forEach(
                //  Función que imprime la carta junto con los años y la región configurados.
                function (gridName) {
                    print(gridName + "," + param.previewYears + "," + param.regionId);
                }
            );
        }
    );
