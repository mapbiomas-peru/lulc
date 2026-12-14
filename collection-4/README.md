# MapBiomas Peru — LULC Collection 4 (1985–2025)

**Processing and analysis of annual land use and land cover time series in Google Earth Engine.**

This repository contains JavaScript scripts for the MapBiomas Peru Land Use and Land Cover (LULC) Collection 4 workflow: satellite mosaic preparation, sample generation, supervised classification, filtering, regional and national integration, and statistical analysis. It also includes tools for visual inspection, inter-collection comparison, and classification agreement analysis.

The Collection 4 code is organized within the `collection-4/` directory. The main classification time series covers **1985–2025**.

Complementary analyses of vegetation loss and secondary vegetation are maintained in a dedicated thematic repository.

## Table of Contents

- [Scope](#scope)
- [Repository Structure](#repository-structure)
- [Processing Workflow](#processing-workflow)
- [Requirements and Getting Started](#requirements-and-getting-started)
- [Configuration](#configuration)
- [Products and Analyses](#products-and-analyses)
- [Related Thematic Modules](#related-thematic-modules)
- [Validation and Traceability](#validation-and-traceability)
- [Contributions and Credits](#contributions-and-credits)

## Scope

| Feature | Description |
| --- | --- |
| Geographic coverage | Peru, with regional processing and national integration. |
| Temporal coverage | 1985–2025. |
| Thematic scope | Annual land use and land cover mapping. |
| Platform | Google Earth Engine, using its JavaScript environment. |
| Main inputs | Landsat mosaics, reference classifications, territorial boundaries, and auxiliary data stored as assets. |
| Classification | Random Forest, using training samples and optional supplementary samples. |
| Processing scale | Several processing steps and statistical analyses use a 30 m spatial resolution; refer to the scale configured in each export or analysis. |
| Outputs | Image and table assets, Google Drive exports, inspection maps, and charts. |

Geospatial data are accessed through Earth Engine and are not included in this repository. Script execution depends on access to the assets and modules referenced in the code.

## Repository Structure

```text
collection-4/
├── README.md
├── modules/                     # Asset paths and class color palettes
├── step-1-mosaics/               # Mosaic preparation and inspection
│   └── modules/                 # Bands, collections, and spectral indices
├── step-3-samples/               # Stable pixels and training samples
├── step-4-classifications/       # Annual supervised classification
├── step-5-filters/               # Classification filters and corrections
├── step-6-join/                  # Incorporation of years into the time series
├── step-7-pre-integracion/       # Regional integration and review
├── step-8-integracion/           # National integration and adjustments
└── utils/                       # Comparative charts and multi-panel visualization
```

The numbering follows the existing repository structure: Collection 4 does not contain a `step-2` directory.

Vegetation loss and secondary vegetation scripts, previously organized under `step-9-modules/`, are maintained separately in the [Vegetation Loss and Secondary Vegetation repository](https://github.com/mapbiomas-peru/vegetation-loss-secondary-vegetation).

## Processing Workflow

```mermaid
flowchart TD
    A[1. Mosaics] --> B[3. Samples]
    B --> C[4. Classification]
    C --> D[5. Filters and Corrections]
    D --> E[6. Year Integration]
    E --> F[7. Regional Pre-integration]
    F --> G[8. National Integration]
    G --> H[National LULC Time Series]

    C -.-> I[Statistics and Visual Quality Control]
    D -.-> I
    F -.-> I
    G -.-> I

    H -.-> J[External Thematic Modules]

    subgraph K[Vegetation Loss and Secondary Vegetation]
        J --> L[Vegetation Loss]
        J --> M[Secondary Vegetation]
    end
```

The diagram illustrates the general processing workflow. Scripts are executed separately, and their inputs and outputs are connected through assets and versions. The numbering does not represent an automated execution pipeline or imply that all available processing variants must be applied.

Vegetation loss and secondary vegetation are complementary thematic analyses maintained in an independent repository and are not part of the core LULC processing sequence documented here.

### 1. Mosaic Preparation

[`step-1-mosaics/`](step-1-mosaics/) contains tools for reviewing and excluding Landsat scenes, inspecting mosaics by region and year, and visualizing single-year and multi-year integrated mosaics.

The two integrated mosaic scripts combine existing collections for map visualization; they do not generate export tasks.

Entry points:

- [Mosaic inspector](step-1-mosaics/01-2-1-inspector-mosaicos.js).
- [Single-year integrated mosaic](step-1-mosaics/01-2-2-mosaico-integrado-un-año.js).
- [Multi-year integrated mosaic](step-1-mosaics/01-2-3-mosaico-integrado-multianual.js).

The [scene inspection and exclusion tool](<step-1-mosaics/01-1-blacklist mosaicos parametrizar.js>) allows users to configure the Landsat scene path/row, dates, satellite, mosaic region, and cloud and shadow thresholds.

The supporting modules available in `step-1-mosaics/modules/` are:

| Module | Function |
| --- | --- |
| [BandNames.js](step-1-mosaics/modules/BandNames.js) | Band name mappings according to sensor or collection identifiers. |
| [Collection.js](step-1-mosaics/modules/Collection.js) | Image collection preparation. |
| [SpectralIndexes.js](step-1-mosaics/modules/SpectralIndexes.js) | Calculation of spectral indices such as NDVI, NDWI, SAVI, EVI, EVI2, and GCVI. |
| [SmaAndNdfi.js](step-1-mosaics/modules/SmaAndNdfi.js) | Spectral mixture fractions and NDFI, SEFI, WEFI, and FNS indices. |
| [Mosaic.js](step-1-mosaics/modules/Mosaic.js) | Mosaic compositing. |
| [Miscellaneous.js](step-1-mosaics/modules/Miscellaneous.js) | Auxiliary slope and entropy variables. |
| [DataType.js](step-1-mosaics/modules/DataType.js) | Assignment of data types to image bands. |

### 3. Sample Generation

[`step-3-samples/`](step-3-samples/) prepares the inputs required to train the classifier:

1. [Identify stable pixels](step-3-samples/3.1-stable-pixels.js).
2. [Calculate area balance](step-3-samples/3.2-area-balance.js).
3. [Generate training samples and extract mosaic variables](step-3-samples/3.3-samples.js).

The configuration allows users to select the region, years, number of samples, minimum number of samples per class, and input versions.

The area balance step uses the optimized version of `3.2-area-balance.js`: if `referenceYear` is empty, the script loads stable pixels; if a year is specified, it selects the Collection 3 reference classification and applies `remapRules`.

The script calculates areas in hectares at a 30 m spatial resolution and exports a table to Earth Engine assets, including `ID` properties for each class and region and version metadata.

In this script, the optional Google Drive export references `param.driveFolder`, although the initial configuration declares `exportOptions.driveFolder`. To enable this export, the configuration must be aligned with the field referenced by the code.

### 4. Annual Classification

[`step-4-classifications/`](step-4-classifications/) implements supervised classification using the Random Forest algorithm.

The [4.1-classification.js](step-4-classifications/4.1-classification.js) script combines mosaics and training samples, with options to incorporate supplementary samples, visualize selected years, and export classification results.

A [conditional classification variant](step-4-classifications/4.2-classification-conditional.js) is also available.

### 5. Filters and Corrections

[`step-5-filters/`](step-5-filters/) contains temporal, spatial, frequency, and incidence filters, as well as tools for gap filling, class remapping, and geometry-based integration.

The available temporal filters are:

- [temporal-filter-1.js](step-5-filters/temporal-filter-1.js).
- [temporal-filter-2-new.js](step-5-filters/temporal-filter-2-new.js).

The gap-filling procedure is implemented in [gapfill-filter.js](step-5-filters/gapfill-filter.js).

Additional scripts include:

- `frequency-filter.js`
- `incident-filter.js`
- `spatial-filter.js`
- `spatial-filter-per-geometry.js`
- `remap.js`
- `remap-year-class.js`
- `reclass-amazon.js`
- `join-transversal-per-geometry.js`

The filtering sequence and input versions must be defined according to the region and the product being processed. File names alone do not establish a single execution sequence.

### 6. Year Integration

[`step-6-join/join.js`](step-6-join/join.js) incorporates selected years into a reference classification and applies the configured class mapping to generate a new version of the time series.

### 7. Regional Pre-integration

[`step-7-pre-integracion/`](step-7-pre-integracion/) contains two scripts:

- [07-1-integracion-region.js](step-7-pre-integracion/07-1-integracion-region.js): combines the general land use and land cover map with cross-cutting thematic layers according to priority rules and applies geometry- and period-specific corrections.
- [07-2-spatial-filter.js](step-7-pre-integracion/07-2-spatial-filter.js): applies spatial filtering to the regional integration product.

### 8. National Integration

[`step-8-integracion/`](step-8-integracion/) contains the following scripts for generating, adjusting, and reviewing the national product:

- [08-1-Integracion-join.js](step-8-integracion/08-1-Integracion-join.js): merging of regional classifications.
- [08-2-integracion-altitude-id11.js](step-8-integracion/08-2-integracion-altitude-id11.js): elevation-based class corrections.
- [08-3-spatial-filter.js](step-8-integracion/08-3-spatial-filter.js): spatial filtering of the integrated product, with exclusion options, exports, and area charts.

## Requirements and Getting Started

Running the scripts requires access to the Google Earth Engine environment, a project enabled for Earth Engine, and appropriate permissions for the input assets and corresponding export destinations.

1. **Select a processing step and script.** Review its header, parameters, imports, and export operations.

2. **Open the script in the [Earth Engine Code Editor](https://code.earthengine.google.com/).** The code uses environment-specific objects such as `ee`, `Map`, `Export`, and `ui` and is intended to run within this environment.

3. **Resolve shared module dependencies.** Several scripts import modules from `users/mapbiomasperu/mapbiomas-lulc:collection-4/...`. Access to these paths is required. Alternatively, copy the modules into your own Earth Engine repository and update the corresponding `require(...)` statements.

4. **Verify the assets.** Review [CollectionDirectories.js](modules/CollectionDirectories.js) and the asset paths declared directly in the script. If you are using different inputs or export destinations, update both locations as appropriate.

5. **Configure the region, years, and versions.** Confirm that the products from previous processing steps exist and match the expected identifiers.

6. **Run and inspect the script.** Review the console output, available bands, spatial coverage, and visualization layers.

7. **Start the required exports.** When a script generates export tasks, review their destinations and execute them from the Tasks panel. Wait for the tasks to finish before using their outputs in subsequent processing steps.

For an initial exploration, the tools available in [`utils/`](utils/) and the mosaic inspectors allow users to review existing products, provided they have access to the corresponding assets.

## Configuration

Many scripts define their configuration options within a `param` object. Parameter names and structures vary across files and must be used as specified in each implementation.

| Parameter or Group | Typical Use |
| --- | --- |
| `regionId` | Classification or analysis region. |
| `processingYears` | Years to be processed. |
| `previewYears` | Years selected for visual inspection; these may differ from the processing period. |
| `inputVersion` / `outputVersion` | Input and output versions; some scripts use different capitalization. |
| `sampleVersion` / `stablePixelsVersion` | Training sample and stable pixel versions. |
| `numberOfTrees` | Number of trees in the Random Forest classifier. |
| `sampleSize` / `minSamples` | Sample size and minimum number of samples per class. |
| `remapRules` | Mapping between original and target classes. |
| `exportOptions` | Export options and destinations available in the script. |
| `tileScale` | Scaling parameter used in specific Earth Engine operations. |

Shared asset paths are defined in [`modules/CollectionDirectories.js`](modules/CollectionDirectories.js).

Class color palettes are available in:

- [`Col4-palette.js`](modules/Col4-palette.js).
- [`Col4-palette-integracion.js`](modules/Col4-palette-integracion.js).

Some scripts contain editing geometries or hard-coded asset paths. These sections must also be reviewed, as modifying `param` does not necessarily update all the inputs used by the script.

## Products and Analyses

The outputs depend on the processing step and the enabled export options:

- **Classification inputs:** mosaics, stable pixels, area balances, and training samples.
- **Land use and land cover time series:** annual classifications, filtered versions, and regional and national integration products, typically containing `classification_YYYY` bands.
- **Statistics:** area tables by class, year, region, or territory, and comparisons between versions or collections.
- **Visual quality control:** multi-year visualization panels, mosaic and classification comparisons, charts, and class agreement maps.

### Analysis and Visualization Tools

| Purpose | File or Directory |
| --- | --- |
| View comparative charts across collections | [statistic-graph-c2-c3-c4.js](utils/statistic-graph-c2-c3-c4.js) |
| Compare areas and class agreement between Collections 3 and 4 | [statistic-graph-c3-c4-and-agreement.js](utils/statistic-graph-c3-c4-and-agreement.js) |
| Inspect maps using multiple visualization panels | [multipanel.js](utils/multipanel.js) |

Before interpreting an area statistics table, verify the measurement units, mask, spatial scale, geographic extent, and years selected in the script.

## Related Thematic Modules

The MapBiomas Peru LULC time series supports complementary thematic analyses.

The scripts for vegetation loss and secondary vegetation are maintained in a dedicated repository within the official MapBiomas Peru GitHub organization.

### Vegetation Loss and Secondary Vegetation

**Repository:** [Vegetation Loss and Secondary Vegetation](https://github.com/mapbiomas-peru/vegetation-loss-secondary-vegetation)

**Collection:** [Collection 4](https://github.com/mapbiomas-peru/vegetation-loss-secondary-vegetation/tree/main/collection-4)

| Thematic Module | Description |
| --- | --- |
| [Vegetation Loss](https://github.com/mapbiomas-peru/vegetation-loss-secondary-vegetation/tree/main/collection-4/vegetation-loss) | Scripts for vegetation loss analysis and area statistics. |
| [Secondary Vegetation](https://github.com/mapbiomas-peru/vegetation-loss-secondary-vegetation/tree/main/collection-4/secondary-vegetation) | Scripts for secondary vegetation analysis and area statistics. |

These modules include specific processing configurations for the Amazon and Andes–Coast regions. Their time periods, parameters, and versions are configured independently of the main LULC classification time series.

Refer to the corresponding thematic repository for its scripts and documentation.

## Validation and Traceability

To ensure comparable and reproducible results:

- Record the script used, region, time period, versions, and input and output asset paths.
- Verify that classification legends and class remapping rules are compatible across products before comparing or integrating them.
- Inspect spatial and temporal changes after classification, filtering, or reclassification.
- Compare area statistics by class and year with visual inspection of the maps.
- Review the parameters and suitability of each processing variant before incorporating it into a production workflow.

This repository contains working scripts with specific configurations. Operational validation requires running them in Earth Engine with the corresponding assets and access permissions.

## Contributions and Credits

When proposing changes, describe the affected processing step, the purpose of the modification, the parameters that were changed, and the validation performed.

Keep script headers up to date and document any new asset or module dependencies.

For other collections, thematic modules, and analytical tools, visit the [official MapBiomas Peru GitHub organization](https://github.com/mapbiomas-peru).


When proposing changes, describe the affected processing step, the purpose of the modification, the parameters that were changed, and the validation performed.

Keep script headers up to date and document any new asset or module dependencies.
