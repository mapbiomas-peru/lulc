/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = /* color: #d63000 */ee.Geometry.Point([-79.0834365012068, -7.149821943540393]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * PÉRDIDA DE VEGETACIÓN Y VEGETACIÓN SECUNDARIA
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Pérdida de vegetación y vegetación secundaria
 *
 * @Descripción
 * Procesa la serie de cobertura y uso de suelo para identificar pérdida de vegetación y transiciones
 * de vegetación secundaria mediante reglas temporales y agrupaciones de clases.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - inputAsset {String}: Ruta del recurso utilizado como entrada o destino del procesamiento.
 *   - outputAsset {String}: Ruta del recurso utilizado como entrada o destino del procesamiento.
 *   - biomesAsset {String}: Ruta de los límites de biomas.
 *   - inputVersion {String}: Versión del producto de entrada.
 *   - outputVersion {String}: Versión del producto de salida.
 *   - previewYears {Number}: Año o años seleccionados para visualizar o analizar.
 *   - years {Array}: Año o años seleccionados para visualizar o analizar.
 *   - endTransitionYears {Array}: Años finales considerados en las reglas temporales.
 *   - filterClassIds {Array}: Clases a las que se aplica el filtro.
 *   - threeYearKernelTargetYears {Array}: Años objetivo del filtro con ventana de tres años.
 *   - rules {Array}: Reglas de reclasificación o transición aplicadas por el script.
 *   - endOfSeriesRules {Array}: Reglas de transición para el final de la serie.
 *
 * @notas_adicionales
 * Geometrías importadas sin uso en el procesamiento actual: geometry.
 *
 * Este script conserva rutas y versiones históricas de sus insumos; verifique la colección de entrada
 * antes de ejecutarlo.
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

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Importación de módulos
var palette            = require('users/mapbiomas/modules:Palettes.js').get('classification9');

//  Recursos
var assetInput         = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/integracion-pais/PERU-7';
var assetOutput        = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/PRODUCTS/SECONDARY-VEGETATION/loss-natural-vegetation-secondary-vegetation';  //  Ruta de destino de los resultados.
var assetBiomas        = "projects/mapbiomas-raisg/MAPBIOMAS-PERU/DATOS-AUXILIARES/ESTADISTICAS/COLECCION2/bioma-pais-raster";  //  Ruta del ráster de biomas.

//  Versiones del producto
var inputVersion       = '2';
var outputVersion      = '2';  //  Versión del producto de salida.

var yearVis            = 2021;  //  Años que se mostrarán en el mapa.

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Años que se utilizarán en el análisis.
var years              = [
    // 1985, 1986, 1987, 1988,
    // 1989, 1990, 1991, 1992,
    // 1993, 1994, 1995, 1996,
    // 1997, 1998,
    1999, 2000,
    2001, 2002, 2003, 2004,
    2005, 2006, 2007, 2008,
    2009, 2010, 2011, 2012,
    2013, 2014, 2015, 2016,
    2017, 2018, 2019, 2020,
    2021, 2022,
    2023, 2024
];

var SelectBandNames    = ee.List(
    years.map(
        //  Función que construye el nombre de la banda classification_AAAA.
        function (year) {
            return 'classification_' + String(year);
        }
    )
);

// 2020: (2019 + 1), 2021: (2019 + 2), 2022: (2019 + 3)
var yearsEnd           = [
    2021,
];

//  Lista de clases a las que se aplicará el filtro temporal
var classesToFilter    = [15, 18, 9, 35, 21];

//  Años a evaluar con una ventana de tres años.
var targetYearsKernel3 = [
    // 1986, 1987, 1988,
    // 1989, 1990, 1991, 1992,
    // 1993, 1994, 1995, 1996,
    // 1997, 1998, 1999,
    2000,
    2001, 2002, 2003, 2004,
    2005, 2006, 2007, 2008,
    2009, 2010, 2011, 2012,
    2013, 2014, 2015, 2016,
    2017, 2018, 2019, 2020,
    2021, 
    2022, 2023
].reverse();

// [1] Antrópico
// [2] Vegetación primaria
// [3] Vegetación secundaria
// [4] Pérdida de vegetación primaria
// [5] Recuperación de vegetación secundaria
// [6] Pérdida de vegetación secundaria
// [7] Otras transiciones

var rules              = [
    // [4] Pérdida de vegetación primaria
    [[2, 2, 1, 2], [2, 2, 2, 2]],
    [[2, 1, 2, 2], [2, 2, 2, 2]],
    [[2, 2, 1, 1], [2, 2, 4, 1]],
];

//  Reglas de transición para el final de la serie.
var rulesEnd           = [
    // [4] Pérdida de vegetación primaria
    //  Como no hay confirmación después de la deforestación,
    //  Usamos los tres años anteriores de vegetación primaria.
    //  Para reducir el ruido.
    [[2, 2, 2, 1], [2, 2, 2, 4]],
    [[3, 3, 3, 1], [3, 3, 3, 6]],
];

//  Reglas de vegetación secundaria con ventanas de cinco años.
var rulesSecVegK5      = [
    [[1, 1, 2, 2, 2], [1, 1, 5, 3, 3]],
];

//  Reglas de vegetación secundaria con ventanas de cuatro años.
var rulesSecVegK4      = [
    [[5, 3, 3, 2], [5, 3, 3, 3]],
    [[3, 2, 2, 2], [3, 3, 3, 3]],
    [[3, 2, 2, 4], [3, 3, 3, 6]],
    [[3, 3, 2, 4], [3, 3, 3, 6]],
    [[3, 3, 2, 2], [3, 3, 3, 3]],
    [[3, 3, 3, 2], [3, 3, 3, 3]],
    [[1, 2, 2, 4], [1, 1, 1, 1]],
];

//  Reglas para detectar pérdida de vegetación secundaria.
var rulesDefSecVeg     = [
    [[3, 4, 1], [3, 6, 1]],
];

/**
 * [mapbiomas_id, aggregation_id]
 * Identificadores agrupados
 * 0 - Ignorado
 * 1 - Antrópico
 * 2 - Vegetación
 */
var classes            = [

    //  Clases Nuevas C3
   
    // [1, 2], // 1. Formación boscosa
    [3, 2],  // 1.1. Bosque
    [4, 2],  // 1.2. Bosque seco
    [5, 2],  // 1.3. Manglar
    [6, 2],  // 1.4. Bosque inundable

    // [10, 2], // 2. Formación natural no boscosa
    [11, 2],  // 2.1. Pantano o formación herbácea inundable
    [12, 2],  // 2.2. Formación herbácea
    [29, 7],  // 2.3. Afloramiento rocoso  nueva clase
    [66, 2],  // 2.4. Matorral      nueva clase
    [70, 2],  // 2.5. Lomas costeras      nueva clase
    [13, 2],  // 2.6. Otra formación no boscosa

    // [14, 1], // 3. Uso agropecuario
    [15, 1],  // 3.1. Pasto
    [18, 1],  // 3.2. Agricultura
    [35, 1],  // 3.2.1. Palma aceitera
    [40, 1],  // 3.2.2. Arroz                nueva clase
    [72, 1],  // 3.2.3. Otros cultivos         nueva clase
    [ 9, 1],  // 3.3. Plantación forestal
    [21, 1],  // 3.4. Mosaico agropecuario

    // [22, 1], // 4. Área sin vegetación
    [23, 7],  // 4.1. Playa    nueva clase
    [24, 1],  // 4.2. Área urbana
    [30, 1],  // 4.3. Minería
    [32, 7],  // 4.4. Planicies salinas costeras      nueva clase
    [61, 7],  // 4.5. Salar               nueva clase
    [68, 7],  // 4.6. Otra área natural sin vegetación    nueva clase
    [25, 1],  // 4.7. Otra área sin vegetación

    // [26, 7], // 5. Agua
    [33, 7],  // 5.1. Río, lago u océano
    [31, 1],  // 5.2. Acuicultura
    [34, 7],  // 5.3.Glaciares

    [0, 0],   // 6. No observado
    [27, 0],  // 6. No observado
];

/*
 * @procesamiento
 * El flujo de procesamiento incluye:
 *
 * 1. Cargar la serie de clasificación y los límites del área de análisis.
 * 2. Agrupar las clases de cobertura en las categorías utilizadas por las reglas de transición.
 * 3. Analizar los cambios entre años para identificar pérdida de vegetación.
 * 4. Aplicar las reglas temporales de regeneración y vegetación secundaria.
 * 5. Identificar la supresión de vegetación secundaria y reunir las capas de transición.
 * 6. Visualizar los productos y preparar las salidas implementadas en esta versión.
 * 7. Crear las tareas de exportación de rásteres como recursos, según las opciones implementadas en el
 *    script.
 */

var integrated = ee.Image(assetInput).select(SelectBandNames); 

var biomas = ee.Image(assetBiomas);

integrated = integrated.updateMask(biomas.neq(4))  //  FUERA DE LA AMAZONÍA

//  Obtiene la tabla de correspondencias de entrada.
var lookupIn = classes.map(
    //  Función que extrae el primer elemento del par de equivalencias.
    function (c) {
        return c[0];
    }
);

//  Obtiene la tabla de correspondencias de salida.
var lookupOut = classes.map(
    //  Función que extrae el segundo elemento del par de equivalencias.
    function (c) {
        return c[1];
    }
);

/**
 *
 * @param {*} c (classe id)
 * @param {*} classificationFtd
 * @returns
 */
/**
 * Función que sustituye ocurrencias aisladas de c por el año previo cuando difieren de ambos vecinos.
 *
 * Dependencias externas: targetYearsKernel3.
 *
 * @param {number|ee.Number} c - Código de la clase que se evalúa o modifica.
 * @param {ee.Image} classificationFtd - Imagen de entrada con las bandas utilizadas por el
 * procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var applyGeneralRules = function (c, classificationFtd) {

    c = ee.Number(c);

    classificationFtd = ee.Image(classificationFtd);

    var tCurrentFtd = ee.List(targetYearsKernel3).iterate(
        /**
         *
         * @param {*} year
         * @param {*} classificationFtd
         * @returns
         */
        //  Función que reemplaza la clase aislada del año central por el valor del año anterior.
        function (year, classificationFtd) {

            year = ee.Number(year).int();
            classificationFtd = ee.Image(classificationFtd);

            var b1 = ee.String('classification_').cat(ee.String(year.subtract(1)));
            var b2 = ee.String('classification_').cat(ee.String(year));
            var b3 = ee.String('classification_').cat(ee.String(year.add(1)));

            var t1 = classificationFtd.select(b1);
            var t2 = classificationFtd.select(b2);
            var t3 = classificationFtd.select(b3);

            //  Máscara de píxeles aislados temporalmente
            var mask = t2.neq(t1).and(t2.neq(t3));

            //  Sustituido por tMinus1.
            var tCurrentFtd = t2.where(mask.and(t2.eq(c)), t1).rename(b2);

            return classificationFtd.addBands(ee.Image(tCurrentFtd), null, true);

        }, classificationFtd
    );

    return classificationFtd.addBands(ee.Image(tCurrentFtd), null, true);
};

