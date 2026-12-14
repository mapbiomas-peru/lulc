# MapBiomas Perú · Colección 4

**Procesamiento y análisis de series anuales de cobertura y uso del suelo en Google Earth Engine.**

Este repositorio reúne scripts en JavaScript para el flujo de trabajo de la Colección 4 de MapBiomas Perú: preparación de mosaicos satelitales, generación de muestras, clasificación supervisada, aplicación de filtros, integración regional y nacional, y cálculo de estadísticas. También incluye herramientas de inspección visual, comparación entre colecciones y análisis de pérdida de vegetación y vegetación secundaria.

El código del repositorio se concentra en la carpeta `collection-4/`. La serie principal de clasificación contempla **1985–2025**; algunos análisis y módulos temáticos utilizan períodos específicos definidos en cada script.

## Contenido

- [Alcance](#alcance)
- [Organización del repositorio](#organización-del-repositorio)
- [Flujo de procesamiento](#flujo-de-procesamiento)
- [Requisitos y puesta en marcha](#requisitos-y-puesta-en-marcha)
- [Configuración](#configuración)
- [Productos y análisis](#productos-y-análisis)
- [Validación y trazabilidad](#validación-y-trazabilidad)
- [Contribuciones y créditos](#contribuciones-y-créditos)

## Alcance

| Característica | Descripción |
| --- | --- |
| Ámbito geográfico | Perú, con procesamiento por regiones e integración nacional. |
| Temática | Cobertura y uso del suelo, con herramientas complementarias para cambios de vegetación. |
| Plataforma | Google Earth Engine, mediante su entorno JavaScript. |
| Insumos principales | Mosaicos Landsat, clasificaciones de referencia, límites territoriales y datos auxiliares alojados como assets. |
| Clasificación | Random Forest, con muestras de entrenamiento y opciones de muestras complementarias. |
| Escala de trabajo | Varios procesos y estadísticas utilizan 30 m; revisar la escala configurada en cada exportación o análisis. |
| Resultados | Imágenes y tablas en assets, exportaciones a Google Drive, mapas de inspección y gráficos. |

Los datos geoespaciales se cargan desde Earth Engine y no están incluidos en este repositorio. La ejecución depende del acceso a los assets y módulos referenciados en los scripts.

## Organización del repositorio

```text
collection-4/
├── README.md
├── modules/                     # Rutas de assets y paletas de clases
├── step-1-mosaics/               # Preparación e inspección de mosaicos
│   └── modules/                  # Bandas, colecciones e índices espectrales
├── step-3-samples/               # Píxeles estables y muestras de entrenamiento
├── step-4-classifications/       # Clasificación anual supervisada
├── step-5-filters/               # Filtros y correcciones de clasificación
├── step-6-join/                  # Incorporación de años a la serie
├── step-7-pre-integracion/       # Integración y revisión regional
├── step-8-integracion/           # Integración y ajustes nacionales
├── step-9-modules/               # Análisis temáticos complementarios
│   ├── perdida-vegetacion/
│   └── secondary-vegetation-1/
└── utils/                       # Gráficos comparativos y visualización multipanel
```

La numeración corresponde a la organización existente: este repositorio no contiene una carpeta `step-2`.

## Flujo de procesamiento

```mermaid
flowchart TD
    A[1. Mosaicos] --> B[3. Muestras]
    B --> C[4. Clasificación]
    C --> D[5. Filtros y correcciones]
    D --> E[6. Unión de años]
    E --> F[7. Preintegración regional]
    F --> G[8. Integración nacional]
    G --> H[9. Análisis temáticos]
    C -.-> I[Estadísticas y control visual]
    D -.-> I
    F -.-> I
    G -.-> I
```

El esquema describe el flujo general. Los scripts se ejecutan por separado y sus entradas y salidas se conectan mediante assets y versiones; la numeración no constituye un ejecutor automático ni obliga a aplicar todas las variantes.

### 1. Preparación de mosaicos

[`step-1-mosaics/`](step-1-mosaics/) contiene herramientas para revisar y excluir escenas Landsat, inspeccionar mosaicos por región y año, y visualizar mosaicos integrados de un año o de varios años. Los dos scripts de mosaicos integrados combinan colecciones existentes para mostrarlas en el mapa; no crean tareas de exportación.

Puntos de entrada: [inspector de mosaicos](step-1-mosaics/01-2-1-inspector-mosaicos.js), [mosaico de un año](step-1-mosaics/01-2-2-mosaico-integrado-un-año.js) y [mosaico multianual](step-1-mosaics/01-2-3-mosaico-integrado-multianual.js).

La [inspección y exclusión de escenas](<step-1-mosaics/01-1-blacklist mosaicos parametrizar.js>) permite configurar carta Landsat, fechas, satélite, región de mosaico y umbrales de nubes y sombras.

Los módulos de apoyo disponibles en `step-1-mosaics/modules/` son:

| Módulo | Función |
| --- | --- |
| [BandNames.js](step-1-mosaics/modules/BandNames.js) | Correspondencias de nombres de bandas según la clave de sensor o colección. |
| [Collection.js](step-1-mosaics/modules/Collection.js) | Preparación de colecciones de imágenes. |
| [SpectralIndexes.js](step-1-mosaics/modules/SpectralIndexes.js) | Cálculo de índices como NDVI, NDWI, SAVI, EVI, EVI2 y GCVI. |
| [SmaAndNdfi.js](step-1-mosaics/modules/SmaAndNdfi.js) | Fracciones de mezcla espectral e índices NDFI, SEFI, WEFI y FNS. |
| [Mosaic.js](step-1-mosaics/modules/Mosaic.js) | Composición de mosaicos. |
| [Miscellaneous.js](step-1-mosaics/modules/Miscellaneous.js) | Variables auxiliares de pendiente y entropía. |
| [DataType.js](step-1-mosaics/modules/DataType.js) | Asignación de tipos de datos a las bandas. |

### 3. Generación de muestras

[`step-3-samples/`](step-3-samples/) prepara los insumos para entrenar el clasificador:

1. [Identificar píxeles estables](step-3-samples/3.1-stable-pixels.js).
2. [Calcular el balance de áreas](step-3-samples/3.2-area-balance.js).
3. [Generar muestras y extraer variables de los mosaicos](step-3-samples/3.3-samples.js).

La configuración permite seleccionar región, años, número de muestras, mínimos por clase y versiones de los insumos.

El balance de áreas utiliza la versión optimizada de `3.2-area-balance.js`: si `referenceYear` está vacío, carga los píxeles estables; si se indica un año, selecciona la clasificación de referencia de la Colección 3 y aplica `remapRules`. Calcula superficies en hectáreas a 30 m y exporta una tabla a assets con propiedades `ID` por clase y metadatos de región y versión. En este script, la exportación opcional a Drive consulta `param.driveFolder`, aunque la configuración inicial declara `exportOptions.driveFolder`; para habilitarla, es necesario alinear esa configuración con el campo que lee el código.

### 4. Clasificación anual

[`step-4-classifications/`](step-4-classifications/) implementa la clasificación supervisada mediante Random Forest. El script [4.1-classification.js](step-4-classifications/4.1-classification.js) combina mosaicos y muestras de entrenamiento, con opciones para incorporar muestras complementarias, visualizar años y exportar resultados. También existe una [variante condicional](step-4-classifications/4.2-classification-conditional.js).

### 5. Filtros y correcciones

[`step-5-filters/`](step-5-filters/) reúne filtros temporales, espaciales, de frecuencia e incidencia, así como herramientas de relleno de vacíos, remapeo e integración por geometrías. Los filtros temporales disponibles son [temporal-filter-1.js](step-5-filters/temporal-filter-1.js) y [temporal-filter-2-new.js](step-5-filters/temporal-filter-2-new.js). El relleno de vacíos se encuentra en [gapfill-filter.js](step-5-filters/gapfill-filter.js).

También incluye `frequency-filter.js`, `incident-filter.js`, `spatial-filter.js`, `spatial-filter-per-geometry.js`, `remap.js`, `remap-year-class.js`, `reclass-amazon.js` y `join-transversal-per-geometry.js`.

La secuencia de filtros y sus versiones de entrada deben definirse según la región y el producto de trabajo. Los nombres de archivo por sí solos no establecen una secuencia única de ejecución.

### 6. Unión de años

[`step-6-join/join.js`](step-6-join/join.js) incorpora años seleccionados a una clasificación de referencia y aplica la correspondencia de clases configurada para generar una nueva versión de la serie.

### 7. Preintegración regional

[`step-7-pre-integracion/`](step-7-pre-integracion/) contiene dos scripts: [07-1-integracion-region.js](step-7-pre-integracion/07-1-integracion-region.js), que combina el mapa general con capas transversales según reglas de prioridad y aplica correcciones por geometría y período, y [07-2-spatial-filter.js](step-7-pre-integracion/07-2-spatial-filter.js), para el filtrado espacial de la integración regional.

### 8. Integración nacional

[`step-8-integracion/`](step-8-integracion/) reúne los siguientes scripts para generar, ajustar y revisar el producto nacional:

- [08-1-Integracion-join.js](step-8-integracion/08-1-Integracion-join.js): unión de las clasificaciones regionales.
- [08-2-integracion-altitude-id11.js](step-8-integracion/08-2-integracion-altitude-id11.js): correcciones de clase basadas en altitud.
- [08-3-spatial-filter.js](step-8-integracion/08-3-spatial-filter.js): filtrado espacial de la integración, con opciones de exclusión, exportación y gráficos de área.

### 9. Módulos temáticos

[`step-9-modules/`](step-9-modules/) contiene herramientas de análisis y estadísticas de pérdida de vegetación y vegetación secundaria, con scripts específicos para Amazonía y Andes–Costa. Sus períodos y versiones se configuran de forma independiente de la serie principal.

## Requisitos y puesta en marcha

Para ejecutar los scripts se necesita acceso al entorno de Google Earth Engine, un proyecto habilitado para su uso y permisos sobre los assets de entrada y los destinos de exportación correspondientes.

1. **Seleccione una etapa y un script.** Revise su cabecera, parámetros, importaciones y operaciones de exportación.
2. **Abra el script en el Code Editor de Earth Engine.** El código utiliza objetos del entorno como `ee`, `Map`, `Export` y `ui`; su ejecución está prevista en ese entorno.
3. **Resuelva los módulos compartidos.** Varios scripts importan módulos desde `users/mapbiomasperu/mapbiomas-lulc:collection-4/...`. Necesita acceso a esas rutas o una copia de los módulos en su repositorio de Earth Engine, actualizando los `require(...)` correspondientes.
4. **Verifique los assets.** Revise [CollectionDirectories.js](modules/CollectionDirectories.js) y las rutas declaradas directamente en el script. Si trabaja con otros insumos o destinos, ajuste ambos lugares según corresponda.
5. **Configure región, años y versiones.** Confirme que los productos de las etapas anteriores existen y coinciden con los identificadores esperados.
6. **Ejecute e inspeccione.** Revise la consola, las bandas disponibles, la cobertura espacial y las capas de visualización.
7. **Inicie las exportaciones necesarias.** Cuando el script cree tareas de exportación, revise sus destinos y ejecútelas desde el panel de tareas. Espere a que terminen antes de utilizar sus resultados en otra etapa.

Para una primera exploración, las herramientas de [`utils/`](utils/) y los inspectores de mosaicos permiten revisar productos existentes, siempre que se disponga de acceso a sus assets.

## Configuración

Muchos scripts concentran sus opciones en un objeto `param`. Los nombres y la estructura varían entre archivos; deben respetarse tal como los utiliza cada implementación.

| Parámetro o grupo | Uso habitual |
| --- | --- |
| `regionId` | Región de clasificación o análisis. |
| `processingYears` | Años que se procesarán. |
| `previewYears` | Años seleccionados para inspección; puede ser distinto del período procesado. |
| `inputVersion` / `outputVersion` | Versiones de entrada y salida; algunos scripts usan otra capitalización. |
| `sampleVersion` / `stablePixelsVersion` | Versiones de muestras y píxeles estables. |
| `numberOfTrees` | Número de árboles del clasificador Random Forest. |
| `sampleSize` / `minSamples` | Tamaño de muestra y mínimo por clase. |
| `remapRules` | Correspondencia entre clases originales y de destino. |
| `exportOptions` | Opciones y destinos de exportación disponibles en el script. |
| `tileScale` | Ajuste utilizado en determinadas operaciones de Earth Engine. |

Las rutas compartidas se definen en [`modules/CollectionDirectories.js`](modules/CollectionDirectories.js). Las paletas están en [`Col4-palette.js`](modules/Col4-palette.js) y [`Col4-palette-integracion.js`](modules/Col4-palette-integracion.js).

Algunos scripts contienen geometrías de edición o rutas fijadas directamente en el código. Revise también esos bloques: modificar `param` no siempre cambia todos los insumos utilizados.

## Productos y análisis

Los resultados dependen de la etapa y de las exportaciones habilitadas:

- **Insumos de clasificación:** mosaicos, píxeles estables, balances de área y muestras de entrenamiento.
- **Series de cobertura y uso del suelo:** clasificaciones anuales, versiones filtradas e integraciones regionales y nacionales, habitualmente con bandas `classification_YYYY`.
- **Estadísticas:** tablas de área por clase, año, región o territorio, y comparaciones entre versiones o colecciones.
- **Control visual:** paneles multianuales, comparación de mosaicos y clasificaciones, gráficos y mapas de concordancia.
- **Análisis temáticos:** herramientas para pérdida de vegetación y vegetación secundaria.

### Herramientas de consulta

| Necesidad | Archivo o carpeta |
| --- | --- |
| Consultar gráficos comparativos entre colecciones | [statistic-graph-c2-c3-c4.js](utils/statistic-graph-c2-c3-c4.js) |
| Comparar áreas y concordancia de clases entre C3 y C4 | [statistic-graph-c3-c4-and-agreement.js](utils/statistic-graph-c3-c4-and-agreement.js) |
| Inspeccionar mapas en varios paneles | [multipanel.js](utils/multipanel.js) |
| Calcular áreas por versión de pérdida de vegetación | [calculate_area_by_version.js](step-9-modules/perdida-vegetacion/calculate_area_by_version.js) |
| Calcular áreas por versión de vegetación secundaria | [calculate_area_by_version.js](step-9-modules/secondary-vegetation-1/calculate_area_by_version.js) |

Antes de interpretar una tabla de áreas, compruebe la unidad calculada, la máscara, la escala, el territorio y los años seleccionados en el script.

## Validación y trazabilidad

Para mantener resultados comparables y reproducibles:

- Registre el script utilizado, la región, el período, las versiones y las rutas de entrada y salida.
- Compruebe que la leyenda y los remapeos sean compatibles entre productos antes de compararlos o integrarlos.
- Inspeccione los cambios espaciales y temporales después de clasificar, filtrar o reclasificar.
- Contraste las estadísticas por clase y año con la inspección visual de los mapas.
- Revise los parámetros y la pertinencia de cada variante antes de incorporarla a un flujo de producción.

El repositorio contiene scripts de trabajo con configuraciones específicas. Su validación operativa requiere ejecutarlos en Earth Engine con los assets y permisos correspondientes.

## Contribuciones y créditos

Al proponer cambios, describa la etapa afectada, el propósito del ajuste, los parámetros modificados y la validación realizada. Mantenga actualizadas las cabeceras y documente cualquier nueva dependencia de assets o módulos.

Los scripts identifican el proyecto **MapBiomas Perú — Cobertura y uso de suelo** y conservan créditos de autoría y actualización en sus cabeceras. Consulte esos registros para atribuir las contribuciones de cada archivo.

Este repositorio no incluye actualmente un archivo de licencia. Para reutilizar o redistribuir código y datos, verifique las condiciones aplicables y la atribución correspondiente a cada fuente.
