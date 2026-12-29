/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * Internal dependencies.
 */
const {
	buildBundledEntry,
	getEntryKeyResolver,
} = require( '../lib/entry-keys.js' );

/**
 * Peer dependencies
 */
const TerserPlugin = require( 'terser-webpack-plugin' );

/**
 * Prepare webpack configuration to minify js files to source folder as target folder and suffix file name with .min.js extension.
 *
 * @param {string}  destination Output directory for the built files.
 * @param {boolean} minimize    True to generate minified files.
 */
function transformJsEntry( destination, minimize = false ) {
	return ( filename ) => {
		const entry = {};
		entry[ path.parse( filename ).name ] = filename;
		const output = {
			filename: `${ path.parse( filename ).name }${
				minimize ? '.min' : ''
			}.js`,
			path: destination,
			iife: true, // Keep Webpack internals out of the global scope, several of these files can be loaded on the same page.
		};
		const config = {
			entry,
			output,
			optimization: {
				minimize,
				minimizer: [ new TerserPlugin( { extractComments: false } ) ],
			},
		};
		return config;
	};
}

/**
 * Build a single webpack config for all vanilla JS entries (min or unmin).
 *
 * @param {string[]} fileNames                 Relative entry paths.
 * @param {string}   destination               Output directory.
 * @param {boolean}  minimize                  True to generate minified files.
 * @param {string}   context                   Webpack context (working directory).
 * @param {string}   [entryKeyMode='basename'] `'basename'` or `'relative'` entry key mode.
 * @return {Object} Webpack configuration.
 */
function createBundledJsConfig(
	fileNames,
	destination,
	minimize,
	context,
	entryKeyMode = 'basename'
) {
	const entry = buildBundledEntry(
		fileNames,
		getEntryKeyResolver( entryKeyMode )
	);

	return {
		context,
		entry,
		output: {
			filename: minimize ? '[name].min.js' : '[name].js',
			path: destination,
			iife: true, // See transformJsEntry().
		},
		optimization: {
			minimize,
			minimizer: [ new TerserPlugin( { extractComments: false } ) ],
			splitChunks: false,
			runtimeChunk: false,
		},
	};
}

module.exports = { transformJsEntry, createBundledJsConfig };