/**
 *
 * @param {ee.Image} classification
 * @param {List} yearsList
 * @param {List} inputClasses
 * @param {List} outputClasses
 * @returns  ee.ImageCollection
 */
/**
 * Función que agrupa las clases de cada banda mediante tablas de equivalencia; asigna cero a las no
 * incluidas.
 *
 * @param {ee.Image} classification - Imagen de entrada con las bandas utilizadas por el
 * procesamiento.
 * @param {Array<number>|ee.List} lookupIn - Códigos originales de la tabla de equivalencias.
 * @param {Array<number>|ee.List} lookupOut - Códigos de destino en el mismo orden que los
 * originales.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var aggregateClasses = function (classification, lookupIn, lookupOut) {

    var bandNames = classification.bandNames();

    var remapedImages = bandNames
        .iterate(
            //  Función que remapea la banda con las tablas de equivalencia y la agrega al acumulador.
            function (band, image) {

                band = ee.String(band);

                var remaped = classification
                    .select(band)
                    .remap(lookupIn, lookupOut, 0)
                    .rename(band);

                return ee.Image(image).addBands(remaped);
            },
            ee.Image().select()
        );

    return ee.Image(remapedImages);
};

/**
 *
 */
//  Aplica las reglas generales.
var integratedFtd = ee.List(classesToFilter)
    .iterate(
        applyGeneralRules,
        integrated
    );
    
