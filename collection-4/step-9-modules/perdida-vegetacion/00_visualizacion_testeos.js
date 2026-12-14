/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = /* color: #d63000 */ee.Geometry.MultiPoint();
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * VISUALIZADOR DE PÉRDIDA DE VEGETACIÓN
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Pérdida de vegetación y vegetación secundaria
 *
 * @Descripción
 * Compara versiones del producto de pérdida de vegetación, con y sin filtro espacial, para los años
 * seleccionados.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - years {Array}: Año o años seleccionados para visualizar o analizar.
 *   - versions {Array}: Versiones del producto sin filtro espacial que se visualizarán.
 *   - versions_ft {Array}: Versiones del producto con filtro espacial que se visualizarán.
 *   - annualReferenceVersion {String}: Versión de la clasificación anual de referencia.
 *   - mosaicAsset {String}: Ruta de una colección de mosaicos para la visualización.
 *   - mosaicAssetP2 {String}: Ruta de una colección de mosaicos para la visualización.
 *   - mosaicAssetP3 {String}: Ruta de una colección de mosaicos para la visualización.
 *   - colors {Array}: Colores de las clases para la visualización.
 *   - parameters {Object}: Parámetros de visualización del producto.
 *
 * @notas_adicionales
 * Geometrías importadas sin uso en el procesamiento actual: geometry.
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

//  Años a visualizar
var years          = [2001,2025];

//  Versiones "base" (sin filtro espacial) a visualizar.
var versions       = [];

//  Versiones con filtro espacial (col_ft) a visualizar.
var versions_ft    = ['25-1', '25-2', '25-5', '25-7'];

var version_annual = '25-7';  //  Versión de deforestación anual.

/*
 * @procesamiento
 * El flujo de procesamiento incluye:
 *
 * 1. Cargar las colecciones de pérdida de vegetación y las clasificaciones anuales de referencia.
 * 2. Seleccionar las versiones con y sin filtro espacial.
 * 3. Preparar las máscaras y los mosaicos de los años solicitados.
 * 4. Añadir los productos seleccionados y las capas de referencia al mapa.
 * 5. Mostrar las leyendas para comparar las versiones.
 */

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Versiones de recursos a cargar

var col         = ee.ImageCollection('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/PRODUCTS/SECONDARY-VEGETATION/loss-natural-vegetation-secondary-vegetation');
var col_ft      = ee.ImageCollection('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/PRODUCTS/SECONDARY-VEGETATION/loss-natural-vegetation-secondary-vegetation-ft');

var col_annual = ee.ImageCollection(  'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/PRODUCTS/SECONDARY-VEGETATION/deforestation-secondary-vegetation-annual');

var minam       = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/PNCB_perdida_bosque_2021_2025');
var regionsclass   = ee.FeatureCollection('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/STATS/COLECCION2/bioma-pais');
var regionraster   = ee.Image('projects/mapbiomas-raisg/MAPBIOMAS-PERU/DATOS-AUXILIARES/ESTADISTICAS/COLECCION2/bioma-pais-raster').eq(4).selfMask();

print(col, 'col');
print(col_ft, 'col-ft');
print(col_annual, 'deforestation-secondary-vegetation-annual');
print(minam, 'minam');

//  Mosaicos
var assetMosaic               = "projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2";
var assetMosaicP2             = "projects/mapbiomas-raisg/MOSAICOS/mosaics-2";
var assetMosaicP3             = "projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2";

//  Carga de datos MINAM

//  Función que calcula el desplazamiento del año respecto de 2000.
var values = years.map(function(year) {
  return year - 2000;
});

print(values);

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

var mask = minam.remap(
  values,                            //  Valores a buscar
  ee.List.repeat(1, values.length),  //  Todos pasan a 1
  0                                  //  El resto a 0
).selfMask();

//  Función que genera un índice consecutivo empezando en uno.
var displayValues = years.map(function(_, i) {
  return i + 1;
});

var selected = minam.remap(
  values,
  displayValues,
  0
).selfMask();

var colors = [
  '00E5FF',
  '7C4DFF',
  'FF00C8',
  'FFD600',
  '212121' 
];

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(selected, {
  min: 1,
  max: displayValues.length,
  palette: colors.slice(0, displayValues.length)
}, 'MINAM');

//  Paleta de visualización
var vis = {
    min: 0,
    max: 7,
    palette: [
        '#ffffff',  // 0: Sin datos
        '#faf5d1',  // 1: Antrópico
        '#3f7849',  // 2: Vegetación primaria
        '#5bcf20',  // 3: Vegetación secundaria
        '#ea1c1c',  // 4: Pérdida de vegetación primaria
        '#b4f792',  // 5: Recuperación de vegetación secundaria
        '#fe9934',  // 6: Pérdida de vegetación secundaria
        '#303149'   // 7: Otras transiciones
    ],
    format: 'png'
};

//  Visualización por año

var aniosC4 = years;
var bandNamesPeriodo = ee.List(
    aniosC4.map(
        //  Función que construye el nombre de la banda classification_AAAA.
        function (year) {
            return 'classification_' + String(year);
        }
    )
);

var mosaicsRAISG = getMosaic([assetMosaic,assetMosaicP2,assetMosaicP3], aniosC4);

