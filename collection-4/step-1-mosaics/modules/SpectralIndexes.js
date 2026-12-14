/**
 * @título
 * ÍNDICES ESPECTRALES
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mosaicos
 *
 * @Descripción
 * Proporciona funciones que calculan índices espectrales y los incorporan como bandas adicionales a
 * las imágenes de entrada.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - image {ee.Image}: Imagen con las bandas espectrales requeridas por cada índice.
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
 * 1. Recibir una imagen con las bandas espectrales necesarias.
 * 2. Evaluar la expresión del índice solicitado por la función exportada.
 * 3. Aplicar el escalado y tipo numérico definidos para ese índice.
 * 4. Renombrar la banda e incorporarla a la imagen de entrada.
 */

/**  
 *
 * @param {*} image
 */
/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que añade ndvi = (nir - red) / (nir + red), multiplicado por 100 y convertido a byte.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getNDVI = function (image) {

	var exp = '( b("nir") - b("red") ) / ( b("nir") + b("red") )';

	var ndvi = image.expression(exp).rename("ndvi")
		.multiply(100)
		.byte();

	return image.addBands(ndvi);
};

/**
 *
 * @param {*} image
 */
/**
 * Función que añade ndwi = (nir - swir1) / (nir + swir1), multiplicado por 100 y convertido a byte.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getNDWI = function (image) {

	var exp = 'float(b("nir") - b("swir1"))/(b("nir") + b("swir1"))';

	var ndwi = image.expression(exp).rename("ndwi")
		.multiply(100)
		.byte();

	return image.addBands(ndwi);
};

/**
 *
 * @param {*} image
 */
/**
 * Función que añade SAVI con factor de suelo 0.5, multiplicado por 100 y convertido a byte.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getSAVI = function (image) {

	var exp = '1.5 * (b("nir") - b("red")) / (0.5 + b("nir") + b("red"))';

	var savi = image.expression(exp).rename("savi")
		.multiply(100)
		.byte();

	return image.addBands(savi);
};

/**
 *
 * @param {*} image
 */
/**
 * Función que añade pri = (blue - green) / (blue + green), multiplicado por 100 y convertido a byte.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getPRI = function (image) {

	var exp = 'float(b("blue") - b("green"))/(b("blue") + b("green"))';

	var pri = image.expression(exp).rename("pri")
		.multiply(100)
		.byte();

	return image.addBands(pri);
};

/**
 *
 * @param {*} image
 */
/**
 * Función que añade cai = swir2 / swir1, multiplicado por 100 y convertido a byte.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getCAI = function (image) {

	var exp = 'float( b("swir2") / b("swir1") )';

	var cai = image.expression(exp).rename("cai")
		.multiply(100)
		.byte();

	return image.addBands(cai);
};

/**
 *
 * @param {*} image
 */
/**
 * Función que añade EVI calculado con nir, red y blue, multiplicado por 100 y convertido a byte.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getEVI = function (image) {

	var exp = '2.5 * ((b("nir") - b("red")) / (b("nir") + 6 * b("red") - 7.5 * b("blue") + 1))';

	var evi = image.expression(exp).rename("evi")
		.multiply(100)
		.byte();

	return image.addBands(evi);

};

/**
 *
 * @param {*} image
 */
/**
 * Función que añade EVI2 calculado con nir y red, multiplicado por 100 y convertido a byte.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getEVI2 = function (image) {

	var exp = '2.5 * (b("nir") - b("red")) / (b("nir") + (2.4 * b("red")) + 1)';

	var evi2 = image.expression(exp).rename("evi2")
		.multiply(100)
		.byte();

	return image.addBands(evi2);
};

/**
 *
 * @param {*} image
 */
/**
 * Función que añade hallcover mediante la expresión de red, nir y swir2, multiplicada por 100.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getHallCover = function (image) {

	var exp = '( (-b("red") * 0.017) - (b("nir") * 0.007) - (b("swir2") * 0.079) + 5.22 )';

	var hallcover = image.expression(exp).rename("hallcover")
		.multiply(100);

	return image.addBands(hallcover);
};

/**
 *
 * @param {*} image
 */
/**
 * Función que añade hallheigth mediante la expresión de red, nir y swir1, multiplicada por 100.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getHallHeigth = function (image) {

	var exp = '( (-b("red") * 0.039) - (b("nir") * 0.011) - (b("swir1") * 0.026) + 4.13 )';

	var hallheigth = image.expression(exp).rename("hallheigth")
		.multiply(100);

	return image.addBands(hallheigth);
};

/**
 *
 * @param {*} image
 */
/**
 * Función que añade gcvi = nir / green - 1, multiplicado por 100 y convertido a byte.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getGCVI = function (image) {

	var exp = 'b("nir") / b("green") - 1';

	var gcvi = image.expression(exp).rename("gcvi")
		.multiply(100)
		.byte();

	return image.addBands(gcvi);
};