integratedFtd = ee.Image(integratedFtd);

//  print(integratedFtd)
var classificationAgg = aggregateClasses(integratedFtd, lookupIn, lookupOut);

print(classificationAgg);

/**
 *
 * @param {*} year
 * @param {*} classificationFtd
 * @returns
 */
/**
 * Función que aplica reglas de transición de cuatro años y actualiza classification en el diccionario.
 *
 * @param {ee.List|Array} rule - Dos listas con el patrón temporal original y su reemplazo.
 * @param {ee.Dictionary} obj - Diccionario con classification (imagen) y years (años iniciales de
 * las ventanas).
 * @returns {ee.Dictionary} Diccionario con classification actualizada y los demás campos
 * conservados.
 */
var getDeforestation = function (rule, obj) {

    rule = ee.List(rule);
    obj = ee.Dictionary(obj);

    var classification = ee.Image(obj.get('classification'));
    var years = ee.List(obj.get('years'));

    //  Recorre la lista de excepciones y aplica la función de filtrado.
    classification = years.iterate(
        /**
         *
         * @param {*}
         * @param {*}
         * @returns
         */
        //  Función que aplica la regla de transición sobre cuatro años y sustituye las bandas afectadas.
        function (year, classification) {

            classification = ee.Image(classification);
            year = ee.Number(year).int16();

            var b1 = ee.String('classification_').cat(ee.String(year));
            var b2 = ee.String('classification_').cat(ee.String(year.add(1)));
            var b3 = ee.String('classification_').cat(ee.String(year.add(2)));
            var b4 = ee.String('classification_').cat(ee.String(year.add(3)));

            var t1 = classification.select(b1);
            var t2 = classification.select(b2);
            var t3 = classification.select(b3);
            var t4 = classification.select(b4);

            var kernelBef = ee.List(ee.List(rule).get(0));
            var kernelAft = ee.List(ee.List(rule).get(1));

            //  Cb: clase anterior; ca: clase posterior.
            var cb1 = ee.Number(kernelBef.get(0));
            var cb2 = ee.Number(kernelBef.get(1));
            var cb3 = ee.Number(kernelBef.get(2));
            var cb4 = ee.Number(kernelBef.get(3));

            var ca1 = ee.Number(kernelAft.get(0));
            var ca2 = ee.Number(kernelAft.get(1));
            var ca3 = ee.Number(kernelAft.get(2));
            var ca4 = ee.Number(kernelAft.get(3));

            //  Detecta la deforestación.
            var mask1 = t1.eq(cb1).and(t2.eq(cb2)).and(t3.eq(cb3)).and(t4.eq(cb4));

            t1 = t1.where(mask1, ca1);
            t2 = t2.where(mask1, ca2);
            t3 = t3.where(mask1, ca3);
            t4 = t4.where(mask1, ca4);

            classification = classification.addBands(t1, null, true);
            classification = classification.addBands(t2, null, true);
            classification = classification.addBands(t3, null, true);
            classification = classification.addBands(t4, null, true);

            return classification;

        }, classification
    );

    classification = ee.Image(classification);

    //  Actualiza obj.
    obj = obj.set('classification', classification);

    return obj;
};

/**
 *
 * @param {*} year
 * @param {*} classificationFtd
 * @returns
 */
/**
 * Función que aplica reglas de vegetación secundaria de cinco años y actualiza el diccionario.
 *
 * @param {ee.List|Array} rule - Dos listas con el patrón temporal original y su reemplazo.
 * @param {ee.Dictionary} obj - Diccionario con classification (imagen) y years (años iniciales de
 * las ventanas).
 * @returns {ee.Dictionary} Diccionario con classification actualizada y los demás campos
 * conservados.
 */