//  Función que visualiza el mosaico y las versiones de vegetación secundaria correspondientes al año.
years.forEach(function(year) {

    var band = 'classification_' + year;

    //  Mosaico Landsat

    var mosaicYear = mosaicsRAISG
        .filterMetadata('year', 'equals', year)
        .mosaic();

    Map.addLayer(
        mosaicYear.updateMask(regionraster),
        {
            bands: ['swir1_median', 'nir_median', 'red_median'],
            gain: [0.08, 0.06, 0.2]
        },
        year + ' | Mosaic',
        false
    );

    //  Versiones base

    //  Función que añade al mapa la clasificación base de la versión y año seleccionados.
    versions.forEach(function(version) {

        var image = col
            .filter(ee.Filter.eq('version', version))
            .select(band)
            .mosaic();

        Map.addLayer(
            image.updateMask(regionraster),
            vis,
            year + ' | Base ' + version,
            false
        );

    });

    //  Filtro espacial

    //  Función que añade al mapa la clasificación filtrada de la versión y año seleccionados.
    versions_ft.forEach(function(version) {

        var image = col_ft
            .filter(ee.Filter.eq('version', version))
            .select(band)
            .mosaic();

        Map.addLayer(
            image,
            vis,
            year + ' | FT ' + version,
            false
        );

    });

    //  Deforestación anual

    var annual = col_annual
        .filter(ee.Filter.eq('version', version_annual))
        .select(band)
        .mosaic();
    
    Map.addLayer(
        annual.updateMask(regionraster),
        vis,
        year + ' | Annual ' + version_annual,
        false
    );

});
          
Map.addLayer(
    regionsclass.style({
        color: 'red',
        fillColor: '00000000',  //  Transparente
        width: 2
    }),
    {},
    'Bioma Amazonia'
);

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que carga y combina las colecciones de mosaicos aplicando los filtros y bandas definidos en esta
 * función.
 *
 * @param {Array<string>} paths - Rutas de las colecciones de mosaicos que se combinarán.
 * @param {Array<number>|ee.List} Listyears - Años incluidos en el procesamiento.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
function getMosaic(paths, Listyears) {
  
      //  Unión de mosaico
      var Mosaic_coll = ee.ImageCollection(paths[0]).merge(ee.ImageCollection(paths[1])).merge(ee.ImageCollection(paths[2]))
                                                    .filter(ee.Filter.inList('year',Listyears))
                                                    .filterMetadata('country', 'equals', 'PERU')
                        .map(
                            //  Función que devuelve la imagen sin transformaciones.
                            function (image) {
                                return image;
                            }
                        );

      //  Variables adicionales
      var joinedMosaics = Mosaic_coll;

      //  Selección de variables
      return joinedMosaics;
      
  }

//  LEYENDA

var legendc = ui.Panel({
  style: {
    position: 'bottom-left',
    padding: '8px 12px'
  }
});

var legendTitlec = ui.Label({
  value: 'Deforestation & Secondary Vegetation',
  style: {
    fontWeight: 'bold',
    fontSize: '14px',
    margin: '0 0 8px 0',
    padding: '0'
  }
});

legendc.add(legendTitlec);

//  Colores y etiquetas

var names = [
  '0 - No data',
  '1 - Anthropogenic',
  '2 - Primary Vegetation',
  '3 - Secondary Vegetation',
  '4 - Suppression of Primary Vegetation',
  '5 - Recovery to Secondary Vegetation',
  '6 - Suppression of Secondary Vegetation',
  '7 - Other transitions'
];

/**
 * Función que construye una fila de leyenda con una muestra de color y su etiqueta.
 *
 * @param {string} color - Color de la muestra de leyenda en el formato usado por el panel.
 * @param {string} name - Texto mostrado en el gráfico o la leyenda.
 * @returns {ui.Panel} Fila de leyenda con color y texto.
 */
function makeRow(color, name) {

  var colorBox = ui.Label({
    style: {
      backgroundColor: color,
      padding: '8px',
      margin: '0 6px 4px 0'
    }
  });

  var description = ui.Label({
    value: name,
    style: {
      margin: '0 0 4px 0',
      fontSize: '12px'
    }
  });

  return ui.Panel({
    widgets: [colorBox, description],
    layout: ui.Panel.Layout.Flow('horizontal')
  });
}

//  Agregar filas
for (var i = 0; i < vis.palette.length; i++) {
  legendc.add(makeRow(vis.palette[i], names[i]));
}

Map.add(legendc);

//  LEYENDA

var legend = ui.Panel({
  style: {
    position: 'bottom-left',
    padding: '8px 15px'
  }
});

legend.add(ui.Label({
  value: 'Año de pérdida',
  style: {
    fontWeight: 'bold',
    fontSize: '14px',
    margin: '0 0 6px 0'
  }
}));

//  Leyenda MINAM

/**
 * Función que construye una fila de leyenda con una muestra de color y su etiqueta.
 *
 * @param {string} color - Color de la muestra de leyenda en el formato usado por el panel.
 * @param {string} label - Texto mostrado en el gráfico o la leyenda.
 * @returns {ui.Panel} Fila de leyenda con color y texto.
 */
function makeRow(color, label) {
  var colorBox = ui.Label({
    style: {
      backgroundColor: color,
      padding: '8px',
      margin: '0 8px 4px 0'
    }
  });

  var description = ui.Label({
    value: label,
    style: {
      margin: '0 0 4px 0'
    }
  });

  return ui.Panel({
    widgets: [colorBox, description],
    layout: ui.Panel.Layout.Flow('horizontal')
  });
}

//  Agregar filas
for (var i = 0; i < years.length; i++) {
  legend.add(makeRow(colors[i], years[i].toString()));
}

Map.add(legend);