var getSecondaryVegetationK5 = function (rule, obj) {

    rule = ee.List(rule);
    obj = ee.Dictionary(obj);

    var classification = ee.Image(obj.get('classification'));
    var years = ee.List(obj.get('years'));

    //  Recorre la lista de excepciones y aplica la función de filtrado.
    classification = years.iterate(
        /**
         *
         * @param {*}
         * @param {*}
         * @returns
         */
        //  Función que aplica la regla de transición sobre cinco años y reemplaza las bandas afectadas.
        function (year, classification) {

            classification = ee.Image(classification);
            year = ee.Number(year).int16();

            var b1 = ee.String('classification_').cat(ee.String(year));
            var b2 = ee.String('classification_').cat(ee.String(year.add(1)));
            var b3 = ee.String('classification_').cat(ee.String(year.add(2)));
            var b4 = ee.String('classification_').cat(ee.String(year.add(3)));
            var b5 = ee.String('classification_').cat(ee.String(year.add(4)));

            var t1 = classification.select(b1);
            var t2 = classification.select(b2);
            var t3 = classification.select(b3);
            var t4 = classification.select(b4);
            var t5 = classification.select(b5);

            var kernelBef = ee.List(ee.List(rule).get(0));
            var kernelAft = ee.List(ee.List(rule).get(1));

            //  Cb: clase anterior; ca: clase posterior.
            var cb1 = ee.Number(kernelBef.get(0));
            var cb2 = ee.Number(kernelBef.get(1));
            var cb3 = ee.Number(kernelBef.get(2));
            var cb4 = ee.Number(kernelBef.get(3));
            var cb5 = ee.Number(kernelBef.get(4));

            var ca1 = ee.Number(kernelAft.get(0));
            var ca2 = ee.Number(kernelAft.get(1));
            var ca3 = ee.Number(kernelAft.get(2));
            var ca4 = ee.Number(kernelAft.get(3));
            var ca5 = ee.Number(kernelAft.get(4));

            //  Detecta la deforestación.
            var mask1 = t1.eq(cb1).and(t2.eq(cb2)).and(t3.eq(cb3)).and(t4.eq(cb4)).and(t5.eq(cb5));

            t1 = t1.where(mask1, ca1);
            t2 = t2.where(mask1, ca2);
            t3 = t3.where(mask1, ca3);
            t4 = t4.where(mask1, ca4);
            t5 = t5.where(mask1, ca5);

            classification = classification.addBands(t1, null, true);
            classification = classification.addBands(t2, null, true);
            classification = classification.addBands(t3, null, true);
            classification = classification.addBands(t4, null, true);
            classification = classification.addBands(t5, null, true);

            return classification;

        }, classification
    );

    classification = ee.Image(classification);

    //  Actualiza obj.
    obj = obj.set('classification', classification);

    return obj;
};

/**
 *
 * @param {*} year
 * @param {*} classificationFtd
 * @returns
 */
/**
 * Función que aplica reglas de vegetación secundaria de cuatro años y actualiza el diccionario.
 *
 * @param {ee.List|Array} rule - Dos listas con el patrón temporal original y su reemplazo.
 * @param {ee.Dictionary} obj - Diccionario con classification (imagen) y years (años iniciales de
 * las ventanas).
 * @returns {ee.Dictionary} Diccionario con classification actualizada y los demás campos
 * conservados.
 */
var getSecondaryVegetationK4 = function (rule, obj) {

    rule = ee.List(rule);
    obj = ee.Dictionary(obj);

    var classification = ee.Image(obj.get('classification'));
    var years = ee.List(obj.get('years'));

    //  Recorre la lista de excepciones y aplica la función de filtrado.
    classification = years.iterate(
        /**
         *
         * @param {*}
         * @param {*}
         * @returns
         */
        //  Función que aplica la regla de transición sobre cuatro años y sustituye las bandas afectadas.
        function (year, classification) {

            classification = ee.Image(classification);
            year = ee.Number(year).int16();

            var b1 = ee.String('classification_').cat(ee.String(year));
            var b2 = ee.String('classification_').cat(ee.String(year.add(1)));
            var b3 = ee.String('classification_').cat(ee.String(year.add(2)));
            var b4 = ee.String('classification_').cat(ee.String(year.add(3)));

            var t1 = classification.select(b1);
            var t2 = classification.select(b2);
            var t3 = classification.select(b3);
            var t4 = classification.select(b4);

            var kernelBef = ee.List(ee.List(rule).get(0));
            var kernelAft = ee.List(ee.List(rule).get(1));

            //  Cb: clase anterior; ca: clase posterior.
            var cb1 = ee.Number(kernelBef.get(0));
            var cb2 = ee.Number(kernelBef.get(1));
            var cb3 = ee.Number(kernelBef.get(2));
            var cb4 = ee.Number(kernelBef.get(3));

            var ca1 = ee.Number(kernelAft.get(0));
            var ca2 = ee.Number(kernelAft.get(1));
            var ca3 = ee.Number(kernelAft.get(2));
            var ca4 = ee.Number(kernelAft.get(3));

            //  Detecta la deforestación.
            var mask1 = t1.eq(cb1).and(t2.eq(cb2)).and(t3.eq(cb3)).and(t4.eq(cb4));

            t1 = t1.where(mask1, ca1);
            t2 = t2.where(mask1, ca2);
            t3 = t3.where(mask1, ca3);
            t4 = t4.where(mask1, ca4);

            classification = classification.addBands(t1, null, true);
            classification = classification.addBands(t2, null, true);
            classification = classification.addBands(t3, null, true);
            classification = classification.addBands(t4, null, true);

            return classification;

        }, classification
    );

    classification = ee.Image(classification);

    //  Actualiza obj.
    obj = obj.set('classification', classification);

    return obj;
};

/**
 *
 * @param {*} year
 * @param {*} classificationFtd
 * @returns
 */
/**
 * Función que aplica reglas de pérdida en vegetación secundaria en ventanas de tres años.
 *
 * @param {ee.List|Array} rule - Dos listas con el patrón temporal original y su reemplazo.
 * @param {ee.Dictionary} obj - Diccionario con classification (imagen) y years (años iniciales de
 * las ventanas).
 * @returns {ee.Dictionary} Diccionario con classification actualizada y los demás campos
 * conservados.
 */
var getDeforestationInSecondaryVegetation = function (rule, obj) {

    rule = ee.List(rule);
    obj = ee.Dictionary(obj);

    var classification = ee.Image(obj.get('classification'));
    var years = ee.List(obj.get('years'));

    //  Recorre la lista de excepciones y aplica la función de filtrado.
    classification = years.iterate(
        /**
         *
         * @param {*}
         * @param {*}
         * @returns
         */
        //  Función que aplica la regla de transición sobre tres años y sustituye las bandas afectadas.
        function (year, classification) {

            classification = ee.Image(classification);
            year = ee.Number(year).int16();

            var b1 = ee.String('classification_').cat(ee.String(year));
            var b2 = ee.String('classification_').cat(ee.String(year.add(1)));
            var b3 = ee.String('classification_').cat(ee.String(year.add(2)));
            //  var b4 = ee.String('classification_').cat(ee.String(year.add(3)));

            var t1 = classification.select(b1);
            var t2 = classification.select(b2);
            var t3 = classification.select(b3);
            //  var t4 = classification.select(b4);

            var kernelBef = ee.List(ee.List(rule).get(0));
            var kernelAft = ee.List(ee.List(rule).get(1));

            //  Cb: clase anterior; ca: clase posterior.
            var cb1 = ee.Number(kernelBef.get(0));
            var cb2 = ee.Number(kernelBef.get(1));
            var cb3 = ee.Number(kernelBef.get(2));
            //  var cb4 = ee.Number(kernelBef.get(3));

            var ca1 = ee.Number(kernelAft.get(0));
            var ca2 = ee.Number(kernelAft.get(1));
            var ca3 = ee.Number(kernelAft.get(2));
            //  var ca4 = ee.Number(kernelAft.get(3));

            //  Detecta la deforestación.
            //  var mask1 = t1.eq(cb1).and(t2.eq(cb2)).and(t3.eq(cb3)).and(t4.eq(cb4));
            var mask1 = t1.eq(cb1).and(t2.eq(cb2)).and(t3.eq(cb3));

            t1 = t1.where(mask1, ca1);
            t2 = t2.where(mask1, ca2);
            t3 = t3.where(mask1, ca3);
            //  t4 = t4.where(mask1, ca4);

            classification = classification.addBands(t1, null, true);
            classification = classification.addBands(t2, null, true);
            classification = classification.addBands(t3, null, true);
            //  classification = classification.addBands(t4, null, true);

            return classification;

        }, classification
    );

    classification = ee.Image(classification);

    //  Actualiza obj.
    obj = obj.set('classification', classification);

    return obj;
};

/**
 *
 * @param {*} image
 * @param {*} classId
 */
/**
 * Función que acumula, banda a banda, el número de observaciones de la clase objetivo.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var getClassFrequency = function (image, classId) {

    var bandNames = image.bandNames();

    var freq = bandNames.slice(1)
        .iterate(
            //  Función que añade a la frecuencia acumulada la presencia de la clase en esta banda.
            function (band, imageFreq) {
                var mask = image.select([band]).eq(classId);

                var currentNames = ee.Image(imageFreq).bandNames();

                var lastFreq = ee.Image(imageFreq)
                    .select([currentNames.reverse().get(0)]);

                var newFreq = lastFreq.add(mask)
                    .rename([band]);

                return ee.Image(imageFreq).addBands(newFreq);
            },
            image.select([0]).eq(classId)
        );

    return ee.Image(freq);
};

/**
 * Recorre los biomas y aplica las reglas.
 */
//  Detecta la deforestación.
var obj = ee.List(rules)
    .iterate(
        getDeforestation,
        {
            'classification': classificationAgg,
            'years': ee.List(years).slice(0, years.length - 3)
        }
    );

obj = ee.Dictionary(obj);

var transitions = ee.Image(obj.get('classification'));

// 2.1. Detecta la vegetación secundaria mediante una ventana de cinco años.
obj = ee.List(rulesSecVegK5)
    .iterate(
        getSecondaryVegetationK5,
        {
            'classification': transitions,
            'years': ee.List(years).slice(0, years.length - 4)
        }
    );

obj = ee.Dictionary(obj);

transitions = ee.Image(obj.get('classification'));

// 2.1. Detecta la vegetación secundaria mediante una ventana de cinco años.
obj = ee.List(rulesSecVegK4)
    .iterate(
        getSecondaryVegetationK4,
        {
            'classification': transitions,
            'years': ee.List(years).slice(0, years.length - 3)
        }
    );

obj = ee.Dictionary(obj);

transitions = ee.Image(obj.get('classification'));

//  Detecta la vegetación secundaria.
obj = ee.List(rulesDefSecVeg)
    .iterate(
        getDeforestationInSecondaryVegetation,
        {
            'classification': transitions,
            'years': ee.List(years).slice(0, years.length - 2)  //  Tamaño de la ventana == 3.
        }
    );

obj = ee.Dictionary(obj);

transitions = ee.Image(obj.get('classification'));

//  Detecta la deforestación del último año.
var obj = ee.List(rulesEnd)
    .iterate(
        getDeforestation,
        {
            'classification': transitions,
            'years': yearsEnd
        }
    );

obj = ee.Dictionary(obj);

var transitions = ee.Image(obj.get('classification'));
var anthropicFreq = getClassFrequency(classificationAgg, 1);
//  var vegetationAge = getClassFrequency(classificationAgg, 2);

//  Reglas generales
transitions = transitions.where(anthropicFreq.gt(1).and(transitions.eq(4)), 6);
transitions = transitions.where(anthropicFreq.gt(0).and(transitions.eq(2)), 3);

var yearReverse = years.reverse();

var transitionsLastYearMinus2 = transitions.select('classification_' + yearReverse[2].toString());  //2020
var transitionsLastYearMinus1 = transitions.select('classification_' + yearReverse[1].toString());  //2021
var transitionsLastYear = transitions.select('classification_' + yearReverse[0].toString());        //2022

//  Ajusta los últimos años de vegetación secundaria no confirmada.
transitionsLastYearMinus1 = transitionsLastYearMinus1.where(transitionsLastYearMinus2.eq(1).and(transitionsLastYearMinus1.eq(3)), 1);
transitionsLastYear = transitionsLastYear.where(transitionsLastYearMinus2.eq(1).and(transitionsLastYear.eq(3)), 1);

//  Ajusta el último año de deforestación no confirmada en vegetación secundaria.
transitionsLastYear = transitionsLastYear.where(transitionsLastYearMinus1.eq(3).and(transitionsLastYear.eq(1)), 3);

transitions = transitions.addBands(transitionsLastYearMinus1, null, true);
transitions = transitions.addBands(transitionsLastYear, null, true);

var transitionsPalette = [
    '#ffffff',  // [0] Sin datos
    '#faf5d1',  // [1] Antrópico
    '#3f7849',  // [2] Vegetación primaria
    '#5bcf20',  // [3] Vegetación secundaria
    '#ea1c1c',  // [4] Pérdida de vegetación primaria
    '#b4f792',  // [5] Recuperación de vegetación secundaria
    '#fe9934',  // [6] Pérdida de vegetación secundaria
    '#303149',  // [7] Otras transiciones
];

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(anthropicFreq, {
    'min': 0,
    'max': 39,
    // 'palette': palette,
    'format': 'png'
}, 'anthropic frequency', false);

Map.addLayer(integrated, {
    'bands': ['classification_' + yearVis.toString()],
    'min': 0,
    'max': 69,
    'palette': palette,
    'format': 'png'
}, 'classification', false);

Map.addLayer(transitions, {
    'bands': ['classification_' + yearVis.toString()],
    'min': 0,
    'max': 7,
    'palette': transitionsPalette,
    'format': 'png'
}, 'transitions');

//  Propiedades del producto
var properties = {
    "description": "loss-natural-vegetation-secondary-vegetation\n" +
        "1. Descrição do dado\n " +
        " Integration version: " + inputVersion + "\n" +
        "   * Product version: " + outputVersion + "\n" +
        "   * Product Details: c2-v" + inputVersion + "-" + outputVersion + "\n",
    "version": outputVersion,
    "territory": "PERU",
    "collection_id": 2.0,
    "source": "IBC",
    "theme": "loss-natural-vegetation-secondary-vegetation",
    "region": "NO-AMAZONIA"
};

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Exporta como recurso.
 */
var gridNames = [
  "SA-17",
  // "SA-18",
  // "SA-19",
  "SB-17",
  "SB-18",
  // "SB-19",
  "SC-17",
  "SC-18",
  // "SC-19",
  "SD-18",
  "SD-19",
  "SE-18",
  "SE-19",
];

var assetGrids = 'projects/mapbiomas-raisg/DATOS_AUXILIARES/VECTORES/grid-world';

var grids = ee.FeatureCollection(assetGrids);

gridNames.forEach(
    //  Función que crea la exportación de transiciones para la carta con una zona de influencia de 300 metros.
    function (gridName) {
        var grid = grids.filter(ee.Filter.stringContains('name', gridName));

        Export.image.toAsset({
            image: transitions.set(properties),
            description: gridName + "-NO-AMAZONIA-" + outputVersion,
            assetId: assetOutput + "/" + gridName + "-NO-AMAZONIA-" +  outputVersion,
            pyramidingPolicy: {
                '.default': 'mode'
            },
            region: grid.geometry().buffer(300).bounds(),
            scale: 30,
            maxPixels: 1e13
        });
        
    }
);
/**
 *
 */
var Chart = {

    options: {
        'title': 'Inspector',
        'legend': 'none',
        'chartArea': {
            left: 30,
            right: 2,
        },
        'titleTextStyle': {
            color: '#ffffff',
            fontSize: 10,
            bold: true,
            italic: false
        },
        'tooltip': {
            textStyle: {
                fontSize: 10,
            },
          //  isHtml: true
        },
        'backgroundColor': '#21242E',
        'pointSize': 6,
        'crosshair': {
            trigger: 'both',
            orientation: 'vertical',
            focused: {
                color: '#dddddd'
            }
        },
        'hAxis': {
            //  Title: 'Date', // Modifique esto aquí.
            slantedTextAngle: 90,
            slantedText: true,
            textStyle: {
                color: '#ffffff',
                fontSize: 8,
                fontName: 'Arial',
                bold: false,
                italic: false
            },
            titleTextStyle: {
                color: '#ffffff',
                fontSize: 10,
                fontName: 'Arial',
                bold: true,
                italic: false
            },
            viewWindow: {
                max: 39,
                min: 0
            },
            gridlines: {
                color: '#21242E',
                interval: 1
            },
            minorGridlines: {
                color: '#21242E'
            }
        },
        'vAxis': {
            title: 'Class',  //  Modifique esto aquí.
            textStyle: {
                color: '#ffffff',
                fontSize: 10,
                bold: false,
                italic: false
            },
            titleTextStyle: {
                color: '#ffffff',
                fontSize: 10,
                bold: false,
                italic: false
            },
            viewWindow: {
                max: 62,
                min: 0
            },
            gridlines: {
                color: '#21242E',
                interval: 2
            },
            minorGridlines: {
                color: '#21242E'
            }
        },
        'lineWidth': 0,
        // 'width': '300px',
        'height': '150px',
        'margin': '0px 0px 0px 0px',
        'series': {
            0: { color: '#21242E' }
        },

    },

    assets: {
        image: integrated,
        imagef: transitions
    },

    data: {
        image: null,
        imagef: null,
        point: null
    },

    legend: {
        0: { 'color': palette[0], 'name': 'Ausência de dados' },
        3: { 'color': palette[3], 'name': 'Formação Florestal' },
        4: { 'color': palette[4], 'name': 'Formação Savânica' },
        5: { 'color': palette[5], 'name': 'Mangue' },
        6: { 'color': palette[6], 'name': 'Campo Alagado e Área Pantanosa' },
        49: { 'color': palette[49], 'name': 'Restinga Florestal' },
        11: { 'color': palette[11], 'name': 'Área Úmida Natural não Florestal' },
        12: { 'color': palette[12], 'name': 'Formação Campestre' },
        32: { 'color': palette[32], 'name': 'Apicum' },
        29: { 'color': palette[29], 'name': 'Afloramento Rochoso' },
        50: { 'color': palette[50], 'name': 'Restinga Herbácea/Arbustiva' },
        13: { 'color': palette[13], 'name': 'Outra Formação não Florestal' },
        18: { 'color': palette[18], 'name': 'Agricultura' },
        39: { 'color': palette[39], 'name': 'Soja' },
        20: { 'color': palette[20], 'name': 'Cana' },
        40: { 'color': palette[40], 'name': 'Arroz' },
        62: { 'color': palette[62], 'name': 'Algodão' },
        41: { 'color': palette[41], 'name': 'Outras Lavouras Temporárias' },
        46: { 'color': palette[46], 'name': 'Café' },
        47: { 'color': palette[47], 'name': 'Citrus' },
        48: { 'color': palette[48], 'name': 'Outras Lavaouras Perenes' },
        35: { 'color': palette[35], 'name': 'Palma' },
        9: { 'color': palette[9], 'name': 'Silvicultura' },
        15: { 'color': palette[15], 'name': 'Pastagem' },
        21: { 'color': palette[21], 'name': 'Mosaico de Usos, Áreas abandonadas' },
        22: { 'color': palette[22], 'name': 'Área não Vegetada' },
        23: { 'color': palette[23], 'name': 'Praia e Duna' },
        24: { 'color': palette[24], 'name': 'Infraestrutura Urbana' },
        30: { 'color': palette[30], 'name': 'Mineração' },
        25: { 'color': palette[25], 'name': 'Outra Área não Vegetada' },
        33: { 'color': palette[33], 'name': 'Rio, Lago e Oceano' },
        31: { 'color': palette[31], 'name': 'Aquicultura' },
    },

    legendDeforestation: {
        0: { 'color': transitionsPalette[0], 'name': 'Sem informação' },
        1: { 'color': transitionsPalette[1], 'name': 'Antrópico' },
        2: { 'color': transitionsPalette[2], 'name': 'Veg. Primária' },
        3: { 'color': transitionsPalette[3], 'name': 'Veg. Secundária' },
        4: { 'color': transitionsPalette[4], 'name': 'Supressão Veg. Primária' },
        5: { 'color': transitionsPalette[5], 'name': 'Recuperação para Veg. Secundária' },
        6: { 'color': transitionsPalette[6], 'name': 'Supressão Veg. Secundária' },
        7: { 'color': transitionsPalette[7], 'name': 'Outras transições' },
    },

    /**
     * Función que asigna las imágenes de clasificación y transiciones al estado del inspector Chart.
     *
     * Dependencias externas: Chart, integrated, transitions.
     *
     * @returns {void} No devuelve un valor; aplica las acciones descritas.
     */
    loadData: function () {
        Chart.data.image = integrated;
        Chart.data.imagef = transitions;
    },

    /**
     * Función que carga los datos y activa la interfaz del inspector temporal.
     *
     * Dependencias externas: Chart.
     *
     * @returns {void} No devuelve un valor; aplica las acciones descritas.
     */
    init: function () {
        Chart.loadData();
        Chart.ui.init();
    },

    /**
     * Función que extrae los valores de la imagen en los puntos a escala de 30 metros.
     *
     * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
     * @param {ee.FeatureCollection} points - Entidades o puntos que se exportan, visualizan o
     * muestrean.
     * @returns {ee.FeatureCollection} Colección de entidades resultante del cálculo o muestreo.
     */
    getSamplePoint: function (image, points) {

        var sample = image.sampleRegions({
            'collection': points,
            'scale': 30,
            'geometries': true,
            'tileScale': 8
        });

        return sample;
    },

    ui: {

        /**
         * Función que inicializa el formulario y registra la inspección mediante clic en el mapa.
         *
         * Dependencias externas: Chart.
         *
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        init: function () {

            Chart.ui.form.init();
            Chart.ui.activateMapOnClick();

        },

        /**
         * Función que registra el clic del mapa para inspeccionar las series y mostrar las coordenadas.
         *
         * Dependencias externas: Chart.
         *
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        activateMapOnClick: function () {

            Map.onClick(
                //  Función que muestrea el punto del clic y actualiza los inspectores de clases y
                //  transiciones.
                function (coords) {
                    var point = ee.Geometry.Point(coords.lon, coords.lat);

                    var bandNames = Chart.data.image.bandNames();

                    var newBandNames = bandNames.map(
                        //  Función que extrae el año del nombre de banda separado por guion bajo.
                        function (bandName) {
                            var name = ee.String(ee.List(ee.String(bandName).split('_')).get(1));

                            return name;
                        }
                    );

                    var image = Chart.data.image.select(bandNames, newBandNames);
                    var imagef = Chart.data.imagef.select(bandNames, newBandNames);

                    Chart.ui.inspect(Chart.ui.form.chartInspectorf, imagef, point, 1.0, Chart.legendDeforestation);
                    Chart.ui.inspect(Chart.ui.form.chartInspector, image, point, 1.0, Chart.legend);

                    Chart.ui.form.labelCoords.setValue(coords.lon.toString() + ',' + coords.lat.toString());
                }
            );

            Map.style().set('cursor', 'crosshair');
        },

        /**
         * Función que evalúa la muestra y actualiza el gráfico con valores, colores y etiquetas de la
         * leyenda.
         *
         * @param {ui.Chart} chart - Gráfico que se actualizará con la muestra.
         * @param {ee.FeatureCollection} sample - Entidades o puntos que se exportan, visualizan o
         * muestrean.
         * @param {number} opacity - Opacidad de los puntos del gráfico entre 0 y 1.
         * @param {Object} legend - Leyenda indexada por código de clase, con color y name.
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        refreshGraph: function (chart, sample, opacity, legend) {

            sample.evaluate(
                //  Función que convierte la muestra evaluada en una tabla de datos y actualiza el gráfico.
                function (featureCollection) {

                    if (featureCollection !== null) {
                        //  print(featureCollection.features);

                        var pixels = featureCollection.features.map(
                            //  Función que extrae las propiedades de la entidad evaluada.
                            function (features) {
                                return features.properties;
                            }
                        );

                        var bands = Object.getOwnPropertyNames(pixels[0]);

                        //  Añade el valor de la clase.
                        var dataTable = bands.map(
                            //  Función que construye una fila con la banda y sus valores en los puntos
                            //  muestreados.
                            function (band) {
                                var value = pixels.map(
                                    //  Función que consulta el valor de esta banda en el píxel.
                                    function (pixel) {
                                        return pixel[band];
                                    }
                                );

                                return [band].concat(value);
                            }
                        );

                        //  Añade el estilo del punto y el texto de ayuda.
                        dataTable = dataTable.map(
                            //  Función que añade el estilo del punto y el texto de ayuda según la leyenda de
                            //  clases.
                            function (point) {
                                var color = legend[point[1]].color;
                                var name = legend[point[1]].name;
                                var value = String(point[1]);

                                var style = 'point {size: 4; fill-color: ' + color + '; opacity: ' + opacity + '}';
                                var tooltip = 'year: ' + point[0] + ', class: [' + value + '] ' + name;

                                return point.concat(style).concat(tooltip);
                            }
                        );

                        var headers = [
                            'serie',
                            'id',
                            { 'type': 'string', 'role': 'style' },
                            { 'type': 'string', 'role': 'tooltip' }
                        ];

                        dataTable = [headers].concat(dataTable);

                        chart.setDataTable(dataTable);

                    }
                }
            );
        },

        /**
         * Función que actualiza la capa Point del mapa a partir del punto guardado en Chart.data.
         *
         * Dependencias externas: Chart.
         *
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        refreshMap: function () {

            var pointLayer = Map.layers().filter(
                //  Función que identifica la capa del mapa cuyo nombre es Point.
                function (layer) {
                    return layer.get('name') === 'Point';
                }
            );

            if (pointLayer.length > 0) {
                Map.remove(pointLayer[0]);
                Map.addLayer(Chart.data.point, { color: 'yellow' }, 'Point');
            } else {
                Map.addLayer(Chart.data.point, { color: 'yellow' }, 'Point');
            }

        },

        /**
         * Función que muestrea la imagen en el punto seleccionado y actualiza el mapa y el gráfico.
         *
         * Dependencias externas: Chart.
         *
         * @param {ui.Chart} chart - Gráfico que se actualizará con la muestra.
         * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el
         * procesamiento.
         * @param {ee.Geometry} point - Punto seleccionado para inspeccionar la serie temporal.
         * @param {number} opacity - Opacidad de los puntos del gráfico entre 0 y 1.
         * @param {Object} legend - Leyenda indexada por código de clase, con color y name.
         * @returns {void} No devuelve un valor; aplica las acciones descritas.
         */
        inspect: function (chart, image, point, opacity, legend) {

            //  Aquí puede realizar otras acciones, además de actualizar el gráfico.
            Chart.data.point = Chart.getSamplePoint(image, ee.FeatureCollection(point));

            Chart.ui.refreshMap(Chart.data.point);
            Chart.ui.refreshGraph(chart, Chart.data.point, opacity, legend);

        },

        form: {

            /**
             * Función que configura los gráficos y añade al mapa el panel del inspector temporal.
             *
             * Dependencias externas: Chart.
             *
             * @returns {void} No devuelve un valor; aplica las acciones descritas.
             */
            init: function () {

                Chart.ui.form.panelChart.add(Chart.ui.form.chartInspector);
                Chart.ui.form.panelChart.add(Chart.ui.form.chartInspectorf);
                Chart.ui.form.panelChart.add(Chart.ui.form.labelCoords);

                Chart.options.title = 'Integrated';
                Chart.ui.form.chartInspector.setOptions(Chart.options);

                Chart.options.title = 'Deforestation/Regeneration';
                Chart.options.vAxis.viewWindow.max = 7;
                Chart.ui.form.chartInspectorf.setOptions(Chart.options);

                Map.add(Chart.ui.form.panelChart);
            },

            labelCoords: ui.Label({
                'style': {
                    'padding': '0px',
                    'backgroundColor': '#21242E',
                    'color': '#FFFFFF',
                    'fontSize': '10px'
                },
            }),

            panelChart: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'width': '450px',
                    // 'height': '200px',
                    'position': 'bottom-right',
                    'margin': '0px 0px 0px 0px',
                    'padding': '0px',
                    'backgroundColor': '#21242E'
                },
            }),

            chartInspector: ui.Chart([
                ['Serie', ''],
                ['', -1000],  //  Número inferior al mínimo para que no aparezca en el gráfico durante la inicialización.
            ]),

            chartInspectorf: ui.Chart([
                ['Serie', ''],
                ['', -1000],  //  Número inferior al mínimo para que no aparezca en el gráfico durante la inicialización.
            ])
        }
    }
};

Chart.init();